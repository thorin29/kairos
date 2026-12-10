import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { previewProgramStart } from "@/lib/workouts/program-start";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * A new program's starting weights, before Start (v0.866). Body: the start
 * body's key, days, picks, schemes, added, plus maxes and startWeights as
 * changed so far. Returns { days: [{ day, weekday, name, lifts: [{ key,
 * poolExerciseId, name, kind: "tm"|"start"|"own", value, unit, sets, from,
 * then, same? }] }] }: every lift's week-1 sets and how it moves on.
 */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const key = typeof b?.key === "string" ? b.key : "";
  const days = Array.isArray(b?.days) ? (b!.days as unknown[]).filter((d): d is number => typeof d === "number" && Number.isInteger(d) && d >= 0 && d <= 6) : [];
  const picks: Record<string, string | null> = {};
  if (b?.picks && typeof b.picks === "object") {
    for (const [k, v] of Object.entries(b.picks as Record<string, unknown>)) picks[k] = typeof v === "string" && v ? v : null;
  }
  const nums = (v: unknown): Record<string, number> => {
    const out: Record<string, number> = {};
    if (v && typeof v === "object") {
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
        if (typeof x === "number" && Number.isFinite(x) && x > 0 && x < 2000) out[k] = x;
      }
    }
    return out;
  };
  const schemes: Record<string, string> = {};
  if (b?.schemes && typeof b.schemes === "object") {
    for (const [k, v] of Object.entries(b.schemes as Record<string, unknown>)) if (typeof v === "string") schemes[k] = v;
  }
  const added = Array.isArray(b?.added)
    ? (b!.added as unknown[]).flatMap((a) => {
        const x = a as Record<string, unknown> | null;
        return x && typeof x.day === "number" && typeof x.poolExerciseId === "string"
          ? [{ day: x.day, poolExerciseId: x.poolExerciseId, scheme: typeof x.scheme === "string" ? x.scheme : null }]
          : [];
      })
    : [];
  const out = await previewProgramStart(authed.device.person.id, {
    key,
    days,
    picks,
    schemes,
    added,
    maxes: nums(b?.maxes),
    startWeights: nums(b?.startWeights),
  });
  if (!out) return apiError("validation", "Pick a program and one weekday for each of its days.");
  return apiOk({ days: out });
}
