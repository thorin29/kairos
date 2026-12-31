import { describe, expect, it } from "vitest";
/**
 * Wide-grip bench for BBB's 5 × 10 (0.925.0): offered on bench day like the
 * front squat on squat day, from the library when the pool doesn't have it.
 * Needs DATABASE_URL.
 */
describe.skipIf(!process.env.DATABASE_URL)("BBB wide-grip bench (0.925.0)", () => {
  it("offers wide-grip bench for bench day's 5 × 10", async () => {
    const { prisma } = await import("@/lib/prisma");
    const uid = (await prisma.user.create({ data: { name: `W ${Math.random().toString(36).slice(2, 8)}` } })).id;
    const { loadProgramChoices } = await import("@/lib/workouts/program-run");
    const bbb = (await loadProgramChoices(uid, { fresh: true })).find((p) => p.key === "wendler-bbb")!;
    const bench = bbb.days.flatMap((d) => d.roles).find((r) => r.key === "bench")!;
    expect(bench.suppOptions?.map((o) => o.name.toLowerCase())).toContain("wide-grip bench press");
  });
});
