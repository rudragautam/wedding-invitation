import { connection } from "next/server";
import { guard } from "../_auth";
import { isObj, keepMeta, resolveContentFile, type Json } from "../_shared";
import { readAllContent, storeMode, writeFiles } from "../_store";

const fail = (e: unknown, what: string) =>
  Response.json({ error: "store", message: `${what}: ${e instanceof Error ? e.message : String(e)}` }, { status: 502 });

export async function GET() {
  await connection();
  const denied = await guard();
  if (denied) return denied;

  let raw: [string, string][];
  try {
    raw = await readAllContent();
  } catch (e) {
    return fail(e, "Could not read the content");
  }
  const out: { file: string; data: Json }[] = [];
  const errors: { file: string; error: string }[] = [];
  for (const [file, text] of raw) {
    if (!resolveContentFile(file)) continue;
    try {
      const data = JSON.parse(text) as Json;
      if (isObj(data)) out.push({ file, data });
    } catch (e) {
      errors.push({ file, error: e instanceof Error ? e.message : String(e) });
    }
  }
  const order = (d: Json) => (isObj(d) && typeof d._order === "number" ? d._order : 1000);
  out.sort((a, b) => order(a.data) - order(b.data) || a.file.localeCompare(b.file));
  return Response.json({ files: out, errors, mode: storeMode() }, { headers: { "Cache-Control": "no-store" } });
}

/** Body: {files: [{file, data}]} — every changed file of one "Save all", written together. */
export async function PUT(request: Request) {
  const denied = await guard();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }
  const items = isObj(body) && Array.isArray(body.files) ? body.files : null;
  if (!items?.length) return Response.json({ error: "Body must be {files: [{file, data}]}." }, { status: 400 });

  let current: Map<string, string>;
  try {
    current = new Map(await readAllContent());
  } catch (e) {
    return fail(e, "Could not read the content");
  }

  const writes: { path: string; data: string }[] = [];
  const saved: { file: string; data: Json }[] = [];
  for (const item of items) {
    if (!isObj(item) || typeof item.file !== "string" || !resolveContentFile(item.file)) {
      return Response.json({ error: "That file is not allowed." }, { status: 400 });
    }
    if (!isObj(item.data)) return Response.json({ error: `${item.file}: data must be an object.` }, { status: 400 });
    const text = current.get(item.file);
    if (text === undefined) return Response.json({ error: `${item.file} does not exist.` }, { status: 404 });
    let old: Json;
    try {
      old = JSON.parse(text) as Json;
    } catch {
      return Response.json({ error: `${item.file} is not valid JSON.` }, { status: 500 });
    }
    const data = keepMeta(item.data, old);
    writes.push({ path: `content/${item.file}`, data: JSON.stringify(data, null, 2) + "\n" });
    saved.push({ file: item.file, data });
  }

  try {
    await writeFiles(writes, `Edit ${saved.map((s) => s.file).join(", ")} from the site editor`);
  } catch (e) {
    return fail(e, "Could not save");
  }
  return Response.json({ ok: true, files: saved, mode: storeMode() });
}
