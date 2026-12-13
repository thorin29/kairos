/**
 * A profile picture is one of three kinds, all stored in User.avatarPath and
 * told apart by prefix:
 *   - an uploaded photo — a bare filename ("abc-1f2e3d.jpg")
 *   - a preset icon     — "icon:fox"
 *   - a companion       — "companion:<species>:<stage name>", e.g.
 *                         "companion:coincroc:adult" (chosen on the phone)
 *
 * Always classify with isUploaded / isIcon / companionAvatarOf. "Not an icon"
 * does NOT mean "a file" any more: treating a companion value as a filename
 * would serve a broken image and hand it to unlink().
 *
 * Only imports the dependency-free companion roster: client components need
 * this module.
 */
import { COMPANIONS, STAGE_NAMES, stageAsset } from "@/lib/companions";

export const AVATAR_ICONS: Record<string, string> = {
  // Understated marks and symbols
  compass: "\u{1F9ED}",
  anchor: "\u{2693}",
  mountain: "\u{1F3D4}\uFE0F",
  wave: "\u{1F30A}",
  sunrise: "\u{1F305}",
  moon: "\u{1F319}",
  lightning: "\u{26A1}",
  flame: "\u{1F525}",
  evergreen: "\u{1F332}",
  maple: "\u{1F341}",
  chess: "\u{265F}\uFE0F",
  target: "\u{1F3AF}",
  key: "\u{1F511}",
  lantern: "\u{1F3EE}",
  telescope: "\u{1F52D}",
  hourglass: "\u{231B}",

  // Pursuits
  hockey: "\u{1F3D2}",
  soccer: "\u{26BD}",
  basketball: "\u{1F3C0}",
  weights: "\u{1F3CB}\uFE0F",
  running: "\u{1F3C3}",
  bike: "\u{1F6B2}",
  guitar: "\u{1F3B8}",
  piano: "\u{1F3B9}",
  camera: "\u{1F4F7}",
  palette: "\u{1F3A8}",
  book: "\u{1F4D6}",
  code: "\u{1F4BB}",
  wrench: "\u{1F527}",
  microscope: "\u{1F52C}",
  chef: "\u{1F373}",
  rocket: "\u{1F680}",

  // Creatures
  fox: "\u{1F98A}",
  bear: "\u{1F43B}",
  panda: "\u{1F43C}",
  cat: "\u{1F431}",
  dog: "\u{1F436}",
  owl: "\u{1F989}",
  turtle: "\u{1F422}",
  penguin: "\u{1F427}",
  wolf: "\u{1F43A}",
  eagle: "\u{1F985}",
  horse: "\u{1F40E}",
  dragon: "\u{1F409}",
};

export const ICON_PREFIX = "icon:";

export function isIcon(avatarPath: string | null | undefined): boolean {
  return Boolean(avatarPath?.startsWith(ICON_PREFIX));
}

export function iconGlyph(avatarPath: string | null | undefined): string | null {
  if (!isIcon(avatarPath)) return null;
  const key = avatarPath!.slice(ICON_PREFIX.length);
  return AVATAR_ICONS[key] ?? null;
}

export const COMPANION_PREFIX = "companion:";

export type CompanionAvatar = { species: string; stage: number };

/** The companion and stage a "companion:" value names, or null when it isn't
 *  one — or names a species or stage that doesn't exist (shown as initials). */
export function companionAvatarOf(
  avatarPath: string | null | undefined,
): CompanionAvatar | null {
  if (!avatarPath?.startsWith(COMPANION_PREFIX)) return null;
  const [species, stageName] = avatarPath.slice(COMPANION_PREFIX.length).split(":");
  const stage = (STAGE_NAMES as readonly string[]).indexOf(stageName ?? "");
  if (!species || !COMPANIONS[species] || stage < 0) return null;
  return { species, stage };
}

export function companionAvatarValue(species: string, stage: number): string {
  return `${COMPANION_PREFIX}${species}:${STAGE_NAMES[stage]}`;
}

/** The web (public) art for a companion avatar. */
export function companionAvatarImage(a: CompanionAvatar): string {
  return stageAsset(a.species, a.stage);
}

/** True only for an uploaded photo — a file on disk that may be served or
 *  deleted. Neither an icon nor a companion. */
export function isUploaded(avatarPath: string | null | undefined): avatarPath is string {
  return (
    !!avatarPath && !isIcon(avatarPath) && !avatarPath.startsWith(COMPANION_PREFIX)
  );
}

/** URL that serves an uploaded avatar. */
export function avatarUrl(avatarPath: string, width?: 128 | 256): string {
  // v0.874.2: a small copy for avatars shown small (sharper, lighter).
  return `/api/avatars/${encodeURIComponent(avatarPath)}${width ? `?w=${width}` : ""}`;
}

/** Initial shown when someone hasn't picked anything. */
export function initialOf(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}

/**
 * Avatar framing stored as "<tx> <ty> <scale>": a percentage pan on each axis
 * plus a zoom. This is a free transform (not object-position), so a photo —
 * especially a transparent PNG with no real edges — can be moved and scaled a
 * long way, not just nudged within the tiny bit that overflows the circle.
 * Anything that doesn't parse (including the legacy "50% 50%") falls back to
 * centred and unzoomed.
 */
export type AvatarTransform = { tx: number; ty: number; scale: number };

export function parseAvatarTransform(
  value: string | null | undefined,
): AvatarTransform {
  const m = String(value ?? "").match(
    /^(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?) (\d+(?:\.\d+)?)$/,
  );
  if (!m) return { tx: 0, ty: 0, scale: 1 };
  return { tx: Number(m[1]), ty: Number(m[2]), scale: Number(m[3]) };
}

export function avatarTransformCss(t: AvatarTransform): string {
  return `translate(${t.tx}%, ${t.ty}%) scale(${t.scale})`;
}
