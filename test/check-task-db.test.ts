import { beforeAll, describe, expect, it, vi } from "vitest";
let prisma: typeof import("@/lib/prisma").prisma;
let ck: typeof import("@/lib/tasks/check-tasks");

/**
 * Check-and-replace tasks (0.918.0) against a real database: one open task
 * moving through its checks, "Replaced" starting over, the last check only
 * replacing, and un-ticking putting it back. Needs DATABASE_URL.
 */
describe.skipIf(!process.env.DATABASE_URL)("check-and-replace tasks (0.918.0)", () => {
  beforeAll(async () => {
    ({ prisma } = await import("@/lib/prisma"));
    ck = await import("@/lib/tasks/check-tasks");
  });
  const at = (iso: string) => vi.setSystemTime(new Date(`${iso}T15:00:00Z`));
  const open = async (id: string) =>
    (await prisma.task.findMany({ where: { generatedFrom: ck.checkFrom(id), status: "PENDING" }, select: { id: true, dueDate: true } })).map((t) => ({
      id: t.id,
      due: t.dueDate.toISOString().slice(0, 10),
    }));
  const tick = async (taskId: string, done = true) => {
    await prisma.task.update({ where: { id: taskId }, data: { status: done ? "COMPLETE" : "PENDING", completedAt: done ? new Date() : null } });
    await ck.afterCheckTask(taskId);
  };
  const user = async () => (await prisma.user.create({ data: { name: `C ${Math.random().toString(36).slice(2, 8)}` } })).id;

  it("checks at 6 and 9, replaces by 12, and starts over when replaced", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    at("2026-12-29");
    const uid = await user();
    const r = await ck.createCheckTask({ userId: uid, title: "Check HVAC filter", checks: [9, 6], replace: 12 });
    expect(r.error).toBeNull();
    const id = r.id!;
    let o = await open(id);
    expect(o.map((x) => x.due)).toEqual(["2027-06-29"]);
    const info = await ck.checkInfo(await prisma.task.findMany({ where: { id: o[0].id } }));
    expect(info.get(o[0].id)).toEqual({
      line: "Check 1 of 3 · replaced Dec 29",
      last: false,
      lastReplaced: "2026-12-29",
      replaceBy: "2027-12-29",
      early: true,
    });

    // Still good at 6 → the 9-month check.
    at("2027-06-29");
    await tick(o[0].id);
    o = await open(id);
    expect(o.map((x) => x.due)).toEqual(["2027-09-29"]);
    // Un-ticking puts it back.
    const second = o[0].id;
    const first = (await prisma.task.findFirst({ where: { generatedFrom: ck.checkFrom(id), status: "COMPLETE" } }))!.id;
    await tick(first, false);
    expect((await open(id)).map((x) => x.due).sort()).toEqual(["2027-06-29"]);
    expect(await prisma.task.findUnique({ where: { id: second } })).toBeNull();
    await tick(first);
    o = await open(id);

    // Replaced at 9 → 6 months from that day.
    at("2027-09-30");
    expect((await ck.markReplaced(o[0].id)).error).toBeNull();
    o = await open(id);
    expect(o.map((x) => x.due)).toEqual(["2028-03-30"]);
    const c = await prisma.checkTask.findUnique({ where: { id } });
    expect([c!.step, c!.lastReplacedOn.toISOString().slice(0, 10)]).toEqual([0, "2027-09-30"]);
  });

  it("puts its reminders on every check (0.919.0)", async () => {
    at("2026-12-29");
    const uid = await user();
    const id = (await ck.createCheckTask({ userId: uid, title: "Filter", checks: [6], replace: 12, reminders: [-540, 7 * 1440] })).id!;
    const first = await prisma.task.findFirstOrThrow({ where: { generatedFrom: ck.checkFrom(id), status: "PENDING" } });
    expect(first.reminders).toEqual([7 * 1440, -540]);
    await tick(first.id);
    const second = await prisma.task.findFirstOrThrow({ where: { generatedFrom: ck.checkFrom(id), status: "PENDING" } });
    expect(second.reminders).toEqual([7 * 1440, -540]);
    // An edit with no reminders (an older app) keeps them.
    await ck.updateCheckTask(id, { userId: uid, title: "Filter", checks: [6], replace: 12 });
    expect((await prisma.task.findFirstOrThrow({ where: { generatedFrom: ck.checkFrom(id), status: "PENDING" } })).reminders).toEqual([7 * 1440, -540]);
  });

  it("the last check only replaces", async () => {
    at("2026-01-15");
    const uid = await user();
    const id = (await ck.createCheckTask({ userId: uid, title: "Fridge filter", checks: [], replace: 6 })).id!;
    let o = await open(id);
    expect(o.map((x) => x.due)).toEqual(["2026-07-15"]);
    const line = (await ck.checkInfo(await prisma.task.findMany({ where: { id: o[0].id } }))).get(o[0].id)!;
    expect(line.last).toBe(true);
    at("2026-07-20");
    await tick(o[0].id);
    o = await open(id);
    expect(o.map((x) => x.due)).toEqual(["2027-01-20"]);
  });

  it("starts at the first check not past, and edits in place", async () => {
    at("2026-12-29");
    const uid = await user();
    const id = (await ck.createCheckTask({ userId: uid, title: "Filter", checks: [6, 9], replace: 12, lastReplaced: "2026-05-01" })).id!;
    expect((await open(id)).map((x) => x.due)).toEqual(["2027-02-01"]);
    expect((await ck.updateCheckTask(id, { userId: uid, title: "HVAC filter", checks: [3, 6, 9], replace: 12 })).error).toBeNull();
    const o = await open(id);
    expect(o.map((x) => x.due)).toEqual(["2026-11-01"]); // the same step (2nd) on the new points
    await ck.deleteCheckTask(id);
    expect(await open(id)).toEqual([]);
    expect(await prisma.checkTask.findUnique({ where: { id } })).toBeNull();
    vi.useRealTimers();
  });
  it("a tap before it's due isn't a check; Replaced still is (0.931.0)", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    at("2027-01-01");
    const uid = await user();
    const r = await ck.createCheckTask({ userId: uid, title: "Check HVAC filter", checks: [3, 6, 9], replace: 12, lastReplaced: "2026-10-14" });
    const id = r.id!;
    let o = await open(id);
    expect(o.map((x) => x.due)).toEqual(["2027-01-14"]);
    // Ticked early (an older app, a widget): taken back, nothing moves.
    await tick(o[0].id);
    expect((await prisma.task.findUnique({ where: { id: o[0].id } }))!.status).toBe("PENDING");
    expect((await open(id)).map((x) => x.due)).toEqual(["2027-01-14"]);
    expect((await prisma.checkTask.findUnique({ where: { id } }))!.step).toBe(0);
    // Replaced early starts over from today.
    expect((await ck.markReplaced(o[0].id)).error).toBeNull();
    o = await open(id);
    expect(o.map((x) => x.due)).toEqual(["2027-04-01"]);
    // Once due, a tap is Still good.
    at("2027-04-01");
    await tick(o[0].id);
    expect((await open(id)).map((x) => x.due)).toEqual(["2027-07-01"]);
    vi.useRealTimers();
  });
});

describe("monthsAfter", () => {
  it("keeps the day, or the month's last", async () => {
    const { monthsAfter } = await import("@/lib/tasks/check-tasks");
    expect(monthsAfter("2026-08-31", 6)).toBe("2027-02-28");
    expect(monthsAfter("2026-12-29", 12)).toBe("2027-12-29");
  });

});
