import "server-only";
import { prisma } from "@/lib/prisma";
import { addDays, dayOfWeek, todayISO } from "@/lib/dates";
import { sportDaysBetween } from "@/lib/sport/day";
import { PROGRAMS } from "@/lib/workouts/programs";
import { applyPart } from "@/lib/workouts/parts-run";
import { applySplits } from "@/lib/workouts/splits-run";
import { applyStretch } from "@/lib/workouts/stretch-run";
import { generateWorkoutTasks } from "@/lib/workouts/generate";
import { buildPlan, cleanBuildInput, type BuildPlan, type BuildProgram } from "@/lib/workouts/build-plan";
import { dayList, isPartKind, type PartKind } from "@/lib/workouts/parts-plan";
import { planParts } from "@/lib/workouts/parts-run";
import { loadActivePrograms, endProgram } from "@/lib/workouts/program-run";
import { savePlan } from "@/lib/workouts/plan-share-run";

/** About how long a day of each program takes. */
const PROGRAM_MINUTES: Record<string, number> = {
  "wendler-531": 45,
  "wendler-bbb": 60,
  "wendler-beginners": 50,
  "wave-loading": 50,
  "sets-of-ten": 50,
  "full-body-3": 40,
  "get-moving": 30,
  "stronglifts-5x5": 45,
  "starting-strength": 40,
  "tb-operator": 45,
  "usmc-hitt": 60,
  "arnold-split": 100,
  phat: 75,
  maintain: 40,
};

/** The programs Build my plan can pick (not the block builder's). */
export function buildPrograms(): BuildProgram[] {
  return PROGRAMS.filter((p) => !p.builder).map((p) => ({
    key: p.key,
    name: p.name,
    defaultDays: p.defaultDays,
    groups: p.days.map((d) => [...new Set(d.roles.filter((r) => !r.optional).map((r) => r.muscleGroup as string))]),
    minutes: PROGRAM_MINUTES[p.key] ?? 45,
  }));
}

/** The plan as it is (v0.851), for rebuilding from it. */
export type BuildCurrent = {
  program: { key: string; name: string; days: number[] } | null;
  /** Days with anything planned besides rest and warm-ups. */
  days: number[];
  /** Days per part now (core, arms, iso, cardio, conditioning, stretch, splits). */
  counts: Partial<Record<PartKind, number>>;
  goalie: boolean;
};

/** What Build my plan starts from (v0.846): hockey on the calendar, and
 *  (v0.851) the plan as it is now. */
export async function buildSetup(userId: string): Promise<{ sports: number[]; sportLine: string | null; current: BuildCurrent | null }> {
  const today = todayISO();
  const found = await sportDaysBetween(userId, today, addDays(today, 27), { playingOnly: true });
  const sports = new Array(7).fill(0) as number[];
  const label = new Map<number, string>();
  for (const s of found) {
    const d = dayOfWeek(s.date);
    sports[d]++;
    if (!label.has(d)) label.set(d, s.label);
  }
  const days = sports.map((n, d) => (n > 0 ? d : -1)).filter((d) => d >= 0);
  const name = [...new Set(label.values())][0] ?? "Sport";
  return { sports, sportLine: days.length ? `${name} on ${dayList(days)}` : null, current: await currentPlan(userId) };
}

async function currentPlan(userId: string): Promise<BuildCurrent | null> {
  const rows = (await prisma.plannedWorkout.findMany({ where: { userId }, select: { dayOfWeek: true, isRest: true, category: true } })) as {
    dayOfWeek: number;
    isRest: boolean;
    category: string | null;
  }[];
  const days = [...new Set(rows.filter((r) => !r.isRest && r.category !== "WARMUP").map((r) => r.dayOfWeek))].sort((a, b) => a - b);
  if (!days.length) return null;
  const [actives, parts] = await Promise.all([loadActivePrograms(userId), planParts(userId)]);
  const first = actives[0] ?? null;
  const counts: Partial<Record<PartKind, number>> = {};
  for (const p of parts.parts) if (isPartKind(p.key)) counts[p.key] = p.days.length;
  return {
    program: first ? { key: first.program.key, name: first.program.name, days: first.days } : null,
    days,
    counts,
    goalie: (counts.splits ?? 0) > 0,
  };
}

export async function proposeBuild(raw: unknown): Promise<BuildPlan> {
  return buildPlan(cleanBuildInput(raw), buildPrograms());
}

/**
 * Write the plan's parts (v0.846): rest days, then each part on its days.
 * Runs after the program was started (its setup writes the program's days),
 * or on its own when there's no lifting. Only adds: a part's own entries
 * are the only ones it touches.
 */
export async function startBuiltPlan(
  userId: string,
  raw: unknown,
  /** Rebuilding a plan that's running (v0.851): the plan as it was is saved,
   *  then everything but the program's own days and the warm-ups goes before
   *  the new parts go in. With no program picked, a running one ends. A new
   *  program is started first (its setup saves the plan it replaces). */
  opts: { rebuild?: boolean } = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  const plan = await proposeBuild(raw);
  if (opts.rebuild) {
    await savePlan(userId, "Before Build my plan", { auto: true }).catch(() => null);
    if (!plan.program) for (const a of await loadActivePrograms(userId)) await endProgram(userId, false, a.id);
    await prisma.plannedWorkout.deleteMany({
      where: { userId, programId: null, OR: [{ category: null }, { category: { not: "WARMUP" as never } }] },
    });
  }
  const rows = (await prisma.plannedWorkout.findMany({ where: { userId }, select: { dayOfWeek: true, isRest: true } })) as {
    dayOfWeek: number;
    isRest: boolean;
  }[];
  for (const dow of plan.restDays) {
    if (rows.some((r) => r.dayOfWeek === dow)) continue;
    await prisma.plannedWorkout.create({ data: { userId, dayOfWeek: dow, name: "Rest", isRest: true, sortOrder: 0 } });
  }
  // Splits first: General stretching follows its days.
  for (const p of [...plan.parts].sort((a, b) => (a.kind === "splits" ? -1 : b.kind === "splits" ? 1 : 0))) {
    const r =
      p.kind === "splits"
        ? await applySplits(userId, p.roles)
        : p.kind === "stretch"
          ? await applyStretch(userId, p.roles)
          : await applyPart(userId, p.kind, p.roles, p.kind === "cardio" ? { cardioPlan: p.plan ?? null } : {});
    if (!r.ok) return r;
  }
  await generateWorkoutTasks();
  return { ok: true };
}
