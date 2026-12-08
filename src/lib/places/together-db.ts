import "server-only";
import { prisma } from "@/lib/prisma";
import { rodeTogether, type TogetherPt } from "@/lib/places/together";

const SELECT = { at: true, lat: true, lng: true, speed: true, accuracyM: true } as const;

async function track(userId: string, from: Date, to: Date): Promise<TogetherPt[]> {
  return (await prisma.locationPoint.findMany({
    where: { userId, at: { gte: from, lte: to } },
    orderBy: { at: "asc" },
    take: 3000,
    select: SELECT,
  })) as TogetherPt[];
}

/** Everyone tracked on Family map, but this person. */
export async function trackedOthers(userId: string): Promise<string[]> {
  const rows = (await prisma.placesPerson.findMany({ select: { userId: true } })) as { userId: string }[];
  return rows.map((r) => r.userId).filter((id) => id !== userId);
}

/** Which of these people rode with this person between from and to (v0.861). */
export async function companionsDuring(userId: string, from: Date, to: Date, candidates: string[], share = 0.8): Promise<string[]> {
  if (candidates.length === 0) return [];
  const pad = 60_000;
  const lo = new Date(from.getTime() - pad);
  const hi = new Date(to.getTime() + pad);
  const mine = await track(userId, lo, hi);
  if (mine.length < 2) return [];
  const out: string[] = [];
  for (const id of candidates) {
    if (id === userId) continue;
    if (rodeTogether(mine, await track(id, lo, hi), 3, share)) out.push(id);
  }
  return out;
}
