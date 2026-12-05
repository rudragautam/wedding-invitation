import sharp from "sharp";
import { guard } from "../_auth";
import { storeMode, uploadPath, writeFiles } from "../_store";

/** Local edit mode takes big files; the live site (Vercel) refuses requests over ~4.5 MB. */
const maxBytes = () => (storeMode() === "local" ? 25 : 4.4) * 1024 * 1024;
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
  const denied = await guard();
  if (denied) return denied;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Send the file as multipart form data." }, { status: 400 });
  }
  const file = form.get("file");
  const slotKey = form.get("slotKey");
  if (!(file instanceof File)) return Response.json({ error: "No file received." }, { status: 400 });
  if (file.size > maxBytes()) {
    const online = storeMode() !== "local";
    return Response.json(
      { error: "too-big", message: online ? "File is too big for online upload (max 4 MB). Upload big videos from the computer (npm run dev)." : "File is too big (max 25 MB)." },
      { status: 413 },
    );
  }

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

  try {
    await writeFiles([{ path: uploadPath(name), data: buf }], `Upload ${name} from the site editor`);
  } catch (e) {
    return Response.json({ error: "store", message: `Could not upload: ${e instanceof Error ? e.message : String(e)}` }, { status: 502 });
  }
  return Response.json({ src: `/uploads/${name}`, width, height });
}
