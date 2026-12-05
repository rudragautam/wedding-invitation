import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { storeMode } from "./_store";

/**
 * The live editor is locked with ADMIN_PASSWORD (set on Vercel). After a
 * correct password the browser keeps a signed cookie for 30 days; changing
 * the password logs every browser out. Local `npm run dev` needs no password.
 */
export const COOKIE = "ed_session";
export const MAX_AGE = 60 * 60 * 24 * 30;

const sign = (exp: number) => createHmac("sha256", process.env.ADMIN_PASSWORD ?? "").update(`editor:${exp}`).digest("hex");

export const sessionToken = () => {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  return `${exp}.${sign(exp)}`;
};

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export const passwordOk = (given: string) => !!process.env.ADMIN_PASSWORD && same(given, process.env.ADMIN_PASSWORD);

/** null = allowed; otherwise the response to send back. */
export async function guard(): Promise<Response | null> {
  const mode = storeMode();
  if (mode === "local") return null;
  if (mode === "off" || !process.env.ADMIN_PASSWORD) {
    return Response.json(
      { error: "edit-mode-off", message: "Online editing is not set up yet (ADMIN_PASSWORD and GITHUB_TOKEN on Vercel)." },
      { status: 403 },
    );
  }
  const raw = (await cookies()).get(COOKIE)?.value ?? "";
  const [exp, sig] = raw.split(".");
  const n = Number(exp);
  if (Number.isFinite(n) && n > Date.now() / 1000 && sig && same(sig, sign(n))) return null;
  return Response.json({ error: "login", message: "Please enter the password." }, { status: 401 });
}
