import "server-only";
import {
  APPEARANCE_MODES,
  BACKGROUND_NAMES,
  THEME_NAMES,
  type AppearanceMode,
  type BackgroundName,
  type ThemeName,
} from "@/lib/themes";
import { prisma } from "@/lib/prisma";
import { DEFAULT_FAMILY_COLOR } from "@/lib/palette";

export const SCORING_START = "scoringStart";
export const FAMILY_COLOR = "familyColor";
export const FAMILY_AVATAR = "familyAvatar";
export const FAMILY_AVATAR_POS = "familyAvatarPosition";
export const CAL_NOW_COLOR = "calendar.nowColor";
export const CAL_RESET_SEC = "calendar.scrollResetSec";
export const CAL_BLOCK_MINUTES = "calendar.blockMinutes";
// How a shared event (two or more people) shows their colors: "bands" (vertical
// stripes, one per person) or "blend" (a single mixed hue that steers clear of
// brown). Bands by default — crisp and unambiguous.
export const CAL_SHARED_STYLE = "calendar.sharedStyle";
export const TIME_24H = "calendar.time24h";
export const WORKOUT_OVERDUE_DAYS = "workout.overdueDays";
export const SCHOOL_ROLLOVER_INTERVAL = "school.rolloverIntervalDays";
export const SCHOOL_ROLLOVER_SNOOZE = "school.rolloverSnoozeUntil";
export const BIBLE_BONUS_CENTS = "money.bibleBonusCents";
export const BIBLE_GRACE_DAYS = "money.bibleGraceDays";
export const BIBLE_GRACE_DEFAULT = 3;
export const BIBLE_GRACE_MAX = 31;
export const ROLLOVER_INTERVAL_DEFAULT = 7;
export const ROLLOVER_INTERVAL_MAX = 90;

/** Longest a workout prompt can stay overdue before it expires. */
export const WORKOUT_OVERDUE_MAX = 6;
export const WORKOUT_OVERDUE_DEFAULT = 6;

// Season length. "month" follows the calendar month (the original behavior);
// "weeks" runs fixed N-week seasons from an anchor date, so a household with a
// lighter workload can run longer seasons to reach a fuller ladder.
export const SEASON_MODE = "season.mode";
export const SEASON_WEEKS = "season.weeks";
export const SEASON_ANCHOR = "season.anchor";
export const SEASON_WEEKS_DEFAULT = 4;
export const SEASON_WEEKS_MAX = 26;

// The season tier every child must reach for the family co-op reward to unlock.
export const SEASON_COOP_FLOOR = "season.coopFloor";
export const SEASON_COOP_FLOOR_DEFAULT = 6;

export async function getCoopFloor(): Promise<number> {
  const raw = await getSetting(SEASON_COOP_FLOOR);
  const n = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(n)) return SEASON_COOP_FLOOR_DEFAULT;
  return Math.min(10, Math.max(1, n));
}

// How many "clean days" (a day where a child finished everything assigned that
// day) it takes to finish the month for the family goal. It accumulates and
// never drops, and is fair across loads — every child has daily chores and
// Bible to finish, whatever else lives in their account.
export const MONTH_GOAL_DAYS = "month.goalCleanDays";
export const MONTH_GOAL_DAYS_DEFAULT = 15;

export async function getMonthGoalDays(): Promise<number> {
  const raw = await getSetting(MONTH_GOAL_DAYS);
  const n = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(n)) return MONTH_GOAL_DAYS_DEFAULT;
  return Math.min(28, Math.max(1, n));
}

// The day of the month family-goal voting closes (v0.830); the most votes then
// wins on its own. Day N of the window in N-week seasons. Votes count through
// the close day itself.
export const COOP_VOTE_CLOSE_DAY = "coop.voteCloseDay";
export const COOP_VOTE_CLOSE_DAY_DEFAULT = 20;

export async function getCoopVoteCloseDay(): Promise<number> {
  const raw = await getSetting(COOP_VOTE_CLOSE_DAY);
  const n = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(n)) return COOP_VOTE_CLOSE_DAY_DEFAULT;
  return Math.min(28, Math.max(1, n));
}

// How many days before a reading goal's due date it surfaces as an action item
// on the reading button — a lead time, stored in days (the UI offers days/weeks/
// months and converts). 0 means no early surfacing: only the current (earliest
// unfinished) goal per book shows; a positive lead also floats a later goal once
// it's within that many days of its due date, as a heads-up that more is coming.
export const READING_REMINDER_LEAD_DAYS = "reading.reminderLeadDays";
export const READING_REMINDER_LEAD_DAYS_DEFAULT = 0;

export async function getReadingReminderLeadDays(): Promise<number> {
  const raw = await getSetting(READING_REMINDER_LEAD_DAYS);
  const n = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(n)) return READING_REMINDER_LEAD_DAYS_DEFAULT;
  return Math.min(365, Math.max(0, n));
}

export async function setReadingReminderLeadDays(days: number): Promise<void> {
  const n = Math.min(365, Math.max(0, Math.round(days)));
  await setSetting(READING_REMINDER_LEAD_DAYS, String(n));
}

export type SharedStyle = "bands" | "blend";

export type CalendarPrefs = {
  nowColor: string;
  scrollResetSec: number;
  blockMinutes: number;
  sharedStyle: SharedStyle;
};

/** Now-line color, the inactivity reset for manual scrolling, the default
 *  length of the block a tap/click drops on the grid, and how shared events
 *  combine people's colors. */
export async function getCalendarPrefs(): Promise<CalendarPrefs> {
  const [c, r, b, s] = await Promise.all([
    getSetting(CAL_NOW_COLOR),
    getSetting(CAL_RESET_SEC),
    getSetting(CAL_BLOCK_MINUTES),
    getSetting(CAL_SHARED_STYLE),
  ]);
  const sec = r != null ? parseInt(r, 10) : 60;
  const block = b != null ? parseInt(b, 10) : 30;
  return {
    nowColor: c ?? "#ef4444",
    scrollResetSec: Number.isFinite(sec) ? sec : 60,
    blockMinutes: Number.isFinite(block) && block > 0 ? block : 30,
    sharedStyle: s === "blend" ? "blend" : "bands",
  };
}

/**
 * How many days a workout prompt keeps showing as overdue before it expires
 * (greys out, stops counting, drops off "Carried over"). Clamped to
 * 0..WORKOUT_OVERDUE_MAX; the max is the day before the same weekday's workout
 * comes round again, so at the top of the range a missed workout lives exactly
 * until it's due again — pure succession. Defaults to that top value.
 */
export async function getWorkoutOverdueDays(): Promise<number> {
  const row = await prisma.appSetting.findUnique({
    where: { key: WORKOUT_OVERDUE_DAYS },
  });
  if (row?.value == null) return WORKOUT_OVERDUE_DEFAULT;
  const n = parseInt(row.value, 10);
  if (!Number.isFinite(n)) return WORKOUT_OVERDUE_DEFAULT;
  return Math.max(0, Math.min(WORKOUT_OVERDUE_MAX, n));
}

/** Read any stored setting by key. */
export async function getSetting(key: string): Promise<string | null> {
  const row = await prisma.appSetting.findUnique({ where: { key } });
  return row?.value ?? null;
}

// --- Appearance (household theme, admin-set) ------------------------------

export const APPEARANCE_THEME = "appearance.theme";
export const APPEARANCE_DARK = "appearance.dark"; // the old on/off switch
export const APPEARANCE_MODE = "appearance.mode"; // v0.710: system | light | dark
export const APPEARANCE_BACKGROUND = "appearance.background"; // v0.710

/** The whole-household theme, mode and background, applied to <html> in the
 *  layout. A household that only ever set the old dark switch keeps it: no
 *  mode saved yet reads that switch (on = dark, else light). */
export async function getAppearance(): Promise<{
  theme: ThemeName;
  mode: AppearanceMode;
  background: BackgroundName;
}> {
  const [t, d, m, b] = await Promise.all([
    getSetting(APPEARANCE_THEME),
    getSetting(APPEARANCE_DARK),
    getSetting(APPEARANCE_MODE),
    getSetting(APPEARANCE_BACKGROUND),
  ]);
  const theme = (THEME_NAMES as readonly string[]).includes(t ?? "")
    ? (t as ThemeName)
    : "teal";
  const mode: AppearanceMode = (APPEARANCE_MODES as readonly string[]).includes(m ?? "")
    ? (m as AppearanceMode)
    : d === "1"
      ? "dark"
      : "light";
  const background: BackgroundName = (BACKGROUND_NAMES as readonly string[]).includes(b ?? "")
    ? (b as BackgroundName)
    : "classic";
  return { theme, mode, background };
}

// Who may create a class from the calendar's "Class" event type. "admin" (the
// default) keeps it locked to parents; "anyone" lets any interactive user —
// e.g. an older kid adding their own classes — do it. Managing the subject,
// term and class-type pools stays admin-only either way.
export const SCHOOL_CLASS_FROM_CALENDAR = "school.classFromCalendar";
export type ClassFromCalendarMode = "admin" | "anyone";

export async function getClassFromCalendarMode(): Promise<ClassFromCalendarMode> {
  const raw = await getSetting(SCHOOL_CLASS_FROM_CALENDAR);
  return raw === "anyone" ? "anyone" : "admin";
}

/** The color of the shared Family calendar identity (birthdays, etc.). */
export async function getFamilyColor(): Promise<string> {
  const row = await prisma.appSetting.findUnique({
    where: { key: FAMILY_COLOR },
  });
  return row?.value ?? DEFAULT_FAMILY_COLOR;
}

export async function getUse24HourTime(): Promise<boolean> {
  const row = await prisma.appSetting.findUnique({ where: { key: TIME_24H } });
  return row?.value === "1";
}

export async function getFamilyAvatar(): Promise<{
  path: string | null;
  position: string;
}> {
  const [pathRow, posRow] = await Promise.all([
    prisma.appSetting.findUnique({ where: { key: FAMILY_AVATAR } }),
    prisma.appSetting.findUnique({ where: { key: FAMILY_AVATAR_POS } }),
  ]);
  return {
    path: pathRow?.value || null,
    position: posRow?.value || "0 0 1",
  };
}

/**
 * Scores count only from this day forward. Nothing is deleted when it moves
 * — the tasks and their history stay intact, they just stop counting. That
 * makes it safe to run a long testing period and then start everyone even.
 */
export async function getScoringStart(): Promise<string | null> {
  const row = await prisma.appSetting.findUnique({
    where: { key: SCORING_START },
  });
  return row?.value ?? null;
}

/** How often the "start a new semester" reminder resurfaces once a term has
 *  ended and nothing newer is set up. Clamped to a sane range. */
export async function getRolloverIntervalDays(): Promise<number> {
  const raw = await getSetting(SCHOOL_ROLLOVER_INTERVAL);
  const n = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(n)) return ROLLOVER_INTERVAL_DEFAULT;
  return Math.min(ROLLOVER_INTERVAL_MAX, Math.max(1, n));
}

/** The household-wide group-completion bonus (whole cents) added on top of
 *  each person's base Bible reward when everyone opted-in finishes within
 *  grace. */
export async function getBibleBonusCents(): Promise<number> {
  const raw = await getSetting(BIBLE_BONUS_CENTS);
  const n = Number.parseInt(raw ?? "", 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

/** Days after a month ends during which finishing still counts toward the
 *  group bonus. Clamped to a sane range. */
export async function getBibleGraceDays(): Promise<number> {
  const raw = await getSetting(BIBLE_GRACE_DAYS);
  const n = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(n)) return BIBLE_GRACE_DEFAULT;
  return Math.min(BIBLE_GRACE_MAX, Math.max(0, n));
}

export type SeasonConfig = {
  mode: "month" | "weeks";
  weeks: number;
  anchor: string | null;
};

/** How long a season runs. Defaults to the calendar month. */
export async function getSeasonConfig(): Promise<SeasonConfig> {
  const [modeRaw, weeksRaw, anchor] = await Promise.all([
    getSetting(SEASON_MODE),
    getSetting(SEASON_WEEKS),
    getSetting(SEASON_ANCHOR),
  ]);
  const mode = modeRaw === "weeks" ? "weeks" : "month";
  let weeks = Number.parseInt(weeksRaw ?? "", 10);
  if (!Number.isFinite(weeks)) weeks = SEASON_WEEKS_DEFAULT;
  weeks = Math.min(SEASON_WEEKS_MAX, Math.max(1, weeks));
  return { mode, weeks, anchor: anchor ?? null };
}

export async function setSetting(key: string, value: string): Promise<void> {
  await prisma.appSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function clearSetting(key: string): Promise<void> {
  await prisma.appSetting.deleteMany({ where: { key } });
}
