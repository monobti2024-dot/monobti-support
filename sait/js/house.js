var House = (() => {
'use strict';
const C = Math.cos(Math.PI / 6); const LEN = 14; const EAVE = 3.3; const RIDGE = 6.8; const CUT = 0.9; const LIFT = 6.4;
const SX0 = -2.4; const SX1 = 16.2; const SY0 = -1.8; const SY1 = 10.8; const ROLL = 1.05; // аркуш і сувій
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);
const uk = (v, n = 1) => v.toFixed(n).replace('.', ',');

const GLOW = { // 1: об'єм. Бронзові стіни, ребра світяться, аркуш із сувоєм
  bloom: 0.62, roll: true, volume: true,
  sheet: ['#2A2C42', '#0B1124'], sheetEdge: '#F0B97F', grid: 'rgba(242,190,134,.13)', frame: 'rgba(242,190,134,.40)', pool: '196,122,74', poolA: 0.36, patch: '246,176,110', patchA: 0.42,
  wallL: ['#A9744B', '#3A2727', '#231A22'], wallR: ['#8A5D3E', '#30222A', '#1F1923'], top: '#D69B66', rim: '#FFE2B4', fine: 'rgba(255,220,170,.35)', floor: '#14162A', warm: 'rgba(250,184,116,.34)', hot: 'rgba(255,206,142,.62)', area: '#FFEFD6', name: '#E2BE95', win: '#4A3428',
  brickL: ['#A9744B', '#3F2B29'], brickR: ['#8A5D3E', '#2B2026'], mortar: 'rgba(255,220,168,.34)', hole: '#0A1126', base: ['#3E2D2B', '#1D1822', '#2B2431'], wood: '#DDA26C', wood2: '#8F6040',
  bodyR: ['#4B383A', '#191A2C'], bodyL: ['#5C4440', '#1D1B2B'], door: ['#B27A4C', '#3A2622'], knob: '#FFF3D8', frameW: '#D9A06B', glass: '#F5B76C', glass2: '#FFDDA6', bar: '#9A6538', shadeE: 'rgba(5,8,20,.34)',
  cut: '#D9A06B', inSide: ['#D99F69', '#74482F'], inFloor: '#5A3A2A', fL: '#8A5B3B', fR: '#5E3D2B', fT: '#C08B5C',
  roof: ['#10182D', '#33293A'], roofB: '#090F20', seam: 'rgba(242,190,134,.17)', trim: '#EDB67E', chL: ['#B57C4F', '#4A3230'], chR: ['#8F6040', '#33242A'], chT: '#E8B27A',
  line: '#FFD9A4', ghost: 'rgba(255,205,150,.06)', ghostR: 'rgba(255,205,150,.035)', schemeF: 'rgba(242,180,110,.10)', schemeH: 'rgba(255,214,160,.38)', schemeC: '#FFDCA8', dim: 'rgba(244,196,142,.8)', dimT: '#FFE9C8',
  pin: '#0A1228', pinT: '#FFE9C8', ring: '#F0B97F', pinOn: '#F6C88F', pinOnT: '#1B0F05',
};
const LOOKS = { 1: GLOW };

const WALLS = [[0, 14, 0, 0.4], [13.6, 14, 0, 8], [0, 0.4, 0, 8], [0, 9.55, 7.6, 8], [10.55, 14, 7.6, 8],
  [0.4, 3.2, 4.2, 4.35], [4, 6.6, 4.2, 4.35], [7.4, 9.5, 4.2, 4.35], [10.2, 11.6, 4.2, 4.35], [12.3, 13.6, 4.2, 4.35],
  [4.6, 4.75, 0.4, 4.2], [8.4, 8.55, 0.4, 4.2], [10.65, 10.8, 0.4, 4.2],
  [6, 6.15, 4.35, 5], [6, 6.15, 6.6, 7.6], [9.1, 9.25, 4.35, 5.2], [9.1, 9.25, 6.1, 7.6], [11, 11.15, 4.35, 5], [11, 11.15, 5.8, 7.6]];
const WINDOWS = [[1.2, 2.6], [3.7, 5.1], [6.7, 8.3], [11.6, 13.1]]; // на фасаді, y = 8
const GABLE = [[1.4, 3], [5.2, 6.8]]; // на торці, x = 0
const WINPLAN = [...WINDOWS.map(([a, b]) => [a, b, 7.6, 8]), ...GABLE.map(([a, b]) => [0, 0.4, a, b]), [1.6, 3.2, 0, 0.4], [5.8, 7.2, 0, 0.4], [9.2, 10, 0, 0.4], [11.6, 12.8, 0, 0.4], [13.6, 14, 1.6, 3], [13.6, 14, 5.4, 6.8]];
const ROOMS = [['Спальня', 0.4, 4.6, 0.4, 4.2], ['Дитяча', 4.75, 8.4, 0.4, 4.2], ['Санвузол', 8.55, 10.65, 0.4, 4.2], ['Комора', 10.8, 13.6, 0.4, 4.2],
  ['Вітальня', 0.4, 6, 4.35, 7.6], ['Кухня', 6.15, 9.1, 4.35, 7.6], ['Хол', 9.25, 11, 4.35, 7.6], ['Кабінет', 11.15, 13.6, 4.35, 7.6]]
  .map(([name, x0, x1, y0, y1]) => ({ name, x0, x1, y0, y1, dy: y0 < 1 ? 0.3 : 0, area: Math.round((x1 - x0) * (y1 - y0) * 10 + 1e-6) / 10 }));
const TOTAL = Math.round(ROOMS.reduce((s, r) => s + r.area, 0) * 10) / 10;

function cellGrid(walls, windows) {
  const xs = [...new Set(walls.concat(windows).flatMap((w) => [w[0], w[1]]))].sort((a, b) => a - b); const ys = [...new Set(walls.concat(windows).flatMap((w) => [w[2], w[3]]))].sort((a, b) => a - b);
  const has = (L, x, y) => L.some((w) => x > w[0] && x < w[1] && y > w[2] && y < w[3]); const cell = [];
  for (let i = 0; i < xs.length - 1; i += 1) { cell.push([]); for (let j = 0; j < ys.length - 1; j += 1) { const x = (xs[i] + xs[i + 1]) / 2; const y = (ys[j] + ys[j + 1]) / 2; cell[i].push(has(walls, x, y) ? (has(windows, x, y) ? 2 : 1) : 0); } }
  return { xs, ys, cell };
}
function gridOf(walls, windows, h) { const q = cellGrid(walls, windows); return faces(q.xs, q.ys, q.cell, h); }
function faces(xs, ys, cell, h) {
  const nx = xs.length - 1; const ny = ys.length - 1; const out = { list: [], top: [], glass: [], rim: [], h, x0: xs[0], x1: xs[nx], y0: ys[0], y1: ys[ny] }; const at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny ? 0 : cell[i][j]);
  for (let i = nx - 1; i >= 0; i -= 1) { let from = -1; for (let j = 0; j <= ny; j += 1) { const on = at(i, j) && !at(i - 1, j); if (on && from < 0) from = j; if (!on && from >= 0) { out.list.push([0, i === 0, [[xs[i], ys[from], 0], [xs[i], ys[j], 0], [xs[i], ys[j], h], [xs[i], ys[from], h]], i, from]); from = -1; } } }
  for (let j = 0; j < ny; j += 1) { let from = -1; for (let i = 0; i <= nx; i += 1) { const on = at(i, j) && !at(i, j + 1); if (on && from < 0) from = i; if (!on && from >= 0) { out.list.push([1, j === ny - 1, [[xs[from], ys[j + 1], 0], [xs[i], ys[j + 1], 0], [xs[i], ys[j + 1], h], [xs[from], ys[j + 1], h]], from, j]); from = -1; } } }
  const far = (q) => { const p = q[2]; return (p[0][0] + p[1][0]) / 2 - (p[0][1] + p[1][1]) / 2; }; out.list.sort((a, b) => far(b) - far(a));
  for (let i = nx - 1; i >= 0; i -= 1) for (let j = 0; j < ny; j += 1) {
    if (!cell[i][j]) continue; const [a, b, c, d] = [xs[i], xs[i + 1], ys[j], ys[j + 1]]; (cell[i][j] === 2 ? out.glass : out.top).push([[a, c, h], [b, c, h], [b, d, h], [a, d, h]]);
    if (!at(i - 1, j)) out.rim.push([[a, c, h], [a, d, h]]); if (!at(i + 1, j)) out.rim.push([[b, c, h], [b, d, h]]); if (!at(i, j - 1)) out.rim.push([[a, c, h], [b, c, h]]); if (!at(i, j + 1)) out.rim.push([[a, d, h], [b, d, h]]);
  }
  return out;
}
const OPEN = gridOf(WALLS, WINPLAN, CUT);

function brush(g) {
  const P = { k: 13, ox: 0, oy: 0 }; const X = (x, y) => P.ox + (x + y) * C * P.k; const Y = (x, y, z = 0) => P.oy + ((y - x) * 0.5 - z) * P.k;
  const trace = (pts, close = true) => { pts.forEach((q, i) => { if (i) g.lineTo(X(q[0], q[1]), Y(q[0], q[1], q[2])); else g.moveTo(X(q[0], q[1]), Y(q[0], q[1], q[2])); }); if (close) g.closePath(); };
  P.X = X; P.Y = Y;
  P.ink = (fill, a, b, top) => { if (typeof fill === 'string') return fill; const p = [X(a[0], a[1]), Y(...a)]; const e = [X(b[0], b[1]) - p[0], Y(...b) - p[1]]; const u = [X(top[0], top[1]) - p[0], Y(...top) - p[1]]; const L = e[0] * e[0] + e[1] * e[1] || 1; const s = (u[0] * e[0] + u[1] * e[1]) / L; const n = [u[0] - s * e[0], u[1] - s * e[1]]; if (Math.hypot(...n) < 0.01) return fill[0]; const G = g.createLinearGradient(p[0] + n[0], p[1] + n[1], p[0], p[1]); fill.forEach((c, i) => G.addColorStop(i / (fill.length - 1), c)); return G; };
  P.face = (pts, fill, stroke, w = 1) => { g.beginPath(); trace(pts); if (fill) { g.fillStyle = P.ink(fill, pts[0], pts[1], pts.at(-1)); g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(); } };
  P.faces = (list, fill, stroke, w = 0.6) => { g.beginPath(); for (const q of list) trace(q); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(); } };
  P.lines = (segs, color, w = 1, dash) => { if (!segs.length) return; g.beginPath(); for (const s of segs) trace(s, false); g.strokeStyle = color; g.lineWidth = w; if (dash) g.setLineDash(dash); g.stroke(); if (dash) g.setLineDash([]); };
  P.clip = (pts, fn) => { g.save(); g.beginPath(); trace(pts); g.clip(); fn(); g.restore(); };
  P.box = (x0, x1, y0, y1, z0, z1, L, R, T, edge, w) => { P.face([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], L); P.face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], R); P.face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], T); if (edge) P.lines([[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z1]], [[x0, y1, z0], [x0, y1, z1]]], edge, w); };
  P.fade = (a, fn) => { if (a <= 0.004) return; const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, a); fn(); g.globalAlpha = was; };
  P.ground = (fn, z = 0) => { g.save(); g.transform(C * P.k, -0.5 * P.k, C * P.k, 0.5 * P.k, P.ox, P.oy - z * P.k); fn(); g.restore(); };
  P.pool = (x, y, rx, ry, rgb, a) => P.ground(() => { g.translate(x, y); g.scale(rx, ry); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(${rgb},${a})`); r.addColorStop(0.45, `rgba(${rgb},${a * 0.42})`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); });
  P.flat = (x, y, z, text, size, color, along = 'x', weight = 600) => { g.save(); g.translate(X(x, y), Y(x, y, z)); if (along === 'x') g.transform(C, -0.5, C, 0.5, 0, 0); else g.transform(C, 0.5, -C, 0.5, 0, 0); g.font = `${weight} ${size}px Montserrat, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, 0, 0); g.restore(); };
  return P;
}
const glow = (() => {
  const L = [0, 1, 2, 3, 4].map(() => { const c = document.createElement('canvas'); return [c, c.getContext('2d')]; });
  return (g, cv, amount) => {
    if (!amount) return; const far = cv.width > 1000 ? 5 : 4;
    for (let i = 0; i < far; i += 1) {
      const [c, x] = L[i]; const w = Math.max(2, Math.round(cv.width / (2 << i))); const h = Math.max(2, Math.round(cv.height / (2 << i))); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } x.globalAlpha = 1; x.globalCompositeOperation = 'copy'; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(i ? L[i - 1][0] : cv, 0, 0, w, h);
      if (!i) { x.globalCompositeOperation = 'destination-in'; x.drawImage(c, 0, 0); x.globalCompositeOperation = 'multiply'; x.drawImage(c, 0, 0); x.drawImage(c, 0, 0); } // лишається тільки найсвітліше
    }
    for (let i = far - 2; i >= 1; i -= 1) { const [c, x] = L[i]; x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.62; x.drawImage(L[i + 1][0], 0, 0, c.width, c.height); x.globalAlpha = 1; }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = amount; g.drawImage(L[1][0], 0, 0, cv.width, cv.height); g.restore();
  };
})();

function paper(P, g, S, x0, x1, y0, y1, o = {}) {
  const R = o.r ?? 0.8; const arc = (cx, cy, a) => Array.from({ length: 7 }, (_, i) => [cx + R * Math.cos(a + (i * Math.PI) / 12), cy + R * Math.sin(a + (i * Math.PI) / 12), 0]); const rolled = S.roll && o.roll !== false;
  const edge = [...(rolled ? [[x0, y0, 0]] : arc(x0 + R, y0 + R, Math.PI)), ...arc(x1 - R, y0 + R, -Math.PI / 2), ...arc(x1 - R, y1 - R, 0), ...(rolled ? [[x0, y1, 0]] : arc(x0 + R, y1 - R, Math.PI / 2))];
  g.beginPath(); edge.forEach(([x, y], i) => (i ? g.lineTo(P.X(x, y), P.Y(x, y)) : g.moveTo(P.X(x, y), P.Y(x, y)))); g.closePath(); const G = g.createLinearGradient(P.X(x0, y1), P.Y(x0, y1), P.X(x1, y0), P.Y(x1, y0)); G.addColorStop(0, S.sheet[0]); G.addColorStop(0.55, S.sheet[1]); G.addColorStop(1, S.sheet[0]); g.fillStyle = G; g.fill();
  const L = []; const st = o.step ?? 2; for (let x = Math.ceil((x0 + 0.5) / st) * st; x < x1 - 0.3; x += st) L.push([[x, y0, 0], [x, y1, 0]]); for (let y = Math.ceil((y0 + 0.5) / st) * st; y < y1 - 0.3; y += st) L.push([[x0, y, 0], [x1, y, 0]]); P.lines(L, S.grid, 0.8);
  const m = o.frame ?? 0.75; P.lines([[[x0, y0 + m, 0], [x1, y0 + m, 0]], [[x0, y1 - m, 0], [x1, y1 - m, 0]], [[x1 - m, y0, 0], [x1 - m, y1, 0]], ...(rolled ? [] : [[[x0 + m, y0, 0], [x0 + m, y1, 0]]])], S.frame, 0.8);
  P.lines([rolled ? edge : [...edge, edge[0]]], S.sheetEdge, Math.max(1.2, P.k * 0.095));
}
function rollUp(P, g, S, x, y0, y1, r) {
  const at = (t, y, q = 1) => [P.X(x + r * q * Math.cos(t), y), P.Y(x + r * q * Math.cos(t), y, r + r * q * Math.sin(t))]; const arc = (from, to, y, q) => Array.from({ length: 25 }, (_, i) => at(from + ((to - from) * i) / 24, y, q)); const go = (L, open) => { g.beginPath(); L.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); if (!open) g.closePath(); };
  const a = Math.PI / 4; const b = a + Math.PI; go([...arc(a, b, y0), ...arc(b, a, y1)]); const p = at(a, y0); const q = at(b, y0); const d = [C, 0.5]; const v = [q[0] - p[0], q[1] - p[1]]; const s = (v[0] * d[0] + v[1] * d[1]) / (d[0] * d[0] + d[1] * d[1]); const n = [v[0] - s * d[0], v[1] - s * d[1]];
  const G = g.createLinearGradient(p[0], p[1], p[0] + n[0], p[1] + n[1]); [[0, '#0A1022'], [0.16, '#232A45'], [0.3, '#8D6144'], [0.4, '#3A3140'], [0.62, '#10172C'], [0.86, '#2E2530'], [1, '#A87347']].forEach(([o, c]) => G.addColorStop(o, c)); g.fillStyle = G; g.fill();
  const w = Math.max(1.2, P.k * 0.1); g.strokeStyle = S.sheetEdge; g.lineWidth = w * 0.7; go(arc(a, b, y0), true); g.stroke(); g.globalAlpha *= 0.55; go([at(a, y0), at(a, y1)], true); g.stroke(); go([at(b, y0), at(b, y1)], true); g.stroke(); g.globalAlpha /= 0.55;
  go(arc(0, Math.PI * 2, y1)); g.fillStyle = '#050A18'; g.fill(); g.strokeStyle = S.rim; g.lineWidth = w * 1.15; g.stroke(); go(arc(-0.9, Math.PI * 1.62, y1, 0.8), true); g.strokeStyle = S.sheetEdge; g.lineWidth = w * 0.7; g.stroke();
}

function rooms(P, g, S, G, o = {}) {
  const base = [[G.x0, G.y0, 0.02], [G.x1, G.y0, 0.02], [G.x1, G.y1, 0.02], [G.x0, G.y1, 0.02]]; P.faces([base], S.floor); const h = o.h ?? G.h; const up = (q) => (h === G.h ? q : q.map(([x, y, z]) => [x, y, z ? h : 0]));
  for (const r of o.rooms ?? []) { const cells = (r.cells ?? [[r.x0, r.x1, r.y0, r.y1]]).map(([a, b, c, d]) => [[a, c, 0.02], [b, c, 0.02], [b, d, 0.02], [a, d, 0.02]]); if (S.volume) for (const cell of cells) P.clip(cell, () => { g.save(); const cx = P.X((r.x0 + r.x1) / 2, r.y0 + 0.4); const cy = P.Y((r.x0 + r.x1) / 2, r.y0 + 0.4); const R = Math.max(r.x1 - r.x0, r.y1 - r.y0) * P.k * 0.8; g.translate(cx, cy); g.scale(1, 0.62); const q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, S.warm); q.addColorStop(1, 'rgba(250,184,116,0)'); g.fillStyle = q; g.fillRect(-R, -R, R * 2, R * 2); g.restore(); }); if (o.hot != null && (r.id ?? r.name) === o.hot) for (const cell of cells) P.face(cell, S.hot); }
  for (const [side, , q] of G.list) P.face(up(q), side ? S.wallR : S.wallL, S.volume ? null : S.fine, 0.8);
  P.faces(G.top.map(up), S.top, S.top, 0.6); P.faces(G.glass.map(up), S.win, S.win, 0.6); P.lines(G.rim.map(up), S.rim, Math.max(0.9, P.k * (S.volume ? 0.085 : 0.06)));
  if (o.rooms && o.text !== 0) o.later.push(() => P.fade(o.text ?? 1, () => { for (const r of o.rooms) {
    const w = r.x1 - r.x0; const d = r.y1 - r.y0; const along = w >= d * 0.95 ? 'x' : 'y'; const [run, deep] = along === 'x' ? [w, d] : [d, w]; const cx = (r.x0 + r.x1) / 2; const cy = (r.y0 + r.y1) / 2 + (r.dy ?? 0); const words = r.text ?? uk(r.area); const size = Math.min(P.k * (o.size ?? 1.2), (P.k * run) / (words.length * 0.66 + 0.5), (P.k * deep) / 1.35);
    const named = o.names && deep > 1.7 && (P.k * run) / (r.name.length * 0.62 + 0.6) >= 8.5; const at = (off, text, px, color, weight) => (along === 'x' ? P.flat(cx, cy + off, G.h, text, px, color, 'x', weight) : P.flat(cx - off, cy, G.h, text, px, color, 'y', weight));
    if (named) { const small = Math.min(size * 0.66, (P.k * run) / (r.name.length * 0.62 + 0.6)); at((-size / P.k) * 0.52, r.name, small, S.name, 500); at((size / P.k) * 0.42, words, size, S.area, 700); } else at(0, words, size, S.area, 700);
  } }));
}

function scene(cv) {
  const g = cv.getContext('2d'); const P = brush(g); let S = GLOW; let W = 0; let H = 0; let raf = 0; let alive = true;
  const v = { b: [0, 3, 6, 9], lift: 0, pins: 1, scan: 0 }; let on = 1; let hot = null; let later = [];

  function scheme(a, b) {
    if (b - a < 0.02) return; const r = [[a, 0, 0], [b, 0, 0], [b, 8, 0], [a, 8, 0]]; P.face(r, S.schemeF);
    P.clip(r, () => { const L = []; for (let x = Math.floor((a - 8) / 0.7) * 0.7; x < b; x += 0.7) L.push([[x, 0, 0], [x + 8, 8, 0]]); P.lines(L, S.schemeH, Math.max(0.8, P.k * 0.05)); });
    const L = [[[b, 0, 0], [a, 0, 0]], [[a, 8, 0], [b, 8, 0]]]; if (a < 0.05) L.push([[a, 0, 0], [a, 8, 0]]); if (b > 13.95) L.push([[b, 0, 0], [b, 8, 0]]); P.lines(L, S.schemeC, Math.max(1.8, P.k * 0.14), [P.k * 0.46, P.k * 0.3]);
    const z = EAVE; const air = ['rgba(255,190,118,0)', 'rgba(255,190,118,.40)']; const wall = (p, q, k = 1) => P.fade(k, () => P.face([[...p, 0], [...q, 0], [...q, z], [...p, z]], air)); const slope = (y) => RIDGE - Math.abs(y - 4) * ((RIDGE - 2.95) / 4.4); g.save(); g.globalCompositeOperation = 'lighter';
    wall([a, 0], [b, 0], 0.75); if (b > 13.95) wall([b, 0], [b, 8], 0.7); if (a < 0.05) wall([a, 0], [a, 8]); wall([a, 8], [b, 8]);
    for (const s of [-1, 1]) P.face([[a, 4 + s * 4.4, slope(4 + s * 4.4)], [b, 4 + s * 4.4, slope(4 + s * 4.4)], [b, 4, RIDGE], [a, 4, RIDGE]], s > 0 ? 'rgba(255,190,118,.10)' : 'rgba(255,190,118,.05)'); const w = Math.max(1, P.k * 0.075); const R = 'rgba(255,214,160,.85)'; const ends = [a < 0.05 ? a : null, b > 13.95 ? b : null].filter((x) => x !== null);
    P.lines([[[a, 4, RIDGE], [b, 4, RIDGE]], [[a, 8.4, slope(8.4)], [b, 8.4, slope(8.4)]], ...ends.flatMap((x) => [[[x, -0.4, slope(-0.4)], [x, 4, RIDGE], [x, 8.4, slope(8.4)]]])], R, w); P.lines([[[a, -0.4, slope(-0.4)], [b, -0.4, slope(-0.4)]], ...ends.flatMap((x) => [0, 8].map((y) => [[x, y, 0], [x, y, slope(y)]]))], 'rgba(255,206,146,.5)', w * 0.8); g.restore();
  }
  function dims(full) {
    const w = Math.max(1, P.k * 0.07); const t = 0.26; const tick = (x, y) => [[x - t, y + t, 0], [x + t, y - t, 0]]; const size = P.k * 0.86;
    P.fade(full, () => { P.lines([[[0, 8, 0], [0, 9.5, 0]], [[14, 8, 0], [14, 9.5, 0]], [[0, 9.3, 0], [14, 9.3, 0]], [[14, 0, 0], [15.3, 0, 0]], [[14, 8, 0], [15.3, 8, 0]], [[15.1, 0, 0], [15.1, 8, 0]]], S.dim, w); P.lines([tick(0, 9.3), tick(14, 9.3), tick(15.1, 0), tick(15.1, 8)], S.dim, w * 1.8); });
    if (full > 0.02) later.push(() => P.fade(full, () => { P.flat(7, 9.95, 0, '14,00', size, S.dimT, 'x'); P.flat(14.55, 4, 0, '8,00', size * 0.92, S.dimT, 'y'); }));
  }

  function project(a, b) {
    if (b - a < 0.02) return; const w = Math.max(1, P.k * 0.082); const c = S.line; const z = EAVE; const inside = (x) => x > a + 0.02 && x < b - 0.02;
    P.face([[a, 0, 0], [b, 0, 0], [b, 8, 0], [a, 8, 0]], S.ghost);
    const plan = [[[a, 0.35, 0], [b, 0.35, 0]], [[a, 7.65, 0], [b, 7.65, 0]], [[a, 4.2, 0], [b, 4.2, 0]], [[a, 4.35, 0], [b, 4.35, 0]], [[a + 0.35, 0, 0], [a + 0.35, 8, 0]]];
    for (const [x, y0, y1] of [[4.6, 0.35, 4.2], [8.4, 0.35, 4.2], [10.65, 0.35, 4.2], [6, 4.35, 7.65], [9.1, 4.35, 7.65], [11, 4.35, 7.65]]) if (inside(x) && inside(x + 0.15)) plan.push([[x, y0, 0], [x, y1, 0]], [[x + 0.15, y0, 0], [x + 0.15, y1, 0]]);
    for (const [x, y] of [[3.2, 4.35], [6.6, 4.35], [11.6, 4.35]]) if (inside(x) && inside(x + 0.85)) plan.push([[x, y, 0], ...Array.from({ length: 10 }, (_, i) => [x + 0.85 * Math.sin((i * Math.PI) / 18), y + 0.85 * Math.cos((i * Math.PI) / 18), 0])]);
    P.fade(0.5, () => P.lines(plan, c, w * 0.7));
    P.face([[a, 0, 0], [b, 0, 0], [b, 0, z], [a, 0, z]], S.ghostR); P.fade(0.5, () => { P.lines([[[a, 0, 0], [b, 0, 0], [b, 0, z], [a, 0, z], [a, 0, 0]]], c, w * 0.7); if (b > 13.95) P.lines([[[b, 0, 0], [b, 8, 0], [b, 8, z], [b, 0, z]]], c, w * 0.7); });
    P.face([[a, 0, 0], [a, 8, 0], [a, 8, z], [a, 0, z]], S.ghost, c, w);
    for (const [y0, y1] of GABLE) { P.face([[a, y0, 0.95], [a, y1, 0.95], [a, y1, 2.45], [a, y0, 2.45]], null, c, w * 0.8); P.lines([[[a, (y0 + y1) / 2, 0.95], [a, (y0 + y1) / 2, 2.45]]], c, w * 0.6); }
    P.face([[a, 8, 0], [b, 8, 0], [b, 8, z], [a, 8, z]], S.ghostR, c, w);
    P.clip([[a, 8, 0], [b, 8, 0], [b, 8, z], [a, 8, z]], () => { for (const [x0, x1] of WINDOWS) { P.face([[x0, 8, 0.95], [x1, 8, 0.95], [x1, 8, 2.45], [x0, 8, 2.45]], null, c, w * 0.8); P.lines([[[(x0 + x1) / 2, 8, 0.95], [(x0 + x1) / 2, 8, 2.45]]], c, w * 0.6); } P.face([[9.55, 8, 0], [10.55, 8, 0], [10.55, 8, 2.35], [9.55, 8, 2.35]], null, c, w * 0.8); });
    const full = clamp((b - a - 4) / 7); P.fade(1 - full, () => P.lines([[[a, 4, RIDGE], [Math.min(b + 1, 14), 4, RIDGE]], [[a, -0.4, 2.95], [a, 4, RIDGE], [a, 8.4, 2.95]]], c, w * 0.9, [P.k * 0.38, P.k * 0.3]));
    P.fade(full, () => {
      P.face([[a, 0, z], [a, 4, RIDGE], [a, 8, z]], S.ghost, c, w); P.fade(0.6, () => P.face([[a, 4, RIDGE], [b, 4, RIDGE], [b, -0.4, 2.95], [a, -0.4, 2.95]], null, c, w * 0.7));
      P.face([[a, 4, RIDGE], [b, 4, RIDGE], [b, 8.4, 2.95], [a, 8.4, 2.95]], S.ghost, c, w * 1.25); const L = []; for (let x = a + 0.7; x < b - 0.1; x += 0.7) L.push([[x, 4, RIDGE], [x, 8.4, 2.95]]); P.fade(0.32, () => P.lines(L, c, w * 0.6));
      P.face([[a, 3.3, 4.1], [a, 4.7, 4.1], [a, 4.7, 5.3], [a, 3.3, 5.3]], null, c, w * 0.8);
    });
  }

  function profile(a, b, top) { const s = []; for (let i = 0; ; i += 1) { const x = a + 0.75 * i; if (x >= b - 0.01) break; const z = Math.min(top, 0.9 + 0.6 * i); if (z >= top) { s.push([x, b, top]); break; } s.push([x, Math.min(b, x + 0.75), z]); } return s; }
  function courses(at, u0, u1, z1, along) { const L = []; const q = (u, z) => (along === 'x' ? [u, at, z] : [at, u, z]); for (let i = 0, z = 0.16; z < z1; i += 1, z += 0.32) { L.push([q(u0, z), q(u1, z)]); for (let u = Math.ceil(u0 / 0.8) * 0.8 + (i % 2 ? 0.4 : 0); u < u1; u += 0.8) L.push([q(u, z), q(u, Math.min(z + 0.32, z1))]); } return L; }
  const thin = () => Math.max(0.6, P.k * 0.045); const rimW = () => Math.max(0.9, P.k * (S.volume ? 0.08 : 0.06));
  function brickWall(a, b, y0, y1, top, holes) {
    const s = profile(a, b, top); if (!s.length) return; const f = [[a, y1, 0]]; for (const [x0, x1, z] of s) f.push([x0, y1, z], [x1, y1, z]); f.push([b, y1, 0]); g.save(); P.clip(f, () => { P.face([[a, y1, 0], [b, y1, 0], [b, y1, top], [a, y1, top]], S.brickR); P.lines(courses(y1, a, b, top, 'x'), S.mortar, thin()); for (const [x0, x1, z0, z1] of holes) P.face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], S.hole, S.rim, rimW()); }); g.restore();
    let low = 0; const rim = []; for (const [x0, x1, z] of s) { P.face([[x0, y0, low], [x0, y1, low], [x0, y1, z], [x0, y0, z]], S.brickL); P.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], S.top); rim.push([[x0, y1, low], [x0, y1, z], [x1, y1, z], [x1, y0, z], [x0, y0, z], [x0, y1, z]]); low = z; } P.lines(rim, S.rim, rimW());
  }
  function build(a, b) {
    if (b - a < 0.02) return; const ww = Math.max(1.3, P.k * 0.145); P.box(a, b, 0, 8, 0, 0.16, ...S.base, S.fine, 0.8); P.pool((a + b) / 2, 4, (b - a) / 2 + 0.5, 4, S.patch, S.patchA * 0.28);
    if (b > 13.95) { P.box(13.6, 14, 0.4, 7.6, 0.16, 3, S.brickL, S.brickR, S.top); P.lines(courses(13.6, 0.4, 7.6, 3, 'y'), S.mortar, thin()); }
    brickWall(a, b, 0, 0.4, 3, [[1.6, 3.2, 0.95, 2.3], [5.8, 7.2, 0.95, 2.3], [11.6, 12.8, 0.95, 2.3]].filter((h) => h[0] > a + 2.4));
    const parts = [[4.6, 4.75, 0.4, 4.2], [8.4, 8.55, 0.4, 4.2], [10.65, 10.8, 0.4, 4.2], [6, 6.15, 4.35, 7.6], [9.1, 9.25, 4.35, 7.6], [11, 11.15, 4.35, 7.6]].filter(([x0, x1]) => x0 > a + 0.9 && x1 < b - 0.1);
    const long = [[a + 0.5, a + 1.3, 0.9], [a + 2.1, b - 0.02, 1.8]].filter(([x0, x1]) => x1 > x0 && x1 <= b); const all = [...(b - a > 5 ? parts : []).map(([x0, x1, y0, y1]) => [x0, x1, y0, y1, 0.16 + 0.8 * clamp((b - a - 5) / 5)]), ...long.map(([x0, x1, z]) => [x0, x1, 4.2, 4.35, b - a > 5 ? Math.min(z, 0.9) : z])];
    const back = all.filter((q) => q[2] < 4.2).sort((p, q) => q[0] - p[0]); const mid = all.filter((q) => q[2] === 4.2).sort((p, q) => q[0] - p[0]); const front = all.filter((q) => q[2] > 4.2).sort((p, q) => q[0] - p[0]); for (const q of [...back, ...mid, ...front]) P.box(...q.slice(0, 4), 0.16, q[4], S.brickL, S.brickR, S.top, S.rim, rimW());
    const R = []; for (let x = a + 1.3; x < b - 0.25; x += 0.85) R.push(x);
    if (R.length) P.lines([[[R[0], 0.2, 3.2], [b, 0.2, 3.2]], [[R[0], 0.2, 1.5], [R[0], 0.2, 3.2]], ...R.map((x) => [[x, -0.4, 2.95], [x, 4, 6.75]])], S.wood2, ww);
    brickWall(a, b, 7.6, 8, 3, [...WINDOWS.map(([x0, x1]) => [x0, x1, 0.95, 2.4]), [9.55, 10.55, 0, 2.3]].filter((h) => h[0] > a + 1.9));
    if (R.length) P.lines([[[R[0], 7.8, 3.2], [b, 7.8, 3.2]], [[R[0], 7.8, 1.5], [R[0], 7.8, 3.2]], ...R.map((x) => [[x, 4, 6.75], [x, 8.4, 2.95]]), [[R[0] - 0.3, 4, 6.7], [b, 4, 6.7]]], S.wood, ww);
    P.fade(1 - a / 0.6, () => { P.box(0, 0.4, 0.4, 7.6, 0, 0.9, S.brickL, S.brickR, S.top, S.rim, rimW()); P.lines(courses(0, 0, 8, 0.9, 'y'), S.mortar, thin()); });
  }

  function pane(x0, x1, y, z0, z1, side) {
    const q = side === 'x' ? (u, z) => [u, y, z] : (u, z) => [y, u, z]; const f = 0.09; P.face([q(x0 - f, z0 - f), q(x1 + f, z0 - f), q(x1 + f, z1 + f), q(x0 - f, z1 + f)], S.frameW); P.face([q(x0, z0), q(x1, z0), q(x1, z1), q(x0, z1)], S.glass);
    P.face([q(x0, z0), q(x0 + (x1 - x0) * 0.55, z0), q(x0 + (x1 - x0) * 0.2, z1), q(x0, z1)], S.glass2); const n = x1 - x0 > 1.45 ? 2 : 1; P.lines(Array.from({ length: n }, (_, i) => { const u = x0 + ((x1 - x0) * (i + 1)) / (n + 1); return [q(u, z0), q(u, z1)]; }), S.bar, Math.max(1, P.k * 0.085));
  }
  function section(a) { // розріз із кімнатами
    const G = [[a, 0, 0], [a, 8, 0], [a, 8, EAVE], [a, 4, RIDGE], [a, 0, EAVE]]; P.face(G, S.cut); const d = Math.min(5, 14 - a); const e = Math.max(0.8, P.k * 0.06);
    for (const [y0, y1, bed] of [[0.4, 4.1, 1], [4.35, 7.6, 0]]) {
      const o = [[a, y0, 0.2], [a, y1, 0.2], [a, y1, 2.95], [a, y0, 2.95]];
      P.clip(o, () => { P.face([[a, y0, 0.2], [a + d, y0, 0.2], [a + d, y0, 2.95], [a, y0, 2.95]], S.inSide); P.face([[a, y0, 0.2], [a + d, y0, 0.2], [a + d, y1, 0.2], [a, y1, 0.2]], S.inFloor); P.pool(a + 1.2, (y0 + y1) / 2, 2.4, 1.9, S.patch, S.patchA * 0.8);
        if (bed) { P.box(a + 0.3, a + 2, 0.75, 2.2, 0.2, 0.75, S.fL, S.fR, S.fT); P.box(a + 1.3, a + 2, 0.75, 2.2, 0.75, 1, S.fL, S.fR, S.fT); } else { P.box(a + 0.35, a + 1.2, 5.2, 6.7, 0.85, 0.95, S.fL, S.fR, S.fT); P.lines([[[a + 0.4, 5.25, 0.2], [a + 0.4, 5.25, 0.85]], [[a + 0.4, 6.65, 0.2], [a + 0.4, 6.65, 0.85]]], S.fL, 1.4); } });
      P.lines([[...o, o[0]]], S.rim, e);
    }
    const o = [[a, 0.75, 3.3], [a, 4, 6.15], [a, 7.25, 3.3]]; P.clip(o, () => { P.face([[a, 0, 3.3], [a + d, 0, 3.3], [a + d, 8, 3.3], [a, 8, 3.3]], S.inFloor); P.face([[a, 0.75, 3.3], [a + d, 0.75, 3.3], [a + d, 4, 6.15], [a, 4, 6.15]], S.inSide[1]); P.box(a + 0.3, a + 1.6, 2.9, 4.3, 3.3, 3.7, S.fL, S.fR, S.fT); }); P.lines([[...o, o[0]], [...G, G[0]]], S.rim, e);
  }
  const slope = (y) => RIDGE - (y - 4) * 0.875;
  function body(a, top) { // стіни дому до висоти top
    const front = [[a, 8, 0], [14, 8, 0], [14, 8, top], [a, 8, top]]; P.clip(front, () => { P.face([[a, 8, 0], [14, 8, 0], [14, 8, EAVE], [a, 8, EAVE]], S.bodyR); P.face([[9.55, 8, 0.15], [10.55, 8, 0.15], [10.55, 8, 2.35], [9.55, 8, 2.35]], S.door, S.rim, rimW() * 0.8); P.lines([[[10.35, 8, 1.15], [10.35, 8, 1.35]]], S.knob, Math.max(1.4, P.k * 0.11)); for (const [x0, x1] of WINDOWS) pane(x0, x1, 8, 0.95, 2.45, 'x'); P.face([[a, 8, 2.75], [14, 8, 2.75], [14, 8, EAVE], [a, 8, EAVE]], S.shadeE); }); P.lines([[[a, 8, 0], [14, 8, 0], [14, 8, top]]], S.fine, 1);
    if (a > 0.01) section(a);
    P.fade(1 - a / 0.9, () => { const peak = top >= EAVE; const G = [[a, 0, 0], [a, 8, 0], [a, 8, Math.min(top, EAVE)], ...(peak ? [[a, 4, RIDGE]] : []), [a, 0, Math.min(top, EAVE)]]; P.clip(G, () => { P.face([[a, 0, 0], [a, 8, 0], [a, 8, RIDGE], [a, 0, RIDGE]], S.bodyL); for (const [y0, y1] of GABLE) pane(y0, y1, a, 0.95, 2.45, 'y'); pane(3.35, 4.65, a, 4, 5.2, 'y'); }); P.lines([[...G, G[0]]], S.rim, rimW()); });
  }
  function roof(a, dz) {
    const u = (L) => L.map(([x, y, z]) => [x, y, z + dz]); const w = Math.max(1.3, P.k * (S.volume ? 0.13 : 0.085)); P.face(u([[a, -0.4, 2.95], [14.4, -0.4, 2.95], [14.4, 4, RIDGE], [a, 4, RIDGE]]), S.roofB); if (dz) P.lines([u([[a, 4, RIDGE], [a, -0.4, 2.95], [14.4, -0.4, 2.95], [14.4, 4, RIDGE]])], S.sheetEdge, w * 0.6);
    const r = u([[a, 8.4, 2.95], [14.4, 8.4, 2.95], [14.4, 4, RIDGE], [a, 4, RIDGE]]); P.face(r, S.roof); const L = []; for (let x = 13.8; x > a + 0.05; x -= 0.6) L.push(u([[x, 4, RIDGE], [x, 8.4, 2.95]])); P.lines(L, S.seam, Math.max(0.8, P.k * 0.055));
    P.clip(r, () => { for (const x of [2.2, 6.2, 10.3]) { P.face(u([[x, 6.7, slope(6.7)], [x + 1, 6.7, slope(6.7)], [x + 1, 5.5, slope(5.5)], [x, 5.5, slope(5.5)]]), S.frameW); P.face(u([[x + 0.1, 6.58, slope(6.58)], [x + 0.9, 6.58, slope(6.58)], [x + 0.9, 5.62, slope(5.62)], [x + 0.1, 5.62, slope(5.62)]]), dz > 1 ? S.roofB : S.glass); } });
    P.face(u([[a, 8.4, 2.73], [14.4, 8.4, 2.73], [14.4, 8.4, 2.95], [a, 8.4, 2.95]]), S.trim); P.lines([u([[a, 4, RIDGE], [14.4, 4, RIDGE], [14.4, 8.4, 2.95]])], S.sheetEdge, w * 0.75); P.lines([u([[a, 8.4, 2.95], [14.4, 8.4, 2.95]])], S.rim, w * 0.8);
    for (const s of [-1, 1]) P.face(u([[a, 4 + s * 4.4, 2.73], [a, 4 + s * 4.4, 2.95], [a, 4, RIDGE], [a, 4, 6.48]]), S.trim); P.lines([u([[a, -0.4, 2.95], [a, 4, RIDGE], [a, 8.4, 2.95]])], S.rim, w * 0.8);
    if (a < 12.5) { const [y0, y1] = [4.5, 5.2]; P.face(u([[12.6, y0, slope(y0)], [12.6, y1, slope(y1)], [12.6, y1, 7.75], [12.6, y0, 7.75]]), S.chL); P.face(u([[12.6, y1, slope(y1)], [13.3, y1, slope(y1)], [13.3, y1, 7.75], [12.6, y1, 7.75]]), S.chR); P.box(12.55, 13.35, 4.45, 5.25, 7.75 + dz, 7.9 + dz, S.trim, S.trim, S.chT, S.rim, w * 0.6); P.lines([u([[12.6, y1, slope(y1)], [12.6, y1, 7.75]])], S.rim, w * 0.5); }
  }
  function spill(a, k) { P.fade(k, () => P.ground(() => { for (const [x0, x1, l] of [...WINDOWS.map(([p, q]) => [p, q, 1.9]), [9.55, 10.55, 1.5]]) { if (x0 < a) continue; const q = g.createLinearGradient(0, 8, 0, 8 + l); q.addColorStop(0, `rgba(${S.patch},${S.patchA})`); q.addColorStop(1, `rgba(${S.patch},0)`); g.fillStyle = q; g.beginPath(); g.moveTo(x0, 8.02); g.lineTo(x1, 8.02); g.lineTo(x1 + 0.25, 8 + l); g.lineTo(x0 - 0.25, 8 + l); g.fill(); } })); }
  function done(a) {
    if (a > 13.95) return; const l = v.lift; spill(a, 1 - clamp(l * 2.2)); if (S.volume) P.pool((a + 14) / 2, 8.6, (14 - a) / 2 + 0.6, 2.1, S.patch, S.patchA * 0.55);
    if (l <= 0.001) { body(a, EAVE); roof(a, 0); return; }
    const top = EAVE - (EAVE - CUT) * ease(clamp(l / 0.45)); if (top > CUT + 0.01) body(0, top); else rooms(P, g, S, OPEN, { rooms: ROOMS, hot, text: clamp((l - 0.5) / 0.4), later }); roof(0, l * LIFT);
  }

  function draw() {
    if (!alive || !W) return; g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.lineJoin = 'round'; g.lineCap = 'round'; later = [];
    const wide = W > 460 ? 29.6 : 28.4; const k0 = Math.min(W / wide, H / 21); const k1 = Math.min(W / wide, H / 27.4); const l = ease(v.lift); P.k = k0 + (k1 - k0) * l; const left = S.roll ? 5.25 : 4.2; const span = (left + 27) * C; P.ox = (W - span * P.k) / 2 + left * C * P.k; P.oy = H - 7.7 * P.k - Math.max(0, H - (19.9 + 7 * l) * P.k) * 0.5;
    const [b1, b2, b3, b4] = v.b;
    paper(P, g, S, SX0, SX1, SY0, SY1);
    scheme(b1, b2); P.fade(clamp((14 - b1) / 3), () => dims(clamp((b2 - b1 - 6) / 7))); done(b4); build(b3, b4); project(b2, b3); if (S.roll) rollUp(P, g, S, SX0, SY0, SY1, ROLL);
    glow(g, cv, S.bloom); if (v.scan > 0.02) beam(); g.globalCompositeOperation = 'destination-over'; // відблиски на столі: позаду всього
    if (S.volume) { P.pool(5.4, 11.7, 7.6, 1.8, S.pool, S.poolA * (0.5 + 0.5 * clamp((14 - b3) / 9))); P.pool(-3.1, 6.2, 1.5, 5.4, S.pool, S.poolA * 0.7); } else P.pool(7, 6.4, 13, 9, S.pool, S.poolA);
    g.globalCompositeOperation = 'source-over'; later.forEach((f) => f());
    P.fade(v.pins, () => { SPOTS.forEach(([x, y], i) => { const X = P.X(x, y); const Y = P.Y(x, y); const r = Math.max(10.5, P.k * 0.85); const lit = on === i + 1; g.strokeStyle = S.ring; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - r * 1.4); g.stroke(); g.beginPath(); g.arc(X, Y - r * 2.2, r, 0, 7); g.fillStyle = lit ? S.pinOn : S.pin; g.fill(); g.strokeStyle = S.ring; g.lineWidth = 1.6; g.stroke(); g.fillStyle = lit ? S.pinOnT : S.pinT; g.font = `700 ${r * 1.1}px Montserrat, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, X, Y - r * 2.16); }); });
  }

  function beam() {
    const a = v.scan; g.save(); g.globalCompositeOperation = 'lighter';
    for (const x of new Set(v.b.filter((q) => q > 0.05 && q < 13.95))) { const p = [[x, SY0], [x, SY1]].map(([m, n]) => [P.X(m, n), P.Y(m, n)]); const top = 7.4 * P.k; const G = g.createLinearGradient(0, (p[0][1] + p[1][1]) / 2, 0, (p[0][1] + p[1][1]) / 2 - top); G.addColorStop(0, `rgba(255,205,150,${0.2 * a})`); G.addColorStop(0.5, `rgba(255,205,150,${0.05 * a})`); G.addColorStop(1, 'rgba(255,205,150,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(...p[0]); g.lineTo(...p[1]); g.lineTo(p[1][0], p[1][1] - top); g.lineTo(p[0][0], p[0][1] - top); g.fill(); for (const [w, c] of [[9, 0.1], [4, 0.24], [1.5, 0.95]]) { g.strokeStyle = `rgba(255,226,184,${c * a})`; g.lineWidth = w * Math.max(0.8, P.k / 14); g.beginPath(); g.moveTo(...p[0]); g.lineTo(...p[1]); g.stroke(); } }
    g.restore();
  }

  const SPOTS = [[1.4, 9.7], [4.5, 9.7], [8.3, 9.9], [12.4, 9.9]];
  const AIM = { plot: [[14, 14, 14, 14], 0, 0], all: [[0, 3, 6, 9], 0, 1], 1: [[0, 14, 14, 14], 0, 0], 2: [[0, 0, 14, 14], 0, 0], 3: [[0, 0, 0, 14], 0, 0], 4: [[0, 0, 0, 0], 1, 0], closed: [[0, 0, 0, 0], 0, 0] };
  const res = (moving) => { const d = Math.min(moving ? 2 : 3, window.devicePixelRatio || 1); const w = Math.round(W * d); const h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden;
  const put = (b, l, p, moving) => { v.scan = moving ? 0.8 : 0; v.b = [...b]; v.lift = l; v.pins = p; if (W) res(moving); draw(); };
  function go(name, ms = 1250) {
    cancelAnimationFrame(raf); const [B, L, N] = AIM[name]; if (name >= 1 && name <= 4) on = Number(name); if (name === 'all') on = 1; if (still() || !ms) { put(B, L, N); return Promise.resolve(); }
    const from = { b: [...v.b], l: v.lift, p: v.pins }; const up = L > from.l; const down = L < from.l; const moved = B.map((x, i) => (Math.abs(x - from.b[i]) > 0.01 ? i : -1)).filter((i) => i >= 0); const grow = moved.length && B[moved[0]] < from.b[moved[0]]; const order = grow ? moved : [...moved].reverse();
    const T = ms * (1 + 0.32 * Math.max(0, moved.length - 1)) * (up || down ? 1.35 : 1); const [bs, be, ls, le] = up ? [0, moved.length ? 0.66 : 0, moved.length ? 0.58 : 0, 1] : down ? [0.34, 1, 0, 0.44] : [0, 1, 0, 1]; const lag = order.length > 1 ? 0.45 / (order.length - 1) : 0; const span = order.length > 1 ? 0.55 : 1; const t0 = performance.now();
    return new Promise((ok) => { const tick = (now) => { const t = clamp((now - t0) / T); const bt = be > bs ? clamp((t - bs) / (be - bs)) : 1; v.b = from.b.map((x, i) => { const n = order.indexOf(i); return n < 0 ? B[i] : x + (B[i] - x) * ease(clamp((bt - n * lag) / span)); }); v.lift = from.l + (L - from.l) * ease(clamp((t - ls) / (le - ls))); v.pins = from.p + (N - from.p) * clamp(N > from.p ? (t - 0.7) / 0.3 : t / 0.18); v.scan = moved.length && t < 1 ? Math.sin(clamp(bt) * Math.PI) ** 0.5 : 0; res(t < 1); draw(); if (t < 1 && alive) raf = requestAnimationFrame(tick); else ok(); }; raf = requestAnimationFrame(tick); });
  }
  function scrub(t) { cancelAnimationFrame(raf); on = Math.round(t); put([0, 14 * (1 - clamp(t - 1)), 14 * (1 - clamp(t - 2)), 14 * (1 - clamp((t - 3) / 0.72))], ease(clamp((t - 3.72) / 0.28)), 0, true); }
  function split(x) { cancelAnimationFrame(raf); const m = clamp(x, 0, LEN); put([0, 0, m, m], 0, 0); clearTimeout(split.t); v.scan = 0.6; draw(); split.t = setTimeout(() => { v.scan = 0; if (alive) draw(); }, 260); }
  function mark(name) { hot = name; draw(); }
  function hit(px, py) { const d = SPOTS.map(([x, y]) => Math.hypot(P.X(x, y) - px, (P.Y(x, y) - 24 - py) * 0.6)); const n = d.indexOf(Math.min(...d)); return d[n] < 90 ? n + 1 : 0; }
  function look(n) { S = LOOKS[n] ?? GLOW; draw(); }
  function size() { const r = cv.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; const d = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(W * d); cv.height = Math.round(H * d); draw(); }
  const ro = new ResizeObserver(size); ro.observe(cv); size(); document.fonts?.ready.then(() => alive && draw());
  return { go, scrub, split, mark, hit, look, size, stop() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); cv.width = 0; cv.height = 0; }, state: () => ({ b: [...v.b], lift: v.lift, pins: v.pins }) };
}

function plan(cv, geo, look, o = {}) {
  const g = cv.getContext('2d'); const P = brush(g); const S = LOOKS[look] ?? GLOW; const r = cv.getBoundingClientRect(); if (!r.width) return; const d = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height); g.lineJoin = 'round'; g.lineCap = 'round';
  const big = Math.max(geo.xs.at(-1) - geo.xs[0], geo.ys.at(-1) - geo.ys[0]) / 10; const G = faces(geo.xs, geo.ys, geo.cell, (geo.h ?? CUT) * Math.max(1, big * 0.8)); const w = G.x1 - G.x0; const h = G.y1 - G.y0; const pad = (o.pad ?? 1.05) * Math.max(0.7, big); const wide = (w + h + pad * 4) * C; const tall = (w + h + pad * 4) / 2 + G.h + 1; P.k = Math.min(r.width / (wide * 1.07), r.height / tall); P.ox = r.width / 2 - ((G.x0 + G.x1) / 2 + (G.y0 + G.y1) / 2) * C * P.k; P.oy = r.height / 2 - (((G.y0 + G.y1) / 2 - (G.x0 + G.x1) / 2) * 0.5 - G.h * 0.35) * P.k; const later = [];
  paper(P, g, S, G.x0 - pad, G.x1 + pad, G.y0 - pad, G.y1 + pad, { roll: false, r: pad * 0.55, step: Math.max(1, Math.round(big)), frame: pad * 0.42 });
  rooms(P, g, S, G, { rooms: geo.rooms, hot: o.hot, names: true, size: (o.size ?? 0.8) * Math.max(1, big * 0.9), later }); glow(g, cv, S.bloom); if (S.volume) { g.globalCompositeOperation = 'destination-over'; P.pool((G.x0 + G.x1) / 2 - w * 0.12, G.y1 + pad * 1.35, w * 0.6, pad * 1.2, S.pool, S.poolA); g.globalCompositeOperation = 'source-over'; } later.forEach((f) => f());
}
return { scene, plan, gridOf, cellGrid, faces, ROOMS, TOTAL, uk, K: { WALLS, WINDOWS, GABLE, WINPLAN, ROOMS, SX0, SX1, SY0, SY1, ROLL, EAVE, RIDGE, CUT } };
})();
