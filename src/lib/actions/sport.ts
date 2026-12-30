"use server";

import { revalidatePath } from "next/cache";
import { requireInteractive, requireCanActFor } from "@/lib/gate";
import { confirmSportCore, declineSportCore, editSportSessionCore } from "@/lib/sport/core";
import { setPlayDays, setPlaying } from "@/lib/sport/playing";

/** "Yes, I did it." Logs the SPORT session + marks the exercise task done. */
export async function confirmSportWorkout(
  eventId: string,
  userId: string,
  dateISO: string,
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await confirmSportCore(eventId, userId, dateISO);
  revalidatePath("/", "layout");
}

/** "No." Remembered for this person + this occurrence so the prompt stops. */
export async function declineSportWorkout(
  eventId: string,
  userId: string,
  dateISO: string,
): Promise<void> {
  await requireInteractive();
  await requireCanActFor(userId);
  await declineSportCore(eventId, userId, dateISO);
  revalidatePath("/", "layout");
}

/** Change a calendar-confirmed session afterwards (v0.656): how hard, and its
 *  minutes when its event type's time varies. */
export async function editSportSession(
  userId: string,
  input: { sessionId: string; minutes?: number | null; effort?: string | null; hurt?: string | null },
): Promise<boolean> {
  await requireInteractive();
  await requireCanActFor(userId);
  const ok = await editSportSessionCore(userId, input);
  revalidatePath("/", "layout");
  return ok;
}

/** "I'm playing" / "Not playing" on one game from a sport calendar (0.920.0). */
export async function setSportPlaying(eventId: string, userId: string, dateISO: string, playing: boolean): Promise<{ error: string | null }> {
  await requireInteractive();
  await requireCanActFor(userId);
  const r = await setPlaying(eventId, userId, dateISO, playing);
  revalidatePath("/", "layout");
  return r;
}

/** The days each person plays a sport calendar's games (0.920.0): { userId: [weekday] }. */
export async function setSportPlayDays(calendarId: string, userId: string, days: number[]): Promise<{ error: string | null }> {
  await requireInteractive();
  await requireCanActFor(userId);
  const r = await setPlayDays(calendarId, userId, days);
  revalidatePath("/", "layout");
  return r;
}
