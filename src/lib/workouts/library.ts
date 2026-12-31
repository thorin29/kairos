/**
 * The starting library: general movements with how they're logged, their type
 * (squat, hinge, push…), the equipment they need, bodyweight ladders and a
 * short "how to". Reviewed in the "Workout Library for Review" doc (v0.613).
 *
 * Merging only adds and tags: a movement already in the pool under the same
 * name (ignoring case, plurals and hyphens) in the same category gets the tags
 * and how-to it's missing; nothing is renamed and nothing is removed. Each
 * entry's `key` is stable, so later library versions only add.
 */
import type { MuscleGroup, WorkoutCategory, Metric } from "@/lib/workouts/catalog";

export const PATTERNS = ["SQUAT", "HINGE", "PUSH", "PULL", "CARRY", "CORE", "CONDITIONING", "MOBILITY"] as const;
export type Pattern = (typeof PATTERNS)[number];
export const PATTERN_LABEL: Record<Pattern, string> = {
  SQUAT: "Squat",
  HINGE: "Hinge",
  PUSH: "Push",
  PULL: "Pull",
  CARRY: "Carry",
  CORE: "Core",
  CONDITIONING: "Conditioning",
  MOBILITY: "Mobility",
};

/**
 * A movement's type from its name alone, for one with no tag and no library
 * match ("Sandbag lunge" → SQUAT) (v0.625). The first rule that fits wins, so
 * a leg curl is a hinge and a leg press a squat. Null when nothing fits.
 */
const GUESSES: [RegExp, Pattern][] = [
  [/dead\s*lift|\brdl\b|good\s*morning|hip\s*thrust|bridge|swing|back\s*extension|hyperextension|(leg|hamstring)\s*curl|pull[\s-]*through/i, "HINGE"],
  [/lunge|squat|step[\s-]*up|leg\s*press|split\s*squat/i, "SQUAT"],
  [/plank|sit[\s-]*up|crunch|leg\s*raise|\bab\b|\babs\b|ab\s*wheel|roll[\s-]*out|hollow/i, "CORE"],
  [/\brows?\b|pull|chin|pulldown/i, "PULL"],
  [/press|push[\s-]*up|\bdips?\b|bench/i, "PUSH"],
];
export function guessPattern(name: string): Pattern | null {
  for (const [re, p] of GUESSES) if (re.test(name)) return p;
  return null;
}

/** A plate on hand (v0.867): its kind, weight and how many pairs. Fractional
 *  plates are only for a max test's last attempts, never everyday loading. */
export type PlateKind = "bumper" | "steel" | "change" | "fractional";
export type PlateStock = { kind: PlateKind; weight: number; pairs: number };
/** A bar on hand (v0.867): the calculator offers exactly these. */
export type BarStock = { label: string; weight: number; ez: boolean };

/** Household equipment, with the weights or sizes on hand (Admin edits these). */
export type EquipmentItem = {
  key: string;
  label: string;
  have: boolean;
  sizes: number[];
  unit: "lb" | "kg" | "in" | "";
  /** Bells (v0.867): how many of each size, by size; unset = enough. */
  counts?: Record<string, number>;
  /** The "plates" item (v0.867). */
  plates?: PlateStock[];
  /** "barbell" and "ez_bar" (v0.867). */
  bars?: BarStock[];
};

/** Plate weights by kind (lb) the calculator can draw (v0.867). */
export const PLATE_WEIGHTS: Record<PlateKind, number[]> = {
  bumper: [55, 45, 35, 25, 15, 10],
  steel: [45, 35, 25, 10, 5, 2.5],
  change: [10, 5, 2.5, 1.25],
  fractional: [1, 0.75, 0.5, 0.25],
};
export const PLATE_KIND_LABEL: Record<PlateKind, string> = {
  bumper: "Bumper",
  steel: "Steel",
  change: "Change",
  fractional: "Fractional",
};

/** Gear with no sizes (v0.867): what "Add gear" offers, by the key the
 *  movement library uses. */
export const GEAR_CATALOG: { key: string; label: string }[] = [
  { key: "pullup_bar", label: "Pull-up bar" },
  { key: "dip_bar", label: "Dip bar" },
  { key: "trx", label: "TRX" },
  { key: "rings", label: "Gymnastic rings" },
  { key: "bench", label: "Bench" },
  { key: "rack", label: "Squat rack" },
  { key: "back_ext", label: "Back extension chair" },
  { key: "bands", label: "Resistance bands" },
  { key: "landmine", label: "Landmine" },
  { key: "ab_wheel", label: "Ab wheel" },
  { key: "jump_rope", label: "Jump rope" },
  { key: "rower", label: "Concept2 rower" },
  // USMC HITT's gear (v0.902): with these, its cards' own exercises replace the stand-ins.
  { key: "foam_roller", label: "Foam roller" },
  { key: "cones", label: "Cones" },
  { key: "agility_ladder", label: "Agility ladder" },
  { key: "hurdles", label: "Hurdles" },
  { key: "battle_rope", label: "Battle rope" },
  { key: "ammo_can", label: "Ammo can (30 lb)" },
  { key: "sled", label: "Sled" },
  { key: "tire", label: "Tire" },
];

/** Bells, balls and loads with sizes (v0.867): the Equipment page's sections. */
export const SIZED_KEYS = ["dumbbells", "kettlebells", "clubs", "sandbags", "med_balls", "rubber_balls", "slam_ball", "boxes"] as const;

export const DEFAULT_EQUIPMENT: EquipmentItem[] = [
  { key: "barbell", label: "Barbells", have: true, sizes: [], unit: "lb", bars: [{ label: "Olympic barbell", weight: 45, ez: false }] },
  { key: "ez_bar", label: "EZ bar", have: true, sizes: [], unit: "lb", bars: [{ label: "EZ bar", weight: 19, ez: true }] },
  { key: "plates", label: "Plates", have: true, sizes: [], unit: "lb", plates: [] },
  { key: "dumbbells", label: "Dumbbells", have: true, sizes: [5, 10, 20, 30, 40, 50], unit: "lb" },
  { key: "kettlebells", label: "Kettlebells", have: true, sizes: [5, 15, 18, 26, 30, 35, 45, 53, 62], unit: "lb" },
  { key: "clubs", label: "Steel clubs", have: true, sizes: [5, 15, 25, 35], unit: "lb" },
  { key: "sandbags", label: "Sandbags", have: true, sizes: [60, 80], unit: "lb" },
  { key: "med_balls", label: "Wall balls (soft)", have: true, sizes: [4, 6, 10, 18], unit: "lb" },
  { key: "rubber_balls", label: "Rubber medicine balls (bounce)", have: false, sizes: [], unit: "lb" },
  { key: "slam_ball", label: "Slam balls (no bounce)", have: true, sizes: [30], unit: "lb" },
  { key: "boxes", label: "Plyo boxes", have: true, sizes: [6, 12, 18], unit: "in" },
  { key: "trx", label: "TRX", have: true, sizes: [], unit: "" },
  { key: "pullup_bar", label: "Pull-up bar", have: true, sizes: [], unit: "" },
  { key: "back_ext", label: "Back extension chair", have: true, sizes: [], unit: "" },
  { key: "rower", label: "Concept2 rower", have: true, sizes: [], unit: "" },
  { key: "jump_rope", label: "Jump rope", have: true, sizes: [], unit: "" },
  // PHAT's band stand-ins (v0.903).
  { key: "bands", label: "Resistance bands", have: false, sizes: [], unit: "" },
];

export type LibraryMovement = {
  key: string;
  name: string;
  category: WorkoutCategory;
  muscleGroup: MuscleGroup | null;
  pattern: Pattern;
  /** Equipment keys; empty = bodyweight. */
  equipment: string[];
  metric: Metric;
  /** A bodyweight progression and its step (1 = easiest). */
  ladder?: [string, number];
  about: string;
};

type Short = [
  name: string,
  group: MuscleGroup | null,
  pattern: Pattern,
  equipment: string,
  metric: "W" | "R" | "T",
  about: string,
  ladder?: [string, number],
];

const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** A movement renamed after it reached the pool keeps its first key, so it's
 *  the same pool movement, history and all (v0.891). */
const KEPT_KEYS: Record<string, string> = { "Gerber lift-off hold": "arm-lift-off-hold" };
const METRIC: Record<"W" | "R" | "T", Metric> = { W: "WEIGHT", R: "REPS", T: "DURATION" };
const build = (category: WorkoutCategory, rows: Short[]): LibraryMovement[] =>
  rows.map(([name, group, pattern, equipment, metric, about, ladder]) => ({
    key: KEPT_KEYS[name] ?? key(name),
    name,
    category,
    muscleGroup: group,
    pattern,
    equipment: equipment ? equipment.split(",") : [],
    metric: METRIC[metric],
    ladder,
    about,
  }));

const STRENGTH: Short[] = [
  // Barbell
  ["Back squat", "LEGS", "SQUAT", "barbell", "W", "Bar on the upper back, feet shoulder-width. Sit down and back until hips are below knees, then stand up driving through the whole foot."],
  ["Front squat", "LEGS", "SQUAT", "barbell", "W", "Bar across the front of the shoulders, elbows high. Squat down keeping the chest up, then stand."],
  ["Box squat", "LEGS", "SQUAT", "barbell,boxes", "W", "Back squat down to sit briefly on a box behind you, stay tight, then stand up."],
  ["Barbell lunge", "LEGS", "SQUAT", "barbell", "W", "Bar on the back. Step forward, lower the back knee toward the floor, push back up. Alternate legs."],
  ["Deadlift", "DEADLIFT", "HINGE", "barbell", "W", "Bar over mid-foot. Hinge to grip it, flat back, then stand up pushing the floor away. Lower it the same way."],
  ["Romanian deadlift", "DEADLIFT", "HINGE", "barbell", "W", "Stand holding the bar. Push the hips back with soft knees until you feel the hamstrings, then stand. The bar stays close."],
  ["Sumo deadlift", "DEADLIFT", "HINGE", "barbell", "W", "Wide stance, hands inside the knees. Chest up, push the knees out and stand up with the bar."],
  ["Good morning", "LEGS", "HINGE", "barbell", "W", "Bar on the back. Push the hips back and tip the chest forward with a flat back, then stand. Keep it light."],
  // End-range strength for the splits (v0.843).
  ["Cossack squat", "LEGS", "SQUAT", "kettlebells", "W", "Wide stance; sit into one hip with the other leg straight, toes up, a kettlebell at the chest. Each side. Bodyweight to start."],
  ["Pancake good morning", "LEGS", "HINGE", "dumbbells", "W", "Sit with the legs wide and straight, a light dumbbell at the chest. Hinge forward with a long back, then sit up tall."],
  ["Copenhagen adduction", "LEGS", "CORE", "", "R", "Side plank with the top leg on a bench (knee on it to start, foot for harder). Lower the hips to the floor and lift back up. One side per set, switching each set."],
  ["Side-lying hip adduction", "LEGS", "CORE", "", "R", "Lie on your side, top foot planted in front. Lift the bottom leg straight up and lower slowly. One side per set, switching each set."],
  ["Hip thrust", "LEGS", "HINGE", "barbell", "W", "Upper back on a bench, bar across the hips. Drive the hips up until level with the shoulders, squeeze, lower."],
  ["Bench press", "CHEST", "PUSH", "barbell", "W", "Lie on the bench, feet planted. Lower the bar to mid-chest, then press it back up over the shoulders."],
  ["Wide-grip bench press", "CHEST", "PUSH", "barbell", "W", "Bench press with hands well outside the shoulders, inside the 81 cm rings. Shorter press, more chest and shoulder. Lower to mid-chest."],
  ["Incline bench press", "CHEST", "PUSH", "barbell", "W", "Bench press on a bench tilted up. Lower to the upper chest, press back up."],
  ["Decline bench press", "CHEST", "PUSH", "barbell", "W", "Bench press on a bench tilted down. Lower to the lower chest, press back up."],
  ["Close-grip bench press", "ARMS", "PUSH", "barbell", "W", "Bench press with hands shoulder-width, elbows close to the body. Works the triceps."],
  ["Overhead press", "SHOULDERS", "PUSH", "barbell", "W", "Bar at the shoulders. Squeeze glutes and press it straight overhead, moving the head back out of the way."],
  ["Push press", "SHOULDERS", "PUSH", "barbell", "W", "Overhead press with a quick knee dip and drive to start the bar moving."],
  ["Bent over row", "BACK", "PULL", "barbell", "W", "Hinge forward, flat back. Pull the bar to the lower ribs, lower it with control."],
  ["Pendlay row", "BACK", "PULL", "barbell", "W", "Bent over row from the floor each rep: back flat, pull hard to the chest, set it down."],
  ["Barbell shrug", "BACK", "PULL", "barbell", "W", "Hold the bar at the hips, shrug the shoulders straight up to the ears, lower slowly."],
  ["Barbell curl", "ARMS", "PULL", "barbell", "W", "Elbows at the sides, curl the bar to the shoulders, lower slowly."],
  ["Power clean", "FULL_BODY", "HINGE", "barbell", "W", "From the floor, pull the bar fast, jump and shrug, drop under to catch it on the shoulders in a quarter squat."],
  ["Hang clean", "FULL_BODY", "HINGE", "barbell", "W", "Power clean starting with the bar at the thighs instead of the floor."],
  ["Thruster", "FULL_BODY", "SQUAT", "barbell", "W", "Front squat, and as you stand use the drive to press the bar overhead in one move."],
  // Arnold split and PHAT (v0.903)
  ["Stiff-legged deadlift", "DEADLIFT", "HINGE", "barbell", "W", "Legs nearly straight, hinge with a flat back and lower the bar along the legs as far as the hamstrings allow, then stand."],
  ["Standing calf raise", "LEGS", "SQUAT", "barbell", "W", "Bar on the back, balls of the feet on a plate or step. Rise as high as you can, pause, lower all the way."],
  ["Lying triceps extension", "ARMS", "PUSH", "barbell", "W", "Lie on a bench, bar over the chest with a narrow grip. Bend only the elbows to bring the bar to the forehead, press back up."],
  ["Barbell wrist curl", "ARMS", "PULL", "barbell", "W", "Forearms on the thighs or a bench, palms up. Let the bar roll to the fingers, curl the wrists up."],
  ["Barbell wrist extension", "ARMS", "PULL", "barbell", "W", "Forearms on the thighs or a bench, palms down. Lower the bar with the wrists, then raise the knuckles up."],
  ["Upright row", "SHOULDERS", "PULL", "barbell", "W", "Hands a little narrower than the shoulders. Pull the bar up the body to the lower chest, elbows leading, lower it."],
  ["Spider curl", "ARMS", "PULL", "dumbbells", "W", "Chest down on an incline bench, arms hanging straight. Curl the dumbbells up without swinging, lower all the way."],
  ["Incline dumbbell fly", "CHEST", "PUSH", "dumbbells", "W", "On an incline bench, dumbbells over the chest, arms slightly bent. Open wide until you feel the stretch, bring them back."],
  ["Single-leg dumbbell calf raise", "LEGS", "SQUAT", "dumbbells", "W", "One foot on a step, a dumbbell in that hand, a hand on the wall. Rise as high as you can, lower all the way. One side, then the other."],
  ["Seated dumbbell calf raise", "LEGS", "SQUAT", "dumbbells", "W", "Sit on a bench, balls of the feet on a plate, dumbbells on the knees. Raise the heels as high as you can, lower all the way."],
  ["EZ bar overhead extension", "ARMS", "PUSH", "ez_bar", "W", "Stand holding the bar overhead with a narrow grip. Lower it behind the head bending only the elbows, press back up."],
  ["Band pushdown", "ARMS", "PUSH", "bands", "R", "Band anchored high. Elbows at the sides, push the band down until the arms are straight, back up slowly."],
  ["Band lat pulldown", "BACK", "PULL", "bands,pullup_bar", "R", "Band over the pull-up bar, kneel below it. Pull the hands down to the chest, elbows to the sides, back up slowly."],
  ["Sissy squat", "LEGS", "SQUAT", "", "R", "Hold something for balance. Rise on the toes and lean back as the knees go forward and down, then stand. A leg-extension stand-in."],
  // EZ bar
  ["EZ bar curl", "ARMS", "PULL", "ez_bar", "W", "Hold the angled grips, elbows at the sides, curl up, lower slowly."],
  ["EZ bar skull crusher", "ARMS", "PUSH", "ez_bar", "W", "Lie on a bench, bar over the chest. Bend only the elbows to lower it to the forehead, then straighten."],
  ["EZ bar preacher curl", "ARMS", "PULL", "ez_bar", "W", "Upper arms on a preacher pad or incline bench, curl the bar up, lower all the way."],
  // Dumbbells
  ["Dumbbell bench press", "CHEST", "PUSH", "dumbbells", "W", "Lie on a bench with a dumbbell in each hand at the chest, press up until arms are straight."],
  ["Incline dumbbell press", "CHEST", "PUSH", "dumbbells", "W", "Dumbbell press on a bench tilted up."],
  ["Dumbbell fly", "CHEST", "PUSH", "dumbbells", "W", "Lie with dumbbells over the chest, arms slightly bent. Open wide to a stretch, then hug them back together."],
  ["Dumbbell shoulder press", "SHOULDERS", "PUSH", "dumbbells", "W", "Dumbbells at the shoulders, press overhead, lower to the shoulders."],
  ["Arnold press", "SHOULDERS", "PUSH", "dumbbells", "W", "Start palms facing you at the shoulders, rotate them out as you press overhead."],
  ["Lateral raise", "SHOULDERS", "PUSH", "dumbbells", "W", "Arms at the sides, raise the dumbbells out to shoulder height with a slight bend, lower slowly."],
  ["Front raise", "SHOULDERS", "PUSH", "dumbbells", "W", "Raise the dumbbells straight in front to shoulder height, lower slowly."],
  ["Rear delt fly", "SHOULDERS", "PULL", "dumbbells", "W", "Hinge forward, raise the dumbbells out to the sides, squeezing the shoulder blades."],
  ["One-arm dumbbell row", "BACK", "PULL", "dumbbells", "W", "One hand and knee on a bench, row the dumbbell to the hip, lower it all the way."],
  ["Renegade row", "BACK", "PULL", "dumbbells", "W", "Push-up position on two dumbbells. Row one, set it down, row the other. Keep the hips still."],
  ["Dumbbell pullover", "BACK", "PULL", "dumbbells", "W", "Lie across a bench holding one dumbbell over the chest, lower it behind the head with long arms, pull it back."],
  ["Dumbbell shrug", "BACK", "PULL", "dumbbells", "W", "Dumbbells at the sides, shrug the shoulders up, lower slowly."],
  ["Dumbbell curl", "ARMS", "PULL", "dumbbells", "W", "Elbows at the sides, curl the dumbbells up, turning the palms up, lower slowly."],
  ["Hammer curl", "ARMS", "PULL", "dumbbells", "W", "Curl with palms facing each other the whole way."],
  ["Overhead triceps extension", "ARMS", "PUSH", "dumbbells", "W", "Hold one dumbbell overhead with both hands, lower it behind the head by bending the elbows, straighten."],
  ["Triceps kickback", "ARMS", "PUSH", "dumbbells", "W", "Hinge forward, upper arm by the side, straighten the elbow to kick the dumbbell back."],
  // Arms rotation (v0.651)
  ["Dumbbell preacher curl", "ARMS", "PULL", "dumbbells", "W", "Upper arm on the bench's preacher pad, curl the dumbbell up, lower all the way. One arm at a time or both."],
  ["Concentration curl", "ARMS", "PULL", "dumbbells", "W", "Seated, elbow braced on the inside of the thigh, curl the dumbbell up slowly, lower all the way."],
  ["Weighted dip", "ARMS", "PUSH", "dumbbells", "W", "Dip with a plate or dumbbell on a dip belt. Lower until the shoulders are below the elbows, press up. Log the added weight."],
  ["Kettlebell curl", "ARMS", "PULL", "kettlebells", "W", "Hold the kettlebell by the horns or the handle, elbows at the sides, curl up, lower slowly."],
  ["Kettlebell overhead extension", "ARMS", "PUSH", "kettlebells", "W", "Hold one kettlebell by the horns overhead, lower it behind the head by bending the elbows, straighten."],
  ["Dumbbell calf raise", "LEGS", "SQUAT", "dumbbells", "W", "Dumbbells at the sides, balls of the feet on a step. Rise as high as you can, pause, lower all the way."],
  ["Dumbbell lunge", "LEGS", "SQUAT", "dumbbells", "W", "Dumbbells at the sides. Step forward, lower the back knee, push back up."],
  ["Bulgarian split squat", "LEGS", "SQUAT", "dumbbells", "W", "Back foot on a bench, dumbbells at the sides. Lower straight down on the front leg, stand up."],
  ["Dumbbell step-up", "LEGS", "SQUAT", "dumbbells,boxes", "W", "Step up onto a box with one foot, stand tall, step down. Alternate or do one side at a time."],
  ["Dumbbell Romanian deadlift", "DEADLIFT", "HINGE", "dumbbells", "W", "Romanian deadlift holding dumbbells in front of the thighs."],
  ["Dumbbell thruster", "FULL_BODY", "SQUAT", "dumbbells", "W", "Dumbbells at the shoulders, squat, and press them overhead as you stand."],
  ["Dumbbell snatch", "FULL_BODY", "HINGE", "dumbbells", "W", "One dumbbell between the feet. Hinge, then drive up fast and punch it overhead in one move."],
  ["Farmer carry", "FULL_BODY", "CARRY", "dumbbells", "W", "Heavy dumbbell in each hand, walk tall with short steps. Log the weight and the distance."],
  // Kettlebells
  ["Kettlebell swing", "FULL_BODY", "HINGE", "kettlebells", "W", "Hike the bell back between the legs, then snap the hips forward to float it to chest height. Arms just guide it."],
  ["One-arm kettlebell swing", "FULL_BODY", "HINGE", "kettlebells", "W", "A swing holding the bell in one hand: hike it back, snap the hips, float it to chest height. Switch hands each set."],
  ["Goblet squat", "LEGS", "SQUAT", "kettlebells", "W", "Hold a bell at the chest by the horns, squat between the knees, stand up."],
  ["Kettlebell deadlift", "DEADLIFT", "HINGE", "kettlebells", "W", "Bell between the feet, hinge to grip it with a flat back, stand up."],
  ["Single-leg kettlebell deadlift", "DEADLIFT", "HINGE", "kettlebells", "W", "Bell in one hand, reach it toward the floor as the opposite leg lifts behind you, stand back up."],
  ["Kettlebell clean", "FULL_BODY", "HINGE", "kettlebells", "W", "Swing the bell back, then pull it up close and let it roll onto the forearm at the shoulder."],
  ["Kettlebell clean and press", "FULL_BODY", "PUSH", "kettlebells", "W", "Clean the bell to the shoulder, then press it overhead."],
  ["Kettlebell press", "SHOULDERS", "PUSH", "kettlebells", "W", "Bell racked at the shoulder, press it overhead, lower to the rack."],
  ["Kettlebell snatch", "FULL_BODY", "HINGE", "kettlebells", "W", "Swing back, drive the hips and pull the bell straight overhead, punching through at the top."],
  ["Kettlebell high pull", "BACK", "PULL", "kettlebells", "W", "Swing, and at the top pull the bell to the chest with the elbow high."],
  ["Kettlebell row", "BACK", "PULL", "kettlebells", "W", "Hinge forward, row the bell to the hip, lower it."],
  ["Turkish get-up", "FULL_BODY", "CORE", "kettlebells", "W", "Lie down holding the bell straight up. Stand up step by step keeping it overhead and your eyes on it, then reverse. Reps are each side."],
  ["Kettlebell windmill", "CORE", "CORE", "kettlebells", "W", "Bell overhead, feet angled. Push the hip out and slide the other hand down the leg, keeping the bell arm vertical."],
  ["Kettlebell halo", "SHOULDERS", "MOBILITY", "kettlebells", "W", "Hold a light bell upside down by the horns and circle it around the head. Change direction each set."],
  ["Front rack carry", "FULL_BODY", "CARRY", "kettlebells", "W", "Bells racked at the shoulders, walk tall. Log the weight and the distance."],
  ["Suitcase carry", "CORE", "CARRY", "kettlebells", "W", "One heavy bell in one hand, walk without leaning. One hand per set, switching each set. Log the weight and the distance."],
  ["Overhead carry", "CORE", "CARRY", "kettlebells", "W", "One bell locked out overhead, walk tall without leaning. One hand per set, switching each set. Log the weight and the distance."],
  // Steel clubs
  ["Club mill", "SHOULDERS", "MOBILITY", "clubs", "W", "Club behind the head, swing it around and down the front, then back over the other shoulder. Alternate sides."],
  ["Shield cast", "SHOULDERS", "MOBILITY", "clubs", "W", "Club upright at the chest, drop it behind one shoulder and bring it back round the other side to the chest."],
  ["Club swipe", "CORE", "CORE", "clubs", "W", "Club at the shoulder, swing it across and down like an axe, turning the hips, then back up. Both sides; the reps are for each side."],
  ["Club front raise", "SHOULDERS", "PUSH", "clubs", "W", "Hold the club by the handle, raise it in front to shoulder height with a straight arm."],
  ["Club torch press", "SHOULDERS", "PUSH", "clubs", "W", "Club held upright like a torch at the shoulder, press it overhead keeping it vertical."],
  ["Club order squat", "LEGS", "SQUAT", "clubs", "W", "Hold the club upright at the chest with both hands and squat."],
  // Sandbags
  ["Sandbag carry", "FULL_BODY", "CARRY", "sandbags", "W", "Hug the bag to the chest or carry it on a shoulder and walk. Log the weight and the distance."],
  ["Sandbag clean", "FULL_BODY", "HINGE", "sandbags", "W", "Bag on the floor, hinge to grab it, pull it into the lap, then stand and drive it up to the chest."],
  ["Sandbag squat", "LEGS", "SQUAT", "sandbags", "W", "Hug the bag at the chest and squat."],
  ["Sandbag over shoulder", "FULL_BODY", "HINGE", "sandbags", "W", "Lift the bag from the floor and throw it over one shoulder. Alternate sides."],
  // Odd squad (v0.732)
  ["Sandbag to shoulder", "FULL_BODY", "HINGE", "sandbags", "W", "Hinge, lap the bag, then stand and drive it up onto one shoulder. Set it down and alternate sides."],
  ["Sandbag floor press", "CHEST", "PUSH", "sandbags", "W", "Lie on the floor with the bag across the chest, press it up until the arms are straight, lower until the elbows touch."],
  ["Sandbag row", "BACK", "PULL", "sandbags", "W", "Hinge forward with a flat back, row the bag to the lower ribs by its handles, lower with control."],
  ["Shuttle carry", "FULL_BODY", "CARRY", "sandbags", "W", "Carry the bag down the garage and back, turning at each end. Reps are lengths."],
  ["Bear-hug hold", "FULL_BODY", "CARRY", "sandbags", "T", "Hug the bag high on the chest and stand tall. Log the weight and the time."],
  ["Double kettlebell floor press", "CHEST", "PUSH", "kettlebells", "W", "Lie on the floor, a bell in each hand at the chest, press both up, lower until the elbows touch."],
  ["Kettlebell reverse lunge", "LEGS", "SQUAT", "kettlebells", "W", "Bells racked at the shoulders, step back and lower the back knee, drive up through the front foot. Alternate legs."],
  ["Club front swing", "SHOULDERS", "MOBILITY", "clubs", "W", "Club in both hands, swing it down between the legs and up in front to shoulder height, arms long."],
  // TRX
  ["TRX row", "BACK", "PULL", "trx", "R", "Lean back holding the handles, body straight. Pull the chest to the hands. Walk the feet forward to make it harder.", ["row", 1]],
  ["TRX Y-raise", "SHOULDERS", "PULL", "trx", "R", "Lean back, arms straight, raise them into a Y overhead, lower with control."],
  ["TRX push-up", "CHEST", "PUSH", "trx", "R", "Hands in the handles, body straight, lower the chest between the hands and press back up."],
  ["TRX chest fly", "CHEST", "PUSH", "trx", "R", "Lean forward on the handles with arms straight, open them wide, then pull them back together."],
  ["TRX biceps curl", "ARMS", "PULL", "trx", "R", "Lean back, palms up, curl the body up toward the handles bending only the elbows."],
  ["TRX triceps extension", "ARMS", "PUSH", "trx", "R", "Lean forward, elbows bent by the head, straighten the arms to push the body back."],
  ["TRX assisted pistol squat", "LEGS", "SQUAT", "trx", "R", "Hold the handles, one leg out in front, squat down on the other and stand, using the straps as little as you can.", ["pistol", 1]],
  ["TRX hamstring curl", "LEGS", "HINGE", "trx", "R", "Lie on your back with heels in the foot cradles, lift the hips and curl the heels to the glutes."],
  ["TRX fallout", "CORE", "CORE", "trx", "R", "Lean on the handles in a plank, let the arms go forward overhead, pull back without bending at the hips."],
  ["TRX pike", "CORE", "CORE", "trx", "R", "Feet in the cradles in a push-up position, lift the hips up into a pike, lower back."],
  ["TRX Pallof press", "CORE", "CORE", "trx", "R", "Stand side-on to the anchor, both handles at the chest, leaning slightly into the strap. Press straight out, hold 2 seconds without turning, bring back. Reps are each side."],
  // Medicine ball and slam ball strength
  ["Chest pass", "CHEST", "PUSH", "med_balls", "W", "Ball at the chest, push it hard to a partner or a wall and catch it back."],
  ["Rotational throw", "CORE", "CORE", "med_balls", "W", "Side-on to a wall, turn away, then throw the ball into the wall with a fast turn of the hips. Both sides."],
  ["Sit-up throw", "CORE", "CORE", "med_balls", "W", "Sit-up holding the ball overhead, throw it to a partner or a wall at the top, catch and go down."],
  ["Rotational slam", "CORE", "CORE", "slam_ball", "W", "Lift the ball over one shoulder and slam it down outside the opposite foot. Alternate sides; the reps are for each side."],
  // Pull-up bar
  ["Dead hang", "BACK", "PULL", "pullup_bar", "T", "Hang from the bar with straight arms and active shoulders. Log the time.", ["pull-up", 1]],
  ["Scapular pull-up", "BACK", "PULL", "pullup_bar", "R", "From a hang, pull the shoulders down and back without bending the arms, then relax.", ["pull-up", 2]],
  ["Negative pull-up", "BACK", "PULL", "pullup_bar", "R", "Jump or step to the top with the chin over the bar, then lower as slowly as you can.", ["pull-up", 3]],
  ["Pull-up", "BACK", "PULL", "pullup_bar", "R", "Hang with palms facing away, pull until the chin is over the bar, lower all the way.", ["pull-up", 4]],
  ["Chin-up", "BACK", "PULL", "pullup_bar", "R", "Pull-up with palms facing you.", ["pull-up", 4]],
  ["Wide-grip pull-up", "BACK", "PULL", "pullup_bar", "R", "Pull-up with the hands well wider than the shoulders.", ["pull-up", 4]],
  ["Weighted pull-up", "BACK", "PULL", "pullup_bar,dumbbells", "W", "Pull-up with a dumbbell held between the feet or on a belt.", ["pull-up", 5]],
  ["Hanging knee raise", "CORE", "CORE", "pullup_bar", "R", "Hang from the bar and pull the knees to the chest without swinging.", ["hanging core", 1]],
  ["Hanging leg raise", "CORE", "CORE", "pullup_bar", "R", "Hang and lift straight legs to hip height or higher.", ["hanging core", 2]],
  ["Toes-to-bar", "CORE", "CORE", "pullup_bar", "R", "Hang and lift the feet all the way up to touch the bar.", ["hanging core", 3]],
  // Back extension chair
  ["Back extension", "BACK", "HINGE", "back_ext", "R", "Hips on the pad, lower the chest toward the floor with a flat back, lift up until in a straight line."],
  ["Weighted back extension", "BACK", "HINGE", "back_ext,dumbbells", "W", "Back extension holding a weight at the chest."],
  ["Hip extension", "LEGS", "HINGE", "back_ext", "R", "Pad lower so the hips can bend, keep the back flat and lift with the glutes and hamstrings."],
  ["Side bend", "CORE", "CORE", "back_ext", "R", "Lie on your side on the chair, lower the shoulder toward the floor and lift back up. Both sides."],
  ["Back extension hold", "CORE", "CORE", "back_ext", "T", "Hips on the pad, body in a straight line, arms crossed on the chest. Hold. Log the time."],
  // Bodyweight
  ["Incline push-up", "CHEST", "PUSH", "boxes", "R", "Hands on a box or bench, body straight, lower the chest to the edge and push up.", ["push-up", 1]],
  ["Push-up", "CHEST", "PUSH", "", "R", "Hands under the shoulders, body straight from head to heels, chest to the floor and push back up.", ["push-up", 2]],
  ["Decline push-up", "CHEST", "PUSH", "boxes", "R", "Push-up with the feet up on a box.", ["push-up", 3]],
  ["Diamond push-up", "ARMS", "PUSH", "", "R", "Push-up with the hands together under the chest, thumbs and fingers touching.", ["push-up", 4]],
  ["Bench dip", "ARMS", "PUSH", "", "R", "Hands on a bench behind you, legs out, lower by bending the elbows, push back up.", ["dip", 1]],
  ["Dip", "ARMS", "PUSH", "", "R", "On parallel bars or two sturdy chairs, lower until the shoulders are below the elbows, press up.", ["dip", 2]],
  ["Pike push-up", "SHOULDERS", "PUSH", "", "R", "Hips high in an upside-down V, lower the head toward the floor between the hands, press back up."],
  ["Air squat", "LEGS", "SQUAT", "", "R", "Feet shoulder-width, arms forward, squat until the hips are below the knees, stand.", ["squat", 1]],
  ["Jump squat", "LEGS", "SQUAT", "", "R", "Air squat, then jump as high as you can and land softly into the next one.", ["squat", 2]],
  ["Bodyweight lunge", "LEGS", "SQUAT", "", "R", "Step forward and lower the back knee toward the floor, push back up. Alternate legs."],
  ["Box step-up", "LEGS", "SQUAT", "boxes", "R", "Step onto a box with one foot and stand tall, step down. Alternate legs."],
  ["Wall sit", "LEGS", "SQUAT", "", "T", "Back flat on a wall, slide down until the thighs are level, hold. Log the time."],
  ["Glute bridge", "LEGS", "HINGE", "", "R", "On your back, knees bent, drive the hips up and squeeze, lower.", ["bridge", 1]],
  ["Single-leg glute bridge", "LEGS", "HINGE", "", "R", "Glute bridge with one leg lifted.", ["bridge", 2]],
  ["Superman", "BACK", "HINGE", "", "R", "Face down, lift the arms, chest and legs off the floor together, hold a second, lower."],
  ["Plank", "CORE", "CORE", "", "T", "On the forearms and toes, body straight, squeeze everything and hold. Log the time.", ["plank", 1]],
  ["Side plank", "CORE", "CORE", "", "T", "On one forearm and the side of the foot, hips up in a straight line. One side per set, switching each set.", ["plank", 2]],
  ["Hollow hold", "CORE", "CORE", "", "T", "On your back, press the low back down, lift the shoulders and legs a few inches and hold."],
  ["L-sit", "CORE", "CORE", "", "T", "Hands on the floor, parallel bars or chairs, lift the body and hold the legs straight out."],
  ["Sit-up", "CORE", "CORE", "", "R", "On your back, knees bent, sit all the way up, lower with control."],
  ["Russian twist", "CORE", "CORE", "", "W", "Sit leaning back with feet up, turn side to side touching the floor beside the hips. Each touch is a rep. Hold a ball, plate or dumbbell to make it harder; leave the weight blank without one."],
  ["Dead bug", "CORE", "CORE", "", "R", "On your back, arms and knees up. Lower the opposite arm and leg toward the floor, back flat, switch."],
  ["Bird dog", "CORE", "CORE", "", "R", "On hands and knees, reach the opposite arm and leg out long, hold a second, switch."],
  ["Crunch", "CORE", "CORE", "", "R", "On your back, knees bent, hands by the ears. Curl the shoulders off the floor, pause, lower."],
  ["Reverse crunch", "CORE", "CORE", "", "R", "On your back, knees bent and up. Curl the hips off the floor, bringing the knees toward the chest, lower slowly."],
  ["Bicycle crunch", "CORE", "CORE", "", "R", "On your back, hands by the ears. Bring one elbow toward the opposite knee as the other leg straightens, switch. Each side is a rep."],
  ["V-up", "CORE", "CORE", "", "R", "Lie flat, arms overhead. Lift the arms and straight legs together to touch the toes, lower with control."],
  ["Flutter kick", "CORE", "CORE", "", "R", "On your back, hands under the hips, legs straight and just off the floor. Kick them up and down in small, quick moves. Each four-count is a rep."],
  ["McGill curl-up", "CORE", "CORE", "", "R", "On your back, one knee bent, hands under the low back. Lift the head and shoulders just off the floor as one piece, hold 10 seconds, lower. Each hold is a rep."],
];

const CONDITIONING: Short[] = [
  ["Ball slam", "FULL_BODY", "CONDITIONING", "slam_ball", "W", "Lift the ball overhead on your toes and slam it into the floor as hard as you can. Squat to pick it up."],
  ["Over-shoulder toss", "FULL_BODY", "HINGE", "slam_ball", "W", "Pick the ball up from the floor and throw it back over one shoulder. Alternate sides."],
  ["Wall ball", "FULL_BODY", "SQUAT", "med_balls", "W", "Ball at the chest, squat, and as you stand throw it to a target high on the wall. Catch and go into the next squat."],
  ["Overhead throw", "FULL_BODY", "CONDITIONING", "med_balls", "W", "Ball overhead, throw it forward as far as you can, chase it, repeat."],
  ["Mountain climber", "FULL_BODY", "CONDITIONING", "", "R", "Push-up position, drive the knees to the chest one after the other, fast. Each knee is a rep."],
  ["Burpee", "FULL_BODY", "CONDITIONING", "", "R", "Drop the chest to the floor, push up, jump the feet in and jump up with a clap overhead."],
  ["Box jump", "LEGS", "SQUAT", "boxes", "R", "Swing the arms and jump onto the box, landing softly. Stand tall, step down."],
  ["Bear crawl", "FULL_BODY", "CARRY", "", "R", "On hands and toes with knees just off the floor, crawl forward. Reps are lengths."],
  ["Jump rope", "FULL_BODY", "CONDITIONING", "jump_rope", "T", "Small, quick hops on the balls of the feet, wrists turning the rope. Log the time."],
  ["Shuttle run", "LEGS", "CONDITIONING", "", "R", "Sprint to a line, touch it, sprint back. Each length is a rep."],
];

const MOBILITY: Short[] = [
  ["Inchworm", "FULL_BODY", "MOBILITY", "", "R", "From standing, walk the hands out to a push-up position, then walk the feet up to the hands."],
  ["World's greatest stretch", "FULL_BODY", "MOBILITY", "", "R", "Lunge forward, put the same-side elbow to the floor inside the foot, then rotate that arm to the ceiling. Both sides."],
  ["90/90 hip switch", "LEGS", "MOBILITY", "", "R", "Sit with both knees bent at 90 degrees to one side, then rotate the knees to the other side."],
  ["Cat-cow", "BACK", "MOBILITY", "", "R", "On hands and knees, round the back up, then let it sag and lift the chest."],
  ["Thoracic rotation", "BACK", "MOBILITY", "", "R", "On hands and knees, hand behind the head, rotate the elbow down and then up to the ceiling."],
  ["Hip flexor stretch", "LEGS", "MOBILITY", "", "T", "Half-kneeling, squeeze the back glute and shift forward until the front of the hip stretches. Hold each side."],
  ["Couch stretch", "LEGS", "MOBILITY", "", "T", "Back knee on the floor against a wall with the shin up the wall, front foot forward, sit tall. Hold each side."],
  ["Arm circles", "SHOULDERS", "MOBILITY", "", "R", "Arms out to the sides, small circles getting bigger, then reverse."],
  ["Leg swings", "LEGS", "MOBILITY", "", "R", "Hold a wall, swing one leg forward and back, then side to side. Both legs."],
];

/**
 * Goalie splits (v0.843): the split positions and the stretches around them,
 * logged as time (a contract-relax round is one set: relax 30 s, press 10 s
 * at about half effort, relax and sink 20 s), and active hip rotation done
 * under control, never forced.
 */
const SPLITS: Short[] = [
  ["Middle split contract-relax", "LEGS", "MOBILITY", "", "T", "Legs wide, hips square, hands or forearms on blocks or books. Relax into it 30 s, press the legs into the floor 10 s at about half effort, then relax and sink 20 s. One round per set."],
  ["Front split contract-relax", "LEGS", "MOBILITY", "", "T", "One leg forward, back knee down, hips square, hands on blocks. Relax 30 s, press the front heel and back knee into the floor 10 s at half effort, then relax and sink 20 s. One side per set, switching each set."],
  ["Middle split hold", "LEGS", "MOBILITY", "", "T", "Legs wide, toes up, hips square, hands on blocks. Go to a strong stretch, not pain, and breathe. A pinch at the front of the hip means back off."],
  ["Front split hold", "LEGS", "MOBILITY", "", "T", "One leg forward, back knee down or straight, hips square, hands on blocks. Strong stretch, not pain. One side per set, switching each set."],
  ["Frog stretch", "LEGS", "MOBILITY", "", "T", "On forearms and knees, knees wide, ankles in line with the knees. Rock the hips back slowly and hold."],
  ["Butterfly stretch", "LEGS", "MOBILITY", "", "T", "Soles together, heels in, sit tall and let the knees drop. Lean forward from the hips."],
  ["Seated knee drops", "LEGS", "MOBILITY", "", "R", "Sit with feet wide and knees bent. Let both knees drop slowly to one side, then the other, under control. Never force it."],
  ["90/90 hip lift-off", "LEGS", "MOBILITY", "", "R", "Sit in 90/90 and lift the back knee a little off the floor, then lower it, under control. Each side."],
];

/**
 * General stretching (v0.844): static holds for the areas a stretching day
 * rotates through, logged as time. One side per set where it says so.
 */
const STRETCH: Short[] = [
  ["Doorway chest stretch", "CHEST", "MOBILITY", "", "T", "Forearms on the door frame at shoulder height, step through until the chest opens. Ribs down, no arching."],
  ["Cross-body shoulder stretch", "SHOULDERS", "MOBILITY", "", "T", "Pull one straight arm across the chest just above the elbow. Shoulder down, away from the ear. One side per set, switching each set."],
  ["Sleeper stretch", "SHOULDERS", "MOBILITY", "", "T", "Lie on one side, that arm out in front with the elbow bent 90 degrees. Gently press the hand toward the floor. One side per set, switching each set."],
  ["Child's pose lat stretch", "BACK", "MOBILITY", "", "T", "Kneel and sit back on the heels, arms long in front. Walk both hands to one side to stretch the opposite lat, then the other."],
  ["Thread the needle", "BACK", "MOBILITY", "", "T", "On hands and knees, slide one arm under the body along the floor, shoulder and ear down, and hold. One side per set, switching each set."],
  ["Neck side stretch", "SHOULDERS", "MOBILITY", "", "T", "Sit tall, drop one ear toward the shoulder, the other shoulder down. A hand on the head adds a little. One side per set, switching each set."],
  ["Calf stretch", "LEGS", "MOBILITY", "", "T", "Hands on a wall, back leg straight with the heel down, lean in. One side per set, switching each set."],
  ["Soleus stretch", "LEGS", "MOBILITY", "", "T", "Calf stretch with the back knee bent, heel still down, sit the hips down. One side per set, switching each set."],
  ["Standing quad stretch", "LEGS", "MOBILITY", "", "T", "Hold one ankle behind you, knees together, squeeze the glute and tuck the hips. Hold a wall. One side per set, switching each set."],
  ["Standing hamstring stretch", "LEGS", "MOBILITY", "", "T", "Heel on a step or bench, leg straight, toes up. Hinge forward from the hips with a long back. One side per set, switching each set."],
  ["Seated forward fold", "LEGS", "MOBILITY", "", "T", "Sit with legs straight together, toes up, fold forward from the hips. Knees can bend a little."],
  ["Pigeon stretch", "LEGS", "MOBILITY", "", "T", "Front shin across, back leg long, hips square. Fold forward when it settles. One side per set, switching each set."],
  ["Figure-four stretch", "LEGS", "MOBILITY", "", "T", "On your back, one ankle over the other knee, pull the bottom leg in. One side per set, switching each set."],
  ["Knees to chest", "BACK", "MOBILITY", "", "T", "On your back, hug both knees in and let the low back round and relax."],
  ["Supine twist", "BACK", "MOBILITY", "", "T", "On your back, drop both bent knees to one side, shoulders flat, look the other way. One side per set, switching each set."],
];

/** Isometric holds (v0.661), for Isometric days. Logged as time. */
const ISOMETRIC: Short[] = [
  ["Split squat hold", "LEGS", "SQUAT", "", "T", "Split stance, lower until both knees are at 90 degrees and hold. One side per set, switching each set."],
  ["Lateral lunge hold", "LEGS", "SQUAT", "", "T", "Wide stance, sit into one hip with the other leg straight, chest up, hold. One side per set, switching each set."],
  ["Horse stance", "LEGS", "SQUAT", "", "T", "Wide stance, toes out, lower slowly with the torso tall and hold. Hold the wall or rack if needed."],
  ["Glute bridge hold", "LEGS", "HINGE", "", "T", "On your back, knees bent, drive the hips up, squeeze and hold."],
  ["Single-leg glute bridge hold", "LEGS", "HINGE", "", "T", "Glute bridge hold with one leg lifted. One side per set, switching each set."],
  ["Copenhagen plank", "LEGS", "CORE", "", "T", "Side plank with the top leg on a bench and the bottom leg free; knee on the bench to make it easier. One side per set, switching each set."],
  ["Push-up hold", "CHEST", "PUSH", "", "T", "Lower to halfway down a push-up, elbows in, body straight, and hold."],
  ["Chin-up hold", "BACK", "PULL", "pullup_bar", "T", "Pull up until the chin is over the bar and hold there."],
  ["Mid-thigh pull hold", "FULL_BODY", "HINGE", "barbell", "T", "Bar set on the rack pins at mid-thigh, under them if needed. Pull up as hard as you can without it moving, flat back."],
  ["Farmer hold", "FULL_BODY", "CARRY", "dumbbells", "T", "Heavy dumbbell or kettlebell in each hand, stand tall and hold. Log the weight and the time."],
  ["Overhead kettlebell hold", "SHOULDERS", "PUSH", "kettlebells", "T", "One bell locked out overhead, ribs down, hold. One arm per set, switching each set."],
  // v0.796: four more holds asked for by name.
  ["Hamstring press hold", "LEGS", "HINGE", "", "T", "On your back, heels on a bench or box, knees slightly bent. Press the heels down hard, lift the hips a little and hold."],
  ["Gerber lift-off hold", "SHOULDERS", "PULL", "", "T", "Back of your hand on your lower back, palm out, elbow bent (like reaching for a back pocket). Push the hand an inch or two off your back without twisting or leaning, and hold. Works the front of the rotator cuff. One arm per set, switching each set."],
  ["Knee to wall hold", "LEGS", "SQUAT", "", "T", "Half-kneeling facing a wall, front foot a few inches back. Drive the knee forward to touch the wall with the heel flat, and hold. One side per set, switching each set."],
  ["Reverse Nordic hold", "LEGS", "SQUAT", "", "T", "Kneel tall, shins down, hips straight. Lean back from the knees as one straight line to a point you can hold, and hold it. Come up before the hips bend."],
  ["Plate pinch hold", "ARMS", "PULL", "barbell", "T", "Pinch two plates together smooth sides out and hold at your side."],
];

export const LIBRARY: readonly LibraryMovement[] = [
  ...build("WEIGHTS", STRENGTH),
  ...build("HIIT", CONDITIONING),
  ...build("STRETCHING", MOBILITY),
  ...build("ISOMETRIC", ISOMETRIC),
  ...build("STRETCHING", SPLITS),
  ...build("STRETCHING", STRETCH),
];

/** Name match for merging: case, plurals, hyphens and spaces ignored. */
export function nameKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .map((w) => (w.length > 2 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w))
    .join(" ");
}

export type PoolForMerge = { id: string; name: string; category: string; libraryKey: string | null; ownerId?: string | null };

/**
 * What adding the library would do: movements to create, and existing shared
 * pool movements with the same name (in any category: a plank may already be
 * under Isometric) to tag in place. Personal movements are left alone.
 */
export function planLibraryMerge(
  pool: readonly PoolForMerge[],
  library: readonly LibraryMovement[] = LIBRARY,
): { add: LibraryMovement[]; tag: { id: string; entry: LibraryMovement }[] } {
  const taken = new Set(pool.map((p) => p.libraryKey).filter((k): k is string => !!k));
  const byName = new Map<string, PoolForMerge[]>();
  for (const p of pool) {
    if (p.ownerId) continue;
    const k = nameKey(p.name);
    byName.set(k, [...(byName.get(k) ?? []), p]);
  }
  const add: LibraryMovement[] = [];
  const tag: { id: string; entry: LibraryMovement }[] = [];
  for (const e of library) {
    const hits = byName.get(nameKey(e.name)) ?? [];
    if (hits.length) {
      for (const h of hits) if (!h.libraryKey) tag.push({ id: h.id, entry: e });
    } else if (!taken.has(e.key)) {
      add.push(e);
    }
  }
  return { add, tag };
}

export { watchUrl } from "@/lib/workouts/watch";

/** A hold with a weight in hand (farmer, overhead kettlebell, plate pinch;
 *  v0.677.1): timed as usual, with the weight held beside each time. */
export const isWeightedHold = (p: { name?: string } | null | undefined) =>
  !!p && /farmer hold|bear-hug hold|overhead kettlebell hold|plate pinch hold/i.test(p.name ?? "");

/**
 * The muscle group the library files a lift under (v0.889), by name; null
 * when it isn't a library lift. A household copy saved without a group (a
 * Russian twist) takes the library's, so it charts with its group rather
 * than as a category of its own.
 */
export function liftGroupFor(name: string): MuscleGroup | null {
  const k = nameKey(name);
  return LIBRARY.find((e) => e.category === "WEIGHTS" && nameKey(e.name) === k)?.muscleGroup ?? null;
}
