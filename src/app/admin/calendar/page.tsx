import Link from "next/link";
import { playDaysOf } from "@/lib/sport/playing";
import { prisma } from "@/lib/prisma";
import { AdminBack } from "@/components/admin-back";
import { Card, SectionHeading } from "@/components/ui";
import { MapPinIcon, TasksIcon } from "@/components/icons";
import { loadEventTypes } from "@/lib/queries/calendar";
import { getCalendarPrefs, getFamilyColor, getUse24HourTime } from "@/lib/settings";
import { Subscriptions } from "./subscriptions";
import { EventTypes } from "./event-types";
import { DisplayPrefs } from "./display-prefs";
import { PauseForm } from "./pause-form";
import { Holidays } from "./holidays";
import { loadHolidayList, getHolidayColor } from "@/lib/holidays";
import { loadPauses } from "@/lib/queries/pause-list";

export const dynamic = "force-dynamic";

export default async function AdminCalendarPage() {
  const [calendars, people, eventTypes] = await Promise.all([
    prisma.externalCalendar.findMany({
      orderBy: { name: "asc" },
      include: {
        user: { select: { name: true, displayName: true, color: true } },
        _count: { select: { events: true } },
      },
    }),
    prisma.user.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, displayName: true, color: true },
    }),
    loadEventTypes(),
  ]);
  const calPrefs = await getCalendarPrefs();
  const pauses = await loadPauses();
  const familyColor = await getFamilyColor();
  const use24h = await getUse24HourTime();
  const holidays = await loadHolidayList();
  const holidayColor = await getHolidayColor();

  const nameById = new Map(
    people.map((p) => [p.id, p.displayName ?? p.name] as const),
  );
  const upcomingRows = await prisma.event.groupBy({
    by: ["externalCalendarId"],
    where: { externalCalendarId: { not: null }, endsAt: { gte: new Date() } },
    _count: { _all: true },
  });
  const hasUpcoming = new Set(
    upcomingRows.map((r) => r.externalCalendarId).filter((x): x is string => !!x),
  );

  const subscriptions = calendars.map((c) => {
    const memberIds = (c as { memberIds?: string[] }).memberIds ?? [];
    return {
      id: c.id,
      name: c.name,
      url: c.url,
      userId: c.userId ?? null,
      isFamily: c.isFamily,
      ownerName: c.isFamily
        ? "Family"
        : (c.user?.displayName ?? c.user?.name ?? "Family"),
      ownerColor: c.isFamily ? familyColor : (c.user?.color ?? familyColor),
      memberIds,
      memberNames: memberIds
        .map((mid) => nameById.get(mid))
        .filter((n): n is string => Boolean(n)),
      eventCount: c._count.events,
      canRetire: c._count.events > 0 && !hasUpcoming.has(c.id),
      sportWorkout: c.sportWorkout,
      sport: c.sport ?? null,
      // 0.920.0: the days each person plays.
      playDays: playDaysOf((c as { playDays?: unknown }).playDays),
      isWork: c.isWork,
      defaultDurationMin: c.defaultDurationMin,
      forceDuration: c.forceDuration,
      lastFetchedAt: c.lastFetchedAt?.toISOString() ?? null,
      lastError: c.lastError,
    };
  });

  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <AdminBack />

      <header className="mb-8 mt-5 border-b border-hairline pb-5">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Calendar feeds
        </h1>
        <p className="mt-2 max-w-xl text-muted">
          Public calendars the household subscribes to. Anyone can add their
          own events from the calendar page; adding and removing feeds is a
          parent job because it changes what everyone sees.
        </p>
      </header>

      <Link
        href="/admin/addresses"
        className="mb-8 flex items-center gap-4 rounded-2xl border border-hairline bg-surface p-5 transition-all hover:border-accent hover:shadow-sm"
      >
        <span className="text-accent">
          <MapPinIcon className="h-7 w-7" />
        </span>
        <span className="min-w-0">
          <span className="block font-display text-lg font-semibold">Addresses</span>
          <span className="block text-sm text-muted">
            Saved places events reuse as locations — opens its own page.
          </span>
        </span>
      </Link>

      <Link
        href="/admin/event-names"
        className="mb-8 flex items-center gap-4 rounded-2xl border border-hairline bg-surface p-5 transition-all hover:border-accent hover:shadow-sm"
      >
        <span className="text-accent">
          <TasksIcon className="h-7 w-7" />
        </span>
        <span className="min-w-0">
          <span className="block font-display text-lg font-semibold">Event names</span>
          <span className="block text-sm text-muted">
            The names offered when creating an event — tidy and normalize the list.
          </span>
        </span>
      </Link>

      <SectionHeading>Subscriptions</SectionHeading>
      <Subscriptions
        subscriptions={subscriptions}
        people={people.map((p) => ({
          id: p.id,
          name: p.displayName ?? p.name,
          color: p.color,
        }))}
      />

      <div className="mt-10">
        <SectionHeading>Event types</SectionHeading>
        <p className="mb-3 max-w-xl text-sm text-muted">
          Custom types anyone can pick when adding an event — a hockey game, a
          medical appointment — each with its own color on the calendar.
        </p>
        <EventTypes types={eventTypes} />
      </div>

      <div className="mt-10">
        <SectionHeading>Calendar display</SectionHeading>
        <p className="mb-3 max-w-xl text-sm text-muted">
          The now-line marks the current time on the day and week grids.
        </p>
        <DisplayPrefs
          nowColor={calPrefs.nowColor}
          resetSec={calPrefs.scrollResetSec}
          blockMinutes={calPrefs.blockMinutes}
          sharedStyle={calPrefs.sharedStyle}
          time24h={use24h}
        />
      </div>

      <div className="mt-10">
        <SectionHeading>Holidays</SectionHeading>
        <Holidays rows={holidays} color={holidayColor} />
      </div>

      <div className="mt-10">
        <SectionHeading>Vacations &amp; pauses</SectionHeading>
        <Card className="p-5">
          <PauseForm pauses={pauses} people={people.map((p) => ({ id: p.id, name: p.displayName?.trim() || p.name }))} />
        </Card>
      </div>
    </main>
  );
}
