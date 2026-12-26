/**
 * USMC HITT (v0.902): the Marine Corps' 25-week program from its CFT Prep
 * Guidance — Warrior Monday, Athlete Tuesday, Reload Wednesday, Combat
 * Thursday, Company Friday, Reload Saturday, Sunday off, card N in week N.
 * The cards are hitt-cards.ts, as printed. These are the rules around them:
 * which card a day is, stand-ins for gear the household doesn't have (the
 * card's own exercise comes back once it's on the Equipment page), the gear
 * the program wants, and Company HITT for one person. Pure. Plan doc:
 * claude/hitt-plan.md.
 */
import { HITT_CARDS } from "@/lib/workouts/hitt-cards";

export type HittType = "WARRIOR" | "ATHLETE" | "COMBAT" | "RELOAD" | "COMPANY";
export const HITT_TYPES: readonly HittType[] = ["WARRIOR", "ATHLETE", "COMBAT", "RELOAD", "COMPANY"];
export const isHittType = (v: unknown): v is HittType => typeof v === "string" && (HITT_TYPES as readonly string[]).includes(v);
export const HITT_LABEL: Record<HittType, string> = {
  WARRIOR: "Warrior",
  ATHLETE: "Athlete",
  COMBAT: "Combat",
  RELOAD: "Reload",
  COMPANY: "Company",
};

/** The week, Monday to Saturday (program days 0–5). */
export const HITT_WEEK: readonly HittType[] = ["WARRIOR", "ATHLETE", "RELOAD", "COMBAT", "COMPANY", "RELOAD"];
export const HITT_WEEKS = 25;

export type HittSectionKey =
  | "prep"
  | "agility"
  | "starts"
  | "speed"
  | "strength"
  | "endurance"
  | "recovery"
  | "mobility"
  | "flexibility"
  | "metcon"
  | "squad"
  | "cooldown";

/** One line of a card: sets, then reps, yards or seconds of work, and rest. */
export type HittItem = { name: string; sets?: number; reps?: number; yards?: number; time?: number; rest?: number };
export type HittSection = {
  key: HittSectionKey;
  items?: HittItem[];
  /** Company metcon: 5 stations of 2 exercises. */
  stations?: string[][];
  notes?: string;
  /** Company squad competition: the card's paragraph. */
  text?: string;
};
export type HittCard = { type: HittType; n: number; sections: HittSection[] };

export const HITT_SECTION_LABEL: Record<HittSectionKey, string> = {
  prep: "Movement prep",
  agility: "Agility",
  starts: "Starts and acceleration",
  speed: "Max speed",
  strength: "Strength and power",
  endurance: "Endurance",
  recovery: "Active recovery",
  mobility: "Mobility",
  flexibility: "Flexibility",
  metcon: "Metcon",
  squad: "Squad competition",
  cooldown: "Cool down",
};

export function hittCard(type: HittType, n: number): HittCard | null {
  return HITT_CARDS.find((c) => c.type === type && c.n === n) ?? null;
}

/** Week 1–25 of a program day; past 25 the program starts over. */
export function hittWeek(programWeek: number): number {
  return ((Math.max(1, Math.floor(programWeek)) - 1) % HITT_WEEKS) + 1;
}

// --- Gear ---------------------------------------------------------------------------

export type HittGear = { key: string; label: string };
/** Gear the cards call for, by the Equipment page's keys. New keys (v0.902):
 *  ammo_can, battle_rope, sled, tire, cones, agility_ladder, hurdles, foam_roller. */
export const HITT_GEAR: readonly (HittGear & { test: RegExp })[] = [
  { key: "barbell", label: "Barbell", test: /barbell|snatch|\bclean\b|^deadlift$/i },
  { key: "dumbbells", label: "Dumbbells", test: /dumbbell/i },
  { key: "kettlebells", label: "Kettlebells", test: /kettlebell/i },
  { key: "sandbags", label: "Sandbags", test: /sandbag/i },
  { key: "med_balls", label: "Medicine balls", test: /med ball|medicine ball/i },
  { key: "trx", label: "TRX", test: /\btrx\b/i },
  { key: "boxes", label: "Plyo box", test: /\bbox jump|box step|\bbox\b/i },
  { key: "pullup_bar", label: "Pull-up bar", test: /pull-?up|chin-?up|dead hang/i },
  { key: "ammo_can", label: "Ammo can (30 lb)", test: /ammo can/i },
  { key: "battle_rope", label: "Battle rope", test: /^rope /i },
  { key: "sled", label: "Sled", test: /\bsled/i },
  { key: "tire", label: "Tire", test: /\btire\b/i },
  { key: "cones", label: "Cones", test: /\bcone/i },
  { key: "agility_ladder", label: "Agility ladder", test: /\bladder\b/i },
  { key: "hurdles", label: "Hurdles", test: /\bhurdle/i },
  { key: "foam_roller", label: "Foam roller", test: /foam roll/i },
];

/** Every exercise name in the program (stations and items). */
function allNames(): string[] {
  const out: string[] = [];
  for (const c of HITT_CARDS) for (const s of c.sections) {
    for (const it of s.items ?? []) out.push(it.name);
    for (const st of s.stations ?? []) out.push(...st);
    if (s.text) out.push(s.text);
  }
  return out;
}

/** What the program wants, each with whether the household has it. */
export function hittGearNeeded(have: ReadonlySet<string>): (HittGear & { have: boolean })[] {
  const names = allNames();
  return HITT_GEAR.filter((g) => names.some((n) => g.test.test(n))).map((g) => ({ key: g.key, label: g.label, have: have.has(g.key) }));
}

/**
 * The exercise to do when the gear isn't there: an ammo can is a 30 lb
 * dumbbell (the CFT's ammo can weighs 30), battle-rope work is slam-ball work
 * (a rope side plank is a side plank), a sled is a sandbag drag, a tire flip
 * a sandbag over the shoulder. Cone, ladder and hurdle drills keep their
 * names and say what to mark them with. Null: do it as written.
 */
export function hittStandIn(name: string, have: ReadonlySet<string>): string | null {
  if (/ammo can/i.test(name) && !have.has("ammo_can")) return `${name.replace(/ammo can/i, "Dumbbell")} (30 lb)`;
  if (/^rope /i.test(name) && !have.has("battle_rope")) {
    if (/side plank/i.test(name)) return "Side plank";
    if (/throw|slam|uppercut/i.test(name)) return "Slam ball slams";
    return /jack/i.test(name) ? "Slam ball jacks" : "Slam ball slams";
  }
  if (/\bsled/i.test(name) && !have.has("sled")) return /push/i.test(name) ? "Sandbag bear-hug carry" : "Sandbag drag";
  if (/\btire\b/i.test(name) && !have.has("tire")) return "Sandbag over shoulder";
  return null;
}

/** A note for drills that need markers (no cones, ladder or hurdles). */
export function hittMarkerNote(name: string, have: ReadonlySet<string>): string | null {
  if (/\bcone/i.test(name) && !have.has("cones")) return "Shoes or bottles for cones";
  if (/\bladder\b/i.test(name) && !have.has("agility_ladder")) return "Tape or chalk a ladder";
  if (/\bhurdle/i.test(name) && !have.has("hurdles")) return "Hop a line or a low object";
  if (/foam roll/i.test(name) && !have.has("foam_roller")) return "A ball or rolled towel works";
  return null;
}

// --- The day's card, ready to show -------------------------------------------------------

/** How a section is done on the screen: a list to tick, lifts to log, or a
 *  circuit on a timer. */
export type HittPart = "list" | "lifts" | "circuit";

export type HittLine = HittItem & { shown: string; standIn?: string; marker?: string };
export type HittShownSection = {
  key: HittSectionKey;
  title: string;
  part: HittPart;
  lines: HittLine[];
  /** A circuit's timing: seconds of work and rest, and rounds. */
  circuit?: { work: number; rest: number; rounds: number };
  notes?: string;
  text?: string;
};
export type HittDayCard = { type: HittType; n: number; title: string; sections: HittShownSection[] };

/** "4 × 6 · 90 s rest", "2 × 20 yd", "3 × 30 s · 15 s rest", "15". */
export function hittDose(it: HittItem): string {
  const parts: string[] = [];
  const sets = it.sets && it.sets > 1 ? `${it.sets} × ` : "";
  if (it.reps != null) parts.push(`${sets}${it.reps}`);
  else if (it.yards != null) parts.push(`${sets}${it.yards} yd`);
  else if (it.time != null) parts.push(`${sets}${it.time} s`);
  else if (it.sets) parts.push(`${it.sets} ${it.sets === 1 ? "set" : "sets"}`);
  if (it.rest != null) parts.push(`${it.rest} s rest`);
  return parts.join(" \u00b7 ");
}

/**
 * A card as the screen shows it, for a household's gear. Strength and power
 * splits in two, as the card says: rows with reps are the primary lifts (all
 * sets first), rows on a time are the circuit after. Combat's strength and
 * Reload's active recovery are circuits; Company's metcon is the stations
 * done alone, each pair back to back, 30 s each, 15 s between, 2 rounds
 * (the card says 2–3).
 */
export function hittDayCard(card: HittCard, have: ReadonlySet<string>): HittDayCard {
  const line = (it: HittItem): HittLine => {
    const standIn = hittStandIn(it.name, have) ?? undefined;
    const marker = hittMarkerNote(it.name, have) ?? undefined;
    return { ...it, shown: hittDose(it), ...(standIn ? { standIn } : {}), ...(marker ? { marker } : {}) };
  };
  const sections: HittShownSection[] = [];
  for (const s of card.sections) {
    const title = HITT_SECTION_LABEL[s.key];
    const items = s.items ?? [];
    if (s.key === "metcon") {
      const names = (s.stations ?? []).flat();
      sections.push({
        key: s.key,
        title,
        part: "circuit",
        lines: names.map((name) => line({ name, time: 30, rest: 15 })),
        circuit: { work: 30, rest: 15, rounds: 2 },
        notes: "Alone: each station's two exercises back to back, 30 seconds each, 15 seconds to move. 2–3 rounds.",
      });
      continue;
    }
    if (s.key === "squad") {
      sections.push({ key: s.key, title, part: "list", lines: [], text: s.text, notes: "Alone: the same distance, number of runs and rest." });
      continue;
    }
    if (s.key === "strength" || s.key === "recovery") {
      const lifts = items.filter((it) => it.reps != null);
      const timed = items.filter((it) => it.reps == null && it.time != null);
      if (lifts.length) sections.push({ key: s.key, title, part: "lifts", lines: lifts.map(line), notes: timed.length ? "All sets of these first." : undefined });
      if (timed.length) {
        const work = timed[0].time ?? 30;
        const rest = timed[0].rest ?? 15;
        const rounds = Math.max(...timed.map((it) => it.sets ?? 1));
        sections.push({
          key: s.key,
          title: lifts.length ? `${title} · circuit` : title,
          part: "circuit",
          lines: timed.map(line),
          circuit: { work, rest, rounds },
          notes: s.notes,
        });
      }
      continue;
    }
    sections.push({ key: s.key, title, part: "list", lines: items.map(line), notes: s.notes });
  }
  return { type: card.type, n: card.n, title: `${HITT_LABEL[card.type]} ${card.n}`, sections };
}
