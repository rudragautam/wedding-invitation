import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { storeMode } from "./_store";

/**
 * The editor asks for one fixed login (username + password). Only a salted
 * scrypt hash of the password is kept here, because the repository is public.
 * After logging in, the browser keeps a signed cookie for 30 days.
 */
const USERNAME = "ankita";
const SALT = "55b102ca9a19c4eccbcf1f8d8e17415f";
const HASH = "c00f6e00c734778f9d9ec7bdf3af91bf7ff0d4393db16daf565b832cb6cad183";

export const COOKIE = "ed_session";
export const MAX_AGE = 60 * 60 * 24 * 30;

/** Cookie signing key: the secret GitHub token on the live site; a fresh random key per run of `npm run dev`. */
// Kept on globalThis: each API route may load its own copy of this module.
const g = globalThis as { __editorDevKey?: string };
const devKey = (g.__editorDevKey ??= randomBytes(32).toString("hex"));
// Without a token on the live site there is nothing to read or save, so a
// public placeholder key is harmless there; adding the token logs everyone out.
const signingKey = () =>
  process.env.SESSION_SECRET || process.env.GITHUB_TOKEN || (storeMode() === "local" ? devKey : "no-github-token");
const sign = (exp: number) => createHmac("sha256", signingKey()).update(`editor:${exp}`).digest("hex");

export const sessionToken = () => {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  return `${exp}.${sign(exp)}`;
};

const same = (a: Buffer | string, b: Buffer | string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export function loginOk(username: string, password: string): boolean {
  const passOk = same(scryptSync(password, SALT, 32), Buffer.from(HASH, "hex"));
  return username.trim().toLowerCase() === USERNAME && passOk;
}

/** null = allowed; otherwise the response to send back. The login page always comes first. */
export async function guard(): Promise<Response | null> {
  const raw = (await cookies()).get(COOKIE)?.value ?? "";
  const [exp, sig] = raw.split(".");
  const n = Number(exp);
  const loggedIn = Number.isFinite(n) && n > Date.now() / 1000 && !!sig && same(sig, sign(n));
  if (!loggedIn) return Response.json({ error: "login", message: "Please log in." }, { status: 401 });
  if (storeMode() === "off") {
    return Response.json(
      { error: "edit-mode-off", message: "Logged in, but online saving is not set up yet: add GITHUB_TOKEN on Vercel and redeploy." },
      { status: 403 },
    );
  }
  return null;
}
