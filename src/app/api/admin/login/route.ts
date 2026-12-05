import { cookies } from "next/headers";
import { COOKIE, MAX_AGE, loginOk, sessionToken } from "../_auth";

/** POST {username, password} → sets the editor cookie. DELETE → logs out. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { username?: unknown; password?: unknown };
  const username = typeof body.username === "string" ? body.username : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!loginOk(username, password)) {
    await new Promise((r) => setTimeout(r, 1200)); // slow down guessing
    return Response.json({ error: "wrong-login", message: "Wrong username or password." }, { status: 401 });
  }
  (await cookies()).set(COOKIE, sessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/admin",
    maxAge: MAX_AGE,
  });
  return Response.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete({ name: COOKIE, path: "/api/admin" });
  return Response.json({ ok: true });
}
