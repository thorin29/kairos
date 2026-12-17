import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { planNext } from "@/lib/workouts/program-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Plan what's next after a cycle (v0.875). Body: { programId?, kind:
 *  "continue" | "clear", lifts? }. Another program is planned through
 *  programs/start with `plan: true`. Only in the cycle's last week or after.
 *  `lifts` (0.879.0, with "continue"): { picks: { "<day>:<slot>": id },
 *  schemes?: { same keys: sets } }, next cycle's companion lifts. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as { programId?: unknown; kind?: unknown; lifts?: unknown } | null;
  const kind = typeof b?.kind === "string" ? b.kind : "";
  if (kind !== "continue" && kind !== "clear") return apiError("validation", "Unknown plan.");
  const ok = await planNext(
    authed.device.person.id,
    typeof b?.programId === "string" ? b.programId : null,
    kind === "continue" ? { kind: "continue", ...liftsOf(b?.lifts) } : null,
  );
  if (!ok) return apiError("not_found", "Nothing to plan yet, or a lift doesn't fit its slot.");
  return apiOk({ kind });
}

function liftsOf(v: unknown): { lifts?: { picks: Record<string, string>; schemes?: Record<string, string> } } {
  if (!v || typeof v !== "object") return {};
  const o = v as { picks?: unknown; schemes?: unknown };
  const map = (x: unknown) =>
    x && typeof x === "object" && !Array.isArray(x)
      ? Object.fromEntries(Object.entries(x as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === "string"))
      : {};
  const picks = map(o.picks);
  if (Object.keys(picks).length === 0) return {};
  const schemes = map(o.schemes);
  return { lifts: { picks, ...(Object.keys(schemes).length ? { schemes } : {}) } };
}
