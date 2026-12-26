import { describe, expect, it } from "vitest";
import * as L from "@/lib/workouts/core-library";
import { PROGRAMS, type Scheme } from "@/lib/workouts/programs";
import { programFlows } from "@/lib/workouts/program-flow";

/** Owner rule (v0.904.2): movements done together have the same number of
 *  sets, so no set is left on its own at the end. */
const setsOf = (s: Scheme): number | null => ("sets" in s ? (s as { sets: number }).sets : "reps" in s && Array.isArray(s.reps) ? s.reps.length : null);

describe("movements done together have even sets", () => {
  it("library pairs and circuits", () => {
    const all = (Object.values(L).filter(Array.isArray).flat() as { id?: string; flow?: string; moves?: { name: string; sets: number }[] }[]).filter(
      (w) => w?.flow && w.moves,
    );
    expect(all.length).toBeGreaterThan(5);
    for (const w of all) {
      const sets = w.moves!.map((m) => m.sets);
      if (w.flow === "pairs") {
        for (let i = 0; i + 1 < sets.length; i += 2) expect(sets[i + 1], `${w.id}: ${w.moves![i].name} / ${w.moves![i + 1].name}`).toBe(sets[i]);
        expect(sets.length % 2, `${w.id} has an odd movement out`).toBe(0);
      } else {
        expect(new Set(sets).size, `${w.id}: ${sets.join(", ")}`).toBe(1);
      }
    }
  });
  it("program flows", () => {
    for (const p of PROGRAMS) {
      p.days.forEach((d) => {
        const roles = d.roles.map((r) => r.key);
        for (const f of programFlows(p.key, roles)) {
          if (f.kind === "clock" || f.kind === "density") continue;
          const sets = f.roles.map((k) => setsOf(d.roles.find((r) => r.key === k)!.scheme));
          expect(new Set(sets).size, `${p.key} ${d.name} ${f.roles.join("+")}: ${sets.join(", ")}`).toBe(1);
        }
      });
    }
  });
});
