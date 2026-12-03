import "server-only";
import * as mdi from "@mdi/js";
import { prisma } from "@/lib/prisma";
import { defaultZoneColor, mdiName } from "@/lib/places/zone-colors";

/** A zone's look on Family map (v0.779): colour, and its HA icon as an SVG path. */
export type ZoneLook = { color: string; icon: string | null };

const ICONS = mdi as unknown as Record<string, string>;

/** The icon's SVG path (24×24), or null when it isn't a Material Design icon. */
export function iconPath(icon: string | null | undefined): string | null {
  if (!icon) return null;
  const name = mdiName(icon);
  return name && typeof ICONS[name] === "string" ? ICONS[name] : null;
}

let cache: { at: number; looks: Map<string, { color: string | null; icon: string | null }> } | null = null;

export function bustZoneLooks(): void {
  cache = null;
}

export async function zoneLook(name: string): Promise<ZoneLook> {
  if (!cache || Date.now() - cache.at > 60_000) {
    const rows = (await prisma.placesZone.findMany({ select: { name: true, icon: true, color: true } })) as {
      name: string;
      icon: string | null;
      color: string | null;
    }[];
    cache = { at: Date.now(), looks: new Map(rows.map((r) => [r.name, { color: r.color, icon: r.icon }])) };
  }
  const row = cache.looks.get(name);
  return {
    color: row?.color ?? defaultZoneColor(name),
    icon: iconPath(row?.icon ?? (name === "Home" ? "mdi:home" : null)),
  };
}

/** A zone for Admin → Family map → Zones (v0.819): its look, and where it is
 *  when placed in Kairos. */
export type AdminZone = {
  name: string;
  color: string;
  picked: boolean;
  icon: string | null;
  lat: number | null;
  lng: number | null;
  radiusM: number | null;
  wifi: string | null;
  trackInside: boolean;
};

/** Every zone placed in Kairos or seen in the last 60 days, with its look. */
export async function zonesForAdmin(): Promise<AdminZone[]> {
  const since = new Date(Date.now() - 60 * 86_400_000);
  const [seen, rows] = (await Promise.all([
    prisma.locationPoint.findMany({ where: { zone: { not: null }, at: { gte: since } }, distinct: ["zone"], select: { zone: true } }),
    prisma.placesZone.findMany({
      select: { name: true, icon: true, color: true, lat: true, lng: true, radiusM: true, wifi: true, trackInside: true },
    }),
  ])) as [
    { zone: string | null }[],
    {
      name: string;
      icon: string | null;
      color: string | null;
      lat: number | null;
      lng: number | null;
      radiusM: number | null;
      wifi: string | null;
      trackInside: boolean;
    }[],
  ];
  const names = new Set<string>([...seen.flatMap((s) => (s.zone ? [s.zone] : [])), ...rows.map((r) => r.name)]);
  const byName = new Map(rows.map((r) => [r.name, r]));
  return [...names]
    .sort((a, b) => (a === "Home" ? -1 : b === "Home" ? 1 : a.localeCompare(b)))
    .map((name) => {
      const r = byName.get(name);
      return {
        name,
        color: r?.color ?? defaultZoneColor(name),
        picked: !!r?.color,
        icon: iconPath(r?.icon ?? (name === "Home" ? "mdi:home" : null)),
        lat: r?.lat ?? null,
        lng: r?.lng ?? null,
        radiusM: r?.radiusM ?? null,
        wifi: r?.wifi ?? null,
        trackInside: r?.trackInside ?? false,
      };
    });
}

/** Place or move a zone (v0.819). */
export async function saveZone(z: {
  name: string;
  lat: number;
  lng: number;
  radiusM: number;
  wifi: string | null;
  trackInside: boolean;
}): Promise<void> {
  const data = { lat: z.lat, lng: z.lng, radiusM: z.radiusM, wifi: z.wifi, trackInside: z.trackInside };
  await prisma.placesZone.upsert({ where: { name: z.name }, create: { name: z.name, ...data }, update: data });
  bustZoneLooks();
}

/**
 * Rename a zone (v0.837). Everything that holds it by name follows: the zone
 * itself (place, size, Wi-Fi, look), past points and visits (History stays
 * whole), place alerts set on it, their arrive/leave memory, and each
 * person's notification choices. Home keeps its name: other parts of Kairos
 * treat it specially. A name already in use is refused.
 */
export async function renameZone(oldName: string, newNameIn: string): Promise<{ error: string | null }> {
  const newName = newNameIn.trim().slice(0, 40);
  if (!newName) return { error: "Name the zone." };
  if (newName === oldName) return { error: null };
  if (oldName.toLowerCase() === "home") return { error: "Home keeps its name." };
  if (newName.toLowerCase() === "home") return { error: "There's already a Home." };
  const taken = await prisma.placesZone.findFirst({
    where: { name: { equals: newName, mode: "insensitive" }, NOT: { name: oldName } },
    select: { name: true },
  });
  if (taken) return { error: `There's already a zone called ${taken.name}.` };
  const existing = await prisma.placesZone.findUnique({ where: { name: oldName }, select: { name: true } });
  await prisma.$transaction([
    ...(existing ? [prisma.placesZone.update({ where: { name: oldName }, data: { name: newName } })] : []),
    prisma.locationPoint.updateMany({ where: { zone: oldName }, data: { zone: newName } }),
    prisma.placeVisit.updateMany({ where: { zone: oldName }, data: { zone: newName } }),
    prisma.placesNotifyRule.updateMany({ where: { zone: oldName }, data: { zone: newName } }),
    prisma.$executeRaw`UPDATE "PlacesAlertState" SET "placeKey" = ${"z:" + newName} WHERE "placeKey" = ${"z:" + oldName}`,
  ]);
  // Each person's place alerts name the zone as "z:<name>".
  const prefs = (await prisma.notifyPrefs.findMany({ select: { userId: true, prefs: true } })) as {
    userId: string;
    prefs: unknown;
  }[];
  for (const row of prefs) {
    const p = row.prefs as { places?: { place?: string }[] } | null;
    if (!p || !Array.isArray(p.places) || !p.places.some((r) => r?.place === `z:${oldName}`)) continue;
    const next = { ...p, places: p.places.map((r) => (r?.place === `z:${oldName}` ? { ...r, place: `z:${newName}` } : r)) };
    await prisma.notifyPrefs.update({ where: { userId: row.userId }, data: { prefs: next as never } });
  }
  bustZoneLooks();
  return { error: null };
}

/** Delete a zone placed in Kairos. Past points keep its name. */
export async function deleteZone(name: string): Promise<void> {
  await prisma.placesZone.deleteMany({ where: { name } });
  bustZoneLooks();
}

export async function setZoneColor(name: string, color: string | null): Promise<void> {
  await prisma.placesZone.upsert({ where: { name }, create: { name, color }, update: { color } });
  bustZoneLooks();
}
