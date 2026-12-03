/* eslint-disable */
// Procedural SVG scenery, ported from cinematic/art.js. Deterministic (seeded rng) so it renders the same everywhere.
/* =====================================================================
 Environment art (procedural SVG). Every scene is split into depth
 layers (sky / far / mid / near / front) so the "camera" can move
 them at different speeds. Ambient motion inside the art uses CSS
 classes (.swing, .flick, .glowp …) that pause when a scene is off.
 When you supply real images (see ASSET-PROMPTS.md) they are drawn
 on top of these layers automatically.
 ===================================================================== */
const f = n => Math.round(n * 10) / 10;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const LEAF = ['#5f8a3a', '#7aa04a', '#4d7a2e', '#9bbd6a', '#6b9440'];
const ROSES = [['#f6bfca', '#d9899b'], ['#ffffff', '#e6d6cf'], ['#f8d3bd', '#dca486'], ['#f2a3b4', '#c86e83']];
const REDROSES = [['#d42a45', '#931329'], ['#f4a3b4', '#c96b80'], ['#ffffff', '#e6d6cf'], ['#b8122f', '#7a0c1e']];
const MARI = [['#ffb31a', '#e07b00'], ['#ffd23f', '#d9a400'], ['#ff8f1f', '#c95f00']];

/* sway helper: CSS-animated group rotating about an SVG point */
const sw = (x, y, cls = 'swing', dur = 5, delay = 0) =>
  `<g class="${cls}" style="transform-origin:${f(x)}px ${f(y)}px;--dur:${f(dur)}s;--del:${f(-delay)}s">`;

const leaf = (x, y, rx, ry, a, c) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" transform="rotate(${f(a)} ${f(x)} ${f(y)})"/>`;
function rose(x, y, r, [c, d]) {
  return `<g transform="translate(${f(x)} ${f(y)})"><circle r="${f(r)}" fill="${d}"/><circle r="${f(r * .8)}" fill="${c}"/>` +
    `<path d="M${f(-r * .35)} ${f(r * .05)}a${f(r * .36)} ${f(r * .36)} 0 1 1 ${f(r * .5)} ${f(r * .28)}" fill="none" stroke="${d}" stroke-width="${f(Math.max(.5, r * .12))}"/>` +
    `<circle cx="${f(-r * .28)}" cy="${f(-r * .32)}" r="${f(r * .22)}" fill="#fff" opacity=".35"/></g>`;
}
const mari = (x, y, r, [c, d] = MARI[0]) => `<g transform="translate(${f(x)} ${f(y)})"><circle r="${f(r)}" fill="${d}"/>` +
  `<circle r="${f(r * .72)}" fill="${c}" stroke="${d}" stroke-width="${f(r * .42)}" stroke-dasharray="${f(r * .34)} ${f(r * .22)}"/><circle r="${f(r * .22)}" fill="${d}"/></g>`;
const bell = (x, y, s = 1) => `<path d="M${f(x - 7 * s)} ${f(y + 14 * s)}Q${f(x - 7 * s)} ${f(y)} ${f(x)} ${f(y)}Q${f(x + 7 * s)} ${f(y)} ${f(x + 7 * s)} ${f(y + 14 * s)}L${f(x + 9 * s)} ${f(y + 16 * s)}H${f(x - 9 * s)}Z" fill="url(#gGold)"/><circle cx="${f(x)}" cy="${f(y + 18 * s)}" r="${f(2.4 * s)}" fill="#8a6a22"/>`;

function diya(x, y, s = 1, glow = true) {
  return `<g class="diya">` + (glow ? `<circle class="glowp" cx="${f(x)}" cy="${f(y - 8 * s)}" r="${f(40 * s)}" fill="url(#gFire)" style="--dur:${f(2 + (x % 7) / 5)}s"/>` : '') +
    `<path d="M${f(x - 16 * s)} ${f(y)}Q${f(x)} ${f(y + 16 * s)} ${f(x + 16 * s)} ${f(y)}Z" fill="#b5562a"/><path d="M${f(x - 16 * s)} ${f(y)}H${f(x + 16 * s)}" stroke="#e3a04a" stroke-width="${f(2.5 * s)}"/>` +
    `<g class="flick" style="transform-origin:${f(x)}px ${f(y - 2 * s)}px;--dur:${f(.18 + (x % 5) / 40)}s"><path d="M${f(x)} ${f(y - 20 * s)}C${f(x + 6 * s)} ${f(y - 11 * s)} ${f(x + 5 * s)} ${f(y - 3 * s)} ${f(x)} ${f(y - 2 * s)}C${f(x - 5 * s)} ${f(y - 3 * s)} ${f(x - 6 * s)} ${f(y - 11 * s)} ${f(x)} ${f(y - 20 * s)}Z" fill="#ff9d2e"/>` +
    `<path d="M${f(x)} ${f(y - 13 * s)}C${f(x + 3 * s)} ${f(y - 8 * s)} ${f(x + 2.5 * s)} ${f(y - 4 * s)} ${f(x)} ${f(y - 3 * s)}C${f(x - 2.5 * s)} ${f(y - 4 * s)} ${f(x - 3 * s)} ${f(y - 8 * s)} ${f(x)} ${f(y - 13 * s)}Z" fill="#fff1b0"/></g></g>`;
}
function lantern(x, y0, len, s = 1, col = '#ffcf6b', d = 0) {
  const y = y0 + len;
  return sw(x, y0, 'swing', 4.5 + (x % 3), d) +
    `<line x1="${f(x)}" y1="${f(y0)}" x2="${f(x)}" y2="${f(y)}" stroke="#8a6a22" stroke-width="${f(1.6 * s)}"/>` +
    `<circle class="glowp" cx="${f(x)}" cy="${f(y + 28 * s)}" r="${f(55 * s)}" fill="url(#gFire)" style="--dur:3s"/>` +
    `<path d="M${f(x - 10 * s)} ${f(y + 4 * s)}H${f(x + 10 * s)}L${f(x + 16 * s)} ${f(y + 12 * s)}H${f(x - 16 * s)}Z" fill="url(#gGold)"/>` +
    `<path d="M${f(x - 16 * s)} ${f(y + 12 * s)}Q${f(x - 22 * s)} ${f(y + 30 * s)} ${f(x - 14 * s)} ${f(y + 46 * s)}H${f(x + 14 * s)}Q${f(x + 22 * s)} ${f(y + 30 * s)} ${f(x + 16 * s)} ${f(y + 12 * s)}Z" fill="${col}" opacity=".95"/>` +
    `<path d="M${f(x - 8 * s)} ${f(y + 14 * s)}V${f(y + 44 * s)}M${f(x)} ${f(y + 12 * s)}V${f(y + 46 * s)}M${f(x + 8 * s)} ${f(y + 14 * s)}V${f(y + 44 * s)}" stroke="#a67a1f" stroke-width="${f(1.2 * s)}"/>` +
    `<path d="M${f(x - 14 * s)} ${f(y + 46 * s)}H${f(x + 14 * s)}L${f(x + 6 * s)} ${f(y + 54 * s)}H${f(x - 6 * s)}Z" fill="url(#gGold)"/><path d="M${f(x)} ${f(y + 54 * s)}v${f(14 * s)}" stroke="#c9302c" stroke-width="${f(3 * s)}"/></g>`;
}
/* vertical hanging string of flowers */
function strand(x, y0, L, kind = 'mari', r = 7, end = 'bell') {
  let s = `<line x1="${f(x)}" y1="${f(y0)}" x2="${f(x)}" y2="${f(y0 + L)}" stroke="#9a835a" stroke-width=".8"/>`;
  let k = 0;
  for (let y = y0 + r; y < y0 + L; y += r * 1.55, k++) {
    if (kind === 'mari') s += mari(x, y, r, MARI[k % 3]);
    else if (kind === 'jasmine') s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .55)}" fill="${k % 4 === 3 ? '#f4a3b4' : '#fffaf0'}" stroke="#e6dccb" stroke-width=".4"/>`;
    else if (kind === 'rose') s += rose(x, y, r * .75, REDROSES[k % 4]);
    else s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .6)}" fill="${['#ffffff', '#f6c3ce', '#fbe0d2'][k % 3]}"/>`;
  }
  if (end === 'bell') s += bell(x, y0 + L, r / 7);
  else if (end === 'rose') s += rose(x, y0 + L + r * .4, r, REDROSES[0]);
  return s;
}
/* curved swag garland */
function swag(x1, x2, y, sag, r = 9, kind = 'mari') {
  let s = '';
  const n = Math.max(6, Math.round(Math.abs(x2 - x1) / (r * 1.5)));
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = x1 + (x2 - x1) * t, yy = y + sag * 4 * t * (1 - t);
    s += kind === 'mari' ? mari(x, yy, r, MARI[i % 3]) : rose(x, yy, r * .8, REDROSES[i % 4]);
  }
  return s;
}
/* cluster of strands that sways together */
function strandCluster(x1, x2, y0, Lmin, Lmax, n, kind, r, seed, end = 'bell') {
  const R = rng(seed); let s = sw((x1 + x2) / 2, y0, 'swing-s', 5 + R() * 2, R() * 4);
  for (let i = 0; i < n; i++) { const x = x1 + (x2 - x1) * (n === 1 ? .5 : i / (n - 1)); s += strand(x, y0, Lmin + R() * (Lmax - Lmin), kind, r, end); }
  return s + '</g>';
}
function canopy(seed, pal = ROSES, dens = 1, y0 = 0) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < 150 * dens; i++) { const x = r() * 1600, d = Math.abs(x - 800) / 800, y = y0 + r() * 30 + d * d * r() * 160;
    s += leaf(x, y, 9 + r() * 6, 3.4 + r() * 2, r() * 180, LEAF[i % 5]); }
  for (let i = 0; i < 70 * dens; i++) { const x = r() * 1600, d = Math.abs(x - 800) / 800, y = y0 + r() * 26 + d * d * r() * 150;
    s += rose(x, y, 6 + r() * 7, pal[i % pal.length]); }
  return s;
}
function bush(cx, cy, R, seed, pal = ROSES, flip = 1) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = 10 + r() * R; s += leaf(cx + Math.cos(a) * d, cy - Math.abs(Math.sin(a)) * d, 16, 6, a * 57.3, LEAF[i % 5]); }
  for (let i = 0; i < 18; i++) { const a = Math.PI + r() * Math.PI, d = r() * R; s += rose(cx - Math.cos(a) * d * flip, cy + Math.sin(a) * d * .9, 12 + r() * 12, pal[i % pal.length]); }
  return s;
}
function onion(x, b, w, c = 'url(#gMarble)', fin = true) {
  return `<path d="M${f(x - w / 2)} ${f(b)}C${f(x - w * .58)} ${f(b - w * .45)} ${f(x - w * .2)} ${f(b - w * .78)} ${f(x)} ${f(b - w * 1.05)}C${f(x + w * .2)} ${f(b - w * .78)} ${f(x + w * .58)} ${f(b - w * .45)} ${f(x + w / 2)} ${f(b)}Z" fill="${c}" stroke="#d6bf98" stroke-width="1"/>` +
    (fin ? `<path d="M${f(x)} ${f(b - w * 1.05)}V${f(b - w * 1.05 - w * .3)}" stroke="#c9a14a" stroke-width="${f(Math.max(1.5, w * .04))}"/><circle cx="${f(x)}" cy="${f(b - w * 1.12)}" r="${f(w * .05)}" fill="#c9a14a"/><circle cx="${f(x)}" cy="${f(b - w * 1.25)}" r="${f(w * .035)}" fill="#c9a14a"/>` : '');
}
function chhatri(x, b, s = 1, col = 'url(#gMarble)') {
  const w = 70 * s, h = 80 * s;
  let o = `<rect x="${f(x - w / 2 - 6 * s)}" y="${f(b - 8 * s)}" width="${f(w + 12 * s)}" height="${f(8 * s)}" fill="#e0c9a2"/>`;
  [-w / 2, -3 * s, w / 2 - 6 * s].forEach(dx => o += `<rect x="${f(x + dx)}" y="${f(b - 8 * s - h)}" width="${f(6 * s)}" height="${f(h)}" fill="${col}" stroke="#d6bf98" stroke-width=".6"/>`);
  o += `<path d="M${f(x - w / 2 + 6 * s)} ${f(b - 8 * s - h)}H${f(x - 3 * s)}V${f(b - 8 * s - h + 26 * s)}Q${f(x - 3 * s)} ${f(b - h)} ${f(x - w / 4)} ${f(b - h + 4 * s)}Q${f(x - w / 2 + 6 * s)} ${f(b - h)} ${f(x - w / 2 + 6 * s)} ${f(b - 8 * s - h + 26 * s)}Z" fill="${col}" opacity=".9"/>`;
  o += `<path d="M${f(x + 3 * s)} ${f(b - 8 * s - h)}H${f(x + w / 2 - 6 * s)}V${f(b - 8 * s - h + 26 * s)}Q${f(x + w / 2 - 6 * s)} ${f(b - h)} ${f(x + w / 4)} ${f(b - h + 4 * s)}Q${f(x + 3 * s)} ${f(b - h)} ${f(x + 3 * s)} ${f(b - 8 * s - h + 26 * s)}Z" fill="${col}" opacity=".9"/>`;
  o += `<path d="M${f(x - w / 2 - 12 * s)} ${f(b - 8 * s - h)}H${f(x + w / 2 + 12 * s)}L${f(x + w / 2)} ${f(b - 20 * s - h)}H${f(x - w / 2)}Z" fill="#f8eedf" stroke="#d6bf98" stroke-width=".8"/>`;
  return o + onion(x, b - 20 * s - h, w * .9, col);
}
const archD = (cx, b, w, h) => { const l = cx - w / 2, r = cx + w / 2, sp = b - h + w * .55, t = b - h;
  return `M${f(l)} ${f(b)}L${f(l)} ${f(sp)}C${f(l)} ${f(sp - w * .32)} ${f(cx - w * .14)} ${f(t + w * .1)} ${f(cx)} ${f(t)}C${f(cx + w * .14)} ${f(t + w * .1)} ${f(r)} ${f(sp - w * .32)} ${f(r)} ${f(sp)}L${f(r)} ${f(b)}Z`; };
/* arched window row */
function windows(x1, x2, y, w, h, n, fill = '#9a6a48', glow = false) {
  let s = '';
  for (let i = 0; i < n; i++) { const x = x1 + (x2 - x1) * (n === 1 ? .5 : i / (n - 1));
    s += `<path d="${archD(x, y, w, h)}" fill="${fill}"/>` + (glow ? `<path class="winglow" d="${archD(x, y, w * .7, h * .8)}" fill="#ffd27a" opacity="0"/>` : ''); }
  return s;
}
function stars(seed, n, ymax) { const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) s += `<circle class="${i % 3 ? '' : 'twinkle'}" cx="${f(r() * 1600)}" cy="${f(r() * ymax)}" r="${f(.6 + r() * 1.6)}" fill="#fff" opacity="${f(.4 + r() * .6)}" style="--dur:${f(1.5 + r() * 2)}s;--del:${f(-r() * 3)}s"/>`;
  return s; }
function petalsFloor(seed, y1, y2, pal, n = 90) { const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) { const x = r() * 1600, y = y1 + r() * (y2 - y1); s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(3 + r() * 3)}" ry="${f(1.6 + r() * 1.4)}" fill="${pal[i % pal.length]}" opacity=".85" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>`; }
  return s; }
function rangoli(cx, cy, R, cols, cls = 'draw') {
  let s = `<g class="${cls}" transform="translate(${cx} ${cy}) scale(1 .32)">`;
  [R, R * .78, R * .52, R * .3].forEach((rr, i) => s += `<circle r="${f(rr)}" fill="none" stroke="${cols[i % cols.length]}" stroke-width="${i ? 5 : 8}" pathLength="1"/>`);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, x = Math.cos(a), y = Math.sin(a);
    s += `<path d="M${f(x * R * .52)} ${f(y * R * .52)}Q${f(x * R * .66 - y * R * .12)} ${f(y * R * .66 + x * R * .12)} ${f(x * R * .78)} ${f(y * R * .78)}Q${f(x * R * .66 + y * R * .12)} ${f(y * R * .66 - x * R * .12)} ${f(x * R * .52)} ${f(y * R * .52)}" fill="none" stroke="${cols[(i % 2) + 1] || cols[0]}" stroke-width="4" pathLength="1"/>`; }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2; s += `<path d="M${f(Math.cos(a) * R * .3)} ${f(Math.sin(a) * R * .3)}L${f(Math.cos(a + .39) * R * .52)} ${f(Math.sin(a + .39) * R * .52)}" stroke="${cols[0]}" stroke-width="3" pathLength="1"/>`; }
  return s + `</g>`;
}
/* henna-style paisley + vine motif (stroke-drawn) */
function paisley(x, y, s, rot, col = '#8a4a1c') {
  return `<g class="draw" transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})">` +
    `<path d="M0 40C-30 40 -40 0 -14 -26C4 -44 34 -44 30 -66C46 -40 40 -6 20 18C12 30 8 40 0 40Z" fill="none" stroke="${col}" stroke-width="2.6" pathLength="1"/>` +
    `<path d="M0 28C-18 28 -24 2 -8 -14C4 -26 22 -28 22 -42C30 -24 24 0 12 12C8 20 4 28 0 28Z" fill="none" stroke="${col}" stroke-width="1.6" pathLength="1"/>` +
    `<path d="M-2 14C-8 6 -6 -4 2 -6C10 -6 10 6 -2 14Z" fill="none" stroke="${col}" stroke-width="1.6" pathLength="1"/>` +
    Array.from({ length: 7 }, (_, i) => { const a = -1.2 + i * .45; return `<circle cx="${f(Math.cos(a) * 52 - 4)}" cy="${f(Math.sin(a) * 52 - 4)}" r="2.4" fill="${col}" class="dotp"/>`; }).join('') + `</g>`;
}
function mandala(R, col = '#d9b45a', cls = 'draw') {
  let s = `<g class="${cls}">`;
  [1, .86, .62, .4, .2].forEach((k, i) => s += `<circle r="${f(R * k)}" fill="none" stroke="${col}" stroke-width="${i % 2 ? 1.2 : 2.4}" pathLength="1"/>`);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, c = Math.cos(a), sn = Math.sin(a);
    s += `<path d="M${f(c * R * .62)} ${f(sn * R * .62)}Q${f(c * R * .8 - sn * R * .1)} ${f(sn * R * .8 + c * R * .1)} ${f(c * R * .86)} ${f(sn * R * .86)}Q${f(c * R * .8 + sn * R * .1)} ${f(sn * R * .8 - c * R * .1)} ${f(c * R * .62)} ${f(sn * R * .62)}" fill="none" stroke="${col}" stroke-width="1.6" pathLength="1"/>`; }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .26, c = Math.cos(a), sn = Math.sin(a);
    s += `<path d="M${f(c * R * .2)} ${f(sn * R * .2)}Q${f(c * R * .3 - sn * R * .12)} ${f(sn * R * .3 + c * R * .12)} ${f(c * R * .4)} ${f(sn * R * .4)}Q${f(c * R * .3 + sn * R * .12)} ${f(sn * R * .3 - c * R * .12)} ${f(c * R * .2)} ${f(sn * R * .2)}" fill="none" stroke="${col}" stroke-width="1.6" pathLength="1"/>`; }
  for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; s += `<circle cx="${f(Math.cos(a) * R * .93)}" cy="${f(Math.sin(a) * R * .93)}" r="${f(R * .012)}" fill="${col}"/>`; }
  return s + `</g>`;
}
function lightRays(cx, cy, n, len, spread, seed, op = .22) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - .5) * spread + Math.PI, w = .02 + r() * .035;
    const x1 = cx + Math.cos(a - w) * len, y1 = cy + Math.sin(a - w) * len, x2 = cx + Math.cos(a + w) * len, y2 = cy + Math.sin(a + w) * len;
    s += `<path d="M${cx} ${cy}L${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}Z" fill="url(#gRay)" opacity="${f(op * (.5 + r()))}"/>`; }
  return s;
}

/* ---------------- shared defs ---------------- */
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8e6a8"/><stop offset=".45" stop-color="#b8892e"/><stop offset=".7" stop-color="#f3d98c"/><stop offset="1" stop-color="#8a6a22"/></linearGradient>
  <linearGradient id="gMarble" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9d8bd"/><stop offset=".35" stop-color="#fffaf1"/><stop offset=".7" stop-color="#f6ead8"/><stop offset="1" stop-color="#dcc6a3"/></linearGradient>
  <linearGradient id="gSand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e6c8"/><stop offset="1" stop-color="#e3c393"/></linearGradient>
  <linearGradient id="gSandSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9cfa2"/><stop offset=".5" stop-color="#f8e8cc"/><stop offset="1" stop-color="#d9b685"/></linearGradient>
  <linearGradient id="skyDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6fa3"/><stop offset=".32" stop-color="#c78fa6"/><stop offset=".55" stop-color="#f5b383"/><stop offset=".72" stop-color="#ffd9a0"/></linearGradient>
  <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050816"/><stop offset=".6" stop-color="#16163a"/><stop offset="1" stop-color="#2c1d3e"/></linearGradient>
  <linearGradient id="skyPeach" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0c9b4"/><stop offset=".4" stop-color="#f9e2cc"/><stop offset=".75" stop-color="#fff3e1"/></linearGradient>
  <linearGradient id="skyIndigo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1030"/><stop offset=".55" stop-color="#2a1f4d"/><stop offset="1" stop-color="#5a2f52"/></linearGradient>
  <linearGradient id="skyBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fa6dc"/><stop offset=".45" stop-color="#b6d6ee"/><stop offset=".75" stop-color="#fff2cf"/></linearGradient>
  <linearGradient id="skyEmerald" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061f19"/><stop offset=".6" stop-color="#0f3b2e"/><stop offset="1" stop-color="#1d5640"/></linearGradient>
  <linearGradient id="gRiver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c58f"/><stop offset=".4" stop-color="#d99c86"/><stop offset="1" stop-color="#6d6292"/></linearGradient>
  <linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e8d4"/><stop offset="1" stop-color="#e6c9a4"/></linearGradient>
  <linearGradient id="gRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".9"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></linearGradient>
  <radialGradient id="gGlow"><stop offset="0" stop-color="#fffdf5"/><stop offset=".25" stop-color="#fff4dc" stop-opacity=".9"/><stop offset=".6" stop-color="#ffe6bf" stop-opacity=".35"/><stop offset="1" stop-color="#ffe0b0" stop-opacity="0"/></radialGradient>
  <radialGradient id="gFire"><stop offset="0" stop-color="#fff3c0" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb347" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a00" stop-opacity="0"/></radialGradient>
  <radialGradient id="gHalo"><stop offset="0" stop-color="#fff8e1"/><stop offset=".35" stop-color="#ffe08a" stop-opacity=".9"/><stop offset=".7" stop-color="#f0a83c" stop-opacity=".35"/><stop offset="1" stop-color="#e08a1c" stop-opacity="0"/></radialGradient>
  <radialGradient id="gVelvet" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#7a1424"/><stop offset=".6" stop-color="#4a0a16"/><stop offset="1" stop-color="#22040a"/></radialGradient>
  <radialGradient id="gSplash"><stop offset="0" stop-color="#ffd53d"/><stop offset=".7" stop-color="#f7b500"/><stop offset="1" stop-color="#e89b00"/></radialGradient>
  <pattern id="pBalus" width="18" height="32" patternUnits="userSpaceOnUse"><rect width="18" height="32" fill="#f8ecda"/><path d="M6 0h6v6q4 4 0 10v6q4 4 0 10H6q-4 -6 0 -10V16q-4 -6 0 -10z" fill="#e6d0ad"/></pattern>
  <pattern id="pJaali" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M20 0L40 20L20 40L0 20Z" fill="none" stroke="#d9b45a" stroke-width="1.4"/><circle cx="20" cy="20" r="5" fill="none" stroke="#d9b45a" stroke-width="1.2"/></pattern>
</defs></svg>`;

/* =====================================================================
   ENVIRONMENTS — return { sky, far, mid, near, front, extra }
   viewBox 1600×1000; the portrait-safe band is x 570..1030
   ===================================================================== */
const ENV = {};

/* 1. Varanasi palace on the ghats at dawn (opening) */
ENV.palace = () => {
  const r = rng(3);
  let sky = `<rect width="1600" height="1000" fill="url(#skyDawn)"/>` +
    `<g class="sunG"><circle cx="800" cy="330" r="420" fill="url(#gGlow)" opacity=".9"/><g class="rays spin" style="transform-origin:800px 330px;--dur:90s">${lightRays(800, 330, 22, 900, 6.28, 9, .16)}</g>` +
    `<circle cx="800" cy="330" r="62" fill="#fff6dc"/></g>` +
    `<g class="night"><rect width="1600" height="1000" fill="url(#skyNight)"/>${stars(4, 160, 600)}</g>`;
  [[120, 220, 160, 50], [380, 160, 220, 70], [1120, 190, 260, 80], [1400, 250, 180, 60]].forEach(([x, y, w, d], i) =>
    sky += `<g class="drift" style="--dur:${d}s;--del:${-i * 9}s"><ellipse cx="${x}" cy="${y}" rx="${w}" ry="22" fill="#fff" opacity=".35"/></g>`);
  // far: ghat skyline on both sides
  let far = '';
  const skyline = (x1, x2, seed) => { const R = rng(seed); let s = '', x = x1;
    while (x < x2) { const w = 50 + R() * 90, h = 70 + R() * 170, y = 700 - h, c = ['#e7c59c', '#dcb48a', '#efd3ae'][Math.floor(R() * 3)];
      s += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}"/>` + windows(x + 12, x + w - 12, y + 40, 10, 20, Math.max(1, Math.floor(w / 28)), '#b98b62');
      if (R() < .35) s += `<path d="M${f(x + w * .2)} ${f(y)}C${f(x + w * .25)} ${f(y - 60)} ${f(x + w * .45)} ${f(y - 90)} ${f(x + w / 2)} ${f(y - 110)}C${f(x + w * .55)} ${f(y - 90)} ${f(x + w * .75)} ${f(y - 60)} ${f(x + w * .8)} ${f(y)}Z" fill="${c}"/>` + sw(x + w / 2, y - 110, 'swing', 3) + `<path d="M${f(x + w / 2)} ${f(y - 110)}v-24l20 7l-20 7" fill="#e8562c" stroke="#8a5a3c"/></g>`;
      else if (R() < .5) s += onion(x + w / 2, y, w * .5, c, false);
      x += w + R() * 6; }
    return s; };
  far += `<g opacity=".8">${skyline(-20, 520, 11)}${skyline(1080, 1620, 12)}</g><rect y="600" width="1600" height="120" fill="#f4d6b0" opacity=".35"/>`;
  // mid: palace on the ghat steps
  let mid = '';
  for (let i = 0; i < 7; i++) { const y = 720 + i * 13, w = 900 + i * 90; mid += `<rect x="${800 - w / 2}" y="${y}" width="${w}" height="13" fill="${i % 2 ? '#dcbf91' : '#ead3ab'}"/>`; }
  mid += `<rect x="380" y="530" width="840" height="190" fill="url(#gSand)"/>` + windows(410, 540, 600, 26, 50, 4, '#9a6a48', true) + windows(1060, 1190, 600, 26, 50, 4, '#9a6a48', true);
  mid += `<rect x="380" y="522" width="840" height="10" fill="#f8ecd6"/>`;
  [[540, 330], [1060, 330]].forEach(([x, y]) => mid += `<rect x="${x - 34}" y="${y}" width="68" height="${720 - y}" fill="url(#gSandSide)"/>` + windows(x, x, 450, 22, 46, 1) + windows(x, x, 560, 22, 46, 1, '#9a6a48', true) + chhatri(x, y, .9));
  mid += `<rect x="600" y="440" width="400" height="280" fill="url(#gSand)"/>` + windows(630, 690, 520, 24, 48, 2, '#9a6a48', true) + windows(910, 970, 520, 24, 48, 2, '#9a6a48', true);
  mid += `<rect x="680" y="370" width="240" height="350" fill="url(#gSandSide)"/><rect x="672" y="362" width="256" height="12" fill="#f8ecd6"/>`;
  mid += onion(800, 362, 210) + chhatri(690, 362, .55) + chhatri(910, 362, .55);
  mid += [720, 880].map(x => `<path d="M${x - 26} 470h52l-6 10h-40z" fill="#f3e3c6"/><path d="${archD(x, 470, 36, 60)}" fill="#9a6a48"/><path class="winglow" d="${archD(x, 470, 26, 48)}" fill="#ffd27a" opacity="0"/>` + onion(x, 410, 40)).join('');
  // the entrance gate
  mid += `<path d="${archD(800, 720, 176, 290)}" fill="url(#gGold)"/><path d="${archD(800, 720, 150, 266)}" fill="#3a1a10"/>` +
    `<path class="gateGlow" d="${archD(800, 720, 150, 266)}" fill="#ffe6a8" opacity=".25"/>` +
    `<g class="glowp" style="--dur:3.4s"><ellipse cx="800" cy="640" rx="70" ry="110" fill="url(#gGlow)" opacity=".8"/></g>` + swag(712, 888, 470, 22, 8);
  // near: river, reflections, boats, floating diyas
  let near = `<rect y="808" width="1600" height="192" fill="url(#gRiver)"/>`;
  near += `<rect x="640" y="810" width="320" height="140" fill="#ffe0aa" opacity=".22"/><rect x="760" y="810" width="80" height="190" fill="#fff1cf" opacity=".22"/>`;
  for (let i = 0; i < 46; i++) { const x = r() * 1600, y = 820 + r() * 170, w = 20 + r() * 60;
    near += `<rect class="shimmer" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="2" rx="1" fill="#fff7e0" opacity=".5" style="--dur:${f(2 + r() * 3)}s;--del:${f(-r() * 4)}s"/>`; }
  const boat = (x, y, s, d) => `<g class="bob" style="--dur:${d}s">` +
    `<path d="M${x - 70 * s} ${y}Q${x} ${y + 26 * s} ${x + 70 * s} ${y}L${x + 84 * s} ${y - 12 * s}Q${x} ${y - 2 * s} ${x - 84 * s} ${y - 12 * s}Z" fill="#7a3b22"/><path d="M${x - 40 * s} ${y - 6 * s}h80" stroke="#c9873f" stroke-width="${3 * s}"/>` +
    `<path d="M${x - 20 * s} ${y - 8 * s}V${y - 40 * s}H${x + 24 * s}V${y - 8 * s}" fill="#f3d36a" stroke="#c9302c" stroke-width="${2 * s}"/>` + diya(x + 50 * s, y - 10 * s, .6 * s) + `</g>`;
  near += boat(560, 880, 1, 4.5) + boat(1090, 940, 1.2, 5.2);
  for (let i = 0; i < 9; i++) near += `<g class="bob" style="--dur:${f(3 + r() * 2)}s;--del:${f(-r() * 3)}s">${diya(620 + r() * 360, 860 + r() * 120, .5 + r() * .3)}</g>`;
  // front framing
  let front = `<g class="swing-s" style="transform-origin:0 0;--dur:7s">${bush(0, -40, 160, 21, ROSES, -1)}</g><g class="swing-s" style="transform-origin:1600px 0;--dur:8s">${bush(1600, -40, 160, 22, ROSES, 1)}</g>`;
  front += strandCluster(470, 540, 0, 200, 330, 4, 'mari', 8, 31) + strandCluster(1060, 1130, 0, 200, 330, 4, 'mari', 8, 32);
  front += bush(80, 1040, 200, 23) + bush(1520, 1040, 200, 24);
  return { sky, far, mid, near, front };
};

/* 2. Palace courtyard (day = family intro, night = finale) */
ENV.courtyard = (night = false) => {
  const r = rng(night ? 51 : 50);
  let sky = night ? `<rect width="1600" height="1000" fill="url(#skyIndigo)"/>${stars(7, 140, 700)}<circle cx="1020" cy="300" r="90" fill="url(#gGlow)" opacity=".5"/><circle cx="1020" cy="300" r="34" fill="#fff4d6"/>`
    : `<rect width="1600" height="1000" fill="url(#skyPeach)"/><circle cx="800" cy="560" r="380" fill="url(#gGlow)" class="glowp" style="--dur:7s"/>`;
  let far = '';
  [[620, 640, 80], [800, 600, 120], [980, 640, 80], [360, 660, 60], [1240, 660, 60]].forEach(([x, b, w]) => far += `<rect x="${x - w * .7}" y="${b}" width="${w * 1.4}" height="${760 - b}" fill="${night ? '#3a2a4a' : '#ecd2b6'}"/>` + onion(x, b, w, night ? '#3a2a4a' : '#ecd2b6', true));
  // back wall with three arches cut out
  const wall = night ? '#5b3b52' : '#f1d6c2', wall2 = night ? '#4a2d44' : '#e8c6ae', trim = night ? '#a8804a' : '#d9b45a';
  let mid = `<path fill-rule="evenodd" fill="${wall}" d="M0 0H1600V760H0Z ${archD(800, 760, 300, 470)} ${archD(430, 760, 210, 360)} ${archD(1170, 760, 210, 360)}"/>`;
  mid += `<rect x="0" y="150" width="1600" height="14" fill="${trim}" opacity=".7"/><rect x="0" y="176" width="1600" height="4" fill="${trim}" opacity=".5"/>`;
  [[800, 300, 470], [430, 210, 360], [1170, 210, 360]].forEach(([x, w, h]) => mid += `<path d="${archD(x, 760, w + 22, h + 16)}" fill="none" stroke="${trim}" stroke-width="9"/><path d="${archD(x, 760, w + 40, h + 30)}" fill="none" stroke="${wall2}" stroke-width="6"/>`);
  [[180, 360], [1420, 360], [615, 330], [985, 330]].forEach(([x, y]) => mid += `<path d="M${x - 50} ${y}h100l-10 20h-80z" fill="${wall2}"/><path d="${archD(x, y, 70, 110)}" fill="${night ? '#2a1830' : '#a06a4e'}"/>` + (night ? `<path class="glowp" d="${archD(x, y, 52, 90)}" fill="#ffc861" opacity=".7" style="--dur:4s"/>` : '') + onion(x, y - 110, 80, night ? '#6a4860' : 'url(#gMarble)', true));
  mid += swag(650, 950, 300, 70, 11) + swag(325, 535, 420, 46, 9) + swag(1065, 1275, 420, 46, 9);
  mid += lantern(520, 180, 90, 1, night ? '#ffcf6b' : '#ffe1a0', 1) + lantern(1080, 180, 90, 1, night ? '#ffcf6b' : '#ffe1a0', 2);
  // floor
  let near = `<rect y="760" width="1600" height="240" fill="${night ? '#6a4a5e' : 'url(#gFloor)'}"/>` + (night ? `<rect y="760" width="1600" height="240" fill="url(#gFloor)" opacity=".25"/>` : '');
  near += `<rect y="756" width="1600" height="8" fill="${trim}" opacity=".6"/>`;
  near += rangoli(800, 905, 230, night ? ['#ffcf6b', '#e8562c', '#f4a3b4'] : ['#d9b45a', '#e8562c', '#d94f7a']);
  near += petalsFloor(night ? 61 : 60, 780, 1000, night ? ['#ffcf6b', '#f4a3b4', '#fff'] : ['#f3b2c0', '#f9d0c0', '#ffffff', '#f6c39f']);
  [[560, 770], [1040, 770]].forEach(([x, y]) => near += `<path d="M${x - 22} ${y}Q${x - 32} ${y - 28} ${x - 18} ${y - 48}H${x + 18}Q${x + 32} ${y - 28} ${x + 22} ${y}Z" fill="url(#gGold)"/>` + bush(x, y - 50, 40, x, night ? REDROSES : ROSES));
  if (night) { for (let i = 0; i < 26; i++) { const t = i / 25, x = 120 + t * 1360, y = 990 - Math.sin(t * Math.PI) * 190; near += diya(x, y, .9 - Math.sin(t * Math.PI) * .35); }
    for (let i = 0; i < 9; i++) near += diya(560 + i * 60, 790, .55); }
  let front = strandCluster(0, 150, 0, 260, 520, 6, night ? 'jasmine' : 'mari', 9, 71) + strandCluster(1450, 1600, 0, 260, 520, 6, night ? 'jasmine' : 'mari', 9, 72) +
    strandCluster(180, 300, 0, 120, 240, 4, 'jasmine', 8, 73, 'rose') + strandCluster(1300, 1420, 0, 120, 240, 4, 'jasmine', 8, 74, 'rose');
  front += canopy(night ? 81 : 80, night ? REDROSES : ROSES, .7);
  if (night) front += `<g>${Array.from({ length: 5 }, (_, k) => { const y = 60 + k * 18; let s = ''; for (let i = 0; i < 40; i++) { const x = i * 41 + (k % 2) * 20, yy = y + Math.sin(i * .6) * 14;
    s += `<circle class="twinkle" cx="${x}" cy="${f(yy)}" r="2.6" fill="#ffe9a8" style="--dur:${f(1.2 + (i % 5) * .3)}s;--del:${f(-(i % 7) * .4)}s"/>`; } return s; }).join('')}</g>`;
  return { sky, far, mid, near, front };
};

/* 3. Palace terrace at golden hour (parents) */
ENV.terrace = () => {
  const r = rng(90);
  let sky = `<rect width="1600" height="1000" fill="url(#skyPeach)"/><circle class="glowp" cx="800" cy="640" r="520" fill="url(#gGlow)" style="--dur:8s"/>`;
  [[180, 90, 200, 60], [420, 140, 260, 75], [1080, 110, 300, 90], [1380, 170, 200, 70]].forEach(([y, x, w, d], i) =>
    sky += `<g class="drift" style="--dur:${d}s;--del:${-i * 13}s"><ellipse cx="${x}" cy="${y}" rx="${w}" ry="20" fill="#fff" opacity=".5"/></g>`);
  for (let i = 0; i < 4; i++) sky += `<g class="fly" style="--dur:${24 + i * 5}s;--del:${-i * 6}s"><path class="flap" d="M0 ${200 + i * 26}q6 -6 12 0q6 -6 12 0" stroke="#8a6253" stroke-width="2" fill="none"/></g>`;
  let far = `<g opacity=".9">${onion(800, 600, 120, '#f3e1c8')}<rect x="640" y="600" width="320" height="60" fill="#f3e1c8"/><rect x="700" y="560" width="200" height="50" fill="#f3e1c8"/>` +
    onion(690, 600, 50, '#f3e1c8') + onion(910, 600, 50, '#f3e1c8') + `<rect x="610" y="560" width="10" height="100" fill="#f3e1c8"/><rect x="980" y="560" width="10" height="100" fill="#f3e1c8"/>` + windows(670, 930, 650, 14, 28, 7, '#ffe9c4') + `</g>`;
  for (let i = 0; i < 30; i++) far += `<ellipse cx="${f(i * 56 + r() * 20)}" cy="${f(660 + r() * 10)}" rx="${f(36 + r() * 20)}" ry="${f(24 + r() * 14)}" fill="${['#9bb27a', '#8aa46c', '#a9bd88'][i % 3]}" opacity=".7"/>`;
  let mid = `<rect x="0" y="660" width="1600" height="12" fill="#fbf3e6" stroke="#e2cca8"/><rect x="0" y="672" width="1600" height="34" fill="url(#pBalus)"/><rect x="0" y="706" width="1600" height="12" fill="#f1e2c8"/>`;
  [360, 640, 960, 1240].forEach(x => mid += `<rect x="${x - 12}" y="648" width="24" height="72" fill="url(#gMarble)" stroke="#d6bf98"/>`);
  mid += chhatri(170, 760, 2.2) + chhatri(1430, 760, 2.2);
  let near = `<rect y="718" width="1600" height="282" fill="url(#gFloor)"/>`;
  [80, 150, 230, 320, 420].forEach(rr => near += `<ellipse cx="800" cy="900" rx="${rr * 1.3}" ry="${f(rr * .34)}" fill="none" stroke="#c39a5c" stroke-opacity=".3" stroke-width="2"/>`);
  near += petalsFloor(91, 730, 1000, ['#f3b2c0', '#f9d0c0', '#ffffff', '#f6c39f']);
  [[600, 770], [1000, 770]].forEach(([x, y]) => near += `<path d="M${x - 22} ${y}Q${x - 32} ${y - 28} ${x - 18} ${y - 48}H${x + 18}Q${x + 32} ${y - 28} ${x + 22} ${y}Z" fill="url(#gGold)"/>` + bush(x, y - 50, 44, x + 3));
  near += diya(540, 820, 1.1) + diya(1060, 820, 1.1);
  let front = strandCluster(20, 200, 0, 300, 560, 6, 'pastel', 8, 95) + strandCluster(1400, 1580, 0, 300, 560, 6, 'pastel', 8, 96) +
    strandCluster(560, 640, 0, 60, 140, 3, 'pastel', 7, 97) + strandCluster(960, 1040, 0, 60, 140, 3, 'pastel', 7, 98) + canopy(99) + bush(0, 1020, 230, 100) + bush(1600, 1020, 230, 101, ROSES, -1);
  return { sky, far, mid, near, front };
};

/* 4. Temple sanctum (divine blessings) */
ENV.temple = () => {
  const r = rng(120);
  let sky = `<rect width="1600" height="1000" fill="#2a0f0a"/><rect width="1600" height="1000" fill="url(#gVelvet)" opacity=".35"/>`;
  let far = `<rect x="300" y="0" width="1000" height="800" fill="#5a2a16"/>`;
  for (let y = 40; y < 800; y += 46) far += `<rect x="300" y="${y}" width="1000" height="2" fill="#3e1a0c" opacity=".5"/>`;
  far += `<path d="${archD(800, 790, 460, 640)}" fill="#3a1408"/><path class="nicheGlow" d="${archD(800, 790, 420, 600)}" fill="url(#gHalo)" opacity=".35"/>` +
    `<path d="${archD(800, 790, 470, 650)}" fill="none" stroke="url(#gGold)" stroke-width="10"/><path d="${archD(800, 790, 500, 680)}" fill="none" stroke="#8a5a2a" stroke-width="5"/>`;
  for (let i = 0; i < 18; i++) { const t = i / 17, a = Math.PI * (1 + t); far += `<circle cx="${f(800 + Math.cos(a) * 270)}" cy="${f(410 + Math.sin(a) * 260)}" r="6" fill="#c9a14a" opacity=".6"/>`; }
  let mid = '';
  [[440, 70], [1160, 70], [180, 90], [1420, 90]].forEach(([x, w]) => {
    mid += `<rect x="${x - w / 2}" y="60" width="${w}" height="760" fill="#6e3a1c"/><rect x="${x - w / 2 + 8}" y="60" width="${w - 16}" height="760" fill="#7e4824"/>`;
    for (let y = 120; y < 800; y += 90) mid += `<rect x="${x - w / 2 - 6}" y="${y}" width="${w + 12}" height="14" fill="#8a5a2a"/><circle cx="${x}" cy="${y + 45}" r="${w * .22}" fill="none" stroke="#c9a14a" stroke-width="2" opacity=".6"/>`;
  });
  mid += `<rect x="0" y="0" width="1600" height="60" fill="#4a1f0e"/><rect x="0" y="56" width="1600" height="8" fill="url(#gGold)"/>`;
  mid += `<g class="bells">`;
  [[560, 150], [680, 230], [800, 180], [920, 230], [1040, 150], [300, 200], [1300, 200]].forEach(([x, L], i) =>
    mid += `<g class="bell" style="transform-origin:${x}px 64px;--dur:${f(3 + i * .3)}s;--del:${f(-i * .7)}s"><line x1="${x}" y1="64" x2="${x}" y2="${64 + L}" stroke="#a67a1f" stroke-width="2.4"/>${bell(x, 64 + L, 2.4)}</g>`);
  mid += `</g>`;
  let near = `<rect y="790" width="1600" height="210" fill="#4a1f0e"/>`;
  for (let i = 0; i < 4; i++) near += `<rect x="${260 - i * 60}" y="${790 + i * 30}" width="${1080 + i * 120}" height="30" fill="${i % 2 ? '#6e3a1c' : '#7e4824'}"/>`;
  for (let i = 0; i < 13; i++) near += diya(500 + i * 50, 818, .9);
  for (let i = 0; i < 9; i++) near += diya(440 + i * 90, 880, 1.1);
  near += `<rect y="930" width="1600" height="70" fill="#3b4a6a"/><rect y="930" width="1600" height="70" fill="#f6b27a" opacity=".2"/>`;
  for (let i = 0; i < 10; i++) { const x = 60 + i * 160 + r() * 40, y = 960 + r() * 20;
    near += `<g class="bob" style="--dur:${f(3 + r() * 2)}s;--del:${f(-r() * 2)}s"><ellipse cx="${f(x)}" cy="${f(y + 6)}" rx="34" ry="8" fill="#4d7a2e"/>` +
      Array.from({ length: 5 }, (_, k) => `<path d="M${f(x)} ${f(y)}q${-14 + k * 7} -14 ${-6 + k * 3} -28q${8} 10 ${6 - k * 3} 28z" fill="${k % 2 ? '#f4a3b4' : '#e8779a'}"/>`).join('') + `</g>`; }
  let front = `<g class="lightRays">${lightRays(800, -120, 9, 1200, .8, 5, .28)}</g>` + strandCluster(0, 140, 60, 200, 420, 5, 'mari', 9, 131) + strandCluster(1460, 1600, 60, 200, 420, 5, 'mari', 9, 132);
  return { sky, far, mid, near, front };
};

/* Ganesha — respectful painted emblem, drawn once */
const ART_GANESHA = () => {
  const skin = '#f2a640', sk2 = '#e08a2a', gold = 'url(#gGold)';
  return `<svg viewBox="0 0 400 460" class="ganesha" aria-label="Shri Ganesh">
    <g class="g-halo"><circle cx="200" cy="190" r="190" fill="url(#gHalo)"/>
    <g class="spin" style="transform-origin:200px 190px;--dur:60s">${Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 6.283; return `<path d="M${f(200 + Math.cos(a) * 130)} ${f(190 + Math.sin(a) * 130)}L${f(200 + Math.cos(a + .04) * 178)} ${f(190 + Math.sin(a + .04) * 178)}L${f(200 + Math.cos(a - .04) * 178)} ${f(190 + Math.sin(a - .04) * 178)}Z" fill="#ffd36b" opacity=".45"/>`; }).join('')}</g>
    <circle cx="200" cy="190" r="128" fill="none" stroke="#ffe39a" stroke-width="3" opacity=".8"/></g>
    <g class="g-lotus">${Array.from({ length: 9 }, (_, i) => { const x = 80 + i * 30; return `<path d="M${x} 430Q${x - 22} 392 ${x} 372Q${x + 22} 392 ${x} 430Z" fill="${i % 2 ? '#f4a3b4' : '#e8779a'}" stroke="#c45a7a" stroke-width="1"/>`; }).join('')}
      <ellipse cx="200" cy="432" rx="150" ry="16" fill="${gold}"/></g>
    <path d="M90 400Q200 330 310 400Q290 430 200 428Q110 430 90 400Z" fill="#e9b63a" stroke="#b5541d" stroke-width="2"/>
    <path d="M100 404Q200 360 300 404" stroke="#c8102e" stroke-width="6" fill="none"/>
    <ellipse cx="200" cy="320" rx="78" ry="70" fill="${skin}"/><ellipse cx="226" cy="300" rx="34" ry="40" fill="#ffd08a" opacity=".35"/>
    <path d="M150 260Q200 300 250 260" stroke="${gold}" stroke-width="7" fill="none"/><path d="M140 270Q200 340 260 270" stroke="${gold}" stroke-width="4" fill="none"/>
    <circle cx="200" cy="300" r="8" fill="#c8102e" stroke="#e3b955" stroke-width="3"/>
    <path d="M150 250L250 380" stroke="#fff6e0" stroke-width="3" opacity=".9"/>
    <g stroke="${skin}" stroke-linecap="round" fill="none">
      <path d="M136 270Q96 250 92 196" stroke-width="22"/><path d="M264 270Q304 250 308 196" stroke-width="22"/>
      <path d="M140 300Q110 330 132 360" stroke-width="22"/><path d="M260 300Q300 300 300 262" stroke-width="22"/></g>
    <g fill="#e3b955"><circle cx="92" cy="232" r="6"/><circle cx="308" cy="232" r="6"/></g>
    <g><circle cx="92" cy="186" r="12" fill="${skin}"/><path d="M80 176q12 -30 24 0" fill="#e8779a"/><path d="M84 172q8 -22 16 0" fill="#f4a3b4"/></g>
    <g><circle cx="308" cy="186" r="12" fill="${skin}"/><path d="M308 176v-40M300 140l8 -10l8 10" stroke="#c9a14a" stroke-width="4" fill="none"/></g>
    <g><circle cx="134" cy="364" r="13" fill="${skin}"/><ellipse cx="134" cy="378" rx="26" ry="8" fill="${gold}"/><circle cx="124" cy="370" r="7" fill="#fff3d6"/><circle cx="138" cy="368" r="7" fill="#fff3d6"/><circle cx="131" cy="360" r="7" fill="#fff3d6"/></g>
    <g><ellipse cx="300" cy="254" rx="15" ry="19" fill="${skin}"/><circle cx="300" cy="254" r="5" fill="#c8102e" opacity=".7"/></g>
    <path d="M128 152C70 120 64 214 112 232C132 238 146 220 150 200Z" fill="${sk2}"/><path d="M272 152C330 120 336 214 288 232C268 238 254 220 250 200Z" fill="${sk2}"/>
    <path d="M118 166C86 156 88 210 116 220" stroke="#e3b955" stroke-width="4" fill="none"/><path d="M282 166C314 156 312 210 284 220" stroke="#e3b955" stroke-width="4" fill="none"/>
    <path d="M150 140C150 100 250 100 250 140C258 190 236 226 220 232C226 262 254 268 250 296C246 316 226 312 228 296C230 280 204 268 196 236C164 226 144 190 150 140Z" fill="${skin}"/>
    <path d="M150 140C150 100 250 100 250 140" fill="none" stroke="${sk2}" stroke-width="2"/>
    <path d="M180 226L170 252L184 244Z" fill="#fff8ea"/>
    <path d="M172 168q10 -8 20 0q-10 6 -20 0Z" fill="#fff"/><path d="M208 168q10 -8 20 0q-10 6 -20 0Z" fill="#fff"/><circle cx="182" cy="167" r="3.6" fill="#2a1408"/><circle cx="218" cy="167" r="3.6" fill="#2a1408"/>
    <path d="M170 160q12 -8 24 -2M206 158q12 -6 24 2" stroke="#5a2a10" stroke-width="2" fill="none"/>
    <path d="M190 136q10 16 20 0" stroke="#c8102e" stroke-width="4" fill="none"/><path d="M186 128h28M188 120h24" stroke="#fff6e0" stroke-width="2.6"/><circle cx="200" cy="146" r="4" fill="#c8102e"/>
    <path d="M150 120L160 54Q200 20 240 54L250 120Q200 106 150 120Z" fill="${gold}" stroke="#8a6a22" stroke-width="1.4"/>
    <path d="M176 60Q200 10 224 60" fill="${gold}" stroke="#8a6a22" stroke-width="1.2"/><circle cx="200" cy="30" r="6" fill="#e3b955"/>
    <g fill="#c8102e"><circle cx="200" cy="84" r="7"/><circle cx="174" cy="96" r="4"/><circle cx="226" cy="96" r="4"/></g><g fill="#1f8a5a"><circle cx="186" cy="72" r="3"/><circle cx="214" cy="72" r="3"/></g>
    <path d="M150 118Q200 104 250 118" stroke="#fff6e0" stroke-width="3" fill="none"/>
  </svg>`;
};

/* 5. Decorated courtyard with floral curtains + mehndi art (brother & bhabhi) */
ENV.mehndiCourt = () => {
  let sky = `<rect width="1600" height="1000" fill="#f7dfe0"/><circle cx="800" cy="520" r="520" fill="url(#gGlow)" opacity=".8"/>`;
  let far = `<path fill-rule="evenodd" fill="#f4cfd3" d="M0 0H1600V780H0Z ${archD(800, 780, 360, 560)}"/>` +
    `<path d="${archD(800, 780, 360, 560)}" fill="#fdeee4"/><path d="${archD(800, 780, 390, 586)}" fill="none" stroke="#5f9a5a" stroke-width="12"/><path d="${archD(800, 780, 416, 606)}" fill="none" stroke="url(#gGold)" stroke-width="5"/>`;
  // henna patterns on the arch frame and wall panels
  let mid = '';
  for (let i = 0; i < 7; i++) { const t = i / 6; mid += paisley(560 - Math.sin(t * Math.PI) * 10, 300 + t * 420, .55, -20 + i * 8) + paisley(1040 + Math.sin(t * Math.PI) * 10, 300 + t * 420, .55, 200 - i * 8); }
  mid += `<g transform="translate(800 150)">${mandala(80, '#8a4a1c')}</g>`;
  [[230, 420], [1370, 420]].forEach(([x, y]) => mid += `<rect x="${x - 140}" y="${y - 240}" width="280" height="460" rx="10" fill="#fbe6e2" stroke="#5f9a5a" stroke-width="6"/>` +
    `<g transform="translate(${x} ${y})">${mandala(110, '#8a4a1c')}</g>` + paisley(x - 70, y + 170, .6, 30) + paisley(x + 70, y + 170, .6, 150));
  mid += lantern(480, 0, 140, 1.1, '#9fe0a8', 1) + lantern(1120, 0, 140, 1.1, '#9fe0a8', 2) + swag(600, 1000, 250, 70, 10);
  let near = `<rect y="780" width="1600" height="220" fill="#f3d6c8"/><rect y="776" width="1600" height="8" fill="#5f9a5a"/>` + rangoli(800, 900, 240, ['#8a4a1c', '#5f9a5a', '#d94f7a']);
  [[400, 860, '#d94f7a'], [1200, 860, '#e8c15a'], [300, 900, '#5f9a5a'], [1300, 900, '#d94f7a']].forEach(([x, y, c]) => near += `<rect x="${x - 60}" y="${y - 24}" width="120" height="48" rx="20" fill="${c}"/><rect x="${x - 50}" y="${y - 14}" width="100" height="6" fill="#fff3d6" opacity=".6"/>`);
  near += petalsFloor(141, 790, 1000, ['#f4a3b4', '#ffffff', '#9fd4a8', '#e8779a']);
  let front = canopy(150, ROSES, .7) + bush(0, 1020, 200, 151) + bush(1600, 1020, 200, 152, ROSES, -1);
  // floral curtains — separate halves so they can part
  const half = (x1, x2, seed) => { const R = rng(seed); let s = '';
    for (let x = x1; x <= x2; x += 22) s += strand(x, 0, 760 + R() * 200, R() < .5 ? 'jasmine' : 'pastel', 9, R() < .5 ? 'rose' : 'none');
    return s; };
  const extra = { curtL: half(560, 800, 161), curtR: half(800, 1040, 162) };
  return { sky, far, mid, near, front, extra };
};

/* 6. Sunny haldi room (little prince) */
ENV.haldiRoom = () => {
  let sky = `<rect width="1600" height="1000" fill="#ffe27a"/><circle cx="800" cy="460" r="560" fill="url(#gGlow)"/>`;
  let far = `<rect x="0" y="0" width="1600" height="780" fill="#ffd54f"/>`;
  for (let x = 0; x < 1600; x += 80) far += `<rect x="${x}" y="0" width="40" height="780" fill="#ffcc33" opacity=".5"/>`;
  // marigold arch
  let mid = '';
  for (let i = 0; i <= 40; i++) { const a = Math.PI * (1 + i / 40), x = 800 + Math.cos(a) * 280, y = 520 + Math.sin(a) * 330;
    for (let k = 0; k < 3; k++) mid += mari(x + Math.cos(a) * k * 18, y + Math.sin(a) * k * 18, 13, MARI[(i + k) % 3]); }
  for (let k = 0; k < 3; k++) for (let y = 520; y < 790; y += 20) mid += mari(520 - k * 18, y, 13, MARI[(y / 20 + k) % 3]) + mari(1080 + k * 18, y, 13, MARI[(y / 20 + k + 1) % 3]);
  mid += `<path d="M0 0Q200 140 420 40Q620 180 800 40Q980 180 1180 40Q1400 140 1600 0V-10H0Z" fill="#ff9f1c"/><path d="M0 0Q200 110 420 20Q620 150 800 20Q980 150 1180 20Q1400 110 1600 0" stroke="#e8562c" stroke-width="6" fill="none"/>`;
  for (let i = 0; i < 7; i++) mid += strandCluster(100 + i * 233, 120 + i * 233, 0, 120, 260, 2, 'mari', 9, 170 + i);
  let near = `<rect y="780" width="1600" height="220" fill="#f6c86b"/><rect y="776" width="1600" height="8" fill="#e8562c"/>`;
  near += `<ellipse cx="800" cy="930" rx="190" ry="44" fill="url(#gGold)"/><ellipse cx="800" cy="922" rx="166" ry="32" fill="#f7d36a"/>` +
    Array.from({ length: 14 }, (_, i) => mari(680 + i * 18, 920 + (i % 2 ? 6 : -4), 11, MARI[i % 3])).join('');
  [[470, 870], [1130, 870], [560, 960], [1040, 960]].forEach(([x, y]) => near += `<ellipse cx="${x}" cy="${y}" rx="40" ry="12" fill="url(#gGold)"/><ellipse cx="${x}" cy="${y - 4}" rx="32" ry="7" fill="#ffc400"/>`);
  near += petalsFloor(180, 790, 1000, ['#ffb31a', '#ffd23f', '#ff8f1f']);
  [[160, 820], [1440, 820]].forEach(([x, y], i) => { for (let k = 0; k < 4; k++) near += `<path d="M${x} ${y}Q${x + (k - 1.5) * 80} ${y - 260} ${x + (k - 1.5) * 140} ${y - 360}Q${x + (k - 1.5) * 60} ${y - 200} ${x} ${y}Z" fill="${LEAF[k]}"/>`; });
  let front = '';
  [[160, 220, 1.1], [1440, 260, 1.2], [300, 640, .8], [1300, 620, .9], [800, 140, .7]].forEach(([x, y, s], i) =>
    front += `<g class="splash" data-i="${i}" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y - 90 * s}C${x + 60 * s} ${y - 100 * s} ${x + 70 * s} ${y - 40 * s} ${x + 110 * s} ${y - 30 * s}C${x + 80 * s} ${y} ${x + 120 * s} ${y + 60 * s} ${x + 50 * s} ${y + 70 * s}C${x + 30 * s} ${y + 110 * s} ${x - 30 * s} ${y + 90 * s} ${x - 50 * s} ${y + 70 * s}C${x - 120 * s} ${y + 70 * s} ${x - 90 * s} ${y} ${x - 110 * s} ${y - 20 * s}C${x - 90 * s} ${y - 70 * s} ${x - 40 * s} ${y - 110 * s} ${x} ${y - 90 * s}Z" fill="url(#gSplash)" opacity=".85"/>` +
      `<circle cx="${x + 140 * s}" cy="${y - 70 * s}" r="${14 * s}" fill="#ffc400"/><circle cx="${x - 130 * s}" cy="${y + 90 * s}" r="${10 * s}" fill="#ffc400"/><circle cx="${x + 100 * s}" cy="${y + 110 * s}" r="${7 * s}" fill="#ffc400"/></g>`);
  return { sky, far, mid, near, front };
};

/* 7. Royal velvet stage for the envelope */
ENV.velvet = () => ({
  sky: `<rect width="1600" height="1000" fill="url(#gVelvet)"/>`,
  far: `<g class="spin" style="transform-origin:800px 500px;--dur:120s" opacity=".35"><g transform="translate(800 500)">${mandala(460, '#d9b45a', 'draw on')}</g></g>`,
  mid: `<g opacity=".5">${[[0, 0, 1, 1], [1600, 0, -1, 1], [0, 1000, 1, -1], [1600, 1000, -1, -1]].map(([x, y, sx, sy]) =>
    `<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><path d="M0 120Q80 120 120 0M0 200Q150 190 200 0" stroke="#d9b45a" stroke-width="3" fill="none"/>${paisley(90, 90, .9, 45, '#d9b45a')}</g>`).join('')}</g>`,
  near: '', front: ''
});

/* 8. Mehndi night garden (event) */
ENV.mehndiEvent = () => {
  const r = rng(200);
  let sky = `<rect width="1600" height="1000" fill="url(#skyEmerald)"/>${stars(201, 60, 400)}`;
  let far = `<rect x="0" y="120" width="1600" height="680" fill="url(#pJaali)" opacity=".35"/>`;
  [[400, 260], [1200, 260]].forEach(([x, y]) => far += `<g transform="translate(${x} ${y})" class="spin" style="transform-origin:${x}px ${y}px;--dur:80s"><g>${mandala(150, '#d9b45a', 'draw')}</g></g>`);
  let mid = '';
  for (let i = 0; i < 14; i++) mid += lantern(70 + i * 112 + r() * 20, 0, 60 + r() * 220, .9 + r() * .4, ['#ffcf6b', '#9fe0a8', '#ffe1a0'][i % 3], i);
  // jhoola (flower swing)
  mid += `<g class="jhoola" style="transform-origin:800px 0px;--dur:4.6s">` +
    [690, 910].map(x => { let s = ''; for (let y = 20; y < 640; y += 15) s += (y / 15) % 2 ? mari(x, y, 8, MARI[(y / 15) % 3]) : rose(x, y, 6, REDROSES[0]); return s; }).join('') +
    `<rect x="670" y="640" width="260" height="26" rx="8" fill="url(#gGold)"/><rect x="680" y="616" width="240" height="30" rx="12" fill="#d94f7a"/><rect x="690" y="620" width="220" height="6" fill="#ffe1a0" opacity=".6"/></g>`;
  let near = `<rect y="800" width="1600" height="200" fill="#123d2f"/><rect y="796" width="1600" height="6" fill="url(#gGold)"/>`;
  for (let i = 0; i < 7; i++) near += paisley(130 + i * 225, 900, .7, i % 2 ? 20 : 160, '#d9b45a');
  for (let i = 0; i < 8; i++) near += diya(160 + i * 185, 980, .9);
  near += petalsFloor(202, 810, 1000, ['#9fe0a8', '#f4a3b4', '#ffe1a0']);
  let front = `<g opacity=".95">${bush(0, 1020, 220, 203, [['#9fd4a8', '#5f9a5a'], ['#ffffff', '#e6d6cf'], ['#f4a3b4', '#c96b80']])}${bush(1600, 1020, 220, 204, [['#9fd4a8', '#5f9a5a'], ['#ffffff', '#e6d6cf'], ['#f4a3b4', '#c96b80']], -1)}</g>`;
  return { sky, far, mid, near, front };
};

/* 9. Haldi garden by day (event) */
ENV.haldiEvent = () => {
  const r = rng(220);
  let sky = `<rect width="1600" height="1000" fill="url(#skyBlue)"/><circle cx="1200" cy="200" r="260" fill="url(#gGlow)"/>`;
  [[160, 200, 200, 70], [380, 900, 260, 90]].forEach(([y, x, w, d], i) => sky += `<g class="drift" style="--dur:${d}s;--del:${-i * 20}s"><ellipse cx="${x}" cy="${y}" rx="${w}" ry="24" fill="#fff" opacity=".7"/></g>`);
  let far = '';
  for (let i = 0; i < 34; i++) far += `<ellipse cx="${f(i * 50 + r() * 20)}" cy="${f(735 + r() * 20)}" rx="${f(30 + r() * 16)}" ry="${f(34 + r() * 20)}" fill="${['#7fae5a', '#6b9a48', '#8fbd66'][i % 3]}"/>`;
  // drapes that billow
  let mid = '';
  for (let i = 0; i < 8; i++) { const x = i * 200 + 100, c = i % 2 ? '#ffc400' : '#ff8f1f';
    mid += `<g class="drape" style="transform-origin:${x}px 0px;--dur:${f(3.6 + (i % 3) * .5)}s;--del:${f(-i * .6)}s"><path d="M${x - 100} 0Q${x} 260 ${x + 100} 0Z" fill="${c}" opacity=".92"/><path d="M${x - 100} 0Q${x} 230 ${x + 100} 0" stroke="#e8562c" stroke-width="4" fill="none"/></g>`; }
  mid += swag(0, 800, 40, 160, 12) + swag(800, 1600, 40, 160, 12);
  for (let i = 0; i < 9; i++) mid += strandCluster(i * 200, i * 200 + 10, 0, 160, 300, 2, 'mari', 10, 230 + i);
  // parasols
  [[260, 520, 1], [1340, 520, 1], [520, 420, .7], [1080, 420, .7]].forEach(([x, y, s], i) => {
    mid += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 330 * s}" stroke="#8a6a22" stroke-width="${5 * s}"/>` +
      `<g class="spin" style="transform-origin:${x}px ${y}px;--dur:${30 + i * 8}s">` +
      Array.from({ length: 12 }, (_, k) => { const a = k / 12 * 6.283, a2 = (k + 1) / 12 * 6.283;
        return `<path d="M${x} ${y}L${f(x + Math.cos(a) * 130 * s)} ${f(y + Math.sin(a) * 40 * s)}L${f(x + Math.cos(a2) * 130 * s)} ${f(y + Math.sin(a2) * 40 * s)}Z" fill="${k % 2 ? '#e8562c' : '#ffc400'}"/>`; }).join('') + `</g>` +
      Array.from({ length: 10 }, (_, k) => { const a = k / 10 * 6.283; return `<line x1="${f(x + Math.cos(a) * 128 * s)}" y1="${f(y + Math.sin(a) * 40 * s)}" x2="${f(x + Math.cos(a) * 128 * s)}" y2="${f(y + Math.sin(a) * 40 * s + 30 * s)}" stroke="#ffd23f" stroke-width="${2 * s}"/>`; }).join('');
  });
  let near = `<rect y="780" width="1600" height="220" fill="#f7e3a3"/>` + `<ellipse cx="800" cy="920" rx="200" ry="46" fill="url(#gGold)"/><ellipse cx="800" cy="912" rx="176" ry="34" fill="#ffd23f"/>` +
    Array.from({ length: 16 }, (_, i) => mari(670 + i * 17, 910 + (i % 2 ? 7 : -5), 11, MARI[i % 3])).join('') + petalsFloor(240, 790, 1000, ['#ffb31a', '#ffd23f', '#ff8f1f', '#fff3b0'], 120);
  [[460, 860], [1140, 860]].forEach(([x, y]) => near += `<rect x="${x - 80}" y="${y - 30}" width="160" height="40" rx="8" fill="#a8742c"/><rect x="${x - 76}" y="${y - 44}" width="152" height="22" rx="10" fill="#ffc400"/>`);
  return { sky, far, mid, near, front: bush(0, 1030, 200, 250, [['#ffb31a', '#e07b00'], ['#ffd23f', '#d9a400']]) + bush(1600, 1030, 200, 251, [['#ffb31a', '#e07b00'], ['#ffd23f', '#d9a400']], -1) };
};

/* 10. Royal mandap at night (wedding) */
ENV.mandap = () => {
  const r = rng(300);
  let sky = `<rect width="1600" height="1000" fill="#1a0610"/><rect width="1600" height="1000" fill="url(#gVelvet)" opacity=".6"/>`;
  let far = '';
  for (let i = 0; i < 60; i++) { const x = i * 27 + 5; let s = `<line x1="${x}" y1="0" x2="${x}" y2="${700 + (i % 5) * 20}" stroke="#ffe9a8" stroke-width=".6" opacity=".25"/>`;
    for (let y = 20; y < 700; y += 34) s += `<circle class="twinkle" cx="${x}" cy="${y + (i % 3) * 8}" r="2.2" fill="#ffe9a8" style="--dur:${f(1.4 + (i % 4) * .4)}s;--del:${f(-((i * 7 + y) % 13) / 5)}s"/>`;
    far += s; }
  far += `<circle cx="800" cy="520" r="460" fill="url(#gGlow)" opacity=".35" class="glowp" style="--dur:6s"/>`;
  // mandap: back pillars, canopy, front pillars
  let mid = '';
  const pillar = (x, top, bot, w) => `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${bot - top}" fill="url(#gGold)"/><rect x="${x - w / 2 + w * .25}" y="${top}" width="${w * .2}" height="${bot - top}" fill="#fff4cf" opacity=".4"/>` +
    `<rect x="${x - w * .8}" y="${bot - 30}" width="${w * 1.6}" height="30" fill="#8a6a22"/><rect x="${x - w * .8}" y="${top}" width="${w * 1.6}" height="24" fill="#8a6a22"/>` +
    Array.from({ length: Math.floor((bot - top) / 70) }, (_, i) => `<circle cx="${x}" cy="${top + 60 + i * 70}" r="${w * .22}" fill="#c8102e" stroke="#f3d98c" stroke-width="3"/>`).join('');
  mid += pillar(620, 330, 790, 34) + pillar(980, 330, 790, 34);
  mid += `<path d="M470 320Q800 80 1130 320Z" fill="#b3122f"/><path d="M470 320Q800 120 1130 320" stroke="url(#gGold)" stroke-width="10" fill="none"/>` + onion(800, 180, 120, 'url(#gGold)') +
    `<rect x="450" y="310" width="700" height="30" fill="url(#gGold)"/>` + Array.from({ length: 16 }, (_, i) => `<path d="M${470 + i * 42} 340q21 30 42 0" fill="#b3122f" stroke="#f3d98c" stroke-width="2"/>`).join('');
  for (let i = 0; i < 6; i++) mid += strandCluster(480 + i * 120, 520 + i * 120, 340, 90, 200, 3, i % 2 ? 'rose' : 'jasmine', 8, 310 + i, 'bell');
  // havan kund + fire
  let near = `<rect y="790" width="1600" height="210" fill="#3a0a16"/><rect y="786" width="1600" height="6" fill="url(#gGold)"/>` +
    `<ellipse cx="800" cy="980" rx="560" ry="60" fill="#5a1222" opacity=".6"/>`;
  near += `<circle class="glowp" cx="800" cy="860" r="150" fill="url(#gFire)" style="--dur:1.6s"/><path d="M740 900h120l-14 -40h-92z" fill="url(#gGold)"/><path d="M730 904h140v14h-140z" fill="#8a6a22"/>` +
    `<g class="flick" style="transform-origin:800px 864px;--dur:.22s"><path d="M800 760C836 800 840 840 820 866H780C760 840 764 800 800 760Z" fill="#ff7b00"/><path d="M800 800C818 822 820 846 810 866H790C780 846 782 822 800 800Z" fill="#ffd54a"/></g>`;
  for (let i = 0; i < 14; i++) { const t = i / 13; near += diya(250 + t * 1100, 960 - Math.sin(t * Math.PI) * 40, 1); }
  near += petalsFloor(301, 800, 1000, ['#d42a45', '#f4a3b4', '#ffffff', '#b8122f']);
  let front = pillar(330, 200, 1000, 70) + pillar(1270, 200, 1000, 70) + `<rect x="250" y="160" width="1100" height="50" fill="url(#gGold)"/>` + swag(250, 1350, 210, 120, 14, 'rose') +
    strandCluster(270, 390, 210, 300, 520, 4, 'rose', 9, 330, 'bell') + strandCluster(1210, 1330, 210, 300, 520, 4, 'rose', 9, 331, 'bell');
  // veil that lifts to reveal the couple
  let veil = ''; const R = rng(340);
  for (let x = 440; x <= 1160; x += 20) veil += strand(x, 330, 480 + R() * 120, R() < .5 ? 'rose' : 'jasmine', 9, 'none');
  return { sky, far, mid, near, front, extra: { veil } };
};


/* 11. Velvet invitation chamber (handoff reference: burgundy velvet, carved gold arches,
   chandelier, candles, dhol). Drawn in code; the reference image is NOT used as an asset. */
ENV.chamber = () => {
  const r = rng(700);
  let sky = `<rect width="1600" height="1000" fill="#2a0712"/><rect width="1600" height="1000" fill="url(#gVelvet)"/>`;
  // velvet folds
  for (let i = 0; i < 34; i++) { const x = i * 48 + 10; sky += `<rect x="${x}" y="0" width="22" height="1000" fill="#000" opacity="${f(.06 + r() * .08)}"/>`; }
  // far: carved gold arches with jaali fill
  let far = '';
  [[260, 420, 220], [560, 540, 250], [1040, 540, 250], [1340, 420, 220]].forEach(([cx, h, w], i) => {
    const b = 800;
    far += `<path d="${archD(cx, b, w + 40, h + 40)}" fill="url(#gGold)" opacity=".9"/>` +
      `<path d="${archD(cx, b, w, h)}" fill="#3a0a16"/><path d="${archD(cx, b, w, h)}" fill="url(#pJaali)" opacity=".55"/>` +
      `<path d="${archD(cx, b, w - 26, h - 26)}" fill="none" stroke="#d9b45a" stroke-width="2" opacity=".8"/>` +
      `<circle class="glowp" cx="${cx}" cy="${b - h * .55}" r="${f(w * .5)}" fill="url(#gFire)" opacity=".35" style="--dur:${f(3 + i * .4)}s"/>`;
  });
  far += `<path d="${archD(800, 800, 300, 640)}" fill="url(#gGold)"/><path d="${archD(800, 800, 264, 604)}" fill="#4a0a16"/>` +
    `<g transform="translate(800 470)" opacity=".55">${mandala(110, '#d9b45a', 'draw on')}</g>`;
  // mid: chandelier + hanging strands
  let mid = sw(800, 0, 'swing-s', 7) + `<line x1="800" y1="0" x2="800" y2="120" stroke="#c9a14a" stroke-width="3"/>`;
  [[0, 150, 230, 1], [0, 210, 160, .8], [0, 260, 90, .6]].forEach(([, y, w, s]) => {
    mid += `<ellipse cx="800" cy="${y}" rx="${w}" ry="${f(18 * s)}" fill="none" stroke="url(#gGold)" stroke-width="${f(6 * s)}"/>`;
    const n = Math.round(w / 22);
    for (let k = 0; k <= n; k++) { const x = 800 - w + (2 * w * k) / n, dy = Math.sqrt(Math.max(0, 1 - ((x - 800) / w) ** 2)) * 18 * s;
      mid += `<line x1="${f(x)}" y1="${f(y + dy)}" x2="${f(x)}" y2="${f(y + dy + 30 * s)}" stroke="#f3d98c" stroke-width="1"/><path d="M${f(x)} ${f(y + dy + 30 * s)}l${f(-4 * s)} ${f(8 * s)}l${f(4 * s)} ${f(8 * s)}l${f(4 * s)} ${f(-8 * s)}z" fill="#fff4cf" opacity=".9"/>`;
      if (k % 2 === 0) mid += `<circle class="twinkle" cx="${f(x)}" cy="${f(y - 4)}" r="${f(5 * s)}" fill="#fff1c4" style="--dur:${f(1.2 + (k % 5) * .3)}s;--del:${f(-k * .27)}s"/>`; }
  });
  mid += `<circle class="glowp" cx="800" cy="200" r="260" fill="url(#gGlow)" opacity=".4" style="--dur:4s"/></g>`;
  // near: floor, candle stands, dhol drums
  let near = `<rect y="800" width="1600" height="200" fill="#1c050b"/><rect y="796" width="1600" height="6" fill="url(#gGold)"/>` +
    `<ellipse cx="800" cy="920" rx="520" ry="60" fill="#4a0a16" opacity=".8"/><g transform="translate(800 920) scale(1 .22)" opacity=".7">${mandala(420, '#c9a14a', 'draw on')}</g>`;
  const candle = (x, y, h, s = 1) => `<rect x="${f(x - 9 * s)}" y="${f(y - h)}" width="${f(18 * s)}" height="${h}" rx="3" fill="#f6ead8"/><rect x="${f(x - 9 * s)}" y="${f(y - h)}" width="${f(5 * s)}" height="${h}" fill="#fff" opacity=".5"/>` +
    `<circle class="glowp" cx="${x}" cy="${f(y - h - 14 * s)}" r="${f(46 * s)}" fill="url(#gFire)" style="--dur:${f(1.4 + (x % 5) * .2)}s"/>` +
    `<g class="flick" style="transform-origin:${x}px ${f(y - h)}px;--dur:.24s"><path d="M${x} ${f(y - h - 26 * s)}C${f(x + 8 * s)} ${f(y - h - 12 * s)} ${f(x + 6 * s)} ${f(y - h - 2 * s)} ${x} ${f(y - h)}C${f(x - 6 * s)} ${f(y - h - 2 * s)} ${f(x - 8 * s)} ${f(y - h - 12 * s)} ${x} ${f(y - h - 26 * s)}Z" fill="#ffcf5a"/></g>`;
  const stand = (x, s) => `<path d="M${f(x - 40 * s)} 800h${f(80 * s)}l${f(-22 * s)} ${f(-24 * s)}h${f(-36 * s)}z" fill="url(#gGold)"/><rect x="${f(x - 6 * s)}" y="${f(800 - 230 * s)}" width="${f(12 * s)}" height="${f(210 * s)}" fill="url(#gGold)"/>` +
    `<path d="M${f(x - 70 * s)} ${f(800 - 230 * s)}h${f(140 * s)}l${f(-14 * s)} ${f(14 * s)}h${f(-112 * s)}z" fill="url(#gGold)"/>` +
    candle(x - 48 * s, 800 - 232 * s, 70 * s, s) + candle(x, 800 - 232 * s, 100 * s, s) + candle(x + 48 * s, 800 - 232 * s, 70 * s, s);
  near += stand(380, 1) + stand(1220, 1);
  const dhol = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    `<path d="M-110 -70Q0 -96 110 -70V70Q0 96 -110 70Z" fill="#7a1424"/><path d="M-110 -70Q0 -96 110 -70V70Q0 96 -110 70Z" fill="none" stroke="url(#gGold)" stroke-width="6"/>` +
    Array.from({ length: 9 }, (_, i) => `<path d="M${-100 + i * 25} -80L${-88 + i * 25} 80" stroke="#f3d98c" stroke-width="2.4"/>`).join('') +
    `<ellipse cx="-110" cy="0" rx="22" ry="70" fill="#e9d8bd" stroke="url(#gGold)" stroke-width="6"/><ellipse cx="110" cy="0" rx="22" ry="70" fill="#d8c3a0" stroke="url(#gGold)" stroke-width="6"/>` +
    `<path d="M-110 -70Q-160 -150 -60 -130" stroke="#c8102e" stroke-width="6" fill="none"/></g>`;
  near += dhol(170, 880, .9, -8) + dhol(1430, 880, .9, 8);
  for (let i = 0; i < 9; i++) near += diya(560 + i * 60, 970, .7);
  let front = `<path d="M0 0H1600V60Q800 150 0 60Z" fill="#3a0a16"/>` + swag(0, 800, 60, 70, 11, 'rose') + swag(800, 1600, 60, 70, 11, 'rose') +
    `<path d="M0 0V1000H90Q150 500 60 0Z" fill="#5a0d1c"/><path d="M1600 0V1000H1510Q1450 500 1540 0Z" fill="#5a0d1c"/>`;
  return { sky, far, mid, near, front };
};


/* =====================================================================
   Celebration worlds: Family Invite (ghat), Mehndi (mehndiGarden),
   Haldi (haldiCourt). Themed on the family's card + ghat-sunset pictures.
   ===================================================================== */

/* Varanasi nagara temple spire (shikhara) with amalaka, kalash and pennant */
function shikhara(x, b, w, h, col, flag = true) {
  let s = `<path d="M${f(x - w / 2)} ${f(b)}C${f(x - w * .54)} ${f(b - h * .55)} ${f(x - w * .2)} ${f(b - h * .92)} ${f(x)} ${f(b - h)}C${f(x + w * .2)} ${f(b - h * .92)} ${f(x + w * .54)} ${f(b - h * .55)} ${f(x + w / 2)} ${f(b)}Z" fill="${col}"/>`;
  for (let k = 1; k < 6; k++) { const yy = b - h * k / 6.4, ww = w * (1 - Math.pow(k / 6.4, 2.2) * .8);
    s += `<path d="M${f(x - ww / 2)} ${f(yy)}H${f(x + ww / 2)}" stroke="#000" stroke-opacity=".1" stroke-width="${f(Math.max(1, w * .025))}"/>`; }
  const t = b - h;
  s += `<ellipse cx="${f(x)}" cy="${f(t - w * .03)}" rx="${f(w * .15)}" ry="${f(w * .05)}" fill="${col}"/>` +
    `<path d="M${f(x)} ${f(t - w * .07)}v${f(-w * .14)}" stroke="#e2ad4a" stroke-width="${f(Math.max(1.2, w * .035))}"/><circle cx="${f(x)}" cy="${f(t - w * .2)}" r="${f(w * .04)}" fill="#f0c25a"/>`;
  if (flag) s += sw(x, t - w * .22, 'swing', 3.2) + `<path d="M${f(x)} ${f(t - w * .22)}v${f(-w * .34)}l${f(w * .3)} ${f(w * .1)}l${f(-w * .3)} ${f(w * .1)}" fill="#e8562c" stroke="#8a4a2c" stroke-width="1"/></g>`;
  return s;
}
/* Perf (Mehndi / Haldi): on tall, narrow phones the backdrop (xMidYMax slice)
   only shows roughly x 500–1100, so ambient motion outside that band gets the
   class "fx-side" and is switched off there (see celebrations.css). */
const fxSide = x => x < 500 || x > 1100;
const sideCls = (x, cls = '') => (fxSide(x) ? `${cls} fx-side` : cls).trim();
/* wrap an already animated piece so it stops on phones when it is off to the side */
const sideWrap = (x, svg) => (fxSide(x) ? `<g class="fx-side">${svg}</g>` : svg);
/* keep the twinkle on only every `every`-th twinkling star, tagging side ones */
const thinTwinkles = (svg, every = 2) => { let i = 0;
  return svg.replace(/class="twinkle" cx="([-\d.]+)"/g, (m, cx) => (i++ % every ? `cx="${cx}"` : `class="${sideCls(+cx, 'twinkle')}" cx="${cx}"`)); };
/* catenary string of fairy lights (only every 6th bulb twinkles) */
function fairyLights(x1, x2, y, sag, n, seed, r = 2.6, col = '#ffe3a0') {
  const R = rng(seed);
  let s = `<path d="M${f(x1)} ${f(y)}Q${f((x1 + x2) / 2)} ${f(y + sag * 2)} ${f(x2)} ${f(y)}" fill="none" stroke="#2b2412" stroke-opacity=".7" stroke-width="1.2"/>`;
  for (let i = 1; i < n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, yy = y + sag * 4 * t * (1 - t) + 3;
    s += `<circle cx="${f(x)}" cy="${f(yy)}" r="${f(r * 3.2)}" fill="${col}" opacity=".16"/>` +
      (i % 6 ? `<circle cx="${f(x)}" cy="${f(yy)}" r="${f(r)}" fill="${col}"/>` : `<circle class="${sideCls(x, 'twinkle')}" cx="${f(x)}" cy="${f(yy)}" r="${f(r)}" fill="${col}" style="--dur:${f(1.2 + R() * 1.6)}s;--del:${f(-R() * 2)}s"/>`); }
  return s;
}
/* vertical hanging fairy-light strand (every 6th bulb twinkles, offset per strand) */
function lightStrand(x, y0, L, seed, col = '#ffe3a0') {
  const R = rng(seed); let s = `<line x1="${f(x)}" y1="${f(y0)}" x2="${f(x)}" y2="${f(y0 + L)}" stroke="#2b2412" stroke-opacity=".55" stroke-width=".8"/>`;
  for (let y = y0 + 14, k = 0; y < y0 + L; y += 26, k++)
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="7" fill="${col}" opacity=".14"/>` + ((k + seed) % 6 ? `<circle cx="${f(x)}" cy="${f(y)}" r="2.2" fill="${col}"/>` :
      `<circle class="${sideCls(x, 'twinkle')}" cx="${f(x)}" cy="${f(y)}" r="2.2" fill="${col}" style="--dur:${f(1 + R() * 1.8)}s;--del:${f(-R() * 2)}s"/>`);
  return s;
}
/* toran of mango leaves and marigolds */
function toran(x1, x2, y, sag, seed) {
  const R = rng(seed); const n = Math.round((x2 - x1) / 26); let s = `<path d="M${f(x1)} ${f(y)}Q${f((x1 + x2) / 2)} ${f(y + sag * 2)} ${f(x2)} ${f(y)}" stroke="#9a6a2a" stroke-width="2" fill="none"/>`;
  for (let i = 0; i <= n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, yy = y + sag * 4 * t * (1 - t);
    if (i % 2) s += mari(x, yy + 4, 9, MARI[i % 3]);
    else { const L = 34 + R() * 10, a = (R() - .5) * 10;
      s += `<path d="M${f(x)} ${f(yy)}C${f(x + 9)} ${f(yy + L * .35)} ${f(x + 6)} ${f(yy + L * .8)} ${f(x)} ${f(yy + L)}C${f(x - 6)} ${f(yy + L * .8)} ${f(x - 9)} ${f(yy + L * .35)} ${f(x)} ${f(yy)}Z" fill="${LEAF[i % 5]}" transform="rotate(${f(a)} ${f(x)} ${f(yy)})"/>` +
        `<path d="M${f(x)} ${f(yy + 3)}V${f(yy + L - 4)}" stroke="#3d5a22" stroke-width=".8" transform="rotate(${f(a)} ${f(x)} ${f(yy)})"/>`; } }
  return s;
}
/* Varanasi ghat bamboo umbrella */
const ghatUmbrella = (x, b, s = 1) => `<path d="M${f(x)} ${f(b)}V${f(b - 62 * s)}" stroke="#5a3a28" stroke-width="${f(2.6 * s)}"/>` +
  `<path d="M${f(x - 48 * s)} ${f(b - 52 * s)}Q${f(x)} ${f(b - 88 * s)} ${f(x + 48 * s)} ${f(b - 52 * s)}Q${f(x)} ${f(b - 62 * s)} ${f(x - 48 * s)} ${f(b - 52 * s)}Z" fill="#c98f4e"/>` +
  `<path d="M${f(x)} ${f(b - 70 * s)}L${f(x - 34 * s)} ${f(b - 55 * s)}M${f(x)} ${f(b - 70 * s)}L${f(x + 34 * s)} ${f(b - 55 * s)}M${f(x)} ${f(b - 70 * s)}V${f(b - 58 * s)}" stroke="#8a5a32" stroke-width="${f(1.2 * s)}"/>`;
/* brass kalash with mango leaves and coconut */
const kalash = (x, b, s = 1) => `<g transform="translate(${f(x)} ${f(b)}) scale(${s})">` +
  [-26, -12, 0, 12, 26].map((dx, i) => `<path d="M${dx * .4} -92C${dx * .8 - 4} -110 ${dx * 1.4} -118 ${dx * 1.9} -112C${dx * 1.3} -104 ${dx * .7} -98 ${dx * .4} -92Z" fill="${LEAF[i]}"/>`).join('') +
  `<ellipse cx="0" cy="-104" rx="17" ry="20" fill="#8a5a2a"/><path d="M-6 -122q6 -8 12 0" stroke="#5a3a1a" stroke-width="3" fill="none"/>` +
  `<path d="M-40 -6C-58 -40 -40 -76 -16 -82H16C40 -76 58 -40 40 -6Z" fill="url(#gGold)"/><rect x="-22" y="-92" width="44" height="12" rx="4" fill="url(#gGold)"/>` +
  `<path d="M-46 -40H46" stroke="#b3172b" stroke-width="5"/><circle cx="0" cy="-52" r="7" fill="#b3172b"/><path d="M-30 0H30" stroke="#8a6a22" stroke-width="4"/></g>`;

/* 12. Family Invite — Varanasi ghats at golden hour */
ENV.ghat = () => {
  const r = rng(900), H = 650;
  let sky = `<defs><linearGradient id="ghSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a527f"/><stop offset=".17" stop-color="#c8708c"/><stop offset=".34" stop-color="#f09484"/>` +
    `<stop offset=".5" stop-color="#f8b47f"/><stop offset=".62" stop-color="#ffd59a"/><stop offset=".7" stop-color="#ffe4b2"/></linearGradient>` +
    `<linearGradient id="ghRiver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd5a0"/><stop offset=".18" stop-color="#f2a58c"/><stop offset=".55" stop-color="#b0779a"/><stop offset="1" stop-color="#4f3a6c"/></linearGradient>` +
    `<linearGradient id="ghStone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c98676"/><stop offset=".6" stop-color="#e9ac8c"/><stop offset="1" stop-color="#f6c79c"/></linearGradient>` +
    `<linearGradient id="ghStoneR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#c98676"/><stop offset=".6" stop-color="#e9ac8c"/><stop offset="1" stop-color="#f6c79c"/></linearGradient></defs>` +
    `<rect width="1600" height="1000" fill="url(#ghSky)"/>` +
    `<circle cx="930" cy="590" r="430" fill="url(#gGlow)" opacity=".85"/>` +
    `<g class="spin" style="transform-origin:930px 590px;--dur:120s">${lightRays(930, 590, 20, 950, 6.28, 905, .09)}</g>` +
    `<circle cx="930" cy="594" r="60" fill="#fff3d0"/><circle cx="930" cy="594" r="90" fill="#fff3d0" opacity=".25"/>`;
  [[180, 250, 260, 80, '#ffd3b4', .55], [560, 190, 200, 95, '#f7b6b0', .45], [1180, 300, 300, 70, '#ffd9b8', .5], [1420, 180, 220, 110, '#e99fae', .4], [820, 420, 360, 90, '#ffe2bc', .45]]
    .forEach(([x, y, w, d, c, o], i) => sky += `<g class="drift" style="--dur:${d}s;--del:${-i * 13}s"><ellipse cx="${x}" cy="${y}" rx="${w}" ry="10" fill="${c}" opacity="${o}"/><ellipse cx="${x + w * .3}" cy="${y + 12}" rx="${w * .6}" ry="6" fill="${c}" opacity="${o * .8}"/></g>`);
  for (let i = 0; i < 5; i++) { const y = 200 + r() * 180, s = .7 + r() * .5;
    sky += `<g class="fly" style="--dur:${f(30 + r() * 20)}s;--del:${f(-r() * 40)}s"><g transform="translate(0 ${f(y)}) scale(${f(s)})"><path class="flap" d="M-12 0Q-6 -7 0 0Q6 -7 12 0" fill="none" stroke="#4a2a3c" stroke-width="2"/></g></g>`; }
  // far: the curving ghat city on the far bank, low near the sun
  const skyline = (x1, x2, seed, hFn, col, lit) => { const R = rng(seed); let s = '', x = x1;
    while (x < x2) { const w = 30 + R() * 64, cx = x + w / 2, h = Math.max(16, hFn(cx) * (.6 + R() * .6)), y = H - h;
      s += `<rect x="${f(x)}" y="${f(y)}" width="${f(w + 1)}" height="${f(h)}" fill="${col}"/>`;
      if (lit) for (let k = 0; k < Math.floor(h / 22); k++) for (let j = 0; j < Math.floor(w / 16); j++)
        if (R() < .28) s += `<rect x="${f(x + 6 + j * 16)}" y="${f(y + 10 + k * 22)}" width="4" height="7" fill="#ffd690" opacity="${f(.5 + R() * .5)}"/>`;
      const t = R();
      if (t < .16 && h > 40) s += onion(cx, y, w * .5, col, false);
      else if (t < .3) s += `<path d="M${f(x - 3)} ${f(y)}h${f(w + 7)}v-5h${f(-w - 7)}z" fill="${col}"/>`;
      x += w; }
    return s; };
  const hF = x => { const d = Math.abs(x - 860) / 800; return 30 + 230 * Math.pow(d, 1.3); };
  let far = `<g opacity=".55">${skyline(-20, 1620, 911, x => hF(x) * 1.25 + 20, '#d49a9e', false)}</g>`;
  [[150, 150, 300], [420, 90, 190], [640, 54, 120], [1060, 64, 150], [1260, 110, 240], [1500, 140, 300]].forEach(([x, w, h]) => far += shikhara(x, H - hF(x) * .55, w, h, '#b9787f'));
  const city = skyline(-20, 1620, 912, hF, '#b9737e', true);
  far += city;
  far += `<rect y="${H}" width="1600" height="${1000 - H}" fill="url(#ghRiver)"/>`;
  far += `<g opacity=".16" transform="translate(0 ${2 * H}) scale(1 -1)">${city}</g>`;
  for (let i = 0; i < 20; i++) far += `<ellipse class="shimmer" cx="${f(930 + (r() - .5) * 30)}" cy="${f(H + 8 + i * 15)}" rx="${f(80 - i * 2.4 + r() * 22)}" ry="2.6" fill="#fff2c8" opacity="${f(.75 - i * .025)}" style="--dur:${f(2 + r() * 2)}s;--del:${f(-r() * 3)}s"/>`;
  // mid: the near ghats — palaces, temple, steps and bamboo umbrellas
  let mid = '';
  const palace = (x1, x2, top, flip) => { let s = `<rect x="${x1}" y="${top}" width="${x2 - x1}" height="${730 - top}" fill="url(#${flip ? 'ghStoneR' : 'ghStone'})"/>`;
    for (let row = 0; row < 3; row++) { const y = top + 110 + row * 110;
      s += `<rect x="${x1}" y="${y - 96}" width="${x2 - x1}" height="8" fill="#f8d2ac"/>`;
      const n = Math.floor((x2 - x1) / 58);
      for (let k = 0; k < n; k++) { const cx = x1 + 30 + k * ((x2 - x1 - 60) / Math.max(1, n - 1));
        s += `<path d="${archD(cx, y, 30, 62)}" fill="#7a3c4a"/>` + (r() < .5 ? `<path d="${archD(cx, y, 20, 50)}" fill="#ffcf86" opacity=".85"/>` : ''); } }
    s += `<rect x="${x1}" y="${top + 228}" width="${x2 - x1}" height="22" fill="url(#pBalus)" opacity=".85"/>`;
    return s; };
  mid += palace(-20, 470, 360, false) + chhatri(70, 360, .8, '#f3c7a0') + chhatri(250, 360, 1, '#f3c7a0') + chhatri(420, 360, .7, '#f3c7a0');
  mid += shikhara(330, 360, 120, 210, '#e4a385');
  mid += palace(1130, 1620, 380, true) + chhatri(1190, 380, .7, '#f3c7a0') + chhatri(1520, 380, .8, '#f3c7a0');
  mid += shikhara(1360, 380, 190, 330, '#e2a088') + shikhara(1250, 380, 90, 170, '#e9ae90') + shikhara(1470, 380, 90, 160, '#e9ae90');
  for (let i = 0; i < 9; i++) { const y = 722 + i * 10, w = 490 + i * 18;
    mid += `<rect x="-20" y="${y}" width="${w}" height="10" fill="${i % 2 ? '#d29a83' : '#efbd9b'}"/><rect x="${1620 - w + 20}" y="${y}" width="${w}" height="10" fill="${i % 2 ? '#d29a83' : '#efbd9b'}"/>`; }
  [[80, 760, 1], [230, 772, 1.1], [395, 768, .9], [1230, 770, .9], [1390, 774, 1.1], [1530, 762, 1]].forEach(([x, b, s]) => mid += ghatUmbrella(x, b, s));
  [[150, 745], [320, 748], [470, 760], [1160, 762], [1300, 750], [1460, 748]].forEach(([x, y]) => mid += diya(x, y, .55));
  // near: water shimmer, boats with diyas, floating lamps
  let near = '';
  for (let i = 0; i < 40; i++) { const x = r() * 1600, y = H + 30 + r() * 320, w = 16 + r() * 50;
    near += `<rect class="shimmer" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="2" rx="1" fill="#fff4dc" opacity=".45" style="--dur:${f(2 + r() * 3)}s;--del:${f(-r() * 4)}s"/>`; }
  const boat = (x, y, s, d, canopy) => `<g class="bob" style="--dur:${d}s;--del:${f(-x % 3)}s"><g transform="translate(${x} ${y}) scale(${s})">` +
    `<path d="M-96 -12Q-60 18 0 18Q60 18 96 -12Q50 -2 0 -2Q-50 -2 -96 -12Z" fill="#4a241c"/><path d="M-90 -10Q0 6 90 -10" stroke="#b9743a" stroke-width="3" fill="none"/>` +
    (canopy ? `<path d="M-36 -4V-44M36 -4V-44" stroke="#5a3a28" stroke-width="3"/><path d="M-46 -42Q0 -64 46 -42Z" fill="#b3172b"/><path d="M-46 -42Q0 -34 46 -42" stroke="#f0a020" stroke-width="5" stroke-dasharray="5 4" fill="none"/>` : '') +
    `</g>${diya(x - 70 * s, y - 10 * s, .55 * s)}${diya(x + 72 * s, y - 10 * s, .55 * s)}</g>` +
    `<ellipse cx="${x}" cy="${f(y + 22 * s)}" rx="${f(90 * s)}" ry="${f(5 * s)}" fill="#3a2550" opacity=".25"/>`;
  near += boat(260, 840, .9, 4.6, true) + boat(700, 905, 1.05, 5.1, false) + boat(1010, 860, .8, 4.2, true) + boat(1380, 900, 1.1, 5.6, true);
  for (let i = 0; i < 16; i++) { const x = 560 + r() * 520, y = 700 + r() * 270;
    near += `<g class="bob" style="--dur:${f(3 + r() * 2)}s;--del:${f(-r() * 3)}s"><ellipse cx="${f(x)}" cy="${f(y + 2)}" rx="13" ry="4" fill="#4e7a3a"/>${diya(x, y, .42 + (y - 700) / 900)}</g>`; }
  // front: marigold + rose garlands like the printed card
  let front = swag(-40, 800, -8, 104, 13) + swag(800, 1640, -8, 104, 13) + swag(-40, 1640, -14, 52, 9, 'rose');
  front += strandCluster(774, 826, 70, 70, 120, 3, 'mari', 9, 921);
  front += strandCluster(20, 110, 0, 360, 520, 3, 'mari', 11, 922, 'rose') + strandCluster(1490, 1580, 0, 360, 520, 3, 'mari', 11, 923, 'rose');
  front += lantern(548, 0, 96, .9, '#ffcf6b', 1) + lantern(1052, 0, 116, .9, '#ffcf6b', 2);
  front += `<g class="swing-s" style="transform-origin:0 0;--dur:7s">${bush(0, -30, 170, 924, REDROSES, -1)}</g><g class="swing-s" style="transform-origin:1600px 0;--dur:8s">${bush(1600, -30, 170, 925, REDROSES, 1)}</g>`;
  front += bush(40, 1050, 210, 926, REDROSES) + bush(1560, 1050, 210, 927, REDROSES, -1);
  return { sky, far, mid, near, front };
};

/* 13. Mehndi — emerald night garden with string lights, jhoola and lanterns */
ENV.mehndiGarden = () => {
  const r = rng(940);
  let sky = `<defs><linearGradient id="mgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03140f"/><stop offset=".45" stop-color="#0a2c22"/><stop offset=".8" stop-color="#174a37"/><stop offset="1" stop-color="#235c43"/></linearGradient>` +
    `<linearGradient id="mgLawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d5a3f"/><stop offset="1" stop-color="#0b2c20"/></linearGradient></defs>` +
    `<rect width="1600" height="1000" fill="url(#mgSky)"/>${thinTwinkles(stars(941, 90, 420))}` +
    `<circle cx="1210" cy="170" r="140" fill="url(#gGlow)" opacity=".35"/><path d="M1222 128A44 44 0 1 0 1250 196A38 38 0 1 1 1222 128Z" fill="#fff4d6"/>`;
  // far: palace pavilion silhouettes and trees, faint jaali
  let far = `<rect x="0" y="260" width="1600" height="540" fill="url(#pJaali)" opacity=".12"/>`;
  for (let i = 0; i < 26; i++) { const x = i * 64 + r() * 30, R = 50 + r() * 60; far += `<circle cx="${f(x)}" cy="${f(660 - r() * 60)}" r="${f(R)}" fill="${['#0c3226', '#0f3a2c', '#0a2b21'][i % 3]}"/>`; }
  [[230, 470, 1], [1370, 470, 1], [800, 540, .8]].forEach(([x, top, s]) => {
    const w = 300 * s;
    far += `<rect x="${f(x - w / 2)}" y="${f(top)}" width="${f(w)}" height="${f(800 - top)}" fill="#082419"/>` + onion(x, top, w * .5, '#082419', false) +
      [-1, 1].map(k => onion(x + k * w * .38, top, w * .16, '#082419', false)).join('');
    for (let k = 0; k < 4; k++) far += `<path d="${archD(x - w * .36 + k * w * .24, top + 150 * s, 30 * s, 64 * s)}" fill="#ffcf73" opacity="${f(.55 + r() * .35)}"/>`;
  });
  far += `<rect y="740" width="1600" height="60" fill="#0a2b20"/>`;
  far += fairyLights(-20, 540, 330, 60, 18, 942, 2) + fairyLights(540, 1080, 320, 70, 18, 943, 2) + fairyLights(1080, 1620, 330, 60, 18, 944, 2);
  // mid: string lights, hanging lanterns, jhoola, marigold strands
  let mid = fairyLights(-20, 800, 40, 120, 30, 945) + fairyLights(800, 1620, 40, 120, 30, 946) + fairyLights(-20, 1620, 150, 110, 52, 947, 2.4, '#fff1c4');
  for (let x = 30; x < 420; x += 44) mid += lightStrand(x, 0, 380 + r() * 260, 948 + x);
  for (let x = 1190; x < 1590; x += 44) mid += lightStrand(x, 0, 380 + r() * 260, 949 + x);
  [[470, 120, '#ffcf6b'], [610, 220, '#9fe0a8'], [990, 220, '#9fe0a8'], [1130, 120, '#ffcf6b'], [300, 260, '#ffe1a0'], [1300, 260, '#ffe1a0']]
    .forEach(([x, len, c], i) => mid += sideWrap(x, lantern(x, 0, len, 1.1, c, i)));
  mid += `<g class="jhoola" style="transform-origin:800px 0px;--dur:4.8s">` +
    [700, 900].map(x => { let s = `<line x1="${x}" y1="0" x2="${x}" y2="610" stroke="#8a6a22" stroke-width="2"/>`; for (let y = 16; y < 610; y += 15) s += (y / 15 | 0) % 3 ? mari(x, y, 7.5, MARI[(y / 15 | 0) % 3]) : rose(x, y, 6, REDROSES[0]); return s; }).join('') +
    `<path d="M680 610H920L908 636H692Z" fill="url(#gGold)"/><rect x="694" y="588" width="212" height="28" rx="12" fill="#b3172b"/><rect x="700" y="594" width="200" height="5" fill="#ffd27a" opacity=".7"/>` +
    `<ellipse cx="716" cy="584" rx="22" ry="16" fill="#f0a020"/><ellipse cx="884" cy="584" rx="22" ry="16" fill="#f0a020"/>` +
    [720, 760, 800, 840, 880].map(x => `<path d="M${x} 636v22" stroke="#c9302c" stroke-width="3"/><circle cx="${x}" cy="662" r="5" fill="url(#gGold)"/>`).join('') + `</g>`;
  mid += strandCluster(470, 560, 0, 120, 220, 4, 'mari', 9, 950) + strandCluster(1040, 1130, 0, 120, 220, 4, 'mari', 9, 951);
  // near: lawn, rangoli, cushions, henna thali, diyas
  let near = `<rect y="790" width="1600" height="210" fill="url(#mgLawn)"/><rect y="786" width="1600" height="6" fill="url(#gGold)"/>` + rangoli(800, 900, 230, ['#f0a020', '#d94f7a', '#fff1c4']);
  for (let i = 0; i < 6; i++) near += paisley(120 + i * 272, 960, .6, i % 2 ? 20 : 160, '#d9b45a');
  [[330, 850, '#f0a020'], [1270, 850, '#d94f7a'], [220, 900, '#d94f7a'], [1380, 900, '#f0a020']].forEach(([x, y, c]) =>
    near += `<rect x="${x - 70}" y="${y - 22}" width="140" height="44" rx="20" fill="${c}"/><rect x="${x - 62}" y="${y - 12}" width="124" height="5" fill="#fff3d6" opacity=".55"/><path d="M${x - 70} ${y + 4}h140" stroke="url(#gGold)" stroke-width="3"/>`);
  near += `<ellipse cx="800" cy="884" rx="96" ry="22" fill="url(#gGold)"/><ellipse cx="800" cy="879" rx="80" ry="14" fill="#f3d98c"/>` +
    [-44, -22, 0, 22, 44].map((dx, i) => `<path d="M${800 + dx - 6} 878L${800 + dx + 6} 878L${800 + dx + 2 * (i - 2)} ${846 - (i % 2) * 6}Z" fill="#4e7a3a"/><path d="M${800 + dx - 6} 878L${800 + dx + 6} 878" stroke="#d94f7a" stroke-width="2"/>`).join('');
  for (let i = 0; i < 9; i++) near += sideWrap(130 + i * 167, diya(130 + i * 167, 985, .85));
  near += petalsFloor(952, 800, 1000, ['#9fe0a8', '#f4a3b4', '#ffe1a0', '#f0a020'], 110);
  [[110, 820, 1], [1490, 820, -1]].forEach(([x, y, k]) => { for (let j = 0; j < 5; j++) near += `<path d="M${x} ${y}Q${x + k * (j - 1.6) * 90} ${y - 260} ${x + k * (j - 2) * 150} ${y - 380}Q${x + k * (j - 2) * 60} ${y - 200} ${x} ${y}Z" fill="${['#2f6b3a', '#3d7f44', '#28603a', '#4b8a4a', '#336f3c'][j]}"/>`; });
  const pal = [['#ffffff', '#e6d6cf'], ['#f4a3b4', '#c96b80'], ['#ffd23f', '#d9a400']];
  let front = `<g opacity=".97">${bush(0, 1030, 220, 953, pal)}${bush(1600, 1030, 220, 954, pal, -1)}</g>` +
    `<g class="swing-s fx-side" style="transform-origin:0 0;--dur:7s">${bush(0, -40, 150, 955, pal, -1)}</g><g class="swing-s fx-side" style="transform-origin:1600px 0;--dur:8s">${bush(1600, -40, 150, 956, pal, 1)}</g>`;
  return { sky, far, mid, near, front };
};

/* 14. Haldi — turmeric-yellow courtyard, marigold curtains, toran and brass urli */
ENV.haldiCourt = () => {
  const r = rng(960);
  let sky = `<defs><linearGradient id="hcWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe17a"/><stop offset=".6" stop-color="#ffc93a"/><stop offset="1" stop-color="#f6b021"/></linearGradient>` +
    `<radialGradient id="hcWater"><stop offset="0" stop-color="#ffd84a"/><stop offset="1" stop-color="#f0a514"/></radialGradient></defs>` +
    `<rect width="1600" height="1000" fill="url(#hcWall)"/><circle cx="800" cy="440" r="560" fill="url(#gGlow)" opacity=".75"/>` +
    `<g transform="translate(800 430)" opacity=".28">${mandala(330, '#d9861a')}</g>`;
  // far: carved alcoves with jaali
  let far = '';
  [[260, 520, 250], [1340, 520, 250], [800, 640, 380]].forEach(([cx, h, w]) => {
    far += `<path d="${archD(cx, 790, w + 34, h + 30)}" fill="#f2a72a"/><path d="${archD(cx, 790, w, h)}" fill="#f8b938"/><path d="${archD(cx, 790, w, h)}" fill="url(#pJaali)" opacity=".5"/>` +
      `<path d="${archD(cx, 790, w - 24, h - 24)}" fill="none" stroke="#fff1b0" stroke-width="2.4" opacity=".7"/>`;
  });
  [80, 530, 1070, 1520].forEach(x => far += `<rect x="${x - 18}" y="250" width="36" height="540" fill="#f0a020"/><rect x="${x - 26}" y="240" width="52" height="16" fill="#e0761a"/><rect x="${x - 26}" y="774" width="52" height="16" fill="#e0761a"/>`);
  far += `<rect y="0" width="1600" height="34" fill="#e0761a"/>` + toran(-20, 1620, 30, 26, 961);
  // mid: marigold curtains (genda ladi) framing the centre, swags and bells
  let mid = '';
  for (let x = 10; x < 1600; x += 42) {
    const d = Math.abs(x - 800) / 800; if (d < .3) continue;
    const L = 200 + Math.pow(d, 1.4) * 520 + r() * 40; let k = 0;
    mid += `<line x1="${x}" y1="0" x2="${x}" y2="${f(L)}" stroke="#9a835a" stroke-width=".8"/>`;
    for (let y = 10; y < L; y += 16, k++) { const [c, dk] = MARI[(k + x) % 3]; mid += `<circle cx="${x}" cy="${y}" r="10.5" fill="${dk}"/><circle cx="${x}" cy="${y}" r="7.4" fill="${c}" stroke="${dk}" stroke-width="4" stroke-dasharray="3.4 2.2"/>`; }
    mid += d > .8 ? rose(x, L + 4, 10, REDROSES[0]) : bell(x, L, 1.4);
  }
  mid += swag(-20, 820, 20, 150, 12) + swag(780, 1620, 20, 150, 12) + swag(480, 1120, 40, 70, 10, 'rose');
  [560, 690, 910, 1040].forEach((x, i) => mid += strandCluster(x, x + 1, 30 + 70 * Math.sin(Math.PI * (x - 480) / 640), 60, 110, 1, 'mari', 8, 962 + i));
  // near: floor, rangoli, urli with floating marigolds and diyas, kalash, haldi bowls
  let near = `<rect y="790" width="1600" height="210" fill="#f5be4c"/><rect y="786" width="1600" height="8" fill="#e0761a"/>` + rangoli(800, 930, 300, ['#e0761a', '#b3172b', '#4e7a3a']);
  near += `<ellipse cx="800" cy="900" rx="220" ry="50" fill="#8a6a22" opacity=".35"/><path d="M580 870Q590 930 800 936Q1010 930 1020 870Z" fill="url(#gGold)"/>` +
    `<ellipse cx="800" cy="870" rx="222" ry="40" fill="url(#gGold)"/><ellipse cx="800" cy="870" rx="200" ry="31" fill="url(#hcWater)"/>`;
  for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = r(); near += mari(800 + Math.cos(a) * 170 * d, 870 + Math.sin(a) * 24 * d, 9 + r() * 4, MARI[i % 3]); }
  for (let i = 0; i < 14; i++) { const x = 640 + r() * 320, y = 856 + r() * 26; near += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="4" ry="2" fill="${['#d42a45', '#ffffff', '#f4a3b4'][i % 3]}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>`; }
  near += diya(720, 868, .6) + diya(880, 872, .6) + diya(800, 862, .7);
  near += kalash(470, 900, 1) + kalash(1130, 900, 1);
  [[300, 880], [1300, 880]].forEach(([x, y]) => near += `<ellipse cx="${x}" cy="${y + 6}" rx="62" ry="14" fill="url(#gGold)"/><path d="M${x - 44} ${y}Q${x} ${y - 46} ${x + 44} ${y}Z" fill="#ffc400"/><path d="M${x - 30} ${y - 10}Q${x} ${y - 30} ${x + 22} ${y - 14}" stroke="#ffe680" stroke-width="5" fill="none"/>`);
  near += petalsFloor(963, 800, 1000, ['#ffb31a', '#ffd23f', '#ff8f1f', '#d42a45'], 120);
  [[90, 840, 1], [1510, 840, -1]].forEach(([x, y, k]) => { for (let j = 0; j < 4; j++) near += `<path d="M${x} ${y}Q${x + k * (j - 1.5) * 80} ${y - 280} ${x + k * (j - 1.5) * 140} ${y - 400}Q${x + k * (j - 1.5) * 60} ${y - 210} ${x} ${y}Z" fill="${LEAF[j]}"/>`; });
  let front = swag(-40, 800, -10, 90, 13) + swag(800, 1640, -10, 90, 13) +
    bush(0, 1040, 200, 964, [['#ffb31a', '#e07b00'], ['#ffd23f', '#d9a400'], ['#ffffff', '#e6d6cf']]) + bush(1600, 1040, 200, 965, [['#ffb31a', '#e07b00'], ['#ffd23f', '#d9a400'], ['#ffffff', '#e6d6cf']], -1);
  return { sky, far, mid, near, front };
};

export const ART = { ENV, DEFS, mandala, paisley, rng, rose, mari, diya, lantern, swag, strand, onion, ganesha: () => ART_GANESHA() };


/* =====================================================================
   15. Haldi (marigold) — themed on the family's Haldi reference pictures:
   warm turmeric walls with carved flowers, hanging yellow + orange
   marigold strings, mango leaves, turmeric roots, brass bowls of haldi
   powder, scattered petals and a little Ganesha shrine.
   ===================================================================== */
const HM_YEL = [['#ffd23f', '#d9a400'], ['#ffe066', '#e0ae0a'], ['#ffc928', '#cf9500']];
const HM_ORA = [['#ff9a1f', '#cc5f00'], ['#ffad33', '#d96d00'], ['#ff8a12', '#c25400']];
/* a ruffled marigold head (genda) */
const hmMari = (x, y, r, [c, d]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${d}"/>` +
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .72)}" fill="${c}" stroke="${d}" stroke-width="${f(r * .4)}" stroke-dasharray="${f(r * .3)} ${f(r * .2)}"/>`;
/* one hanging marigold string, a single colour like the reference */
function hmString(x, y0, L, pal, r = 10) {
  let s = `<line x1="${f(x)}" y1="${f(y0)}" x2="${f(x)}" y2="${f(y0 + L)}" stroke="#8a6a3a" stroke-width="1"/>`;
  let k = 0;
  // light single-circle heads (ruffled by a dashed stroke) keep the many strings small
  for (let y = y0 + r; y < y0 + L; y += r * 1.5, k++) { const [c, d] = pal[k % 3];
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .78)}" fill="${c}" stroke="${d}" stroke-width="${f(r * .46)}" stroke-dasharray="${f(r * .32)} ${f(r * .2)}"/>`; }
  return s + `<path d="M${f(x)} ${f(y0 + L)}l-5 16h10z" fill="#c9302c"/><circle cx="${f(x)}" cy="${f(y0 + L + 19)}" r="3" fill="url(#gGold)"/>`;
}
/* a knobbly turmeric root */
function hmRoot(x, y, s = 1, rot = 0) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})">` +
    `<path d="M-34 4C-40 -6 -30 -14 -18 -10C-8 -16 6 -14 14 -8C24 -14 38 -8 36 2C40 10 30 16 20 12C10 18 -6 16 -14 10C-24 16 -38 14 -34 4Z" fill="#b8742c"/>` +
    `<path d="M-6 -12C-10 -26 0 -34 8 -26C12 -20 8 -14 4 -12Z" fill="#a8652a"/><path d="M18 10C20 22 32 26 34 16C34 10 28 8 24 10Z" fill="#a8652a"/>` +
    `<path d="M-22 -8v14M-4 -12v24M12 -8v20M26 -6v14" stroke="#7a4a1c" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>` +
    `<path d="M-30 0C-20 -6 0 -8 30 -2" stroke="#e6a95a" stroke-width="2" fill="none" opacity=".5"/></g>`;
}
/* hanging bunch of turmeric roots tied with red thread */
function hmRootBunch(x, y0, L, seed) {
  const R = rng(seed);
  let s = sw(x, y0, sideCls(x, 'swing'), 5 + R() * 2, R() * 3) + `<path d="M${f(x)} ${f(y0)}V${f(y0 + L)}" stroke="#c9302c" stroke-width="2.4"/>`;
  for (let k = 0; k < 4; k++) s += hmRoot(x + (R() - .5) * 16, y0 + L + k * 34, .75 + R() * .25, 70 + (R() - .5) * 60);
  return s + `</g>`;
}
/* brass bowl heaped with haldi (or kumkum) powder */
function hmBowl(x, y, s = 1, powder = '#ffc21a', hi = '#ffe27a') {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">` +
    `<ellipse cx="0" cy="26" rx="60" ry="10" fill="#7a4a10" opacity=".25"/>` +
    `<path d="M-56 0Q-50 30 0 32Q50 30 56 0Z" fill="url(#gGold)"/><path d="M-50 8Q0 22 50 8" stroke="#8a6a22" stroke-width="2" fill="none" opacity=".6"/>` +
    `<path d="M-50 0Q-30 -34 0 -36Q30 -34 50 0Z" fill="${powder}"/><path d="M-26 -14Q-4 -32 18 -24" stroke="${hi}" stroke-width="6" stroke-linecap="round" fill="none"/>` +
    `<ellipse cx="0" cy="0" rx="58" ry="8" fill="none" stroke="url(#gGold)" stroke-width="4"/></g>`;
}
/* carved 8-petal flower (wall relief) */
function hmCarved(x, y, R, col = '#e39a1e', hi = '#fff0a8') {
  let s = `<g transform="translate(${f(x)} ${f(y)})" fill="none">`;
  for (let i = 0; i < 8; i++) { const a = i * 45;
    s += `<ellipse cx="0" cy="${f(-R * .55)}" rx="${f(R * .2)}" ry="${f(R * .42)}" transform="rotate(${a})" stroke="${hi}" stroke-width="${f(R * .05)}" opacity=".55"/>` +
      `<ellipse cx="1.5" cy="${f(-R * .55 + 1.5)}" rx="${f(R * .2)}" ry="${f(R * .42)}" transform="rotate(${a})" stroke="${col}" stroke-width="${f(R * .05)}"/>`; }
  return s + `<circle r="${f(R * .16)}" fill="${col}"/><circle r="${f(R * .98)}" stroke="${col}" stroke-width="${f(R * .03)}" opacity=".6"/></g>`;
}
ENV.haldiMarigold = () => {
  const r = rng(990);
  let sky = `<defs><linearGradient id="hmWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".55" stop-color="#ffcb3d"/><stop offset="1" stop-color="#f4ac26"/></linearGradient>` +
    `<linearGradient id="hmFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9a443"/><stop offset="1" stop-color="#b9732a"/></linearGradient>` +
    `<linearGradient id="hmWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4f26"/><stop offset="1" stop-color="#5a2f14"/></linearGradient></defs>` +
    `<pattern id="hmCarve" width="150" height="300" patternUnits="userSpaceOnUse" x="0" y="-60">${hmCarved(75, 75, 46)}${hmCarved(0, 225, 46)}${hmCarved(150, 225, 46)}</pattern>` +
    `<rect width="1600" height="1000" fill="url(#hmWall)"/><rect width="1600" height="800" fill="url(#hmCarve)"/><circle cx="800" cy="460" r="620" fill="url(#gGlow)" opacity=".6"/>`;
  sky +=`<g transform="translate(800 420)" opacity=".35">${mandala(300, '#d98a12')}</g>`;
  // far: carved panels, a wooden shrine table with Ganesha (right), low stool with haldi bowls (left)
  let far = '';
  [150, 560, 1040, 1450].forEach(x => far += `<rect x="${x - 22}" y="120" width="44" height="680" fill="#f2a92c" opacity=".55"/><rect x="${x - 14}" y="120" width="28" height="680" fill="none" stroke="#fff0a8" stroke-width="2" opacity=".5"/>` +
    [220, 420, 620].map(y => hmCarved(x, y, 18, '#d98a12')).join(''));
  far += `<g transform="translate(90 0)"><path d="${archD(1370, 650, 250, 330)}" fill="#e9861e"/><path d="${archD(1370, 650, 214, 300)}" fill="#f8b938"/><path d="${archD(1370, 650, 214, 300)}" fill="url(#pJaali)" opacity=".35"/>` +
    swag(1245, 1495, 350, 50, 9) + hmString(1250, 350, 290, HM_ORA, 8) + hmString(1490, 350, 290, HM_ORA, 8) +
    ART_GANESHA().replace('<svg ', '<svg x="1290" y="458" width="160" height="184" ');
  far += `<rect x="1210" y="640" width="320" height="22" rx="4" fill="url(#hmWood)"/><rect x="1225" y="662" width="290" height="70" fill="#6b3a1a"/>` +
    `<path d="M1240 676h260M1240 718h260" stroke="#c98a4a" stroke-width="2" opacity=".6"/><rect x="1232" y="732" width="20" height="70" fill="#5a2f14"/><rect x="1488" y="732" width="20" height="70" fill="#5a2f14"/>` +
    `<g class="fx-side">${diya(1236, 636, .7) + diya(1504, 636, .7)}</g>` + hmBowl(1270, 630, .38) + hmBowl(1470, 630, .38, '#d42a45', '#ff7a8a') + `</g>`;
  far += `<rect x="60" y="720" width="300" height="20" rx="4" fill="url(#hmWood)"/><rect x="76" y="740" width="18" height="60" fill="#5a2f14"/><rect x="326" y="740" width="18" height="60" fill="#5a2f14"/>` +
    hmBowl(130, 712, .7) + hmBowl(290, 712, .7, '#ff9a1f', '#ffd27a') + hmRoot(210, 708, .7, -8) + hmRoot(225, 694, .6, 20);
  far += `<rect y="0" width="1600" height="30" fill="#d9761a"/>`;
  // mid: rows of hanging marigold strings (yellow / orange), mango-leaf toran, turmeric roots
  let mid = '';
  let gi = 0;
  // Strings sway in little groups of three (one animated group instead of three);
  // groups off to the side are still on phones (fx-side).
  let grp = [], gx = [], gt = null;
  const flush = () => { if (!grp.length) return; const cx = (gx[0] + gx[gx.length - 1]) / 2;
    mid += sw(cx, 26, sideCls(cx, 'swing-s'), gt[0], gt[1]) + grp.join('') + `</g>`; grp = []; gx = []; };
  for (let x = 14; x < 1600; x += 36, gi++) {
    const d = Math.abs(x - 800) / 800; if (d < .15) { flush(); continue; }
    let L = 140 + Math.pow(d, 1.25) * 560 + r() * 70;
    if (x > 1305) L = Math.min(L, 150 + r() * 60); // keep the Ganesha shrine clear
    const pal = gi % 2 ? HM_ORA : HM_YEL;
    const t = [5 + r() * 3, r() * 5]; // same rng order as before, so the art is unchanged
    if (gx.length && fxSide(x) !== fxSide(gx[0])) flush();
    if (!grp.length) gt = t;
    grp.push(hmString(x, 26, L, pal, d > .5 ? 11 : 9.5)); gx.push(x);
    if (grp.length === 3) flush();
  }
  flush();
  mid += toran(-20, 1620, 26, 18, 991);
  [[70, 40, 140], [612, 40, 70], [988, 40, 70], [1530, 40, 140]].forEach(([x, y, L], i) => mid += hmRootBunch(x, y, L, 992 + i));
  mid += swag(-20, 820, 26, 120, 12) + swag(780, 1620, 26, 120, 12);
  // near: floor, petals, brass urli, bowls of haldi, turmeric roots, marigold heads
  let near = `<rect y="800" width="1600" height="200" fill="url(#hmFloor)"/><rect y="796" width="1600" height="8" fill="#c9661a"/>`;
  for (let x = 0; x < 1600; x += 120) near += `<path d="M${x} 804L${x - 60} 1000" stroke="#a8641e" stroke-width="1.4" opacity=".35"/>`;
  near += `<ellipse cx="800" cy="905" rx="190" ry="40" fill="#7a4a10" opacity=".25"/><path d="M620 880Q630 930 800 934Q970 930 980 880Z" fill="url(#gGold)"/>` +
    `<ellipse cx="800" cy="880" rx="182" ry="32" fill="url(#gGold)"/><ellipse cx="800" cy="880" rx="164" ry="24" fill="#ffc61a"/>`;
  for (let i = 0; i < 14; i++) { const a = r() * 6.28, dd = r(); near += hmMari(800 + Math.cos(a) * 140 * dd, 880 + Math.sin(a) * 18 * dd, 8 + r() * 4, (i % 2 ? HM_ORA : HM_YEL)[i % 3]); }
  near += diya(740, 878, .55) + diya(860, 880, .55);
  near += hmBowl(190, 900, 1.25) + hmBowl(360, 950, .95, '#ff9a1f', '#ffd27a') + hmBowl(1250, 950, .95, '#d42a45', '#ff7a8a') + hmBowl(1420, 900, 1.25);
  near += hmBowl(640, 968, .7) + hmBowl(962, 972, .7, '#ff9a1f', '#ffd27a');
  near += hmRoot(470, 960, 1, 12) + hmRoot(520, 975, .8, -20) + hmRoot(1110, 965, 1, -10) + hmRoot(1060, 982, .8, 25);
  near += petalsFloor(993, 810, 1000, ['#ffb31a', '#ffd23f', '#ff8f1f', '#ff9a1f', '#d42a45'], 160);
  for (let i = 0; i < 26; i++) { const x = r() * 1600, y = 830 + r() * 170; near += hmMari(x, y, 10 + r() * 8, (i % 2 ? HM_ORA : HM_YEL)[i % 3]); }
  // front: mango-leaf sprays in the top corners and heaps of marigolds in the bottom corners
  let front = '';
  [[0, 0, 1], [1600, 0, -1]].forEach(([x, y, k], i) => {
    front += `<g class="swing-s fx-side" style="transform-origin:${x}px ${y}px;--dur:${7 + i}s">`;
    for (let j = 0; j < 6; j++) { const a = (k > 0 ? 20 : 160) + j * 14 * k, L = 170 + j * 18, rad = a * Math.PI / 180;
      const ex = x + Math.cos(rad) * L, ey = y + Math.sin(rad) * L;
      front += `<path d="M${x} ${y}Q${f((x + ex) / 2 + 26 * k)} ${f((y + ey) / 2 - 10)} ${f(ex)} ${f(ey)}Q${f((x + ex) / 2 - 18 * k)} ${f((y + ey) / 2 + 16)} ${x} ${y}Z" fill="${LEAF[j % 5]}"/>` +
        `<path d="M${x} ${y}L${f(ex)} ${f(ey)}" stroke="#3d5a22" stroke-width="1.2" opacity=".6"/>`; }
    front += `</g>`;
  });
  [[40, 1010], [1560, 1010]].forEach(([cx, cy], i) => { const R = rng(994 + i);
    for (let j = 0; j < 24; j++) { const a = Math.PI + R() * Math.PI, dd = R() * 190; front += hmMari(cx - Math.cos(a) * dd * (i ? -1 : 1), cy + Math.sin(a) * dd * .8, 16 + R() * 12, (j % 2 ? HM_ORA : HM_YEL)[j % 3]); } });
  return { sky, far, mid, near, front };
};
