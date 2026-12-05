import type { NextRequest } from "next/server";
import { apiOk } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { aiPackFor } from "@/lib/workouts/ai-pack-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Export for AI (v0.848). POST { request?, lifts?: true } → { text }: what to
 *  paste into an AI chat. Its answer comes back through plan/import (the
 *  whole reply can be sent as the file). */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const text = await aiPackFor(authed.device.person.id, { request: typeof b.request === "string" ? b.request : "", lifts: b.lifts === true });
  return apiOk({ text });
}
