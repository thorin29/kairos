import { describe, expect, it } from "vitest";
import { programFlows } from "@/lib/workouts/program-flow";
import { PROGRAMS, ODD_SQUAD } from "@/lib/workouts/programs";

describe("program lifts done together (v0.894)", () => {
  it("5/3/1 pairs its two assistance lifts each day", () => {
    const p = PROGRAMS.find((x) => x.key === "wendler-531")!;
    for (const d of p.days) {
      const f = programFlows("wendler-531", d.roles.map((r) => r.key));
      expect(f, d.name).toHaveLength(1);
      expect(f[0].kind).toBe("pairs");
      expect(f[0].roles).toEqual(d.roles.filter((r) => !r.main).map((r) => r.key));
    }
  });
  it("a missing assistance lift leaves the other on its own", () => {
    expect(programFlows("wendler-531", ["press", "dip"])).toEqual([]);
  });
  it("5/3/1 for Beginners runs push, pull and single leg or core as a circuit", () => {
    expect(programFlows("wendler-beginners", ["squat", "bench", "push", "pull", "legcore"])).toEqual([
      { kind: "circuit", title: "Assistance", roles: ["push", "pull", "legcore"] },
    ]);
  });
  it("Odd squad's density pair, every day", () => {
    for (const d of ODD_SQUAD.days) {
      const f = programFlows("odd-squad", d.roles.map((r) => r.key));
      expect(f.map((x) => x.kind), d.name).toEqual(["density"]);
    }
  });
  it("Boring But Big and the rest have none", () => {
    expect(programFlows("wendler-bbb", ["press", "chin"])).toEqual([]);
    expect(programFlows("sets-of-ten", ["squat", "bench", "row"])).toEqual([]);
  });
});
