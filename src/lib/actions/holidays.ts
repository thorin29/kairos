"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { HOLIDAYS, HOLIDAY_IMAGE_PREFIX, getHolidayImage, setEnabledHolidayKeys, setHolidayColorValue } from "@/lib/holidays";
import { setSetting } from "@/lib/settings";
import { looksLikeImage } from "@/lib/image-check";

/** Save the full set of enabled holidays (admin only). */
export async function saveHolidays(keys: string[]): Promise<void> {
  await requireAdmin();
  await setEnabledHolidayKeys(keys);
  revalidatePath("/", "layout");
}

/** Change the shared holiday color (admin only). */
export async function setHolidayColor(color: string): Promise<void> {
  await requireAdmin();
  await setHolidayColorValue(color);
  revalidatePath("/", "layout");
}

const UPLOADS = path.join(process.env.DATA_DIR || "/app/data", "uploads");
const MAX_BYTES = 5 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

/** The owner's own picture for a holiday's greeting (v0.897), in place of
 *  the drawn icon; no file: back to the drawn icon. */
export async function setHolidayImageAction(formData: FormData): Promise<{ error: string | null }> {
  await requireAdmin();
  const key = String(formData.get("key") ?? "");
  if (!HOLIDAYS.some((h) => h.key === key)) return { error: "That holiday isn't on the list." };
  const old = await getHolidayImage(key);
  const photo = formData.get("photo");
  let next: string | null = null;
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > MAX_BYTES) return { error: "That image is larger than 5 MB." };
    const ext = EXTENSIONS[photo.type];
    if (!ext) return { error: "Use a JPG, PNG, WebP, or GIF." };
    const bytes = Buffer.from(await photo.arrayBuffer());
    if (!looksLikeImage(bytes, photo.type)) return { error: "That file isn't a valid image." };
    next = `holiday-${key.replace(/[^\w]/g, "")}-${randomBytes(6).toString("hex")}${ext}`;
    await mkdir(UPLOADS, { recursive: true });
    await writeFile(path.join(UPLOADS, next), bytes);
  }
  await setSetting(HOLIDAY_IMAGE_PREFIX + key, next ?? "");
  if (old && old !== next) {
    try {
      await unlink(path.join(UPLOADS, old));
    } catch {
      // best-effort cleanup
    }
  }
  revalidatePath("/", "layout");
  return { error: null };
}
