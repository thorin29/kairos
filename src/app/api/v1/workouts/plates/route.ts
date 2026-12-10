import type { NextRequest } from "next/server";
import { apiOk } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { calculatorStock } from "@/lib/workouts/library-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The household's bars and plates (v0.867), for the app's calculator:
 * { bars: [{ label, weight, ez }], plates: [{ kind: "bumper"|"steel"|
 * "change"|"fractional", weight, pairs }] | null }. Plates null: none entered,
 * so any plate goes (as before). Fractional plates are for a max test only.
 */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  return apiOk(await calculatorStock());
}
