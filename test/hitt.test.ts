import { describe, expect, it } from "vitest";
import { HITT_CARDS } from "@/lib/workouts/hitt-cards";
import { HITT_TYPES, HITT_WEEK, hittCard, hittDayCard, hittGearNeeded, hittStandIn, hittWeek } from "@/lib/workouts/hitt";
import { programByKey } from "@/lib/workouts/programs";

describe("USMC HITT cards (v0.902)", () => {
  it("has all 125: 25 of each type", () => {
    expect(HITT_CARDS).toHaveLength(125);
    for (const t of HITT_TYPES) expect(HITT_CARDS.filter((c) => c.type === t).map((c) => c.n)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
  });
  it("Warrior 1 is as printed", () => {
    const c = hittCard("WARRIOR", 1)!;
    expect(c.sections.map((s) => s.key)).toEqual(["prep", "agility", "strength", "flexibility"]);
    const st = c.sections[2].items!;
    expect(st[0]).toEqual({ name: "Deadlift", sets: 4, reps: 6, rest: 90 });
    expect(st[3]).toEqual({ name: "Ammo Can Lateral Lunge", sets: 3, time: 30, rest: 15 });
  });
  it("the week runs Warrior, Athlete, Reload, Combat, Company, Reload; 25 weeks then again", () => {
    expect(HITT_WEEK).toEqual(["WARRIOR", "ATHLETE", "RELOAD", "COMBAT", "COMPANY", "RELOAD"]);
    expect([1, 25, 26].map(hittWeek)).toEqual([1, 25, 1]);
    const p = programByKey("usmc-hitt")!;
    expect(p.weeks).toBe(25);
    expect(p.days.map((d) => d.name)).toEqual(["Warrior", "Athlete", "Reload", "Combat", "Company", "Reload"]);
  });
});

describe("HITT for a household (v0.902)", () => {
  const none = new Set<string>();
  it("stands in for gear that isn't there, and not when it is", () => {
    expect(hittStandIn("Ammo Can Lateral Lunge", none)).toBe("Dumbbell Lateral Lunge (30 lb)");
    expect(hittStandIn("Ammo Can Lateral Lunge", new Set(["ammo_can"]))).toBeNull();
    expect(hittStandIn("Rope Alternating Waves", none)).toBe("Slam ball slams");
    expect(hittStandIn("Rope Side Plank", none)).toBe("Side plank");
    expect(hittStandIn("Sled Pull", none)).toBe("Sandbag drag");
    expect(hittStandIn("Tire Flip", none)).toBe("Sandbag over shoulder");
    expect(hittStandIn("Deadlift", none)).toBeNull();
  });
  it("splits strength and power into the primary lifts, then the circuit", () => {
    const d = hittDayCard(hittCard("WARRIOR", 1)!, none);
    const parts = d.sections.map((s) => `${s.key}:${s.part}`);
    expect(parts).toEqual(["prep:list", "agility:list", "strength:lifts", "strength:circuit", "flexibility:list"]);
    expect(d.sections[3].circuit).toEqual({ work: 30, rest: 15, rounds: 3 });
  });
  it("runs Company alone: the stations as a circuit, 30 s each, 15 s between, 2 rounds", () => {
    const d = hittDayCard(hittCard("COMPANY", 1)!, none);
    const m = d.sections.find((s) => s.key === "metcon")!;
    expect(m.part).toBe("circuit");
    expect(m.lines).toHaveLength(10);
    expect(m.circuit).toEqual({ work: 30, rest: 15, rounds: 2 });
    expect(d.sections.find((s) => s.key === "squad")!.text).toMatch(/100yds/);
  });
  it("lists the gear the program wants, with what's missing", () => {
    const g = hittGearNeeded(new Set(["trx", "kettlebells"]));
    const keys = g.map((x) => x.key);
    for (const k of ["ammo_can", "battle_rope", "cones", "agility_ladder", "hurdles", "foam_roller", "trx"]) expect(keys).toContain(k);
    expect(g.find((x) => x.key === "trx")!.have).toBe(true);
    expect(g.find((x) => x.key === "cones")!.have).toBe(false);
  });
});
