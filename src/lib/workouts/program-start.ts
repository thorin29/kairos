import "server-only";
import { prisma } from "@/lib/prisma";
import { fromDateColumn, todayISO } from "@/lib/dates";
import type { MuscleGroup } from "@/lib/workouts/catalog";
import { loadWeightUnits } from "@/lib/queries/workouts";
import { LIBRARY, nameKey } from "@/lib/workouts/library";
import { bellSizesFor } from "@/lib/workouts/library-run";
import { SUPP_OF_MAIN, cleanPlanScheme, parseScheme, programByKey, roundLoad, schemeKey, stepFor, suppRole, supplementalScheme, targetsFor, type Scheme, type TargetSet } from "@/lib/workouts/programs";
import type { StartDay, StartLift, StartPreviewInput } from "@/lib/workouts/start-text";
export type { StartDay, StartLift, StartPreviewInput } from "@/lib/workouts/start-text";
export { startNumbers } from "@/lib/workouts/start-text";
import { carriedFrom } from "@/lib/workouts/start-text";
import {
  bestStrength,
  START_RIR,
  strengthSource,
  trainingMaxFromStrength,
  weightForRepsInTank,
  type Strength,
} from "@/lib/workouts/strength";

/**
 * Starting weights for a new program (v0.866): every lift's week-1 sets and
 * how it moves on from there, worked out from real sets, before Start. The
 * setup shows them and lets each number be changed; Start keeps them
 * (training maxes and `PersonProgram.startWeights`).
 *
 *   tm     a training-max lift (5/3/1, Wave loading): carried from the running
 *          program when it has one for that lift, else 90% of the estimate
 *   start  a rep-scheme lift: the weight for its lowest reps, 2 in the tank
 *   own    follows its own sets (timed holds, bodyweight reps, Odd squad's
 *          ladders, carries and clubs): from last time
 */

const fmt = (w: number) => (Number.isInteger(w) ? String(w) : w.toFixed(1));

/** How a lift moves on, by its sets (each line matches what targetsFor and
 *  the end-of-cycle check really do). */
function thenLine(scheme: Scheme | null, main: boolean, step: number, unit: string, weighted: boolean): string {
  const s = `${fmt(step)} ${unit}`;
  if (!scheme) return weighted ? "Your own sets; the app suggests a step up when last time's reps were all done." : "Your own sets.";
  switch (scheme.kind) {
    case "WAVE":
      return `Each cycle: +${s} when the + set makes its reps, held when it's short, 10% off when it's well short.`;
    case "RANGE":
      if (!weighted) return `A rep more each session up to ${scheme.max}.`;
      return main
        ? `A rep more each session up to ${scheme.max}; once every set gets ${scheme.max}, +${s} and back to ${scheme.min}.`
        : `A rep more each session up to ${scheme.max}; +${s} once every set gets ${scheme.max} and it felt Easy.`;
    case "SAME":
      if (!weighted) return `${scheme.sets} × ${scheme.reps}, every set.`;
      return main ? `+${s} once every set gets ${scheme.reps}.` : `+${s} once every set gets ${scheme.reps} and it felt Easy.`;
    case "HOLD":
      return "Five seconds past last time's shortest hold, up to the top of the range.";
    case "LADDER":
      return "Ladders build week by week; a missed rung holds that week.";
    case "DENSITY":
      return "20% more reps than the first session moves the weight up.";
    case "CARRY":
      return "More trips and distance week by week, then heavier.";
    case "CLUBS":
      return "Two hands first, one hand from week 3.";
    case "MAX":
      return "Warm-ups, then singles: 92%, 100%, then just past it. At the end of the week, use your best or keep this training max.";
    case "REPS":
      return main ? `Heavier as the reps come down; +${s} on every set once each gets its reps.` : "Heavier as the reps come down.";
    case "SPEED":
      return `${scheme.pct}% of your heavy day's weight, moved fast; it follows that lift up.`;
    case "SUPP":
      return "Its training max moves with the main lift's each cycle.";
  }
  return "";
}

export async function previewProgramStart(userId: string, input: StartPreviewInput): Promise<StartDay[] | null> {
  const program = programByKey(input.key);
  if (!program || input.days.length !== program.days.length) return null;
  const today = todayISO();

  const chosen = [
    ...Object.values(input.picks).filter((v): v is string => !!v),
    ...(input.added ?? []).map((a) => a.poolExerciseId).filter(Boolean),
  ];
  const ids = [...new Set(chosen.filter((id) => !id.startsWith("lib:")))];
  const [pool, rows, actives, units] = await Promise.all([
    prisma.poolExercise.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true, metric: true, muscleGroup: true, category: true, equipment: true },
    }) as Promise<{ id: string; name: string; metric: string | null; muscleGroup: string | null; category: string; equipment: string | null }[]>,
    prisma.sessionSet.findMany({
      where: { poolExerciseId: { in: ids }, session: { userId, isRest: false } },
      orderBy: [{ session: { date: "desc" } }, { setNumber: "asc" }],
      take: 6000,
      select: { poolExerciseId: true, weight: true, reps: true, seconds: true, session: { select: { date: true } } },
    }) as Promise<{ poolExerciseId: string | null; weight: number | null; reps: number | null; seconds: number | null; session: { date: Date } }[]>,
    prisma.personProgram.findMany({
      where: { userId, status: "ACTIVE" },
      select: { programKey: true, trainingMaxes: true, supplemental: true },
    }) as Promise<{ programKey: string; trainingMaxes: unknown; supplemental: unknown }[]>,
    loadWeightUnits(),
  ]);
  const nameOf = (id: string) =>
    pool.find((p) => p.id === id)?.name ?? (id.startsWith("lib:") ? (LIBRARY.find((e) => e.key === id.slice(4))?.name ?? "") : "");

  // Every chosen movement, by slot and added, with its sets as Start writes them.
  type Item = { key: string; day: number; id: string; scheme: Scheme | null; main: boolean; lower: boolean; group: string; of?: string };
  const suppScheme = supplementalScheme(program);
  const items: Item[] = [];
  // The Max test week (v0.869): a day whose lift sits the week out holds nothing.
  const skipped = (i: number) => !!program.maxTest && !program.days[i].roles.some((r) => r.main && input.picks[`${i}:${r.key}`]);
  program.days.forEach((d, i) => {
    if (skipped(i)) return;
    for (const r of d.roles) {
      const id = input.picks[`${i}:${r.key}`];
      if (!id) continue;
      const own = !r.main ? input.schemes?.[`${i}:${r.key}`] : undefined;
      const offered = r.offer?.find((x) => nameKey(x.name) === nameKey(nameOf(id)))?.scheme;
      const raw = r.main ? schemeKey(r.scheme) : own !== undefined ? cleanPlanScheme(own, today) : schemeKey(offered ?? r.scheme);
      items.push({ key: `${i}:${r.key}`, day: i, id, scheme: parseScheme(raw), main: !!r.main || !!program.allProgress, lower: !!r.lower, group: r.muscleGroup });
      // BBB's 5 × 10 with another lift (0.915.0), right after its main lift.
      const supp = r.main && suppScheme ? input.picks[`${i}:${suppRole(r.key)}`] : null;
      if (supp && supp !== id) {
        items.push({ key: `${i}:${suppRole(r.key)}`, day: i, id: supp, scheme: suppScheme, main: false, lower: !!r.lower, group: r.muscleGroup, of: id });
      }
    }
  });
  (input.added ?? []).forEach((a, n) => {
    if (!a.poolExerciseId || a.day < 0 || a.day >= program.days.length || skipped(a.day)) return;
    items.push({ key: `add:${n}`, day: a.day, id: a.poolExerciseId, scheme: parseScheme(cleanPlanScheme(a.scheme ?? "", today)), main: false, lower: false, group: "" });
  });
  const byId = new Map(pool.map((p) => [p.id, p]));

  // Training maxes to carry: from a running program whose main lifts work off one.
  // The Max test week's (v0.869) are its results as answered, and also set
  // where a rep-scheme lift starts.
  const carry = new Map<string, { tm: number; program: string; test: boolean; was?: number; reason?: string }>();
  // A cycle that ended (0.905.1): its maxes go on raised, as Continue would.
  const ended = actives.length
    ? await import("@/lib/workouts/program-run").then((m) => m.endOfCycleRaises(userId)).catch(() => ({}) as Record<string, Record<string, { suggest: number; reason: string }>>)
    : {};
  for (const a of actives) {
    const p = programByKey(a.programKey);
    if (!p || p.key === program.key || !p.days.some((d) => d.roles.some((r) => r.main && (r.scheme.kind === "WAVE" || r.scheme.kind === "MAX")))) continue;
    if (a.trainingMaxes && typeof a.trainingMaxes === "object") {
      for (const [id, v] of Object.entries(a.trainingMaxes as Record<string, unknown>)) {
        if (typeof v !== "number" || v <= 0 || carry.has(id)) continue;
        const raise = ended[p.key]?.[id];
        if (raise && raise.suggest !== 0) carry.set(id, { tm: v + raise.suggest, program: p.name, test: !!p.maxTest, was: v, reason: raise.reason });
        else carry.set(id, { tm: v, program: p.name, test: !!p.maxTest, ...(raise ? { was: v, reason: raise.reason } : {}) });
      }
    }
  }

  // The 5 × 10 lifts this program has already (0.915.0), to carry.
  const suppHad = new Map<string, number>();
  for (const a of actives) {
    if (a.programKey !== program.key || !a.supplemental || typeof a.supplemental !== "object") continue;
    for (const [id, v] of Object.entries(a.supplemental as Record<string, { tm?: unknown }>)) if (typeof v?.tm === "number" && v.tm > 0) suppHad.set(id, v.tm);
  }
  // Each main lift's training max as worked out below, for its 5 × 10 lift.
  const tmOf = new Map<string, number>();
  const strengthOf = new Map<string, Strength | null>();
  const lastOf = new Map<string, { weight: number | null; reps: number | null; seconds: number | null }[]>();
  const lastDateOf = new Map<string, string>();
  for (const id of ids) {
    const mine = rows.filter((r) => r.poolExerciseId === id);
    strengthOf.set(id, bestStrength(mine.map((r) => ({ weight: r.weight, reps: r.reps, date: fromDateColumn(r.session.date) })), today));
    const newest = mine[0] ? fromDateColumn(mine[0].session.date) : null;
    if (newest) lastDateOf.set(id, newest);
    lastOf.set(id, newest ? mine.filter((r) => fromDateColumn(r.session.date) === newest).map((r) => ({ weight: r.weight, reps: r.reps, seconds: r.seconds })) : []);
  }

  const days: StartDay[] = program.days.map((d, i) => ({ day: i, weekday: input.days[i], name: d.name, lifts: [] }));
  for (const it of items) {
    const p = byId.get(it.id);
    const name = nameOf(it.id) || "Movement";
    const group = (p?.category === "WEIGHTS" && p.muscleGroup ? p.muscleGroup : it.group || p?.muscleGroup || "CHEST") as MuscleGroup;
    const unit = units[(it.group || group) as MuscleGroup] ?? units[group] ?? "lb";
    const lower = it.lower || group === "LEGS" || group === "DEADLIFT";
    const step = stepFor(lower, unit);
    const timed = p?.metric === "DURATION";
    const bodyweight = !timed && (p?.metric === "REPS" || (!!p && p.category !== "WEIGHTS"));
    const weighted = !timed && !bodyweight;
    const sizes = p ? await bellSizesFor(p.name, p.equipment, unit) : null;
    const strength = strengthOf.get(it.id) ?? null;
    const last = lastOf.get(it.id) ?? [];
    // Simple & Sinister's sets on a clock start like any sets of one weight (v0.901).
    const scheme: Scheme | null | undefined =
      it.scheme?.kind === "INTERVAL" ? { kind: "SAME", sets: it.scheme.sets, reps: it.scheme.reps } : it.scheme;
    const older = strength && !strength.recent ? " (older than 8 weeks)" : "";

    let kind: StartLift["kind"] = "own";
    let value: number | null = null;
    let from: string | null = null;
    let sets: TargetSet[] = [];
    if (weighted && scheme?.kind === "SUPP" && it.of) {
      // Its own training max: as set, as this program had it, else 85% of the main lift's.
      kind = "tm";
      const set = input.maxes?.[it.id];
      const had = suppHad.get(it.id);
      const main = tmOf.get(it.of);
      const mainName = nameOf(it.of) || "the main lift";
      if (set && set > 0) {
        value = set;
        from = "As you set it.";
      } else if (had) {
        value = had;
        from = "As it was.";
      } else if (main) {
        value = roundLoad(main * SUPP_OF_MAIN, unit);
        from = `85% of your ${mainName} training max. A variation: Wendler does the 5 × 10 with the same lift.`;
      } else {
        from = "Set a training max to start.";
      }
      sets = targetsFor({ program, week: 1, scheme, unit, lower, trainingMax: value, last: [], sizes });
    } else if (weighted && it.main && (scheme?.kind === "WAVE" || scheme?.kind === "MAX")) {
      kind = "tm";
      const set = input.maxes?.[it.id];
      const carried = carry.get(it.id);
      if (set && set > 0) {
        value = set;
        from = "As you set it.";
      } else if (carried) {
        value = carried.tm;
        from = carriedFrom(carried);
      } else if (strength) {
        value = trainingMaxFromStrength(strength, unit);
        from = `90% of your estimate from ${strengthSource(strength)}${older}.`;
      } else {
        from = "Nothing logged yet: set a training max to start.";
      }
      if (value) tmOf.set(it.id, value);
      sets = targetsFor({
        program,
        week: 1,
        scheme,
        unit,
        lower,
        trainingMax: value,
        last: [],
        main: true,
        sizes,
        // Its 5 × 10 is another lift's (0.915.0).
        noSupplemental: items.some((x) => x.of === it.id && x.day === it.day),
      });
    } else if (weighted && scheme && (scheme.kind === "RANGE" || scheme.kind === "SAME" || scheme.kind === "REPS")) {
      kind = "start";
      // 10, 6, 4 (v0.903): the starting weight is the first set's, for its reps.
      const low = scheme.kind === "RANGE" ? scheme.min : scheme.kind === "REPS" ? scheme.reps[0] : scheme.reps;
      const high = scheme.kind === "RANGE" ? scheme.max : scheme.kind === "REPS" ? Math.max(...scheme.reps) : scheme.reps;
      const set = input.startWeights?.[it.id];
      // The same kind of sets lately: they carry on as they are.
      const lastDate = lastDateOf.get(it.id);
      const fits = last.filter((s) => s.weight != null && s.weight > 0 && (s.reps ?? 0) >= low - 2 && (s.reps ?? 0) <= high + 2);
      const lately = !!lastDate && Date.parse(today) - Date.parse(lastDate) <= 56 * 86_400_000;
      if (!(set && set > 0) && !carry.get(it.id)?.test && lately && fits.length > 0 && fits.length * 2 >= last.length) {
        value = Math.max(...fits.map((s) => s.weight as number));
        from = `Same as last time (${strengthSource({ e1rm: 0, weight: value, reps: Math.max(...fits.map((s) => s.reps ?? 0)), date: lastDate!, recent: true })}).`;
        sets = targetsFor({ program, week: 1, scheme, unit, lower, last, main: it.main, progress: it.main, sizes });
        days[it.day].lifts.push({ key: it.key, poolExerciseId: it.id, name, kind, value, unit, sets, from, then: thenLine(scheme, it.main, step, unit, weighted), same: true });
        continue;
      }
      const tested = carry.get(it.id);
      if (set && set > 0) {
        value = set;
        from = "As you set it.";
      } else if (tested?.test) {
        // After the Max test week: from its training max (the result used, or the one kept).
        value = weightForRepsInTank(tested.tm / 0.9, low, unit, START_RIR, sizes);
        from = value ? `From your Max test week (training max ${fmt(tested.tm)}), with ${START_RIR} reps left in the tank.` : null;
      } else if (strength) {
        value = weightForRepsInTank(strength.e1rm, low, unit, START_RIR, sizes);
        from = value ? `From ${strengthSource(strength)}${older}, with ${START_RIR} reps left in the tank.` : null;
      }
      if (value == null) from = "Nothing logged yet: find your weight in week 1.";
      sets = targetsFor({ program, week: 1, scheme, unit, lower, last: [], main: it.main, sizes, startWeight: value });
    } else if (scheme) {
      sets = targetsFor({ program, week: 1, scheme, unit, lower, last, main: it.main, sizes });
      from = last.length ? "From last time." : null;
    }
    days[it.day].lifts.push({
      key: it.key,
      poolExerciseId: it.id,
      name,
      kind,
      value,
      unit,
      sets,
      from,
      then: thenLine(scheme, it.main, step, unit, weighted),
    });
  }
  // In week order, Sunday first (0.910.0), not the program's day order.
  return [...days].sort((a, b) => a.weekday - b.weekday);
}
