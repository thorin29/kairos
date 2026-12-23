import "server-only";
import { adjustAnswer, adjustIsLight, parseAdjust, type Adjust } from "@/lib/workouts/adjust";
import { prisma } from "@/lib/prisma";
import { addDays, dayOfWeek, toDateColumn } from "@/lib/dates";
import type { MuscleGroup } from "@/lib/workouts/catalog";
import { RULES, daySuggestion, lightFactor, movementSuggestion, type SportInput, type Suggestion } from "@/lib/workouts/suggest";
import { programIntentFor } from "@/lib/workouts/program-run";
import { soreSpotsFor } from "@/lib/workouts/sore-run";
import { pauseOn } from "@/lib/workouts/pause-run";
import { planDow, swapDays, swapsFor, unswapDay } from "@/lib/workouts/day-swap-run";
import { mondayOfWeek, swappedWith } from "@/lib/workouts/day-swap";
import { SORE_LABEL } from "@/lib/workouts/sore";
import { loadsArea } from "@/lib/workouts/adjust";
import { sportDaysBetween } from "@/lib/sport/day";

/** The answers a person gave on a day: "<slot>|<key>" → answer. */
async function answersOn(userId: string, dateISO: string): Promise<Map<string, string>> {
  const rows = (await prisma.workoutSuggestionAnswer.findMany({
    where: { userId, date: toDateColumn(dateISO) },
    select: { key: true, slot: true, answer: true },
  })) as { key: string; slot: string; answer: string }[];
  return new Map(rows.map((r) => [`${r.slot}|${r.key}`, r.answer]));
}

/** How much lighter today is, when the person chose that (null: normal). */
export async function dayLightFactor(userId: string, dateISO: string): Promise<number | null> {
  const row = (await prisma.workoutSuggestionAnswer.findUnique({
    where: { userId_date_key_slot: { userId, date: toDateColumn(dateISO), key: "day", slot: "" } },
    select: { answer: true },
  })) as { answer: string } | null;
  return lightFactor(row?.answer);
}

/** Today's adjustment (v0.658; Go light before), or null. */
export async function dayAdjust(userId: string, dateISO: string): Promise<Adjust | null> {
  const row = (await prisma.workoutSuggestionAnswer.findUnique({
    where: { userId_date_key_slot: { userId, date: toDateColumn(dateISO), key: "day", slot: "" } },
    select: { answer: true },
  })) as { answer: string } | null;
  return parseAdjust(row?.answer);
}

/** Adjust today; replaces any earlier choice. */
export async function setAdjust(userId: string, dateISO: string, a: Adjust): Promise<void> {
  const date = toDateColumn(dateISO);
  const answer = adjustAnswer(a);
  await prisma.workoutSuggestionAnswer.upsert({
    where: { userId_date_key_slot: { userId, date, key: "day", slot: "" } },
    create: { userId, date, key: "day", slot: "", answer },
    update: { answer },
  });
}

/** Undo: today's plan comes back whole. */
export async function clearAdjust(userId: string, dateISO: string): Promise<void> {
  const date = toDateColumn(dateISO);
  const row = (await prisma.workoutSuggestionAnswer.findUnique({
    where: { userId_date_key_slot: { userId, date, key: "day", slot: "" } },
    select: { answer: true },
  })) as { answer: string } | null;
  if (parseAdjust(row?.answer)) {
    await prisma.workoutSuggestionAnswer.delete({
      where: { userId_date_key_slot: { userId, date, key: "day", slot: "" } },
    });
  }
}

/** LIGHT when today was made lighter, else the program's week (LIGHT/TEST). */
export async function dayIntentFor(userId: string, dateISO: string): Promise<"LIGHT" | "TEST" | null> {
  if ((await dayLightFactor(userId, dateISO)) || adjustIsLight(await dayAdjust(userId, dateISO))) return "LIGHT";
  return programIntentFor(userId, dateISO);
}

/**
 * Answer a suggestion: hides it for the day. "light" and "ease" also make the
 * whole day lighter (the loggers' hints drop to 80% / 90%). Saying it twice is
 * harmless, so a phone write queued offline is safe to replay.
 */
export async function answerSuggestion(
  userId: string,
  dateISO: string,
  key: string,
  slot: string,
  answer: string,
): Promise<void> {
  const date = toDateColumn(dateISO);
  const put = (k: string, s: string, a: string) =>
    prisma.workoutSuggestionAnswer.upsert({
      where: { userId_date_key_slot: { userId, date, key: k, slot: s } },
      create: { userId, date, key: k, slot: s, answer: a },
      update: { answer: a },
    });
  // Hockey (v0.676): lighter legs, or legs swapped out, for a game.
  if (answer === "legs:light" || answer === "legs:swap") {
    // v0.876: a day with a program's own leg lift isn't swapped out (an older
    // card or app may still offer it); the answer just closes the card.
    if (answer === "legs:swap") {
      const lifts = await todaysLifts(userId, dateISO);
      const programLegs = lifts.some((p) =>
        p.exercises.some((e) => e.programRole && loadsArea("LEGS", e.poolExercise.name, p.core != null ? null : p.muscleGroup)),
      );
      if (programLegs) {
        await put(key.slice(0, 40), slot.slice(0, 60), "dismiss");
        return;
      }
    }
    const { applyAdjust } = await import("@/lib/workouts/adjust-run");
    await put(key.slice(0, 40), slot.slice(0, 60), "legs");
    await applyAdjust(
      userId,
      dateISO,
      answer === "legs:light" ? { mode: "legs" } : { mode: "hurt", area: "LEGS", why: "game", replace: true },
    );
    return;
  }
  // Swap today's leg day with a later day this week (v0.677), or undo it.
  if (answer.startsWith("swap:")) {
    await put(key.slice(0, 40), slot.slice(0, 60), "swap");
    await swapDays(userId, dateISO, Number(answer.slice(5)));
    return;
  }
  if (key === "swap" && answer === "undo") {
    await unswapDay(userId, dateISO);
    // The day's suggestions can ask again.
    await prisma.workoutSuggestionAnswer.deleteMany({ where: { userId, date: toDateColumn(dateISO), key: "game" } });
    return;
  }
  // "Work around it" (v0.675) makes today a Hurt day on that area, with stand-ins.
  if (answer.startsWith("around:")) {
    const { applyAdjust } = await import("@/lib/workouts/adjust-run");
    await put(key.slice(0, 40), slot.slice(0, 60), "around");
    await applyAdjust(userId, dateISO, { mode: "hurt", area: answer.slice(7), replace: true });
    return;
  }
  await put(key.slice(0, 40), slot.slice(0, 60), answer.slice(0, 20));
}

/** Movements added to a day from the balance card (v0.676; the card went in
 *  0.884.0), by pool id: still read so those days show what was added. */
export async function dayAddedIds(userId: string, dateISO: string): Promise<string[]> {
  const rows = (await prisma.workoutSuggestionAnswer.findMany({
    where: { userId, date: toDateColumn(dateISO), key: "add" },
    select: { slot: true },
  })) as { slot: string }[];
  return rows.map((r) => r.slot).filter(Boolean);
}

type WeightPlan = {
  muscleGroup: string | null;
  core: unknown;
  exercises: { programRole?: string | null; poolExercise: { name: string; pattern: string | null } }[];
};

async function todaysLifts(userId: string, dateISO: string): Promise<WeightPlan[]> {
  return (await prisma.plannedWorkout.findMany({
    where: { userId, dayOfWeek: await planDow(userId, dateISO), isRest: false, category: "WEIGHTS" as never, createdAt: { lt: toDateColumn(addDays(dateISO, 1)) } },
    select: {
      muscleGroup: true,
      core: true,
      exercises: { orderBy: { sortOrder: "asc" }, select: { programRole: true, poolExercise: { select: { name: true, pattern: true } } } },
    },
  })) as WeightPlan[];
}

/** Games today and tomorrow (v0.676), and a day to swap with. */
async function sportAround(userId: string, dateISO: string): Promise<SportInput | null> {
  const list = await sportDaysBetween(userId, dateISO, addDays(dateISO, 8));
  if (list.length === 0) return null;
  const on = (d: string) => list.find((x) => x.date === d && x.kind === "GAME") ?? list.find((x) => x.date === d) ?? null;
  const games = list.filter((x) => x.kind === "GAME").map((x) => x.date);
  const t = on(dateISO);
  const m = on(addDays(dateISO, 1));
  const gameDays = new Set(games);
  const gameNear = (t?.kind === "GAME" || m?.kind === "GAME");
  return {
    today: t ? { kind: t.kind, label: t.label } : null,
    tomorrow: m ? { kind: m.kind, label: m.label } : null,
    swapWith: gameNear ? await swapTarget(userId, dateISO, gameDays) : null,
  };
}

/**
 * A later day this week to trade today's leg day with (v0.677): one that lifts
 * without leg work, with no game that day or the next, so the legs land away
 * from the games. Neither day already swapped. The first that fits.
 */
async function swapTarget(userId: string, dateISO: string, gameDays: Set<string>): Promise<{ dow: number; day: string } | null> {
  const swaps = await swapsFor(userId);
  if (swappedWith(swaps, dateISO) != null) return null;
  const plans = (await prisma.plannedWorkout.findMany({
    where: { userId, isRest: false, category: "WEIGHTS" as never, createdAt: { lt: toDateColumn(addDays(dateISO, 1)) } },
    select: { dayOfWeek: true, muscleGroup: true, core: true, exercises: { select: { poolExercise: { select: { name: true } } } } },
  })) as { dayOfWeek: number; muscleGroup: string | null; core: unknown; exercises: { poolExercise: { name: string } }[] }[];
  const sunday = addDays(mondayOfWeek(dateISO), 6);
  for (let d = addDays(dateISO, 1); d <= sunday; d = addDays(d, 1)) {
    if (swappedWith(swaps, d) != null) continue;
    if (gameDays.has(d) || gameDays.has(addDays(d, 1))) continue;
    const mine = plans.filter((p) => p.dayOfWeek === dayOfWeek(d));
    const lifts = mine.some((p) => p.exercises.length > 0);
    const legs = mine.some((p) => p.exercises.some((e) => loadsArea("LEGS", e.poolExercise.name, p.core != null ? null : p.muscleGroup)));
    if (lifts && !legs) return { dow: dayOfWeek(d), day: WEEKDAY_NAME[dayOfWeek(d)] };
  }
  return null;
}

const WEEKDAY_NAME = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The first sore spot today's plan loads, with those moves (v0.675). */
async function soreToday(userId: string, dateISO: string): Promise<{ area: string; label: string; moves: string[] } | null> {
  const spots = await soreSpotsFor(userId);
  if (spots.length === 0) return null;
  const plans = (await prisma.plannedWorkout.findMany({
    where: { userId, dayOfWeek: await planDow(userId, dateISO), isRest: false, category: "WEIGHTS" as never, createdAt: { lt: toDateColumn(addDays(dateISO, 1)) } },
    select: { muscleGroup: true, core: true, exercises: { orderBy: { sortOrder: "asc" }, select: { poolExercise: { select: { name: true } } } } },
  })) as { muscleGroup: string | null; core: unknown; exercises: { poolExercise: { name: string } }[] }[];
  for (const s of spots) {
    const moves = plans.flatMap((p) =>
      p.exercises.map((e) => e.poolExercise.name).filter((n) => loadsArea(s.area, n, p.core != null ? null : p.muscleGroup)),
    );
    if (moves.length) return { area: s.area, label: SORE_LABEL[s.area], moves: [...new Set(moves)] };
  }
  return null;
}

/** The day page's card for a person and day (at most one). */
export async function daySuggestionFor(userId: string, dateISO: string): Promise<Suggestion | null> {
  // A paused day (v0.678) asks nothing.
  if (await pauseOn(userId, dateISO)) return null;
  const lifts = await todaysLifts(userId, dateISO);
  const [answers, intent, sore, sport] = await Promise.all([
    answersOn(userId, dateISO),
    programIntentFor(userId, dateISO),
    soreToday(userId, dateISO),
    sportAround(userId, dateISO),
  ]);
  const legMoves = [
    ...new Set(
      lifts.flatMap((p) =>
        p.exercises.map((e) => e.poolExercise.name).filter((n) => loadsArea("LEGS", n, p.core != null ? null : p.muscleGroup)),
      ),
    ),
  ];
  // A program's own leg lifts (v0.876): the game card protects them.
  const programLegMoves = [
    ...new Set(
      lifts.flatMap((p) =>
        p.exercises
          .filter((e) => e.programRole && loadsArea("LEGS", e.poolExercise.name, p.core != null ? null : p.muscleGroup))
          .map((e) => e.poolExercise.name),
      ),
    ),
  ];
  const answered = new Set([...answers.keys()].filter((k) => k.startsWith("|")).map((k) => k.slice(1)));
  return daySuggestion({
    sore,
    sport,
    legMoves,
    programLegMoves,
    today: dateISO,
    light: answers.has("|day"),
    programIntent: intent,
    answered,
  });
}

/**
 * One movement's card (a sore spot it works), and its recent top for the
 * big-jump note. `movement` is what's being done (a swap's id when swapped);
 * `slot` the planned one.
 */
export async function movementSuggestionFor(input: {
  userId: string;
  dateISO: string;
  slot: string;
  movement: string;
}): Promise<{ suggestion: Suggestion | null; recentTop: number | null }> {
  const { userId, dateISO, slot, movement } = input;
  const [answers, pool, top, sore] = await Promise.all([
    answersOn(userId, dateISO),
    prisma.poolExercise.findUnique({ where: { id: movement }, select: { name: true, muscleGroup: true } }) as Promise<{
      name: string;
      muscleGroup: string | null;
    } | null>,
    prisma.sessionSet.aggregate({
      where: {
        poolExerciseId: movement,
        session: { userId, isRest: false, date: { lt: toDateColumn(dateISO), gte: toDateColumn(addDays(dateISO, -RULES.recentDays)) } },
      },
      _max: { weight: true },
    }) as Promise<{ _max: { weight: number | null } }>,
    soreSpotsFor(userId),
  ]);
  const answered = new Set(
    [...answers.keys()].filter((k) => k.startsWith(`${slot}|`)).map((k) => k.slice(slot.length + 1)),
  );
  const suggestion = movementSuggestion({
    name: pool?.name ?? "this",
    muscleGroup: (pool?.muscleGroup as MuscleGroup | null) ?? null,
    answered,
    sore,
  });
  return { suggestion, recentTop: top._max.weight || null };
}
