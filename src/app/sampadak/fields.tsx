"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
export type JObj = { [k: string]: Json };

/** `preview`: a local copy to show until the live site has been published with the new file. */
export type Uploaded = { src: string; width: number | null; height: number | null; preview?: string };

export const AdminCtx = createContext<{
  upload: (file: File, slotKey: string) => Promise<Uploaded | null>;
}>({ upload: async () => null });

/* ---------- helpers ---------- */

export function isObj(v: unknown): v is JObj {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** "mehndiBride" / "phone_2" → "Mehndi bride" / "Phone 2" */
export function humanize(key: string): string {
  const s = key
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Za-z])(\d)/g, "$1 $2")
    .trim()
    .toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

type Meta = { help: Record<string, string>; types: Record<string, string>; hidden: Set<string> };

function metaOf(obj: JObj): Meta {
  const help = isObj(obj._help) ? (obj._help as Record<string, string>) : {};
  const types = isObj(obj._type) ? (obj._type as Record<string, string>) : {};
  const hidden = new Set(Array.isArray(obj._hidden) ? obj._hidden.filter((x): x is string => typeof x === "string") : []);
  return { help, types, hidden };
}

const IMG_RE = /\.(jpe?g|png|webp|avif)(\?.*)?$/i;
const VID_RE = /\.(mp4|webm)(\?.*)?$/i;

export function mediaKind(v: Json, typeHint?: string): "image" | "video" | null {
  if (!isObj(v)) return null;
  if (typeHint === "image" || typeHint === "video") return typeHint;
  if (typeof v.src !== "string") return null;
  if (IMG_RE.test(v.src)) return "image";
  if (VID_RE.test(v.src)) return "video";
  return null;
}

/** Keys the editor shows for an object, in file order. */
function visibleKeys(obj: JObj, omit: string[] = []): string[] {
  const { hidden } = metaOf(obj);
  return Object.keys(obj).filter((k) => !k.startsWith("_") && !hidden.has(k) && !omit.includes(k));
}

/** Does this value (or anything inside it) contain the search text? */
export function deepMatch(v: Json, q: string): boolean {
  if (!q) return true;
  if (v === null) return false;
  if (Array.isArray(v)) return v.some((x) => deepMatch(x, q));
  if (isObj(v)) {
    const { help } = metaOf(v);
    return visibleKeys(v).some(
      (k) => humanize(k).toLowerCase().includes(q) || (help[k] ?? "").toLowerCase().includes(q) || deepMatch(v[k], q),
    );
  }
  return String(v).toLowerCase().includes(q);
}

/** Empty copy of an array item, used for "Add". Keeps metadata and picture paths. */
function blankFrom(v: Json): Json {
  if (typeof v === "string") return "";
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  if (Array.isArray(v)) return [];
  if (isObj(v)) {
    const out: JObj = {};
    for (const [k, x] of Object.entries(v)) {
      out[k] = k.startsWith("_") || k === "src" || k === "width" || k === "height" ? x : blankFrom(x);
    }
    return out;
  }
  return null;
}

function itemTitle(v: Json, fallback: string): string {
  if (isObj(v)) {
    for (const k of ["title", "name", "label", "role", "heading"]) {
      if (typeof v[k] === "string" && v[k]) return `${fallback} · ${String(v[k]).slice(0, 40)}`;
    }
  }
  return fallback;
}

/* ---------- object editor ---------- */

export function ObjectFields({
  obj,
  onChange,
  path,
  q,
  omit,
}: {
  obj: JObj;
  onChange: (next: JObj) => void;
  path: string;
  q: string;
  omit?: string[];
}) {
  const meta = metaOf(obj);
  const keys = visibleKeys(obj, omit).filter((k) => {
    if (!q) return true;
    return (
      humanize(k).toLowerCase().includes(q) ||
      k.toLowerCase().includes(q) ||
      (meta.help[k] ?? "").toLowerCase().includes(q) ||
      deepMatch(obj[k], q)
    );
  });
  if (!keys.length) return null;
  return (
    <div className="adm-fields">
      {keys.map((k) => {
        const labelHit = !!q && (humanize(k).toLowerCase().includes(q) || (meta.help[k] ?? "").toLowerCase().includes(q));
        return (
          <Field
            key={k}
            label={humanize(k)}
            help={meta.help[k]}
            type={meta.types[k]}
            value={obj[k]}
            path={`${path}.${k}`}
            q={labelHit ? "" : q}
            onChange={(nv) => onChange({ ...obj, [k]: nv })}
          />
        );
      })}
    </div>
  );
}

/* ---------- one field ---------- */

function Label({ label, help, children }: { label: string; help?: string; children?: ReactNode }) {
  return (
    <div className="adm-label">
      <span className="adm-label-text">{label}</span>
      {children}
      {help ? <small className="adm-help">{help}</small> : null}
    </div>
  );
}

function Field({
  label,
  help,
  type,
  value,
  path,
  q,
  onChange,
}: {
  label: string;
  help?: string;
  type?: string;
  value: Json;
  path: string;
  q: string;
  onChange: (v: Json) => void;
}) {
  const media = mediaKind(value, type);
  if (media && isObj(value)) {
    return <MediaCard kind={media} label={label} help={help} value={value} path={path} q={q} onChange={onChange} />;
  }
  if (type === "latlng") {
    return (
      <div className="adm-field">
        <Label label={label} help={help} />
        <LatLng value={value} onChange={onChange} />
      </div>
    );
  }
  if (Array.isArray(value)) {
    return <ArrayField label={label} help={help} type={type} value={value} path={path} q={q} onChange={onChange} />;
  }
  if (isObj(value)) {
    return (
      <details className="adm-group" open>
        <summary>
          <span className="adm-group-title">{label}</span>
          {help ? <small className="adm-help">{help}</small> : null}
        </summary>
        <ObjectFields obj={value} path={path} q={q} onChange={onChange} />
      </details>
    );
  }
  return (
    <div className="adm-field">
      <Label label={label} help={help} />
      <Primitive value={value} type={type} path={path} onChange={onChange} />
    </div>
  );
}

function Primitive({
  value,
  type,
  path,
  onChange,
}: {
  value: Json;
  type?: string;
  path: string;
  onChange: (v: Json) => void;
}) {
  if (typeof value === "boolean") {
    return (
      <label className="adm-check">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        <span>{value ? "Yes" : "No"}</span>
      </label>
    );
  }
  if (typeof value === "number") {
    return (
      <input
        className="adm-input adm-num"
        type="number"
        id={path}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
      />
    );
  }
  // strings (and empty / null values, which become text once typed into)
  return <TextValue value={typeof value === "string" ? value : ""} type={type} path={path} onChange={onChange} />;
}

function telHref(v: string): string {
  const digits = v.replace(/[^\d+]/g, "");
  if (!digits) return "";
  return digits.startsWith("+") ? `tel:${digits}` : `tel:+${digits}`;
}

const OFFSET_RE = /(Z|[+-]\d{2}:\d{2})$/;

function TextValue({
  value,
  type,
  path,
  onChange,
}: {
  value: string;
  type?: string;
  path: string;
  onChange: (v: string) => void;
}) {
  if (type === "phone") {
    const href = telHref(value);
    return (
      <div className="adm-row">
        <input className="adm-input" type="tel" id={path} value={value} inputMode="tel" onChange={(e) => onChange(e.target.value)} />
        {href ? (
          <a className="adm-mini" href={href}>
            Test call
          </a>
        ) : null}
        <small className="adm-hint">With country code, e.g. 919876543210 (91 = India)</small>
      </div>
    );
  }
  if (type === "url") {
    return (
      <div className="adm-row">
        <input className="adm-input" type="url" id={path} value={value} onChange={(e) => onChange(e.target.value)} />
        {/^https?:\/\//.test(value) || value.startsWith("/") ? (
          <a className="adm-mini" href={value} target="_blank" rel="noopener noreferrer">
            Open ↗
          </a>
        ) : null}
      </div>
    );
  }
  if (type === "datetime") {
    const offset = value.match(OFFSET_RE)?.[1] ?? "+05:30";
    const local = value.replace(OFFSET_RE, "").slice(0, 16);
    return (
      <div className="adm-row">
        <input
          className="adm-input adm-dt"
          type="datetime-local"
          id={path}
          value={local}
          onChange={(e) => onChange(e.target.value ? `${e.target.value}:00${offset}` : "")}
        />
        <small className="adm-hint">India time ({offset})</small>
      </div>
    );
  }
  if (type === "textarea" || value.length > 70 || value.includes("\n")) {
    return (
      <textarea
        className="adm-input adm-area"
        id={path}
        value={value}
        rows={Math.min(8, Math.max(2, Math.ceil(value.length / 60)))}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  return <input className="adm-input" type="text" id={path} value={value} onChange={(e) => onChange(e.target.value)} />;
}

function LatLng({ value, onChange }: { value: Json; onChange: (v: Json) => void }) {
  const cur = isObj(value) ? value : null;
  const lat = cur && typeof cur.lat === "number" ? cur.lat : "";
  const lng = cur && typeof cur.lng === "number" ? cur.lng : "";
  const set = (which: "lat" | "lng", raw: string) => {
    const next = { lat: which === "lat" ? raw : String(lat), lng: which === "lng" ? raw : String(lng) };
    if (next.lat === "" && next.lng === "") return onChange(null);
    onChange({ lat: next.lat === "" ? 0 : Number(next.lat), lng: next.lng === "" ? 0 : Number(next.lng) });
  };
  return (
    <div className="adm-row">
      <label className="adm-inline">
        Lat
        <input className="adm-input adm-num" type="number" step="any" value={lat} onChange={(e) => set("lat", e.target.value)} />
      </label>
      <label className="adm-inline">
        Lng
        <input className="adm-input adm-num" type="number" step="any" value={lng} onChange={(e) => set("lng", e.target.value)} />
      </label>
      {cur ? (
        <>
          <a
            className="adm-mini"
            href={`https://www.google.com/maps?q=${lat},${lng}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Map ↗
          </a>
          <button type="button" className="adm-mini" onClick={() => onChange(null)}>
            Clear
          </button>
        </>
      ) : (
        <small className="adm-hint">Not set</small>
      )}
    </div>
  );
}

/* ---------- arrays ---------- */

function ArrayField({
  label,
  help,
  type,
  value,
  path,
  q,
  onChange,
}: {
  label: string;
  help?: string;
  type?: string;
  value: Json[];
  path: string;
  q: string;
  onChange: (v: Json[]) => void;
}) {
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = value.slice();
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const remove = (i: number) => {
    if (!window.confirm("Remove this item?")) return;
    onChange(value.filter((_, x) => x !== i));
  };
  const add = () => onChange([...value, value.length ? blankFrom(value[value.length - 1]) : ""]);
  const simple = value.every((v) => v === null || typeof v !== "object");

  return (
    <details className="adm-group" open>
      <summary>
        <span className="adm-group-title">
          {label} <span className="adm-count">({value.length})</span>
        </span>
        {help ? <small className="adm-help">{help}</small> : null}
      </summary>
      <ol className={simple ? "adm-list adm-list-simple" : "adm-list"}>
        {value.map((item, i) => {
          if (q && !deepMatch(item, q)) return null;
          const tools = (
            <span className="adm-tools">
              <button type="button" title="Move up" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                ↑
              </button>
              <button
                type="button"
                title="Move down"
                aria-label="Move down"
                disabled={i === value.length - 1}
                onClick={() => move(i, 1)}
              >
                ↓
              </button>
              <button type="button" title="Remove" aria-label="Remove" className="adm-danger" onClick={() => remove(i)}>
                ✕
              </button>
            </span>
          );
          const setItem = (nv: Json) => onChange(value.map((x, xi) => (xi === i ? nv : x)));
          const media = mediaKind(item, type);
          return (
            <li key={i} className="adm-item">
              {media && isObj(item) ? (
                <>
                  <div className="adm-item-head">
                    <span>{itemTitle(item, `${label} ${i + 1}`)}</span>
                    {tools}
                  </div>
                  <MediaCard kind={media} label="" value={item} path={`${path}.${i}`} q={q} onChange={setItem} />
                </>
              ) : isObj(item) ? (
                <>
                  <div className="adm-item-head">
                    <span>{itemTitle(item, `${label} ${i + 1}`)}</span>
                    {tools}
                  </div>
                  <ObjectFields obj={item} path={`${path}.${i}`} q={q} onChange={setItem} />
                </>
              ) : (
                <div className="adm-item-inline">
                  <span className="adm-idx">{i + 1}.</span>
                  <div className="adm-grow">
                    <Primitive value={item} type={type} path={`${path}.${i}`} onChange={setItem} />
                  </div>
                  {tools}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <button type="button" className="adm-add" onClick={add}>
        + Add {value.length && isObj(value[0]) ? "item" : "line"}
      </button>
    </details>
  );
}

/* ---------- pictures & videos ---------- */

function MediaCard({
  kind,
  label,
  help,
  value,
  path,
  q,
  onChange,
}: {
  kind: "image" | "video";
  label: string;
  help?: string;
  value: JObj;
  path: string;
  q: string;
  onChange: (v: JObj) => void;
}) {
  const { upload } = useContext(AdminCtx);
  const [busy, setBusy] = useState(false);
  const [natural, setNatural] = useState<{ src: string; w: number; h: number } | null>(null);
  const [missing, setMissing] = useState<string | null>(null);
  const [local, setLocal] = useState<{ src: string; url: string } | null>(null);
  const src = typeof value.src === "string" ? value.src : "";
  const shown = local?.src === src ? local.url : src;
  const w = typeof value.width === "number" ? value.width : natural?.src === src ? natural.w : null;
  const h = typeof value.height === "number" ? value.height : natural?.src === src ? natural.h : null;
  const isMissing = missing === src;

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    const res = await upload(file, path.split(".").slice(1).join("-") || path);
    setBusy(false);
    if (!res) return;
    if (res.preview) setLocal({ src: res.src, url: res.preview });
    const next: JObj = { ...value, src: res.src };
    if ("width" in value && res.width != null) next.width = res.width;
    if ("height" in value && res.height != null) next.height = res.height;
    if ("navBar" in value) next.navBar = null;
    onChange(next);
  };

  const accept = kind === "image" ? "image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif" : "video/mp4,video/webm,.mp4,.webm";

  return (
    <div className="adm-media">
      <div className="adm-media-thumb">
        {!src ? (
          <div className="adm-missing">No file</div>
        ) : isMissing ? (
          <div className="adm-missing">File not found yet — upload one</div>
        ) : kind === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element -- show the exact file, unprocessed
          <img
            src={shown}
            alt=""
            onLoad={(e) => setNatural({ src, w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
            onError={() => setMissing(src)}
          />
        ) : (
          <video src={shown} muted playsInline controls preload="metadata" onError={() => setMissing(src)} />
        )}
        <a className="adm-media-open" href={shown} target="_blank" rel="noopener noreferrer">
          View full ↗
        </a>
      </div>
      <div className="adm-media-body">
        {label ? <Label label={label} help={help} /> : null}
        <div className="adm-media-meta">
          <code title={src}>{src.split("/").pop() || "—"}</code>
          {w && h ? (
            <span>
              {w} × {h} px {w > h ? "· wide" : w < h ? "· tall" : "· square"}
            </span>
          ) : null}
        </div>
        <label className={`adm-upload${busy ? " is-busy" : ""}`}>
          <input
            type="file"
            accept={accept}
            disabled={busy}
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {busy ? "Uploading…" : kind === "image" ? "Change picture" : "Change video"}
        </label>
        <ObjectFields obj={value} path={path} q={q} omit={["src", "width", "height", "navBar"]} onChange={onChange} />
      </div>
    </div>
  );
}
