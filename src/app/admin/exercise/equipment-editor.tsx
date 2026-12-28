"use client";

import { Select } from "@/components/select";

import { useMemo, useState, useTransition } from "react";
import { Card, SectionHeading } from "@/components/ui";
import { PlusIcon, TrashIcon } from "@/components/icons";
import {
  GEAR_CATALOG,
  PLATE_KIND_LABEL,
  PLATE_WEIGHTS,
  type BarStock,
  type EquipmentItem,
  type PlateKind,
  type PlateStock,
} from "@/lib/workouts/library";
import { maxLoad, ownedPlates } from "@/lib/workouts/plates";
import { saveGarageLength, saveHouseholdEquipment } from "@/lib/actions/workouts";

/*
 * The household's equipment (v0.867), by what it is instead of one line of
 * comma-separated sizes each:
 *   Bars       each bar and its weight; the calculator offers exactly these
 *   Plates     pairs of each plate by kind; fractional only for a max test
 *   Bells      each weight as a chip with how many (two in each hand needs 2)
 *   Balls, clubs, sandbags, boxes   each size as a chip
 *   Gear       on/off, from the list the movements know
 */

const FIELD = "h-9 rounded-full border border-hairline bg-surface px-3 text-sm outline-none focus:border-accent";
const BUTTON =
  "inline-flex h-9 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-semibold text-on-accent disabled:opacity-40";
const CHIP = "inline-flex h-9 items-center gap-1 rounded-full border border-hairline bg-surface px-3 text-sm";
const ADD = "inline-flex h-9 items-center gap-1 rounded-full border border-dashed border-accent px-3 text-sm font-semibold text-accent";

const COUNTED = new Set(["dumbbells", "kettlebells", "clubs"]);
const SIZED: { key: string; label: string; note?: string }[] = [
  { key: "dumbbells", label: "Dumbbells", note: "One in each hand needs 2 of a weight." },
  { key: "kettlebells", label: "Kettlebells", note: "Two of a weight allows double-bell work." },
  { key: "clubs", label: "Steel clubs" },
  { key: "sandbags", label: "Sandbags" },
  { key: "med_balls", label: "Wall balls (soft)", note: "Throws and wall balls against a wall." },
  { key: "rubber_balls", label: "Rubber medicine balls (bounce)", note: "Rebound throws off a wall or the floor." },
  { key: "slam_ball", label: "Slam balls (no bounce)", note: "Slams into the floor." },
  { key: "boxes", label: "Plyo boxes" },
];
const SPECIAL = new Set(["barbell", "ez_bar", "plates", ...SIZED.map((s) => s.key)]);

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : String(n));

function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${on ? "bg-accent" : "bg-hairline"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow transition-all ${on ? "left-[1.1rem]" : "left-0.5"}`} />
    </button>
  );
}

function Stepper({ value, label, onChange }: { value: number; label: string; onChange: (v: number) => void }) {
  return (
    <span className="inline-flex items-center gap-1">
      <button type="button" aria-label={`Fewer ${label}`} onClick={() => onChange(Math.max(0, value - 1))} className="h-7 w-7 rounded-full text-muted hover:bg-ink/5">
        −
      </button>
      <span className="tabular w-5 text-center text-sm font-semibold">{value}</span>
      <button type="button" aria-label={`More ${label}`} onClick={() => onChange(Math.min(20, value + 1))} className="h-7 w-7 rounded-full text-muted hover:bg-ink/5">
        +
      </button>
    </span>
  );
}

export function EquipmentEditor({ items, garageFeet }: { items: EquipmentItem[]; garageFeet: number }) {
  const [list, setList] = useState<EquipmentItem[]>(items);
  const [garage, setGarage] = useState(String(garageFeet));
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState<Record<string, string>>({});

  const get = (key: string) => list.find((e) => e.key === key);
  const put = (key: string, patch: Partial<EquipmentItem>, base?: EquipmentItem) => {
    setSaved(false);
    setList((prev) =>
      prev.some((e) => e.key === key) ? prev.map((e) => (e.key === key ? { ...e, ...patch } : e)) : [...prev, { ...(base as EquipmentItem), ...patch }],
    );
  };

  // Bars: straight ones live on "barbell", EZ ones on "ez_bar" (movements ask for those keys).
  const bars: BarStock[] = [...(get("barbell")?.bars ?? []), ...(get("ez_bar")?.bars ?? [])];
  const setBars = (next: BarStock[]) => {
    const straight = next.filter((b) => !b.ez);
    const ez = next.filter((b) => b.ez);
    put("barbell", { bars: straight, have: straight.length > 0 }, { key: "barbell", label: "Barbells", have: true, sizes: [], unit: "lb" });
    put("ez_bar", { bars: ez, have: ez.length > 0 }, { key: "ez_bar", label: "EZ bar", have: true, sizes: [], unit: "lb" });
  };

  const plates: PlateStock[] = get("plates")?.plates ?? [];
  const pairsOf = (kind: PlateKind, weight: number) => plates.find((p) => p.kind === kind && p.weight === weight)?.pairs ?? 0;
  const setPairs = (kind: PlateKind, weight: number, pairs: number) => {
    const rest = plates.filter((p) => !(p.kind === kind && p.weight === weight));
    put("plates", { plates: pairs > 0 ? [...rest, { kind, weight, pairs }] : rest, have: true }, { key: "plates", label: "Plates", have: true, sizes: [], unit: "lb" });
  };
  const heaviest = useMemo(() => {
    const owned = ownedPlates(plates);
    const bar = bars.find((b) => !b.ez) ?? bars[0];
    return owned && bar ? { bar, load: maxLoad(bar.weight, owned) } : null;
  }, [plates, bars]);

  const save = () =>
    startTransition(async () => {
      setList(await saveHouseholdEquipment(list));
      setGarage(String(await saveGarageLength(Number(garage))));
      setSaved(true);
    });

  const gear = [
    ...GEAR_CATALOG.map((g) => ({ key: g.key, label: get(g.key)?.label ?? g.label, have: !!get(g.key)?.have, custom: false })),
    ...list.filter((e) => !SPECIAL.has(e.key) && !GEAR_CATALOG.some((g) => g.key === e.key)).map((e) => ({ key: e.key, label: e.label, have: e.have, custom: true })),
  ];

  return (
    <section className="space-y-5">
      <SectionHeading>Equipment</SectionHeading>

      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">Bars and plates</h3>
        <Card className="divide-y divide-hairline">
          <div className="space-y-2 p-4">
            <p className="font-semibold">Bars</p>
            {bars.map((b, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2">
                <input
                  value={b.label}
                  aria-label="Bar name"
                  onChange={(e) => setBars(bars.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                  className={`${FIELD} min-w-[10rem] flex-1`}
                />
                <input
                  value={fmt(b.weight)}
                  aria-label={`${b.label} weight`}
                  inputMode="decimal"
                  onChange={(e) => setBars(bars.map((x, j) => (j === i ? { ...x, weight: Number(e.target.value) || 0 } : x)))}
                  className={`${FIELD} tabular w-20 text-right`}
                />
                <span className="text-sm text-muted">lb</span>
                <label className="flex items-center gap-1.5 text-sm">
                  <input type="checkbox" checked={b.ez} onChange={(e) => setBars(bars.map((x, j) => (j === i ? { ...x, ez: e.target.checked } : x)))} className="h-4 w-4 accent-accent" />
                  EZ
                </label>
                <button type="button" aria-label={`Remove ${b.label}`} onClick={() => setBars(bars.filter((_, j) => j !== i))} className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-red-50 hover:text-red-700">
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button type="button" className={ADD} onClick={() => setBars([...bars, { label: "Bar", weight: 45, ez: false }])}>
              <PlusIcon className="h-4 w-4" />
              Add bar
            </button>
          </div>
          <div className="space-y-3 p-4">
            <div>
              <p className="font-semibold">Plates</p>
              <p className="text-xs text-muted">Pairs of each. Fractional plates are only used in a max test.</p>
            </div>
            {(Object.keys(PLATE_WEIGHTS) as PlateKind[]).map((kind) => (
              <div key={kind} className="space-y-1">
                <p className="text-xs font-semibold text-muted">{PLATE_KIND_LABEL[kind]}</p>
                <div className="flex flex-wrap gap-2">
                  {PLATE_WEIGHTS[kind].map((w) => (
                    <span key={w} className={`${CHIP} ${pairsOf(kind, w) > 0 ? "border-accent" : ""}`}>
                      <span className="tabular w-8 font-semibold">{fmt(w)}</span>
                      <Stepper value={pairsOf(kind, w)} label={`${PLATE_KIND_LABEL[kind]} ${fmt(w)} pairs`} onChange={(v) => setPairs(kind, w, v)} />
                    </span>
                  ))}
                </div>
              </div>
            ))}
            {heaviest ? (
              <p className="text-xs text-muted">
                Heaviest on the {heaviest.bar.label}: {fmt(heaviest.load ?? 0)} lb
              </p>
            ) : (
              <p className="text-xs text-muted">With no plates entered, the calculator loads any plate.</p>
            )}
          </div>
        </Card>
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">Weights and balls</h3>
        <Card className="divide-y divide-hairline">
          {SIZED.map(({ key, label, note }) => {
            const e = get(key) ?? { key, label, have: false, sizes: [], unit: key === "boxes" ? "in" : "lb" };
            const counted = COUNTED.has(key);
            return (
              <div key={key} className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{label}</p>
                    {note && <p className="text-xs text-muted">{note}</p>}
                  </div>
                  <div className="flex items-center gap-3">
                    <Select
                      value={e.unit}
                      aria-label={`${label} unit`}
                      onChange={(ev) => put(key, { unit: ev.target.value as EquipmentItem["unit"] }, e as EquipmentItem)}
                      className={FIELD}
                    >
                      <option value="lb">lb</option>
                      <option value="kg">kg</option>
                      <option value="in">in</option>
                    </Select>
                    <Toggle on={e.have} label={`Have ${label}`} onChange={(v) => put(key, { have: v }, e as EquipmentItem)} />
                  </div>
                </div>
                {e.have && (
                  <div className="flex flex-wrap items-center gap-2">
                    {e.sizes.map((s) => {
                      const id = `${key}:${s}`;
                      const n = e.counts?.[String(s)] ?? (key === "dumbbells" ? 2 : 1);
                      return open === id ? (
                        <span key={s} className={`${CHIP} border-accent`}>
                          <span className="font-semibold">{fmt(s)}</span>
                          {counted && (
                            <Stepper
                              value={n}
                              label={`${fmt(s)} ${label}`}
                              onChange={(v) => {
                                if (v === 0) return;
                                put(key, { counts: { ...(e.counts ?? {}), [String(s)]: v } }, e as EquipmentItem);
                              }}
                            />
                          )}
                          <button
                            type="button"
                            aria-label={`Remove ${fmt(s)}`}
                            onClick={() => {
                              const counts = { ...(e.counts ?? {}) };
                              delete counts[String(s)];
                              put(key, { sizes: e.sizes.filter((x) => x !== s), counts }, e as EquipmentItem);
                              setOpen(null);
                            }}
                            className="text-muted hover:text-red-700"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                          <button type="button" onClick={() => setOpen(null)} className="text-xs font-semibold text-accent">
                            Done
                          </button>
                        </span>
                      ) : (
                        <button key={s} type="button" onClick={() => setOpen(id)} className={CHIP}>
                          <span className="font-semibold">{fmt(s)}</span>
                          {counted && <span className="text-muted">×{n}</span>}
                        </button>
                      );
                    })}
                    <form
                      className="inline-flex items-center gap-1"
                      onSubmit={(ev) => {
                        ev.preventDefault();
                        const v = Number(adding[key]);
                        if (!(v > 0) || e.sizes.includes(v)) return;
                        put(key, { sizes: [...e.sizes, v].sort((a, b) => a - b) }, e as EquipmentItem);
                        setAdding((a) => ({ ...a, [key]: "" }));
                      }}
                    >
                      <input
                        value={adding[key] ?? ""}
                        placeholder="Add"
                        aria-label={`Add a ${label} size`}
                        inputMode="decimal"
                        onChange={(ev) => setAdding((a) => ({ ...a, [key]: ev.target.value }))}
                        className="tabular h-9 w-20 rounded-full border border-dashed border-accent bg-surface px-3 text-sm outline-none"
                      />
                      <button type="submit" aria-label={`Add to ${label}`} className="flex h-9 w-9 items-center justify-center rounded-full text-accent">
                        <PlusIcon className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
        </Card>
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">Gear</h3>
        <Card className="divide-y divide-hairline">
          {gear.map((g) => (
            <div key={g.key} className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="text-sm">{g.label}</span>
              <span className="flex items-center gap-2">
                {g.custom && (
                  <button
                    type="button"
                    aria-label={`Remove ${g.label}`}
                    onClick={() => {
                      setSaved(false);
                      setList((prev) => prev.filter((e) => e.key !== g.key));
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-red-50 hover:text-red-700"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                )}
                <Toggle
                  on={g.have}
                  label={`Have ${g.label}`}
                  onChange={(v) => put(g.key, { have: v }, { key: g.key, label: g.label, have: v, sizes: [], unit: "" })}
                />
              </span>
            </div>
          ))}
          <label className="flex items-center justify-between gap-2 px-4 py-3 text-sm">
            <span className="font-semibold">Garage length</span>
            <span className="flex items-center gap-2">
              <input
                value={garage}
                aria-label="Garage length in feet"
                inputMode="numeric"
                onChange={(ev) => {
                  setSaved(false);
                  setGarage(ev.target.value);
                }}
                className={`${FIELD} tabular w-20 text-right`}
              />
              <span className="text-muted">ft</span>
            </span>
          </label>
        </Card>
      </div>

      <div className="flex items-center gap-2">
        <button type="button" disabled={pending} onClick={save} className={BUTTON}>
          Save
        </button>
        {saved && (
          <span className="text-xs text-muted" aria-live="polite">
            Saved
          </span>
        )}
      </div>
    </section>
  );
}
