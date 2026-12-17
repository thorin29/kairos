import "server-only";
import { prisma } from "@/lib/prisma";
import { householdTz } from "@/lib/dates";
import { commandDevices, notify } from "@/lib/push";
import type { SosView } from "@/lib/places/live-types";

/**
 * SOS (v0.825). Someone holds SOS in the Kairos app (or uses the Quick
 * Settings tile): their phone sends its exact location fast and the family
 * is alerted. Parents can keep the search going, set off an alarm on the
 * phone to find it, and end it (Found); the sender ends it with I'm safe.
 * Who's alerted: the parents (and admins) other than the sender; if there
 * are none, everyone else on Kairos.
 */

const HOUR = 3_600_000;

export type { SosView } from "@/lib/places/live-types";

const clock = (d: Date) => new Intl.DateTimeFormat("en-US", { timeZone: householdTz(), hour: "numeric", minute: "2-digit" }).format(d);

async function nameOf(userId: string): Promise<string> {
  const u = (await prisma.user.findUnique({ where: { id: userId }, select: { name: true, displayName: true } })) as {
    name: string;
    displayName: string | null;
  } | null;
  return u ? u.displayName || u.name : "Someone";
}

/** Who hears about someone's SOS. */
export async function sosRecipients(senderId: string): Promise<string[]> {
  const rows = (await prisma.user.findMany({
    where: { isActive: true, id: { not: senderId } },
    select: { id: true, role: true, kind: true },
  })) as { id: string; role: string; kind: string | null }[];
  const parents = rows.filter((r) => r.role === "ADMIN" || r.kind === "PARENT").map((r) => r.id);
  return parents.length > 0 ? parents : rows.map((r) => r.id);
}

/** May this person act on that person's SOS or phone (parents and admins, or themselves)? */
export async function maySteer(actorId: string, targetId: string): Promise<boolean> {
  if (actorId === targetId) return true;
  const u = (await prisma.user.findUnique({ where: { id: actorId }, select: { role: true, kind: true } })) as {
    role: string;
    kind: string | null;
  } | null;
  return !!u && (u.role === "ADMIN" || u.kind === "PARENT");
}

export async function openSos(userId: string): Promise<{ id: string; until: Date | null } | null> {
  return (await prisma.sosEvent.findFirst({
    where: { userId, endedAt: null },
    orderBy: { startedAt: "desc" },
    select: { id: true, until: true },
  })) as { id: string; until: Date | null } | null;
}

/** The phone started an SOS. Alerts the family (not again if one is already open). */
export async function startSos(
  userId: string,
  b: { silent: boolean; battery: number | null; floors: number | null; climbM: number | null },
): Promise<{ id: string; until: number | null }> {
  // One open SOS per person, even when the phone's first asks overlap on a
  // weak signal (0.877.0): they queue on a lock, and the later ones find it.
  const until = new Date(Date.now() + HOUR);
  const made = (await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${`sos:${userId}`}))::text AS locked`;
    const open = (await tx.sosEvent.findFirst({
      where: { userId, endedAt: null },
      orderBy: { startedAt: "desc" },
      select: { id: true, until: true },
    })) as { id: string; until: Date | null } | null;
    if (open) return { open };
    const row = (await tx.sosEvent.create({
      data: { userId, silent: b.silent, until, battery: b.battery, floors: b.floors, climbM: b.climbM },
      select: { id: true },
    })) as { id: string };
    return { row };
  })) as { open?: { id: string; until: Date | null }; row?: { id: string } };
  if (made.open) {
    await updateSos(userId, b);
    return { id: made.open.id, until: made.open.until?.getTime() ?? null };
  }
  const row = made.row!;
  const name = await nameOf(userId);
  const facts = [b.battery != null ? `Battery ${b.battery}%` : null, clock(new Date())].filter(Boolean).join(" · ");
  await notify(await sosRecipients(userId), {
    kind: "sos",
    title: b.silent ? `Silent SOS from ${name} — text, don't call` : `${name} needs help`,
    body: facts,
    link: `/places?sos=${userId}`,
  });
  return { id: row.id, until: until.getTime() };
}

/** Battery and floors as the phone sends them during an SOS. */
export async function updateSos(userId: string, b: { battery: number | null; floors: number | null; climbM: number | null }): Promise<void> {
  const open = await openSos(userId);
  if (!open) return;
  // Nearly flat: say so once, so a stop in updates makes sense.
  if (b.battery != null && b.battery <= 5) {
    const was = (await prisma.sosEvent.findUnique({ where: { id: open.id }, select: { battery: true } })) as { battery: number | null } | null;
    if (was?.battery == null || was.battery > 5) {
      const name = await nameOf(userId);
      await notify(await sosRecipients(userId), {
        kind: "sos",
        title: `${name}'s battery is almost gone`,
        body: `${b.battery}% · last location sent ${clock(new Date())}`,
        link: `/places?sos=${userId}`,
      });
    }
  }
  await prisma.sosEvent.update({
    where: { id: open.id },
    data: {
      ...(b.battery != null ? { battery: b.battery } : {}),
      ...(b.floors != null ? { floors: b.floors } : {}),
      ...(b.climbM != null ? { climbM: b.climbM } : {}),
    },
  });
}

/** Keep searching: another hour, or until found. Tells the phone. */
export async function extendSos(targetId: string, mode: "hour" | "found"): Promise<{ until: number | null } | null> {
  const open = await openSos(targetId);
  if (!open) return null;
  const base = Math.max(Date.now(), open.until?.getTime() ?? Date.now());
  const until = mode === "found" ? null : new Date(base + HOUR);
  await prisma.sosEvent.update({ where: { id: open.id }, data: { until } });
  await commandDevices([targetId], "sos", { a: "extend", until: until ? String(until.getTime()) : "" });
  return { until: until?.getTime() ?? null };
}

/** I'm safe (the sender) or Found (a parent). Tells the phone and the family. */
export async function endSos(targetId: string, byId: string): Promise<boolean> {
  const open = await openSos(targetId);
  if (!open) return false;
  await prisma.sosEvent.update({ where: { id: open.id }, data: { endedAt: new Date(), endedById: byId } });
  await commandDevices([targetId], "sos", { a: "end" });
  const name = await nameOf(targetId);
  const by = byId === targetId ? null : await nameOf(byId);
  await notify(
    (await sosRecipients(targetId)).filter((id) => id !== byId),
    { kind: "safety", title: by ? `${name} was found` : `${name} is safe`, body: by ? `By ${by} · ${clock(new Date())}` : clock(new Date()), link: "/places" },
  );
  return true;
}

/** An SOS past its time ends by itself (the phone drops back on its own). */
async function expire(): Promise<void> {
  await prisma.sosEvent.updateMany({ where: { endedAt: null, until: { lt: new Date() } }, data: { endedAt: new Date() } });
}

/** Open SOSes for the map and the finder, with the newest position. */
export async function activeSos(): Promise<SosView[]> {
  await expire();
  const rows = (await prisma.sosEvent.findMany({
    where: { endedAt: null },
    orderBy: { startedAt: "asc" },
    select: {
      id: true,
      userId: true,
      silent: true,
      startedAt: true,
      until: true,
      battery: true,
      floors: true,
      climbM: true,
      user: { select: { name: true, displayName: true, color: true } },
    },
  })) as {
    id: string;
    userId: string;
    silent: boolean;
    startedAt: Date;
    until: Date | null;
    battery: number | null;
    floors: number | null;
    climbM: number | null;
    user: { name: string; displayName: string | null; color: string | null };
  }[];
  const out: SosView[] = [];
  for (const r of rows) {
    const p = (await prisma.locationPoint.findFirst({
      where: { userId: r.userId },
      orderBy: { at: "desc" },
      select: { lat: true, lng: true, accuracyM: true, at: true, battery: true },
    })) as { lat: number; lng: number; accuracyM: number | null; at: Date; battery: number | null } | null;
    out.push({
      id: r.id,
      userId: r.userId,
      name: r.user.displayName || r.user.name,
      color: r.user.color,
      silent: r.silent,
      startedAt: r.startedAt.toISOString(),
      until: r.until?.toISOString() ?? null,
      battery: p?.battery ?? r.battery,
      floors: r.floors,
      climbFt: r.climbM != null ? Math.round(r.climbM * 3.28084) : null,
      lat: p?.lat ?? null,
      lng: p?.lng ?? null,
      accuracyM: p?.accuracyM ?? null,
      lastAt: p?.at.toISOString() ?? null,
    });
  }
  return out;
}

export const ALARM_EFFECTS = ["siren", "strobe", "flash", "vibrate"] as const;

/** Set off (or stop) the alarm on someone's phone, to find it. */
export async function soundAlarm(targetId: string, effects: string[], stop: boolean): Promise<void> {
  const fx = effects.filter((e) => (ALARM_EFFECTS as readonly string[]).includes(e));
  await commandDevices([targetId], "alarm", stop ? { stop: "1" } : { fx: (fx.length ? fx : ["siren"]).join(",") });
}
