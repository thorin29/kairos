"use server";

import { requireCanActFor } from "@/lib/gate";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import {
  proposeCoopCore,
  toggleCoopVoteCore,
  selectCoopCore,
  grantCoopCore,
  removeCoopCore,
  renameCoopCore,
  planCoopCore,
} from "@/lib/coop-core";
import { setSetting, SEASON_COOP_FLOOR, MONTH_GOAL_DAYS, COOP_VOTE_CLOSE_DAY } from "@/lib/settings";

function bump() {
  revalidatePath("/coop");
  revalidatePath("/summary");
  revalidatePath("/characters");
  // The goal also shows on the home page now. Without this, checking it off
  // from the home banner leaves the banner itself stale — the one place the
  // person who just pressed the button is looking.
  revalidatePath("/");
  // v0.854: a person's page and its Action items page show the reward too.
  revalidatePath("/person", "layout");
}

export async function proposeCoopReward(input: {
  title: string;
  detail: string;
  proposedById: string;
}): Promise<{ error: string | null }> {
  // The person proposing must be one the signed-in screen may act for (v0.699).
  if (input.proposedById) await requireCanActFor(input.proposedById);
  const r = await proposeCoopCore(input);
  bump();
  return r;
}

export async function toggleCoopVote(input: {
  proposalId: string;
  userId: string;
}): Promise<{ error: string | null }> {
  await requireCanActFor(input.userId);
  const r = await toggleCoopVoteCore(input);
  bump();
  return r;
}

export async function selectCoopReward(proposalId: string): Promise<{ error: string | null }> {
  await requireAdmin();
  const r = await selectCoopCore(proposalId);
  bump();
  return r;
}

export async function grantCoopReward(proposalId: string): Promise<{ error: string | null }> {
  await requireAdmin();
  const r = await grantCoopCore(proposalId);
  bump();
  return r;
}

/** A parent plans an earned reward: a day, optional time, optional family
 *  calendar event (v0.830). */
export async function planCoopReward(input: {
  proposalId: string;
  date: string;
  time: string | null;
  addToCalendar: boolean;
}): Promise<{ error: string | null }> {
  await requireAdmin();
  const r = await planCoopCore(input);
  bump();
  revalidatePath("/calendar");
  return r;
}

/** v0.856: fix a reward's name (a parent), before or after it's picked. */
export async function renameCoopProposal(proposalId: string, title: string): Promise<{ error: string | null }> {
  await requireAdmin();
  const r = await renameCoopCore(proposalId, title);
  bump();
  revalidatePath("/calendar");
  return r;
}

export async function removeCoopProposal(proposalId: string): Promise<{ error: string | null }> {
  await requireAdmin();
  const r = await removeCoopCore(proposalId);
  bump();
  return r;
}

export async function setCoopFloor(tier: number): Promise<{ error: string | null }> {
  await requireAdmin();
  const n = Math.min(10, Math.max(1, Math.round(tier)));
  await setSetting(SEASON_COOP_FLOOR, String(n));
  bump();
  return { error: null };
}

/** Admin sets how many days of work a child needs to finish the month. */
export async function setMonthGoalDays(days: number): Promise<{ error: string | null }> {
  await requireAdmin();
  const n = Math.min(28, Math.max(1, Math.round(days)));
  await setSetting(MONTH_GOAL_DAYS, String(n));
  bump();
  return { error: null };
}

/** Admin sets the day of the month family-goal voting closes (v0.830). */
export async function setCoopVoteCloseDay(day: number): Promise<{ error: string | null }> {
  await requireAdmin();
  const n = Math.min(28, Math.max(1, Math.round(day)));
  await setSetting(COOP_VOTE_CLOSE_DAY, String(n));
  bump();
  return { error: null };
}
