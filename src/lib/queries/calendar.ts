import "server-only";
import { loadPlayRules, playsIn } from "@/lib/sport/playing";
import { normalizeAddress } from "@/lib/addresses";
import { prisma } from "@/lib/prisma";
import { eventParts, eventTz, fromDateColumn, localParts, toDateColumn, weekDays, addDays } from "@/lib/dates";
import { getFamilyColor } from "@/lib/settings";
import { householdTz } from "@/lib/dates";
import { occurrenceOfRow, occurrencesIn } from "@/lib/calendar/recur";
import { occurrenceSpanMs } from "@/lib/calendar/repeat-span";
import { repairEventRows } from "@/lib/calendar/repair-events";
import { CATEGORY_COLORS } from "@/lib/colors";

/** Medical / Dental (the OTHER kind) is red for everyone by default. */
const MEDICAL_RED = "#dc2626";
import { getHolidayColor, holidayEntries } from "@/lib/holidays";
import { bgKeyForKind, bgKeyForHoliday } from "@/lib/event-bg";
import { rollPausedPlans } from "@/lib/school/plan-pause";

export type GridEvent = {
  // The whole event's true local bounds (for editing; segments below are per-day).
  //  Optional: only personal/editable events carry them.
  startDayISO?: string;
  startMinExact?: number;
  endDayISO?: string;
  endMinExact?: number;
  id: string;
  title: string;
  location: string | null;
  /** The saved place's friendly name for this location, or null. Derived. */
  locationName: string | null;
  dayISO: string;
  /** Minutes from midnight in the household timezone. */
  startMin: number;
  endMin: number;
  timeLabel: string;
  allDay: boolean;
  color: string;
  /** Distinct profile colors of everyone on the event (owner + participants),
   *  for shared events. Zero or one entry means "not shared" — render `color`.
   *  Two or more means paint bands or a blend of these. */
  memberColors: string[];
  /** True for shared "Family" events (not per-person, not birthdays). */
  isFamily: boolean;
  /** The owner's user id, or null for shared/family events. */
  ownerId: string | null;
  /** Every person this event belongs in a column for: the owner plus any
   *  participants. Empty for family/shared events (they span all columns).
   *  Drives per-person day columns, so a shared event shows in each member's
   *  column and dropping one member removes only their copy. */
  memberIds: string[];
  /** Whether this all-day event tints its day column. */
  shade: boolean;
  ownerName: string;
  notes: string | null;
  reminders?: number[];
  reminderUserIds?: string[];
  /** This person declined the sport prompt for this occurrence. */
  didNotAttend: boolean;
  /** Per-member attendance for sport events (owner + participants). state is
   *  ATTENDED | DECLINED | UNKNOWN for sport events, "" otherwise. Empty for
   *  family events. */
  attendees: { name: string; state: string }[];
  /** 0.920.0: a game from a sport feed: each of its people and whether they're
   *  playing this one (their days, or "I'm playing" / "Not playing" on it). */
  play?: { userId: string; name: string; playing: boolean }[];
  /** Everyone the event belongs to, by name (owner + participants). */
  memberNames: string[];
  /** Display label: "Family", a single name, "A & B", "Everyone" when it
   *  covers every active person, or "A +N" when crowded. */
  whoLabel: string;
  /** v0.852: a family event, or one whose people are every active person. The
   *  Home agenda says "Everyone" instead of listing names. */
  everyone?: boolean;
  /** v0.852: the calendar event made for a family reward (Plan it): drawn
   *  with a gold trophy. */
  reward?: boolean;
  kind: string;
  calendarName: string | null;
  /** The underlying row, without the per-occurrence suffix. */
  eventId: string;
  recurring: boolean;
  /** A short human recurrence label ("Weekly", "Yearly"…) or null for one-offs,
   *  for the event detail popup. */
  recurLabel?: string | null;
  external: boolean;
  /** The subscribed-feed id when this event came from an ICS feed, else null.
   *  Lets the personal view filter by which subscriptions are shown. */
  externalCalendarId?: string | null;
  /** The custom EventType id when one applies, else null. Lets the personal
   *  view recolor by event type. */
  eventTypeId?: string | null;
  /** Set on synthesized school-work due markers; the work type, for the glyph
   *  and color. Null/absent on ordinary events. */
  schoolType?: string | null;
  schoolClassName?: string | null;
  /** On a class meeting block: one entry per student in the class with pending
   *  work due that day, for the little "work is due" badges. Absent otherwise. */
  schoolBadges?: { userId: string; type: string }[];
  /** Background-image key (see lib/event-bg). Null/absent = color only. */
  bgKey?: string | null;
  /** v0.788: work or backpacking — drawn behind the day, others on top. */
  background?: boolean;
  /** v0.788: a work feed's own title when the block shows the feed's name. */
  feedTitle?: string | null;
};

export type WeekData = {
  days: string[];
  timed: GridEvent[];
  allDay: GridEvent[];
};

export type EventTypeRow = {
  id: string;
  name: string;
  color: string;
  sportWorkout: boolean;
  /** v0.656: a logged session's minutes can be changed (stick and puck). */
  sportFlexTime: boolean;
  /** v0.676: GAME, PRACTICE or OTHER; null = by the event's title. */
  sportKind: string | null;
  /** v0.745: which sport; null = told by the names. */
  sport: string | null;
  defaultMinutes: number | null;
  defaultReminder: number | null;
  /** v0.787: the Backpacking type, so the app's Start a… can preselect it. */
  backpacking: boolean;
};

/** Admin-managed custom event types, in display order. */
export async function loadEventTypes(): Promise<EventTypeRow[]> {
  const rows = await prisma.eventType.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      color: true,
      sportWorkout: true,
      sportFlexTime: true,
      sportKind: true,
      sport: true,
      defaultMinutes: true,
      defaultReminder: true,
      backpacking: true,
    },
  });
  return rows as unknown as EventTypeRow[];
}

/**
 * Color follows the spec: everyone on screen means color by person, so
 * each child's blocks match their profile. Filter to one person and color
 * switches to category, identical for every person, so a filtered week reads
 * as school versus work rather than a wall of one hue.
 */
export async function loadWeek(
  anchorISO: string,
  userId?: string,
): Promise<WeekData> {
  return loadRange(weekDays(anchorISO), userId);
}

/** Events for an arbitrary run of days — one, seven, or a whole month grid. */
/**
 * Birthdays are synthesized rather than stored as events.
 *
 * A birthday is a rule — this month and day, every year — so writing rows
 * for it would mean deciding how many years ahead to generate and rewriting
 * them whenever a date is corrected. Building them per range is always
 * right, needs no maintenance, and makes the age arithmetic fall out for
 * free.
 */
async function birthdayEvents(
  days: string[],
  familyColor: string,
): Promise<GridEvent[]> {
  // Birthdays are family-wide: always shown, never filtered out.
  const people = await prisma.user.findMany({
    where: {
      isActive: true,
      birthday: { not: null },
    },
    select: {
      id: true,
      name: true,
      displayName: true,
      color: true,
      birthday: true,
      shadeBirthday: true,
    },
  });

  if (people.length === 0) return [];

  const inRange = new Set(days);
  const events: GridEvent[] = [];

  for (const p of people) {
    const born = fromDateColumn(p.birthday!);
    const [, month, day] = born.split("-");

    // Only the years the range actually touches, so a month view spanning a
    // new year still lands both.
    const years = new Set(days.map((d) => d.slice(0, 4)));

    for (const year of years) {
      // Born on Feb 29: Feb 28 in years without one, rather than no birthday.
      const y = Number(year);
      const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
      const iso =
        month === "02" && day === "29" && !leap ? `${year}-02-28` : `${year}-${month}-${day}`;
      if (!inRange.has(iso)) continue;

      const who = p.displayName ?? p.name;

      events.push({
        id: `birthday-${p.id}-${year}`,
        title: `${who}'s Birthday`,
        location: null,
        locationName: null,
        dayISO: iso,
        startMin: 0,
        endMin: 1440,
        timeLabel: "All day",
        allDay: true,
        color: familyColor,
        memberColors: [],
        // Not a "Family filter" event, so isFamily stays false; the day-column
        // wash keys off the BIRTHDAY kind instead, so birthdays still tint.
        isFamily: false,
        ownerId: p.id,
        // Birthdays are all-day and family-wide; all-day events span the top
        // of the day view rather than sitting in a person column, so members
        // are irrelevant here.
        memberIds: [],
        shade: (p as { shadeBirthday?: boolean }).shadeBirthday ?? true,
        ownerName: who,
        notes: null,
        didNotAttend: false,
        attendees: [],
        memberNames: who ? [who] : [],
        whoLabel: who || "Family",
        kind: "BIRTHDAY",
        bgKey: "birthday",
        calendarName: null,
        // Derived from the profile, not a stored row: nothing to delete.
        eventId: "",
        recurring: true,
        recurLabel: "Yearly",
        external: false,
      });
    }
  }

  return events;
}

/** Enabled US/Texas holidays as family-wide all-day items, computed for the
 *  years the range touches. Read-only (no stored row), one shared color. */
async function holidayEvents(days: string[]): Promise<GridEvent[]> {
  const entries = await holidayEntries(days);
  if (entries.length === 0) return [];
  const color = await getHolidayColor();
  return entries.map((h) => ({
    id: `holiday-${h.key}-${h.iso}`,
    title: h.label,
    location: null,
    locationName: null,
    dayISO: h.iso,
    startMin: 0,
    endMin: 1440,
    timeLabel: "All day",
    allDay: true,
    color,
    memberColors: [],
    isFamily: false,
    ownerId: "",
    memberIds: [],
    shade: false,
    ownerName: "Holiday",
    notes: null,
    didNotAttend: false,
    attendees: [],
    memberNames: [],
    whoLabel: "Holiday",
    kind: "HOLIDAY",
    bgKey: bgKeyForHoliday(h.key),
    calendarName: null,
    eventId: "",
    recurring: true,
    recurLabel: "Yearly",
    external: false,
  }));
}

/**
 * Birthdays repeat forever, so storing them as event rows would mean
 * generating one per person per year and maintaining them. Instead they're
 * synthesized for whatever range is being viewed: match on month and day,
 * and the birth year gives the age being turned.
 */
/** Filter by one person, several people, or (undefined) everyone. An empty
 *  array means "nobody selected" and matches no rows. */
function idFilter(
  userId?: string | string[],
): { userId?: string | { in: string[] } } {
  if (userId === undefined) return {};
  if (Array.isArray(userId)) return { userId: { in: userId } };
  return { userId };
}

/** Person events matching the filter, plus family events always. A person's
 *  filter also catches events they merely participate in (a shared workout
 *  owned by someone else), so those still land in their day column. */
function ownerFilter(userId?: string | string[]): object {
  if (userId === undefined) return {};
  const inClause = Array.isArray(userId) ? { in: userId } : userId;
  return {
    OR: [
      { userId: inClause },
      { isFamily: true },
      { participants: { some: { userId: inClause } } },
    ],
  };
}

/** "Family" / a name / "A & B" / "A +N" — how a shared event's people show. */
function whoLabelFrom(names: string[]): string {
  if (names.length === 0) return "Family";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names[0]} +${names.length - 1}`;
}

/** Approved saved addresses as a normalized-address → friendly-name map. */
async function savedAddressNames(): Promise<Map<string, string>> {
  const rows = await prisma.savedAddress.findMany({
    where: { status: "APPROVED" },
    select: { name: true, address: true },
  });
  const m = new Map<string, string>();
  for (const r of rows as { name: string; address: string }[]) {
    m.set(normalizeAddress(r.address), r.name);
  }
  return m;
}

function nameFor(location: string | null, names: Map<string, string>): string | null {
  if (!location) return null;
  return names.get(normalizeAddress(location)) ?? null;
}

export async function loadRange(
  days: string[],
  userId?: string | string[],
  includeSchoolWork = false,
): Promise<WeekData> {
  // Rows saved by older code (multi-day repeating spans, edits filed against
  // the day after their occurrence) are put right once per process first.
  await repairEventRows();

  const rangeStart = toDateColumn(days[0]);
  const rangeEnd = new Date(
    toDateColumn(days[days.length - 1]).getTime() + 2 * 86_400_000,
  );

  const familyColor = await getFamilyColor();

  // Name + color for resolving a subscribed feed's extra members (memberIds).
  const memberInfoById = new Map<string, { name: string; color: string | null }>(
    (
      await prisma.user.findMany({
        where: { isActive: true },
        select: { id: true, name: true, displayName: true, color: true },
      })
    ).map(
      (u) =>
        [u.id, { name: u.displayName ?? u.name, color: u.color }] as const,
    ),
  );
  const memberNameById = new Map(
    [...memberInfoById].map(([id, v]) => [id, v.name] as const),
  );
  const activeCount = memberInfoById.size;

  // Sport prompts the person answered "No" to: shown as "did not attend".
  // Per-person sport attendance for this range: a workout session linked to the
  // event = attended; a SportSkip = declined; neither = unknown. Fetched for the
  // whole range (all people) so every member's state is available, not just the
  // calendar's own people.
  const attendedRows = await prisma.workoutSession.findMany({
    where: { sourceEventId: { not: null }, date: { gte: rangeStart, lte: rangeEnd } },
    select: { userId: true, sourceEventId: true, date: true },
  });
  const attendedSet = new Set(
    attendedRows.map((r) => `${r.sourceEventId}|${r.userId}|${fromDateColumn(r.date)}`),
  );
  const sportSkipRows = await prisma.sportSkip.findMany({
    where: { date: { gte: rangeStart, lte: rangeEnd } },
    select: { eventId: true, userId: true, date: true },
  });
  const declinedSet = new Set(
    sportSkipRows.map((r) => `${r.eventId}|${r.userId}|${fromDateColumn(r.date)}`),
  );
  // Who's playing a sport feed's games (0.920.0).
  const playRules = await loadPlayRules(days[0], addDays(days[days.length - 1], 1));
  function attendanceState(eventId: string, userId: string, iso: string, feed?: string | null): string {
    const key = `${eventId}|${userId}|${iso}`;
    if (attendedSet.has(key)) return "ATTENDED";
    if (declinedSet.has(key)) return "DECLINED";
    // A feed's game on a day they don't play: not playing, as a "No".
    if (feed && !playsIn(playRules, { id: eventId, externalCalendarId: feed, fromFeed: true }, userId, iso)) return "DECLINED";
    return "UNKNOWN";
  }

  // Class attendance: a ClassCheckin (attended true/false) per class per person per
  // day; absent = unknown. Same three markers as sport.
  const classCheckinRows = await prisma.classCheckin.findMany({
    where: { date: { gte: rangeStart, lte: rangeEnd } },
    select: { classId: true, userId: true, date: true, attended: true },
  });
  const classCheckinMap = new Map<string, boolean>();
  for (const r of classCheckinRows) {
    classCheckinMap.set(`${r.classId}|${r.userId}|${fromDateColumn(r.date)}`, r.attended);
  }
  function classAttendanceState(classId: string, userId: string, iso: string): string {
    const v = classCheckinMap.get(`${classId}|${userId}|${iso}`);
    if (v === undefined) return "UNKNOWN";
    return v ? "ATTENDED" : "DECLINED";
  }

  const events = await prisma.event.findMany({
    where: {
      AND: [
        ownerFilter(userId),
        // Tombstones for a deleted single occurrence never render; they only
        // exist so the parent series skips their date.
        { cancelled: false },
        {
          OR: [
            // Ordinary events overlapping the window.
            { startsAt: { lt: rangeEnd }, endsAt: { gte: rangeStart } },
            // Repeating ones may have started long before it.
            { rrule: { not: null }, startsAt: { lt: rangeEnd } },
          ],
        },
      ],
    },
    orderBy: { startsAt: "asc" },
    include: {
      user: { select: { name: true, displayName: true, color: true } },
      externalCalendar: { select: { name: true, memberIds: true, sportWorkout: true, isWork: true } },
      eventType: { select: { id: true, name: true, color: true, sportWorkout: true, defaultReminder: true, backpacking: true } },
      schoolClass: { select: { id: true } },
      participants: { select: { userId: true, user: { select: { color: true, name: true, displayName: true } } } },
    },
  });

  const timed: GridEvent[] = [];
  const allDay: GridEvent[] = [];

  const tz = householdTz();

  // Single-occurrence edits detach a child event marked with the original date
  // it overrides. Gather those dates per parent so the series skips them; the
  // child itself renders as an ordinary event (fetched above by overlap), even
  // if it was moved to a different day.
  const overrideRows = await prisma.event.findMany({
    where: {
      recurrenceId: { not: null },
      recurrenceDate: { not: null, gte: rangeStart, lt: rangeEnd },
    },
    select: { recurrenceId: true, recurrenceDate: true },
  });
  // v0.852: events made for a family reward get a trophy.
  const rewardEventIds = new Set(
    (
      await prisma.coopProposal.findMany({
        where: { eventId: { in: (events as { id: string }[]).map((e) => e.id) } },
        select: { eventId: true },
      })
    )
      .map((r) => r.eventId)
      .filter((id): id is string => Boolean(id)),
  );
  const skipDates = new Map<string, Set<string>>();
  // The override's date is the occurrence it replaces — resolved through the
  // series (occurrenceDayFor), so one filed against the after-midnight piece
  // still hides its occurrence instead of showing beside it.
  type SeriesRow = { id: string; startsAt: Date; endsAt: Date; allDay: boolean; rrule: string | null };
  const seriesById = new Map<string, SeriesRow>(
    (events as SeriesRow[]).filter((e) => e.rrule).map((e) => [e.id, e] as const),
  );
  for (const r of overrideRows) {
    if (!r.recurrenceId || !r.recurrenceDate) continue;
    const parent = seriesById.get(r.recurrenceId);
    const rawISO = fromDateColumn(r.recurrenceDate);
    const iso = parent ? occurrenceOfRow(parent, rawISO) : rawISO;
    const set = skipDates.get(r.recurrenceId) ?? new Set<string>();
    set.add(iso);
    skipDates.set(r.recurrenceId, set);
  }

  for (const e of events) {
    // A repeating event contributes one entry per occurrence in range;
    // everything else contributes itself.
    const starts =
      e.rrule && !e.externalCalendarId
        ? occurrencesIn(
            e.startsAt,
            e.rrule,
            days[0],
            days[days.length - 1],
            eventTz(e.allDay),
          )
        : [e.startsAt];

    const skip = e.rrule ? skipDates.get(e.id) : undefined;

    // A repeating event's occurrences are each one occurrence long, whatever
    // span an older save stored (occurrenceSpanMs).
    const durationMs =
      e.rrule && !e.externalCalendarId
        ? occurrenceSpanMs(e.startsAt, e.endsAt, e.allDay, eventTz(e.allDay))
        : e.endsAt.getTime() - e.startsAt.getTime();

    for (const occurrenceStart of starts) {
      // Occurrence replaced by a single-occurrence edit — the child renders it.
      if (skip && skip.has(eventParts(occurrenceStart, e.allDay).iso)) continue;
      addOccurrence(e, occurrenceStart, durationMs);
    }
  }

  function addOccurrence(
    e: (typeof events)[number],
    startsAt: Date,
    durationMs: number,
  ) {
    // All-day events are read in UTC (eventTz), timed ones in the household
    // zone; reading all-day ones locally made each start the evening before.
    const start = eventParts(startsAt, e.allDay);
    const end = eventParts(new Date(startsAt.getTime() + durationMs), e.allDay);

    // A custom event type sets its own color (a "Hockey game" is that color
    // for everyone); otherwise it's the owner's color, or the family color
    // for shared events.
    const eventType = (e as { eventType?: { id: string; name: string; color: string; sportWorkout?: boolean; backpacking?: boolean } | null })
      .eventType;
    const color = eventType?.color
      ? eventType.color
      : (e.kind as string) === "OTHER"
        ? MEDICAL_RED
        : e.isFamily
          ? familyColor
          : (e.user?.color ?? familyColor);

    const suffix = e.rrule ? `-${start.iso}` : "";

    // Everyone whose column this event belongs in: the owner plus participants.
    // Family/shared events span all columns, so they carry no members.
    const participantIds =
      (e as { participants?: { userId: string }[] }).participants?.map(
        (p) => p.userId,
      ) ?? [];
    const subMemberIds =
      (e.externalCalendar as { memberIds?: string[] } | null)?.memberIds ?? [];
    const memberIds = e.isFamily
      ? []
      : Array.from(
          new Set([
            ...(e.userId ? [e.userId] : []),
            ...participantIds,
            ...subMemberIds,
          ]),
        );

    // Distinct profile colors of everyone on a shared event (owner +
    // participants). Two or more → the block paints their colors; otherwise the
    // single `color` above is used.
    const participantColors =
      (e as { participants?: { user?: { color?: string } | null }[] })
        .participants?.map((p) => p.user?.color)
        .filter((c): c is string => Boolean(c)) ?? [];
    const subMemberColors = subMemberIds
      .map((id) => memberInfoById.get(id)?.color)
      .filter((c): c is string => Boolean(c));
    const memberColors = e.isFamily
      ? []
      : Array.from(
          new Set(
            [e.user?.color, ...participantColors, ...subMemberColors].filter(
              (c): c is string => Boolean(c),
            ),
          ),
        );

    // Every person the event belongs to, by name (owner + participants) — a
    // shared event functions like one event per person, so all names show.
    const participantNames =
      (e as { participants?: { user?: { name?: string; displayName?: string } | null }[] })
        .participants?.map((p) => p.user?.displayName ?? p.user?.name)
        .filter((n): n is string => Boolean(n)) ?? [];
    const ownerNm = e.user?.displayName ?? e.user?.name;
    const subMemberNames = (
      (e.externalCalendar as { memberIds?: string[] } | null)?.memberIds ?? []
    )
      .map((id) => memberNameById.get(id))
      .filter((n): n is string => Boolean(n));
    const memberNames = e.isFamily
      ? []
      : Array.from(
          new Set([
            ...(ownerNm ? [ownerNm] : []),
            ...participantNames,
            ...subMemberNames,
          ]),
        );
    const everyone =
      e.isFamily || (activeCount >= 2 && memberIds.length >= activeCount);
    const whoLabel = e.isFamily
      ? "Family"
      : everyone
        ? "Everyone"
        : whoLabelFrom(memberNames);

    // Per-member attendance (owner + participants), for sport and class events,
    // never for family events. state is "" for others (name shown, no icon).
    const isSport = Boolean(eventType?.sportWorkout || e.externalCalendar?.sportWorkout);
    // A sport feed's own game (0.920.0): who plays it goes by their days.
    const feedOf = e.externalCalendar?.sportWorkout && !eventType ? (e.externalCalendarId ?? null) : null;
    const classId = (e as { schoolClass?: { id: string } | null }).schoolClass?.id ?? null;
    const isClass = (e.kind as string) === "CLASS" && classId != null;
    const memberPairs: { id: string; name: string }[] = e.isFamily
      ? []
      : [
          ...(e.userId && ownerNm ? [{ id: e.userId, name: ownerNm }] : []),
          ...((e as {
            participants?: { userId: string; user?: { name?: string; displayName?: string } | null }[];
          }).participants ?? [])
            .map((p) => ({ id: p.userId, name: p.user?.displayName ?? p.user?.name ?? "" }))
            .filter((p) => p.name),
          ...(
            (e.externalCalendar as { memberIds?: string[] } | null)?.memberIds ?? []
          )
            .map((id) => ({ id, name: memberNameById.get(id) ?? "" }))
            .filter((p) => p.name),
        ];
    const seenMember = new Set<string>();
    const attendees = memberPairs
      .filter((m) => (seenMember.has(m.id) ? false : (seenMember.add(m.id), true)))
      .map((m) => ({
        name: m.name,
        state: isSport
          ? attendanceState(e.id, m.id, start.iso, feedOf)
          : isClass
            ? classAttendanceState(classId!, m.id, start.iso)
            : "",
      }));

    // Work and backpacking sit behind the day (v0.788): other events go on
    // top at full width. A work feed's shifts take the feed's display name;
    // the feed's own title moves to the details.
    const isWorkFeed = Boolean((e.externalCalendar as { isWork?: boolean } | null)?.isWork);
    const background = (e.kind as string) === "WORK" || isWorkFeed || Boolean(eventType?.backpacking);
    const friendly = isWorkFeed && e.externalCalendar?.name ? e.externalCalendar.name : null;
    const base = {
      id: `${e.id}${suffix}`,
      startDayISO: start.iso,
      startMinExact: start.minutes,
      endDayISO: end.iso,
      endMinExact: end.minutes,
      title: friendly ?? e.title,
      feedTitle: friendly && friendly !== e.title ? e.title : null,
      background,
      location:
        (e as { locationOverride?: string | null }).locationOverride ??
        e.location,
      locationName: null,
      notes: (e as { notes?: string | null }).notes ?? null,
      reminders: (e as { reminders?: number[] }).reminders ?? [],
      reminderUserIds: (e as { reminderUserIds?: string[] }).reminderUserIds ?? [],
      didNotAttend: isSport && e.userId != null && attendanceState(e.id, e.userId, start.iso, feedOf) === "DECLINED",
      attendees,
      // Playing / Not playing for each person (0.920.0), on every sport event
      // since 0.922.0: a feed's own game goes by their days.
      ...(isSport && memberPairs.length > 0
        ? {
            play: memberPairs
              .filter((m, i, a) => a.findIndex((x) => x.id === m.id) === i)
              .map((m) => ({ userId: m.id, name: m.name, playing: playsIn(playRules, { id: e.id, externalCalendarId: e.externalCalendarId, fromFeed: !!feedOf }, m.id, start.iso) })),
          }
        : {}),
      color,
      memberColors,
      isFamily: e.isFamily,
      ownerId: e.isFamily ? null : (e.userId ?? null),
      memberIds,
      shade: (e as { shadeDay?: boolean }).shadeDay ?? true,
      ownerName: e.isFamily
        ? "Family"
        : (e.user?.displayName ?? e.user?.name ?? "Family"),
      memberNames,
      whoLabel,
      everyone,
      reward: rewardEventIds.has(e.recurrenceId ?? e.id),
      kind: eventType?.name ?? (e.kind as string),
      bgKey: bgKeyForKind(eventType?.name ?? (e.kind as string)),
      calendarName: e.externalCalendar?.name ?? null,
      eventId: e.id,
      recurring: Boolean(e.rrule),
      recurLabel: recurLabelOf(e.rrule),
      external: Boolean(e.externalCalendarId),
      externalCalendarId: e.externalCalendarId ?? null,
      eventTypeId: eventType?.id ?? null,
    };

    if (e.allDay) {
      // An all-day event covers every day from its start through the day before
      // its exclusive end (a one-day event stays on its single day). Each day
      // gets its own entry so a multi-day event (a vacation) shows and shades
      // across its whole span.
      const lastISO = eventParts(
        new Date(startsAt.getTime() + durationMs - 1),
        true,
      ).iso;
      for (const d of days) {
        if (d < start.iso || d > lastISO) continue;
        allDay.push({
          ...base,
          id: `${base.id}-${d}`,
          dayISO: d,
          startMin: 0,
          endMin: 1440,
          timeLabel: "All day",
          allDay: true,
        });
      }
      return;
    }

    // An event running past midnight is split into one segment per day it
    // touches, so the tail shows on the next day instead of being cut off.
    // Each segment is clipped to its own day; the label keeps the true span.
    // The last day occupied is the day holding the final instant (an event
    // ending at exactly midnight belongs to the day before, not the next).
    const lastISO = localParts(
      new Date(startsAt.getTime() + durationMs - 1),
    ).iso;

    for (const d of days) {
      if (d < start.iso || d > lastISO) continue;
      const segStart = d === start.iso ? start.minutes : 0;
      const segEnd = d === end.iso ? end.minutes : 1440;
      timed.push({
        ...base,
        id: `${base.id}-${d}`,
        dayISO: d,
        startMin: segStart,
        endMin: Math.max(segEnd, segStart + 20),
        timeLabel: `${start.label} – ${end.label}`,
        allDay: false,
      });
    }
  }

  allDay.push(...(await birthdayEvents(days, familyColor)));
  allDay.push(...(await holidayEvents(days)));

  if (includeSchoolWork) {
    const marks = await applySchoolWork(days, userId, timed);
    for (const m of marks) {
      if (m.allDay) allDay.push(m);
      else timed.push(m);
    }
  }

  const addrNames = await savedAddressNames();
  for (const e of timed) e.locationName = nameFor(e.location, addrNames);
  for (const e of allDay) e.locationName = nameFor(e.location, addrNames);

  return { days, timed, allDay };
}

/** Format minutes-from-midnight as a clock label (e.g. 870 → "2:30 PM"). */
function minuteLabel(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const d = new Date(Date.UTC(2000, 0, 1, h, m));
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(d);
}

/** A short human recurrence label from an rrule's FREQ, or null for one-offs. */
function recurLabelOf(rrule: string | null): string | null {
  if (!rrule) return null;
  const m = /FREQ=([A-Z]+)/.exec(rrule);
  switch (m?.[1]) {
    case "DAILY":
      return "Daily";
    case "WEEKLY":
      return "Weekly";
    case "MONTHLY":
      return "Monthly";
    case "YEARLY":
      return "Yearly";
    default:
      return "Repeats";
  }
}

/**
 * Pending school work placed on the calendar by due date. Work due on a day
 * its class meets rides that class's meeting block as a small per-student badge
 * (one icon per student with work due, dropping off as each is completed),
 * rather than stacking separate blocks on the same time. Everything else — no
 * class, or a class that doesn't meet that day — shows as its own marker
 * (timed if it has a due time, else an all-day chip). One shared color;
 * respects the person filter; behind the calendar's "School work" filter.
 *
 * Mutates `timedEvents` to attach badges to class blocks, and returns the
 * standalone markers to append.
 */
async function applySchoolWork(
  days: string[],
  userId: string | string[] | undefined,
  timedEvents: GridEvent[],
): Promise<GridEvent[]> {
  const rangeStart = toDateColumn(days[0]);
  const rangeEndExclusive = new Date(
    toDateColumn(days[days.length - 1]).getTime() + 86_400_000,
  );
  const daySet = new Set(days);

  const userWhere =
    userId === undefined
      ? {}
      : Array.isArray(userId)
        ? { userId: { in: userId } }
        : { userId };

  const tasks = await prisma.task.findMany({
    where: {
      category: "SCHOOL",
      status: "PENDING",
      dueDate: { gte: rangeStart, lt: rangeEndExclusive },
      schoolWork: { isNot: null },
      ...userWhere,
    },
    select: {
      id: true,
      title: true,
      userId: true,
      dueDate: true,
      user: { select: { name: true, displayName: true, color: true } },
      schoolWork: {
        select: {
          type: true,
          dueMinutes: true,
          class: { select: { eventId: true, name: true } },
        },
      },
    },
  });

  // Index the class meeting blocks already on the grid by event + day, so a
  // work item due on a meeting day can ride that block instead of stacking.
  const classBlocks = new Map<string, GridEvent>();
  for (const ev of timedEvents) {
    if (ev.kind === "CLASS") classBlocks.set(`${ev.eventId}|${ev.dayISO}`, ev);
  }

  // When a student has several items on one class block, show one badge with
  // the "highest" type (a test outranks a project, an assignment, homework).
  const rank: Record<string, number> = {
    TEST: 0,
    PROJECT: 1,
    ASSIGNMENT: 2,
    HOMEWORK: 3,
  };
  const badges = new Map<string, Map<string, string>>();

  const markers: GridEvent[] = [];

  for (const t of tasks) {
    const dueISO = fromDateColumn(t.dueDate);
    if (!daySet.has(dueISO)) continue;
    const sw = t.schoolWork;
    if (!sw) continue;

    const classEventId = sw.class?.eventId ?? null;
    const key = classEventId ? `${classEventId}|${dueISO}` : null;

    // Rides the class block if that class actually meets that day.
    if (key && classBlocks.has(key)) {
      let perStudent = badges.get(key);
      if (!perStudent) {
        perStudent = new Map<string, string>();
        badges.set(key, perStudent);
      }
      const existing = perStudent.get(t.userId);
      if (existing === undefined || rank[sw.type] < rank[existing]) {
        perStudent.set(t.userId, sw.type);
      }
      continue;
    }

    // Otherwise it's a standalone marker.
    const ownerName = t.user?.displayName ?? t.user?.name ?? "";
    const markerBase = {
      title: t.title,
      location: null,
      locationName: null,
      color: t.user?.color ?? CATEGORY_COLORS.SCHOOL,
      memberColors: [],
      isFamily: false,
      ownerId: t.userId,
      memberIds: [t.userId],
      shade: false,
      ownerName,
      notes: null,
      didNotAttend: false,
      attendees: [],
      memberNames: ownerName ? [ownerName] : [],
      whoLabel: ownerName || "Family",
      kind: "SCHOOLWORK",
      calendarName: null,
      eventId: t.id,
      recurring: false,
      recurLabel: null,
      external: false,
      schoolType: sw.type as string,
      schoolClassName: sw.class?.name ?? null,
    };

    if (sw.dueMinutes == null) {
      markers.push({
        ...markerBase,
        id: `sw-${t.id}`,
        dayISO: dueISO,
        startMin: 0,
        endMin: 1440,
        timeLabel: "Due",
        allDay: true,
      });
    } else {
      const start = Math.max(0, Math.min(1439, sw.dueMinutes));
      markers.push({
        ...markerBase,
        id: `sw-${t.id}`,
        dayISO: dueISO,
        startMin: start,
        endMin: Math.min(1440, start + 30),
        timeLabel: `Due ${minuteLabel(start)}`,
        allDay: false,
      });
    }
  }

  // Attach the per-student badges to their class blocks.
  for (const [key, perStudent] of badges) {
    const block = classBlocks.get(key);
    if (!block) continue;
    block.schoolBadges = Array.from(perStudent.entries()).map(
      ([uid, type]) => ({ userId: uid, type }),
    );
  }

  return markers;
}

/** Everything on one day, for the dashboard strip and the day view. */
export async function loadDaySchedule(dayISO: string, userId?: string) {
  const { timed, allDay } = await loadRange([dayISO], userId);
  return {
    timed: timed.filter((e) => e.dayISO === dayISO),
    allDay: allDay.filter((e) => e.dayISO === dayISO),
  };
}

export type DayTask = {
  id: string;
  title: string;
  category: string;
  dayISO: string;
  status: string;
  ownerName: string;
  color: string;
};

/**
 * Untimed work for the same week, shown beside the schedule. These have no
 * duration so they can't sit on the grid, but they're half of what a day
 * actually holds.
 */
export async function loadWeekTasks(
  anchorISO: string,
  userId?: string,
): Promise<DayTask[]> {
  return loadTasksForDays(weekDays(anchorISO), userId);
}

export async function loadTasksForDays(
  days: string[],
  userId?: string | string[],
): Promise<DayTask[]> {
  await rollPausedPlans(); // paused classes never show as late (v0.702)
  const rows = await prisma.task.findMany({
    where: {
      ...idFilter(userId),
      isOpen: false,
      dueDate: {
        gte: toDateColumn(days[0]),
        lte: toDateColumn(days[days.length - 1]),
      },
    },
    orderBy: [{ dueDate: "asc" }, { sortOrder: "asc" }],
    include: {
      user: { select: { name: true, displayName: true, color: true } },
    },
  });

  return rows.map((t) => ({
    id: t.id,
    title: t.title,
    category: t.category as string,
    dayISO: fromDateColumn(t.dueDate),
    status: t.status as string,
    ownerName: t.user.displayName ?? t.user.name,
    // Always the owner's color, so you can tell whose event it is even when
    // several people are shown at once.
    color: t.user.color,
  }));
}
