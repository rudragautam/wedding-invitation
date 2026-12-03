import { promises as fs } from "node:fs";
import path from "node:path";
import { connection } from "next/server";
import { CONTENT_DIR, editModeOff, isObj, keepMeta, resolveContentFile, type Json } from "../_shared";

async function listJson(dir: string, prefix: string): Promise<string[]> {
  try {
    const names = await fs.readdir(dir);
    return names.filter((n) => n.toLowerCase().endsWith(".json")).map((n) => prefix + n);
  } catch {
    return [];
  }
}

export async function GET() {
  await connection();
  const off = editModeOff();
  if (off) return off;

  const files = [...(await listJson(CONTENT_DIR, "")), ...(await listJson(path.join(CONTENT_DIR, "ui"), "ui/"))];
  const out: { file: string; data: Json }[] = [];
  const errors: { file: string; error: string }[] = [];
  for (const file of files) {
    const abs = resolveContentFile(file);
    if (!abs) continue;
    try {
      const data = JSON.parse(await fs.readFile(abs, "utf8")) as Json;
      if (isObj(data)) out.push({ file, data });
    } catch (e) {
      errors.push({ file, error: e instanceof Error ? e.message : String(e) });
    }
  }
  const order = (d: Json) => (isObj(d) && typeof d._order === "number" ? d._order : 1000);
  out.sort((a, b) => order(a.data) - order(b.data) || a.file.localeCompare(b.file));
  return Response.json({ files: out, errors }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  const off = editModeOff();
  if (off) return off;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }
  if (!isObj(body)) return Response.json({ error: "Body must be {file, data}." }, { status: 400 });
  const abs = resolveContentFile(body.file);
  if (!abs) return Response.json({ error: "That file is not allowed." }, { status: 400 });
  if (!isObj(body.data)) return Response.json({ error: "data must be an object." }, { status: 400 });

  let current: Json;
  try {
    current = JSON.parse(await fs.readFile(abs, "utf8")) as Json;
  } catch {
    return Response.json({ error: "That file does not exist (or is not valid JSON)." }, { status: 404 });
  }

  const data = keepMeta(body.data, current);
  const text = JSON.stringify(data, null, 2) + "\n";
  const tmp = `${abs}.${process.pid}.tmp`;
  await fs.writeFile(tmp, text, "utf8");
  await fs.rename(tmp, abs);
  return Response.json({ ok: true, file: body.file, data });
}
