import { beforeAll, describe, expect, it, vi } from "vitest";
let prisma: typeof import("@/lib/prisma").prisma;
let play: typeof import("@/lib/sport/playing");
let day: typeof import("@/lib/sport/day");

/**
 * Not playing before a game (0.922.0), on a sport event made in Kairos (a
 * sport event type, not a league feed): it stops counting for the day, the
 * day's list shows it as not playing, and Playing undoes it. Needs DATABASE_URL.
 */
describe.skipIf(!process.env.DATABASE_URL)("not playing before a game (0.922.0)", () => {
  beforeAll(async () => {
    vi.stubEnv("HOUSEHOLD_TZ", "America/Chicago");
    ({ prisma } = await import("@/lib/prisma"));
    play = await import("@/lib/sport/playing");
    day = await import("@/lib/sport/day");
  });

  it("drops the game from the day until Playing again", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-01-07T15:00:00Z")); // Thu morning, before the game
    const n = Math.random().toString(36).slice(2, 8);
    const uid = (await prisma.user.create({ data: { name: `N ${n}` } })).id;
    const type = await prisma.eventType.create({ data: { name: `Hockey game ${n}`, color: "#3366cc", sportWorkout: true, sport: "Hockey" } });
    const ev = await prisma.event.create({
      data: { userId: uid, kind: "OTHER" as never, eventTypeId: type.id, title: "Stars vs Kings", startsAt: new Date("2027-01-08T02:30:00Z"), endsAt: new Date("2027-01-08T03:45:00Z") },
    });
    const days = async () => (await day.sportDaysBetween(uid, "2027-01-07", "2027-01-07")).map((d) => d.date);
    const state = async () => (await day.sportsForDay(uid, "2027-01-07")).map((s) => [s.eventId, s.state, s.ended]);

    expect(await days()).toEqual(["2027-01-07"]);
    expect(await state()).toEqual([[ev.id, "open", false]]);
    expect((await play.setPlaying(ev.id, uid, "2027-01-07", false)).error).toBeNull();
    expect(await days()).toEqual([]);
    expect(await day.sportOn(uid, "2027-01-07")).toBeNull();
    expect(await state()).toEqual([[ev.id, "skipped", false]]);
    expect((await play.setPlaying(ev.id, uid, "2027-01-07", true)).error).toBeNull();
    expect(await days()).toEqual(["2027-01-07"]);
    expect(await state()).toEqual([[ev.id, "open", false]]);
    // Not a sport event: refused.
    const plain = await prisma.event.create({ data: { userId: uid, kind: "OTHER" as never, title: "Dentist", startsAt: new Date("2027-01-07T16:00:00Z"), endsAt: new Date("2027-01-07T17:00:00Z") } });
    expect((await play.setPlaying(plain.id, uid, "2027-01-07", false)).error).not.toBeNull();
    vi.useRealTimers();
  });
});
