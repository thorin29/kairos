import "server-only";
import { prisma } from "@/lib/prisma";
import { todayISO } from "@/lib/dates";
import { cleanCoreDay, rotationKindOf, rotationLibrary, type RotationKind } from "@/lib/workouts/core-library";
import { setCoreDay, syncCoreDays } from "@/lib/workouts/core-run";
import { generateWorkoutTasks } from "@/lib/workouts/generate";
import { loadActivePrograms } from "@/lib/workouts/program-run";
import { enduranceCardioRow } from "@/lib/workouts/other-days";
import { CARDIO_PLAN_DAYS, CARDIO_PLAN_LABEL, type CardioPlanKey } from "@/lib/workouts/cardio-plans";
import { cardioPlanOf, cardioPlanStatus, setCardioPlan, syncCardioPlan } from "@/lib/workouts/cardio-plan-run";
import { upcomingSportsByDow, splitsSetup, applySplits } from "@/lib/workouts/splits-run";
import { stretchSetup, applyStretch } from "@/lib/workouts/stretch-run";
import {
  ADDABLE_PARTS,
  PART_ABOUT,
  PART_LABEL,
  cleanOnOff,
  dayList,
  proposePart,
  type PartDayPlan,
  type PartKind,
} from "@/lib/workouts/parts-plan";

/** A part of the plan as Your plan lists it (v0.845). */
export type PlanPart = {
  /** A PartKind, "program:<id>", "endurance", "carry", "mobility",
   *  "stretching" (routines) or "own". */
  key: string;
  label: string;
  days: number[];
  /** "Mon, Wed" plus anything worth saying. */
  line: string;
  /** Changed here (Change opens its "where it fits"); otherwise from the
   *  plan card or the days below. */
  editable: boolean;
};

export type PlanParts = { parts: PlanPart[]; addable: { key: PartKind; label: string; line: string }[] };

/** The "where it fits" step, for any part (same shape as Goalie splits').
 *  Cardio (v0.847) also says which program it follows, if any. */
export type PartSetup = {
  days: { dow: number; role: string; why: string; holds: string }[];
  active: boolean;
  lookedAt: string;
  cardioPlan?: CardioPlanKey | null;
};

type Row = {
  id: string;
  dayOfWeek: number;
  name: string;
  category: string | null;
  muscleGroup: string | null;
  isRest: boolean;
  core: unknown;
  programId: string | null;
  hiitWorkoutId: string | null;
};

async function planRows(userId: string): Promise<Row[]> {
  return (await prisma.plannedWorkout.findMany({
    where: { userId },
    orderBy: { sortOrder: "asc" },
    select: { id: true, dayOfWeek: true, name: true, category: true, muscleGroup: true, isRest: true, core: true, programId: true, hiitWorkoutId: true },
  })) as Row[];
}

const rotationOf = (r: Row): RotationKind | null => (r.core && typeof r.core === "object" ? rotationKindOf((r.core as { kind?: unknown }).kind) : null);
const isCardio = (r: Row) => r.category === "CARDIO" && !r.programId && !enduranceCardioRow(r);
const isConditioning = (r: Row) => (r.category === "HIIT" || !!r.hiitWorkoutId) && !r.programId;

/** The rows a part is made of. */
function partRows(rows: Row[], kind: PartKind): Row[] {
  if (kind === "cardio") return rows.filter(isCardio);
  if (kind === "conditioning") return rows.filter(isConditioning);
  return rows.filter((r) => rotationOf(r) === kind);
}

const days = (rows: Row[]) => [...new Set(rows.map((r) => r.dayOfWeek))];

/** Your plan's parts, in the order a person reads them, and what can be added. */
export async function planParts(userId: string): Promise<PlanParts> {
  await syncCardioPlan(userId);
  const rows = await planRows(userId);
  const cardio = await cardioPlanStatus(userId);
  const parts: PlanPart[] = [];
  const used = new Set<string>();
  for (const p of await loadActivePrograms(userId)) {
    const mine = rows.filter((r) => r.programId === p.id);
    mine.forEach((r) => used.add(r.id));
    const d = mine.length ? days(mine) : p.days;
    parts.push({ key: `program:${p.id}`, label: p.program.name, days: d, line: `${dayList(d)} · change it on the plan card`, editable: false });
  }
  const add = (key: string, label: string, list: Row[], editable: boolean, extra = "") => {
    const fresh = list.filter((r) => !used.has(r.id));
    if (!fresh.length) return;
    fresh.forEach((r) => used.add(r.id));
    const d = days(fresh);
    parts.push({ key, label, days: d, line: dayList(d) + extra, editable });
  };
  for (const kind of ["core", "arms", "iso"] as const) add(kind, PART_LABEL[kind], partRows(rows, kind), true);
  add("endurance", "Endurance circuits", rows.filter((r) => rotationOf(r) === "endurance" || enduranceCardioRow(r)), false);
  add("carry", "Carries", rows.filter((r) => rotationOf(r) === "carry"), false);
  add("cardio", PART_LABEL.cardio, partRows(rows, "cardio"), true, cardio ? ` · ${CARDIO_PLAN_LABEL[cardio.plan.key]}, ${cardio.line}` : "");
  add("conditioning", PART_LABEL.conditioning, partRows(rows, "conditioning"), true);
  add("splits", PART_LABEL.splits, partRows(rows, "splits"), true);
  add("stretch", PART_LABEL.stretch, partRows(rows, "stretch"), true);
  add("mobility", "Mobility routines", rows.filter((r) => r.category === "MOBILITY"), false, " · edit in the week below");
  add("stretching", "Stretching routines", rows.filter((r) => r.category === "STRETCHING"), false, " · edit in the week below");
  add(
    "own",
    "Your own workouts",
    rows.filter((r) => !r.isRest && r.category !== "WARMUP" && !r.programId),
    false,
    " · edit in the week below",
  );
  const have = new Set(parts.map((p) => p.key));
  return {
    parts,
    addable: ADDABLE_PARTS.filter((k) => !have.has(k)).map((k) => ({ key: k, label: PART_LABEL[k], line: PART_ABOUT[k] })),
  };
}

function holdsOf(rows: Row[], dow: number, kind: PartKind): string {
  const own = rows.filter((r) => r.dayOfWeek === dow && !partRows(rows, kind).includes(r) && r.category !== "WARMUP");
  if (own.some((r) => r.isRest)) return "Rest";
  const names = [...new Set(own.map((r) => r.name.split(" · ")[0]))];
  return names.length ? names.join(" · ").slice(0, 40) : "Nothing planned";
}

/** A part's "where it fits": its days now, or Kairos's proposal. */
export async function partSetup(userId: string, kind: PartKind, opts: { cardioPlan?: CardioPlanKey | null } = {}): Promise<PartSetup> {
  if (kind === "splits") return splitsSetup(userId);
  if (kind === "stretch") return stretchSetup(userId);
  const rows = await planRows(userId);
  const mine = partRows(rows, kind);
  const running = kind === "cardio" ? await cardioPlanOf(userId) : null;
  // A cardio program asked about (v0.847) proposes its own number of days.
  const asked = opts.cardioPlan !== undefined ? opts.cardioPlan : (running?.key ?? null);
  let plan: PartDayPlan[];
  if (mine.length) {
    plan = [0, 1, 2, 3, 4, 5, 6].map((dow) => ({ dow, role: mine.some((r) => r.dayOfWeek === dow) ? "on" : "off", why: "" }));
  } else {
    const sports = await upcomingSportsByDow(userId);
    plan = proposePart(
      kind,
      [0, 1, 2, 3, 4, 5, 6].map((dow) => {
        const own = rows.filter((r) => r.dayOfWeek === dow);
        return {
          dow,
          rest: own.some((r) => r.isRest),
          groups: own.filter((r) => r.category === "WEIGHTS" && r.muscleGroup).map((r) => r.muscleGroup as string),
          sports: sports[dow],
          busy: own.some((r) => !r.isRest && r.category !== "WARMUP" && !(kind === "cardio" && isCardio(r))),
        };
      }),
      kind === "cardio" && asked ? { want: CARDIO_PLAN_DAYS[asked] } : {},
    );
  }
  return {
    days: plan.map((d) => ({ ...d, holds: holdsOf(rows, d.dow, kind) })),
    active: mine.length > 0,
    lookedAt: "Your weekly plan, rest days and hockey on your calendar for the next 4 weeks.",
    ...(kind === "cardio" ? { cardioPlan: running?.key ?? null } : {}),
  };
}

/**
 * Put a part in the plan on its days, or change them: a day turned off loses
 * the part's entries, a day turned on gets one (a rotation keeps the
 * workouts it already rotates through). All off takes it out.
 */
export async function applyPart(
  userId: string,
  kind: PartKind,
  raw: unknown,
  /** Cardio (v0.847): the program to follow, null for any cardio; left out keeps it. */
  opts: { cardioPlan?: CardioPlanKey | null } = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (kind === "splits") return applySplits(userId, raw);
  if (kind === "stretch") return applyStretch(userId, raw);
  const roles = cleanOnOff(raw);
  const rows = await planRows(userId);
  const mine = partRows(rows, kind);
  const drop = mine.filter((r) => roles[r.dayOfWeek] !== "on");
  if (drop.length) await prisma.plannedWorkout.deleteMany({ where: { id: { in: drop.map((r) => r.id) } } });
  const today = todayISO();
  const template = mine.map((r) => cleanCoreDay(r.core, today)).find((d) => !!d) ?? null;
  for (let dow = 0; dow < 7; dow++) {
    if (roles[dow] !== "on" || mine.some((r) => r.dayOfWeek === dow)) continue;
    const sortOrder = rows.filter((r) => r.dayOfWeek === dow).length;
    if (kind === "cardio") {
      await prisma.plannedWorkout.create({ data: { userId, dayOfWeek: dow, name: "Cardio", category: "CARDIO", sortOrder } });
    } else if (kind === "conditioning") {
      await prisma.plannedWorkout.create({ data: { userId, dayOfWeek: dow, name: "Conditioning", category: "HIIT", sortOrder } });
    } else {
      const rotation = template?.rotation ?? rotationLibrary(kind).map((w) => w.id).slice(0, 12);
      const r = await setCoreDay(userId, { day: dow, rotation, test: template ? template.test : kind !== "arms", kind });
      if (!r.ok) return r;
    }
  }
  if (kind === "cardio") {
    if (!roles.includes("on")) await setCardioPlan(userId, null);
    else if (opts.cardioPlan !== undefined) await setCardioPlan(userId, opts.cardioPlan);
    await syncCardioPlan(userId);
  }
  await syncCoreDays(userId);
  await generateWorkoutTasks();
  return { ok: true };
}
