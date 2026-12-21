import { describe, expect, it } from "vitest";
import { alertChanges, evaluateServices, hiddenBy, type CollectorCheckin, type IceTimeCheck } from "@/lib/services-eval";

const T = (hhmm: string) => new Date(`2026-12-20T${hhmm}:00Z`);
const ok = { state: "ok", since: null, error: null };
const checkin = (at: string, over: Partial<CollectorCheckin> = {}): CollectorCheckin => ({
  at: T(at).toISOString(),
  version: "5.7.0",
  ha: ok,
  xbox: ok,
  steam: ok,
  ...over,
});
const keys = (c: CollectorCheckin | null, now: string, iceTime: IceTimeCheck | null = null, expected = true) =>
  evaluateServices({ collector: c, collectorExpected: expected, iceTime }, T(now)).map((p) => p.key);

describe("connected services", () => {
  it("is quiet when everything reports ok", () => {
    expect(keys(checkin("19:00"), "19:04")).toEqual([]);
  });

  it("flags a silent collector after 20 minutes, and nothing it last said", () => {
    const c = checkin("19:00", { xbox: { state: "down", since: T("18:00").toISOString(), error: null } });
    expect(keys(c, "19:19")).toEqual(["xbox.down"]);
    expect(keys(c, "19:20")).toEqual(["collector.silent"]);
  });

  it("reports the 20 Dec freeze as soon as the collector calls it frozen", () => {
    const c = checkin("19:12", { xbox: { state: "frozen", since: T("19:06").toISOString(), error: null } });
    const out = evaluateServices({ collector: c, collectorExpected: true, iceTime: null }, T("19:12"));
    expect(out.map((p) => p.key)).toEqual(["xbox.frozen"]);
    expect(out[0].body).toContain("stopped updating");
  });

  it("gives an expired sign-in 15 minutes (an HA restart passes quietly)", () => {
    const c = (now: string) => checkin(now, { xbox: { state: "down", since: T("03:54").toISOString(), error: null } });
    expect(keys(c("04:05"), "04:05")).toEqual([]);
    expect(keys(c("04:10"), "04:10")).toEqual(["xbox.down"]);
  });

  it("puts Home Assistant ahead of the Xbox state it hides", () => {
    const c = checkin("12:00", {
      ha: { state: "down", since: T("11:40").toISOString(), error: null },
      xbox: { state: "frozen", since: T("11:00").toISOString(), error: null },
    });
    expect(keys(c, "12:00")).toEqual(["collector.ha"]);
  });

  it("waits an hour on Steam", () => {
    const c = (now: string) => checkin(now, { steam: { state: "failing", since: T("10:00").toISOString(), error: "timed out" } });
    expect(keys(c("10:59"), "10:59")).toEqual([]);
    expect(keys(c("11:00"), "11:00")).toEqual(["steam.failing"]);
  });

  it("says nothing about a collector that isn't set up", () => {
    expect(keys(null, "12:00", null, false)).toEqual([]);
  });

  const ice = (over: Partial<IceTimeCheck>): IceTimeCheck => ({
    okAt: T("12:00").toISOString(),
    downSince: null,
    version: "0.1.4",
    sources: 4,
    failing: 0,
    failingSince: null,
    newestReadAt: T("11:50").toISOString(),
    pollMinutes: 30,
    failingSeen: null,
    ...over,
  });

  it("flags ice-time down after two missed checks", () => {
    expect(keys(null, "12:09", ice({ downSince: T("12:00").toISOString() }), false)).toEqual([]);
    expect(keys(null, "12:10", ice({ downSince: T("12:00").toISOString() }), false)).toEqual(["ice.down"]);
  });

  it("flags failing schedules after an hour, and a stuck reader", () => {
    expect(keys(null, "12:00", ice({ failing: 1, failingSince: T("11:30").toISOString() }), false)).toEqual([]);
    expect(keys(null, "12:30", ice({ failing: 1, failingSince: T("11:30").toISOString() }), false)).toEqual(["ice.failing"]);
    expect(keys(null, "13:29", ice({ newestReadAt: T("11:50").toISOString() }), false)).toEqual([]);
    expect(keys(null, "13:30", ice({ newestReadAt: T("11:50").toISOString() }), false)).toEqual(["ice.stuck"]);
  });

  it("keeps problems it can't see open instead of calling them fixed", () => {
    const hidden = hiddenBy(["collector.silent"]);
    expect(hidden("xbox.down")).toBe(true);
    expect(hidden("ice.down")).toBe(false);
    expect(hiddenBy(["collector.ha"])("xbox.frozen")).toBe(true);
    expect(hiddenBy([])("xbox.frozen")).toBe(false);
  });

  it("tells once, reminds daily, and says when it's working again", () => {
    const frozen = { key: "xbox.frozen", since: T("19:06").toISOString(), title: "Xbox time isn't being recorded", body: "b" };
    const a = alertChanges({}, [frozen], T("19:10"));
    expect(a.tell.map((t) => t.title)).toEqual(["Xbox time isn't being recorded"]);
    expect(alertChanges(a.next, [frozen], T("20:10")).tell).toEqual([]);
    expect(alertChanges(a.next, [frozen], new Date(T("19:10").getTime() + 24 * 3_600_000)).tell[0].title).toBe(
      "Still: xbox time isn't being recorded",
    );
    // Frozen became signed out: the new problem is told, the old isn't "fixed".
    const down = { ...frozen, key: "xbox.down", since: T("21:54").toISOString() };
    const b = alertChanges(a.next, [down], T("22:10"));
    expect(b.tell.length).toBe(1);
    expect(Object.keys(b.next)).toEqual(["xbox.down"]);
    const c = alertChanges(b.next, [], T("22:30"));
    expect(c.tell[0].title).toBe("Xbox time is being recorded again");
    expect(c.next).toEqual({});
    // Collector silent: the Xbox problem stays open, untold.
    const silent = { key: "collector.silent", since: T("22:00").toISOString(), title: "Game time isn't updating", body: "b" };
    const d = alertChanges(b.next, [silent], T("22:30"));
    expect(d.tell.map((t) => t.title)).toEqual(["Game time isn't updating"]);
    expect(Object.keys(d.next).sort()).toEqual(["collector.silent", "xbox.down"]);
  });
});
