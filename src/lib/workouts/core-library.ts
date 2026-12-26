/**
 * Core days (v0.637): ready-made core workouts, a person's own, and the
 * rotation a Core plan entry runs through. Pure — core-run.ts does the
 * database work.
 *
 * Each workout covers the core's jobs (research summary in DECISIONS.md):
 * resisting arching (fallouts, hollow holds), resisting twisting (Pallof
 * press, one-sided carries), resisting side-bending (side plank, suitcase
 * carry), bending forward under load (leg raises, crunches) and rotating
 * with power (med-ball throws, slams). Every movement says how it's logged:
 * reps, a timed hold, or a weight with reps. A carry's "reps" are yards walked.
 *
 * The Marine Corps PFT plank (1:10 to pass, 3:45 for full marks) is the
 * monthly test: done first, fresh, on the first core day of the month, and
 * the week's workout follows as usual.
 */
import { LIBRARY, nameKey } from "@/lib/workouts/library";
import { PFT_PLANK_MAX_SEC, PFT_PLANK_MIN_SEC } from "@/lib/workouts/heat";
import { addDays } from "@/lib/dates";
import { clockText } from "@/lib/workouts/timer";
import { pyramidSide, pyramidSideText } from "@/lib/workouts/pyramid";

/** How a movement is logged in a core workout. */
export type CoreKind = "REPS" | "TIME" | "WEIGHT";
export const CORE_KINDS: readonly CoreKind[] = ["REPS", "TIME", "WEIGHT"];
export const CORE_KIND_LABEL: Record<CoreKind, string> = { REPS: "Reps", TIME: "Hold", WEIGHT: "Weight" };

export type CoreMove = {
  name: string;
  /** A person's own workout points at their pool movement. */
  poolExerciseId?: string | null;
  kind: CoreKind;
  sets: number;
  /** Reps (REPS, WEIGHT) or seconds (TIME). */
  min: number;
  max: number;
  /** Pyramid holds (v0.888): the rungs (6-4-2), a set each, every rep a
   *  `hold`-second hold, done round by round with the workout's others. */
  pyramid?: number[];
  hold?: number;
};

export type CoreWorkout = {
  /** "lib:<key>" for the library's, else the person's own id. */
  id: string;
  name: string;
  minutes: number;
  /** "No equipment", "Pull-up bar"… */
  gear: string;
  moves: CoreMove[];
  mine: boolean;
  /** "arms" for an Arms workout (v0.651), "iso" for Isometric (v0.661),
   *  "endurance" for a circuit and "carry" for a carry finisher (v0.754);
   *  absent means Core. */
  kind?: "arms" | "iso" | "endurance" | "carry" | "splits" | "stretch";
  /** The order it's done in (v0.893): "pairs" — each two movements in turn,
   *  a set of one then a set of the other; "circuit" — every movement once
   *  per round, round after round. Absent: one movement's sets, then the next. */
  flow?: WorkoutFlow;
};

export type WorkoutFlow = "pairs" | "circuit";

export const CORE_LIB_PREFIX = "lib:";

type M = [name: string, kind: CoreKind, sets: number, min: number, max: number];
const moves = (list: M[]): CoreMove[] => list.map(([name, kind, sets, min, max]) => ({ name, kind, sets, min, max }));
const lib = (key: string, name: string, minutes: number, gear: string, list: M[]): CoreWorkout => ({
  id: CORE_LIB_PREFIX + key,
  name,
  minutes,
  gear,
  moves: moves(list),
  mine: false,
});

/** Which library workouts go in pairs or circuits (v0.893, owner). Heavy
 *  barbell stays straight sets: its curl and close-grip bench are far apart
 *  in weight, and heavy fives want full rest. */
const FLOW: Record<string, WorkoutFlow> = {
  [CORE_LIB_PREFIX + "situps"]: "circuit",
  [CORE_LIB_PREFIX + "arms-ez"]: "pairs",
  [CORE_LIB_PREFIX + "arms-db"]: "pairs",
  [CORE_LIB_PREFIX + "arms-bodyweight"]: "pairs",
  [CORE_LIB_PREFIX + "arms-kb"]: "pairs",
  [CORE_LIB_PREFIX + "arms-preacher"]: "pairs",
  [CORE_LIB_PREFIX + "arms-21s"]: "pairs",
  [CORE_LIB_PREFIX + "end-db"]: "circuit",
  [CORE_LIB_PREFIX + "end-carry-hold"]: "circuit",
  [CORE_LIB_PREFIX + "end-bw100"]: "circuit",
  [CORE_LIB_PREFIX + "carry-medley"]: "circuit",
};
const withFlow = (w: CoreWorkout): CoreWorkout => (FLOW[w.id] ? { ...w, flow: FLOW[w.id] } : w);

export const CORE_LIBRARY: readonly CoreWorkout[] = [
  lib("strength", "Core strength", 25, "TRX, kettlebell, pull-up bar, back extension chair", [
    ["TRX fallout", "REPS", 3, 8, 12],
    ["Hanging leg raise", "REPS", 3, 8, 12],
    ["Suitcase carry", "WEIGHT", 4, 40, 40],
    ["Side plank", "TIME", 4, 30, 60],
    ["Weighted back extension", "WEIGHT", 3, 8, 12],
  ]),
  lib("rotation", "Rotation and power", 20, "Med ball, slam ball, TRX, kettlebell", [
    ["Rotational throw", "WEIGHT", 4, 6, 8],
    ["Rotational slam", "WEIGHT", 3, 8, 10],
    ["TRX Pallof press", "REPS", 3, 10, 12],
    ["Kettlebell windmill", "WEIGHT", 3, 5, 8],
    ["TRX pike", "REPS", 3, 8, 12],
  ]),
  lib("bodyweight", "Bodyweight core", 15, "No equipment", [
    ["Reverse crunch", "REPS", 3, 12, 15],
    ["Bicycle crunch", "REPS", 3, 20, 30],
    ["V-up", "REPS", 3, 8, 12],
    ["Flutter kick", "REPS", 3, 20, 30],
    ["Hollow hold", "TIME", 3, 20, 40],
    ["Side plank", "TIME", 2, 30, 45],
  ]),
  lib("hanging", "Hanging core", 15, "Pull-up bar", [
    ["Hanging knee raise", "REPS", 3, 10, 15],
    ["Hanging leg raise", "REPS", 3, 6, 10],
    ["Toes-to-bar", "REPS", 3, 5, 8],
    ["Hollow hold", "TIME", 3, 30, 45],
  ]),
  lib("kettlebell", "Kettlebell core", 20, "Kettlebells", [
    ["Turkish get-up", "WEIGHT", 3, 2, 3],
    ["Kettlebell windmill", "WEIGHT", 3, 5, 8],
    ["Overhead carry", "WEIGHT", 4, 40, 40],
    ["Suitcase carry", "WEIGHT", 4, 40, 40],
  ]),
  lib("situps", "Sit-up and crunch circuit", 12, "No equipment", [
    ["Sit-up", "REPS", 3, 20, 25],
    ["Crunch", "REPS", 3, 20, 30],
    ["Reverse crunch", "REPS", 3, 15, 20],
    ["Bicycle crunch", "REPS", 3, 20, 30],
    ["Dead bug", "REPS", 3, 12, 16],
  ]),
  lib("slam-clubs", "Slam ball and clubs", 15, "Slam ball, clubs", [
    ["Rotational slam", "WEIGHT", 3, 8, 10],
    ["Ball slam", "WEIGHT", 3, 10, 15],
    ["Club swipe", "WEIGHT", 3, 8, 10],
    ["Russian twist", "WEIGHT", 3, 20, 30],
  ]),
  // McGill's way (v0.888): 10-second holds in a 6-4-2 pyramid, round by
  // round — every movement at 6, then at 4, then at 2 — moving up a rep a
  // rung, never longer holds. The side plank and bird dog are each side.
  {
    ...lib("mcgill", "McGill Big 3", 15, "No equipment", []),
    moves: ["McGill curl-up", "Side plank", "Bird dog"].map((name) => ({
      name,
      kind: "REPS" as const,
      sets: 3,
      min: 6,
      max: 6,
      pyramid: [6, 4, 2],
      hold: 10,
    })),
  },
].map(withFlow);

/**
 * Arms days (v0.651): the same rotation as Core, its own workouts. Biceps and
 * triceps with the home gym — barbell, EZ bar, dumbbells (and the bench's
 * preacher pad), kettlebells, TRX, pull-up bar, a dip bar and belt.
 */
export const ARMS_LIBRARY: readonly CoreWorkout[] = ([
  lib("arms-ez", "EZ bar classic", 30, "EZ bar, dumbbell, bench", [
    ["EZ bar curl", "WEIGHT", 4, 8, 10],
    ["EZ bar skull crusher", "WEIGHT", 4, 8, 10],
    ["EZ bar preacher curl", "WEIGHT", 3, 10, 12],
    ["Overhead triceps extension", "WEIGHT", 3, 10, 12],
  ]),
  lib("arms-db", "Dumbbell pump", 25, "Dumbbells", [
    ["Dumbbell curl", "WEIGHT", 3, 10, 12],
    ["Overhead triceps extension", "WEIGHT", 3, 10, 12],
    ["Hammer curl", "WEIGHT", 3, 10, 12],
    ["Triceps kickback", "WEIGHT", 3, 12, 15],
  ]),
  lib("arms-heavy", "Heavy barbell", 30, "Barbell, bench, pull-up bar, dip bar", [
    ["Barbell curl", "WEIGHT", 5, 5, 5],
    ["Close-grip bench press", "WEIGHT", 5, 5, 5],
    ["Chin-up", "REPS", 3, 5, 10],
    ["Weighted dip", "WEIGHT", 3, 5, 8],
  ]),
  lib("arms-bodyweight", "TRX and bodyweight", 20, "TRX, pull-up bar, dip bar", [
    ["TRX biceps curl", "REPS", 3, 12, 15],
    ["TRX triceps extension", "REPS", 3, 12, 15],
    ["Chin-up", "REPS", 3, 6, 12],
    ["Dip", "REPS", 3, 8, 15],
  ]),
  lib("arms-kb", "Kettlebell arms", 20, "Kettlebells", [
    ["Kettlebell curl", "WEIGHT", 3, 10, 12],
    ["Kettlebell overhead extension", "WEIGHT", 3, 10, 12],
    ["Hammer curl", "WEIGHT", 3, 10, 12],
    ["Diamond push-up", "REPS", 3, 10, 15],
  ]),
  lib("arms-preacher", "Preacher and dips", 25, "Dumbbells, bench, dip bar", [
    // Four rounds of both (v0.904.1, owner): they alternate set by set.
    ["Dumbbell preacher curl", "WEIGHT", 4, 8, 12],
    ["Weighted dip", "WEIGHT", 4, 6, 10],
    ["Concentration curl", "WEIGHT", 3, 10, 12],
    ["EZ bar skull crusher", "WEIGHT", 3, 10, 12],
  ]),
  lib("arms-21s", "21s and burnouts", 20, "EZ bar, dumbbells, bench", [
    ["EZ bar curl", "WEIGHT", 3, 21, 21],
    ["EZ bar skull crusher", "WEIGHT", 3, 10, 12],
    ["Bench dip", "REPS", 2, 15, 25],
    ["Hammer curl", "WEIGHT", 2, 12, 20],
  ]),
] as CoreWorkout[]).map((w) => withFlow({ ...w, kind: "arms" as const }));

/**
 * Isometric days (v0.661): the same rotation, every movement a timed hold.
 * Holds build strength where the joint is held, with little wear, so they
 * sit well beside lifting and Core days. Each range is the seconds to work
 * up to before the hold gets longer.
 */
export const ISO_LIBRARY: readonly CoreWorkout[] = ([
  lib("iso-legs", "Legs and hips", 15, "Wall, bench", [
    ["Wall sit", "TIME", 3, 30, 60],
    ["Split squat hold", "TIME", 4, 20, 40],
    ["Glute bridge hold", "TIME", 3, 30, 60],
    ["Copenhagen plank", "TIME", 4, 15, 30],
  ]),
  lib("iso-upper", "Hang and press", 15, "Pull-up bar", [
    ["Dead hang", "TIME", 3, 20, 45],
    ["Push-up hold", "TIME", 3, 20, 45],
    ["Chin-up hold", "TIME", 3, 10, 30],
    ["Hollow hold", "TIME", 3, 20, 40],
  ]),
  lib("iso-rack", "Rack pulls and holds", 15, "Barbell and rack, dumbbells", [
    ["Mid-thigh pull hold", "TIME", 5, 6, 10],
    ["Farmer hold", "TIME", 3, 30, 60],
    ["Side plank", "TIME", 4, 30, 45],
    ["Horse stance", "TIME", 3, 30, 60],
  ]),
  lib("iso-skater", "Skater holds", 15, "Bench", [
    ["Horse stance", "TIME", 3, 30, 60],
    ["Lateral lunge hold", "TIME", 4, 20, 40],
    ["Copenhagen plank", "TIME", 4, 15, 30],
    ["Single-leg glute bridge hold", "TIME", 4, 20, 40],
  ]),
  lib("iso-grip", "Grip and shoulders", 15, "Pull-up bar, kettlebells, dumbbells, plates", [
    ["Dead hang", "TIME", 3, 20, 45],
    ["Farmer hold", "TIME", 3, 30, 60],
    ["Overhead kettlebell hold", "TIME", 4, 20, 40],
    ["Plate pinch hold", "TIME", 3, 20, 40],
  ]),
  // v0.797: built from the four holds added in v0.796. Doses follow the
  // sources: wall ankle stretches (3 × 20–30 s), heel-press bridge holds
  // (2–3 × 10–30 s), the Copenhagen programme (2 sets a side), subscapularis
  // lift-off holds (about 10 s). Reverse Nordics are studied as reps, not
  // holds, so that one is kept short.
  lib("iso-knee", "Knees, hamstrings and shoulders", 15, "Wall, bench", [
    ["Knee to wall hold", "TIME", 6, 20, 30],
    ["Hamstring press hold", "TIME", 3, 10, 30],
    ["Reverse Nordic hold", "TIME", 3, 10, 20],
    ["Copenhagen plank", "TIME", 4, 15, 30],
    ["Gerber lift-off hold", "TIME", 6, 10, 15],
  ]),
  lib("iso-full", "Full-body holds", 15, "Wall, pull-up bar", [
    ["Wall sit", "TIME", 2, 45, 90],
    ["Push-up hold", "TIME", 2, 30, 60],
    ["Dead hang", "TIME", 2, 30, 60],
    ["Hollow hold", "TIME", 2, 30, 45],
    ["Glute bridge hold", "TIME", 2, 45, 90],
  ]),
] as CoreWorkout[]).map((w) => ({ ...w, kind: "iso" as const }));

/** What a rotation day trains (v0.651): Core (the default), Arms, or
 *  Isometric holds (v0.661). */
/**
 * Endurance circuits (v0.754): muscular endurance built as a workout of its
 * own (high reps, long holds, carries), counted toward the endurance heart.
 * A set or two of high reps on a lift day never is.
 */
export const ENDURANCE_LIBRARY: readonly CoreWorkout[] = ([
  lib("end-db", "High-rep dumbbell circuit", 25, "Dumbbells, kettlebell", [
    ["Dumbbell thruster", "WEIGHT", 4, 15, 20],
    ["Dumbbell bench press", "WEIGHT", 4, 15, 20],
    ["Goblet squat", "WEIGHT", 4, 15, 20],
    ["Push-up", "REPS", 4, 15, 25],
  ]),
  lib("end-carry-hold", "Carry and hold ladder", 20, "Dumbbells, wall, pull-up bar", [
    // Three even rounds (v0.904.2, owner: movements together have even sets).
    ["Farmer carry", "WEIGHT", 3, 40, 60],
    ["Wall sit", "TIME", 3, 45, 90],
    ["Dead hang", "TIME", 3, 30, 60],
  ]),
  lib("end-bw100", "Bodyweight 100s", 20, "No equipment", [
    ["Air squat", "REPS", 5, 20, 25],
    ["Push-up", "REPS", 5, 15, 20],
    ["Burpee", "REPS", 5, 8, 12],
  ]),
  lib("end-swing", "Kettlebell swing EMOM", 20, "Kettlebell", [["Kettlebell swing", "WEIGHT", 20, 15, 20]]),
] as CoreWorkout[]).map((w) => withFlow({ ...w, kind: "endurance" as const }));

/** Carry finishers (v0.754) for the end of a lift day. A carry's reps are
 *  yards walked. */
export const CARRY_LIBRARY: readonly CoreWorkout[] = ([
  lib("carry-farmer", "Farmer carry finisher", 8, "Dumbbells or kettlebells", [["Farmer carry", "WEIGHT", 3, 40, 60]]),
  lib("carry-medley", "Carry medley", 10, "Dumbbells or kettlebells", [
    ["Suitcase carry", "WEIGHT", 2, 40, 40],
    ["Front rack carry", "WEIGHT", 2, 40, 40],
    ["Overhead carry", "WEIGHT", 2, 40, 40],
  ]),
] as CoreWorkout[]).map((w) => withFlow({ ...w, kind: "carry" as const }));

/**
 * Goalie splits (v0.843): sessions, not a rotation of choices. A week holds
 * two long sessions (contract-relax at depth, then end-range strength; the
 * two alternate so each week has both) and short practice on most other
 * days (the split positions only, after that day's workout), with Sunday-like
 * rest days left alone. Research (claude/stretching-plan.md): regular
 * exposure five or more days a week, about 10 minutes per area a week, static
 * and contract-relax both work, and strength through the range builds range
 * too. Holds and reps are ranges: reach the top on every set, then go a
 * little deeper or heavier, like lifting.
 */
export const SPLITS_LIBRARY: readonly CoreWorkout[] = ([
  lib("splits-long-a", "Long: contract-relax", 30, "Blocks or books, bench, kettlebell", [
    ["Middle split contract-relax", "TIME", 3, 60, 90],
    ["Front split contract-relax", "TIME", 4, 60, 90],
    ["Couch stretch", "TIME", 2, 45, 60],
    ["Cossack squat", "WEIGHT", 3, 6, 10],
    ["Copenhagen plank", "TIME", 4, 15, 30],
    ["Horse stance", "TIME", 2, 30, 60],
    ["90/90 hip lift-off", "REPS", 2, 5, 8],
  ]),
  lib("splits-long-b", "Long: loaded", 30, "Blocks or books, bench, dumbbells", [
    ["Middle split hold", "TIME", 3, 45, 90],
    ["Front split hold", "TIME", 4, 45, 90],
    ["Pancake good morning", "WEIGHT", 3, 8, 12],
    ["Copenhagen adduction", "REPS", 4, 4, 10],
    ["Side-lying hip adduction", "REPS", 4, 10, 15],
    ["Seated knee drops", "REPS", 2, 8, 12],
  ]),
  lib("splits-short", "Split holds", 10, "Blocks or books", [
    ["Middle split hold", "TIME", 2, 45, 90],
    ["Front split hold", "TIME", 4, 45, 90],
    ["Frog stretch", "TIME", 1, 60, 90],
  ]),
  lib("splits-middle", "Middle split holds", 8, "Blocks or books", [
    ["Middle split hold", "TIME", 2, 60, 90],
    ["Frog stretch", "TIME", 2, 45, 60],
    ["Butterfly stretch", "TIME", 1, 60, 90],
  ]),
] as CoreWorkout[]).map((w) => ({ ...w, kind: "splits" as const }));

/**
 * General stretching (v0.844): ten-minute routines a stretching day rotates
 * through, each hold timed. Research (claude/stretching-plan.md): gains come
 * from regular exposure; past about 4 minutes per area in a session adds
 * little, and about 10 minutes per area a week is enough, so each routine
 * keeps every area under that. On a Goalie splits day the rotation leaves
 * out the hip routines (stretch-plan.ts).
 */
export const STRETCH_ROTATION_LIBRARY: readonly CoreWorkout[] = ([
  lib("stretch-upper", "Upper back and shoulders", 10, "Door frame", [
    ["Doorway chest stretch", "TIME", 2, 30, 45],
    ["Cross-body shoulder stretch", "TIME", 2, 30, 45],
    ["Sleeper stretch", "TIME", 2, 30, 45],
    ["Child's pose lat stretch", "TIME", 2, 30, 45],
    ["Thread the needle", "TIME", 2, 30, 45],
  ]),
  lib("stretch-lower-legs", "Calves and quads", 10, "A wall", [
    ["Calf stretch", "TIME", 4, 30, 45],
    ["Soleus stretch", "TIME", 2, 30, 45],
    ["Standing quad stretch", "TIME", 4, 30, 45],
  ]),
  lib("stretch-hamstrings", "Hamstrings and low back", 10, "A step or bench", [
    ["Standing hamstring stretch", "TIME", 4, 30, 45],
    ["Seated forward fold", "TIME", 1, 45, 60],
    ["Knees to chest", "TIME", 1, 45, 60],
    ["Supine twist", "TIME", 2, 30, 45],
  ]),
  lib("stretch-hips", "Hips and glutes", 10, "No equipment", [
    ["Pigeon stretch", "TIME", 2, 45, 60],
    ["Figure-four stretch", "TIME", 2, 30, 45],
    ["Hip flexor stretch", "TIME", 2, 45, 60],
    ["Butterfly stretch", "TIME", 1, 45, 60],
    ["Supine twist", "TIME", 2, 30, 45],
  ]),
  lib("stretch-hockey", "Hockey legs", 10, "A wall", [
    ["Hip flexor stretch", "TIME", 2, 45, 60],
    ["Couch stretch", "TIME", 2, 30, 45],
    ["Frog stretch", "TIME", 1, 45, 60],
    ["Calf stretch", "TIME", 2, 30, 45],
    ["Standing hamstring stretch", "TIME", 2, 30, 45],
  ]),
  lib("stretch-full", "Full body", 12, "Door frame", [
    ["Doorway chest stretch", "TIME", 1, 30, 45],
    ["Child's pose lat stretch", "TIME", 2, 30, 45],
    ["Standing hamstring stretch", "TIME", 2, 30, 45],
    ["Hip flexor stretch", "TIME", 2, 30, 45],
    ["Figure-four stretch", "TIME", 2, 30, 45],
    ["Calf stretch", "TIME", 2, 30, 45],
  ]),
  lib("stretch-desk", "Desk reset", 8, "Door frame", [
    ["Neck side stretch", "TIME", 2, 30, 45],
    ["Doorway chest stretch", "TIME", 2, 30, 45],
    ["Thread the needle", "TIME", 2, 30, 45],
    ["Child's pose lat stretch", "TIME", 1, 30, 45],
  ]),
] as CoreWorkout[]).map((w) => ({ ...w, kind: "stretch" as const }));

export type RotationKind = "core" | "arms" | "iso" | "endurance" | "carry" | "splits" | "stretch";
export const rotationKindOf = (v: unknown): RotationKind =>
  v === "arms"
    ? "arms"
    : v === "iso"
      ? "iso"
      : v === "endurance"
        ? "endurance"
        : v === "carry"
          ? "carry"
          : v === "splits"
            ? "splits"
            : v === "stretch"
              ? "stretch"
              : "core";
export const rotationLibrary = (kind: RotationKind): readonly CoreWorkout[] =>
  kind === "splits"
    ? SPLITS_LIBRARY
    : kind === "stretch"
    ? STRETCH_ROTATION_LIBRARY
    : kind === "arms"
    ? ARMS_LIBRARY
    : kind === "iso"
      ? ISO_LIBRARY
      : kind === "endurance"
        ? ENDURANCE_LIBRARY
        : kind === "carry"
          ? CARRY_LIBRARY
          : CORE_LIBRARY;
/** "Core" / "Arms" / "Isometric" / "Endurance" / "Carries": the day's name
 *  (and Core's and Arms' muscle group). */
export const rotationLabel = (kind: RotationKind) =>
  kind === "arms"
    ? "Arms"
    : kind === "iso"
      ? "Isometric"
      : kind === "endurance"
        ? "Endurance"
        : kind === "carry"
          ? "Carries"
          : kind === "splits"
            ? "Splits"
            : kind === "stretch"
              ? "Stretching"
              : "Core";
/** The kind as stored on a workout or day: absent for Core. */
export const kindTag = (kind: RotationKind): { kind?: Exclude<RotationKind, "core"> } => (kind === "core" ? {} : { kind });
/** Kinds with a monthly test: Core's plank, Isometric's three holds. */
export const hasRotationTest = (kind: RotationKind) => kind === "core" || kind === "iso";

export function libraryCoreWorkout(id: string | null | undefined): CoreWorkout | null {
  return (
    CORE_LIBRARY.find((w) => w.id === id) ??
    ARMS_LIBRARY.find((w) => w.id === id) ??
    ISO_LIBRARY.find((w) => w.id === id) ??
    ENDURANCE_LIBRARY.find((w) => w.id === id) ??
    CARRY_LIBRARY.find((w) => w.id === id) ??
    SPLITS_LIBRARY.find((w) => w.id === id) ??
    STRETCH_ROTATION_LIBRARY.find((w) => w.id === id) ??
    null
  );
}

/** The monthly test: one max plank, scored on the PFT. */
export const PLANK_TEST: CoreMove = {
  name: "Plank",
  kind: "TIME",
  sets: 1,
  min: PFT_PLANK_MIN_SEC,
  max: PFT_PLANK_MAX_SEC,
};

/**
 * Isometric's monthly test (v0.661): three max holds that work different
 * parts — legs, grip and shoulders, chest and arms. No plank: Core days
 * already test it, and both can fall on the same day.
 */
export const ISO_TEST: readonly CoreMove[] = [
  { name: "Wall sit", kind: "TIME", sets: 1, min: 60, max: 300 },
  { name: "Dead hang", kind: "TIME", sets: 1, min: 30, max: 180 },
  { name: "Push-up hold", kind: "TIME", sets: 1, min: 30, max: 180 },
];

/** The month's test for a kind: the plank (Core), three holds (Isometric), none (Arms). */
export const testMovesFor = (kind: RotationKind): readonly CoreMove[] =>
  kind === "core" ? [PLANK_TEST] : kind === "iso" ? ISO_TEST : [];

/** The library entry for a movement name, for adding it to the pool. */
export function libraryKeyFor(name: string): string | null {
  const k = nameKey(name);
  return LIBRARY.find((e) => nameKey(e.name) === k)?.key ?? null;
}

/** A move's set scheme, as plan entries store it (programs.ts). */
export function coreScheme(m: CoreMove): string {
  if (m.pyramid?.length) return `pyramid:${m.pyramid.join("-")}x${m.hold ?? 10}`;
  if (m.kind === "TIME") return `hold:${m.sets}x${m.min}-${m.max}`;
  return m.min === m.max ? `same:${m.sets}x${m.min}` : `range:${m.sets}x${m.min}-${m.max}`;
}

export function coreMetric(m: CoreMove): "REPS" | "DURATION" | "WEIGHT" {
  if (m.pyramid?.length) return "REPS";
  if (m.kind === "TIME") return "DURATION";
  // A move done with a ball or a bell takes its weight too (v0.676.1), even
  // in an own workout saved as reps only.
  if (m.kind === "REPS" && LIBRARY.find((e) => nameKey(e.name) === nameKey(m.name))?.metric === "WEIGHT") return "WEIGHT";
  return m.kind;
}


/**
 * A movement done one side at a time, a set per side (v0.642): a side plank,
 * a one-handed carry. Its sets come in pairs, so both sides get the same
 * work, and its timer switches sides.
 */
export const switchesSides = (name: string) =>
  /side plank|suitcase|overhead carry|overhead kettlebell hold|waiter|single[- ]arm|one[- ]arm|copenhagen|split squat hold|lateral lunge hold|single[- ]leg glute bridge hold|knee to wall hold|lift-off hold|front split|couch stretch|side-lying hip adduction|cross-body shoulder|sleeper stretch|thread the needle|neck side stretch|calf stretch|soleus stretch|standing quad|standing hamstring|pigeon stretch|figure-four|hip flexor stretch|supine twist/i.test(
    name,
  );

/**
 * A movement that works both sides inside each set (v0.834): a windmill or a
 * Turkish get-up done on one side then the other, a Pallof press, a
 * rotational throw, a concentration curl. Its target says "each side"; its
 * sets aren't split by side the way `switchesSides` movements are. v0.876.8:
 * also a rotational slam, side bend, thoracic rotation, dead bug, lunges,
 * step-ups, the single-leg bridge and deadlift, and one-club mills, swipes,
 * raises and presses (v0.876.10), whose reps are counted a side (owner:
 * lunges per leg), as they're usually written. The Clubs scheme's own
 * moves (shield cast, front swing) say "a side" in their one-hand weeks.
 */
export const worksEachSide = (name: string) =>
  !switchesSides(name) &&
  /windmill|turkish get[- ]?up|pallof|rotational (throw|slam)|concentration curl|cossack|90\/90 hip lift-off|side bend|thoracic rotation|dead bug|club (mill|swipe|front raise|torch press)|\blunges?\b|step[- ]ups?\b|single[- ]leg (glute bridge|kettlebell deadlift|deadlift|rdl)/i.test(name);

/** "3 × 8–12", "3 × 0:30–0:45", "1 × 1:10–3:45", "3 × 40 yd" (a carry). */
export function coreMoveLabel(m: CoreMove): string {
  if (m.pyramid?.length) {
    const side = pyramidSideText(pyramidSide(m.name));
    return `${m.pyramid.join("-")} · ${m.hold ?? 10} s holds${side ? ` ${side}` : ""}`;
  }
  const f = m.kind === "TIME" ? clockText : String;
  const base = m.min === m.max ? `${m.sets} × ${f(m.min)}` : `${m.sets} × ${f(m.min)}–${f(m.max)}`;
  if (m.kind === "WEIGHT" && /\bcarry\b|farmer/i.test(m.name)) return `${base} yd`;
  return worksEachSide(m.name) ? `${base} each side` : base;
}

/** Clean moves sent from an editor: known kinds, sane numbers, at most 12. */
export function cleanCoreMoves(raw: unknown): CoreMove[] {
  if (!Array.isArray(raw)) return [];
  const out: CoreMove[] = [];
  for (const r of raw.slice(0, 12)) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const name = typeof o.name === "string" ? o.name.trim().slice(0, 60) : "";
    const kind = CORE_KINDS.includes(o.kind as CoreKind) ? (o.kind as CoreKind) : null;
    const int = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : NaN);
    const sets = int(o.sets);
    let min = int(o.min);
    let max = int(o.max);
    if (!name || !kind || !(sets >= 1 && sets <= 10)) continue;
    if (!(min >= 1)) continue;
    if (!(max >= min)) max = min;
    const cap = kind === "TIME" ? 600 : 100;
    if (min > cap || max > cap) continue;
    if (kind === "TIME" && min < 5) min = 5;
    out.push({
      name,
      kind,
      // A set per side: always pairs.
      sets: switchesSides(name) && sets % 2 === 1 ? Math.min(10, sets + 1) : sets,
      min,
      max: Math.max(min, max),
      poolExerciseId: typeof o.poolExerciseId === "string" && o.poolExerciseId ? o.poolExerciseId : null,
    });
  }
  return out;
}

/** A Core plan entry's rotation and where it is. */
export type CoreDay = {
  /** Workout ids in order ("lib:<key>" or the person's own). */
  rotation: string[];
  /** The monthly plank test on the first core day of the month. */
  test: boolean;
  /** Position in the rotation of the workout now planned. */
  at: number;
  /** The day the current workout was put in place (YYYY-MM-DD). */
  since: string;
  /** The month ("YYYY-MM") the plank test was last done. */
  testedMonth: string | null;
  /** Whether the current plan includes the test. */
  withTest: boolean;
  /** 2 once stored by v0.644+ (moves on a week after the log, not the day after). */
  v?: number;
  /** "arms" for an Arms day (v0.651), "iso" for Isometric (v0.661),
   *  "endurance" or "carry" (v0.754); absent means Core. */
  kind?: Exclude<RotationKind, "core">;
};

export function cleanCoreDay(raw: unknown, todayISO: string): CoreDay | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const rotation = Array.isArray(o.rotation)
    ? [...new Set(o.rotation.filter((x): x is string => typeof x === "string" && !!x))].slice(0, 12)
    : [];
  if (rotation.length === 0) return null;
  const at = typeof o.at === "number" && Number.isInteger(o.at) && o.at >= 0 ? o.at % rotation.length : 0;
  const iso = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
  return {
    rotation,
    test: o.test !== false,
    at,
    since: iso(o.since) ?? todayISO,
    testedMonth: typeof o.testedMonth === "string" && /^\d{4}-\d{2}$/.test(o.testedMonth) ? o.testedMonth : null,
    withTest: o.withTest === true,
    ...(o.v === 2 ? { v: 2 } : {}),
    ...kindTag(rotationKindOf(o.kind)),
  };
}

/** The ISO day `n` days after `iso`. */
/**
 * Move a core day on (v0.637). The workout in place moves to the next on
 * the next core day after it was logged (v0.644 — a week later; it used to be
 * the day after, which left the logged day showing a workout not done), so a
 * missed week repeats it rather than skipping it.
 * The plank test goes in on the first core day of a month it wasn't done.
 *
 * `loggedOn`: days (before today or not) its movements were logged on, since
 * it was put in place.
 */
export function stepCoreDay(day: CoreDay, loggedOn: readonly string[], todayISO: string): CoreDay {
  let next = { ...day };
  // A log moves the rotation on when its weekday comes round again (v0.644):
  // until then the day it was logged keeps showing the workout that was done.
  const done = loggedOn.filter((d) => d >= day.since && addDays(d, 7) <= todayISO).sort();
  if (done.length > 0) {
    const when = done[0];
    next = {
      ...next,
      at: (day.at + 1) % day.rotation.length,
      since: addDays(when, 7),
      testedMonth: day.withTest ? when.slice(0, 7) : day.testedMonth,
    };
  }
  next.at = next.at % next.rotation.length;
  next.withTest = next.test && next.testedMonth !== todayISO.slice(0, 7);
  return next;
}

/** The moves a core day plans: the test first when it's due (the plank, or
 *  Isometric's three holds), each movement once. */
export function coreDayMoves(workout: CoreWorkout | null, withTest: boolean, kind: RotationKind = "core"): CoreMove[] {
  const out: CoreMove[] = [];
  const seen = new Set<string>();
  for (const m of [...(withTest ? testMovesFor(kind) : []), ...(workout?.moves ?? [])]) {
    const k = m.poolExerciseId ?? nameKey(m.name);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(m);
  }
  return out;
}

/** How many of a day's first movements are the month's test (0 when it isn't due). */
export const testCountFor = (day: { withTest?: boolean; kind?: string } | null | undefined): number =>
  day?.withTest ? testMovesFor(rotationKindOf(day.kind)).length : 0;

/** The test card's name on the day. */
export const testTitleFor = (kind: RotationKind) => (kind === "iso" ? "Monthly test" : "Plank test");

/** The plan entry's name: "Core · Hanging core", "Arms · EZ bar classic". */
export const coreDayName = (workout: CoreWorkout | null, kind: RotationKind = "core") =>
  workout ? `${rotationLabel(kind)} · ${workout.name}`.slice(0, 40) : rotationLabel(kind);

/**
 * How many workouts on from the one in place a rotation day ahead is
 * (v0.815.3), counting on each being done in turn: a week a step, from the
 * day the one in place was logged on (its weekday, since it went in place),
 * else from its next weekday from today. `loggedOn` may hold any weekday.
 */
export function rotationStepsAhead(dayISO: string, loggedOn: readonly string[], todayISO: string): number {
  const wd = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();
  const dow = wd(dayISO);
  const logged = loggedOn.filter((d) => wd(d) === dow && d <= todayISO).sort();
  let base = logged[logged.length - 1] ?? todayISO;
  if (!logged.length) while (wd(base) !== dow) base = addDays(base, 1);
  return Math.max(0, Math.round((Date.parse(`${dayISO}T12:00:00Z`) - Date.parse(`${base}T12:00:00Z`)) / (7 * 86_400_000)));
}

/**
 * A rotation entry seen on a past day (v0.828.1). The entry is rewritten in
 * place, so on the 1st of a month it picks up that month's test while the
 * workout last logged is still in place (the rotation moves on a week after
 * its log). Read back for a day in an earlier month, that test was never part
 * of the day: drop it, so a finished day doesn't turn overdue.
 */
export function withoutLaterTest<E>(
  core: { withTest?: boolean; kind?: string } | null | undefined,
  exercises: E[],
  dayISO: string,
  todayISO: string,
): { exercises: E[]; dropped: boolean } {
  const n = testCountFor(core);
  if (n === 0 || dayISO.slice(0, 7) === todayISO.slice(0, 7)) return { exercises, dropped: false };
  return { exercises: exercises.slice(n), dropped: true };
}

/** A rotation day's flow from its plan name, "Arms · EZ bar classic" (v0.893):
 *  the library workout's, else straight sets. */
export function flowFor(title: string): WorkoutFlow | null {
  // "<kind> · <workout>" (rotationLabel), the kind being one word.
  const m = /^[A-Za-z]+ \u00b7 (.+)$/.exec(title.trim());
  const name = (m ? m[1] : title).trim();
  const all = [...CORE_LIBRARY, ...ARMS_LIBRARY, ...ENDURANCE_LIBRARY, ...CARRY_LIBRARY];
  return all.find((w) => w.name === name)?.flow ?? null;
}

export type FlowStep = { move: number; set: number };

/**
 * The order a flow's sets are done in (v0.893), given each movement's set
 * count. Pairs: movements 1+2, then 3+4 …, alternating a set of each (a
 * longer one finishes on its own); circuit: every movement once a round.
 * Straight: each movement's sets in turn.
 */
export function flowOrder(flow: WorkoutFlow | null, counts: number[]): { steps: FlowStep[]; groups: number[][] } {
  const idx = counts.map((_, i) => i);
  const groups =
    flow === "pairs"
      ? idx.filter((i) => i % 2 === 0).map((i) => idx.slice(i, i + 2))
      : flow === "circuit"
        ? [idx]
        : idx.map((i) => [i]);
  const steps: FlowStep[] = [];
  for (const g of groups) {
    const rounds = Math.max(0, ...g.map((i) => counts[i]));
    for (let set = 0; set < rounds; set++) for (const move of g) if (set < counts[move]) steps.push({ move, set });
  }
  return { steps, groups };
}
