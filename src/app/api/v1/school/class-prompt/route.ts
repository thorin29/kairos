import type { NextRequest } from "next/server";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { answerClassPromptCore } from "@/lib/school/class-prompt-core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * "After class" from the app's Action items (v0.838): { classId, userId?,
 * dateISO, attended, work?: { title, type, dueDate } }. For yourself, or a
 * parent or admin for anyone.
 */
export async function POST(req: NextRequest) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const me = authed.device.person;
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return apiError("validation", "Expected a JSON body.");
  }
  const classId = typeof body.classId === "string" ? body.classId : "";
  const userId = typeof body.userId === "string" && body.userId ? body.userId : me.id;
  const dateISO = typeof body.dateISO === "string" ? body.dateISO : "";
  if (!classId || typeof body.attended !== "boolean") return apiError("validation", "classId and attended are required.");
  if (userId !== me.id && !(me.role === "ADMIN" || me.kind === "PARENT")) {
    return apiError("forbidden", "Only parents and admins can answer for someone else.");
  }
  const w = body.work as Record<string, unknown> | null | undefined;
  const work =
    w && typeof w.title === "string" && typeof w.dueDate === "string"
      ? { title: w.title, type: typeof w.type === "string" ? w.type : "HOMEWORK", dueDate: w.dueDate }
      : null;
  const r = await answerClassPromptCore({ classId, userId, dateISO, attended: body.attended, work });
  if (r.error) return apiError("validation", r.error);
  return apiOk({ status: "ok" });
}
