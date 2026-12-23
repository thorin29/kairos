"use server";

import { requireInteractive, requireCanActFor } from "@/lib/gate";
import { isAdmin } from "@/lib/session";
import { todayISO } from "@/lib/dates";
import { logReading } from "@/lib/bible/tracker-core";
import {
  importHistory,
  listHistoryImports,
  previewHistory,
  removeHistoryImport,
  setHistoryProgress,
  type HistoryImportRow,
  type HistoryPreview,
} from "@/lib/bible/history-import";

/** Reading history (0.886.0): a parent brings in history for the family or
 *  anyone; everyone can log their own reading. */

async function parent(): Promise<boolean> {
  await requireInteractive();
  return isAdmin();
}

export async function previewHistoryAction(ownerId: string | null, text: string): Promise<HistoryPreview | { error: string }> {
  if (!(await parent())) return { error: "Only a parent can import history." };
  return previewHistory(ownerId, text, todayISO());
}

export async function importHistoryAction(
  ownerId: string | null,
  name: string,
  text: string,
  countsProgress: boolean,
): Promise<{ error: string | null }> {
  if (!(await parent())) return { error: "Only a parent can import history." };
  return importHistory(ownerId, name, text, todayISO(), countsProgress);
}

export async function setHistoryProgressAction(id: string, on: boolean): Promise<void> {
  if (!(await parent())) return;
  await setHistoryProgress(id, on);
}

export async function listHistoryAction(): Promise<HistoryImportRow[]> {
  if (!(await parent())) return [];
  return listHistoryImports();
}

export async function removeHistoryAction(id: string): Promise<void> {
  if (!(await parent())) return;
  await removeHistoryImport(id);
}

export async function logReadingAction(userId: string, passage: string, dateISO: string): Promise<{ error: string | null; chapters: number }> {
  await requireInteractive();
  await requireCanActFor(userId);
  if (dateISO > todayISO()) return { error: "That day hasn't happened yet.", chapters: 0 };
  return logReading(userId, passage, dateISO);
}
