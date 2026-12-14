import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { planNext } from "@/lib/workouts/program-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Plan what's next after a cycle (v0.875). Body: { programId?, kind:
 *  "continue" | "clear" }. Another program is planned through
 *  programs/start with `plan: true`. Only in the cycle's last week or after. */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const b = (await req.json().catch(() => null)) as { programId?: unknown; kind?: unknown } | null;
  const kind = typeof b?.kind === "string" ? b.kind : "";
  if (kind !== "continue" && kind !== "clear") return apiError("validation", "Unknown plan.");
  const ok = await planNext(
    authed.device.person.id,
    typeof b?.programId === "string" ? b.programId : null,
    kind === "continue" ? { kind: "continue" } : null,
  );
  if (!ok) return apiError("not_found", "Nothing to plan yet.");
  return apiOk({ kind });
}
