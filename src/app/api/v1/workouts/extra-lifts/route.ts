import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { extraLists, saveExtraList } from "@/lib/workouts/extra-lifts-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Your plan's Extra lifts (v0.903): { lists: [{ group, label, lifts: [{ id,
 *  name, scheme }], saved }], choices: { GROUP: [{ id, name }] } }. A list
 *  never saved holds the defaults found in the pool. */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  return apiOk(await extraLists(authed.device.person.id));
}

/** Save one group's list. Body: { group, ids, reset? } — ids in order, at
 *  most 6; reset true (or ids null) puts the defaults back. → { status }. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const r = await saveExtraList(authed.device.person.id, b?.group, b?.reset === true || b?.ids === null ? null : b?.ids);
  if (!r.ok) return apiError("validation", r.error);
  return apiOk({ status: "ok" });
}
