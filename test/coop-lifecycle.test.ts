import { describe, expect, it } from "vitest";
import { pickWinner, resolveCoop, voteCloseISO, votingOpen, runnerUp, type LifeRow } from "@/lib/coop-lifecycle";
import { coopCard } from "@/lib/coop-card";
import { coopHomeNudge } from "@/lib/coop-nudge";

const row = (id: string, seasonKey: string, votes: number, status: LifeRow["status"] = "PROPOSED", createdAt = 0): LifeRow => ({
  id, seasonKey, votes, status, createdAt,
});

describe("voteCloseISO", () => {
  it("is day N of the window, capped at its end", () => {
    expect(voteCloseISO({ startISO: "2026-12-01", endISO: "2026-12-31" }, 20)).toBe("2026-12-20");
    expect(voteCloseISO({ startISO: "2026-12-01", endISO: "2026-12-14" }, 20)).toBe("2026-12-14");
  });
  it("counts votes through the close day", () => {
    expect(votingOpen("2026-12-20", "2026-12-20")).toBe(true);
    expect(votingOpen("2026-12-21", "2026-12-20")).toBe(false);
  });
});

describe("pickWinner", () => {
  it("most votes wins; a tie names the tied ideas oldest first", () => {
    expect(pickWinner([row("a", "k", 2), row("b", "k", 3)]).winnerId).toBe("b");
    expect(pickWinner([row("a", "k", 2, "PROPOSED", 2), row("b", "k", 2, "PROPOSED", 1), row("c", "k", 1)])).toEqual({
      winnerId: null,
      tie: ["b", "a"],
    });
  });
  it("a lone idea wins with no votes", () => {
    expect(pickWinner([row("a", "k", 0)]).winnerId).toBe("a");
  });
});

describe("resolveCoop", () => {
  const base = {
    currentKey: "2026-12-01",
    closeISOFor: (k: string) => `${k.slice(0, 8)}20`,
    gateMet: (k: string) => k === "2026-11-01",
  };

  it("leaves the current month alone while voting is open", () => {
    const r = resolveCoop({ ...base, todayISO: "2026-12-02", rows: [row("a", "2026-12-01", 3), row("b", "2026-12-01", 1)] });
    expect(r).toEqual({ updates: [], ties: [] });
  });

  it("picks the current month's winner after close", () => {
    const r = resolveCoop({ ...base, todayISO: "2026-12-21", rows: [row("a", "2026-12-01", 3), row("b", "2026-12-01", 1)] });
    expect(r.updates).toEqual([{ id: "a", from: "PROPOSED", to: "SELECTED" }]);
  });

  it("backfills a past month's winner from its votes and judges it at once", () => {
    const r = resolveCoop({ ...base, todayISO: "2026-12-02", rows: [row("n1", "2026-11-01", 4), row("n2", "2026-11-01", 2), row("o1", "2026-10-01", 1)] });
    expect(r.updates).toEqual([
      { id: "o1", from: "PROPOSED", to: "MISSED" },
      { id: "n1", from: "PROPOSED", to: "EARNED" },
    ]);
  });

  it("judges a past SELECTED winner and skips settled months", () => {
    const r = resolveCoop({
      ...base,
      todayISO: "2026-12-02",
      rows: [row("n1", "2026-11-01", 1, "SELECTED"), row("o1", "2026-10-01", 0, "GRANTED"), row("o2", "2026-10-01", 5)],
    });
    expect(r.updates).toEqual([{ id: "n1", from: "SELECTED", to: "EARNED" }]);
  });

  it("asks parents about a tie, and is idempotent", () => {
    const rows = [row("a", "2026-11-01", 2), row("b", "2026-11-01", 2)];
    const r = resolveCoop({ ...base, todayISO: "2026-12-02", rows });
    expect(r).toEqual({ updates: [], ties: [{ seasonKey: "2026-11-01", ids: ["a", "b"] }] });
    const settled = [row("a", "2026-11-01", 2, "EARNED"), row("b", "2026-11-01", 2)];
    expect(resolveCoop({ ...base, todayISO: "2026-12-02", rows: settled })).toEqual({ updates: [], ties: [] });
  });
});

describe("runnerUp", () => {
  it("is the next most votes, ignoring zero", () => {
    expect(runnerUp([{ id: "a", votes: 3 }, { id: "b", votes: 2 }, { id: "c", votes: 1 }], "a")?.id).toBe("b");
    expect(runnerUp([{ id: "a", votes: 3 }, { id: "b", votes: 0 }], "a")).toBeNull();
  });
});

describe("coopCard", () => {
  const g = (id: string, status: string, plannedFor: string | null = null) => ({ id, status, plannedFor });
  const empty = { tie: null, todo: [], justMissed: null, votingOpen: true, proposals: [], winner: null };
  it("shows one state, most pressing first", () => {
    expect(coopCard({ ...empty, tie: { candidates: [] }, todo: [g("x", "EARNED")] })?.state).toBe("tie");
    expect(coopCard({ ...empty, todo: [g("x", "EARNED")] })?.state).toBe("earned");
    expect(coopCard({ ...empty, todo: [g("x", "EARNED", "2026-12-13T00:00:00Z")] })?.state).toBe("planned");
    expect(coopCard({ ...empty, justMissed: g("m", "MISSED"), proposals: [1] })?.state).toBe("missed");
    expect(coopCard({ ...empty, proposals: [1] })?.state).toBe("voting");
    expect(coopCard({ ...empty, votingOpen: false, winner: g("w", "SELECTED") })?.state).toBe("working");
    expect(coopCard({ ...empty, votingOpen: false, winner: g("w", "GRANTED") })?.state).toBe("done");
    expect(coopCard(empty)).toBeNull();
  });
});

describe("coopHomeNudge", () => {
  const data = {
    votingOpen: true,
    tie: null,
    proposals: [{ voterIds: ["kid1"] }],
    children: [{ id: "kid1" }, { id: "kid2" }],
  };
  it("asks anyone who hasn't voted, parents included", () => {
    expect(coopHomeNudge(data, { id: "mom", isParent: true })).toBe("vote");
    expect(coopHomeNudge(data, { id: "kid1", isParent: false })).toBeNull();
    expect(coopHomeNudge(data, null)).toBe("vote");
  });
  it("asks parents to pick on a tie", () => {
    expect(coopHomeNudge({ ...data, tie: {} }, { id: "mom", isParent: true })).toBe("pick");
    expect(coopHomeNudge({ ...data, tie: {} }, { id: "kid2", isParent: false })).toBeNull();
  });
});

import { formatDue, formatDueShort } from "@/lib/dates";
describe("formatDue", () => {
  it("is MMM D, YYYY, or MMM D short", () => {
    expect(formatDue("2026-12-30")).toBe("Dec 30, 2026");
    expect(formatDueShort("2026-09-05T10:00:00.000Z")).toBe("Sep 5");
    expect(formatDue("nope")).toBe("nope");
  });
});
