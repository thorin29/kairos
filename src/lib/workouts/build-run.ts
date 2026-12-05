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
import { dayList } from "@/lib/workouts/parts-plan";

/** About how long a day of each program takes. */
const PROGRAM_MINUTES: Record<string, number> = {
  "wendler-531": 45,
  "wendler-bbb": 60,
  "wendler-beginners": 50,
  "wave-loading": 50,
  "sets-of-ten": 50,
  "full-body-3": 40,
  "get-moving": 30,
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

/** What Build my plan starts from (v0.846): hockey on the calendar. */
export async function buildSetup(userId: string): Promise<{ sports: number[]; sportLine: string | null }> {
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
  return { sports, sportLine: days.length ? `${name} on ${dayList(days)}` : null };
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
export async function startBuiltPlan(userId: string, raw: unknown): Promise<{ ok: true } | { ok: false; error: string }> {
  const plan = await proposeBuild(raw);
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
