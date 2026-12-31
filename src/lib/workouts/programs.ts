/**
 * Workout programs: templates written as data, and the pure rules that turn a
 * program, its week and a person's numbers into each set's target. Shared by
 * the web, the phone API and the tests. Nothing here touches the database.
 *
 * A program writes an ordinary weekly plan (`PlannedWorkout` rows) when it's
 * started; each planned movement carries its set scheme in
 * `PlannedExercise.scheme`. The targets then fill the logger's greyed hints in
 * place of last time. Weights are actual numbers from the person (a training
 * max they gave, or what they lifted last time); nothing is estimated.
 */
import type { MuscleGroup } from "@/lib/workouts/catalog";
import type { Pattern } from "@/lib/workouts/library";
import { bellAtOrUnder, nextBell } from "@/lib/workouts/bells";
import { maxTestSets } from "@/lib/workouts/strength";
import { pyramidRungs } from "@/lib/workouts/pyramid";

/** One set of a "work up to a top set" week: reps at a share of the training
 *  max; `plus` is a 5/3/1 "+" set, as many good reps as you can (v0.620). */
export type WaveSet = { reps: number; pct: number; top?: boolean; plus?: boolean };

/**
 * How a movement's sets are laid out (stored in PlannedExercise.scheme):
 *   wave            work up to a top set; reps and % of training max by program week
 *   wave:2026-11-02 the same in a plan built by hand (v0.615): the 4-week wave
 *                   counted from that day, week 4 light
 *   range:3x8-12    one weight; reps up to the top of the range (a program's own
 *                   main lift then goes up a step; anything else holds)
 *   same:3x5        one weight for every set (a program's main lift goes up once
 *                   all reps are done; anything else holds)
 */
export type Scheme =
  | { kind: "WAVE"; start?: string }
  | { kind: "RANGE"; sets: number; min: number; max: number }
  | { kind: "SAME"; sets: number; reps: number }
  /** Timed holds (v0.637): sets of `min`–`max` seconds — a plank, a hollow hold. */
  | { kind: "HOLD"; sets: number; min: number; max: number }
  /** Odd squad (v0.732): ladders of 1-2-3 then 1-2-3-4 at a 5-rep weight;
   *  `cap` limits the ladders (deadlift: 3). Stored "ladder" or "ladder:3". */
  | { kind: "LADDER"; cap?: number }
  /** A density block: sets of 5, alternated with its pair for `minutes`. */
  | { kind: "DENSITY"; minutes: number }
  /** A shuttle carry, logged in lengths of the garage. */
  | { kind: "CARRY" }
  /** Steel clubs: two hands, then one hand from week 3. */
  | { kind: "CLUBS" }
  /** The Max test week's main lift (v0.869): warm-ups, then singles up to a
   *  1-rep max (NSCA), from the training max. Stored "max". */
  | { kind: "MAX" }
  /** Pyramid holds (v0.888): reps of `hold` seconds, coming down in rungs
   *  (McGill's 6-4-2), done round by round. Stored "pyramid:6-4-2x10". */
  | { kind: "PYRAMID"; rungs: number[]; hold: number }
  /** Sets started on a clock (Simple & Sinister, v0.901): `sets` sets of
   *  `reps`, one every `every` seconds, hands switching each set. Stored
   *  "interval:10x10/30". */
  | { kind: "INTERVAL"; sets: number; reps: number; every: number }
  /** Sets of as many good reps as you can (Armstrong, v0.901). Stored "amrap:5". */
  | { kind: "AMRAP"; sets: number }
  /** A pyramid up (Armstrong, v0.901): 1 rep, 2, 3… until a set is missed,
   *  then one set of as many as you can. Stored "ladderup". */
  | { kind: "LADDER_UP" }
  /** Training sets (Armstrong, v0.901): `sets` sets at the training number,
   *  about a third of your best set. Stored "train:9". */
  | { kind: "TRAIN"; sets: number }
  /** Sets of given reps, the weight going up as the reps come down (the
   *  Arnold split's 10, 6, 4, v0.903). Stored "reps:10-6-4". */
  | { kind: "REPS"; reps: number[] }
  /** Speed sets (PHAT's volume days, v0.903): `sets` × `reps` at `pct`% of
   *  the weight lately lifted for 3–5 reps, moved fast. Stored "speed:6x3@65". */
  | { kind: "SPEED"; sets: number; reps: number; pct: number }
  /** BBB's 5 × 10 done with another lift (0.915.0, a variation): `sets` ×
   *  `reps` at `pct`% of that lift's own training max. Stored "supp:5x10@50". */
  | { kind: "SUPP"; sets: number; reps: number; pct: number };

export function schemeKey(s: Scheme): string {
  if (s.kind === "WAVE") return s.start ? `wave:${s.start}` : "wave";
  if (s.kind === "RANGE") return `range:${s.sets}x${s.min}-${s.max}`;
  if (s.kind === "HOLD") return `hold:${s.sets}x${s.min}-${s.max}`;
  if (s.kind === "LADDER") return s.cap ? `ladder:${s.cap}` : "ladder";
  if (s.kind === "DENSITY") return `density:${s.minutes}`;
  if (s.kind === "CARRY") return "carry";
  if (s.kind === "CLUBS") return "clubs";
  if (s.kind === "MAX") return "max";
  if (s.kind === "PYRAMID") return `pyramid:${s.rungs.join("-")}x${s.hold}`;
  if (s.kind === "INTERVAL") return `interval:${s.sets}x${s.reps}/${s.every}`;
  if (s.kind === "AMRAP") return `amrap:${s.sets}`;
  if (s.kind === "LADDER_UP") return "ladderup";
  if (s.kind === "TRAIN") return `train:${s.sets}`;
  if (s.kind === "REPS") return `reps:${s.reps.join("-")}`;
  if (s.kind === "SPEED") return `speed:${s.sets}x${s.reps}@${s.pct}`;
  if (s.kind === "SUPP") return `supp:${s.sets}x${s.reps}@${s.pct}`;
  return `same:${s.sets}x${s.reps}`;
}

export function parseScheme(raw: string | null | undefined): Scheme | null {
  if (!raw) return null;
  if (raw === "wave") return { kind: "WAVE" };
  if (raw === "ladder") return { kind: "LADDER" };
  if (raw === "carry") return { kind: "CARRY" };
  if (raw === "clubs") return { kind: "CLUBS" };
  if (raw === "max") return { kind: "MAX" };
  if (raw === "ladderup") return { kind: "LADDER_UP" };
  {
    const iv = /^interval:(\d{1,2})x(\d{1,2})\/(\d{2,3})$/.exec(raw);
    if (iv && +iv[1] >= 1 && +iv[2] >= 1 && +iv[3] >= 10 && +iv[3] <= 300) return { kind: "INTERVAL", sets: +iv[1], reps: +iv[2], every: +iv[3] };
    const am = /^amrap:(\d{1,2})$/.exec(raw);
    if (am && +am[1] >= 1) return { kind: "AMRAP", sets: +am[1] };
    const tr = /^train:(\d{1,2})$/.exec(raw);
    if (tr && +tr[1] >= 1) return { kind: "TRAIN", sets: +tr[1] };
    const rp = /^reps:(\d{1,2}(?:-\d{1,2}){1,7})$/.exec(raw);
    if (rp) {
      const reps = rp[1].split("-").map(Number);
      if (reps.every((x) => x >= 1 && x <= 30)) return { kind: "REPS", reps };
    }
    const sp = /^speed:(\d{1,2})x(\d{1,2})@(\d{2})$/.exec(raw);
    if (sp && +sp[1] >= 1 && +sp[2] >= 1 && +sp[3] >= 40 && +sp[3] <= 90) return { kind: "SPEED", sets: +sp[1], reps: +sp[2], pct: +sp[3] };
    const su = /^supp:(\d{1,2})x(\d{1,2})@(\d{2})$/.exec(raw);
    if (su && +su[1] >= 1 && +su[2] >= 1 && +su[3] >= 30 && +su[3] <= 90) return { kind: "SUPP", sets: +su[1], reps: +su[2], pct: +su[3] };
  }
  let o: RegExpExecArray | null = /^ladder:([1-9])$/.exec(raw);
  if (o) return { kind: "LADDER", cap: +o[1] };
  o = /^density:(\d{1,2})$/.exec(raw);
  if (o && +o[1] >= 5 && +o[1] <= 30) return { kind: "DENSITY", minutes: +o[1] };
  let m: RegExpExecArray | null = /^wave:(\d{4}-\d{2}-\d{2})$/.exec(raw);
  if (m) return { kind: "WAVE", start: m[1] };
  m = /^range:(\d+)x(\d+)-(\d+)$/.exec(raw);
  if (m) return { kind: "RANGE", sets: +m[1], min: +m[2], max: +m[3] };
  m = /^hold:(\d+)x(\d+)-(\d+)$/.exec(raw);
  if (m) return { kind: "HOLD", sets: +m[1], min: +m[2], max: +m[3] };
  m = /^pyramid:(\d{1,2}(?:-\d{1,2}){0,5})x(\d{1,2})$/.exec(raw);
  if (m) {
    const rungs = m[1].split("-").map(Number);
    if (rungs.every((r) => r >= 1 && r <= 20) && +m[2] >= 3) return { kind: "PYRAMID", rungs, hold: +m[2] };
  }
  m = /^same:(\d+)x(\d+)$/.exec(raw);
  if (m) return { kind: "SAME", sets: +m[1], reps: +m[2] };
  return null;
}

/** The set structures a hand-built plan can pick (key as stored, "" = any
 *  sets; "wave" starts a 4-week 5/3/1 wave on the day it's chosen). */
export const SCHEME_CHOICES: readonly { key: string; label: string }[] = [
  { key: "", label: "Any sets" },
  { key: "same:3x5", label: "3 × 5" },
  { key: "same:5x5", label: "5 × 5" },
  { key: "range:3x8-12", label: "3 × 8–12" },
  { key: "range:3x10-15", label: "3 × 10–15" },
  { key: "wave", label: "5/3/1 wave" },
];

/** The choice a stored scheme shows as ("wave:2026-11-02" → "wave"). */
export function schemeChoiceKey(raw: string | null | undefined): string {
  const s = parseScheme(raw);
  if (!s) return "";
  return s.kind === "WAVE" ? "wave" : schemeKey(s);
}

/** A scheme sent from a plan editor, ready to store: a known structure or
 *  null; "wave" keeps the wave already running, else starts one today. */
export function cleanPlanScheme(raw: unknown, todayISO: string, current?: string | null): string | null {
  if (typeof raw !== "string" || raw === "") return null;
  const s = parseScheme(raw);
  if (!s) return null;
  if (s.kind === "WAVE") {
    const cur = parseScheme(current);
    if (cur?.kind === "WAVE" && cur.start) return schemeKey(cur);
    return `wave:${s.start ?? todayISO}`;
  }
  // The Odd squad block kinds are set by the program, not picked in a plan.
  if (s.kind === "LADDER" || s.kind === "DENSITY" || s.kind === "CARRY" || s.kind === "CLUBS" || s.kind === "MAX" || s.kind === "PYRAMID") return schemeKey(s);
  // Program kinds too (v0.901): set by the program.
  if (s.kind === "INTERVAL" || s.kind === "AMRAP" || s.kind === "LADDER_UP" || s.kind === "TRAIN" || s.kind === "REPS" || s.kind === "SPEED" || s.kind === "SUPP") return schemeKey(s);
  if (s.sets < 1 || s.sets > 10) return null;
  if (s.kind === "RANGE" && !(s.min >= 1 && s.max >= s.min && s.max <= 50)) return null;
  if (s.kind === "SAME" && !(s.reps >= 1 && s.reps <= 50)) return null;
  if (s.kind === "HOLD" && !(s.min >= 5 && s.max >= s.min && s.max <= 600)) return null;
  return schemeKey(s);
}

/** "Work up to a top set", "3 × 8–12", "3 × 5". */
export function schemeLabel(s: Scheme): string {
  if (s.kind === "WAVE") return s.start ? "5/3/1 · work up to a top set" : "Work up to a top set";
  if (s.kind === "RANGE") return `${s.sets} × ${s.min}–${s.max}`;
  if (s.kind === "HOLD") return s.min === s.max ? `${s.sets} × ${clock(s.min)}` : `${s.sets} × ${clock(s.min)}–${clock(s.max)}`;
  if (s.kind === "LADDER") return s.cap ? `Ladders · ${s.cap} at most` : "Ladders";
  if (s.kind === "DENSITY") return `${s.minutes} min · sets of 5`;
  if (s.kind === "CARRY") return "Shuttle carry";
  if (s.kind === "CLUBS") return "Clubs";
  if (s.kind === "MAX") return "Work up to a heavy single";
  if (s.kind === "PYRAMID") return `${s.rungs.join("-")} · ${s.hold} s holds`;
  if (s.kind === "INTERVAL") return `${s.sets} × ${s.reps} · one every ${s.every} s`;
  if (s.kind === "AMRAP") return `${s.sets} sets, as many as you can`;
  if (s.kind === "LADDER_UP") return "1, 2, 3… until you miss, then one all-out set";
  if (s.kind === "TRAIN") return `${s.sets} training sets`;
  if (s.kind === "REPS") return `${s.reps.length} sets · ${s.reps.join(", ")}`;
  if (s.kind === "SPEED") return `${s.sets} × ${s.reps} fast · ${s.pct}%`;
  if (s.kind === "SUPP") return `${s.sets} × ${s.reps} at ${s.pct}% · variation`;
  return `${s.sets} × ${s.reps}`;
}

/** Seconds as m:ss ("0:45", "1:10"). */
export const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, "0")}`;

/** A slot in a program day, filled with one pool movement when it starts. */
export type ProgramRole = {
  key: string;
  label: string;
  /** Which movements fit, for the picker and the default. */
  muscleGroup: MuscleGroup;
  /** Pool names that fill it by default, best first (case and plural ignored). */
  match: string[];
  scheme: Scheme;
  /** Lower-body lifts go up 10 lb at a time, the rest 5. */
  lower?: boolean;
  /** Goes up 5 lb a session even though it's a lower-body lift (a novice
   *  program's squat, v0.898). */
  smallStep?: boolean;
  /** A main lift: asks for a starting weight and gets a training max. */
  main?: boolean;
  /** Optional: left out when nothing in the pool fits. */
  optional?: boolean;
  /** A companion slot's kind of movement (v0.624): its choices are movements
   *  of these patterns (and, with `groups`, these muscle groups), never the
   *  program's main lifts, plus library movements the household could add. */
  patterns?: Pattern[];
  groups?: MuscleGroup[];
  /** Odd squad (v0.732): the only movements offered, in order, each with its
   *  own sets when they differ from the slot's (a finisher: a carry, a hold
   *  or clubs). Pool or library, by name; library ones need the equipment. */
  offer?: Offer[];
  /** The block it belongs to ("A" main lift, "B" density pair, "C" finisher). */
  block?: "A" | "B" | "C";
};

export type Offer = { name: string; scheme?: Scheme };

/** BBB's 5 × 10 with another lift (0.915.0): its sets, for a program whose
 *  5 × 10 can move (BBB only; FSL's 5 × 5 follows the day's first set). */
export function supplementalScheme(program: Pick<Program, "supplemental">): Scheme | null {
  return program.supplemental === "BBB" ? { kind: "SUPP", sets: 5, reps: 10, pct: 50 } : null;
}
/** A 5 × 10 lift's first training max: 85% of its main lift's, about what a
 *  front squat is to a back squat. Changed on the Maxes step. */
export const SUPP_OF_MAIN = 0.85;
/** The program slot a 5 × 10 lift fills: "<main role>:supp". */
export const suppRole = (mainRole: string) => `${mainRole}:supp`;

export type ProgramDay = {
  name: string;
  roles: ProgramRole[];
  /** A rowing piece planned that day as Cardio (metres). */
  row?: boolean;
};

export type Program = {
  key: string;
  name: string;
  blurb: string;
  /** Weeks in a block; the targets cycle through them. */
  weeks: number;
  lightWeeks: number[];
  testWeeks: number[];
  /** Weekdays (0 = Sunday) the days land on by default, one per day. */
  defaultDays: number[];
  days: ProgramDay[];
  /** Waves only: per program week, the sets of a "work up to a top set". */
  wave?: WaveSet[][];
  /** 5/3/1 warm-up sets before the main sets (v0.621): 40/50/60% × 5/5/3 of
   *  the training max. Not in a light week. */
  warmupSets?: boolean;
  /** 5/3/1 supplemental work after the main sets of the same lift (v0.620):
   *  FSL 5 × 5 at the first set's %, BBB 5 × 10 at 50%. Not in a light week. */
  supplemental?: "FSL" | "BBB";
  /** Only main lifts test in a test week; the rest go light (Odd squad). */
  testMainOnly?: boolean;
  /** 5/3/1's 7th-week protocol (v0.783): every other cycle ends with one
   *  more week, a deload or a training-max test, picked when it starts. */
  seventh?: { deload: WaveSet[]; test: WaveSet[] };
  /** On a cycle that has its 7th week (set by withSeventh): which one, or
   *  "ask" until it's picked. The 7th week is then week `weeks`. */
  seventhKind?: SeventhKind;
  /** Set up with the block builder (Odd squad, v0.732): a muscle group per
   *  weekday, then each day's blocks. Picked again after it ends, it starts
   *  the builder over (no saved version). */
  builder?: boolean;
  /** The Max test week (v0.869): one week, each main lift tested to a 1-rep
   *  max; companion lifts as usual. Ends by asking whether to use the results. */
  maxTest?: boolean;
  /** Novice programs (v0.898): days are Workout A, B, A, alternating each
   *  session, so the next week is B, A, B (week-parity.ts). */
  alternate?: boolean;
  /** Novice programs (v0.898): a main lift that missed reps this many
   *  sessions in a row at one weight drops 10% (StrongLifts). */
  deloadAfter?: number;
  /** Weekdays it suggests for conditioning (Tactical Barbell, v0.899), when
   *  the plan has none. */
  conditioningDays?: number[];
  /** USMC HITT (v0.902): each day is that week's session card (hitt.ts),
   *  one plan entry a day, no lifts picked. */
  hitt?: boolean;
  /** The last set of each main lift is as many reps as you can (a "+" set;
   *  Metallicadpa's push/pull/legs, v0.901). */
  plusLast?: boolean;
  /** Weekdays it suggests for easy cardio (v0.900), when the plan has none.
   *  Those days rotate the steady session (steadySession). */
  cardioDays?: number[];
  /** Easy cardio by the program's week (Tactical Barbell's steady work,
   *  v0.900): see steadySession. */
  steady?: boolean;
  /** Every lift moves up by itself (double progression, v0.903): once every
   *  set reaches the top of its reps, the next session goes up a step. The
   *  Arnold split and PHAT; elsewhere only main lifts do. */
  allProgress?: boolean;
};

const SQUAT = ["back squat", "squat", "front squat", "goblet squat"];
// "wide-grip bench press" (0.925.0): a BBB 5 × 10 variation, like the front squat.
const BENCH = ["bench press", "bench", "dumbbell bench press", "incline bench press", "wide-grip bench press"];
const DEAD = ["deadlift", "trap bar deadlift", "sumo deadlift"];
const PRESS = ["overhead press", "shoulder press", "military press", "press", "dumbbell shoulder press"];
const ROW = ["bent over row", "barbell row", "dumbbell row", "row", "seated row"];
const PULL = ["pull-up", "pull up", "chin-up", "chin up", "lat pulldown"];
const WPU = ["weighted pull-up", "pull-up", "pull up", "chin-up", "chin up"];
const CHIN = ["chin-up", "chin up", "pull-up", "pull up", "lat pulldown"];
const LUNGE = ["lunge", "dumbbell lunge", "walking lunge", "split squat", "bulgarian split squat", "step-up"];
const CURL = ["ez bar curl", "curl", "dumbbell curl", "barbell curl"];
const TRI = ["ez bar skull crusher", "skull crusher", "tricep extension", "dip"];
const CORE = ["plank", "sit-up", "sit up", "hanging knee raise"];
const DIP = ["dip", "bench dip", "push-up", "push up"];
const PUSH = ["push-up", "push up", "dip", "dumbbell bench press"];
const GOOD_MORNING = ["good morning", "back extension", "romanian deadlift"];
const LEG_RAISE = ["hanging leg raise", "hanging knee raise", "ab wheel", "ab rollout", "sit-up", "plank"];
const DB_BENCH = ["dumbbell bench press", "incline dumbbell press", "dumbbell incline bench press", "push-up"];
const DB_ROW = ["dumbbell row", "one arm dumbbell row", "bent over row", "barbell row"];
const LEG_PRESS = ["leg press", "bulgarian split squat", "split squat", "lunge", "dumbbell lunge"];
const LEG_CURL = ["leg curl", "hamstring curl", "glute ham raise", "nordic curl", "romanian deadlift"];
const SINGLE_LEG_CORE = [...LUNGE, ...LEG_RAISE];

const r = (sets: number, min: number, max: number): Scheme => ({ kind: "RANGE", sets, min, max });
const same = (sets: number, reps: number): Scheme => ({ kind: "SAME", sets, reps });
const WAVE: Scheme = { kind: "WAVE" };

/** Wendler's 5/3/1 weeks, as a share of the training max; the last set of
 *  weeks 1–3 is a "+" set. Week 4 is the deload. */
export const WAVE_531: WaveSet[][] = [
  [{ reps: 5, pct: 0.65 }, { reps: 5, pct: 0.75 }, { reps: 5, pct: 0.85, top: true, plus: true }],
  [{ reps: 3, pct: 0.7 }, { reps: 3, pct: 0.8 }, { reps: 3, pct: 0.9, top: true, plus: true }],
  [{ reps: 5, pct: 0.75 }, { reps: 3, pct: 0.85 }, { reps: 1, pct: 0.95, top: true, plus: true }],
  [{ reps: 5, pct: 0.4 }, { reps: 5, pct: 0.5 }, { reps: 5, pct: 0.6 }],
];

/** The 7th week's training-max test (5/3/1 Forever): up to 100% of the max
 *  for 3–5 reps. Fewer than 3 means the max is too heavy. */
export const TM_TEST: WaveSet[] = [
  { reps: 5, pct: 0.7 },
  { reps: 5, pct: 0.8 },
  { reps: 5, pct: 0.9 },
  { reps: 3, pct: 1, top: true, plus: true },
];

export type SeventhKind = "ask" | "deload" | "test";
export const seventhKindOf = (v: unknown): SeventhKind | null => (v === "ask" || v === "deload" || v === "test" ? v : null);

/**
 * A program as one cycle runs it (v0.783): with its 7th week, a cycle is a
 * week longer and that week is the deload (also until it's picked) or the
 * test. Every pure function (weeks, labels, targets, the cycle check) works
 * on this as on any program.
 */
export function withSeventh(program: Program, kind: SeventhKind | null): Program {
  if (!program.seventh || !kind || !program.wave) return program;
  const w = program.weeks + 1;
  return {
    ...program,
    weeks: w,
    wave: [...program.wave, kind === "test" ? program.seventh.test : program.seventh.deload],
    lightWeeks: kind === "test" ? [] : [w],
    testWeeks: kind === "test" ? [w] : [],
    seventhKind: kind,
  };
}

/** Tactical Barbell's Operator (K. Black): two 3-week waves of the training
 *  max, 70-80-90 then 75-85-95, fives then threes then singles. */
const OPERATOR_WAVE: WaveSet[][] = [
  [0.7, 5],
  [0.8, 5],
  [0.9, 3],
  [0.75, 5],
  [0.85, 3],
  [0.95, 1],
].map(([pct, reps]) => Array.from({ length: 3 }, (_, i) => ({ reps, pct, ...(i === 2 ? { top: true } : {}) })));

/**
 * The steady session (v0.900): Tactical Barbell pairs Operator with easy,
 * steady cardio (30–60 minutes, talking pace). 30 minutes in a block's first
 * two weeks, 35 in the next two, 40 in the last two; rowing and running take
 * turns week by week when there's a rower, else it's a run.
 */
export function steadySession(week: number, parity: 0 | 1, rower: boolean): string {
  const minutes = week <= 2 ? 30 : week <= 4 ? 35 : 40;
  const how = rower && parity === 0 ? "row" : "run";
  return `Easy ${minutes} min ${how}`;
}

/** Wave loading: two waves of 3, 2, 1 in one session, the second a little
 *  heavier; each week a little heavier again; week 4 light. */
const waveWeek = (base: number): WaveSet[] => [
  { reps: 3, pct: base },
  { reps: 2, pct: base + 0.05 },
  { reps: 1, pct: base + 0.1 },
  { reps: 3, pct: base + 0.025 },
  { reps: 2, pct: base + 0.075 },
  { reps: 1, pct: base + 0.125, top: true },
];
const WAVE_LOADING: WaveSet[][] = [
  waveWeek(0.75),
  waveWeek(0.775),
  waveWeek(0.8),
  [{ reps: 5, pct: 0.4 }, { reps: 5, pct: 0.5 }, { reps: 5, pct: 0.6 }],
];

const main = (key: string, label: string, muscleGroup: MuscleGroup, match: string[], lower = false): ProgramRole => ({
  key,
  label,
  muscleGroup,
  match,
  scheme: WAVE,
  main: true,
  ...(lower ? { lower: true } : {}),
});
/** A Max test week's lift (v0.869): optional, so a lift can sit the week out. */
const maxRole = (key: string, label: string, muscleGroup: MuscleGroup, match: string[], lower = false): ProgramRole => ({
  ...main(key, label, muscleGroup, match, lower),
  scheme: { kind: "MAX" },
  optional: true,
});
const extra = (
  key: string,
  label: string,
  muscleGroup: MuscleGroup,
  match: string[],
  scheme: Scheme,
  lower = false,
  patterns?: Pattern[],
  groups?: MuscleGroup[],
): ProgramRole => ({
  key,
  label,
  muscleGroup,
  match,
  scheme,
  optional: true,
  ...(lower ? { lower: true } : {}),
  ...(patterns ? { patterns } : {}),
  ...(groups ? { groups } : {}),
});
/** A novice program's lift (v0.898): a main lift on one weight for every set
 *  that goes up each session; the squat by 5 lb (`smallStep`), the
 *  deadlift by 10. Deadlift counts as lower body. */
const novice = (key: string, label: string, muscleGroup: MuscleGroup, match: string[], scheme: Scheme, smallStep = false): ProgramRole => ({
  key,
  label,
  muscleGroup,
  match,
  scheme,
  main: true,
  ...(muscleGroup === "LEGS" || muscleGroup === "DEADLIFT" ? { lower: true } : {}),
  ...(smallStep ? { smallStep: true } : {}),
});
const HINGE_GROUPS: MuscleGroup[] = ["LEGS", "DEADLIFT", "BACK"];
const HAM_GROUPS: MuscleGroup[] = ["LEGS", "DEADLIFT"];
/** Push/pull/legs accessories (v0.901), Metallicadpa's list with home-gym
 *  stand-ins first where a cable is called for. */
const PULL_ACCESSORIES: ProgramRole[] = [
  extra("pulldown", "Pull-ups", "BACK", ["pull-up", "lat pulldown", "chin-up"], r(3, 8, 12), false, ["PULL"]),
  extra("seatedrow", "Row", "BACK", ["seated row", "dumbbell row", "one arm dumbbell row", "trx row"], r(3, 8, 12), false, ["PULL"]),
  extra("facepull", "Face pull", "SHOULDERS", ["face pull", "rear delt fly", "band pull-apart"], r(5, 15, 20), false, ["PULL"]),
  extra("hammer", "Hammer curl", "ARMS", ["hammer curl"], r(4, 8, 12), false, ["PULL"]),
  extra("curl", "Curl", "ARMS", ["dumbbell curl", "curl", "kettlebell curl"], r(4, 8, 12), false, ["PULL"]),
];
const PUSH_ACCESSORIES: ProgramRole[] = [
  extra("incline", "Incline press", "CHEST", ["incline dumbbell press", "incline bench press"], r(3, 8, 12), false, ["PUSH"]),
  extra("pushdown", "Triceps", "ARMS", ["tricep pushdown", "ez bar skull crusher", "skull crusher", "trx triceps extension"], r(3, 8, 12), false, ["PUSH"]),
  extra("overhead", "Overhead triceps", "ARMS", ["overhead triceps extension", "kettlebell overhead extension"], r(3, 8, 12), false, ["PUSH"]),
  extra("lateral", "Lateral raise", "SHOULDERS", ["lateral raise"], r(6, 15, 20), false, ["PUSH"]),
];
const LEGS_DAY: ProgramRole[] = [
  novice("squat", "Squat", "LEGS", SQUAT, same(3, 5), true),
  extra("rdl", "Romanian deadlift", "DEADLIFT", ["romanian deadlift", "dumbbell romanian deadlift"], r(3, 8, 12), true, ["HINGE"], HINGE_GROUPS),
  extra("legpress", "Legs", "LEGS", LEG_PRESS, r(3, 8, 12), true, ["SQUAT"]),
  extra("legcurl", "Hamstrings", "LEGS", LEG_CURL.filter((n) => n !== "romanian deadlift"), r(3, 8, 12), true, ["HINGE"], HAM_GROUPS),
  extra("calf", "Calf raise", "LEGS", ["calf raise", "dumbbell calf raise"], r(5, 8, 12), true, ["SQUAT"]),
];
/** Simple & Sinister's session (v0.901): swings on the half minute, get-ups on the minute. */
const SS_DAY: ProgramRole[] = [
  { key: "swing", label: "One-arm swing", muscleGroup: "FULL_BODY", match: ["one-arm kettlebell swing", "kettlebell swing"], scheme: { kind: "INTERVAL", sets: 10, reps: 10, every: 30 }, lower: true },
  { key: "getup", label: "Get-up", muscleGroup: "FULL_BODY", match: ["turkish get-up"], scheme: { kind: "INTERVAL", sets: 10, reps: 1, every: 60 } },
];
/** Armstrong's morning push-ups (v0.901): three max sets every day. */
const ARMSTRONG_PUSH: ProgramRole = extra("pushup", "Push-ups", "CHEST", ["push-up", "push up"], { kind: "AMRAP", sets: 3 }, false, ["PUSH"]);

const BASE_PROGRAMS: readonly Program[] = [
  {
    key: "wendler-531",
    warmupSets: true,
    name: "5/3/1",
    blurb:
      "Jim Wendler's 5/3/1: four days, one main lift a day, 3-week cycles with a + set to finish each week. " +
      "Every other cycle ends with a 7th week: a deload or a training-max test, picked that week. " +
      "Two assistance lifts a day, 5 sets each (the Triumvirate).",
    weeks: 3,
    lightWeeks: [],
    testWeeks: [],
    defaultDays: [1, 2, 4, 5],
    wave: WAVE_531.slice(0, 3),
    seventh: { deload: WAVE_531[3], test: TM_TEST },
    days: [
      {
        name: "Press day",
        roles: [
          main("press", "Press", "SHOULDERS", PRESS),
          extra("dip", "Push", "CHEST", DIP, same(5, 15), false, ["PUSH"]),
          extra("chin", "Pull", "BACK", CHIN, same(5, 10), false, ["PULL"]),
        ],
      },
      {
        name: "Deadlift day",
        roles: [
          main("deadlift", "Deadlift", "DEADLIFT", DEAD, true),
          extra("goodmorning", "Hinge", "DEADLIFT", GOOD_MORNING, same(5, 12), true, ["HINGE"], HINGE_GROUPS),
          extra("legraise", "Core", "CORE", LEG_RAISE, same(5, 15), false, ["CORE"]),
        ],
      },
      {
        name: "Bench day",
        roles: [
          main("bench", "Bench", "CHEST", BENCH),
          extra("dbbench", "Push", "CHEST", DB_BENCH, same(5, 15), false, ["PUSH"]),
          extra("dbrow", "Pull", "BACK", DB_ROW, same(5, 10), false, ["PULL"]),
        ],
      },
      {
        name: "Squat day",
        roles: [
          main("squat", "Squat", "LEGS", SQUAT, true),
          extra("legpress", "Legs", "LEGS", LEG_PRESS, same(5, 15), true, ["SQUAT"]),
          extra("legcurl", "Hamstrings", "LEGS", LEG_CURL, same(5, 10), true, ["HINGE"], HAM_GROUPS),
        ],
      },
    ],
  },
  {
    key: "wendler-bbb",
    warmupSets: true,
    name: "Boring But Big",
    blurb:
      "5/3/1 with 5 sets of 10 of the same lift at 50% after the main sets, then one assistance lift. " +
      "Four days, 3-week cycles with a + set to finish each week. " +
      "Every other cycle ends with a 7th week: a deload or a training-max test, picked that week.",
    weeks: 3,
    lightWeeks: [],
    testWeeks: [],
    defaultDays: [1, 2, 4, 5],
    wave: WAVE_531.slice(0, 3),
    seventh: { deload: WAVE_531[3], test: TM_TEST },
    supplemental: "BBB",
    days: [
      { name: "Press day", roles: [main("press", "Press", "SHOULDERS", PRESS), extra("chin", "Pull", "BACK", CHIN, same(5, 10), false, ["PULL"])] },
      {
        name: "Deadlift day",
        roles: [main("deadlift", "Deadlift", "DEADLIFT", DEAD, true), extra("legraise", "Core", "CORE", LEG_RAISE, same(5, 15), false, ["CORE"])],
      },
      { name: "Bench day", roles: [main("bench", "Bench", "CHEST", BENCH), extra("dbrow", "Pull", "BACK", DB_ROW, same(5, 10), false, ["PULL"])] },
      {
        name: "Squat day",
        roles: [main("squat", "Squat", "LEGS", SQUAT, true), extra("legcurl", "Hamstrings", "LEGS", LEG_CURL, same(5, 10), true, ["HINGE"], HAM_GROUPS)],
      },
    ],
  },
  {
    key: "wendler-beginners",
    warmupSets: true,
    name: "5/3/1 for Beginners",
    blurb:
      "Three days, two main lifts a day, each with a + set and then 5 × 5 at the first set's weight (First Set Last). " +
      "3-week cycles with no deload. 50–100 reps each of push, pull and single-leg or core.",
    weeks: 3,
    lightWeeks: [],
    testWeeks: [],
    defaultDays: [1, 3, 5],
    wave: WAVE_531.slice(0, 3),
    supplemental: "FSL",
    days: [
      {
        name: "Day 1",
        roles: [
          main("squat", "Squat", "LEGS", SQUAT, true),
          main("bench", "Bench", "CHEST", BENCH),
          extra("push", "Push", "CHEST", PUSH, r(5, 10, 20), false, ["PUSH"]),
          extra("pull", "Pull", "BACK", PULL, r(5, 10, 20), false, ["PULL"]),
          extra("legcore", "Single leg or core", "CORE", SINGLE_LEG_CORE, r(5, 10, 20), false, ["SQUAT", "CORE"]),
        ],
      },
      {
        name: "Day 2",
        roles: [
          main("deadlift", "Deadlift", "DEADLIFT", DEAD, true),
          main("press", "Press", "SHOULDERS", PRESS),
          extra("push", "Push", "CHEST", PUSH, r(5, 10, 20), false, ["PUSH"]),
          extra("pull", "Pull", "BACK", ROW, r(5, 10, 20), false, ["PULL"]),
          extra("legcore", "Single leg or core", "LEGS", SINGLE_LEG_CORE, r(5, 10, 20), true, ["SQUAT", "CORE"]),
        ],
      },
      {
        name: "Day 3",
        roles: [
          main("bench", "Bench", "CHEST", BENCH),
          main("squat", "Squat", "LEGS", SQUAT, true),
          extra("push", "Push", "CHEST", PUSH, r(5, 10, 20), false, ["PUSH"]),
          extra("pull", "Pull", "BACK", PULL, r(5, 10, 20), false, ["PULL"]),
          extra("legcore", "Single leg or core", "CORE", SINGLE_LEG_CORE, r(5, 10, 20), false, ["SQUAT", "CORE"]),
        ],
      },
    ],
  },
  {
    key: "wave-loading",
    warmupSets: true,
    name: "Wave loading",
    blurb:
      "Four main lifts, one a day, as two waves of 3, 2 and 1 reps, the second wave a little heavier. " +
      "Each week heavier again, week 4 light. Rows, curls and core as sets of 8–12.",
    weeks: 4,
    lightWeeks: [4],
    testWeeks: [],
    defaultDays: [1, 2, 4, 5],
    wave: WAVE_LOADING,
    days: [
      {
        name: "Squat day",
        roles: [
          main("squat", "Squat", "LEGS", SQUAT, true),
          extra("lunge", "Single leg", "LEGS", LUNGE, r(3, 8, 12), true, ["SQUAT"]),
          extra("core", "Core", "CORE", CORE, r(3, 8, 12), false, ["CORE"]),
        ],
      },
      {
        name: "Bench day",
        roles: [
          main("bench", "Bench", "CHEST", BENCH),
          extra("row", "Row", "BACK", ROW, r(3, 8, 12), false, ["PULL"]),
          extra("tri", "Triceps", "ARMS", TRI, r(3, 8, 12)),
        ],
      },
      {
        name: "Deadlift day",
        roles: [
          main("deadlift", "Deadlift", "DEADLIFT", DEAD, true),
          extra("pull", "Pull", "BACK", PULL, r(3, 6, 10), false, ["PULL"]),
          extra("core", "Core", "CORE", CORE, r(3, 8, 12), false, ["CORE"]),
        ],
      },
      {
        name: "Press day",
        roles: [
          main("press", "Press", "SHOULDERS", PRESS),
          extra("row", "Row", "BACK", ROW, r(3, 8, 12), false, ["PULL"]),
          extra("curl", "Curl", "ARMS", CURL, r(3, 8, 12)),
        ],
      },
    ],
  },
  {
    key: "sets-of-ten",
    name: "Sets of 10",
    blurb:
      "Three full-body days at 8–12 reps. The weight goes up once every set reaches 12. " +
      "Every 6th week is a test week: work up to a heavy 3. Good for younger lifters.",
    weeks: 6,
    lightWeeks: [],
    testWeeks: [6],
    defaultDays: [1, 3, 5],
    days: [
      {
        name: "Day A",
        roles: [
          { key: "squat", label: "Squat", muscleGroup: "LEGS", match: SQUAT, scheme: r(3, 8, 12), lower: true },
          { key: "bench", label: "Push", muscleGroup: "CHEST", match: BENCH, scheme: r(3, 8, 12) },
          { key: "row", label: "Row", muscleGroup: "BACK", match: ROW, scheme: r(3, 8, 12) },
        ],
      },
      {
        name: "Day B",
        roles: [
          { key: "deadlift", label: "Hinge", muscleGroup: "DEADLIFT", match: DEAD, scheme: r(3, 8, 12), lower: true },
          { key: "press", label: "Press", muscleGroup: "SHOULDERS", match: PRESS, scheme: r(3, 8, 12) },
          { key: "pull", label: "Pull", muscleGroup: "BACK", match: PULL, scheme: r(3, 6, 10), optional: true },
        ],
      },
      {
        name: "Day C",
        roles: [
          { key: "lunge", label: "Single leg", muscleGroup: "LEGS", match: LUNGE, scheme: r(3, 8, 12), lower: true },
          { key: "bench", label: "Push", muscleGroup: "CHEST", match: BENCH, scheme: r(3, 8, 12) },
          { key: "curl", label: "Arms", muscleGroup: "ARMS", match: CURL, scheme: r(3, 8, 12), optional: true },
          { key: "core", label: "Core", muscleGroup: "CORE", match: CORE, scheme: r(3, 8, 12), optional: true },
        ],
      },
    ],
  },
  {
    key: "ppl-6",
    name: "Push/pull/legs",
    blurb:
      "Metallicadpa's six-day push/pull/legs: pull, push, legs, then again, Sunday off. Deadlift and barbell row take turns on the pull days, " +
      "bench and overhead press on the push days; the last set of each is as many reps as you can. " +
      "Add 5 lb each session you get every rep (10 lb on the deadlift); the rest go up a rep at a time to the top of the range.",
    weeks: 4,
    lightWeeks: [],
    testWeeks: [],
    defaultDays: [1, 2, 3, 4, 5, 6],
    deloadAfter: 3,
    plusLast: true,
    days: [
      { name: "Pull · deadlift", roles: [novice("deadlift", "Deadlift", "DEADLIFT", DEAD, same(1, 5)), ...PULL_ACCESSORIES] },
      {
        name: "Push · bench",
        roles: [
          novice("bench", "Bench", "CHEST", BENCH, same(5, 5)),
          extra("press2", "Overhead press", "SHOULDERS", PRESS, r(3, 8, 12), false, ["PUSH"]),
          ...PUSH_ACCESSORIES,
        ],
      },
      { name: "Legs", roles: LEGS_DAY },
      { name: "Pull · row", roles: [novice("row", "Barbell row", "BACK", ROW, same(5, 5)), ...PULL_ACCESSORIES] },
      {
        name: "Push · press",
        roles: [
          novice("press", "Overhead press", "SHOULDERS", PRESS, same(5, 5)),
          extra("bench2", "Bench", "CHEST", BENCH, r(3, 8, 12), false, ["PUSH"]),
          ...PUSH_ACCESSORIES,
        ],
      },
      { name: "Legs", roles: LEGS_DAY },
    ],
  },
  {
    key: "simple-sinister",
    name: "Simple & Sinister",
    blurb:
      "Pavel Tsatsouline's kettlebell practice, five days a week: 100 one-arm swings, 10 every 30 seconds switching hands, " +
      "a minute's rest, then 10 get-ups, one a minute switching hands. Move up a bell when a session feels easy.",
    weeks: 4,
    lightWeeks: [],
    testWeeks: [],
    defaultDays: [1, 2, 3, 4, 5],
    days: [1, 2, 3, 4, 5].map((n) => ({ name: `Session ${n}`, roles: SS_DAY })),
  },
  {
    key: "armstrong-pullups",
    name: "Armstrong pull-ups",
    blurb:
      "Major Charles Armstrong's pull-up program, Monday to Friday: max sets, a pyramid, nine training sets with three grips, " +
      "as many training sets as you can, then the week's hardest day again (swap Friday if another was harder). " +
      "Three max sets of push-ups every day. The training number is about a third of your best set.",
    weeks: 4,
    lightWeeks: [],
    testWeeks: [],
    defaultDays: [1, 2, 3, 4, 5],
    days: [
      { name: "Max sets", roles: [extra("pullup", "Pull-up", "BACK", ["pull-up"], { kind: "AMRAP", sets: 5 }), ARMSTRONG_PUSH] },
      { name: "Pyramid", roles: [extra("pullup", "Pull-up", "BACK", ["pull-up"], { kind: "LADDER_UP" }), ARMSTRONG_PUSH] },
      {
        name: "Three grips",
        roles: [
          extra("pullup", "Pull-up", "BACK", ["pull-up"], { kind: "TRAIN", sets: 3 }),
          extra("chinup", "Close chin-up", "BACK", ["chin-up"], { kind: "TRAIN", sets: 3 }),
          extra("wide", "Wide pull-up", "BACK", ["wide-grip pull-up"], { kind: "TRAIN", sets: 3 }),
          ARMSTRONG_PUSH,
        ],
      },
      { name: "Training sets", roles: [extra("pullup", "Pull-up", "BACK", ["pull-up"], { kind: "TRAIN", sets: 9 }), ARMSTRONG_PUSH] },
      { name: "Hardest day", roles: [extra("pullup", "Pull-up", "BACK", ["pull-up"], { kind: "AMRAP", sets: 5 }), ARMSTRONG_PUSH] },
    ],
  },
  {
    key: "usmc-hitt",
    name: "USMC HITT",
    blurb:
      "The Marine Corps' High Intensity Tactical Training, 25 weeks from its CFT prep guide: Warrior Monday, Athlete Tuesday, " +
      "Reload Wednesday, Combat Thursday, Company Friday, Reload Saturday. Each day is that week's session card: movement prep, " +
      "drills, strength and power, then flexibility or mobility. Gear you don't have gets a stand-in.",
    weeks: 25,
    lightWeeks: [],
    testWeeks: [],
    defaultDays: [1, 2, 3, 4, 5, 6],
    hitt: true,
    days: ["Warrior", "Athlete", "Reload", "Combat", "Company", "Reload"].map((name) => ({ name, roles: [] })),
  },
  {
    key: "tb-operator",
    name: "Tactical Barbell Operator",
    blurb:
      "K. Black's Operator: squat, bench and weighted pull-up three days a week, deadlift in place of the pull-up on day 3. " +
      "6-week blocks of 3 sets, 70% to 95% of the training max, then +5 lb upper and +10 lb lower. " +
      "Between the lifting days: hard conditioning that rotates through your workouts, and an easy steady session.",
    weeks: 6,
    lightWeeks: [],
    testWeeks: [],
    defaultDays: [1, 3, 5],
    conditioningDays: [2],
    cardioDays: [4],
    steady: true,
    wave: OPERATOR_WAVE,
    days: [
      {
        name: "Day 1",
        roles: [main("squat", "Squat", "LEGS", SQUAT, true), main("bench", "Bench", "CHEST", BENCH), main("pull", "Weighted pull-up", "BACK", WPU)],
      },
      {
        name: "Day 2",
        roles: [main("squat", "Squat", "LEGS", SQUAT, true), main("bench", "Bench", "CHEST", BENCH), main("pull", "Weighted pull-up", "BACK", WPU)],
      },
      {
        name: "Day 3",
        roles: [main("squat", "Squat", "LEGS", SQUAT, true), main("bench", "Bench", "CHEST", BENCH), main("deadlift", "Deadlift", "DEADLIFT", DEAD, true)],
      },
    ],
  },
  {
    key: "stronglifts-5x5",
    name: "StrongLifts 5×5",
    blurb:
      "Two full-body workouts, A and B, alternating three days a week: squat every session, 5 × 5 (deadlift 1 × 5). " +
      "Add 5 lb each session you get every rep (10 lb on the deadlift); miss reps 3 sessions in a row and that lift drops 10%.",
    weeks: 4,
    lightWeeks: [],
    testWeeks: [],
    defaultDays: [1, 3, 5],
    alternate: true,
    deloadAfter: 3,
    days: [
      {
        name: "Workout A",
        roles: [novice("squat", "Squat", "LEGS", SQUAT, same(5, 5), true), novice("bench", "Bench", "CHEST", BENCH, same(5, 5)), novice("row", "Row", "BACK", ROW, same(5, 5))],
      },
      {
        name: "Workout B",
        roles: [
          novice("squat", "Squat", "LEGS", SQUAT, same(5, 5), true),
          novice("press", "Press", "SHOULDERS", PRESS, same(5, 5)),
          novice("deadlift", "Deadlift", "DEADLIFT", DEAD, same(1, 5)),
        ],
      },
      {
        name: "Workout A",
        roles: [novice("squat", "Squat", "LEGS", SQUAT, same(5, 5), true), novice("bench", "Bench", "CHEST", BENCH, same(5, 5)), novice("row", "Row", "BACK", ROW, same(5, 5))],
      },
    ],
  },
  {
    key: "starting-strength",
    name: "Starting Strength",
    blurb:
      "Mark Rippetoe's novice program: two workouts, A and B, alternating three days a week. Squat every session, 3 × 5; " +
      "press and bench alternate; deadlift 1 × 5. Add 5 lb each session you get every rep (10 lb on the deadlift).",
    weeks: 4,
    lightWeeks: [],
    testWeeks: [],
    defaultDays: [1, 3, 5],
    alternate: true,
    deloadAfter: 3,
    days: [
      {
        name: "Workout A",
        roles: [
          novice("squat", "Squat", "LEGS", SQUAT, same(3, 5), true),
          novice("press", "Press", "SHOULDERS", PRESS, same(3, 5)),
          novice("deadlift", "Deadlift", "DEADLIFT", DEAD, same(1, 5)),
        ],
      },
      {
        name: "Workout B",
        roles: [
          novice("squat", "Squat", "LEGS", SQUAT, same(3, 5), true),
          novice("bench", "Bench", "CHEST", BENCH, same(3, 5)),
          novice("deadlift", "Deadlift", "DEADLIFT", DEAD, same(1, 5)),
        ],
      },
      {
        name: "Workout A",
        roles: [
          novice("squat", "Squat", "LEGS", SQUAT, same(3, 5), true),
          novice("press", "Press", "SHOULDERS", PRESS, same(3, 5)),
          novice("deadlift", "Deadlift", "DEADLIFT", DEAD, same(1, 5)),
        ],
      },
    ],
  },
  {
    key: "full-body-3",
    name: "In-season full body",
    blurb:
      "Three short full-body days with rowing twice, for a sports season. " +
      "3 × 5 on the main lifts, adding weight when every rep is done. Week 4 is light.",
    weeks: 4,
    lightWeeks: [4],
    testWeeks: [],
    defaultDays: [1, 3, 5],
    days: [
      {
        name: "Day A",
        roles: [
          { key: "squat", label: "Squat", muscleGroup: "LEGS", match: SQUAT, scheme: same(3, 5), lower: true },
          { key: "bench", label: "Push", muscleGroup: "CHEST", match: BENCH, scheme: same(3, 5) },
          { key: "row", label: "Row", muscleGroup: "BACK", match: ROW, scheme: r(3, 8, 12), optional: true },
        ],
        row: true,
      },
      {
        name: "Day B",
        roles: [
          { key: "deadlift", label: "Hinge", muscleGroup: "DEADLIFT", match: DEAD, scheme: same(3, 5), lower: true },
          { key: "press", label: "Press", muscleGroup: "SHOULDERS", match: PRESS, scheme: same(3, 5) },
          { key: "core", label: "Core", muscleGroup: "CORE", match: CORE, scheme: r(3, 8, 12), optional: true },
        ],
      },
      {
        name: "Day C",
        roles: [
          { key: "lunge", label: "Single leg", muscleGroup: "LEGS", match: LUNGE, scheme: r(3, 8, 12), lower: true, optional: true },
          { key: "pull", label: "Pull", muscleGroup: "BACK", match: PULL, scheme: r(3, 6, 10), optional: true },
          { key: "bench", label: "Push", muscleGroup: "CHEST", match: BENCH, scheme: r(3, 8, 12) },
        ],
        row: true,
      },
    ],
  },
  {
    key: "get-moving",
    name: "Just get moving",
    blurb: "Three short days, two sets of 10–15 on a few movements, and an easy row on day B. Easy to start and easy to keep.",
    weeks: 4,
    lightWeeks: [],
    testWeeks: [],
    defaultDays: [1, 3, 5],
    days: [
      {
        name: "Day A",
        roles: [
          { key: "squat", label: "Legs", muscleGroup: "LEGS", match: [...SQUAT, ...LUNGE], scheme: r(2, 10, 15), lower: true },
          { key: "bench", label: "Push", muscleGroup: "CHEST", match: BENCH, scheme: r(2, 10, 15) },
          { key: "core", label: "Core", muscleGroup: "CORE", match: CORE, scheme: r(2, 10, 15), optional: true },
        ],
      },
      {
        name: "Day B",
        roles: [
          { key: "row", label: "Pull", muscleGroup: "BACK", match: [...ROW, ...PULL], scheme: r(2, 10, 15) },
          { key: "press", label: "Press", muscleGroup: "SHOULDERS", match: PRESS, scheme: r(2, 10, 15) },
        ],
        row: true,
      },
      {
        name: "Day C",
        roles: [
          { key: "lunge", label: "Legs", muscleGroup: "LEGS", match: [...LUNGE, ...SQUAT], scheme: r(2, 10, 15), lower: true },
          { key: "curl", label: "Arms", muscleGroup: "ARMS", match: CURL, scheme: r(2, 10, 15), optional: true },
          { key: "core", label: "Core", muscleGroup: "CORE", match: CORE, scheme: r(2, 10, 15), optional: true },
        ],
      },
    ],
  },
  {
    key: "maintain",
    name: "Maintain",
    blurb: "Two days a week to hold on to what you've built: busy weeks, or working around something that hurts.",
    weeks: 4,
    lightWeeks: [],
    testWeeks: [],
    defaultDays: [2, 5],
    days: [
      {
        name: "Day A",
        roles: [
          { key: "squat", label: "Legs", muscleGroup: "LEGS", match: [...SQUAT, ...LUNGE], scheme: r(2, 8, 12), lower: true },
          { key: "bench", label: "Push", muscleGroup: "CHEST", match: BENCH, scheme: r(2, 8, 12) },
          { key: "row", label: "Pull", muscleGroup: "BACK", match: [...ROW, ...PULL], scheme: r(2, 8, 12) },
        ],
      },
      {
        name: "Day B",
        roles: [
          { key: "deadlift", label: "Hinge", muscleGroup: "DEADLIFT", match: DEAD, scheme: r(2, 8, 12), lower: true },
          { key: "press", label: "Press", muscleGroup: "SHOULDERS", match: PRESS, scheme: r(2, 8, 12) },
          { key: "core", label: "Core", muscleGroup: "CORE", match: CORE, scheme: r(2, 8, 12), optional: true },
        ],
      },
    ],
  },
  {
    key: "max-test",
    maxTest: true,
    name: "Max test week",
    blurb:
      "One week to find your 1-rep max on squat, bench, deadlift and press, one a day (NSCA protocol): warm-ups, then singles. " +
      "Two lighter lifts follow each test. At the end, use the results for your next program or keep your training maxes.",
    weeks: 1,
    lightWeeks: [],
    testWeeks: [1],
    defaultDays: [1, 2, 4, 5],
    days: [
      {
        name: "Squat test",
        roles: [
          maxRole("squat", "Squat", "LEGS", SQUAT, true),
          extra("lunge", "Single leg", "LEGS", LUNGE, same(3, 8), true, ["SQUAT"]),
          extra("legcurl", "Hamstrings", "LEGS", LEG_CURL, same(3, 10), true, ["HINGE"], HAM_GROUPS),
        ],
      },
      {
        name: "Bench test",
        roles: [
          maxRole("bench", "Bench", "CHEST", BENCH),
          extra("dbrow", "Pull", "BACK", DB_ROW, same(3, 8), false, ["PULL"]),
          extra("tri", "Triceps", "ARMS", TRI, same(3, 10)),
        ],
      },
      {
        name: "Deadlift test",
        roles: [
          maxRole("deadlift", "Deadlift", "DEADLIFT", DEAD, true),
          extra("push", "Push", "CHEST", PUSH, same(3, 10), false, ["PUSH"]),
          extra("legraise", "Core", "CORE", LEG_RAISE, same(3, 10), false, ["CORE"]),
        ],
      },
      {
        name: "Press test",
        roles: [
          maxRole("press", "Press", "SHOULDERS", PRESS),
          extra("chin", "Pull", "BACK", CHIN, same(3, 8), false, ["PULL"]),
          extra("curl", "Curl", "ARMS", CURL, same(3, 10)),
        ],
      },
    ],
  },
];

/**
 * The Arnold split and PHAT (v0.903): bodybuilding splits with several
 * movements a muscle group. Every lift is double progression (allProgress):
 * the reps climb to the top of the range, then the weight goes up a step.
 * `bb` is one of their lifts: optional when it's an accessory, so a home gym
 * without it just goes without; the day's big lifts are always there.
 */
const bb = (
  key: string,
  label: string,
  muscleGroup: MuscleGroup,
  match: string[],
  scheme: Scheme,
  opts: { lower?: boolean; optional?: boolean; patterns?: Pattern[] } = {},
): ProgramRole => ({
  key,
  label,
  muscleGroup,
  match,
  scheme,
  ...(opts.lower || muscleGroup === "LEGS" || muscleGroup === "DEADLIFT" ? { lower: true } : {}),
  ...(opts.optional ? { optional: true } : {}),
  ...(opts.patterns ? { patterns: opts.patterns } : {}),
});
const REPS_10_6_4: Scheme = { kind: "REPS", reps: [10, 6, 4] };
const ABS_25 = same(5, 25);

/** The Arnold split's three workouts (The New Encyclopedia of Modern
 *  Bodybuilding, Level I): 5 × 8–12 unless it says otherwise, abs every day. */
const ARNOLD_CHEST_BACK: ProgramRole[] = [
  bb("bench", "Bench press", "CHEST", ["bench press"], r(5, 8, 12)),
  bb("incline", "Incline press", "CHEST", ["incline bench press", "incline dumbbell press"], r(5, 8, 12)),
  bb("pullover", "Pullover", "CHEST", ["dumbbell pullover"], r(5, 8, 12), { optional: true }),
  bb("pullup", "Pull-ups", "BACK", ["pull-up", "pull up", "chin-up", "wide-grip pull-up"], { kind: "AMRAP", sets: 4 }),
  bb("row", "Row", "BACK", ["bent over row", "barbell row", "pendlay row"], r(5, 8, 12)),
  bb("deadlift", "Deadlift", "DEADLIFT", DEAD, REPS_10_6_4),
  bb("abs", "Abs", "CORE", ["hanging leg raise", "hanging knee raise"], ABS_25, { optional: true }),
];
const ARNOLD_SHOULDERS_ARMS: ProgramRole[] = [
  bb("press", "Overhead press", "SHOULDERS", ["overhead press", "military press", "press"], r(5, 8, 12)),
  bb("lateral", "Lateral raise", "SHOULDERS", ["lateral raise"], r(5, 8, 12), { optional: true }),
  bb("pushpress", "Push press", "SHOULDERS", ["push press"], r(5, 8, 12), { optional: true }),
  bb("bbcurl", "Barbell curl", "ARMS", ["barbell curl", "ez bar curl"], r(5, 8, 12)),
  bb("dbcurl", "Dumbbell curl", "ARMS", ["dumbbell curl", "hammer curl"], r(5, 8, 12), { optional: true }),
  bb("closegrip", "Close-grip bench", "ARMS", ["close-grip bench press"], r(5, 8, 12), { optional: true }),
  bb("lying", "Lying triceps extension", "ARMS", ["lying triceps extension", "ez bar skull crusher", "skull crusher"], r(5, 8, 12), { optional: true }),
  bb("wristcurl", "Wrist curl", "ARMS", ["barbell wrist curl"], r(5, 8, 12), { optional: true }),
  bb("wristext", "Wrist extension", "ARMS", ["barbell wrist extension"], r(5, 8, 12), { optional: true }),
  bb("abs2", "Abs", "CORE", ["crunch", "sit-up"], ABS_25, { optional: true }),
];
const ARNOLD_LEGS: ProgramRole[] = [
  bb("squat", "Squat", "LEGS", SQUAT, r(5, 8, 12)),
  bb("lunge", "Lunge", "LEGS", ["barbell lunge", "dumbbell lunge"], r(5, 8, 12), { optional: true }),
  // A lying leg curl, at home a TRX hamstring curl.
  bb("legcurl", "Leg curl", "LEGS", ["leg curl", "trx hamstring curl", "hamstring curl"], r(5, 8, 12), { optional: true }),
  bb("calf", "Calf raise", "LEGS", ["standing calf raise", "calf raise", "dumbbell calf raise"], r(5, 8, 12), { optional: true }),
  bb("sldl", "Stiff-legged deadlift", "DEADLIFT", ["stiff-legged deadlift", "romanian deadlift"], REPS_10_6_4, { optional: true }),
  bb("goodmorning", "Good morning", "LEGS", ["good morning"], REPS_10_6_4, { optional: true }),
  bb("abs3", "Abs", "CORE", ["hanging leg raise", "hanging knee raise"], ABS_25, { optional: true }),
];

/** PHAT's speed sets: 6 × 3 at 65% of the power day's weight. */
const SPEED_6X3: Scheme = { kind: "SPEED", sets: 6, reps: 3, pct: 65 };
const PHAT_ROW = ["pendlay row", "bent over row", "barbell row"];
const DB_PRESS = ["dumbbell bench press", "dumbbell chest press"];

/** Layne Norton's PHAT (v0.903): two power days, then three hypertrophy
 *  days, each starting with speed sets of the power lift. Machines and cables
 *  have home-gym stand-ins first in their lists. */
const PHAT_DAYS: ProgramDay[] = [
  {
    name: "Upper power",
    roles: [
      bb("row", "Row", "BACK", PHAT_ROW, r(3, 3, 5)),
      bb("pullup", "Weighted pull-up", "BACK", ["weighted pull-up", "pull-up"], r(2, 6, 10), { optional: true }),
      // A lat pulldown, at home chin-ups.
      bb("pulldown", "Pulldown", "BACK", ["lat pulldown", "chin-up", "chin up"], r(2, 6, 10), { optional: true }),
      bb("dbpress", "Dumbbell press", "CHEST", DB_PRESS, r(3, 3, 5)),
      bb("dip", "Weighted dip", "ARMS", ["weighted dip", "dip"], r(2, 6, 10), { optional: true }),
      bb("shoulder", "Seated dumbbell press", "SHOULDERS", ["dumbbell shoulder press", "seated dumbbell press"], r(3, 6, 10), { optional: true }),
      bb("curl", "Curl", "ARMS", ["ez bar curl", "barbell curl"], r(3, 6, 10), { optional: true }),
      bb("lying", "Lying triceps extension", "ARMS", ["lying triceps extension", "ez bar skull crusher", "skull crusher"], r(3, 6, 10), { optional: true }),
    ],
  },
  {
    name: "Lower power",
    roles: [
      bb("squat", "Squat", "LEGS", SQUAT, r(3, 3, 5)),
      // A hack squat, at home a front squat.
      bb("hack", "Hack squat", "LEGS", ["hack squat", "front squat"], r(2, 6, 10), { optional: true }),
      // A leg extension, at home a sissy squat.
      bb("legext", "Leg extension", "LEGS", ["leg extension", "sissy squat"], r(2, 6, 10), { optional: true }),
      bb("sldl", "Stiff-legged deadlift", "DEADLIFT", ["stiff-legged deadlift", "romanian deadlift"], r(3, 5, 8)),
      bb("legcurl", "Leg curl", "LEGS", ["leg curl", "trx hamstring curl", "hamstring curl"], r(2, 6, 10), { optional: true }),
      bb("calf", "Standing calf raise", "LEGS", ["standing calf raise", "calf raise", "dumbbell calf raise"], r(3, 6, 10), { optional: true }),
      bb("seatedcalf", "Seated calf raise", "LEGS", ["seated calf raise", "seated dumbbell calf raise"], r(2, 6, 10), { optional: true }),
    ],
  },
  {
    name: "Back & shoulders",
    roles: [
      bb("rowspeed", "Row · speed", "BACK", PHAT_ROW, SPEED_6X3),
      bb("pulldown2", "Pulldown", "BACK", ["lat pulldown", "pull-up", "pull up"], r(3, 8, 12), { optional: true }),
      // A seated cable row, at home a TRX row.
      bb("cablerow", "Cable row", "BACK", ["seated row", "trx row"], r(3, 8, 12), { optional: true }),
      bb("dbrow", "Dumbbell row", "BACK", ["one-arm dumbbell row", "dumbbell row", "one arm dumbbell row"], r(2, 12, 15), { optional: true }),
      // A close-grip pulldown, at home a band pulldown.
      bb("cgpulldown", "Close-grip pulldown", "BACK", ["close-grip lat pulldown", "band lat pulldown"], r(2, 15, 20), { optional: true }),
      bb("shoulder2", "Seated dumbbell press", "SHOULDERS", ["dumbbell shoulder press", "seated dumbbell press"], r(3, 8, 12), { optional: true }),
      bb("upright", "Upright row", "SHOULDERS", ["upright row"], r(2, 12, 15), { optional: true }),
      bb("lateral", "Lateral raise", "SHOULDERS", ["lateral raise"], r(3, 12, 20), { optional: true }),
    ],
  },
  {
    name: "Lower body",
    roles: [
      bb("squatspeed", "Squat · speed", "LEGS", SQUAT, SPEED_6X3),
      bb("hack2", "Hack squat", "LEGS", ["hack squat", "front squat"], r(3, 8, 12), { optional: true }),
      // A leg press, at home a Bulgarian split squat.
      bb("legpress", "Leg press", "LEGS", ["leg press", "bulgarian split squat"], r(2, 12, 15), { optional: true }),
      bb("legext2", "Leg extension", "LEGS", ["leg extension", "sissy squat"], r(3, 15, 20), { optional: true }),
      bb("rdl", "Romanian deadlift", "DEADLIFT", ["romanian deadlift", "dumbbell romanian deadlift"], r(3, 8, 12)),
      bb("legcurl2", "Leg curl", "LEGS", ["leg curl", "trx hamstring curl", "hamstring curl"], r(2, 12, 15), { optional: true }),
      // A seated leg curl, at home a hip extension on the back extension chair.
      bb("seatedcurl", "Seated leg curl", "LEGS", ["seated leg curl", "hip extension"], r(2, 15, 20), { optional: true }),
      // A donkey calf raise, at home a single-leg dumbbell calf raise.
      bb("calf2", "Donkey calf raise", "LEGS", ["donkey calf raise", "single-leg dumbbell calf raise", "dumbbell calf raise"], r(4, 10, 15), { optional: true }),
      bb("seatedcalf2", "Seated calf raise", "LEGS", ["seated calf raise", "seated dumbbell calf raise"], r(3, 15, 20), { optional: true }),
    ],
  },
  {
    name: "Chest & arms",
    roles: [
      bb("dbpressspeed", "Dumbbell press · speed", "CHEST", DB_PRESS, SPEED_6X3),
      bb("incline", "Incline dumbbell press", "CHEST", ["incline dumbbell press", "incline bench press"], r(3, 8, 12), { optional: true }),
      // A machine chest press, at home push-ups.
      bb("machine", "Chest press", "CHEST", ["machine chest press", "push-up", "push up"], r(3, 12, 15), { optional: true }),
      // A cable incline fly, at home an incline dumbbell fly.
      bb("fly", "Incline fly", "CHEST", ["cable incline fly", "incline dumbbell fly", "dumbbell fly"], r(2, 15, 20), { optional: true }),
      bb("preacher", "Preacher curl", "ARMS", ["barbell preacher curl", "ez bar preacher curl", "dumbbell preacher curl"], r(3, 8, 12), { optional: true }),
      bb("concentration", "Concentration curl", "ARMS", ["concentration curl"], r(2, 12, 15), { optional: true }),
      bb("spider", "Spider curl", "ARMS", ["spider curl"], r(2, 15, 20), { optional: true }),
      bb("overhead", "Standing triceps extension", "ARMS", ["ez bar overhead extension", "overhead triceps extension"], r(3, 8, 12), { optional: true }),
      // A rope pushdown, at home a band pushdown.
      bb("pushdown", "Pushdown", "ARMS", ["tricep pushdown", "band pushdown"], r(2, 12, 15), { optional: true }),
      bb("kickback", "Kickback", "ARMS", ["triceps kickback"], r(2, 15, 20), { optional: true }),
    ],
  },
];

export const ARNOLD_SPLIT: Program = {
  key: "arnold-split",
  name: "Arnold split",
  blurb:
    "Arnold's six-day split from The New Encyclopedia of Modern Bodybuilding: chest and back, shoulders and arms, legs, then again. " +
    "Mostly 5 × 8–12, abs every day. When every set reaches 12, the weight goes up. Week 8 is light.",
  weeks: 8,
  lightWeeks: [8],
  testWeeks: [],
  defaultDays: [1, 2, 3, 4, 5, 6],
  allProgress: true,
  days: [
    { name: "Chest & back", roles: ARNOLD_CHEST_BACK },
    { name: "Shoulders & arms", roles: ARNOLD_SHOULDERS_ARMS },
    { name: "Legs", roles: ARNOLD_LEGS },
    { name: "Chest & back", roles: ARNOLD_CHEST_BACK },
    { name: "Shoulders & arms", roles: ARNOLD_SHOULDERS_ARMS },
    { name: "Legs", roles: ARNOLD_LEGS },
  ],
};

export const PHAT: Program = {
  key: "phat",
  name: "PHAT",
  blurb:
    "Layne Norton's Power Hypertrophy Adaptive Training: two heavy days (3 × 3–5), then back and shoulders, legs, and chest and arms for volume, " +
    "each starting with 6 fast sets of 3 at 65% of the heavy day's weight. Reach the top of the reps on every set and the weight goes up. Week 8 is light.",
  weeks: 8,
  lightWeeks: [8],
  testWeeks: [],
  defaultDays: [1, 2, 4, 5, 6],
  allProgress: true,
  days: PHAT_DAYS,
};

/** Odd squad's blocks (v0.732). */
const LADDER: Scheme = { kind: "LADDER" };
const DENSITY: Scheme = { kind: "DENSITY", minutes: 15 };
const CARRY: Scheme = { kind: "CARRY" };
const CLUBS: Scheme = { kind: "CLUBS" };
const o = (name: string, scheme?: Scheme): Offer => (scheme ? { name, scheme } : { name });
/** C · Finisher, the same choices every day. */
const FINISHERS: Offer[] = [
  o("Shuttle carry", CARRY),
  o("Bear-hug hold", { kind: "HOLD", sets: 3, min: 20, max: 45 }),
  o("Farmer hold", { kind: "HOLD", sets: 3, min: 20, max: 45 }),
  o("Sandbag over shoulder", r(3, 6, 10)),
  o("Shield cast", CLUBS),
  o("Club front swing", CLUBS),
];
const oddDay = (
  name: string,
  group: MuscleGroup,
  mains: Offer[],
  pair: Offer[],
  finisher: string,
  opts: { lower?: boolean; cap?: number } = {},
): ProgramDay => {
  const first = (list: Offer[], n = 0) => [list[n].name];
  const fin = FINISHERS.find((f) => f.name === finisher) ?? FINISHERS[0];
  return {
    name,
    roles: [
      {
        key: `${group.toLowerCase()}-a`,
        label: "Main lift",
        muscleGroup: group,
        match: first(mains),
        scheme: opts.cap ? { kind: "LADDER", cap: opts.cap } : LADDER,
        main: true,
        block: "A",
        offer: mains,
        ...(opts.lower ? { lower: true } : {}),
      },
      { key: `${group.toLowerCase()}-b1`, label: "Density pair", muscleGroup: group, match: first(pair), scheme: DENSITY, optional: true, block: "B", offer: pair, ...(opts.lower ? { lower: true } : {}) },
      { key: `${group.toLowerCase()}-b2`, label: "Density pair", muscleGroup: group, match: first(pair, 1), scheme: DENSITY, optional: true, block: "B", offer: pair, ...(opts.lower ? { lower: true } : {}) },
      { key: `${group.toLowerCase()}-c`, label: "Finisher", muscleGroup: group, match: [fin.name], scheme: fin.scheme ?? CARRY, optional: true, block: "C", offer: FINISHERS },
    ],
  };
};

/** Odd squad (v0.732): five weeks, a muscle group a day, three blocks a day. */
export const ODD_SQUAD: Program = {
  key: "odd-squad",
  name: "Odd squad",
  blurb:
    "Five weeks, a muscle group a day. A: the main lift in ladders. B: a 15-minute density pair with kettlebells, sandbags or clubs. " +
    "C: a carry, hold or club finisher. Week 5 is easy, then a test.",
  weeks: 5,
  lightWeeks: [],
  testWeeks: [5],
  testMainOnly: true,
  builder: true,
  defaultDays: [1, 2, 3, 4, 5],
  days: [
    oddDay(
      "Chest",
      "CHEST",
      [o("Bench press"), o("Incline bench press"), o("Double kettlebell floor press"), o("Weighted dip")],
      [o("Double kettlebell floor press"), o("TRX row"), o("Sandbag floor press"), o("Push-up"), o("Kettlebell row"), o("TRX push-up")],
      "Shield cast",
    ),
    oddDay(
      "Deadlift",
      "DEADLIFT",
      [o("Deadlift"), o("Sumo deadlift"), o("Kettlebell deadlift")],
      [o("Kettlebell swing"), o("Sandbag to shoulder"), o("Sandbag clean"), o("Single-leg kettlebell deadlift"), o("Kettlebell high pull")],
      "Shuttle carry",
      { lower: true, cap: 3 },
    ),
    oddDay(
      "Back",
      "BACK",
      [o("Pull-up"), o("Weighted pull-up")],
      [o("Sandbag row"), o("Kettlebell row"), o("TRX row"), o("Kettlebell high pull"), o("Renegade row")],
      "Club front swing",
    ),
    oddDay(
      "Legs",
      "LEGS",
      [o("Front squat"), o("Back squat"), o("Goblet squat")],
      [o("Sandbag squat"), o("Kettlebell reverse lunge"), o("Goblet squat"), o("Dumbbell lunge"), o("Club order squat")],
      "Bear-hug hold",
      { lower: true },
    ),
    oddDay(
      "Shoulders & arms",
      "SHOULDERS",
      [o("Kettlebell clean and press"), o("Kettlebell press"), o("Overhead press"), o("Dumbbell shoulder press")],
      [o("Barbell curl"), o("Dip"), o("Bench dip"), o("Weighted dip"), o("Kettlebell curl"), o("TRX triceps extension")],
      "Shield cast",
    ),
  ],
};

export const PROGRAMS: readonly Program[] = [...BASE_PROGRAMS, ARNOLD_SPLIT, PHAT, ODD_SQUAD];

/** Programs renamed since they were started (a running one keeps working). */
const RENAMED: Record<string, string> = { "strength-waves": "wendler-531" };

/** The 5/3/1 wave on its own, for a movement given a wave in a plan built by
 *  hand: the four weeks (week 4 light, no + sets), counted from the day the
 *  wave was chosen. */
export const HAND_WAVE: Program = {
  key: "",
  name: "5/3/1",
  blurb: "",
  weeks: 4,
  lightWeeks: [4],
  testWeeks: [],
  defaultDays: [],
  days: [],
  wave: WAVE_531.map((w) => w.map(({ plus: _plus, ...s }) => s)),
};

export function programByKey(key: string | null | undefined): Program | null {
  const k = key ? (RENAMED[key] ?? key) : key;
  return PROGRAMS.find((p) => p.key === k) ?? null;
}

const norm = (s: string) => s.trim().toLowerCase().replace(/s$/, "");

/** The pool movement a role starts with: the first match in order, by name. */
export function defaultMovement<T extends { id: string; name: string; muscleGroup?: string | null }>(
  role: ProgramRole,
  pool: readonly T[],
): T | null {
  for (const m of role.match) {
    const hit = pool.find((p) => norm(p.name) === norm(m));
    if (hit) return hit;
  }
  return null;
}

// --- weeks ----------------------------------------------------------------------

/**
 * A paused stretch (v0.876.7): a sick, injured or other pause, or a household
 * one. A program's weeks hold through it, so the week you missed is the week
 * you come back to.
 */
export type Hold = { from: string; to: string };

const dayNum = (iso: string) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86_400_000);
const isoOf = (n: number) => new Date(n * 86_400_000).toISOString().slice(0, 10);

/**
 * Whole weeks held between a block's start and a day (not counting the day):
 * each pause counts in whole weeks, rounded (4 days or more is a week; a day
 * or two off is just missed days, as a week of 5/3/1 isn't split).
 */
export function heldWeeks(holds: readonly Hold[], blockStartISO: string, dateISO: string): number {
  const s = dayNum(blockStartISO);
  const before = dayNum(dateISO) - 1;
  let n = 0;
  for (const h of holds) {
    const a = Math.max(dayNum(h.from), s);
    const b = Math.min(dayNum(h.to), before);
    if (b >= a) n += Math.round((b - a + 1) / 7);
  }
  return n;
}

function blockDays(blockStartISO: string, dateISO: string, holds: readonly Hold[]): number {
  return Math.max(0, dayNum(dateISO) - dayNum(blockStartISO) - 7 * heldWeeks(holds, blockStartISO, dateISO));
}

/** Week of the block (1-based) a day falls in, from the block's start; paused
 *  weeks held (v0.876.7). */
export function programWeek(program: Program, blockStartISO: string, dateISO: string, holds: readonly Hold[] = []): number {
  const w = Math.floor(blockDays(blockStartISO, dateISO, holds) / 7);
  return (w % program.weeks) + 1;
}

/** Whole blocks finished since the block started (the end-of-block card). */
export function blocksDone(program: Program, blockStartISO: string, dateISO: string, holds: readonly Hold[] = []): number {
  return Math.floor(blockDays(blockStartISO, dateISO, holds) / 7 / program.weeks);
}

/** The first day after `n` whole blocks, paused weeks added (v0.876.7). */
export function blockStartAfter(program: Program, blockStartISO: string, n: number, holds: readonly Hold[] = []): string {
  const s = dayNum(blockStartISO);
  let d = s + 7 * program.weeks * n;
  for (let k = 0; k < 50; k++) {
    const next = s + 7 * (program.weeks * n + heldWeeks(holds, blockStartISO, isoOf(d)));
    if (next === d) break;
    d = next;
  }
  return isoOf(d);
}

export type Intent = "LIGHT" | "TEST" | null;
/**
 * One lift's intent in a week. In a test week where only the main lifts test
 * (Odd squad's `testMainOnly`, and 5/3/1's 7th-week training-max test, 0.885.1)
 * everything else is a light day: fewer sets at 80%, never worked up to a
 * heavy 3. 5/3/1's main lifts are its wave.
 */
export function liftIntent(program: Program, week: number, lift: { main?: boolean; scheme: Scheme }): Intent {
  const intent = weekIntent(program, week);
  if (program.maxTest) return null;
  const mainOnly = program.testMainOnly || program.seventhKind === "test";
  return intent === "TEST" && mainOnly && !lift.main && lift.scheme.kind !== "WAVE" ? "LIGHT" : intent;
}

export function weekIntent(program: Program, week: number): Intent {
  if (program.lightWeeks.includes(week)) return "LIGHT";
  if (program.testWeeks.includes(week)) return "TEST";
  return null;
}

/** "Week 2 of 4", "Week 4 of 4 · light", "Week 6 of 6 · test"; 5/3/1 "Week 5 of 7". */
export function weekLabel(program: Program, week: number): string {
  if (program.maxTest) return "Max test week";
  // The 7th week (v0.783): "7th week · deload", "7th week · test", or just
  // "7th week" until it's picked.
  if (program.seventhKind && week === program.weeks) {
    return `7th week${program.seventhKind === "ask" ? "" : ` \u00b7 ${program.seventhKind}`}`;
  }
  const intent = weekIntent(program, week);
  // 5/3/1 counts across its 7 weeks (0.912.0): two 3-week cycles, then the
  // 7th week, so the second cycle runs weeks 4 to 6.
  if (program.seventh) {
    const base = program.seventhKind ? program.weeks - 1 : program.weeks;
    const at = program.seventhKind ? week + base : week;
    return `Week ${at} of ${base * 2 + 1}${intent === "LIGHT" ? " · light" : intent === "TEST" ? " · test" : ""}`;
  }
  return `Week ${week} of ${program.weeks}${intent === "LIGHT" ? " · light" : intent === "TEST" ? " · test" : ""}`;
}

// --- targets --------------------------------------------------------------------

/** A set to aim for; `pct` is its share of the training max on a 5/3/1 set,
 *  shown under the set number (v0.619). */
export type TargetSet = {
  weight: number | null;
  reps: number;
  top?: boolean;
  pct?: number;
  plus?: boolean;
  /** A warm-up set before the main sets (v0.621). */
  warmup?: boolean;
  /** A supplemental set after them, BBB or FSL (v0.623). */
  supplemental?: boolean;
  /** A timed hold's target, seconds (v0.637); reps is 0 then. */
  seconds?: number;
  /** A Max test single (0.928.0): made, or marked missed. */
  attempt?: boolean;
};
export type LastSet = { weight: number | null; reps: number | null; seconds?: number | null };

/** Round to the nearest loadable weight: 5 lb, or 2.5 kg. */
export function roundLoad(w: number, unit: string): number {
  const step = unit === "kg" ? 2.5 : 5;
  return Math.round(w / step) * step;
}

/**
 * Sessions in a row, newest first, that missed reps at the newest session's
 * weight (v0.898): each session's working weight is its heaviest set, and a
 * session counts as a miss when fewer than `sets` sets at that weight got
 * `reps`. Stops at the first good session or a different weight.
 */
export function missesInARow(sessions: readonly (readonly LastSet[])[], sets: number, reps: number): number {
  let n = 0;
  let at: number | null = null;
  for (const s of sessions) {
    const w = Math.max(0, ...s.map((x) => x.weight ?? 0));
    if (w <= 0) break;
    if (at == null) at = w;
    if (w !== at) break;
    const good = s.filter((x) => (x.weight ?? 0) >= w && (x.reps ?? 0) >= reps).length >= sets;
    if (good) break;
    n++;
  }
  return n;
}

/** The step a lift goes up by: 10 lb lower body, 5 lb otherwise (half in kg). */
export function stepFor(lower: boolean | undefined, unit: string): number {
  return unit === "kg" ? (lower ? 5 : 2.5) : lower ? 10 : 5;
}

/**
 * Each set's target for a planned movement on a program day.
 *
 *   WAVE   the week's sets at a share of the training max. No max given yet:
 *          reps only, and the weights come from last time ("the first week
 *          finds your numbers").
 *   RANGE  the weight done for these reps last time; aim for one more rep than
 *          the lowest set, up to the top.
 *   SAME   the weight done for these reps last time.
 *   The weight holds until the person changes it, except a program's own main
 *   lift (`progress`), which steps up once every set got every rep.
 *   Either, after heavier lower-rep work: what that allows for these reps.
 *
 * A light week: one set fewer (at least 2) at 80%. A test week: work up to a
 * heavy 3, with the top set at the best weight lifted for 3+ reps, to beat.
 */
export function targetsFor(input: {
  program: Program;
  week: number;
  scheme: Scheme;
  unit: string;
  lower?: boolean;
  trainingMax?: number | null;
  last: readonly LastSet[];
  /** Heaviest weight lifted for 3 or more reps, for a test week. */
  bestForThree?: number | null;
  /** A program's own main lift on a rep scheme (Sets of ten, Full body): the
   *  weight steps up once every set got every rep, as the program says. Off,
   *  the weight holds until the person changes it (companion lifts, own plans). */
  progress?: boolean;
  /** Last time felt Easy: the only thing that steps a companion lift up (v0.694). */
  lastEasy?: boolean;
  /** Dumbbell or kettlebell sizes on hand (v0.694): steps go to the next bell
   *  owned, and lighter or estimated weights to a bell that's there. */
  sizes?: readonly number[] | null;
  /** A program's main lift (v0.732): with `testMainOnly`, only these test. */
  main?: boolean;
  /** The garage's length in feet, for a shuttle carry's lengths (v0.732). */
  garageFeet?: number;
  /** A density block's first session this block at this weight (v0.732):
   *  20% more reps than it moves the weight up. */
  firstTotal?: { weight: number | null; reps: number } | null;
  /** Ladders: which week's ladders (0–3), held back after a missed rep (v0.734). */
  ladderStep?: number;
  /** A new program's starting weight for this lift (v0.866), until its first
   *  session in the program: every set at it, at the bottom of the reps. */
  startWeight?: number | null;
  /** The step this lift goes up by, when the program sets it (v0.898). */
  step?: number;
  /** Sessions in a row this main lift missed reps at its weight (v0.898);
   *  with the program's `deloadAfter`, that many drops it 10%. */
  misses?: number;
  /** The most reps in one set lately (Armstrong's training number, v0.901). */
  repBest?: number | null;
  /** The heaviest weight lifted for 3–5 reps lately (PHAT's power day), for
   *  speed sets (v0.903). */
  powerWeight?: number | null;
  /** The 5 × 10 is done with another lift (0.915.0): the main lift's wave
   *  leaves it out. */
  noSupplemental?: boolean;
}): TargetSet[] {
  const { program, week, scheme, unit, lower, trainingMax, last } = input;
  const bells = input.sizes && input.sizes.length > 0 ? input.sizes : null;
  /** One step up: the next bell owned (none heavier: stays), else + step. */
  const up = (w: number, step: number) => (bells ? (nextBell(w, bells) ?? w) : w + step);
  /** A computed weight made loadable: a bell that's there, else rounded. */
  const load = (w: number) => (bells ? bellAtOrUnder(w, bells) : roundLoad(w, unit));
  // Odd squad's test week: the main lifts test, everything else goes light.
  // The Max test week (v0.869): the main lifts test, the rest are ordinary sets.
  if (program.maxTest && scheme.kind === "MAX") {
    const est = trainingMax ? trainingMax / 0.9 : null;
    return est
      ? maxTestSets(est, !!lower, unit)
      : maxTestSets(100, !!lower, unit).map((s) => ({ ...s, weight: null }));
  }
  const intent = liftIntent(program, week, { main: input.main, scheme });

  const odd = oddTargets({ ...input, intent, up, load });
  if (odd) return odd;

  // BBB's 5 × 10 with another lift (0.915.0): its own training max, and
  // none in a light or test week, as the main lift's own 5 × 10 isn't.
  if (scheme.kind === "SUPP") {
    if (intent === "LIGHT" || intent === "TEST" || (program.seventhKind && week === program.weeks)) return [];
    return Array.from({ length: scheme.sets }, (_, i) => ({
      weight: trainingMax ? roundLoad((trainingMax * scheme.pct) / 100, unit) : (last[i]?.weight ?? null),
      reps: scheme.reps,
      pct: scheme.pct / 100,
      supplemental: true,
    }));
  }
  // 5/3/1's training-max test is its own wave, below (v0.783).
  if (intent === "TEST" && !(scheme.kind === "WAVE" && program.seventhKind === "test")) {
    const best = input.bestForThree ?? null;
    const at = (pct: number) => (best ? roundLoad(best * pct, unit) : null);
    return [
      { weight: at(0.5), reps: 5 },
      { weight: at(0.7), reps: 3 },
      { weight: at(0.85), reps: 3 },
      { weight: best, reps: 3, top: true },
    ];
  }

  // Simple & Sinister (v0.901): sets on a clock, the bell held until a
  // session felt Easy, then the next bell owned.
  if (scheme.kind === "INTERVAL") return targetsFor({ ...input, scheme: { kind: "SAME", sets: scheme.sets, reps: scheme.reps } });
  // Armstrong (v0.901): beat last time, set by set.
  if (scheme.kind === "AMRAP") {
    return Array.from({ length: scheme.sets }, (_, i) => ({
      weight: last[i]?.weight ?? null,
      reps: Math.max(1, last[i]?.reps ?? 1),
      plus: true,
    }));
  }
  if (scheme.kind === "LADDER_UP") {
    // Last time's highest rung (its last set was the all-out one), one higher.
    const rungs = last.slice(0, -1).map((x) => x.reps ?? 0);
    const top = Math.min(15, (rungs.length ? Math.max(...rungs) : 2) + 1);
    return [...Array.from({ length: top }, (_, i) => ({ weight: null, reps: i + 1 })), { weight: null, reps: top, plus: true }];
  }
  if (scheme.kind === "TRAIN") {
    // The training number: about a third of the best set lately.
    const reps = input.repBest ? Math.max(1, Math.round(input.repBest / 3)) : Math.max(1, last[0]?.reps ?? 3);
    return Array.from({ length: scheme.sets }, () => ({ weight: null, reps }));
  }

  // PHAT's speed sets (v0.903): a share of the power day's weight, moved
  // fast; nothing lifted for 3–5 yet: the weights come from last time.
  if (scheme.kind === "SPEED") {
    const at = input.powerWeight ? load((input.powerWeight * scheme.pct) / 100) : null;
    const count = intent === "LIGHT" ? Math.max(2, scheme.sets - 2) : scheme.sets;
    return Array.from({ length: count }, (_, i) => ({ weight: at ?? last[i]?.weight ?? last[0]?.weight ?? null, reps: scheme.reps, pct: scheme.pct / 100 }));
  }

  // Reps coming down as the weight goes up (the Arnold split's 10, 6, 4,
  // v0.903): each set keeps last time's weight for it; once every set got its
  // reps, the program's lifts go up a step. A first time: the starting weight
  // on the first set and what it allows for the rest.
  if (scheme.kind === "REPS") {
    const step = input.step ?? stepFor(lower, unit);
    const allDone = last.length >= scheme.reps.length && scheme.reps.every((r, i) => (last[i]?.reps ?? 0) >= r && (last[i]?.weight ?? 0) > 0);
    const sets = scheme.reps.map((reps, i) => {
      const prev = last[i]?.weight ?? null;
      let weight: number | null = prev && prev > 0 ? prev : null;
      if (weight == null && input.startWeight) {
        weight = i === 0 ? load(input.startWeight) : weightForReps([{ weight: input.startWeight, reps: scheme.reps[0] }], reps, unit);
      }
      if (weight == null) weight = weightForReps(last, reps, unit);
      if (weight != null && input.progress && allDone) weight = up(weight, step);
      if (weight != null && intent === "LIGHT") weight = load(weight * 0.8);
      return { weight, reps };
    });
    return sets;
  }

  if (scheme.kind === "PYRAMID") {
    // Pyramid holds (v0.888): a set a rung, its reps the holds; moves up a
    // rep a rung after an Easy day with every rung done.
    return pyramidRungs(scheme.rungs, last.map((s) => s.reps), !!input.lastEasy).map((reps) => ({ weight: null, reps }));
  }

  if (scheme.kind === "HOLD") {
    // Timed holds: five seconds past last time's shortest hold, within the
    // range; no light or test weeks (v0.637).
    const held = last.map((s) => s.seconds ?? 0).filter((x) => x > 0).slice(0, scheme.sets);
    const shortest = held.length ? Math.min(...held) : scheme.min - 5;
    const seconds = Math.min(scheme.max, Math.max(scheme.min, shortest + 5));
    return Array.from({ length: scheme.sets }, () => ({ weight: null, reps: 0, seconds }));
  }

  if (scheme.kind === "WAVE") {
    const main = program.wave?.[week - 1] ?? program.wave?.[0] ?? [];
    const warm: (WaveSet & { warmup?: boolean })[] =
      intent === "LIGHT" || !program.warmupSets || main.length === 0
        ? []
        : [
            { reps: 5, pct: 0.4, warmup: true },
            { reps: 5, pct: 0.5, warmup: true },
            { reps: 3, pct: 0.6, warmup: true },
          ];
    const extra: (WaveSet & { supplemental?: boolean })[] =
      intent === "LIGHT" || !program.supplemental || main.length === 0 || input.noSupplemental
        ? []
        : program.supplemental === "FSL"
          ? Array.from({ length: 5 }, () => ({ reps: 5, pct: main[0].pct, supplemental: true }))
          : Array.from({ length: 5 }, () => ({ reps: 10, pct: 0.5, supplemental: true }));
    return [...warm, ...main, ...extra].map((s: WaveSet & { warmup?: boolean; supplemental?: boolean }, i) => ({
      weight: trainingMax ? roundLoad(trainingMax * s.pct, unit) : (last[i]?.weight ?? null),
      reps: s.reps,
      top: s.top,
      pct: s.pct,
      ...(s.plus ? { plus: true } : {}),
      ...(s.warmup ? { warmup: true } : {}),
      ...(s.supplemental ? { supplemental: true } : {}),
    }));
  }

  // Odd squad's kinds were handled above.
  if (scheme.kind !== "RANGE" && scheme.kind !== "SAME") return [];

  // A new program's first session (v0.866): the starting weight worked out at
  // setup, every set at the bottom of the reps; the usual steps from then on.
  if (input.startWeight != null && input.startWeight > 0) {
    const reps = scheme.kind === "RANGE" ? scheme.min : scheme.reps;
    const count = intent === "LIGHT" ? Math.max(2, scheme.sets - 1) : scheme.sets;
    const weight = intent === "LIGHT" ? load(input.startWeight * 0.8) : load(input.startWeight);
    return Array.from({ length: count }, () => ({ weight, reps }));
  }

  // A companion lift (anything but a program's own main lift) with sets last
  // time (v0.665): each set keeps last time's weight. Since v0.694 it steps up
  // only when last time felt Easy AND that set reached the top of its reps —
  // Solid, Hard or no answer holds (finishing the reps alone used to step it).
  // A range aims one rep higher, up to the top, and holds there until Easy.
  // Only when last time was this kind of work: heavy triples before a 5 × 10
  // go by what that strength allows (below), not set by set.
  const lowReps = scheme.kind === "RANGE" ? scheme.min : scheme.kind === "SAME" ? scheme.reps : 0;
  const done = last.filter((s) => s.weight != null && s.weight > 0 && (s.reps ?? 0) >= lowReps - 2);
  if (!input.progress && (scheme.kind === "RANGE" || scheme.kind === "SAME") && done.length > 0 && done.length * 2 >= last.length) {
    const top = scheme.kind === "RANGE" ? scheme.max : scheme.reps;
    const low = lowReps;
    const step = stepFor(lower, unit);
    const count = intent === "LIGHT" ? Math.max(2, scheme.sets - 1) : scheme.sets;
    return Array.from({ length: count }, (_, i) => {
      const l = done[Math.min(i, done.length - 1)];
      const lr = l.reps ?? 0;
      let weight = l.weight as number;
      let reps = scheme.kind === "RANGE" ? Math.min(top, Math.max(low, lr + 1)) : top;
      if (lr >= top && input.lastEasy) {
        const next = up(weight, step);
        // The heaviest bell already: it stays, at the top of the reps.
        if (next > weight) {
          weight = next;
          reps = low;
        }
      }
      if (intent === "LIGHT") weight = load(weight * 0.8);
      return { weight, reps };
    });
  }

  // The weight comes from what last time says about these reps (v0.627): the
  // weight already done for them holds until the person changes it (no step
  // up by itself). When last time was heavier and lower-rep (a 165 × 3, a new
  // best), what that strength allows for this many sets of these reps
  // (weightForReps), if that's more. Never last time's top weight for 3 × as many reps.
  const aimReps = scheme.kind === "RANGE" ? scheme.min : scheme.reps;
  const proven = last
    .filter((s) => s.weight != null && s.weight > 0 && (s.reps ?? 0) >= aimReps)
    .map((s) => s.weight as number);
  let weight: number | null = proven.length ? Math.max(...proven) : null;
  const estimate = weightForReps(last, aimReps, unit, scheme.sets);
  if (estimate != null && (weight == null || estimate > weight)) weight = bells ? bellAtOrUnder(estimate, bells) : estimate;
  let sets = scheme.sets;
  let reps: number;
  const lastReps = last.map((s) => s.reps ?? 0).slice(0, scheme.sets);
  const step = input.step ?? stepFor(lower, unit);
  if (scheme.kind === "RANGE") {
    // A rep range: aim for one more rep than last time's lowest set, up to the
    // top; a program's main lift then steps up and starts the range again.
    const allTop = lastReps.length >= scheme.sets && lastReps.every((x) => x >= scheme.max);
    if (input.progress && weight != null && allTop) {
      const next = up(weight, step);
      reps = next > weight ? scheme.min : scheme.max; // no heavier bell: stay at the top
      weight = next;
    } else {
      const lowest = lastReps.length ? Math.min(...lastReps) : scheme.min - 1;
      reps = Math.min(scheme.max, Math.max(scheme.min, lowest + 1));
    }
  } else {
    reps = scheme.reps;
    const allDone = lastReps.length >= scheme.sets && lastReps.every((x) => x >= scheme.reps);
    const stalled = !!program.deloadAfter && (input.misses ?? 0) >= program.deloadAfter;
    // Missed reps that many sessions in a row: 10% off, then up again (v0.898).
    if (input.progress && weight != null && stalled) weight = load(weight * 0.9);
    else if (input.progress && weight != null && allDone) weight = up(weight, step);
  }

  if (intent === "LIGHT") {
    sets = Math.max(2, sets - 1);
    weight = weight != null ? load(weight * 0.8) : null;
  }
  const plusLast = !!program.plusLast && !!input.progress;
  return Array.from({ length: sets }, (_, i) => ({ weight, reps, ...(plusLast && i === sets - 1 ? { plus: true } : {}) }));
}

// --- Odd squad's blocks (v0.732) ---------------------------------------------------

/** Ladders per week: [ladders, top rung]. 1-2-3 × 3, × 4, then 1-2-3-4 × 3, × 4. */
const LADDER_WEEKS: readonly [number, number][] = [
  [3, 3],
  [4, 3],
  [3, 4],
  [4, 4],
];
/** Shuttle carry per week: [trips, yards]. Week 5: 2 × 40, heavier. */
const CARRY_WEEKS: readonly [number, number][] = [
  [3, 40],
  [4, 40],
  [3, 60],
  [4, 60],
];
/** Clubs per week: hands, sets, reps (a side, one hand). */
const CLUB_WEEKS: readonly { hands: 1 | 2; sets: number; reps: number }[] = [
  { hands: 2, sets: 3, reps: 10 },
  { hands: 2, sets: 3, reps: 12 },
  { hands: 1, sets: 3, reps: 8 },
  { hands: 1, sets: 3, reps: 10 },
];
export const GARAGE_FEET = 20;

/** Which week's ladders: the step held back by misses, else the week's own. */
function ladderIndex(step: number | undefined, week: number): number {
  return step != null ? Math.max(0, Math.min(3, step)) : (week - 1) % 4;
}

/** Reps in one session of a ladder step ("1-2-3 × 3" = 18; deadlift capped). */
export function ladderTotal(step: number, cap?: number): number {
  const [n, rungs] = LADDER_WEEKS[Math.max(0, Math.min(3, step))];
  return (cap ? Math.min(cap, n) : n) * ((rungs * (rungs + 1)) / 2);
}

/**
 * Where a lift's ladders stand (v0.734): "miss a rep and stay on that week's
 * ladders next week". `byWeek` holds the reps logged in each earlier program
 * week (1-based); a week that reached its step's reps moves on, a short or
 * missed week repeats.
 */
export function ladderStepAfter(byWeek: ReadonlyMap<number, number>, week: number, cap?: number): number {
  let step = 0;
  for (let k = 1; k < week; k++) {
    if ((byWeek.get(k) ?? 0) >= ladderTotal(step, cap)) step = Math.min(3, step + 1);
  }
  return step;
}

/** Lengths of the garage for `yards` (20 ft: 40 yd = 6 lengths). */
export function lengthsFor(yards: number, feet: number = GARAGE_FEET): number {
  const f = feet > 0 ? feet : GARAGE_FEET;
  return Math.max(1, Math.round((yards * 3) / f));
}

/** "1-2-3 × 3 ladders", "15 min · sets of 5", "3 × 6 lengths", "Two hands · 3 × 10"
 *  — a block's sets for its week; other schemes as schemeLabel. */
export function weekSchemeLabel(
  s: Scheme,
  program: Program,
  week: number,
  garageFeet: number = GARAGE_FEET,
  ladderStep?: number,
): string {
  const test = weekIntent(program, week) === "TEST";
  const i = (week - 1) % 4;
  if (s.kind === "LADDER") {
    if (test) return s.cap ? "2 × 3 easy, then a heavy 3" : "2 × 3 easy, then a new 5-rep max";
    const [n, top] = LADDER_WEEKS[ladderIndex(ladderStep, week)];
    return `${Array.from({ length: top }, (_, k) => k + 1).join("-")} × ${s.cap ? Math.min(s.cap, n) : n} ladders`;
  }
  if (s.kind === "DENSITY") return test ? "10 min · easy" : `${s.minutes} min · sets of 5`;
  if (s.kind === "CARRY") {
    const [trips, yd] = test ? [2, 40] : CARRY_WEEKS[i];
    return `${trips} × ${lengthsFor(yd, garageFeet)} lengths${test ? " · heavier" : ""}`;
  }
  if (s.kind === "CLUBS") {
    if (test) return "A short flow · 3 rounds";
    const c = CLUB_WEEKS[i];
    return c.hands === 2 ? `Two hands · ${c.sets} × ${c.reps}` : `One hand · ${c.sets} × ${c.reps} a side`;
  }
  return schemeLabel(s);
}

/** Targets for Odd squad's block kinds; null for any other scheme. */
function oddTargets(input: {
  program: Program;
  week: number;
  scheme: Scheme;
  unit: string;
  lower?: boolean;
  trainingMax?: number | null;
  last: readonly LastSet[];
  lastEasy?: boolean;
  garageFeet?: number;
  firstTotal?: { weight: number | null; reps: number } | null;
  ladderStep?: number;
  intent: Intent;
  up: (w: number, step: number) => number;
  load: (w: number) => number;
}): TargetSet[] | null {
  const { scheme, week, last, intent, up, load } = input;
  const i = (week - 1) % 4;
  const step = stepFor(input.lower, input.unit);
  const weights = last.map((x) => x.weight ?? 0).filter((w) => w > 0);
  const heaviest = weights.length ? Math.max(...weights) : null;

  if (scheme.kind === "LADDER") {
    // The weight you can do about 5 times (set as the training max), else
    // last time's. Bodyweight (pull-ups): reps only.
    const weight = input.trainingMax ?? heaviest;
    if (intent === "TEST") {
      const easy = weight != null ? load(weight * 0.8) : null;
      const best = Math.max(0, ...last.map((x) => x.reps ?? 0));
      const top: TargetSet =
        weight == null
          ? { weight: null, reps: Math.max(5, best + 1), top: true }
          : { weight: up(weight, step), reps: scheme.cap ? 3 : 5, top: true };
      return [{ weight: easy, reps: 3 }, { weight: easy, reps: 3 }, top];
    }
    const [n, rungs] = LADDER_WEEKS[ladderIndex(input.ladderStep, week)];
    const ladders = scheme.cap ? Math.min(scheme.cap, n) : n;
    const out: TargetSet[] = [];
    for (let l = 0; l < ladders; l++) for (let k = 1; k <= rungs; k++) out.push({ weight, reps: k });
    return out;
  }

  if (scheme.kind === "DENSITY") {
    // Sets of 5 at last time's weight, one set more than last time (week 1:
    // six to start). 20% more reps than the block's first time at this
    // weight moves it up a step. Week 5: 10 minutes, easy.
    const lastSets = last.filter((x) => (x.reps ?? 0) > 0);
    const total = lastSets.reduce((n, x) => n + (x.reps ?? 0), 0);
    let weight = heaviest;
    let sets = lastSets.length ? Math.min(20, lastSets.length + 1) : 6;
    const first = input.firstTotal;
    if (
      weight != null &&
      intent !== "LIGHT" &&
      ((first && first.reps > 0 && first.weight === weight && total >= first.reps * 1.2) || input.lastEasy)
    ) {
      const next = up(weight, step);
      if (next > weight) {
        weight = next;
        sets = Math.max(4, lastSets.length);
      }
    }
    if (intent === "LIGHT") sets = Math.max(3, Math.round((lastSets.length || 6) * (10 / scheme.minutes)));
    return Array.from({ length: sets }, () => ({ weight, reps: 5 }));
  }

  if (scheme.kind === "CARRY") {
    const light = intent === "LIGHT";
    const [trips, yd] = light ? [2, 40] : CARRY_WEEKS[i];
    const weight = heaviest != null && light ? up(heaviest, step) : heaviest;
    const reps = lengthsFor(yd, input.garageFeet);
    return Array.from({ length: trips }, () => ({ weight, reps }));
  }

  if (scheme.kind === "CLUBS") {
    if (intent === "LIGHT") return Array.from({ length: 3 }, () => ({ weight: heaviest, reps: 6 }));
    const c = CLUB_WEEKS[i];
    return Array.from({ length: c.sets }, () => ({ weight: heaviest, reps: c.reps }));
  }
  return null;
}

/**
 * A weight for `setCount` sets of `reps`, from the best set in `sets`
 * (v0.632, v0.633). Its estimated max (Epley: weight × (1 + reps / 30)) gives the most
 * you could do once for these reps (max ÷ (1 + reps / 30)); every set after
 * the first costs a little more, so that's taken down 5% a set (to at most
 * 30% off; v0.633, 4% asked a little too much), then rounded down to a
 * loadable weight. From 165 × 3: 100 for 5 × 10 (about 55% of the max), 115
 * for 3 × 10, 115 for 5 × 5. Null with nothing to go by.
 */
export function weightForReps(sets: readonly LastSet[], reps: number, unit: string, setCount = 1): number | null {
  let max = 0;
  for (const s of sets) {
    if (!s.weight || s.weight <= 0 || !s.reps || s.reps <= 0) continue;
    max = Math.max(max, s.weight * (1 + Math.min(s.reps, 12) / 30));
  }
  if (max <= 0) return null;
  const inc = unit === "kg" ? 2.5 : 5;
  const volume = Math.max(0.7, 1 - 0.05 * Math.max(1, setCount));
  const w = Math.floor((max / (1 + reps / 30)) * volume / inc) * inc;
  return w > 0 ? w : null;
}

/** Training max from a recent top weight: 90%, rounded to a loadable weight. */
export function trainingMaxFrom(top: number, unit: string): number {
  return roundLoad(top * 0.9, unit);
}

/** The end-of-block raise: one step per lift (10 lb lower, 5 lb upper).
 *  The default for each lift on the end-of-cycle pop-up. */
export function raisedMaxes(
  maxes: Record<string, number>,
  lowerIds: ReadonlySet<string>,
  unit: string,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, w] of Object.entries(maxes)) out[id] = w + stepFor(lowerIds.has(id), unit);
  return out;
}

// --- What's next at the end of a cycle (v0.748) ---------------------------------

/** A main lift's suggestion for the next cycle: how much to raise it (0 holds
 *  it) and why, in a few words. */
export type LiftCheck = { suggest: number; reason: string };

/**
 * A 5/3/1-style lift (a wave): the last "+" set of the cycle's last heavy
 * week. 2 or more reps raises it by its step; 1 rep, or a week that felt too
 * hard, holds it; nothing logged holds it too.
 */
export function waveCheck(
  plusReps: number | null,
  step: number,
  tooHard = false,
  /** v0.754: the + set's asked-for reps and 10% of the training max. Fewer
   *  reps than asked is a miss: the max drops by that much. */
  miss?: { asked: number; drop: number },
): LiftCheck {
  if (plusReps == null) return { suggest: 0, reason: "No + set logged" };
  const reps = `+ set: ${plusReps} ${plusReps === 1 ? "rep" : "reps"}`;
  if (miss && miss.drop > 0 && plusReps < miss.asked) return { suggest: -miss.drop, reason: `${reps}, missed` };
  if (tooHard) return { suggest: 0, reason: `${reps}, felt too hard` };
  return plusReps >= 2 ? { suggest: step, reason: reps } : { suggest: 0, reason: reps };
}

/** An Odd squad lift (ladders): every ladder done raises the 5-rep weight. */
export function ladderCheck(step: number, finalStep: number): LiftCheck {
  return finalStep >= 3 ? { suggest: step, reason: "Every ladder done" } : { suggest: 0, reason: "Ladders not all done" };
}

/** The cycle's last heavy week: the last week that isn't light or a test. */
export function lastHeavyWeek(program: Program): number {
  for (let w = program.weeks; w >= 1; w--) if (!program.lightWeeks.includes(w) && !program.testWeeks.includes(w)) return w;
  return program.weeks;
}

/** A harder program to try when a cycle felt easy (by key), or none. */
export const HARDER: Readonly<Record<string, string>> = {
  "get-moving": "sets-of-ten",
  maintain: "sets-of-ten",
  "sets-of-ten": "full-body-3",
  "full-body-3": "wendler-531",
  "wendler-beginners": "wendler-531",
  "stronglifts-5x5": "wendler-beginners",
  "starting-strength": "wendler-beginners",
  "wendler-531": "wendler-bbb",
  "wave-loading": "wendler-bbb",
};

/** Easy enough to suggest something harder: 5 or more answers, 70% Easy. */
export function feltEasy(efforts: readonly (string | null)[]): boolean {
  const said = efforts.filter((e): e is string => !!e);
  return said.length >= 5 && said.filter((e) => e === "EASY").length / said.length >= 0.7;
}
