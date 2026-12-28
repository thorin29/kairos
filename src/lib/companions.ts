/**
 * Companions — the collectible creature layer. This module is the roster config
 * plus the pure rules for how a companion looks. Dependency-free so the display
 * component and the server can share it.
 *
 * For now everyone has the same starter companion (Coincroc), derived entirely
 * from progression — its stage grows with your level, its card glows with your
 * skill-blend color, its mood follows your streak. When the collection lands
 * (random eggs, shinies, essence), the *species* becomes per-user and stored;
 * everything here stays the same.
 */

export type CompanionEra =
  | "MODERN"
  | "TOON"
  | "ARCADE"
  | "DRAGON"
  | "VINTAGE"
  | "WW2"
  | "IMAGINARY";

export type CompanionSpecies = {
  id: string;
  name: string;
  era: CompanionEra;
  rarity: "common" | "uncommon" | "rare" | "legendary";
  /** Public asset folder holding hatchling/juvenile/adult PNGs. */
  assetBase: string;
};

/** The roster. Add creatures here as the art arrives — it's just rows.
 *  (era/rarity are my best guesses — easy to retune.) */
export const COMPANIONS: Record<string, CompanionSpecies> = {
  // Modern · common
  sprout_pup: c("sprout_pup", "Sprout Pup", "MODERN", "common"),
  pebblet: c("pebblet", "Pebblet", "MODERN", "common"),
  fuzzle: c("fuzzle", "Fuzzle", "MODERN", "common"),
  blinky: c("blinky", "Blinky", "MODERN", "common"),
  hopscotch: c("hopscotch", "Hopscotch", "MODERN", "common"),
  dewdrop: c("dewdrop", "Dewdrop", "MODERN", "common"),
  mossback: c("mossback", "Mossback", "MODERN", "common"),
  puddin: c("puddin", "Puddin'", "MODERN", "common"),
  tumble: c("tumble", "Tumble", "MODERN", "common"),
  snugglet: c("snugglet", "Snugglet", "MODERN", "common"),
  waddles: c("waddles", "Waddles", "MODERN", "common"),
  nibbles: c("nibbles", "Nibbles", "MODERN", "common"),
  otterly: c("otterly", "Otterly", "MODERN", "common"),
  dapple: c("dapple", "Dapple", "MODERN", "common"),
  pearl: c("pearl", "Pearl", "MODERN", "common"),
  // '80s / '90s Toon · uncommon
  emberkit: c("emberkit", "Emberkit", "TOON", "uncommon"),
  zapmouse: c("zapmouse", "Zapmouse", "TOON", "uncommon"),
  radrocket: c("radrocket", "Radrocket", "TOON", "uncommon"),
  chomporz: c("chomporz", "Chomporz", "TOON", "uncommon"),
  boombug: c("boombug", "Boombug", "TOON", "uncommon"),
  slyfox_vex: c("slyfox_vex", "Slyfox Vex", "TOON", "uncommon"),
  turbo_tusk: c("turbo_tusk", "Turbo Tusk", "TOON", "uncommon"),
  chillwing: c("chillwing", "Chillwing", "TOON", "uncommon"),
  zizzer: c("zizzer", "Zizzer", "TOON", "uncommon"),
  // Arcade · rare
  bitwing: c("bitwing", "Bitwing", "ARCADE", "rare"),
  glitchkit: c("glitchkit", "Glitchkit", "ARCADE", "rare"),
  coincroc: c("coincroc", "Coincroc", "ARCADE", "rare"),
  pixiepuff: c("pixiepuff", "Pixiepuff", "ARCADE", "rare"),
  bytehog: c("bytehog", "Bytehog", "ARCADE", "rare"),
  chompix: c("chompix", "Chompix", "ARCADE", "rare"),
  pixapup: c("pixapup", "Pixapup", "ARCADE", "rare"),
  // Dragon · rare
  rosewyrm: c("rosewyrm", "Rosewyrm", "DRAGON", "rare"),
  nightscale: c("nightscale", "Nightscale", "DRAGON", "rare"),
  frostwyrm: c("frostwyrm", "Frostwyrm", "DRAGON", "rare"),
  tidewyrm: c("tidewyrm", "Tidewyrm", "DRAGON", "rare"),
  sunscale: c("sunscale", "Sunscale", "DRAGON", "rare"),
  blazewyrm: c("blazewyrm", "Blazewyrm", "DRAGON", "rare"),
  ferndrake: c("ferndrake", "Ferndrake", "DRAGON", "rare"),
  // Vintage · legendary
  old_reel_rufus: c("old_reel_rufus", "Old-Reel Rufus", "VINTAGE", "legendary"),
  inkbelle: c("inkbelle", "Inkbelle", "VINTAGE", "legendary"),
  reel_rascal_ollie: c("reel_rascal_ollie", "Reel Rascal Ollie", "VINTAGE", "legendary"),
  curtain_call_curly: c("curtain_call_curly", "Curtain-Call Curly", "VINTAGE", "legendary"),
  newsreel_nettie: c("newsreel_nettie", "Newsreel Nettie", "VINTAGE", "legendary"),
  eugene: c("eugene", "Eugene", "VINTAGE", "legendary"),
  knox: c("knox", "Knox", "VINTAGE", "legendary"),
  // WW2 · legendary
  victory_vip: c("victory_vip", "Victory Vip", "WW2", "legendary"),
  wingsley: c("wingsley", "Wingsley", "WW2", "legendary"),
  pluck: c("pluck", "Pluck", "WW2", "legendary"),
  // Imaginary · legendary
  mozzle: c("mozzle", "Mozzle", "IMAGINARY", "legendary"),
  glimbit: c("glimbit", "Glimbit", "IMAGINARY", "legendary"),
  grobble: c("grobble", "Grobble", "IMAGINARY", "legendary"),
  zephra: c("zephra", "Zephra", "IMAGINARY", "legendary"),
};

function c(
  id: string,
  name: string,
  era: CompanionEra,
  rarity: CompanionSpecies["rarity"],
): CompanionSpecies {
  return { id, name, era, rarity, assetBase: `/companions/${id}` };
}

/** Egg skins, mapped to the era or rarity pool they hatch from. Purely
 *  cosmetic variety — extra eggs per era are welcome. */
export type EggSkin = {
  id: string;
  asset: string;
  era?: CompanionEra;
  minRarity?: CompanionSpecies["rarity"];
};
export const EGGS: Record<string, EggSkin> = {
  modern: { id: "modern", asset: "/companions/eggs/modern.png", era: "MODERN" },
  arcade: { id: "arcade", asset: "/companions/eggs/arcade.png", era: "ARCADE" },
  toon: { id: "toon", asset: "/companions/eggs/toon.png", era: "TOON" },
  vintage: { id: "vintage", asset: "/companions/eggs/vintage.png", era: "VINTAGE" },
  military: { id: "military", asset: "/companions/eggs/military.png", era: "VINTAGE" },
  rare: { id: "rare", asset: "/companions/eggs/rare.png", minRarity: "rare" },
  mystery: { id: "mystery", asset: "/companions/eggs/mystery.png" },
};

/** Which species a new person starts with — picked deterministically from a
 *  stable hash of their id so, with a real roster, no two people share a
 *  starter by default (no more everyone-has-Coincroc). */
const STARTER_POOL = [
  "sprout_pup", "pixapup", "chompix", "bytehog", "pebblet", "hopscotch",
  "blinky", "fuzzle", "snugglet", "puddin", "dewdrop", "tumble", "pixiepuff",
  "coincroc", "emberkit", "waddles", "mossback",
];
export function starterCompanion(userId: string): string {
  let h = 0;
  for (let i = 0; i < userId.length; i++) h = (h * 31 + userId.charCodeAt(i)) >>> 0;
  return STARTER_POOL[h % STARTER_POOL.length] ?? DEFAULT_COMPANION;
}

export const DEFAULT_COMPANION = "coincroc";

// ---- Evolution: stage from character level -------------------------------
export const STAGE_NAMES = ["hatchling", "juvenile", "adult"] as const;
/** Level at which each stage begins. */
export const STAGE_LEVELS = [1, 10, 25];

export function stageForLevel(level: number): number {
  if (level >= STAGE_LEVELS[2]) return 2;
  if (level >= STAGE_LEVELS[1]) return 1;
  return 0;
}

/** Levels remaining until the next evolution, or null if fully grown. */
export function levelsToNextStage(level: number): number | null {
  if (level < STAGE_LEVELS[1]) return STAGE_LEVELS[1] - level;
  if (level < STAGE_LEVELS[2]) return STAGE_LEVELS[2] - level;
  return null;
}

/**
 * Bump when sprite images change (v0.874.3): it's in every sprite URL, so
 * browsers, the app's image cache and anything in between fetch the new
 * images instead of showing cached old ones (the fringe fix looked unfixed
 * for that reason).
 */
export const SPRITE_REV = 3;

/** A sprite for the app, through the device route, with the revision. */
export function appSpriteUrl(rel: string): string {
  return `/api/v1/companion-sprite?p=${encodeURIComponent(rel)}&r=${SPRITE_REV}`;
}

export function stageAsset(speciesId: string, stage: number): string {
  const sp = COMPANIONS[speciesId] ?? COMPANIONS[DEFAULT_COMPANION];
  const s = Math.max(0, Math.min(2, stage));
  return `${sp.assetBase}/${STAGE_NAMES[s]}.png?r=${SPRITE_REV}`;
}

// ---- Mood: a gentle mirror of habits, never punishing --------------------
export type CompanionMood = "thriving" | "content" | "sleepy";

export function moodForStreak(currentStreak: number): CompanionMood {
  if (currentStreak >= 3) return "thriving";
  if (currentStreak <= 0) return "sleepy"; // napping, perks up on a streak
  return "content";
}

// ---- Color fingerprint: a blend of where your XP goes -------------------
// Each domain has a hue; the card glow is a weighted blend, so it's a smooth
// palette (never binary) that shifts a little as habits shift.
const STAT_HUES: Record<string, [number, number, number]> = {
  CHORE: [34, 197, 94], // green
  EXERCISE: [249, 115, 22], // orange
  BIBLE: [234, 179, 8], // gold
  SCHOOL: [99, 102, 241], // indigo
  TASK: [20, 184, 166], // teal
};

const NEUTRAL = "#94a3b8";

export function blendPalette(xpByStat: Record<string, number>): string {
  const keys = Object.keys(STAT_HUES);
  const total = keys.reduce((n, k) => n + (xpByStat[k] || 0), 0);
  if (total <= 0) return NEUTRAL;
  let r = 0,
    g = 0,
    b = 0;
  for (const k of keys) {
    const w = (xpByStat[k] || 0) / total;
    const [hr, hg, hb] = STAT_HUES[k];
    r += hr * w;
    g += hg * w;
    b += hb * w;
  }
  const hex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

// ---- Incubation & hatching -------------------------------------------------
// Everyone starts as an egg. The egg fills from lifetime XP; the first hatches
// quickly so nobody's pet-less long, then each takes ~1–2 weeks of steady work.
// A per-season cap keeps a 50+ roster a long haul. These are placeholders to be
// calibrated against the Season planner once all events are locked in.
export const FIRST_EGG_XP = 80;
export const EGG_XP = 250;
/**
 * DEAD as of the growth-only loop. Eggs no longer cost XP and there is no
 * per-season hatch allowance: a companion earns an egg by being raised, and
 * again by finishing a deepen. Kept only so an older stored CompanionState
 * still parses; nothing reads them to decide anything.
 *
 * Left in place rather than deleted because this feature already had three
 * overlapping progress ideas and silently removing names is how the next person
 * ends up reinventing one.
 */
export const EGGS_PER_SEASON_CAP = 3;

/** @deprecated See EGGS_PER_SEASON_CAP — the egg is not bought with XP now. */
export function eggCostFor(eggsHatched: number): number {
  return eggsHatched === 0 ? FIRST_EGG_XP : EGG_XP;
}

// Active companion evolves on its OWN tenure (work done while it's your buddy),
// not your all-time level — so raising each one feels real.
export const TENURE_STAGE_XP = [0, 150, 500];
export function stageForTenure(tenureXp: number): number {
  if (tenureXp >= TENURE_STAGE_XP[2]) return 2;
  if (tenureXp >= TENURE_STAGE_XP[1]) return 1;
  return 0;
}

// A companion hatches as a baby and grows up on CLEAN DAYS since it hatched —
// days the child finished everything assigned. About a week of clean days per
// stage, so a steady kid reaches adult in ~two weeks and a spotty one takes
// longer; a perfect week accelerates it. Growth only climbs — a missed day
// pauses it, never turns an adult back into a baby.
export const CLEAN_DAY_STAGES = [0, 6, 12];

/** Growth it spends as an adult before the egg comes (0.913.0): a few days
 *  to be grown before anything replaces it. About three days at a full list,
 *  four or five at the kids' usual pace. */
export const ADULT_GROWTH = 3;
/** Growth at which the egg comes: adult, plus its days as an adult. */
export const EGG_GROWTH = CLEAN_DAY_STAGES[2] + ADULT_GROWTH;
/** Companions hatched before this household day keep the egg at adult, so an
 *  egg already showing (or nearly there) when 0.913.0 went in isn't taken back. */
export const ADULT_HOLD_FROM = "2026-12-28";

/** Growth needed to finish deepening, once a companion is adult. Half an
 *  adulthood: enough to be a real choice against hatching something new,
 *  short enough that a child can see the glow coming. */
export const DEEPEN_GROWTH = 6;

/**
 * Where a companion is in its life, from one number.
 *
 * The whole loop runs on `growth` — clean days plus perfect weeks, doubled —
 * because two currencies is what made this unreadable. Lifetime XP no longer
 * enters into it: XP accrues from everything, so it filled eggs while the
 * creature in front of you had not grown at all.
 *
 *   growing    raising it to adult. No egg exists yet.
 *   adult      grown. An egg is ready: hatch something new, or deepen this one.
 *   deepening  chose to deepen. More growth, then the glow.
 *   shiny      deepened and finished. An egg is ready; only hatching is left.
 *
 * `pct` is always progress through the CURRENT phase, so the bar means one
 * thing at a time and reaching the end of it always unlocks something.
 */
export type CompanionPhase = "growing" | "adult" | "deepening" | "shiny";

export function companionPhase(input: {
  growth: number;
  /** Growth accrued since deepening began; ignored unless deepening. */
  deepenGrowth: number;
  deepening: boolean;
  shiny: boolean;
  /** Growth at which the egg comes: EGG_GROWTH, or the adult threshold for a
   *  companion hatched before ADULT_HOLD_FROM. */
  eggAt?: number;
}): { phase: CompanionPhase; stage: number; pct: number; eggReady: boolean } {
  const stage = stageFromGrowth(input.growth, 0);
  const eggAt = input.eggAt ?? EGG_GROWTH;

  // `stage` is ALWAYS what growth says, never implied by a phase. Forcing it to
  // adult for anything shiny redrew a companion that had been deepened as a
  // hatchling under the old rules — where that was possible — as a full adult
  // it had never grown into. The sprite has to follow the work done.
  //
  // And being shiny does not hand it an egg either. A shiny hatchling exists
  // only because the old rules allowed deepening before growing; it keeps the
  // glow, but it still has to be raised to adult before there is anything to
  // hatch. Falling through to the growing branch is what makes that true.
  if (input.shiny && stage >= 2) {
    return { phase: "shiny", stage, pct: 100, eggReady: true };
  }
  // A shiny companion that is not grown yet falls past this, into `growing`:
  // the deepening branch is for one actively being deepened, which it is not.
  if (input.deepening && !input.shiny) {
    const done = input.deepenGrowth >= DEEPEN_GROWTH;
    // Finishing the deepen IS the glow, and the glow is what says an egg is
    // there. Held at 99 until genuinely done, so 100 only ever means "go".
    const raw = Math.floor((input.deepenGrowth / DEEPEN_GROWTH) * 100);
    return {
      phase: done ? "shiny" : "deepening",
      stage,
      pct: done ? 100 : Math.min(99, Math.max(0, raw)),
      eggReady: done,
    };
  }
  // Grown, with its few days as an adult still to go (0.913.0): drawn as an
  // adult, still "growing" toward the egg, so the bar keeps filling.
  if (stage >= 2 && input.growth >= eggAt) {
    return { phase: "adult", stage, pct: 100, eggReady: true };
  }
  const raw = Math.floor((input.growth / eggAt) * 100);
  return {
    phase: "growing",
    stage,
    pct: Math.min(99, Math.max(0, raw)),
    eggReady: false,
  };
}

/**
 * The growth bar drawn as one span per stage, with a gap between them.
 *
 * A hairline tick on a continuous rail was too easy to read as a scratch in the
 * bar. Separate segments say "there are stages here" before anyone reads a
 * number, which is the whole job.
 *
 * Each entry is that span's share of the whole, in percent.
 */
export const STAGE_SPANS: number[] = CLEAN_DAY_STAGES.slice(1).map((g, i) => {
  const from = CLEAN_DAY_STAGES[i];
  return ((g - from) / CLEAN_DAY_STAGES[CLEAN_DAY_STAGES.length - 1]) * 100;
});

/** How full each stage span is, given overall progress through growth (0-100).
 *  Returns one 0-1 fill per span, so the bar fills left to right across them. */
export function spanFills(pct: number, spans: number[] = STAGE_SPANS): number[] {
  let left = Math.max(0, Math.min(100, pct));
  return spans.map((w) => {
    const take = Math.max(0, Math.min(w, left));
    left -= take;
    return w > 0 ? take / w : 0;
  });
}
/**
 * The least growth a companion can have banked, given the stage it was minted
 * at when it went to the gallery. The gallery shows a shelved companion at that
 * stage, so bringing it back must never return it below that stage.
 *
 * Needed because migration 121 (growthBanked, v0.576) gave every existing row
 * 0 banked growth: right for the companion active at the time, wrong for ones
 * already on the shelf — an adult shelved before 0.576 came back a hatchling.
 * Read through this floor everywhere banked growth is used.
 */
export function bankedGrowthFloor(mintedStage: number | null | undefined): number {
  if (mintedStage == null) return 0;
  return CLEAN_DAY_STAGES[Math.max(0, Math.min(2, mintedStage))];
}

export function stageFromGrowth(cleanDays: number, perfectWeeks: number): number {
  const growth = cleanDays + perfectWeeks * 2;
  if (growth >= CLEAN_DAY_STAGES[2]) return 2;
  if (growth >= CLEAN_DAY_STAGES[1]) return 1;
  return 0;
}

type Rarity = CompanionSpecies["rarity"];

/** @deprecated since 0.603 — luck comes from recent completion
 *  (`luckFromCompletion` in companions-growth.ts). A streak resets on one missed
 *  chore, so a child with a long list almost never had any luck. Kept so the
 *  name isn't reinvented. */
export function luckFromStreak(streak: number): number {
  return Math.max(0, Math.min(1, streak / 30));
}

/** Hatch odds by luck (0..1, recent completion). v0.860 (owner: too many
 *  commons in a row, and the commons would run out first): commons start
 *  lower and every tier is scaled by how much of it is still unhatched (see
 *  pickHatch), so hatches stay a mix. Legendaries are still the rarest. */
export function rarityWeights(luck: number): Record<Rarity, number> {
  const l = Math.max(0, Math.min(1, luck));
  return {
    common: 45 - 15 * l, // 45 -> 30
    uncommon: 28,
    rare: 18 + 10 * l, // 18 -> 28
    legendary: 9 + 5 * l, // 9 -> 14
  };
}

/** After this many commons hatched in a row, the next hatch skips common
 *  entirely (if anything rarer is still unowned), so a dry spell always breaks. */
export const PITY_AFTER = 3;

export function pickHatch(
  owned: string[],
  luck: number,
  commonsInRow = 0,
  rand: () => number = Math.random,
): string | null {
  const ownedSet = new Set(owned);
  const pool = Object.values(COMPANIONS).filter((s) => !ownedSet.has(s.id));
  if (pool.length === 0) return null;

  const weights = rarityWeights(luck);
  const order: Rarity[] = ["legendary", "rare", "uncommon", "common"];
  let available = order.filter((r) => pool.some((s) => s.rarity === r));
  // Pity: a long run of commons drops common from the roll while anything rarer
  // is still unowned.
  if (commonsInRow >= PITY_AFTER && available.some((r) => r !== "common")) {
    available = available.filter((r) => r !== "common");
  }
  // Each tier's odds shrink with the share of it already hatched (v0.860),
  // so no tier is used up long before the others.
  const all = Object.values(COMPANIONS);
  const left = (r: Rarity) => pool.filter((s) => s.rarity === r).length / Math.max(1, all.filter((s) => s.rarity === r).length);
  const w = (r: Rarity) => weights[r] * left(r);
  const total = available.reduce((n, r) => n + w(r), 0);
  let roll = rand() * total;
  let chosen: Rarity = available[available.length - 1];
  for (const r of available) {
    roll -= w(r);
    if (roll <= 0) {
      chosen = r;
      break;
    }
  }
  const tierPool = pool.filter((s) => s.rarity === chosen);
  const bag = tierPool.length ? tierPool : pool;
  return bag[Math.floor(rand() * bag.length)]!.id;
}

/** The egg skin to show while incubating / at hatch, matched to a creature's
 *  era. */
export function eggSkinForEra(era: CompanionEra): string {
  const map: Record<CompanionEra, string> = {
    MODERN: "modern",
    TOON: "toon",
    ARCADE: "arcade",
    DRAGON: "rare",
    VINTAGE: "vintage",
    WW2: "military",
    IMAGINARY: "mystery",
  };
  return `/companions/eggs/${map[era] ?? "mystery"}.png?r=${SPRITE_REV}`;
}
