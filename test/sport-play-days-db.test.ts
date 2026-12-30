import { beforeAll, describe, expect, it, vi } from "vitest";
let prisma: typeof import("@/lib/prisma").prisma;
let play: typeof import("@/lib/sport/playing");
let day: typeof import("@/lib/sport/day");
let gen: typeof import("@/lib/workouts/generate");

/**
 * A sport feed's play days (0.920.0) against a real database: a league feed
 * with Thursday and Friday games, a person who plays Thursdays, "I'm playing"
 * on one Friday and "Not playing" on one Thursday. Needs DATABASE_URL.
 */
describe.skipIf(!process.env.DATABASE_URL)("sport feed play days (0.920.0)", () => {
  beforeAll(async () => {
    vi.stubEnv("HOUSEHOLD_TZ", "America/Chicago");
    ({ prisma } = await import("@/lib/prisma"));
    play = await import("@/lib/sport/playing");
    day = await import("@/lib/sport/day");
    gen = await import("@/lib/workouts/generate");
  });

  it("counts only the days played, and single-game answers", async () => {
    const n = Math.random().toString(36).slice(2, 8);
    const uid = (await prisma.user.create({ data: { name: `P ${n}` } })).id;
    const cal = await prisma.externalCalendar.create({ data: { name: `League ${n}`, url: `https://example.com/${n}.ics`, userId: uid, sportWorkout: true } });
    const game = (title: string, startsAt: string) =>
      prisma.event.create({
        data: { userId: uid, kind: "EXTERNAL", title, startsAt: new Date(startsAt), endsAt: new Date(new Date(startsAt).getTime() + 75 * 60000), externalCalendarId: cal.id, externalUid: `${title}-${n}` },
      });
    const thu1 = await game("Stars vs Kings", "2027-01-08T02:30:00Z"); // Thu Jan 7, 8:30 pm Central
    const fri1 = await game("Stars vs Ducks", "2027-01-09T03:15:00Z"); // Fri Jan 8, 9:15 pm
    const thu2 = await game("Stars vs Oilers", "2027-01-15T02:30:00Z"); // Thu Jan 14
    const days = async () => (await day.sportDaysBetween(uid, "2027-01-07", "2027-01-15")).map((d) => d.date);

    // No days set: every game.
    expect(await days()).toEqual(["2027-01-07", "2027-01-08", "2027-01-14"]);
    // Thursdays only.
    expect((await play.setPlayDays(cal.id, uid, [4])).error).toBeNull();
    expect(await days()).toEqual(["2027-01-07", "2027-01-14"]);
    // I'm playing on one Friday; not playing one Thursday.
    await play.setPlaying(fri1.id, uid, "2027-01-08", true);
    await play.setPlaying(thu2.id, uid, "2027-01-14", false);
    expect(await days()).toEqual(["2027-01-07", "2027-01-08"]);
    // And back: playing that Thursday again leaves no extra rows.
    await play.setPlaying(thu2.id, uid, "2027-01-14", true);
    expect(await days()).toEqual(["2027-01-07", "2027-01-08", "2027-01-14"]);
    expect(await prisma.sportPlaying.count({ where: { userId: uid } })).toBe(1);

    // "Did you play?" only asks for games played: undo the Friday, then ask after both.
    await play.setPlaying(fri1.id, uid, "2027-01-08", false);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-01-09T12:00:00Z"));
    const asked = (await gen.pendingSportPrompts("2027-01-09")).filter((p) => p.userId === uid).map((p) => p.eventId);
    expect(asked).toEqual([thu1.id]);
    vi.useRealTimers();
  });
});
