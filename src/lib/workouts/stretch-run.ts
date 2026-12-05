import "server-only";
import { prisma } from "@/lib/prisma";
import { todayISO } from "@/lib/dates";
import { cleanCoreDay } from "@/lib/workouts/core-library";
import { setCoreDay, syncCoreDays } from "@/lib/workouts/core-run";
import { generateWorkoutTasks } from "@/lib/workouts/generate";
import { splitsRow, stretchRow } from "@/lib/workouts/other-days";
import { splitsRoleOf, type SplitsRole } from "@/lib/workouts/splits-plan";
import { upcomingSportsByDow } from "@/lib/workouts/splits-run";
import {
  cleanStretchRoles,
  proposeStretchWeek,
  stretchRotationFor,
  type StretchDayPlan,
  type StretchRole,
} from "@/lib/workouts/stretch-plan";

/** General stretching's "where it fits" step (v0.844). */
export type StretchSetup = {
  days: (StretchDayPlan & { holds: string })[];
  active: boolean;
  lookedAt: string;
};

type Row = { id: string; dayOfWeek: number; name: string; category: string | null; isRest: boolean; core: unknown };

async function planRows(userId: string): Promise<Row[]> {
  return (await prisma.plannedWorkout.findMany({
    where: { userId },
    orderBy: { sortOrder: "asc" },
    select: { id: true, dayOfWeek: true, name: true, category: true, isRest: true, core: true },
  })) as Row[];
}

/** Goalie splits' role per weekday, or null when it isn't in the plan. */
function splitsRoles(rows: Row[]): SplitsRole[] | null {
  const mine = rows.filter(splitsRow);
  if (!mine.length) return null;
  const today = todayISO();
  return [0, 1, 2, 3, 4, 5, 6].map((dow) => {
    const r = mine.find((x) => x.dayOfWeek === dow);
    return r ? splitsRoleOf(cleanCoreDay(r.core, today)?.rotation ?? []) : "off";
  });
}

function holdsOf(rows: Row[], dow: number): string {
  const own = rows.filter((r) => r.dayOfWeek === dow && !stretchRow(r) && r.category !== "WARMUP" && r.category !== "CARDIO");
  if (own.some((r) => r.isRest)) return "Rest";
  const names = [...new Set(own.map((r) => r.name.split(" · ")[0]))];
  return names.length ? names.join(" · ").slice(0, 40) : "Nothing planned";
}

export async function stretchSetup(userId: string): Promise<StretchSetup> {
  const rows = await planRows(userId);
  const mine = rows.filter(stretchRow);
  const splits = splitsRoles(rows);
  let days: StretchDayPlan[];
  if (mine.length) {
    days = [0, 1, 2, 3, 4, 5, 6].map((dow) => ({ dow, role: mine.some((r) => r.dayOfWeek === dow) ? "on" : "off", why: "" }));
  } else {
    const sports = await upcomingSportsByDow(userId);
    days = proposeStretchWeek(
      [0, 1, 2, 3, 4, 5, 6].map((dow) => {
        const own = rows.filter((r) => r.dayOfWeek === dow && !splitsRow(r) && !stretchRow(r));
        return { dow, rest: own.some((r) => r.isRest), busy: own.some((r) => !r.isRest && r.category !== "WARMUP"), sports: sports[dow] };
      }),
      splits,
    );
  }
  return {
    days: days.map((d) => ({ ...d, holds: holdsOf(rows, d.dow) })),
    active: mine.length > 0,
    lookedAt: splits
      ? "Your weekly plan, rest days and Goalie splits."
      : "Your weekly plan, rest days and hockey on your calendar for the next 4 weeks.",
  };
}

/** Put General stretching in the plan (or change it); all days off takes it out. */
export async function applyStretch(userId: string, raw: unknown): Promise<{ ok: true } | { ok: false; error: string }> {
  const roles: StretchRole[] = cleanStretchRoles(raw);
  const rows = await planRows(userId);
  const old = rows.filter(stretchRow);
  if (old.length) await prisma.plannedWorkout.deleteMany({ where: { id: { in: old.map((r) => r.id) } } });
  const splits = splitsRoles(rows);
  for (let dow = 0; dow < 7; dow++) {
    if (roles[dow] !== "on") continue;
    const r = await setCoreDay(userId, { day: dow, rotation: stretchRotationFor(splits ? splits[dow] : null), test: false, kind: "stretch" });
    if (!r.ok) return r;
  }
  await syncCoreDays(userId);
  await generateWorkoutTasks();
  return { ok: true };
}

/** After Goalie splits changes: each stretching day's routines follow that
 *  day's new splits role (no hip routines on a splits day). */
export async function refreshStretchRotations(userId: string): Promise<void> {
  const rows = await planRows(userId);
  const mine = rows.filter(stretchRow);
  if (!mine.length) return;
  const splits = splitsRoles(rows);
  for (const r of mine) {
    const want = stretchRotationFor(splits ? splits[r.dayOfWeek] : null);
    const day = cleanCoreDay(r.core, todayISO());
    if (day && day.rotation.join() === want.join()) continue;
    await setCoreDay(userId, { plannedWorkoutId: r.id, rotation: want, test: false, kind: "stretch" });
  }
}

/** Whether Goalie splits is in the plan: the older Front and Middle splits
 *  routines are hidden then, so the same work isn't picked twice. */
export async function hasSplits(userId: string): Promise<boolean> {
  return (await planRows(userId)).some(splitsRow);
}
