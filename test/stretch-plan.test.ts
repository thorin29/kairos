import { describe, expect, it } from "vitest";
import { proposeStretchWeek, stretchRotationFor, cleanStretchRoles } from "@/lib/workouts/stretch-plan";
import type { SplitsRole } from "@/lib/workouts/splits-plan";

const week = (rest: number[] = [0]) =>
  [0, 1, 2, 3, 4, 5, 6].map((dow) => ({ dow, rest: rest.includes(dow), busy: !rest.includes(dow), sports: 0 }));

describe("proposeStretchWeek", () => {
  it("picks three spread-out days on its own, never the rest day", () => {
    const on = proposeStretchWeek(week(), null).filter((d) => d.role === "on").map((d) => d.dow);
    expect(on).toHaveLength(3);
    expect(on).not.toContain(0);
  });

  it("picks two days beside Goalie splits, not on a long day", () => {
    const splits: SplitsRole[] = ["off", "short", "long", "short", "middle", "long", "short"];
    const out = proposeStretchWeek(week(), splits);
    const on = out.filter((d) => d.role === "on").map((d) => d.dow);
    expect(on).toHaveLength(2);
    expect(on).not.toContain(2);
    expect(on).not.toContain(5);
    // The middle-split day leaves room for the hamstrings.
    expect(on).toContain(4);
  });
});

describe("stretchRotationFor", () => {
  it("leaves the hips out on a splits day", () => {
    expect(stretchRotationFor("short")).not.toContain("lib:stretch-hips");
    expect(stretchRotationFor("short")).not.toContain("lib:stretch-hamstrings");
    expect(stretchRotationFor("middle")).toContain("lib:stretch-hamstrings");
    expect(stretchRotationFor(null)).toContain("lib:stretch-hips");
  });

  it("cleans roles", () => {
    expect(cleanStretchRoles(["on", "x", "off"])).toEqual(["on", "off", "off", "off", "off", "off", "off"]);
  });
});
