import type { NextRequest } from "next/server";
import { apiOk } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { readingToday } from "@/lib/bible/today";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Today's reading (v0.829): the family plan's reading for today and any
 *  missed days, then the person's own plan's. Tick family readings with
 *  tasks/{id}/complete, personal ones with reading/mark (with `iso`). */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  return apiOk(await readingToday(authed.device.person.id));
}
