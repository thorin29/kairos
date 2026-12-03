"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { bustPlaceMemo } from "@/lib/places/live";
import { notify, saveFirebase } from "@/lib/push";
import { clearSetting, setSetting } from "@/lib/settings";
import { CONFIRM_ALL } from "@/lib/places/visits";
import {
  deleteHistory,
  savePeople,
  saveKeys,
} from "@/lib/places/config";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Save the Google keys. A blank field keeps the saved key unless cleared. */
export async function savePlacesKeysAction(input: {
  mapKey: string;
  lookupKey: string;
  mapId: string;
  clearMap?: boolean;
  clearLookup?: boolean;
}): Promise<{ error: string | null }> {
  await requireAdmin();
  await saveKeys(input);
  revalidatePath("/admin/places");
  return { error: null };
}

export async function savePlacesPeopleAction(
  rows: { userId: string; tracked: boolean }[],
): Promise<{ error: string | null }> {
  await requireAdmin();
  const res = await savePeople(rows);
  if (!res.error) revalidatePath("/admin/places");
  return res;
}

/** Who else may confirm everyone's places (v0.812); parents always can. */
export async function savePlacesConfirmAllAction(userIds: string[]): Promise<void> {
  await requireAdmin();
  const ids = userIds.filter((x) => typeof x === "string" && /^[\w-]{1,64}$/.test(x));
  if (ids.length) await setSetting(CONFIRM_ALL, ids.join(","));
  else await clearSetting(CONFIRM_ALL);
  revalidatePath("/admin/places");
}

export async function deletePlacesHistoryAction(input: {
  userId: string | null;
  from: string | null;
  to: string | null;
}): Promise<{ error: string | null; deleted: number }> {
  await requireAdmin();
  const from = input.from && ISO.test(input.from) ? input.from : null;
  const to = input.to && ISO.test(input.to) ? input.to : null;
  if (from && to && from > to) return { error: "The start date is after the end date.", deleted: 0 };
  const deleted = await deleteHistory({ userId: input.userId || null, from, to });
  revalidatePath("/admin/places");
  return { error: null, deleted };
}

/** Remove a spot the family named (Admin → Places → Named places). */
export async function deletePlaceNameAction(id: string): Promise<void> {
  await requireAdmin();
  await prisma.placeName.deleteMany({ where: { id } });
  bustPlaceMemo();
  revalidatePath("/admin/places");
}

/** Add a notification rule: tell people when someone arrives at / leaves a place. */
export async function saveNotifyRuleAction(input: {
  tellUserIds: string[];
  aboutUserId: string | null;
  place: string;
  onArrive: boolean;
  onLeave: boolean;
}): Promise<{ error: string | null }> {
  await requireAdmin();
  const tell = [...new Set(input.tellUserIds.filter((x) => typeof x === "string"))].slice(0, 20);
  if (tell.length === 0) return { error: "Pick who to tell." };
  if (!input.onArrive && !input.onLeave) return { error: "Pick arrives, leaves or both." };
  const m = /^(n|s|z):(.+)$/.exec(input.place);
  if (!m) return { error: "Pick a place." };
  const users = (await prisma.user.findMany({
    where: { id: { in: [...tell, ...(input.aboutUserId ? [input.aboutUserId] : [])] }, isActive: true },
    select: { id: true },
  })) as { id: string }[];
  const known = new Set(users.map((u) => u.id));
  if (tell.some((id) => !known.has(id)) || (input.aboutUserId && !known.has(input.aboutUserId))) {
    return { error: "Someone in that rule isn't in the household." };
  }
  if (m[1] === "n") {
    if (!(await prisma.placeName.findUnique({ where: { id: m[2] }, select: { id: true } }))) return { error: "That place is gone." };
  } else if (m[1] === "s") {
    if (!(await prisma.savedAddress.findUnique({ where: { id: m[2] }, select: { id: true } }))) return { error: "That place is gone." };
  } else if (m[2].length > 100) {
    return { error: "Pick a place." };
  }
  await prisma.placesNotifyRule.create({
    data: {
      tellUserIds: tell,
      aboutUserId: input.aboutUserId,
      placeNameId: m[1] === "n" ? m[2] : null,
      savedAddressId: m[1] === "s" ? m[2] : null,
      zone: m[1] === "z" ? m[2] : null,
      onArrive: input.onArrive,
      onLeave: input.onLeave,
    },
  });
  revalidatePath("/admin/places");
  return { error: null };
}

export async function deleteNotifyRuleAction(id: string): Promise<void> {
  await requireAdmin();
  await prisma.placesNotifyRule.deleteMany({ where: { id } });
  revalidatePath("/admin/places");
}

export async function saveFirebaseAction(input: {
  projectId: string;
  applicationId: string;
  apiKey: string;
  senderId: string;
  serviceAccountJson: string;
  clear?: boolean;
}): Promise<{ error: string | null }> {
  await requireAdmin();
  const res = await saveFirebase(input);
  if (!res.error) revalidatePath("/admin/places");
  return res;
}

/** Queue a test notification for one person (shows on their phone once the
 *  app collects it). */
export async function sendTestNotificationAction(userId: string): Promise<{ error: string | null }> {
  await requireAdmin();
  await notify([userId], { kind: "test", title: "Kairos", body: "Test notification", link: "/places" });
  revalidatePath("/admin/places");
  return { error: null };
}

/** A zone's colour on Family map cards (v0.779); null goes back to the default. */
export async function setPlacesZoneColorAction(name: string, color: string | null): Promise<{ error: string | null }> {
  await requireAdmin();
  const { cleanColor } = await import("@/lib/places/zone-colors");
  const { setZoneColor } = await import("@/lib/places/zones-look");
  const clean = color == null ? null : cleanColor(color);
  if (!name.trim() || name.length > 100 || (color != null && !clean)) return { error: "Pick a colour." };
  await setZoneColor(name, clean);
  revalidatePath("/admin/places");
  return { error: null };
}

/** Place, move or resize a zone (v0.819). The name can't change once saved:
 *  past points and arrive/leave choices use it. */
export async function savePlacesZoneAction(input: {
  name: string;
  lat: number;
  lng: number;
  radiusM: number;
  wifi: string;
  trackInside: boolean;
  color: string | null;
}): Promise<{ error: string | null; days?: number }> {
  await requireAdmin();
  const name = input.name.trim();
  const ok = (v: number, lim: number) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= lim;
  if (!name || name.length > 40) return { error: "Give the zone a name." };
  if (!ok(input.lat, 90) || !ok(input.lng, 180) || (input.lat === 0 && input.lng === 0)) return { error: "Place it on the map." };
  if (!ok(input.radiusM, 2000) || input.radiusM < 15) return { error: "Pick a size." };
  const wifi = input.wifi.trim();
  if (wifi.length > 64) return { error: "That Wi-Fi name is too long." };
  const { saveZone, setZoneColor } = await import("@/lib/places/zones-look");
  const { cleanColor } = await import("@/lib/places/zone-colors");
  const { bustZones } = await import("@/lib/places/zones");
  await saveZone({ name, lat: input.lat, lng: input.lng, radiusM: Math.round(input.radiusM), wifi: wifi || null, trackInside: !!input.trackInside });
  if (input.color) {
    const c = cleanColor(input.color);
    if (c) await setZoneColor(name, c);
  }
  bustZones();
  // Past points follow the zone to where it is now (v0.832).
  const { retagZone } = await import("@/lib/places/zone-retag");
  const fixed = await retagZone({ name, lat: input.lat, lng: input.lng, radiusM: Math.round(input.radiusM) });
  revalidatePath("/admin/places");
  revalidatePath("/places");
  return { error: null, days: fixed.days };
}

/** Rename a zone and everything that holds it by name (v0.837). */
export async function renamePlacesZoneAction(oldName: string, newName: string): Promise<{ error: string | null }> {
  await requireAdmin();
  const { renameZone } = await import("@/lib/places/zones-look");
  const { bustZones } = await import("@/lib/places/zones");
  const r = await renameZone(oldName, newName);
  if (r.error) return r;
  bustZones();
  revalidatePath("/admin/places");
  revalidatePath("/places");
  return { error: null };
}

export async function deletePlacesZoneAction(name: string): Promise<{ error: string | null }> {
  await requireAdmin();
  const { deleteZone } = await import("@/lib/places/zones-look");
  const { bustZones } = await import("@/lib/places/zones");
  await deleteZone(name);
  bustZones();
  revalidatePath("/admin/places");
  return { error: null };
}

/** The SOS card on the web Family map (v0.825): keep searching, found, or the alarm. */
export async function sosAction(
  c: { op: "extend"; userId: string; mode: "hour" | "found" } | { op: "found"; userId: string } | { op: "alarm"; userId: string; effects: string[]; stop: boolean },
): Promise<{ error: string | null }> {
  const { currentUser } = await import("@/lib/user-session");
  const me = await currentUser();
  if (!me) return { error: "Sign in to do that." };
  const { endSos, extendSos, maySteer, soundAlarm } = await import("@/lib/places/sos");
  if (!(await maySteer(me.id, c.userId))) return { error: "Only a parent can do that." };
  if (c.op === "extend") await extendSos(c.userId, c.mode);
  else if (c.op === "found") await endSos(c.userId, me.id);
  else await soundAlarm(c.userId, c.effects, c.stop);
  revalidatePath("/places");
  return { error: null };
}
