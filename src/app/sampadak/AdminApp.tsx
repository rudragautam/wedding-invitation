"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminCtx, ObjectFields, deepMatch, humanize, type JObj, type Uploaded } from "./fields";

type Entry = { file: string; data: JObj };
type Toast = { msg: string; kind: "ok" | "err" } | null;
type Status = "loading" | "ready" | "off" | "error" | "login";
/** local = `npm run dev` on this computer; github = the live site (each save is published by Vercel). */
type Mode = "local" | "github";

/** Reference screenshots made by `npm run admin:ref`. */
const refSrc = (section: string) => `/admin-ref/${section}.jpg`;

function titleOf(e: Entry): string {
  return typeof e.data._title === "string" ? e.data._title : humanize(e.file.replace(/^ui\//, "").replace(/\.json$/, ""));
}
function sectionOf(e: Entry): string | null {
  return typeof e.data._section === "string" && e.data._section ? e.data._section : null;
}
const SAVED_LOCAL = "Saved. Press Preview (or refresh the site tab) to see it.";
const SAVED_LIVE = "Saved. The live site updates in about 2 minutes — then press Preview (or refresh the site tab).";

const rootPath = (file: string) => file.replace(/\.json$/, "").replace(/\//g, "-");

/** Previews open the first saved guest link that shows every event, so no screen is missing. */
function previewBaseOf(invites: JObj | undefined): string {
  const links = invites?.links;
  if (Array.isArray(links)) {
    for (const l of links) {
      if (l && typeof l === "object" && !Array.isArray(l) && l.mehndi === true && l.haldi === true && typeof l.slug === "string" && l.slug) {
        return `/${encodeURIComponent(l.slug.trim().toLowerCase())}`;
      }
    }
  }
  return "/";
}

export function AdminApp() {
  const [status, setStatus] = useState<Status>("loading");
  const [loadError, setLoadError] = useState("");
  const [saved, setSaved] = useState<Record<string, JObj>>({});
  const [drafts, setDrafts] = useState<Record<string, JObj>>({});
  const [order, setOrder] = useState<string[]>([]);
  const [current, setCurrent] = useState<string>("");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<Toast>(null);
  const [savedHint, setSavedHint] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
  const [noRef, setNoRef] = useState<Record<string, true>>({});
  const [mode, setMode] = useState<Mode>("local");
  const [offMsg, setOffMsg] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/content", { cache: "no-store" });
      if (res.status === 401) {
        setStatus("login");
        return;
      }
      if (res.status === 403) {
        const j = (await res.json().catch(() => ({}))) as { message?: string };
        setOffMsg(j.message ?? "");
        setStatus("off");
        return;
      }
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(j.message ?? `Server said ${res.status}`);
      }
      const json = (await res.json()) as { files: Entry[]; errors: { file: string; error: string }[]; mode?: Mode };
      setMode(json.mode === "github" ? "github" : "local");
      const map: Record<string, JObj> = {};
      for (const f of json.files) map[f.file] = f.data;
      setSaved(map);
      setDrafts(structuredClone(map));
      setOrder(json.files.map((f) => f.file));
      setCurrent((c) => (c && map[c] ? c : (json.files[0]?.file ?? "")));
      setStatus("ready");
      if (json.errors.length) {
        setToast({ msg: `Could not read: ${json.errors.map((e) => e.file).join(", ")}`, kind: "err" });
      }
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e));
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [load]);

  const dirty = useMemo(
    () => order.filter((f) => JSON.stringify(saved[f]) !== JSON.stringify(drafts[f])),
    [order, saved, drafts],
  );

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!dirty.length) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty.length]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.kind === "err" ? 7000 : 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const saveAll = useCallback(async () => {
    if (!dirty.length || saving) return;
    setSaving(true);
    try {
      // One request for every changed file: on the live site that is one update, published once.
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files: dirty.map((file) => ({ file, data: drafts[file] })) }),
      });
      if (res.status === 401) {
        setStatus("login");
        throw new Error("please log in again (your changes are still here)");
      }
      const json = (await res.json().catch(() => ({}))) as { files?: { file: string; data: JObj }[]; error?: string; message?: string };
      if (!res.ok || !json.files) throw new Error(json.message ?? json.error ?? `Server said ${res.status}`);
      const files = json.files;
      setSaved((s) => ({ ...s, ...Object.fromEntries(files.map((f) => [f.file, f.data])) }));
      setDrafts((d) => ({ ...d, ...Object.fromEntries(files.map((f) => [f.file, structuredClone(f.data)])) }));
      setToast({ msg: mode === "github" ? SAVED_LIVE : SAVED_LOCAL, kind: "ok" });
      setSavedHint(true);
    } catch (e) {
      setToast({ msg: `Not saved — ${e instanceof Error ? e.message : String(e)}`, kind: "err" });
    } finally {
      setSaving(false);
    }
  }, [dirty, drafts, saving, mode]);

  // Ctrl/Cmd + S saves everything.
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void saveAll();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [saveAll]);

  const upload = useCallback(async (picked: File, slotKey: string): Promise<Uploaded | null> => {
    const file = mode === "github" ? await shrinkForUpload(picked) : picked;
    if (mode === "github" && file.size > ONLINE_MAX) {
      setToast({ msg: "This file is too big to upload online (max 4 MB). Upload big videos from the computer (npm run dev).", kind: "err" });
      return null;
    }
    const body = new FormData();
    body.append("file", file);
    body.append("slotKey", slotKey);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as Partial<Uploaded> & { error?: string; message?: string };
      if (!res.ok || !json.src) throw new Error(json.message ?? json.error ?? `Server said ${res.status}`);
      setToast({ msg: "Uploaded. Now press Save all to use it on the site.", kind: "ok" });
      if (mode === "github") return { src: json.src, width: json.width ?? null, height: json.height ?? null, preview: URL.createObjectURL(file) };
      return { src: json.src, width: json.width ?? null, height: json.height ?? null };
    } catch (e) {
      setToast({ msg: `Upload failed: ${e instanceof Error ? e.message : String(e)}`, kind: "err" });
      return null;
    }
  }, [mode]);

  const ctx = useMemo(() => ({ upload }), [upload]);
  const previewBase = previewBaseOf(saved["invites.json"]);
  const q = query.trim().toLowerCase();
  const entries: Entry[] = order.map((file) => ({ file, data: drafts[file] }));
  const shown = q ? entries.filter((e) => deepMatch(e.data, q) || titleOf(e).toLowerCase().includes(q)) : entries.filter((e) => e.file === current);

  const setData = (file: string, data: JObj) => {
    setDrafts((d) => ({ ...d, [file]: data }));
    setSavedHint(false);
  };

  return (
    <AdminCtx.Provider value={ctx}>
      <div className="adm">
        <header className="adm-top">
          <div className="adm-top-row">
            <button
              type="button"
              className="adm-btn adm-menu"
              aria-expanded={sideOpen}
              onClick={() => setSideOpen((o) => !o)}
            >
              ☰ Sections
            </button>
            <h1>Wedding Site Editor</h1>
            <div className="adm-actions">
              {dirty.length ? (
                <span className="adm-dirty" title={dirty.join(", ")}>
                  ● {dirty.length} unsaved
                </span>
              ) : status === "ready" ? (
                <span className="adm-clean">All saved</span>
              ) : null}
              <button
                type="button"
                className="adm-btn adm-save"
                disabled={!dirty.length || saving}
                onClick={() => void saveAll()}
              >
                {saving ? "Saving…" : "Save all"}
              </button>
              <a className="adm-btn adm-preview" href={previewBase} target="_blank" rel="noopener">
                Preview ↗
              </a>
            </div>
          </div>
          <input
            className="adm-search"
            type="search"
            placeholder="Search… e.g. venue, phone, mehndi, address"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </header>

        {status === "off" ? (
          <p className="adm-note adm-warn">
            {offMsg || "Editing is switched off here."}{" "}
            <button type="button" className="adm-mini" onClick={() => void fetch("/api/admin/login", { method: "DELETE" }).then(() => setStatus("login"))}>
              Log out
            </button>
          </p>
        ) : null}
        {status === "login" ? <Login onDone={() => void load()} /> : null}
        {status === "ready" ? (
          <p className="adm-note">
            {mode === "github" ? "Live editing: each Save publishes the site again (about 2 minutes). " : "Editing on this computer. "}
            <button type="button" className="adm-mini" onClick={() => void fetch("/api/admin/login", { method: "DELETE" }).then(() => setStatus("login"))}>
              Log out
            </button>
          </p>
        ) : null}
        {status === "error" ? (
          <p className="adm-note adm-warn">
            Could not load the content ({loadError}).{" "}
            <button type="button" className="adm-mini" onClick={() => void load()}>
              Try again
            </button>
          </p>
        ) : null}
        {savedHint && !dirty.length ? <p className="adm-note adm-ok">{mode === "github" ? SAVED_LIVE : SAVED_LOCAL}</p> : null}

        <div className="adm-body">
          <aside className={`adm-side${sideOpen ? " is-open" : ""}`}>
            {entries.map((e) => {
              const section = sectionOf(e);
              const active = !q && e.file === current;
              return (
                <div key={e.file} className={`adm-card${active ? " is-active" : ""}`}>
                  <button
                    type="button"
                    className="adm-card-main"
                    onClick={() => {
                      setCurrent(e.file);
                      setQuery("");
                      setSideOpen(false);
                      window.scrollTo({ top: 0 });
                    }}
                  >
                    {section && !noRef[section] ? (
                      // eslint-disable-next-line @next/next/no-img-element -- small local reference screenshot
                      <img
                        className="adm-card-ref"
                        src={refSrc(section)}
                        alt=""
                        loading="lazy"
                        onError={() => setNoRef((n) => ({ ...n, [section]: true }))}
                      />
                    ) : (
                      <span className="adm-card-ref adm-card-noref">{titleOf(e).slice(0, 1)}</span>
                    )}
                    <span className="adm-card-title">
                      {titleOf(e)}
                      {dirty.includes(e.file) ? <span className="adm-dot" title="Unsaved changes" /> : null}
                    </span>
                  </button>
                  {section ? (
                    <a className="adm-card-link" href={`${previewBase}#${section}`} target="_blank" rel="noopener">
                      Preview this section ↗
                    </a>
                  ) : null}
                </div>
              );
            })}
            {status === "ready" && !entries.length ? <p className="adm-empty">No content files found in content/.</p> : null}
          </aside>

          <main className="adm-main">
            {status === "loading" ? <p className="adm-empty">Loading…</p> : null}
            {status === "ready" && q && !shown.length ? <p className="adm-empty">Nothing found for “{query}”.</p> : null}
            {shown.map((e) => {
              const section = sectionOf(e);
              const isDirty = dirty.includes(e.file);
              return (
                <section key={e.file} className="adm-section">
                  <div className="adm-section-head">
                    <div>
                      <h2>{titleOf(e)}</h2>
                      <p className="adm-sub">
                        {section ? (
                          <a href={`${previewBase}#${section}`} target="_blank" rel="noopener">
                            Preview this section ↗
                          </a>
                        ) : (
                          <span>Used in many places on the site</span>
                        )}
                        <span className="adm-file">content/{e.file}</span>
                        {isDirty ? (
                          <button
                            type="button"
                            className="adm-mini"
                            onClick={() => {
                              if (window.confirm("Undo all unsaved changes in this section?")) {
                                setData(e.file, structuredClone(saved[e.file]));
                              }
                            }}
                          >
                            Undo changes
                          </button>
                        ) : null}
                      </p>
                    </div>
                    {section && !noRef[section] && !q ? (
                      <a className="adm-section-ref" href={refSrc(section)} target="_blank" rel="noopener">
                        {/* eslint-disable-next-line @next/next/no-img-element -- small local reference screenshot */}
                        <img src={refSrc(section)} alt={`How the ${titleOf(e)} part looks on the site`} />
                        <span>This part of the site</span>
                      </a>
                    ) : null}
                  </div>
                  <ObjectFields
                    obj={e.data}
                    path={rootPath(e.file)}
                    q={q && titleOf(e).toLowerCase().includes(q) ? "" : q}
                    onChange={(next) => setData(e.file, next)}
                  />
                </section>
              );
            })}
          </main>
        </div>

        {toast ? (
          <div className={`adm-toast adm-toast-${toast.kind}`} role="status" onClick={() => setToast(null)}>
            {toast.msg}
          </div>
        ) : null}
      </div>
    </AdminCtx.Provider>
  );
}


/** Vercel refuses requests over ~4.5 MB. */
const ONLINE_MAX = 4.3 * 1024 * 1024;

/** Big photos are scaled down in the browser (longest side 2560 px, JPEG) before an online upload. */
async function shrinkForUpload(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size <= 3.5 * 1024 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 2560 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * k);
    canvas.height = Math.round(bmp.height * k);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    for (const quality of [0.9, 0.8, 0.7]) {
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
      if (blob && blob.size <= ONLINE_MAX) return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
    }
  } catch {}
  return file;
}

function Login({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      className="adm-login"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        }).catch(() => null);
        setBusy(false);
        if (res?.ok) onDone();
        else setError(res?.status === 401 ? "Wrong username or password." : "Could not reach the site. Try again.");
      }}
    >
      <h2 className="adm-login-title">Log in</h2>
      <label htmlFor="adm-user">Username</label>
      <input
        id="adm-user"
        className="adm-search"
        type="text"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        autoFocus
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <label htmlFor="adm-pw">Password</label>
      <input
        id="adm-pw"
        className="adm-search"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit" className="adm-btn adm-save" disabled={!username || !password || busy}>
        {busy ? "Checking…" : "Log in"}
      </button>
      {error ? <p className="adm-login-err">{error}</p> : null}
    </form>
  );
}
