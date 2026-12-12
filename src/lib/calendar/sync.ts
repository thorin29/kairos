import "server-only";
import { EventKind } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { householdTz } from "@/lib/dates";
import { parseIcs } from "./ics";
import { fetchIcsText } from "./safe-fetch";

/** Feeds are re-fetched at most this often, however many times a page loads. */
const STALE_AFTER_MS = 15 * 60 * 1000;

/** How far back imported events are kept. Older ones are pruned on sync. */
const KEEP_PAST_DAYS = 60;

export type SyncResult = {
  name: string;
  imported: number;
  error: string | null;
};

/**
 * Pulls one feed and replaces its events.
 *
 * Feeds are the source of truth for their own events: a game that moved or
 * was cancelled must disappear, so anything no longer in the feed is
 * removed. Only events from that one subscription are touched.
 */
export async function syncCalendar(id: string): Promise<SyncResult> {
  const calendar = await prisma.externalCalendar.findUnique({
    where: { id },
  });
  if (!calendar) return { name: "Unknown", imported: 0, error: "Not found" };

  try {
    // webcal:// is just http(s) with a different scheme.
    const url = calendar.url.replace(/^webcal:\/\//i, "https://");

    // SSRF-guarded fetch: blocks private/reserved addresses, validates every
    // redirect hop, and caps the body size.
    const body = await fetchIcsText(url);
    if (!body.includes("BEGIN:VCALENDAR")) {
      throw new Error("That URL didn't return a calendar feed");
    }

    const parsed = parseIcs(body, householdTz(), calendar.defaultDurationMin ?? 60, calendar.forceDuration);

    const cutoff = new Date(Date.now() - KEEP_PAST_DAYS * 86_400_000);
    const fresh = parsed.filter((e) => e.endsAt >= cutoff);

    // v0.874: only what changed is written. Rewriting every event on every
    // refresh (at most each 15 min) counted as a change and told every phone
    // to refresh, even when the feed hadn't changed.
    const existing = (await prisma.event.findMany({
      where: { externalCalendarId: calendar.id },
      select: {
        externalUid: true,
        userId: true,
        isFamily: true,
        kind: true,
        title: true,
        location: true,
        notes: true,
        startsAt: true,
        endsAt: true,
        allDay: true,
        rrule: true,
      },
    })) as {
      externalUid: string | null;
      userId: string | null;
      isFamily: boolean;
      kind: string;
      title: string;
      location: string | null;
      notes: string | null;
      startsAt: Date;
      endsAt: Date;
      allDay: boolean;
      rrule: string | null;
    }[];
    const byUid = new Map(existing.filter((x) => x.externalUid).map((x) => [x.externalUid as string, x]));

    await prisma.$transaction(async (tx) => {
      // Drop what this feed no longer lists, plus anything aged out.
      const keepUids = fresh.map((e) => e.uid);
      await tx.event.deleteMany({
        where: {
          externalCalendarId: calendar.id,
          ...(keepUids.length > 0
            ? { externalUid: { notIn: keepUids } }
            : {}),
        },
      });

      for (const e of fresh) {
        const data = {
          userId: calendar.userId,
          isFamily: calendar.isFamily,
          // A work schedule's events are Work (v0.734).
          kind: calendar.isWork ? EventKind.WORK : EventKind.EXTERNAL,
          title: e.summary,
          location: e.location,
          notes: e.description,
          startsAt: e.startsAt,
          endsAt: e.endsAt,
          allDay: e.allDay,
          rrule: e.rrule,
          externalCalendarId: calendar.id,
          externalUid: e.uid,
        };

        const had = byUid.get(e.uid);
        if (
          had &&
          had.userId === data.userId &&
          had.isFamily === data.isFamily &&
          had.kind === data.kind &&
          had.title === data.title &&
          (had.location ?? null) === (data.location ?? null) &&
          (had.notes ?? null) === (data.notes ?? null) &&
          had.startsAt.getTime() === data.startsAt.getTime() &&
          had.endsAt.getTime() === data.endsAt.getTime() &&
          had.allDay === data.allDay &&
          (had.rrule ?? null) === (data.rrule ?? null)
        ) {
          continue;
        }

        await tx.event.upsert({
          where: {
            externalCalendarId_externalUid: {
              externalCalendarId: calendar.id,
              externalUid: e.uid,
            },
          },
          update: data,
          create: data,
        });
      }
    });

    await prisma.externalCalendar.update({
      where: { id: calendar.id },
      data: { lastFetchedAt: new Date(), lastError: null },
    });

    return { name: calendar.name, imported: fresh.length, error: null };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Could not read the feed";

    await prisma.externalCalendar.update({
      where: { id: calendar.id },
      data: { lastFetchedAt: new Date(), lastError: message.slice(0, 300) },
    });

    return { name: calendar.name, imported: 0, error: message };
  }
}

/**
 * Refreshes any subscription that hasn't been checked recently. Called on
 * calendar page loads, so feeds stay current without a scheduler. Failures
 * are recorded against the subscription rather than thrown, so one dead feed
 * can't blank the calendar.
 */
export async function syncStaleCalendars(force = false): Promise<SyncResult[]> {
  const cutoff = new Date(Date.now() - STALE_AFTER_MS);

  const due = await prisma.externalCalendar.findMany({
    where: {
      isActive: true,
      ...(force
        ? {}
        : {
            OR: [{ lastFetchedAt: null }, { lastFetchedAt: { lt: cutoff } }],
          }),
    },
    select: { id: true },
  });

  const results: SyncResult[] = [];
  for (const c of due) {
    results.push(await syncCalendar(c.id));
  }
  return results;
}
