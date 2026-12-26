import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireDevice } from "@/lib/api/device-auth";
import { apiOk, apiError } from "@/lib/api/errors";
import { visibleIdsFor } from "@/lib/personal-scope";
import { loadGameWeek, weekStartFor } from "@/lib/queries/game-week";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * One person's week of game time (v0.904): `?userId=&offset=` (weeks back
 * from this one, 0 = this week). → { week: { userId, start, end, label, range,
 * days: [{ date, label, minutes, games, sessions: [{ game, source, platform,
 * start, end, minutes, capped, live }] }], total, average, previous, games,
 * older, newer } }. A parent sees themselves and the children; a child only
 * themselves.
 */
export async function GET(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const meId = authed.device.person.id;
  const me = await prisma.user.findUnique({ where: { id: meId }, select: { kind: true } });
  const visible = await visibleIdsFor({ id: meId, kind: me?.kind ?? null });
  const userId = req.nextUrl.searchParams.get("userId") || meId;
  if (!visible.includes(userId)) return apiError("not_found", "No such person.");
  const offset = Number(req.nextUrl.searchParams.get("offset") ?? "0");
  return apiOk({ week: await loadGameWeek(userId, weekStartFor(offset)) });
}
