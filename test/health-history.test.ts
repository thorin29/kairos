import { describe, expect, it } from "vitest";
import { mergeHourDevices, mergeHourPaths } from "@/lib/health-merge";
import { recordRequest, recordSync, takeUnsaved } from "@/lib/health";

describe("health history (0.881.0)", () => {
  it("adds an hour's counts to what's saved", () => {
    const a = { "GET /x": { count: 2, totalMs: 100, maxMs: 80, bytes: 10 } };
    const b = { "GET /x": { count: 1, totalMs: 300, maxMs: 300, bytes: 5 }, "GET /y": { count: 1, totalMs: 5, maxMs: 5, bytes: 1 } };
    expect(mergeHourPaths(a, b)).toEqual({
      "GET /x": { count: 3, totalMs: 400, maxMs: 300, bytes: 15 },
      "GET /y": { count: 1, totalMs: 5, maxMs: 5, bytes: 1 },
    });
    expect(mergeHourDevices({ d1: { personName: "Sam", count: 4 } }, { d1: { personName: "Sam", count: 2 } })).toEqual({
      d1: { personName: "Sam", count: 6 },
    });
  });

  it("hands over only what hasn't been saved, and again until committed", () => {
    const req = (ms: number) =>
      recordRequest({ method: "GET", path: "/api/v1/meta", ms, status: 200, bytes: 100, device: { id: "d1", personId: "p1", personName: "Sam" }, slowMs: 1000 });
    takeUnsaved().commit(); // whatever earlier tests counted
    req(10);
    req(2000);
    recordSync("Task.update");
    const first = takeUnsaved();
    const sum = (u: ReturnType<typeof takeUnsaved>) => u.hours.reduce((n, h) => n + (h.paths["GET /api/v1/meta"]?.count ?? 0), 0);
    expect(sum(first)).toBe(2);
    expect(first.events.map((e) => e.kind).sort()).toEqual(["slow", "sync"]);
    // Not committed: offered again, with anything new.
    req(10);
    const second = takeUnsaved();
    expect(sum(second)).toBe(3);
    second.commit();
    const third = takeUnsaved();
    expect(sum(third)).toBe(0);
    expect(third.events).toEqual([]);
    req(10);
    const fourth = takeUnsaved();
    expect(sum(fourth)).toBe(1);
    expect(fourth.hours[0].devices.d1.count).toBe(1);
  });
});
