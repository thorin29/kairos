import type { NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { apiOk, apiError } from "@/lib/api/errors";
import { recordCollectorCheckin } from "@/lib/services";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Ingest endpoint for the game-time collector. The collector computes the
 * resolved per-person daily rollups (Steam-primary merge already applied) plus
 * each person's current profile status, and POSTs them here. Kairos just stores
 * and aggregates — no source credentials, no merge logic, live here.
 *
 * Auth: a shared secret in GAMETIME_INGEST_TOKEN, sent as `Authorization:
 * Bearer <token>` or `X-Ingest-Token: <token>`. This is a service token, not a
 * device/person session — it's the only external-ingest auth in the app.
 *
 * Body:
 *   {
 *     "days": [
 *       { "friend": "P1", "gamertag": "gamer_tag", "steamId": "765...",
 *         "date": "2026-09-12", "minutes": 143,
 *         "games": [ { "game": "Grounded", "minutes": 143 } ],
 *         "status": { "gamerscore": 1240, "gamerpic": "https://...",
 *                     "hasGamePass": true, "msBalance": "$12.50" } }
 *     ]
 *   }
 * Idempotent: safe to re-send "today so far" repeatedly.
 *
 * 0.904.0: each day may carry "sessions" (collector 5.9.0+): [{ game, source,
 * platform, start, end, minutes, capped?, live? }], the day's sessions as
 * credited, which replace the day's stored ones. A push without the key
 * (an older collector) leaves them as they are.
 *
 * 0.880.0: an optional top-level "collector" object (collector 5.7.0+) says
 * how Home Assistant, its Xbox integration and Steam look from the collector;
 * each push also counts as the collector checking in. See src/lib/services.ts.
 */

type DayEntry = {
  friend?: string;
  gamertag?: string;
  steamId?: string;
  date: string;
  minutes?: number;
  games?: { game: string; minutes?: number; platform?: string | null }[];
  platforms?: string[];
  /** Collector 5.9.0+: the day's sessions as credited, start and end. */
  sessions?: {
    game?: string;
    source?: string | null;
    platform?: string | null;
    start?: string;
    end?: string;
    minutes?: number;
    capped?: boolean;
    /** Collector 5.9.1+: a cut session's real close. */
    openEnd?: string;
    live?: boolean;
  }[];
  status?: {
    gamerscore?: number | null;
    gamerpic?: string | null;
    hasGamePass?: boolean | null;
    msBalance?: string | null;
  };
};

function same(given: string | null, expected: string): boolean {
  if (given == null) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function tokenOk(req: NextRequest): boolean {
  const expected = process.env.GAMETIME_INGEST_TOKEN;
  if (!expected) return false;
  const auth = req.headers.get("authorization") ?? "";
  const bearer = auth.toLowerCase().startsWith("bearer ")
    ? auth.slice(7).trim()
    : null;
  const header = req.headers.get("x-ingest-token");
  // Constant-time comparison (v0.699).
  return same(bearer, expected) || same(header, expected);
}

async function resolveUserId(e: DayEntry): Promise<{ id: string; name: string } | null> {
  if (e.gamertag) {
    const u = await prisma.user.findFirst({
      where: { gamertag: { equals: e.gamertag, mode: "insensitive" } },
      select: { id: true, name: true },
    });
    if (u) return u;
  }
  if (e.steamId) {
    const u = await prisma.user.findFirst({
      where: { steamId: e.steamId },
      select: { id: true, name: true },
    });
    if (u) return u;
  }
  if (e.friend) {
    const u = await prisma.user.findFirst({
      where: { name: { equals: e.friend, mode: "insensitive" } },
      select: { id: true, name: true },
    });
    if (u) return u;
  }
  return null;
}

const clampMin = (n: unknown) => Math.max(0, Math.round(Number(n) || 0));

export async function POST(req: NextRequest) {
  if (!tokenOk(req)) return apiError("unauthenticated", "Bad or missing ingest token.");

  let body: { days?: DayEntry[]; collector?: unknown };
  try {
    body = await req.json();
  } catch {
    return apiError("validation", "Invalid JSON.");
  }
  const days = Array.isArray(body?.days) ? body.days : [];

  const matched: string[] = [];
  const unmatched: string[] = [];

  for (const e of days) {
    if (!e?.date) continue;
    const user = await resolveUserId(e);
    if (!user) {
      unmatched.push(e.friend ?? e.gamertag ?? e.steamId ?? "?");
      continue;
    }
    const date = new Date(`${e.date}T00:00:00Z`);
    const minutes = clampMin(e.minutes);

    await prisma.gameDay.upsert({
      where: { userId_date: { userId: user.id, date } },
      create: { userId: user.id, date, minutes },
      update: { minutes },
    });

    // Replace the whole day's game breakdown so a corrected push (fewer/no games)
    // clears anything stale — each push is authoritative for that day.
    await prisma.gameDayTitle.deleteMany({ where: { userId: user.id, date } });
    const titles = (Array.isArray(e.games) ? e.games : [])
      .filter((g) => g?.game)
      .map((g) => ({ userId: user.id, date, game: g.game, minutes: clampMin(g.minutes), platform: g.platform ?? null }));
    if (titles.length > 0) {
      await prisma.gameDayTitle.createMany({ data: titles });
    }

    // Sessions (0.904.0): replaced whole, like the games, when sent at all.
    if (Array.isArray(e.sessions)) {
      await prisma.gameSpan.deleteMany({ where: { userId: user.id, date } });
      const spans = e.sessions
        .map((x) => ({ x, start: new Date(String(x?.start ?? "")), end: new Date(String(x?.end ?? "")) }))
        .filter(({ x, start, end }) => x?.game && !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end > start)
        .slice(0, 200)
        .map(({ x, start, end }) => ({
          userId: user.id,
          date,
          game: String(x.game).slice(0, 200),
          source: x.source ? String(x.source).slice(0, 20) : null,
          platform: x.platform ? String(x.platform).slice(0, 60) : null,
          start,
          end,
          minutes: clampMin(x.minutes ?? (end.getTime() - start.getTime()) / 60000),
          capped: x.capped === true,
          openEnd: (() => {
            const t = x.capped === true && x.openEnd ? new Date(String(x.openEnd)) : null;
            return t && !Number.isNaN(t.getTime()) && t > end ? t : null;
          })(),
          live: x.live === true,
        }));
      if (spans.length > 0) await prisma.gameSpan.createMany({ data: spans });
    }

    const platforms = Array.isArray(e.platforms) && e.platforms.length > 0
      ? e.platforms.join(",")
      : undefined;
    if (e.status || platforms) {
      const s = e.status ?? {};
      await prisma.playerCard.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          gamerscore: s.gamerscore ?? null,
          gamerpic: s.gamerpic ?? null,
          hasGamePass: s.hasGamePass ?? null,
          msBalance: s.msBalance ?? null,
          platforms: platforms ?? null,
        },
        update: {
          gamerscore: s.gamerscore ?? undefined,
          gamerpic: s.gamerpic ?? undefined,
          hasGamePass: s.hasGamePass ?? undefined,
          msBalance: s.msBalance ?? undefined,
          platforms: platforms ?? undefined,
        },
      });
    }

    matched.push(user.name);
  }

  // A failure here must not fail the push: the day totals are stored.
  await recordCollectorCheckin(body?.collector).catch((e) => console.warn(`[services] check-in not saved: ${(e as Error).message}`));
  return apiOk({ matched, unmatched });
}
