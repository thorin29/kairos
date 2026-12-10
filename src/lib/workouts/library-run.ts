import "server-only";
import { prisma } from "@/lib/prisma";
import { getSetting, setSetting } from "@/lib/settings";
import { defaultMetricFor } from "@/lib/workouts/catalog";
import { bellOf, bellsNeeded, sizesWithEnough } from "@/lib/workouts/bells";
import {
  DEFAULT_EQUIPMENT,
  PLATE_WEIGHTS,
  type BarStock,
  type PlateKind,
  type PlateStock,
  LIBRARY,
  planLibraryMerge,
  type EquipmentItem,
  type LibraryMovement,
} from "@/lib/workouts/library";

export const EQUIPMENT_KEY = "workouts.equipment";

/** Clean an equipment list from a form or the setting. */
export function cleanEquipment(raw: unknown): EquipmentItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: EquipmentItem[] = [];
  for (const r of raw.slice(0, 40)) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const label = String(o.label ?? "").trim().slice(0, 40);
    if (!label) continue;
    let key = String(o.key ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_")
      .replace(/^_|_$/g, "")
      .slice(0, 30);
    if (!key) key = label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 30);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const unit = (["lb", "kg", "in", ""] as const).find((u) => u === o.unit) ?? "";
    const sizes = (Array.isArray(o.sizes) ? o.sizes : [])
      .map(Number)
      .filter((n) => Number.isFinite(n) && n > 0 && n <= 1000)
      .map((n) => Math.round(n * 100) / 100);
    const item: EquipmentItem = {
      key,
      label,
      have: o.have !== false,
      sizes: [...new Set(sizes)].sort((a, b) => a - b).slice(0, 30),
      unit,
    };
    // How many of each size (v0.867): 1–20, for sizes still listed.
    if (o.counts && typeof o.counts === "object") {
      const counts: Record<string, number> = {};
      for (const [k, v] of Object.entries(o.counts as Record<string, unknown>)) {
        const n = Math.round(Number(v));
        if (item.sizes.includes(Number(k)) && n >= 1 && n <= 20) counts[String(Number(k))] = n;
      }
      if (Object.keys(counts).length) item.counts = counts;
    }
    if (Array.isArray(o.plates)) {
      const plates: PlateStock[] = [];
      for (const p of o.plates.slice(0, 30)) {
        const x = p as Record<string, unknown> | null;
        const kind = (["bumper", "steel", "change", "fractional"] as const).find((k) => k === x?.kind) as PlateKind | undefined;
        const weight = Number(x?.weight);
        const pairs = Math.round(Number(x?.pairs));
        if (!kind || !PLATE_WEIGHTS[kind].includes(weight) || !(pairs >= 0 && pairs <= 20)) continue;
        if (plates.some((q) => q.kind === kind && q.weight === weight)) continue;
        plates.push({ kind, weight, pairs });
      }
      item.plates = plates.sort((a, b) => b.weight - a.weight);
    }
    if (Array.isArray(o.bars)) {
      const bars: BarStock[] = [];
      for (const b of o.bars.slice(0, 6)) {
        const x = b as Record<string, unknown> | null;
        const bl = String(x?.label ?? "").trim().slice(0, 30);
        const w = Number(x?.weight);
        if (!bl || !(w > 0 && w <= 100)) continue;
        bars.push({ label: bl, weight: Math.round(w * 4) / 4, ez: x?.ez === true });
      }
      item.bars = bars;
    }
    out.push(item);
  }
  return out;
}

/**
 * A saved list from before v0.867 (one "Barbell and plates" line, no plates or
 * bars): fill in what's new, so nothing reads as missing. Plates stay empty
 * (unset) until they're entered; then the calculator loads all it likes.
 */
function upgrade(list: EquipmentItem[]): EquipmentItem[] {
  const out = list.map((e) => ({ ...e }));
  const by = (k: string) => out.find((e) => e.key === k);
  const bb = by("barbell");
  if (bb && !bb.bars) {
    bb.bars = [{ label: "Olympic barbell", weight: 45, ez: false }];
    if (bb.label === "Barbell and plates") bb.label = "Barbells";
  }
  const ez = by("ez_bar");
  if (ez && !ez.bars) ez.bars = [{ label: "EZ bar", weight: 19, ez: true }];
  for (const d of DEFAULT_EQUIPMENT) {
    if (!by(d.key) && (d.key === "plates" || d.key === "rubber_balls")) {
      out.splice(d.key === "plates" ? Math.min(out.length, 2) : out.length, 0, { ...d, sizes: [...d.sizes], plates: d.plates ? [] : undefined });
    }
  }
  const mb = by("med_balls");
  if (mb?.label === "Medicine balls") mb.label = "Wall balls (soft)";
  const sb = by("slam_ball");
  if (sb?.label === "Slam ball") sb.label = "Slam balls (no bounce)";
  return out;
}

/**
 * The bell sizes on hand for a dumbbell or kettlebell movement (v0.694), from
 * the household's equipment, in the movement's unit; null when it isn't a bell
 * movement or no sizes are listed (then weights step as usual).
 */
export async function bellSizesFor(name: string, equipment: string | null | undefined, unit: string): Promise<number[] | null> {
  // Sandbags and steel clubs step to the ones on hand too (v0.732): 60 → 80.
  const eq = (equipment ?? "").toLowerCase();
  const fixed = eq.includes("sandbags") || /sandbag|bear-hug|shuttle carry/i.test(name)
    ? "sandbags"
    : eq.includes("clubs") || /\bclubs?\b|shield cast/i.test(name)
      ? "clubs"
      : null;
  if (fixed) {
    const item = (await loadEquipment()).find((e) => e.key === fixed);
    if (!item || !item.have || item.sizes.length === 0 || (item.unit && item.unit !== unit)) return null;
    return [...item.sizes].sort((a, b) => a - b);
  }
  const bell = bellOf(name, equipment);
  if (!bell) return null;
  const item = (await loadEquipment()).find((e) => e.key === (bell === "dumbbell" ? "dumbbells" : "kettlebells"));
  if (!item || !item.have || item.sizes.length === 0 || (item.unit && item.unit !== unit)) return null;
  // Enough of a size for the movement (v0.867): two for one in each hand.
  const enough = sizesWithEnough(item.sizes, item.counts, bellsNeeded(name, bell));
  return (enough.length ? enough : item.sizes).sort((a, b) => a - b);
}

/** The bars and plates on hand (v0.867), for the calculator and barbell targets. */
export async function calculatorStock(): Promise<{ bars: BarStock[]; plates: PlateStock[] | null }> {
  const list = await loadEquipment();
  const bars = list
    .filter((e) => (e.key === "barbell" || e.key === "ez_bar") && e.have)
    .flatMap((e) => e.bars ?? []);
  const plates = list.find((e) => e.key === "plates" && e.have)?.plates ?? [];
  return {
    bars: bars.length ? bars : [{ label: "Olympic barbell", weight: 45, ez: false }],
    plates: plates.some((p) => p.pairs > 0) ? plates : null,
  };
}

/** The household's equipment: what's saved, else the starting list. */
export async function loadEquipment(): Promise<EquipmentItem[]> {
  const raw = await getSetting(EQUIPMENT_KEY);
  if (!raw) return DEFAULT_EQUIPMENT.map((e) => ({ ...e, sizes: [...e.sizes] }));
  try {
    const list = cleanEquipment(JSON.parse(raw));
    return list.length ? upgrade(list) : DEFAULT_EQUIPMENT.map((e) => ({ ...e, sizes: [...e.sizes] }));
  } catch {
    return DEFAULT_EQUIPMENT.map((e) => ({ ...e, sizes: [...e.sizes] }));
  }
}

export async function saveEquipment(list: unknown): Promise<EquipmentItem[]> {
  const clean = cleanEquipment(list);
  await setSetting(EQUIPMENT_KEY, JSON.stringify(clean));
  return clean;
}

export type LibraryStatus = {
  total: number;
  /** Library movements not in the pool yet, for "pick". */
  add: { key: string; name: string; category: string; muscleGroup: string | null }[];
  /** Pool movements that would pick up tags and a how-to. */
  tag: number;
};

async function poolForMerge() {
  return (await prisma.poolExercise.findMany({
    select: { id: true, name: true, category: true, libraryKey: true, ownerId: true },
  })) as { id: string; name: string; category: string; libraryKey: string | null; ownerId: string | null }[];
}

export async function libraryStatus(): Promise<LibraryStatus> {
  const plan = planLibraryMerge(await poolForMerge());
  return {
    total: LIBRARY.length,
    add: plan.add.map((e) => ({ key: e.key, name: e.name, category: e.category, muscleGroup: e.muscleGroup })),
    tag: plan.tag.length,
  };
}

const tags = (e: LibraryMovement) => ({
  libraryKey: e.key,
  pattern: e.pattern,
  equipment: e.equipment.join(","),
  ladderKey: e.ladder?.[0] ?? null,
  ladderStep: e.ladder?.[1] ?? null,
});

/**
 * Add library movements to the shared pool (all, or the picked keys) and tag
 * every matching pool movement. Existing names, settings and how-tos are kept;
 * a missing how-to is filled. Running it again does nothing new.
 */
export async function applyLibrary(keys?: readonly string[] | null): Promise<{ added: number; tagged: number }> {
  const plan = planLibraryMerge(await poolForMerge());
  const pick = keys ? new Set(keys) : null;
  const add = pick ? plan.add.filter((e) => pick.has(e.key)) : plan.add;

  let tagged = 0;
  for (const t of plan.tag) {
    const row = (await prisma.poolExercise.findUnique({
      where: { id: t.id },
      select: { about: true, metric: true, category: true },
    })) as { about: string | null; metric: string | null; category: string } | null;
    if (!row) continue;
    // A bodyweight movement with no "Logs as" of its own logs reps (v0.629).
    const reps = !row.metric && row.category === t.entry.category && t.entry.metric === "REPS";
    await prisma.poolExercise.update({
      where: { id: t.id },
      data: { ...tags(t.entry), ...(row.about ? {} : { about: t.entry.about }), ...(reps ? { metric: "REPS" as never } : {}) },
    });
    tagged++;
  }

  const counts = new Map<string, number>();
  let added = 0;
  for (const e of add) {
    const base =
      counts.get(e.category) ?? (await prisma.poolExercise.count({ where: { category: e.category as never } }));
    counts.set(e.category, base + 1);
    const ok = await prisma.poolExercise
      .create({
        data: {
          category: e.category as never,
          name: e.name,
          muscleGroup: e.category === "WEIGHTS" ? (e.muscleGroup as never) : null,
          metric: e.metric === defaultMetricFor(e.category) ? null : (e.metric as never),
          sortOrder: base,
          about: e.about,
          ...tags(e),
        },
      })
      .then(() => true)
      .catch(() => false);
    if (ok) added++;
  }
  return { added, tagged };
}

/** Set or clear a movement's how-to. */
export async function setPoolAbout(id: string, about: string): Promise<void> {
  const clean = about.trim().slice(0, 600);
  await prisma.poolExercise.update({ where: { id }, data: { about: clean || null } }).catch(() => {});
}
