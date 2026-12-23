import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { todayISO } from "@/lib/dates";
import { swapOptions, swapToday } from "@/lib/workouts/day-swap-options";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Swap day (0.883.0): the later days this week today can trade with.
 *  → { canSwap, options: [{ dow, date, label, title, game }] }. Undo stays the
 *  suggestion answer key "swap", answer "undo". */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  return apiOk(await swapOptions(authed.device.person.id, todayISO()));
}

/** Body: { withDow } — one of the options' weekdays (0 = Sunday). → { status }. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const dow = typeof b?.withDow === "number" && Number.isInteger(b.withDow) ? b.withDow : -1;
  if (dow < 0 || dow > 6) return apiError("validation", "withDow is required.");
  if (!(await swapToday(authed.device.person.id, todayISO(), dow))) return apiError("validation", "That day can't be swapped.");
  return apiOk({ status: "ok" });
}
