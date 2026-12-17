import type { NextRequest } from "next/server";
import { apiOk } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { ackInbox, takeInbox } from "@/lib/push";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Notifications waiting for this person (v0.759), oldest first; each is
 * handed over once. The app calls this when a Firebase ping arrives, or on
 * its own schedule without Firebase. v0.876.13: `?acks=1` (an app that
 * confirms with POST): one handed over but not confirmed within 2 minutes is
 * handed over again.
 */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  return apiOk({ messages: await takeInbox(authed.device.person.id, req.nextUrl.searchParams.get("acks") === "1") });
}

/** The phone showed these (v0.876.13). Body: { ids: string[] }. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as { ids?: unknown } | null;
  const ids = Array.isArray(b?.ids) ? b.ids.filter((x): x is string => typeof x === "string") : [];
  await ackInbox(authed.device.person.id, ids);
  return apiOk({ acked: ids.length });
}
