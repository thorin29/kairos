import "server-only";
import { prisma } from "@/lib/prisma";
import { fromDateColumn, toDateColumn } from "@/lib/dates";
import { lightFactor } from "@/lib/workouts/suggest";

/**
 * Days made lighter (v0.876): Go light, easing back in, a plateau's light
 * week, a tournament's lighter week, Low energy and Sick. What's logged on
 * them is lighter on purpose, so no program learns from it: not 5/3/1's +
 * set, a ladder's reps, a Max test single, a density block's first total, nor
 * "last time" for the next targets. Lighter legs for a game isn't one: it
 * leaves a program's own lifts at full weight. `to` is exclusive.
 */
export async function lightDaysFor(userId: string, from: string | null, to: string): Promise<Set<string>> {
  const rows = (await prisma.workoutSuggestionAnswer.findMany({
    where: {
      userId,
      key: "day",
      slot: "",
      date: from ? { gte: toDateColumn(from), lt: toDateColumn(to) } : { lt: toDateColumn(to) },
    },
    select: { date: true, answer: true },
  })) as { date: Date; answer: string }[];
  return new Set(rows.filter((r) => lightFactor(r.answer) != null).map((r) => fromDateColumn(r.date)));
}
