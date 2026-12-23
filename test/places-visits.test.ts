import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({ prisma: {} }));
vi.mock("@/lib/places/history", () => ({ loadDay: vi.fn() }));

import { pickPlace } from "@/lib/places/visits";

// About 111 m per 0.001° of latitude.
const at = (dLatM: number) => ({ lat: 10 + dLatM / 111_000, lng: 20 });
const place = (id: string, dLatM: number, radiusM: number) => ({ id, ...at(dLatM), radiusM, userId: null });

describe("pickPlace (v0.795)", () => {
  it("takes the place whose circle covers the stop", () => {
    expect(pickPlace([place("a", 0, 120)], at(40))).toEqual({ placeNameId: "a", altPlaceNameId: null });
  });
  it("leaves a stop outside every circle unmatched", () => {
    expect(pickPlace([place("a", 0, 60)], at(90))).toEqual({ placeNameId: null, altPlaceNameId: null });
  });
  it("picks the nearer of two when they're clearly apart", () => {
    expect(pickPlace([place("a", 0, 120), place("b", 80, 120)], at(5))).toEqual({ placeNameId: "a", altPlaceNameId: null });
  });
  it("asks which one when two are nearly as close", () => {
    expect(pickPlace([place("a", 0, 60), place("b", 30, 60)], at(14))).toEqual({ placeNameId: "a", altPlaceNameId: "b" });
  });
  it("tells two shops in one building apart by a closer call (v0.831)", () => {
    // 15 m reach each, 12 m apart: a stop 2 m from a is a's (tie is 7.5 m).
    expect(pickPlace([place("a", 0, 15), place("b", 12, 15)], at(2))).toEqual({ placeNameId: "a", altPlaceNameId: null });
    // Midway-ish still asks.
    expect(pickPlace([place("a", 0, 15), place("b", 12, 15)], at(5))).toEqual({ placeNameId: "a", altPlaceNameId: "b" });
  });
  it("doesn't ask when the two are the same place confirmed twice (v0.826.2)", () => {
    const a = { ...place("a", 0, 60), name: "Pizza Place" };
    const b = { ...place("b", 30, 60), name: "pizza place " };
    expect(pickPlace([a, b], at(14))).toEqual({ placeNameId: "a", altPlaceNameId: null });
    const g1 = { ...place("a", 0, 60), name: "Cafe", googlePlaceId: "g1" };
    const g2 = { ...place("b", 30, 60), name: "Bakery", googlePlaceId: "g1" };
    expect(pickPlace([g1, g2], at(14))).toEqual({ placeNameId: "a", altPlaceNameId: null });
  });
});

describe("just past a confirmed place's edge (0.879.3)", () => {
  it("counts a stop a little outside when nothing else covers it", () => {
    // 60 m reach: slack is 15 m, so 70 m out is the place, 80 m isn't.
    expect(pickPlace([place("a", 0, 60)], at(70)).placeNameId).toBe("a");
    expect(pickPlace([place("a", 0, 60)], at(80)).placeNameId).toBeNull();
  });
  it("never beats a place whose circle covers the stop", () => {
    expect(pickPlace([place("a", 0, 60), place("b", 110, 60)], at(65)).placeNameId).toBe("b");
  });
});

import { nameIndex, nameVisit } from "@/lib/places/visit-names";

describe("visits named when read (0.885.0)", () => {
  const visit = (over: Partial<Parameters<typeof nameVisit>[0]> = {}) => ({
    userId: "u1",
    ...at(0),
    zone: null,
    pinned: false,
    placeNameId: null,
    spot: { id: "s1", googlePlaceId: null },
    ...over,
  });
  it("a zone wins", () => {
    expect(nameVisit(visit({ zone: "Home" }), nameIndex([place("a", 0, 120)])).key).toBe("zone:Home");
  });
  it("a place confirmed later names the spot's past visits with no rewrite", () => {
    expect(nameVisit(visit(), nameIndex([])).key).toBe("spot:s1");
    expect(nameVisit(visit(), nameIndex([place("a", 10, 120)])).key).toBe("name:a");
  });
  it("a moved-by-hand visit keeps the chosen place", () => {
    const v = visit({ pinned: true, placeNameId: "b", spot: null });
    expect(nameVisit(v, nameIndex([place("a", 0, 120), place("b", 900, 60)])).key).toBe("name:b");
  });
  it("Google's same place just past the edge counts (v0.827)", () => {
    const p = { ...place("a", 0, 60), googlePlaceId: "g1" };
    const v = visit({ ...at(85), spot: { id: "s1", googlePlaceId: "g1" } });
    expect(nameVisit(v, nameIndex([p])).key).toBe("name:a");
    expect(nameVisit({ ...v, ...at(100) }, nameIndex([p])).key).toBe("spot:s1");
  });
  it("someone else's own place doesn't name my visit", () => {
    expect(nameVisit(visit(), nameIndex([{ ...place("a", 0, 120), userId: "u2" }])).key).toBe("spot:s1");
  });
  it("keeps the toss-up for Which one?", () => {
    const n = nameVisit(visit(at(14)), nameIndex([place("a", 0, 60), place("b", 30, 60)]));
    expect(n).toMatchObject({ kind: "name", placeNameId: "a", altPlaceNameId: "b" });
  });
});
