import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { UPLOAD_DIR, editModeOff } from "../_shared";

const MAX_BYTES = 25 * 1024 * 1024;
const IMAGE_EXT = new Set(["jpg", "jpeg", "png", "webp", "avif"]);
const VIDEO_EXT = new Set(["mp4", "webm"]);

function safeName(s: string): string {
  return (
    s
      .normalize("NFKD")
      .replace(/[^\w-]+/g, "-")
      .replace(/[_-]{2,}/g, "-")
      .replace(/^[-_]+|[-_]+$/g, "")
      .toLowerCase()
      .slice(0, 48) || "file"
  );
}

export async function POST(request: Request) {
  const off = editModeOff();
  if (off) return off;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Send the file as multipart form data." }, { status: 400 });
  }
  const file = form.get("file");
  const slotKey = form.get("slotKey");
  if (!(file instanceof File)) return Response.json({ error: "No file received." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "File is too big (max 25 MB)." }, { status: 413 });

  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  const isImage = IMAGE_EXT.has(ext);
  if (!isImage && !VIDEO_EXT.has(ext)) {
    return Response.json({ error: "Only jpg, png, webp, avif, mp4 or webm files." }, { status: 415 });
  }

  const base = safeName(typeof slotKey === "string" && slotKey ? slotKey : file.name.replace(/\.[^.]+$/, ""));
  const name = `${base}-${Date.now()}.${ext === "jpeg" ? "jpg" : ext}`;
  const buf = Buffer.from(await file.arrayBuffer());

  let width: number | null = null;
  let height: number | null = null;
  if (isImage) {
    try {
      const meta = await sharp(buf).metadata();
      width = meta.width ?? null;
      height = meta.height ?? null;
      // EXIF orientation 5-8 = rotated 90°: browsers show it swapped.
      if (meta.orientation && meta.orientation >= 5) [width, height] = [height, width];
    } catch {
      return Response.json({ error: "That picture could not be read. Try a JPG or PNG." }, { status: 415 });
    }
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const abs = path.join(UPLOAD_DIR, name);
  await fs.writeFile(abs, buf, { flag: "wx" });
  return Response.json({ src: `/uploads/${name}`, width, height });
}
