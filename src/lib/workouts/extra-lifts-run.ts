import "server-only";
import { loggedLateToday } from "@/lib/workouts/late-cards";
import { prisma } from "@/lib/prisma";
import { toDateColumn, todayISO } from "@/lib/dates";
import { DAY_NOTE, getDayNote, setDayNote } from "@/lib/workouts/day-notes";
import { dayExtrasFor } from "@/lib/workouts/day-extras-run";
import { MAX_DAY_EXTRAS, extraId, isExtraId } from "@/lib/workouts/day-extras";
import {
  EXTRA_GROUPS,
  EXTRA_GROUP_LABEL,
  MAX_EXTRA_LIFTS,
  extraGroupOf,
  extraScheme,
  liftMoreGroup,
  liftsRef,
  offered,
  parseLiftsRef,
  resolveList,
  type ExtraGroup,
  type PoolLift,
} from "@/lib/workouts/extra-lifts";

/** The day's big barbell lifts come last when a list is topped up. */
const BIG = /^(bench press|back squat|squat|deadlift|overhead press|front squat)$/i;

/** Lifting movements anyone in the household can pick, small lifts first. */
async function poolLifts(userId: string): Promise<PoolLift[]> {
  const rows = (await prisma.poolExercise.findMany({
    where: { isActive: true, category: "WEIGHTS", muscleGroup: { not: null }, OR: [{ ownerId: null }, { ownerId: userId }] },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, muscleGroup: true },
  })) as PoolLift[];
  return [...rows.filter((r) => !BIG.test(r.name)), ...rows.filter((r) => BIG.test(r.name))];
}

/** A group's movements: a legs list may hold deadlift-group lifts too, and the
 *  posterior chain (0.927.0) the hinges plus hip thrusts, back extensions,
 *  swings and hamstring work. */
const POSTERIOR = /hip thrust|glute bridge|back extension|hyperextension|good morning|swing|glute-ham|nordic|hamstring curl|reverse hyper/i;
const inGroup = (group: ExtraGroup) => (p: PoolLift) =>
  p.muscleGroup === group ||
  (group === "LEGS" && p.muscleGroup === "DEADLIFT") ||
  (group === "DEADLIFT" && POSTERIOR.test(p.name));

async function savedLists(userId: string): Promise<Map<ExtraGroup, string[]>> {
  const rows = (await prisma.extraLiftList.findMany({ where: { userId }, select: { muscleGroup: true, items: true } })) as {
    muscleGroup: string;
    items: unknown;
  }[];
  const out = new Map<ExtraGroup, string[]>();
  for (const r of rows) {
    const g = extraGroupOf(r.muscleGroup);
    if (g && Array.isArray(r.items)) out.set(g, r.items.filter((x): x is string => typeof x === "string"));
  }
  return out;
}

export type ExtraLift = { id: string; name: string; scheme: string };
export type ExtraList = { group: ExtraGroup; label: string; lifts: ExtraLift[]; saved: boolean };
const asLift = (p: PoolLift): ExtraLift => ({ id: p.id, name: p.name, scheme: extraScheme(p.name) });

/** Your plan's Extra lifts: each group's list, and what each can pick from. */
export async function extraLists(userId: string): Promise<{ lists: ExtraList[]; choices: Record<ExtraGroup, { id: string; name: string }[]> }> {
  const [pool, saved] = await Promise.all([poolLifts(userId), savedLists(userId)]);
  const lists = EXTRA_GROUPS.map((g) => ({
    group: g,
    label: EXTRA_GROUP_LABEL[g],
    lifts: resolveList(g, saved.get(g) ?? null, pool, pool.filter(inGroup(g))).map(asLift),
    saved: saved.has(g),
  }));
  const choices = Object.fromEntries(
    EXTRA_GROUPS.map((g) => [g, pool.filter(inGroup(g)).map((p) => ({ id: p.id, name: p.name })).sort((a, b) => a.name.localeCompare(b.name))]),
  ) as Record<ExtraGroup, { id: string; name: string }[]>;
  return { lists, choices };
}

/** Save a group's list (null: back to the defaults). */
export async function saveExtraList(userId: string, groupIn: unknown, idsIn: unknown): Promise<{ ok: true } | { ok: false; error: string }> {
  const group = extraGroupOf(groupIn);
  if (!group) return { ok: false, error: "Pick a muscle group." };
  if (idsIn === null) {
    await prisma.extraLiftList.deleteMany({ where: { userId, muscleGroup: group } });
    return { ok: true };
  }
  if (!Array.isArray(idsIn)) return { ok: false, error: "Pick the lifts." };
  const want = [...new Set(idsIn.filter((x): x is string => typeof x === "string"))].slice(0, MAX_EXTRA_LIFTS);
  const pool = new Set((await poolLifts(userId)).map((p) => p.id));
  const items = want.filter((id) => pool.has(id));
  await prisma.extraLiftList.upsert({
    where: { userId_muscleGroup: { userId, muscleGroup: group } },
    create: { userId, muscleGroup: group, items },
    update: { items },
  });
  return { ok: true };
}

/** The Lift more card: its group first, then the others to switch to. */
export type LiftMore = { group: ExtraGroup; groups: { group: ExtraGroup; label: string; lifts: ExtraLift[] }[] };

/**
 * Lift more for a day (v0.903): today only, once every lifting entry of the
 * day's plan is done, until it's added or turned down. The group is the
 * day's first lifting entry's (a deadlift day offers legs); the lifts are the
 * person's list, less anything already on the day.
 */
export async function liftMoreFor(userId: string, dateISO: string, day: { planIds: string[]; doneWorkouts: string[] }): Promise<LiftMore | null> {
  // Today's workout, or a late one finished today (0.923.0): its own day's
  // lifts decide, and what's added goes on that day.
  const today = todayISO();
  if (dateISO !== today && !(await loggedLateToday(userId, dateISO, today))) return null;
  const ids = day.planIds.filter((id) => !isExtraId(id));
  if (ids.length === 0) return null;
  const plans = (await prisma.plannedWorkout.findMany({
    where: { id: { in: ids }, userId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, category: true, muscleGroup: true, exercises: { select: { poolExerciseId: true } } },
  })) as { id: string; category: string | null; muscleGroup: string | null; exercises: { poolExerciseId: string | null }[] }[];
  const lifting = plans.filter((p) => p.category === "WEIGHTS" && p.exercises.length > 0);
  if (lifting.length === 0 || lifting.some((p) => !day.doneWorkouts.includes(p.id))) return null;
  const group = lifting.map((p) => liftMoreGroup(p.muscleGroup)).find((g): g is ExtraGroup => !!g);
  if (!group) return null;
  const [extras, said] = await Promise.all([dayExtrasFor(userId, dateISO), getDayNote(userId, dateISO, DAY_NOTE.liftMore)]);
  if (said || extras.some((x) => x.kind === "lifts")) return null;
  const onDay = new Set([
    ...plans.flatMap((p) => p.exercises.map((e) => e.poolExerciseId).filter((x): x is string => !!x)),
    ...extras.flatMap((x) => x.moves.map((m) => m.poolExerciseId)),
  ]);
  const [pool, saved] = await Promise.all([poolLifts(userId), savedLists(userId)]);
  const order = [group, ...EXTRA_GROUPS.filter((g) => g !== group)];
  const groups = order
    .map((g) => ({
      group: g,
      label: EXTRA_GROUP_LABEL[g],
      lifts: offered(resolveList(g, saved.get(g) ?? null, pool, pool.filter(inGroup(g))), onDay).map(asLift),
    }))
    .filter((g) => g.lifts.length > 0);
  if (!groups.some((g) => g.group === group)) return null;
  return { group, groups };
}

/** Add the picked lifts to the day only: one Lift more entry a group. */
export async function addLiftMore(
  userId: string,
  dateISO: string,
  groupIn: unknown,
  idsIn: unknown,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const group = extraGroupOf(groupIn);
  if (!group) return { ok: false, error: "Pick a muscle group." };
  const want = Array.isArray(idsIn) ? [...new Set(idsIn.filter((x): x is string => typeof x === "string"))] : [];
  const pool = new Set((await poolLifts(userId)).map((p) => p.id));
  const picked = want.filter((id) => pool.has(id)).slice(0, MAX_EXTRA_LIFTS);
  if (picked.length === 0) return { ok: false, error: "Pick at least one lift." };
  const date = toDateColumn(dateISO);
  const rows = (await prisma.dayExtra.findMany({ where: { userId, date }, select: { id: true, kind: true, ref: true } })) as {
    id: string;
    kind: string;
    ref: string;
  }[];
  const ref = liftsRef(group, picked);
  const same = rows.find((r) => r.kind === "lifts" && parseLiftsRef(r.ref)?.group === group);
  if (same) {
    await prisma.dayExtra.update({ where: { id: same.id }, data: { ref } });
    return { ok: true, id: extraId(same.id) };
  }
  if (rows.length >= MAX_DAY_EXTRAS) return { ok: false, error: `At most ${MAX_DAY_EXTRAS} on one day.` };
  const made = (await prisma.dayExtra.create({ data: { userId, date, kind: "lifts", ref }, select: { id: true } })) as { id: string };
  return { ok: true, id: extraId(made.id) };
}

/** "Not today": the card stays away for the day. */
export async function dismissLiftMore(userId: string, dateISO: string): Promise<void> {
  await setDayNote(userId, dateISO, DAY_NOTE.liftMore, "no");
}
