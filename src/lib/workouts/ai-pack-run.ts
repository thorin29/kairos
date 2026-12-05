import "server-only";
import { prisma } from "@/lib/prisma";
import { addDays, fromDateColumn, toDateColumn, todayISO } from "@/lib/dates";
import { CATEGORY_LABEL, MUSCLE_GROUP_LABEL, type MuscleGroup, type WorkoutCategory } from "@/lib/workouts/catalog";
import { loadEquipment } from "@/lib/workouts/library-run";
import { aiPackText, type AiPackFacts } from "@/lib/workouts/ai-pack";
import { planParts } from "@/lib/workouts/parts-run";
import { buildSetup } from "@/lib/workouts/build-run";

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0];
const LISTED: WorkoutCategory[] = ["WEIGHTS", "ISOMETRIC", "STRETCHING", "MOBILITY", "HIIT"];

/** Export for AI (v0.848): the text to paste into an AI chat. */
export async function aiPackFor(userId: string, opts: { request?: string; lifts?: boolean } = {}): Promise<string> {
  const today = todayISO();
  const [rows, parts, sport, equipment, pool] = await Promise.all([
    prisma.plannedWorkout.findMany({
      where: { userId },
      orderBy: { sortOrder: "asc" },
      select: { dayOfWeek: true, name: true, isRest: true, category: true, exercises: { orderBy: { sortOrder: "asc" }, select: { poolExercise: { select: { name: true } } } } },
    }) as Promise<{ dayOfWeek: number; name: string; isRest: boolean; category: string | null; exercises: { poolExercise: { name: string } | null }[] }[]>,
    planParts(userId),
    buildSetup(userId),
    loadEquipment(),
    prisma.poolExercise.findMany({
      where: { isActive: true, OR: [{ ownerId: null }, { ownerId: userId }], category: { in: LISTED as never } },
      orderBy: { name: "asc" },
      select: { name: true, category: true, muscleGroup: true },
    }) as Promise<{ name: string; category: WorkoutCategory; muscleGroup: MuscleGroup | null }[]>,
  ]);

  const week = MONDAY_FIRST.flatMap((d) => {
    const own = rows.filter((r) => r.dayOfWeek === d && r.category !== "WARMUP");
    if (!own.length) return [];
    if (own.some((r) => r.isRest)) return [`${DAY[d]}: rest`];
    const bits = own.map((r) => {
      const moves = r.exercises.map((e) => e.poolExercise?.name).filter(Boolean).slice(0, 6);
      return moves.length ? `${r.name} (${moves.join(", ")})` : r.name;
    });
    return [`${DAY[d]}: ${bits.join(" · ")}`];
  });
  const restDays = MONDAY_FIRST.filter((d) => rows.some((r) => r.dayOfWeek === d && r.isRest)).map((d) => DAY[d]);

  const groups = new Map<string, { category: string; group: string | null; names: string[] }>();
  for (const p of pool) {
    const group = p.category === "WEIGHTS" && p.muscleGroup ? MUSCLE_GROUP_LABEL[p.muscleGroup] : null;
    const key = `${p.category}|${group ?? ""}`;
    const g = groups.get(key) ?? { category: CATEGORY_LABEL[p.category], group, names: [] };
    if (!g.names.includes(p.name)) g.names.push(p.name);
    groups.set(key, g);
  }

  let lifts: string[] = [];
  if (opts.lifts) {
    const sets = (await prisma.sessionSet.findMany({
      where: {
        finished: true,
        weight: { gt: 0 },
        poolExercise: { category: "WEIGHTS" as never },
        session: { userId, date: { gte: toDateColumn(addDays(today, -84)) } },
      },
      select: { weight: true, reps: true, unit: true, poolExercise: { select: { name: true } }, session: { select: { date: true } } },
    })) as { weight: number | null; reps: number | null; unit: string | null; poolExercise: { name: string } | null; session: { date: Date } }[];
    const best = new Map<string, (typeof sets)[number]>();
    for (const s of sets) {
      const n = s.poolExercise?.name;
      if (!n) continue;
      const b = best.get(n);
      if (!b || (s.weight ?? 0) > (b.weight ?? 0)) best.set(n, s);
    }
    lifts = [...best.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(0, 40)
      .map(([n, s]) => {
        const d = new Date(`${fromDateColumn(s.session.date)}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
        return `${n}: ${s.weight} ${s.unit ?? "lb"}${s.reps ? ` × ${s.reps}` : ""} (${d})`;
      });
  }

  const facts: AiPackFacts = {
    request: String(opts.request ?? "").slice(0, 2000),
    week,
    parts: parts.parts.map((p) => `${p.label}: ${p.line.replace(" · change it on the plan card", "")}`),
    restDays,
    sport: sport.sportLine,
    equipment: equipment
      .filter((e) => e.have)
      .map((e) => (e.sizes.length ? `${e.label} (${e.sizes.join(", ")}${e.unit ? ` ${e.unit}` : ""})` : e.label)),
    movements: [...groups.values()],
    lifts,
  };
  return aiPackText(facts, today);
}
