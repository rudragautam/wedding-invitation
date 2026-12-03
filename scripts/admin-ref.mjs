/**
 * Reference screenshots for the admin panel (/admin).
 * Takes a phone-size picture of each section of the running site and saves
 * public/admin-ref/<section-id>.jpg (360px wide), so the editor can show
 * "this is the part you're editing".
 *
 *   npm run admin:ref                  (site must be running on :3000)
 *   ADMIN_REF_URL=http://127.0.0.1:3100 npm run admin:ref
 */
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "admin-ref");
const base = process.env.ADMIN_REF_URL ?? "http://127.0.0.1:3000";
const only = process.env.ADMIN_REF_ONLY?.split(",");
/** How far through a tall pinned scene to shoot (0 = start, 1 = end). */
const depth = { default: 0.85, mehndi: 0.7, haldi: 0.7, wedding: 0.55 };
if (process.env.ADMIN_REF_AT) depth.default = Number(process.env.ADMIN_REF_AT);
const allIds = ["top", "blessings", "family", "mehndi", "haldi", "wedding", "bride", "schedule", "reach", "thanks", "share-memories"];
const ids = only ? allIds.filter((id) => only.includes(id)) : allIds;

/** Use the project's playwright if installed, else one from the npx cache. */
async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {}
  const cache = path.join(process.env.LOCALAPPDATA ?? process.env.HOME ?? "", "npm-cache", "_npx");
  if (existsSync(cache)) {
    for (const d of readdirSync(cache)) {
      const pkg = path.join(cache, d, "node_modules", "playwright", "package.json");
      if (existsSync(pkg)) {
        const req = createRequire(pkg);
        return import(pathToFileURL(req.resolve("playwright")).href);
      }
    }
  }
  throw new Error("Playwright not found. Run: npm i -D playwright");
}

const pw = await loadPlaywright();
const chromium = pw.chromium ?? pw.default.chromium;
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: process.env.ADMIN_REF_CHANNEL ?? "msedge" });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await page.goto(base, { waitUntil: "networkidle", timeout: 60_000 });
await page.waitForTimeout(2500);

for (const id of ids) {
  const at = process.env.ADMIN_REF_AT ? depth.default : (depth[id] ?? depth.default);
  const target = await page.evaluate(([id, at]) => {
    const el = document.getElementById(id);
    if (!el) return null;
    const box = el.closest(".pin-spacer") ?? el;
    const r = box.getBoundingClientRect();
    const top = r.top + window.scrollY;
    const vh = window.innerHeight;
    // Tall pinned scenes: go ~85% through so the scene is fully revealed.
    return r.height > vh * 1.5 ? top + (r.height - vh) * at : top;
  }, [id, at]);
  if (target == null) {
    console.warn(`skip #${id} (not on the page)`);
    continue;
  }
  // Scroll in a few steps so scroll-driven animations catch up.
  const from = await page.evaluate(() => window.scrollY);
  for (let i = 1; i <= 6; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), from + ((target - from) * i) / 6);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(1500);
  const png = await page.screenshot({ type: "png" });
  const file = path.join(outDir, `${id}.jpg`);
  await sharp(png).resize({ width: 360 }).jpeg({ quality: 70, mozjpeg: true }).toFile(file);
  console.log(`saved public/admin-ref/${id}.jpg`);
}

await browser.close();
