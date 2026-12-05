import type { NextRequest } from "next/server";
import { apiOk } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { planParts } from "@/lib/workouts/parts-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Your plan's parts (v0.845). GET → { parts: [{ key, label, days, line,
 *  editable }], addable: [{ key, label, line }] }. */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  return apiOk(await planParts(authed.device.person.id));
}
