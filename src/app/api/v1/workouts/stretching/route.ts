import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { applyStretch, stretchSetup } from "@/lib/workouts/stretch-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** General stretching (v0.844). GET → { days: [{ dow, role, why, holds }],
 *  active, lookedAt }: Kairos's proposal, or the current days once it's in
 *  the plan. role is "on" or "off". */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  return apiOk(await stretchSetup(authed.device.person.id));
}

/** POST { roles: ["off","on",…] } (Sunday first) puts it in the plan; all
 *  "off" takes it out. → { status: "ok" }. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return apiError("validation", "Expected a JSON body.");
  const r = await applyStretch(authed.device.person.id, b.roles);
  return r.ok ? apiOk({ status: "ok" }) : apiError("validation", r.error);
}
