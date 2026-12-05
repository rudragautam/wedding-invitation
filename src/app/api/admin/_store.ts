import { promises as fs } from "node:fs";
import path from "node:path";
import { CONTENT_DIR } from "./_shared";

/**
 * Where the editor reads and writes.
 * - local  (`npm run dev`): straight to content/ and public/uploads/ on this computer.
 * - github (the live site): every save is one commit to the repository; Vercel
 *   then rebuilds the site from it (about 1–2 minutes). Needs GITHUB_TOKEN.
 * - off: the live site without GITHUB_TOKEN.
 */
export type StoreMode = "local" | "github" | "off";

export function storeMode(): StoreMode {
  if (process.env.NODE_ENV === "development") return "local";
  return process.env.GITHUB_TOKEN ? "github" : "off";
}

/** Repository paths are relative to the repo root, which is this site folder. */
const REPO = process.env.GITHUB_REPO || "rudragautam/wedding-invitation";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const API = `https://api.github.com/repos/${REPO}`;

async function gh<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url.startsWith("http") ? url : `${API}${url}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "wedding-site-editor",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => "");
    throw new GitHubError(res.status, `GitHub said ${res.status}: ${msg.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

class GitHubError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const headSha = async () => (await gh<{ object: { sha: string } }>(`/git/ref/heads/${BRANCH}`)).object.sha;

/** Every editable file as [name relative to content/, text], e.g. ["ui/hero.json", "{…}"]. */
export async function readAllContent(): Promise<[string, string][]> {
  if (storeMode() === "local") {
    const out: [string, string][] = [];
    for (const [dir, prefix] of [[CONTENT_DIR, ""], [path.join(CONTENT_DIR, "ui"), "ui/"]] as const) {
      const names = await fs.readdir(/*turbopackIgnore: true*/ dir).catch(() => [] as string[]);
      for (const n of names) {
        if (n.toLowerCase().endsWith(".json")) out.push([prefix + n, await fs.readFile(/*turbopackIgnore: true*/ path.join(dir, n), "utf8")]);
      }
    }
    return out;
  }
  // Read the newest commit (not the deployed copy), so a save that is still
  // being published is not shown as lost.
  const sha = await headSha();
  const tree = await gh<{ tree: { path: string; type: string; sha: string }[] }>(`/git/trees/${sha}?recursive=1`);
  const files = tree.tree.filter((t) => t.type === "blob" && /^content\/(ui\/)?[^/]+\.json$/i.test(t.path));
  return Promise.all(
    files.map(async (f): Promise<[string, string]> => {
      const blob = await gh<{ content: string }>(`/git/blobs/${f.sha}`);
      return [f.path.slice("content/".length), Buffer.from(blob.content, "base64").toString("utf8")];
    }),
  );
}

export async function readContent(file: string): Promise<string | null> {
  const all = await readAllContent();
  return all.find(([n]) => n === file)?.[1] ?? null;
}

/** Write several files at once. Paths are relative to the site folder, e.g. "content/site.json". */
export async function writeFiles(files: { path: string; data: string | Buffer }[], message: string): Promise<void> {
  if (storeMode() === "local") {
    for (const f of files) {
      const abs = path.join(/*turbopackIgnore: true*/ process.cwd(), f.path);
      await fs.mkdir(path.dirname(abs), { recursive: true });
      const tmp = `${abs}.${process.pid}.tmp`;
      await fs.writeFile(tmp, f.data);
      await fs.rename(tmp, abs);
    }
    return;
  }
  const blobs = await Promise.all(
    files.map(async (f) => {
      const buf = typeof f.data === "string" ? Buffer.from(f.data, "utf8") : f.data;
      const { sha } = await gh<{ sha: string }>("/git/blobs", {
        method: "POST",
        body: JSON.stringify({ content: buf.toString("base64"), encoding: "base64" }),
      });
      return { path: f.path, mode: "100644", type: "blob", sha };
    }),
  );
  // One commit for the whole save, so Vercel publishes once. Retry if someone saved in between.
  for (let attempt = 0; ; attempt++) {
    const parent = await headSha();
    const { tree } = await gh<{ tree: { sha: string } }>(`/git/commits/${parent}`);
    const newTree = await gh<{ sha: string }>("/git/trees", { method: "POST", body: JSON.stringify({ base_tree: tree.sha, tree: blobs }) });
    const commit = await gh<{ sha: string }>("/git/commits", {
      method: "POST",
      body: JSON.stringify({ message, tree: newTree.sha, parents: [parent] }),
    });
    try {
      await gh(`/git/refs/heads/${BRANCH}`, { method: "PATCH", body: JSON.stringify({ sha: commit.sha, force: false }) });
      return;
    } catch (e) {
      if (attempt < 2 && e instanceof GitHubError && e.status === 422) continue;
      throw e;
    }
  }
}

/** Path of a new upload inside the site folder, e.g. "public/uploads/couple-123.jpg". */
export const uploadPath = (name: string) => `public/uploads/${name}`;
