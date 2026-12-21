import { describe, expect, it } from "vitest";
import { parseSwaps, planWeekday, swapName, withSwap, withoutSwap } from "@/lib/workouts/day-swap";
import { daySuggestion } from "@/lib/workouts/suggest";

describe("swapped days (v0.677)", () => {
  // 2026-11-09 is a Monday; Wednesday is 3, Friday 5.
  const swaps = withSwap([], { week: "2026-11-09", a: 3, b: 5 });
  it("trades two weekdays' plans for that week only", () => {
    expect(planWeekday(swaps, "2026-11-11")).toBe(5);
    expect(planWeekday(swaps, "2026-11-13")).toBe(3);
    expect(planWeekday(swaps, "2026-11-12")).toBe(4);
    expect(planWeekday(swaps, "2026-11-18")).toBe(3); // next week, back to normal
    expect(swapName(swaps, "2026-11-11")).toBe("Friday");
    expect(swapName(swaps, "2026-11-12")).toBeNull();
  });
  it("a new swap replaces either day's old one; undo puts both back", () => {
    const again = withSwap(swaps, { week: "2026-11-09", a: 3, b: 6 });
    expect(again).toEqual([{ week: "2026-11-09", a: 3, b: 6 }]);
    expect(withoutSwap(swaps, "2026-11-13")).toEqual([]);
  });
  it("reads back only good rows and drops old weeks", () => {
    const raw = JSON.stringify([...swaps, { week: "2026-10-05", a: 1, b: 2 }, { week: "x", a: 1, b: 2 }, { week: "2026-11-09", a: 2, b: 2 }]);
    expect(parseSwaps(raw, "2026-10-12")).toEqual(swaps);
  });
  it("the game card offers a swap when there's a day to trade with", () => {
    const s = daySuggestion({
      today: "2026-11-11",
      lastTrained: "2026-11-10",
      feedback: [],
      light: false,
      programIntent: null,
      answered: new Set<string>(),
      sport: { today: null, tomorrow: { kind: "GAME", label: "Hockey" }, tournamentGames: 0, swapWith: { dow: 5, day: "Friday" } },
      legMoves: ["Back squat"],
      lifting: true,
    });
    expect(s?.actions.map((a) => a.label)).toEqual(["Lighter legs", "Swap legs", "Swap with Friday", "Keep as planned"]);
    expect(s?.actions[2].answer).toBe("swap:5");
  });

  it("a program's own leg lift is never swapped out or lightened (v0.876)", () => {
    const card = (legMoves: string[]) =>
      daySuggestion({
        today: "2026-11-11",
        lastTrained: "2026-11-10",
        feedback: [],
        light: false,
        programIntent: null,
        answered: new Set<string>(),
        sport: { today: null, tomorrow: { kind: "GAME", label: "Hockey" }, tournamentGames: 0, swapWith: { dow: 5, day: "Friday" } },
        legMoves,
        programLegMoves: ["Back squat"],
        lifting: true,
      });
    expect(card(["Back squat", "Leg press"])?.actions.map((a) => a.label)).toEqual(["Swap with Friday", "Lighter extras", "Keep as planned"]);
    expect(card(["Back squat"])?.actions.map((a) => a.label)).toEqual(["Swap with Friday", "Keep as planned"]);
  });

  it("a TM test day still offers the swap before a game, and nothing else (v0.880.1)", () => {
    const card = (programIntent: "LIGHT" | "TEST", swapWith: { dow: number; day: string } | null) =>
      daySuggestion({
        today: "2026-12-21",
        lastTrained: "2026-12-19",
        feedback: [],
        light: false,
        programIntent,
        answered: new Set<string>(),
        sport: { today: { kind: "GAME", label: "Hockey" }, tomorrow: null, tournamentGames: 0, swapWith },
        legMoves: ["Back squat"],
        programLegMoves: ["Back squat"],
        lifting: true,
      });
    expect(card("TEST", { dow: 3, day: "Wednesday" })?.actions.map((a) => a.label)).toEqual(["Swap with Wednesday", "Keep as planned"]);
    expect(card("TEST", null)).toBeNull();
    expect(card("LIGHT", { dow: 3, day: "Wednesday" })).toBeNull();
  });
});
