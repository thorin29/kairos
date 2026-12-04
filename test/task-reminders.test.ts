import { describe, expect, it } from "vitest";
import {
  cleanReminders,
  dayReminder,
  fromNotifyMinutes,
  periodMinutes,
  reminderLabel,
  toNotifyMinutes,
  alertTimes,
  resolveReminders,
  taskWhen,
} from "@/lib/tasks/reminders";

describe("task reminders (v0.839)", () => {
  it("labels timed and day reminders", () => {
    expect(reminderLabel(0, 1080)).toBe("At the due time");
    expect(reminderLabel(60, 1080)).toBe("1 hour before");
    expect(reminderLabel(1440, 1080)).toBe("1 day before");
    expect(reminderLabel(-480, null)).toBe("On the day at 8:00 AM");
    expect(reminderLabel(dayReminder(1, 19 * 60), null)).toBe("1 day before at 7:00 PM");
  });
  it("keeps the old single time as a day reminder", () => {
    expect(fromNotifyMinutes(540)).toEqual([-540]);
    expect(toNotifyMinutes(null, [-540])).toBe(540);
    expect(toNotifyMinutes(1080, [1440, 60])).toBe(1020);
    expect(toNotifyMinutes(null, [300])).toBeNull();
  });
  it("won't let a repeating task's reminder reach the occurrence before", () => {
    const daily = periodMinutes({ freq: "DAILY", interval: 1 });
    expect(cleanReminders([1440, 60, 0], 1080, daily)).toEqual([60, 0]);
    expect(cleanReminders([dayReminder(1, 19 * 60), -480], null, daily)).toEqual([-480]);
    const weekly = periodMinutes({ freq: "WEEKLY", interval: 1, byday: ["MO", "TH"] });
    expect(weekly).toBe(3 * 1440);
    expect(cleanReminders([2 * 1440, 7 * 1440], 600, weekly)).toEqual([2 * 1440]);
  });
  it("dedupes, sorts earliest first and caps at five", () => {
    expect(cleanReminders([60, 60, 0, 15, 1440, 2880, 10080], 600, null)).toEqual([10080, 2880, 1440, 60, 15]);
    expect(cleanReminders("nope", 600, null)).toEqual([]);
  });
});

describe("alertTimes / resolveReminders", () => {
  it("turns reminders into instants in the household zone", () => {
    // Due Dec 10 at 7:00 PM Chicago (01:00Z Dec 11): 1 hour before, 1 day before.
    const t = alertTimes("2026-12-10", 19 * 60, [60, 1440], "America/Chicago");
    expect(t.map((ms) => new Date(ms).toISOString())).toEqual([
      "2026-12-10T01:00:00.000Z",
      "2026-12-11T00:00:00.000Z",
    ]);
    // No time: on the day at 8 AM, the day before at 7 PM.
    const d = alertTimes("2026-12-10", null, [-480, 300], "America/Chicago");
    expect(d.map((ms) => new Date(ms).toISOString())).toEqual([
      "2026-12-10T01:00:00.000Z",
      "2026-12-10T14:00:00.000Z",
    ]);
  });
  it("reads an old single time and keeps it for old apps", () => {
    expect(resolveReminders({ notifyMinutes: 540 }, null)).toEqual({ dueMinute: null, reminders: [-540], notifyMinutes: 540 });
    expect(resolveReminders({ dueMinute: 600, reminders: [60, 0] }, 1440)).toEqual({ dueMinute: 600, reminders: [60, 0], notifyMinutes: 540 });
  });
});

describe("taskWhen", () => {
  it("words the due day", () => {
    expect(taskWhen("2026-12-04", "2026-12-04", null)).toBe("Today");
    expect(taskWhen("2026-12-05", "2026-12-04", 1140)).toBe("Tomorrow · 7:00 PM");
    expect(taskWhen("2026-12-08", "2026-12-04", null)).toBe("Tue");
    expect(taskWhen("2026-12-30", "2026-12-04", null)).toBe("Dec 30, 2026");
    expect(taskWhen("2026-12-01", "2026-12-04", null)).toBe("Dec 1, 2026");
  });
});
