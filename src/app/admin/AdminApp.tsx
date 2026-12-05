"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminCtx, ObjectFields, deepMatch, humanize, type JObj, type Uploaded } from "./fields";

type Entry = { file: string; data: JObj };
type Toast = { msg: string; kind: "ok" | "err" } | null;
type Status = "loading" | "ready" | "off" | "error";

/** Reference screenshots made by `npm run admin:ref`. */
const refSrc = (section: string) => `/admin-ref/${section}.jpg`;

function titleOf(e: Entry): string {
  return typeof e.data._title === "string" ? e.data._title : humanize(e.file.replace(/^ui\//, "").replace(/\.json$/, ""));
}
function sectionOf(e: Entry): string | null {
  return typeof e.data._section === "string" && e.data._section ? e.data._section : null;
}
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

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/content", { cache: "no-store" });
      if (res.status === 403) {
        setStatus("off");
        return;
      }
      if (!res.ok) throw new Error(`Server said ${res.status}`);
      const json = (await res.json()) as { files: Entry[]; errors: { file: string; error: string }[] };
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
    const failed: string[] = [];
    for (const file of dirty) {
      try {
        const res = await fetch("/api/admin/content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ file, data: drafts[file] }),
        });
        const json = (await res.json().catch(() => ({}))) as { data?: JObj; error?: string; message?: string };
        if (!res.ok || !json.data) throw new Error(json.message ?? json.error ?? `Server said ${res.status}`);
        const data = json.data;
        setSaved((s) => ({ ...s, [file]: data }));
        setDrafts((d) => ({ ...d, [file]: structuredClone(data) }));
      } catch (e) {
        failed.push(`${file}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
    setSaving(false);
    if (failed.length) {
      setToast({ msg: `Not saved — ${failed.join(" · ")}`, kind: "err" });
    } else {
      setToast({ msg: "Saved. Press Preview (or refresh the site tab) to see it.", kind: "ok" });
      setSavedHint(true);
    }
  }, [dirty, drafts, saving]);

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

  const upload = useCallback(async (file: File, slotKey: string): Promise<Uploaded | null> => {
    const body = new FormData();
    body.append("file", file);
    body.append("slotKey", slotKey);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as Partial<Uploaded> & { error?: string; message?: string };
      if (!res.ok || !json.src) throw new Error(json.message ?? json.error ?? `Server said ${res.status}`);
      setToast({ msg: "Uploaded. Now press Save all to use it on the site.", kind: "ok" });
      return { src: json.src, width: json.width ?? null, height: json.height ?? null };
    } catch (e) {
      setToast({ msg: `Upload failed: ${e instanceof Error ? e.message : String(e)}`, kind: "err" });
      return null;
    }
  }, []);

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
            Editing works only while the site runs in edit mode (<code>npm run dev</code>). Start it, then open{" "}
            <code>http://localhost:3000/admin</code>.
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
        {savedHint && !dirty.length ? (
          <p className="adm-note adm-ok">Saved. Press Preview (or refresh the site tab) to see it.</p>
        ) : null}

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

