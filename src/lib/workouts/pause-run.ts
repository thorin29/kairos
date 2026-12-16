import "server-only";
import { prisma } from "@/lib/prisma";
import { addDays, formatDueShort, fromDateColumn, toDateColumn } from "@/lib/dates";
import { PAUSE_BACK_DAYS, PAUSE_WORD, fitPause, isPauseReason, type PauseReason } from "@/lib/workouts/pause";
export { PAUSE_BACK_DAYS, PAUSE_REASONS, PAUSE_WORD, isPauseReason, okPauseRange, pausedDays, type PauseReason } from "@/lib/workouts/pause";

/**
 * Workout pauses (v0.678): a household pause (Admin → Pauses, a vacation)
 * pauses everyone; a person's own pause (sick, injured, other) pauses just
 * them. Paused days get no workout prompt, count as neither done nor missed,
 * don't count against "Is the plan too big?", show as rest on the strip, and
 * don't cool the heat map. Logging still works on a paused day.
 */
export type WorkoutPauseInfo = {
  /** "household" from Admin for everyone, "admin" from Admin for this person
   *  alone (v0.688), else the person's own. */
  kind: "household" | "admin" | "personal";
  id: string;
  /** "Sick", "Injured", "Paused", or the household pause's name. */
  label: string;
  reason: PauseReason | null;
  from: string;
  to: string;
};


/** Every pause touching a person from a day on (household and their own). */
export async function workoutPausesFor(userId: string, fromISO = "1970-01-01"): Promise<WorkoutPauseInfo[]> {
  const from = toDateColumn(fromISO);
  const [house, own] = (await Promise.all([
    // The household's pauses and an admin's pause for this person (v0.688).
    prisma.pause.findMany({
      where: { endDate: { gte: from }, OR: [{ userId: null }, { userId }] },
      select: { id: true, name: true, startDate: true, endDate: true, userId: true },
    }),
    prisma.workoutPause.findMany({
      where: { userId, endDate: { gte: from } },
      select: { id: true, reason: true, startDate: true, endDate: true },
    }),
  ])) as [
    { id: string; name: string; startDate: Date; endDate: Date; userId: string | null }[],
    { id: string; reason: string; startDate: Date; endDate: Date }[],
  ];
  return [
    ...house.map((p) => ({ kind: (p.userId ? "admin" : "household") as "admin" | "household", id: p.id, label: p.name, reason: null, from: fromDateColumn(p.startDate), to: fromDateColumn(p.endDate) })),
    ...own.map((p) => {
      const reason = isPauseReason(p.reason) ? p.reason : "OTHER";
      return { kind: "personal" as const, id: p.id, label: PAUSE_WORD[reason], reason, from: fromDateColumn(p.startDate), to: fromDateColumn(p.endDate) };
    }),
  ].sort((a, b) => (a.from < b.from ? -1 : 1));
}

/** The pauses the Pause page lists (v0.876.7): now and ahead, and ones from
 *  the last 30 days, so one added for last week can be seen and removed. */
export function pausesToShow(userId: string, todayISO: string): Promise<WorkoutPauseInfo[]> {
  return workoutPausesFor(userId, addDays(todayISO, -PAUSE_BACK_DAYS));
}

/** The pause a person's day falls in (their own first), or null. */
export async function pauseOn(userId: string, iso: string): Promise<WorkoutPauseInfo | null> {
  const list = (await workoutPausesFor(userId, iso)).filter((p) => p.from <= iso && p.to >= iso);
  return list.find((p) => p.kind === "personal") ?? list[0] ?? null;
}

const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dayText = (iso: string) => `${DOW[new Date(`${iso}T12:00:00Z`).getUTCDay()]}, ${MONTH[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;

/**
 * The Workouts home tile on a paused day (v0.841): "Paused until Dec 12" with
 * the reason, or "Family pause" with its name and end. Only for someone who
 * works out (an exercise prompt in the last 60 days); null otherwise.
 */
export async function tilePause(userId: string, todayISO: string): Promise<{ title: string; note: string | null } | null> {
  const p = await pauseOn(userId, todayISO);
  if (!p) return null;
  const recent = await prisma.task.count({
    where: { userId, category: "EXERCISE", dueDate: { gte: toDateColumn(addDays(todayISO, -60)) } },
  });
  if (recent === 0) return null;
  const until = formatDueShort(p.to);
  if (p.kind === "household") return { title: "Family pause", note: `${p.label} · until ${until}` };
  return { title: `Paused until ${until}`, note: p.kind === "personal" && p.reason === "OTHER" ? null : p.label };
}

/** "Workouts paused · Sick through Fri, Nov 14". */
export const pauseText = (p: WorkoutPauseInfo) => `Workouts paused · ${p.label} through ${dayText(p.to)}`;

/**
 * Add a person's pause from `fromISO` through `toISO` (v0.680: any start from
 * today on, so one can be planned). Their own pauses it overlaps give way: see
 * `fitPause`. Checked by `okPauseRange` first.
 */
export async function startWorkoutPause(userId: string, reason: PauseReason, fromISO: string, toISO: string): Promise<void> {
  const own = (await prisma.workoutPause.findMany({
    where: { userId, endDate: { gte: toDateColumn(fromISO) }, startDate: { lte: toDateColumn(toISO) } },
    select: { id: true, reason: true, startDate: true, endDate: true },
  })) as { id: string; reason: string; startDate: Date; endDate: Date }[];
  const fit = fitPause(
    own.map((p) => ({ id: p.id, from: fromDateColumn(p.startDate), to: fromDateColumn(p.endDate) })),
    fromISO,
    toISO,
  );
  const reasonOf = new Map(own.map((p) => [p.id, p.reason]));
  await prisma.$transaction([
    prisma.workoutPause.deleteMany({ where: { id: { in: fit.remove }, userId } }),
    ...fit.update.map((u) =>
      prisma.workoutPause.update({ where: { id: u.id }, data: { startDate: toDateColumn(u.from), endDate: toDateColumn(u.to) } }),
    ),
    ...fit.add.map((a) =>
      prisma.workoutPause.create({
        data: { userId, reason: reasonOf.get(a.like) ?? "OTHER", startDate: toDateColumn(a.from), endDate: toDateColumn(a.to) },
      }),
    ),
    prisma.workoutPause.create({ data: { userId, reason, startDate: toDateColumn(fromISO), endDate: toDateColumn(toISO) } }),
  ]);
}

/** End a person's pause now (today is a normal day again), or remove one
 *  that hasn't started or (v0.876.7) is already over. */
export async function endWorkoutPause(userId: string, id: string, todayISO: string): Promise<void> {
  const p = (await prisma.workoutPause.findFirst({ where: { id, userId }, select: { startDate: true, endDate: true } })) as {
    startDate: Date;
    endDate: Date;
  } | null;
  if (!p) return;
  if (fromDateColumn(p.startDate) >= todayISO || fromDateColumn(p.endDate) < todayISO) await prisma.workoutPause.delete({ where: { id } });
  else await prisma.workoutPause.update({ where: { id }, data: { endDate: toDateColumn(addDays(todayISO, -1)) } });
}
