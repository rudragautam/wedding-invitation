// Shared particle canvas (petals, haldi dust, embers, gold sparks), ported from cinematic/particles.js.
export function createFX(cv) {
  const ctx = cv.getContext('2d');
  const MOBILE = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const MAX = MOBILE ? 42 : 95, DPR = Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 1.75);
  let W = 0, H = 0, S = 1, parts = [], preset = null, acc = 0, last = 0, raf = 0, enabled = true;
  const sprites = {};

  function resize() { W = innerWidth; H = innerHeight; S = Math.min(W, H) / 800 + .35;
    cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  addEventListener('resize', resize); resize();

  function sprite(kind, col) {
    const k = kind + col; if (sprites[k]) return sprites[k];
    const c = document.createElement('canvas'), z = 64; c.width = c.height = z; const g = c.getContext('2d'); g.translate(z / 2, z / 2);
    if (kind === 'petal' || kind === 'lotus') {
      const len = kind === 'lotus' ? 28 : 22, wd = kind === 'lotus' ? 11 : 14;
      const gr = g.createLinearGradient(0, -len, 0, len); gr.addColorStop(0, col); gr.addColorStop(1, shade(col, -.18));
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, -len); g.bezierCurveTo(wd, -len * .6, wd, len * .5, 0, len); g.bezierCurveTo(-wd, len * .5, -wd, -len * .6, 0, -len); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -len * .7); g.lineTo(0, len * .7); g.stroke();
    } else if (kind === 'mari') {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, -18); g.bezierCurveTo(14, -16, 14, 10, 0, 16); g.bezierCurveTo(-14, 10, -14, -16, 0, -18); g.fill();
      g.strokeStyle = shade(col, -.25); g.lineWidth = 2; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(-10, -14); g.quadraticCurveTo(0, -20, 10, -14); g.stroke();
    } else if (kind === 'leaf') {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(14, 0, 0, 24); g.quadraticCurveTo(-14, 0, 0, -24); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 20); g.stroke();
    } else { // dust / spark / ember: soft glowing dot
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, '#fff'); gr.addColorStop(.18, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(-32, -32, 64, 64);
      if (kind === 'spark') { g.strokeStyle = 'rgba(255,250,220,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-22, 0); g.lineTo(22, 0); g.moveTo(0, -22); g.lineTo(0, 22); g.stroke(); }
    }
    return sprites[k] = c;
  }
  function shade(hex, a) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const t = a < 0 ? 0 : 255, p = Math.abs(a);
    r = Math.round((t - r) * p) + r; g = Math.round((t - g) * p) + g; b = Math.round((t - b) * p) + b; return `rgb(${r},${g},${b})`; }

  const PINK = ['#f3a6b8', '#f8c9c0', '#ffffff', '#e8798f'], GOLD = ['#ffe39a', '#ffd36b', '#fff4cf'], MARI = ['#ffb31a', '#ffd23f', '#ff8f1f'];
  const PRESETS = {
    dawn: { rate: 3, mix: [['petal', PINK, .7], ['dust', GOLD, .3]], dir: 'fall' },
    petals: { rate: 3.4, mix: [['petal', PINK, 1]], dir: 'fall' },
    divine: { rate: 4, mix: [['lotus', ['#f4a3b4', '#e8779a', '#fff0f4'], .45], ['ember', ['#ffcf6b', '#ffb347'], .55]], dir: 'mixed' },
    mehndi: { rate: 3.4, mix: [['petal', ['#f4a3b4', '#ffffff', '#e8779a'], .7], ['leaf', ['#7aa04a', '#9bbd6a'], .3]], dir: 'fall' },
    haldi: { rate: 5, mix: [['mari', MARI, .55], ['dust', ['#ffd23f', '#ffc400'], .45]], dir: 'fall' },
    gold: { rate: 3.6, mix: [['spark', GOLD, 1]], dir: 'rise' },
    mehndiNight: { rate: 3, mix: [['leaf', ['#7aa04a', '#9bbd6a'], .4], ['spark', GOLD, .6]], dir: 'mixed' },
    wedding: { rate: 4, mix: [['petal', ['#d42a45', '#b8122f', '#f4a3b4', '#ffffff'], .65], ['spark', GOLD, .35]], dir: 'mixed' },
    finale: { rate: 4.6, mix: [['spark', GOLD, .55], ['petal', PINK, .45]], dir: 'mixed' },
    none: { rate: 0, mix: [], dir: 'fall' }
  };
  function pick(mix) { let t = Math.random(), a = 0; for (const m of mix) { a += m[2]; if (t <= a) return m; } return mix[mix.length - 1]; }
  function spawn(m, x, y, vx, vy) {
    const [kind, cols] = m, col = cols[Math.floor(Math.random() * cols.length)], glow = kind === 'dust' || kind === 'spark' || kind === 'ember';
    const rise = kind === 'ember' || kind === 'spark' ? true : false, dir = preset.dir === 'rise' || (preset.dir === 'mixed' && rise);
    const size = (glow ? 7 + Math.random() * 10 : 9 + Math.random() * 9) * S;
    parts.push({ kind, img: sprite(kind, col), glow, size, x: x ?? Math.random() * W, y: y ?? (dir ? H + 30 : -30),
      vx: vx ?? (Math.random() - .3) * 18 * S, vy: vy ?? (dir ? -(14 + Math.random() * 26) : 22 + Math.random() * 34) * S,
      rot: Math.random() * 6.28, vr: (Math.random() - .5) * 1.6, flip: Math.random() * 6.28, vf: 1 + Math.random() * 2.2,
      sw: Math.random() * 6.28, swa: (10 + Math.random() * 22) * S, life: 0, max: 9 + Math.random() * 8, a: glow ? .5 + Math.random() * .5 : .75 + Math.random() * .25, burst: vx != null });
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (preset && preset.rate) { acc += dt * preset.rate * (MOBILE ? .6 : 1); while (acc > 1) { acc--; if (parts.length < MAX) spawn(pick(preset.mix)); } }
    ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life += dt;
      if (p.burst) { p.vy += 40 * dt * S; p.vx *= .985; }
      p.x += (p.vx + Math.sin(p.sw + p.life * 1.3) * p.swa * .6) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.flip += p.vf * dt;
      const fade = Math.min(1, p.life * 1.5, (p.max - p.life) * .8);
      if (p.life > p.max || p.y > H + 60 || p.y < -80 || p.x < -80 || p.x > W + 80) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.a * fade * (p.glow ? .65 + .35 * Math.sin(p.life * 4 + p.sw) : 1));
      ctx.globalCompositeOperation = p.glow ? 'lighter' : 'source-over';
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); if (!p.glow) ctx.scale(Math.cos(p.flip), 1);
      ctx.drawImage(p.img, -p.size, -p.size, p.size * 2, p.size * 2); ctx.restore();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (!preset.rate && !parts.length) { cancelAnimationFrame(raf); raf = 0; }
  }
  function run() { if (!raf && enabled && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else run(); }; document.addEventListener('visibilitychange', onVis);

  preset = PRESETS.none;
  const api = {
    set(name) { if (!enabled) return; const p = PRESETS[name] || PRESETS.none; if (p === preset) return; preset = p; run(); },
    burst(x, y, n, name) { if (!enabled) return; const p = PRESETS[name] || preset; if (!p || !p.mix.length) return; const keep = preset; preset = p;
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (90 + Math.random() * 260) * S; spawn(pick(p.mix), x, y, Math.cos(a) * v, Math.sin(a) * v - 120 * S); }
      preset = keep || p; run(); },
    disable() { enabled = false; preset = PRESETS.none; parts = []; ctx.clearRect(0, 0, W, H); },
    destroy() { cancelAnimationFrame(raf); raf = 0; removeEventListener('resize', resize); document.removeEventListener('visibilitychange', onVis); }
  };
  return api;
}
