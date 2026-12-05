import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { isPartKind } from "@/lib/workouts/parts-plan";
import { applyPart, partSetup } from "@/lib/workouts/parts-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ kind: string }> };

/** A part's "where it fits" (v0.845): core, arms, iso, cardio,
 *  conditioning, splits or stretch. GET → { days: [{ dow, role, why, holds }],
 *  active, lookedAt }. Roles are "on" / "off", or Goalie splits' own. */
export async function GET(req: NextRequest, ctx: Ctx) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const { kind } = await ctx.params;
  if (!isPartKind(kind)) return apiError("not_found", "Unknown part.");
  return apiOk(await partSetup(authed.device.person.id, kind));
}

/** POST { roles: [7 roles] } (Sunday first) puts the part in the plan on
 *  those days; all "off" takes it out. → { status: "ok" }. */
export async function POST(req: NextRequest, ctx: Ctx) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const { kind } = await ctx.params;
  if (!isPartKind(kind)) return apiError("not_found", "Unknown part.");
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return apiError("validation", "Expected a JSON body.");
  const r = await applyPart(authed.device.person.id, kind, b.roles);
  return r.ok ? apiOk({ status: "ok" }) : apiError("validation", r.error);
}
