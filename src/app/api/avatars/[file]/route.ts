import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const UPLOADS = path.join(process.env.DATA_DIR || "/app/data", "uploads");
/** Small copies (v0.874.2), made once per photo and size. */
const THUMBS = path.join(UPLOADS, ".thumbs");
/** The sizes a page may ask for (?w=), in pixels on the longer side. */
const WIDTHS = new Set([128, 256]);

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

const HEADERS = {
  // Filenames include a random suffix, so a changed photo is a new URL.
  "Cache-Control": "public, max-age=31536000, immutable",
};

/**
 * A small copy of a photo (v0.874.2). A phone photo thousands of pixels wide,
 * shrunk by the browser into a 64 px circle (and zoomed by its crop), comes
 * out grainy; resized here with proper filtering it's sharp, and far
 * smaller to send. Made on first ask and kept beside the uploads. Null when
 * it can't be made (sharp missing, odd file): the original is served then.
 */
async function thumb(file: string, width: number): Promise<Buffer | null> {
  const out = path.join(THUMBS, `${width}-${file}.webp`);
  try {
    return await readFile(out);
  } catch {
    // Not made yet.
  }
  try {
    const sharp = (await import("sharp")).default;
    const data = await sharp(path.join(UPLOADS, file))
      .rotate()
      .resize(width, width, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();
    await mkdir(THUMBS, { recursive: true });
    await writeFile(out, data);
    return data;
  } catch {
    return null;
  }
}

/**
 * Serves uploaded avatars from the mounted data volume. They can't live in
 * public/ because that ships inside the image and would be wiped on update.
 * `?w=128|256` (v0.874.2) serves a small copy instead.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;

  // Reject anything with a path separator so a crafted name can't escape
  // the uploads directory.
  if (file.includes("/") || file.includes("\\") || file.includes("..")) {
    return new NextResponse("Not found", { status: 404 });
  }

  const ext = path.extname(file).toLowerCase();
  const type = TYPES[ext];
  if (!type) return new NextResponse("Not found", { status: 404 });

  const w = Number(new URL(request.url).searchParams.get("w"));
  if (WIDTHS.has(w) && ext !== ".gif") {
    const small = await thumb(file, w);
    if (small) return new NextResponse(new Uint8Array(small), { headers: { "Content-Type": "image/webp", ...HEADERS } });
  }

  try {
    const data = await readFile(path.join(UPLOADS, file));
    return new NextResponse(new Uint8Array(data), { headers: { "Content-Type": type, ...HEADERS } });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
