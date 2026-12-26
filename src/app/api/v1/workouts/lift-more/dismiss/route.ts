import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { dismissLiftMore } from "@/lib/workouts/extra-lifts-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Lift more's "Not today" (v0.903). Body: { date }. → { status }. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const date = typeof b?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : null;
  if (!date) return apiError("validation", "date is required.");
  await dismissLiftMore(authed.device.person.id, date);
  return apiOk({ status: "ok" });
}
