import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { elevationForSession } from "@/lib/workouts/elevation-profile";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET ?sessionId= — a tracked outing's or trip day's elevation profile for
 * History (v0.823): { elevation: ElevationView | null }. Any household member.
 */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const id = req.nextUrl.searchParams.get("sessionId") ?? "";
  if (!id) return apiError("validation", "sessionId is required.");
  const exists = await prisma.workoutSession.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return apiError("not_found", "No such workout.");
  return apiOk({ elevation: await elevationForSession(id) });
}
