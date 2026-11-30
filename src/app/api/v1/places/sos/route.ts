import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { activeSos, endSos, extendSos, maySteer, startSos, updateSos } from "@/lib/places/sos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** GET: open SOSes with the newest position, for the finder (v0.825) → { sos: SosView[] }. */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  return apiOk({ sos: await activeSos() });
}

/**
 * POST (v0.825):
 *   { action: "start", silent?, battery?, floors?, climbM? } — this phone asks for help → { id, until }
 *   { action: "update", battery?, floors?, climbM? }       — during an SOS
 *   { action: "safe" }                                      — I'm safe (this phone)
 *   { action: "extend", userId, mode: "hour" | "found" }    — a parent keeps the search going → { until }
 *   { action: "found", userId }                             — a parent ends it
 */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const me = authed.device.person.id;
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const facts = { battery: num(b.battery) != null ? Math.round(num(b.battery) as number) : null, floors: num(b.floors), climbM: num(b.climbM) };
  switch (b.action) {
    case "start":
      return apiOk(await startSos(me, { silent: b.silent === true, ...facts }));
    case "update":
      await updateSos(me, facts);
      return apiOk({ ok: true });
    case "safe":
      return apiOk({ ended: await endSos(me, me) });
    case "extend":
    case "found": {
      const target = typeof b.userId === "string" ? b.userId : "";
      if (!target) return apiError("validation", "userId is required.");
      if (!(await maySteer(me, target))) return apiError("forbidden", "Only a parent can do that.");
      if (b.action === "found") return apiOk({ ended: await endSos(target, me) });
      const r = await extendSos(target, b.mode === "found" ? "found" : "hour");
      if (!r) return apiError("not_found", "No SOS open for them.");
      return apiOk(r);
    }
    default:
      return apiError("validation", "Unknown action.");
  }
}
