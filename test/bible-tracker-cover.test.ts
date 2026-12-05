import { describe, expect, it } from "vitest";
import { buildTracker, type ReadEvent } from "@/lib/bible/tracker";
import { BOOKS } from "@/lib/bible/books";

const keys = (pred: (b: (typeof BOOKS)[number]) => boolean) =>
  BOOKS.filter(pred).flatMap((b) => Array.from({ length: b.chapters }, (_, i) => `${b.name}|${i + 1}`));

describe("tracker: reading one book again (v0.850)", () => {
  const nt = keys((b) => b.testament === "NT");
  const hebrews = keys((b) => b.name === "Hebrews");
  const day = 86_400_000;
  const first: ReadEvent[] = nt.map((key, i) => ({ key, at: i * day, timed: true, group: "plan:nt" }));
  const again: ReadEvent[] = hebrews.map((key, i) => ({ key, at: (400 + i) * day, timed: true, group: "plan:heb" }));
  const covers = new Map([
    ["plan:nt", new Set(nt)],
    ["plan:heb", new Set(hebrews)],
  ]);

  it("keeps the section and testament full when a Hebrews plan reads Hebrews again", () => {
    const t = buildTracker([...first, ...again], null, covers);
    const gl = t.sections.find((s) => s.key === "General Epistles")!;
    expect(t.books.find((b) => b.key === "Hebrews")!.times).toBe(2);
    expect(gl.progress).toBe(100);
    expect(t.nt.progress).toBe(100);
  });

  it("starts the section over when a plan for the whole New Testament reads it again", () => {
    const covers2 = new Map([...covers, ["plan:nt2", new Set(nt)]]);
    const t = buildTracker([...first, ...hebrews.map((key, i) => ({ key, at: (400 + i) * day, timed: true, group: "plan:nt2" }))], null, covers2);
    expect(t.sections.find((s) => s.key === "General Epistles")!.progress).toBe(38);
  });
});
