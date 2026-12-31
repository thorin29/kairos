import { describe, expect, it } from "vitest";
import { parseScheme, programByKey, schemeKey, schemeLabel, targetsFor, type Scheme } from "@/lib/workouts/programs";
import { LIBRARY, nameKey } from "@/lib/workouts/library";
import { extraScheme, liftMoreGroup, liftsRef, offered, parseLiftsRef, resolveList } from "@/lib/workouts/extra-lifts";

const arnold = programByKey("arnold-split")!;
const phat = programByKey("phat")!;
const t = (scheme: Scheme, extra: Partial<Parameters<typeof targetsFor>[0]> = {}) =>
  targetsFor({ program: phat, week: 1, scheme, unit: "lb", last: [], ...extra });

describe("set schemes (v0.903)", () => {
  it("round-trip", () => {
    for (const raw of ["reps:10-6-4", "speed:6x3@65"]) expect(schemeKey(parseScheme(raw)!)).toBe(raw);
    expect(schemeLabel(parseScheme("reps:10-6-4")!)).toBe("3 sets · 10, 6, 4");
    expect(parseScheme("speed:6x3@20")).toBeNull();
  });
  it("speed sets are 65% of the heavy day's weight", () => {
    const s = t({ kind: "SPEED", sets: 6, reps: 3, pct: 65 }, { powerWeight: 200 });
    expect(s).toHaveLength(6);
    expect(s.every((x) => x.weight === 130 && x.reps === 3)).toBe(true);
  });
  it("10, 6, 4 keeps each set's weight, then everything goes up a step", () => {
    const scheme: Scheme = { kind: "REPS", reps: [10, 6, 4] };
    const last = [
      { weight: 185, reps: 10 },
      { weight: 225, reps: 6 },
      { weight: 255, reps: 3 },
    ];
    expect(t(scheme, { last, lower: true, progress: true }).map((x) => x.weight)).toEqual([185, 225, 255]);
    const done = last.map((x, i) => (i === 2 ? { ...x, reps: 4 } : x));
    expect(t(scheme, { last: done, lower: true, progress: true }).map((x) => x.weight)).toEqual([195, 235, 265]);
    expect(t(scheme, { last: done, lower: true }).map((x) => x.weight)).toEqual([185, 225, 255]);
  });
  it("double progression: a range goes up once every set reaches the top", () => {
    const last = Array.from({ length: 5 }, () => ({ weight: 135, reps: 12 }));
    const s = targetsFor({ program: arnold, week: 1, scheme: { kind: "RANGE", sets: 5, min: 8, max: 12 }, unit: "lb", last, progress: true });
    expect(s[0]).toMatchObject({ weight: 140, reps: 8 });
  });
});

describe("the Arnold split and PHAT (v0.903)", () => {
  it("Arnold: six days, chest and back, shoulders and arms, legs, twice, abs every day", () => {
    expect(arnold.days.map((d) => d.name)).toEqual(["Chest & back", "Shoulders & arms", "Legs", "Chest & back", "Shoulders & arms", "Legs"]);
    expect(arnold.defaultDays).toEqual([1, 2, 3, 4, 5, 6]);
    expect(arnold.days.every((d) => d.roles.some((r) => r.muscleGroup === "CORE"))).toBe(true);
    const cb = arnold.days[0].roles;
    expect(cb.filter((r) => r.muscleGroup === "CHEST")).toHaveLength(3);
    expect(cb.find((r) => r.key === "deadlift")!.scheme).toEqual({ kind: "REPS", reps: [10, 6, 4] });
    expect(arnold.allProgress).toBe(true);
  });
  it("PHAT: two power days, three volume days that start with speed sets", () => {
    expect(phat.days.map((d) => d.name)).toEqual(["Upper power", "Lower power", "Back & shoulders", "Lower body", "Chest & arms"]);
    expect(phat.defaultDays).toEqual([1, 2, 4, 5, 6]);
    for (const i of [2, 3, 4]) expect(phat.days[i].roles[0].scheme.kind).toBe("SPEED");
    expect(phat.days[0].roles[0].scheme).toEqual({ kind: "RANGE", sets: 3, min: 3, max: 5 });
    expect(phat.days[4].roles.filter((r) => r.muscleGroup === "CHEST")).toHaveLength(4);
  });
  it("every lift has a movement in the library (the home-gym stand-in for a machine)", () => {
    const lib = new Set(LIBRARY.map((m) => nameKey(m.name)));
    for (const p of [arnold, phat]) {
      for (const d of p.days) {
        for (const r of d.roles) {
          // At least one of its names is in the library.
          expect(r.match.some((n) => lib.has(nameKey(n))), `${p.key} ${d.name} ${r.key}`).toBe(true);
        }
      }
    }
  });
});

describe("Lift more (v0.903)", () => {
  const pool = [
    { id: "a1aaaaaaaa", name: "Bench press", muscleGroup: "CHEST" },
    { id: "b2bbbbbbbb", name: "Incline dumbbell press", muscleGroup: "CHEST" },
    { id: "c3cccccccc", name: "Dumbbell fly", muscleGroup: "CHEST" },
    { id: "d4dddddddd", name: "Push-up", muscleGroup: "CHEST" },
    { id: "e5eeeeeeee", name: "Decline bench press", muscleGroup: "CHEST" },
  ];
  it("defaults come from the pool by name, topped up with the group's others", () => {
    expect(resolveList("CHEST", null, pool).map((p) => p.name)).toEqual(["Incline dumbbell press", "Dumbbell fly", "Push-up"]);
    expect(resolveList("CHEST", null, pool.slice(0, 2)).map((p) => p.name)).toEqual(["Incline dumbbell press", "Bench press"]);
  });
  it("a saved list wins, in its order, without what's left the pool", () => {
    expect(resolveList("CHEST", ["e5eeeeeeee", "zzzzzzzzzz", "a1aaaaaaaa"], pool).map((p) => p.id)).toEqual(["e5eeeeeeee", "a1aaaaaaaa"]);
    expect(resolveList("CHEST", [], pool)).toEqual([]);
  });
  it("offers three not already on the day", () => {
    const list = resolveList("CHEST", ["b2bbbbbbbb", "c3cccccccc", "d4dddddddd", "e5eeeeeeee"], pool);
    expect(offered(list, new Set(["c3cccccccc"])).map((p) => p.id)).toEqual(["b2bbbbbbbb", "d4dddddddd", "e5eeeeeeee"]);
  });
  it("its ref, sets and groups", () => {
    expect(parseLiftsRef(liftsRef("CHEST", ["b2bbbbbbbb", "c3cccccccc"]))).toEqual({ group: "CHEST", ids: ["b2bbbbbbbb", "c3cccccccc"] });
    expect(parseLiftsRef("CORE|b2bbbbbbbb")).toBeNull();
    expect(extraScheme("Dumbbell fly")).toBe("range:3x12-15");
    expect(extraScheme("Incline dumbbell press")).toBe("range:3x8-12");
    // A deadlift day's own posterior-chain list (0.927.0; legs before).
    expect(liftMoreGroup("DEADLIFT")).toBe("DEADLIFT");
    const pool = [
      { id: "a", name: "Romanian deadlift", muscleGroup: "DEADLIFT" },
      { id: "b", name: "Hip thrust", muscleGroup: "LEGS" },
      { id: "c", name: "Dumbbell lunge", muscleGroup: "LEGS" },
    ];
    expect(resolveList("DEADLIFT", null, pool).map((p) => p.name)).toEqual(["Romanian deadlift", "Hip thrust"]);
    expect(liftMoreGroup("CORE")).toBeNull();
  });
});
