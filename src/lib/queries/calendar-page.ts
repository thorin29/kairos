import "server-only";
import { prisma } from "@/lib/prisma";
import { eventsForReminders, remindersFor } from "@/lib/calendar/my-reminders";
import {
  loadRange,
  loadEventTypes,
  type GridEvent,
} from "@/lib/queries/calendar";
import { syncStaleCalendars } from "@/lib/calendar/sync";

// Refresh stale ICS feeds without blocking the calendar response. The GET
// returns what PostgreSQL already holds immediately; feeds catch up in the
// background and the next load picks them up. Single-flight so a burst of
// calendar loads can't stampede the external fetches.
let icsRefreshInFlight = false;
/** Stale outside feeds refresh in the background, one pass at a time; the
 *  page shows what's stored now (the web pages too, 0.877.1). */
export function refreshCalendarsInBackground(): void {
  if (icsRefreshInFlight) return;
  icsRefreshInFlight = true;
  void syncStaleCalendars()
    .catch(() => {})
    .finally(() => {
      icsRefreshInFlight = false;
    });
}
import {
  addDays,
  addMonths,
  formatMonth,
  monthGridDays,
  startOfMonth,
  startOfWeek,
  weekDays,
} from "@/lib/dates";
import { getFamilyColor, getCalendarPrefs } from "@/lib/settings";
import { getHolidayColor } from "@/lib/holidays";
import { loadCalendarPrefs, type CalView } from "@/lib/calendar/prefs";
import { recolorForPersonal } from "@/lib/calendar/colors";
import { householdTz } from "@/lib/dates";

/**
 * The read-only "my calendar" the app's Calendar screen paints (Phase 1: Month,
 * Agenda, Day). Mirrors src/app/calendar/personal-calendar.tsx exactly — same
 * saved prefs (view, which people/subscriptions/family/school-work are shown),
 * same filtering, and the same server-side recolor from the person's saved
 * color choices — but returns JSON instead of rendering. Editing, the options
 * drawer, the time-grid views, and color controls are later phases.
 */

export type CalEvent = {
  id: string;
  startDayISO: string;
  startMinExact: number;
  endDayISO: string;
  endMinExact: number;
  eventId: string;
  title: string;
  location: string | null;
  dayISO: string;
  allDay: boolean;
  startMin: number;
  endMin: number;
  timeLabel: string;
  color: string;
  memberColors: string[];
  isFamily: boolean;
  shade: boolean;
  kind: string;
  bgKey: string | null;
  ownerName: string;
  whoLabel: string;
  notes: string | null;
  didNotAttend: boolean;
  attendees: { name: string; state: string }[];
  ownerId: string | null;
  eventTypeId: string | null;
  /** This viewer's reminders (v0.774: their own if set, else the event's
   *  when they're on it). */
  reminders: number[];
  /** The event's own (suggested) reminders, for the edit form. */
  eventReminders?: number[];
  /** True when the viewer set their own. */
  myReminders?: boolean;
  reminderUserIds: string[];
  /** Everyone this event belongs to (owner + participants); minus owner = the
   *  shared-with people, for edit prefill. */
  memberIds: string[];
  calendarName: string | null;
  recurring: boolean;
  recurLabel: string | null;
  external: boolean;
  schoolType: string | null;
  schoolClassName: string | null;
  /** v0.788: work or backpacking, drawn behind the day. */
  background: boolean;
  /** v0.788: a work feed's own title when `title` is the feed's name. */
  feedTitle: string | null;
  /** v0.852: a family reward's event (gold trophy). */
  reward: boolean;
  /** v0.852: covers the whole household (show "Everyone"). */
  everyone: boolean;
};

export type CalendarOptions = {
  people: { id: string; name: string; color: string }[];
  subscriptions: { id: string; name: string; ownerName: string | null; color: string }[];
  shownPeople: string[];
  shownSubs: string[];
  showFamily: boolean;
  showSchoolWork: boolean;
  /** Whether this person may add to the family calendar / manage birthdays +
   *  repeats (parent or admin). */
  canManageFamily: boolean;
  /** Custom event types, for the type picker. */
  eventTypes: { id: string; name: string; color: string; defaultMinutes: number | null; defaultReminder: number | null; backpacking: boolean }[];
  /** Phase 5 color personalization: current prefs + the fallback colors the
   *  picker shows for unset slots. */
  colorPrefs: {
    personalizeColors: boolean;
    othersMode: string;
    othersColor: string | null;
    holidayColor: string | null;
    familyColor: string | null;
    nowColor: string | null;
    kindColors: Record<string, string>;
    eventTypeColors: Record<string, string>;
    subColors: Record<string, string>;
  };
  meColor: string;
  holidaySystemColor: string;
  familySystemColor: string;
  nowSystemColor: string;
};

export type CalendarPagePayload = {
  today: string;
  view: CalView;
  date: string;
  heading: string;
  /** The household timezone (IANA id), so the app's now-line is placed in
   *  household time even when the device is in another zone. */
  timezone: string;
  /** The ISO days this view covers (month = 42-day grid, week = 7, etc.). */
  rangeDays: string[];
  /** Prev/next anchor dates for this view's paging. */
  prevDate: string;
  nextDate: string;
  events: CalEvent[];
  /** The now-line color, resolved from the person's saved prefs (for the
   *  time-grid views). */
  nowColor: string;
  /** The 42-day month grid containing `date`, for the Month view and the
   *  date-picker on the other views. */
  monthDays: string[];
  /** Up to three distinct colors per day in that month, for dots. */
  monthDots: Record<string, string[]>;
  /** Filter options + current selections, for the options drawer. */
  options: CalendarOptions;
};

/** Heading for a two-ISO span: one month, cross-month, or cross-year. */
function spanHeading(startISO: string, endISO: string): string {
  const sY = startISO.slice(0, 4);
  const eY = endISO.slice(0, 4);
  const sM = startISO.slice(5, 7);
  const eM = endISO.slice(5, 7);
  const abbr = (iso: string) =>
    new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short" }).format(
      new Date(`${iso}T00:00:00Z`),
    );
  if (sY === eY && sM === eM) return formatMonth(startISO);
  if (sY === eY) return `${abbr(startISO)} \u2013 ${abbr(endISO)} ${sY}`;
  return `${abbr(startISO)} ${sY} \u2013 ${abbr(endISO)} ${eY}`;
}

const valid = (v?: string): v is CalView =>
  v === "month" ||
  v === "week" ||
  v === "three_day" ||
  v === "day" ||
  v === "agenda";

function toWire(e: GridEvent): CalEvent {
  return {
    id: e.id,
    startDayISO: e.startDayISO ?? e.dayISO,
    startMinExact: e.startMinExact ?? e.startMin,
    endDayISO: e.endDayISO ?? e.dayISO,
    endMinExact: e.endMinExact ?? e.endMin,
    eventId: e.eventId,
    title: e.title,
    location: e.location,
    dayISO: e.dayISO,
    allDay: e.allDay,
    startMin: e.startMin,
    endMin: e.endMin,
    timeLabel: e.timeLabel,
    color: e.color,
    memberColors: e.memberColors,
    isFamily: e.isFamily,
    shade: e.shade,
    kind: e.kind,
    bgKey: e.bgKey ?? null,
    ownerName: e.ownerName,
    whoLabel: e.whoLabel,
    notes: e.notes,
    didNotAttend: e.didNotAttend,
    attendees: e.attendees,
    ownerId: e.ownerId,
    eventTypeId: e.eventTypeId ?? null,
    reminders: e.reminders ?? [],
    reminderUserIds: e.reminderUserIds ?? [],
    memberIds: e.memberIds,
    calendarName: e.calendarName,
    recurring: e.recurring,
    recurLabel: e.recurLabel ?? null,
    external: e.external,
    schoolType: e.schoolType ?? null,
    schoolClassName: e.schoolClassName ?? null,
    background: e.background ?? false,
    feedTitle: e.feedTitle ?? null,
    reward: e.reward ?? false,
    everyone: e.everyone ?? false,
  };
}

/**
 * Which events a person's own calendar shows, and in which colors: family
 * events only if they show family, a subscribed feed only if it's switched on,
 * and every color through their saved choices (others greyed, kind colors…).
 * Shared by the Calendar screen and the home-screen widget, so the two can't
 * disagree about what an event looks like.
 */
export function personalEventRules(
  userId: string,
  prefs: Awaited<ReturnType<typeof loadCalendarPrefs>>,
  shownSubs: Set<string>,
): { keep: (e: GridEvent) => boolean; recolor: (e: GridEvent) => GridEvent } {
  const colorPrefs = {
    personalizeColors: prefs.personalizeColors,
    othersMode: prefs.othersMode,
    othersColor: prefs.othersColor,
    holidayColor: prefs.holidayColor,
    familyColor: prefs.familyColor,
    kindColors: prefs.kindColors,
    eventTypeColors: prefs.eventTypeColors,
    subColors: prefs.subColors,
  };
  return {
    keep: (e: GridEvent) =>
      (!e.isFamily || prefs.showFamily) &&
      (!e.external ||
        (e.externalCalendarId ? shownSubs.has(e.externalCalendarId) : true)),
    recolor: (e: GridEvent) => recolorForPersonal(e, colorPrefs, userId),
  };
}

/**
 * A person's events for a run of days, filtered and colored exactly as their
 * Calendar shows them. `people` overrides whose events are included (the
 * widget's "whole family"); null uses the people they show on their calendar.
 * Sorted per day: all-day first, then by start.
 */
export async function loadPersonalEvents(
  userId: string,
  days: string[],
  people: string[] | null,
): Promise<CalEvent[]> {
  const prefs = await loadCalendarPrefs(userId);
  const subs = (await prisma.externalCalendar.findMany({
    where: { isActive: true },
    select: { id: true },
  })) as { id: string }[];
  const shownSubs = new Set(prefs.shownSubs ?? subs.map((s) => s.id));
  const { keep, recolor } = personalEventRules(userId, prefs, shownSubs);
  const range = await loadRange(
    days,
    people ?? prefs.shownPeople ?? [userId],
    prefs.showSchoolWork,
  );
  refreshCalendarsInBackground();
  return [...range.allDay, ...range.timed]
    .filter(keep)
    .map(recolor)
    .map(toWire)
    .sort(
      (a, b) =>
        a.dayISO.localeCompare(b.dayISO) ||
        Number(b.allDay) - Number(a.allDay) ||
        a.startMin - b.startMin,
    );
}

export async function loadCalendarPagePayload(
  userId: string,
  todayISO: string,
  rawView?: string,
  rawDate?: string,
): Promise<CalendarPagePayload> {
  const prefs = await loadCalendarPrefs(userId);
  const view: CalView = valid(rawView) ? rawView : prefs.view;
  const date =
    rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : todayISO;

  const [subsRaw, familyColor, calPrefs, people, eventTypes, self] = await Promise.all([
    prisma.externalCalendar.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        color: true,
        isFamily: true,
        userId: true,
        user: { select: { displayName: true, name: true, color: true } },
      },
    }),
    getFamilyColor(),
    getCalendarPrefs(),
    prisma.user.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, displayName: true, color: true },
    }),
    loadEventTypes(),
    prisma.user.findUnique({ where: { id: userId }, select: { role: true, kind: true } }),
  ]);
  const holidaySystemColor = await getHolidayColor();
  const canManageFamily = self?.role === "ADMIN" || self?.kind === "PARENT";

  const subs = subsRaw.map((s) => ({
    id: s.id,
    name: s.name,
    ownerName: s.isFamily ? "Family" : (s.user?.displayName ?? s.user?.name ?? null),
    color: s.color ?? s.user?.color ?? familyColor,
    userId: s.userId,
  }));

  // Defaults resolve here, exactly like the web: unset people → just me; unset
  // subscriptions → the ones I own; an explicit empty list means "show none".
  const shownPeople = prefs.shownPeople ?? [userId];
  // Opt-out default: with no saved preference, every active feed is visible
  // (not just your own), so new household calendars show for everyone until
  // they choose to hide one. School work stays governed by showSchoolWork.
  const shownSubs = prefs.shownSubs ?? subs.map((s: { id: string }) => s.id);
  const subsSet = new Set<string>(shownSubs as string[]);

  const days =
    view === "month"
      ? monthGridDays(date)
      : view === "week"
        ? weekDays(date)
        : view === "three_day"
          ? [date, addDays(date, 1), addDays(date, 2)]
          : [date];

  const stepDate = (n: number) =>
    view === "month"
      ? addMonths(startOfMonth(date), n)
      : view === "week"
        ? addDays(startOfWeek(date), n * 7)
        : view === "three_day"
          ? addDays(date, n * 3)
          : addDays(date, n);

  refreshCalendarsInBackground();

  const { keep, recolor } = personalEventRules(userId, prefs, subsSet);

  const rawRange = await loadRange(days, shownPeople, prefs.showSchoolWork);
  const timed = rawRange.timed.filter(keep).map(recolor);
  const allDay = rawRange.allDay.filter(keep).map(recolor);
  const events = [...allDay, ...timed].map(toWire);

  // Each event shows this viewer's own reminders (v0.774): theirs if they set
  // them, else the event's when they're on it.
  if (userId && events.length > 0) {
    const mine = await remindersFor(userId, await eventsForReminders(events.map((e) => e.eventId)));
    for (const e of events) {
      const r = mine.get(e.eventId);
      if (r) {
        e.eventReminders = e.reminders;
        e.reminders = r.minutes;
        e.myReminders = r.mine;
      }
    }
  }

  // Month grid + dots. When the view already spans the month grid we reuse the
  // events; otherwise load the month separately (matches the web).
  const monthDays = monthGridDays(date);
  const monthDots: Record<string, string[]> = {};
  let forDots: GridEvent[];
  if (view === "month") {
    forDots = [...allDay, ...timed];
  } else {
    const mr = await loadRange(monthDays, shownPeople, prefs.showSchoolWork);
    forDots = [...mr.allDay, ...mr.timed].filter(keep).map(recolor);
  }
  for (const e of forDots) {
    const arr = monthDots[e.dayISO] ?? (monthDots[e.dayISO] = []);
    if (arr.length < 3 && !arr.includes(e.color)) arr.push(e.color);
  }

  const heading =
    view === "month"
      ? formatMonth(date)
      : view === "week"
        ? spanHeading(days[0], days[6])
        : view === "three_day"
          ? spanHeading(days[0], days[2])
          : formatMonth(date);

  // Now-line color follows the admin default unless the person overrode it
  // (and only while personalization is on) — same rule as the web.
  const nowColor =
    prefs.personalizeColors && prefs.nowColor ? prefs.nowColor : calPrefs.nowColor;

  return {
    today: todayISO,
    view,
    date,
    heading,
    timezone: householdTz(),
    rangeDays: days,
    prevDate: stepDate(-1),
    nextDate: stepDate(1),
    events,
    nowColor,
    monthDays,
    monthDots,
    options: {
      people: people.map((p) => ({
        id: p.id,
        name: p.displayName ?? p.name,
        color: p.color,
      })),
      subscriptions: subs.map((s) => ({
        id: s.id,
        name: s.name,
        ownerName: s.ownerName,
        color: s.color,
      })),
      shownPeople,
      shownSubs,
      showFamily: prefs.showFamily,
      showSchoolWork: prefs.showSchoolWork,
      canManageFamily,
      eventTypes: eventTypes.map((t) => ({ id: t.id, name: t.name, color: t.color, defaultMinutes: t.defaultMinutes, defaultReminder: t.defaultReminder, backpacking: t.backpacking })),
      colorPrefs: {
        personalizeColors: prefs.personalizeColors,
        othersMode: prefs.othersMode,
        othersColor: prefs.othersColor,
        holidayColor: prefs.holidayColor,
        familyColor: prefs.familyColor,
        nowColor: prefs.nowColor,
        kindColors: prefs.kindColors,
        eventTypeColors: prefs.eventTypeColors,
        subColors: prefs.subColors,
      },
      // Fallbacks the color picker shows when a slot is unset.
      meColor: people.find((p) => p.id === userId)?.color ?? "#2563eb",
      holidaySystemColor,
      familySystemColor: familyColor,
      nowSystemColor: calPrefs.nowColor,
    },
  };
}
