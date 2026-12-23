import { describe, expect, it } from "vitest";
import { BOOKS } from "@/lib/bible/books";
import { buildTracker, type ReadEvent } from "@/lib/bible/tracker";
import { csvFields, parseHistory } from "@/lib/bible/history-csv";

const day = 86_400_000;
const keysOf = (names: string[]) =>
  BOOKS.filter((b) => names.includes(b.name)).flatMap((b) => Array.from({ length: b.chapters }, (_, i) => `${b.name}|${i + 1}`));
const ALL = keysOf(BOOKS.map((b) => b.name));
const NT = keysOf(BOOKS.filter((b) => b.testament === "NT").map((b) => b.name));

describe("reading history (0.886.0)", () => {
  it("history counts toward times read and leaves the bars alone", () => {
    // A plan in progress: the first half of the New Testament, this year.
    const live: ReadEvent[] = NT.slice(0, 130).map((key, i) => ({ key, at: (1000 + i) * day, timed: true, group: "plan:p" }));
    const before = buildTracker(live);
    // Twice through the whole Bible years ago, and the NT once more, uneven.
    const history: ReadEvent[] = [
      ...ALL.map((key, i) => ({ key, at: i * 0.1 * day, timed: true, countOnly: true })),
      ...ALL.map((key, i) => ({ key, at: (200 + i * 0.1) * day, timed: true, countOnly: true })),
      ...NT.map((key, i) => ({ key, at: (400 + i * 0.1) * day, timed: true, countOnly: true })),
    ];
    const after = buildTracker([...history, ...live]);
    expect(after.bible.times).toBe(2);
    expect(after.nt.times).toBe(3);
    expect(after.books.find((b) => b.key === "Galatians")!.times).toBe(3);
    // The bars are exactly what they were.
    expect(after.nt.progress).toBe(before.nt.progress);
    expect(after.bible.progress).toBe(before.bible.progress);
    expect(after.books.map((b) => b.progress)).toEqual(before.books.map((b) => b.progress));
  });

  it("reads plan,date,passage files, with quotes, years and errors", () => {
    expect(csvFields('a,"Titus, 1 Peter",c')).toEqual(["a", "Titus, 1 Peter", "c"]);
    const f = parseHistory(
      [
        "plan,date,passage",
        "Monthly,2014-11-01,1 John",
        'Monthly,2014-11-02,"2 Peter, Jude"',
        "Old Testament (2015),2015,Genesis",
        "Bad,2014-13-40,John 1",
        "Bad,2030-01-01,John 1",
        "Bad,2014-11-03,Hezekiah 4",
      ].join("\n"),
      "2026-12-23",
    );
    expect(f.errors).toHaveLength(3);
    expect(f.lines.map((l) => l.refs.length)).toEqual([5, 4, 50]);
    expect(f.lines[2]).toMatchObject({ dateISO: null, year: 2015 });
    const m = f.plans.find((p) => p.name === "Monthly")!;
    expect(m).toMatchObject({ first: "2014-11-01", last: "2014-11-02", days: 2, chapters: 9 });
  });
});
