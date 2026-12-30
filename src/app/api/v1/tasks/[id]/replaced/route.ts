import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { apiOk, apiError } from "@/lib/api/errors";
import { requireDevice } from "@/lib/api/device-auth";
import { prisma } from "@/lib/prisma";
import { markReplaced } from "@/lib/tasks/check-tasks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** "Replaced" on a check-and-replace task (0.918.0): done, and its checks
 *  start over from today. This person's own, or anyone's for a parent. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authed = await requireDevice(req);
  if ("response" in authed) return authed.response;
  const me = authed.device.person;
  const { id } = await params;
  const task = await prisma.task.findUnique({ where: { id }, select: { userId: true } });
  if (!task) return apiError("not_found", "No such task.");
  if (!(task.userId === me.id || me.kind === "PARENT" || me.role === "ADMIN")) return apiError("forbidden", "Not your task.");
  const r = await markReplaced(id);
  if (r.error) return apiError("validation", r.error);
  revalidatePath("/");
  revalidatePath(`/person/${task.userId}`);
  return apiOk({ id, status: "COMPLETE" });
}
