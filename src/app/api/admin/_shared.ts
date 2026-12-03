import path from "node:path";

/** The editor is a local tool: every admin API refuses unless `next dev` is running. */
export function editModeOff(): Response | null {
  if (process.env.NODE_ENV === "development") return null;
  return Response.json(
    { error: "edit-mode-off", message: "Editing works only while the site runs in edit mode (npm run dev)." },
    { status: 403 },
  );
}

export const CONTENT_DIR = path.join(process.cwd(), "content");
export const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

/** "site.json" or "ui/hero.json" → absolute path inside content/, or null if not allowed. */
export function resolveContentFile(file: unknown): string | null {
  if (typeof file !== "string") return null;
  const rel = file.replace(/\\/g, "/");
  if (!/^(ui\/)?[A-Za-z0-9][A-Za-z0-9._-]*\.json$/.test(rel) || rel.includes("..")) return null;
  const abs = path.resolve(CONTENT_DIR, rel);
  const inside = path.relative(CONTENT_DIR, abs);
  if (!inside || inside.startsWith("..") || path.isAbsolute(inside)) return null;
  return abs;
}

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

function isObj(v: unknown): v is Record<string, Json> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * Copy `_` metadata keys from the file on disk into the incoming data wherever the
 * incoming object lacks them, so a save can never drop _title/_help/_hidden/_type.
 */
export function keepMeta(incoming: Json, current: Json): Json {
  if (Array.isArray(incoming) && Array.isArray(current)) {
    return incoming.map((v, i) => (i < current.length ? keepMeta(v, current[i]) : v));
  }
  if (!isObj(incoming) || !isObj(current)) return incoming;
  const out: Record<string, Json> = {};
  for (const [k, v] of Object.entries(current)) {
    if (k.startsWith("_") && !(k in incoming)) out[k] = v;
  }
  for (const [k, v] of Object.entries(incoming)) {
    out[k] = k in current ? keepMeta(v, current[k]) : v;
  }
  // Keep the original key order where possible: metadata first as it was on disk.
  const ordered: Record<string, Json> = {};
  for (const k of Object.keys(current)) if (k in out) ordered[k] = out[k];
  for (const k of Object.keys(out)) if (!(k in ordered)) ordered[k] = out[k];
  return ordered;
}

export type { Json };
export { isObj };
