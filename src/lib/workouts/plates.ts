// The plates the calculator can load, with real-world relative sizes so the
// barbell drawing is accurately scaled. Diameter and thickness are in
// millimetres (approximate real plates); the drawing scales mm → px.
//
// Color scheme (per lb):
//   bumpers  10=black, 25=green, 35=yellow, 45=blue, 55=red
//   fractional .25=green, .5=yellow, .75=blue, 1=red
//   steel/change plates (2.5, 5, 10) are grey
// Bumpers can be shown in their colors or all black (a per-user setting, later).

export type PlateKind = "bumper" | "steel" | "fraction";

export type Plate = {
  id: string;
  weight: number; // lb, per plate
  kind: PlateKind;
  color: string; // hex
  darkLabel: boolean; // true when the plate face is light (use dark text)
  diameterMm: number;
  thicknessMm: number;
};

export const PLATE_COLORS = {
  black: "#1f1f22",
  green: "#2f9e44",
  yellow: "#f2c037",
  blue: "#1c7ed6",
  red: "#e03131",
  grey: "#6b7280",
} as const;

// Full standard bar diameter (20kg/45lb bumper): 450mm. Bumpers share that
// diameter and differ in thickness by weight. Steel and fractional plates are
// smaller across.
export const BUMPERS: Plate[] = [
  { id: "b55", weight: 55, kind: "bumper", color: PLATE_COLORS.red, darkLabel: false, diameterMm: 450, thicknessMm: 95 },
  { id: "b45", weight: 45, kind: "bumper", color: PLATE_COLORS.blue, darkLabel: false, diameterMm: 450, thicknessMm: 78 },
  { id: "b35", weight: 35, kind: "bumper", color: PLATE_COLORS.yellow, darkLabel: true, diameterMm: 450, thicknessMm: 62 },
  { id: "b25", weight: 25, kind: "bumper", color: PLATE_COLORS.green, darkLabel: false, diameterMm: 450, thicknessMm: 48 },
  { id: "b15", weight: 15, kind: "bumper", color: PLATE_COLORS.yellow, darkLabel: true, diameterMm: 450, thicknessMm: 34 },
  { id: "b10", weight: 10, kind: "bumper", color: PLATE_COLORS.black, darkLabel: false, diameterMm: 450, thicknessMm: 26 },
];

export const STEEL: Plate[] = [
  // Iron plates (v0.867): thinner than bumpers, the 35 and 25 smaller across.
  { id: "i45", weight: 45, kind: "steel", color: PLATE_COLORS.grey, darkLabel: false, diameterMm: 450, thicknessMm: 38 },
  { id: "i35", weight: 35, kind: "steel", color: PLATE_COLORS.grey, darkLabel: false, diameterMm: 400, thicknessMm: 34 },
  { id: "i25", weight: 25, kind: "steel", color: PLATE_COLORS.grey, darkLabel: false, diameterMm: 330, thicknessMm: 30 },
  { id: "s10", weight: 10, kind: "steel", color: PLATE_COLORS.grey, darkLabel: false, diameterMm: 232, thicknessMm: 25 },
  { id: "s5", weight: 5, kind: "steel", color: PLATE_COLORS.grey, darkLabel: false, diameterMm: 205, thicknessMm: 20 },
  { id: "s2_5", weight: 2.5, kind: "steel", color: PLATE_COLORS.grey, darkLabel: false, diameterMm: 160, thicknessMm: 16 },
  { id: "s1_25", weight: 1.25, kind: "steel", color: PLATE_COLORS.grey, darkLabel: false, diameterMm: 140, thicknessMm: 12 },
];

export const FRACTIONS: Plate[] = [
  { id: "f1", weight: 1, kind: "fraction", color: PLATE_COLORS.red, darkLabel: false, diameterMm: 135, thicknessMm: 13 },
  { id: "f075", weight: 0.75, kind: "fraction", color: PLATE_COLORS.blue, darkLabel: false, diameterMm: 125, thicknessMm: 12 },
  { id: "f05", weight: 0.5, kind: "fraction", color: PLATE_COLORS.yellow, darkLabel: true, diameterMm: 115, thicknessMm: 11 },
  { id: "f025", weight: 0.25, kind: "fraction", color: PLATE_COLORS.green, darkLabel: false, diameterMm: 105, thicknessMm: 10 },
];

export const ALL_PLATES: Plate[] = [...BUMPERS, ...STEEL, ...FRACTIONS];

export const PLATE_BY_ID: Record<string, Plate> = Object.fromEntries(
  ALL_PLATES.map((p) => [p.id, p]),
);

// Bar options. `type` drives the drawing: a straight shaft, or the bent shaft
// of an Olympic EZ-curl bar. Editable per user later.
export type BarType = "straight" | "ez";
export type BarOption = { weight: number; label: string; type: BarType };

export const BARS: BarOption[] = [
  { weight: 45, label: "45", type: "straight" },
  { weight: 15, label: "15", type: "straight" },
  { weight: 19, label: "EZ", type: "ez" },
];

/**
 * The plates that make `total` on a bar of `barWeight`, as plate ids, one id
 * per pair, heaviest first: 45/35/25/10 bumpers, then 5 and 2.5 steel, then
 * fractions. Whatever can't be made from these is left off, so the
 * calculator shows the nearest load below. Empty when the total is the bar or
 * less.
 */
export function platesFor(total: number, barWeight: number): string[] {
  let perSide = (total - barWeight) / 2;
  if (!(perSide > 0)) return [];
  const order = ["b45", "b35", "b25", "b10", "s5", "s2_5", "f1", "f075", "f05", "f025"];
  const out: string[] = [];
  for (const id of order) {
    const w = PLATE_BY_ID[id].weight;
    while (perSide >= w - 1e-9) {
      out.push(id);
      perSide -= w;
    }
  }
  return out;
}

export function fmtWeight(lb: number): string {
  return Number.isInteger(lb) ? String(lb) : String(Math.round(lb * 100) / 100);
}

// ---------------------------------------------------------------------------
// The household's plates (v0.867). Counted in pairs; fractional plates only
// for a max test's last attempts. With none entered, the calculator loads
// whatever it likes (as before).

import type { PlateStock } from "@/lib/workouts/library";

/** The drawing for a plate on hand. */
export function plateIdFor(kind: PlateStock["kind"], weight: number): string | null {
  const w = String(weight).replace(".", "_");
  if (kind === "bumper") return PLATE_BY_ID[`b${w}`] ? `b${w}` : null;
  if (kind === "fractional") {
    const f = FRACTIONS.find((p) => p.weight === weight);
    return f?.id ?? null;
  }
  // Steel and change: big iron plates, else the small steel ones.
  if (weight >= 25) return PLATE_BY_ID[`i${w}`] ? `i${w}` : null;
  return PLATE_BY_ID[`s${w}`] ? `s${w}` : null;
}

export type OwnedPlate = { id: string; pairs: number };

/** Plates on hand as drawings with pairs; fractional ones only when asked. */
export function ownedPlates(stock: readonly PlateStock[] | null | undefined, fractions = false): OwnedPlate[] | null {
  if (!stock || stock.length === 0) return null;
  const out: OwnedPlate[] = [];
  for (const s of stock) {
    if (s.pairs <= 0 || (s.kind === "fractional" && !fractions)) continue;
    const id = plateIdFor(s.kind, s.weight);
    if (!id) continue;
    const had = out.find((o) => o.id === id);
    if (had) had.pairs += s.pairs;
    else out.push({ id, pairs: s.pairs });
  }
  return out.sort((a, b) => PLATE_BY_ID[b.id].weight - PLATE_BY_ID[a.id].weight);
}

/** The heaviest a bar can be loaded with these plates. */
export function maxLoad(barWeight: number, owned: readonly OwnedPlate[] | null): number | null {
  if (!owned) return null;
  return barWeight + owned.reduce((t, o) => t + PLATE_BY_ID[o.id].weight * 2 * o.pairs, 0);
}

/**
 * The plates for `total` from what's owned (one id per pair, heaviest first):
 * the closest load at or under it, loaded as people load a bar (v0.876.6):
 * the heaviest plates that still make the weight, then the rest. 60 a side is
 * 45 + 10 + 5, not 35 + 25 (fewer plates, but a set that just had a 45 on
 * would have it taken off again). Bounded by each plate's pairs; worked out
 * in quarter pounds.
 */
export function platesFromOwned(total: number, barWeight: number, owned: readonly OwnedPlate[]): string[] {
  const target = Math.floor(((total - barWeight) / 2) * 4 + 1e-6);
  if (target <= 0) return [];
  const groups = owned
    .map((o) => ({ id: o.id, u: Math.round(PLATE_BY_ID[o.id].weight * 4), n: o.pairs }))
    .filter((g) => g.u > 0 && g.n > 0)
    .sort((a, b) => b.u - a.u || PLATE_BY_ID[b.id].diameterMm - PLATE_BY_ID[a.id].diameterMm);
  // reach[g][u]: u quarter pounds can be made from groups g.. onward.
  const reach: Uint8Array[] = Array.from({ length: groups.length + 1 }, () => new Uint8Array(target + 1));
  reach[groups.length][0] = 1;
  for (let g = groups.length - 1; g >= 0; g--) {
    const { u: w, n } = groups[g];
    const next = reach[g + 1];
    const row = reach[g];
    for (let u = 0; u <= target; u++) {
      for (let c = 0; c <= n && c * w <= u; c++) {
        if (next[u - c * w]) {
          row[u] = 1;
          break;
        }
      }
    }
  }
  let rem = target;
  while (rem > 0 && !reach[0][rem]) rem--;
  const out: string[] = [];
  groups.forEach((gr, g) => {
    for (let c = Math.min(gr.n, Math.floor(rem / gr.u)); c >= 0; c--) {
      if (reach[g + 1][rem - c * gr.u]) {
        for (let i = 0; i < c; i++) out.push(gr.id);
        rem -= c * gr.u;
        break;
      }
    }
  });
  return out;
}

/** The plates for `total`: from what's owned when entered, else any. */
export function platesForStock(total: number, barWeight: number, owned: readonly OwnedPlate[] | null): string[] {
  return owned ? platesFromOwned(total, barWeight, owned) : platesFor(total, barWeight);
}

/** The heaviest load at or under `total` that can be made (v0.867). */
export function loadableAtOrUnder(total: number, barWeight: number, owned: readonly OwnedPlate[] | null): number {
  if (!owned || total <= barWeight) return total;
  return barWeight + platesFromOwned(total, barWeight, owned).reduce((t, id) => t + PLATE_BY_ID[id].weight * 2, 0);
}
