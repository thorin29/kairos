import "server-only";
import { prisma } from "@/lib/prisma";
import { fromDateColumn, toDateColumn } from "@/lib/dates";

/**
 * Per-day workout notes (0.885.0). They share the WorkoutSuggestionAnswer
 * table with suggestion-card answers, keyed by (person, day, key, slot). Every
 * kind is named here, and reads and writes go through these few functions, so
 * no caller builds an upsert or a key string of its own.
 */
export const DAY_NOTE = {
  /** Adjust today: "light", "deload", "hurt:LEGS:game"… (parseAdjust). */
  adjust: "day",
  /** A circuit or carry logged in a planned slot: "minutes|name" (slot: the plan entry). */
  endurance: "endurance",
  /** The game-day card was answered. */
  game: "game",
  /** Movements added to the day (slot: the movement). */
  add: "add",
  /** A movement opened past its sets (slot: plan entry + movement). */
  openMove: "moveOpen",
  /** How many parts the day's plan had, for late days. */
  plannedParts: "plannedParts",
  /** A max-test card was read (slot: the lift). */
  maxTest: "max-test",
  /** A routine switched for one day (slot: the plan entry; "-" for a plain check). */
  warmupSwap: "warmupSwap",
  /** The sport warm-up ticked "done" or "skip". */
  sportWarmup: "sportWarmup",
  /** The day's own workout time (minutes after midnight). */
  workoutTime: "workoutTime",
  /** Lift more was turned down for the day (v0.903). */
  liftMore: "liftMore",
} as const;

export type DayNoteKey = (typeof DAY_NOTE)[keyof typeof DAY_NOTE];

const at = (userId: string, dateISO: string, key: DayNoteKey, slot: string) => ({
  userId_date_key_slot: { userId, date: toDateColumn(dateISO), key, slot },
});

/** One note, or null. */
export async function getDayNote(userId: string, dateISO: string, key: DayNoteKey, slot = ""): Promise<string | null> {
  const row = (await prisma.workoutSuggestionAnswer.findUnique({ where: at(userId, dateISO, key, slot), select: { answer: true } })) as {
    answer: string;
  } | null;
  return row?.answer ?? null;
}

/** Set a note; null (or "") removes it. */
export async function setDayNote(userId: string, dateISO: string, key: DayNoteKey, value: string | null, slot = ""): Promise<void> {
  if (!value) {
    await prisma.workoutSuggestionAnswer.deleteMany({ where: { userId, date: toDateColumn(dateISO), key, slot } });
    return;
  }
  await prisma.workoutSuggestionAnswer.upsert({
    where: at(userId, dateISO, key, slot),
    create: { userId, date: toDateColumn(dateISO), key, slot, answer: value },
    update: { answer: value },
  });
}

/** A day's notes of one kind by slot (only `slots`, when given). */
export async function dayNoteSlots(userId: string, dateISO: string, key: DayNoteKey, slots?: string[]): Promise<Map<string, string>> {
  if (slots && slots.length === 0) return new Map();
  const rows = (await prisma.workoutSuggestionAnswer.findMany({
    where: { userId, date: toDateColumn(dateISO), key, ...(slots ? { slot: { in: slots } } : {}) },
    select: { slot: true, answer: true },
  })) as { slot: string; answer: string }[];
  return new Map(rows.map((r) => [r.slot, r.answer]));
}

/** Every note of one kind, across days (`from`/`to` inclusive, `before` exclusive). */
export async function dayNotesFor(
  userId: string,
  key: DayNoteKey,
  range: { from?: string; to?: string; before?: string; slot?: string } = {},
): Promise<{ date: string; slot: string; answer: string }[]> {
  const rows = (await prisma.workoutSuggestionAnswer.findMany({
    where: {
      userId,
      key,
      ...(range.slot !== undefined ? { slot: range.slot } : {}),
      ...(range.from || range.to || range.before
        ? {
            date: {
              ...(range.from ? { gte: toDateColumn(range.from) } : {}),
              ...(range.to ? { lte: toDateColumn(range.to) } : {}),
              ...(range.before ? { lt: toDateColumn(range.before) } : {}),
            },
          }
        : {}),
    },
    select: { date: true, slot: true, answer: true },
  })) as { date: Date; slot: string; answer: string }[];
  return rows.map((r) => ({ date: fromDateColumn(r.date), slot: r.slot, answer: r.answer }));
}

/** A logged circuit or carry: "minutes|name". */
export function enduranceNote(minutes: number, name: string): string {
  return `${minutes}|${name.slice(0, 60)}`;
}
export function parseEndurance(answer: string): { minutes: number; name: string } | null {
  const [m, ...rest] = answer.split("|");
  const minutes = Number(m);
  return Number.isFinite(minutes) && minutes > 0 ? { minutes, name: rest.join("|") } : null;
}
