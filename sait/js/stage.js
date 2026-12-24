var Stage = (() => {
'use strict';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)); const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches; const make = (tag, cls) => { const e = document.createElement(tag); e.className = cls; return e; };
const box = make('div', 'live'); let eng = null; let kind = 0; let now = null; let from = null;

const SAME = { site: 1, land: 'plot', road: 1, gap: 1, nets: 1, plan: 4, face: 'closed', cut: 3, draft: 2, rolled: 'plot', town: 'closed', dark: 'closed' };
function drawn() {
  const cv = make('canvas', 'cv'); const pl = make('canvas', 'pl'); box.append(cv, pl); const sc = House.scene(cv); let geo = null; let hot = null; let flat = false; const paint = () => { if (flat && geo) House.plan(pl, geo, 1, { hot }); };
  const show = (on) => { flat = on; box.classList.toggle('flat', on); if (on) paint(); }; const ro = new ResizeObserver(paint); ro.observe(pl); document.fonts?.ready.then(paint); const nil = () => {}; let tm = 0;
  return { three: false, go(n, ms) { show(false); return sc.go(SAME[n] ?? n, ms); }, to(g, ms) { if (g === 'flat') { show(true); return Promise.resolve(); } show(false); return sc.go(SAME[g] ?? g, ms); }, row(t, ms) { return this.to(t < 0.5 ? 'flat' : t < 1.5 ? 'closed' : 2, ms); }, grow(k, ms) { show(false); return sc.go(['plot', 1, 2, 3, 'closed'][Math.round(clamp(k) * 4)], ms); },
    scrub(t) { show(false); sc.scrub(t); }, split(x) { show(false); sc.split(x); }, mark(n) { hot = n; if (flat) paint(); else sc.mark(n); }, hit: (x, y) => sc.hit(x, y), pick: () => null, setPlan(g) { geo = g; if (geo && flat) paint(); }, cutTo(m) { this.split(m); }, at: () => [0, 0], set onframe(f) { /* намальованому дому це не потрібно */ }, measure: nil, light: nil, ring: nil, shine: nil, zoom: nil, place: () => null, gaps: () => null, onHouse: () => false, later(ms, f) { clearTimeout(tm); tm = setTimeout(f, ms); }, turn: null,
    size() { sc.size(); paint(); }, state: () => ({ ...sc.state(), flat, hot }), stop() { clearTimeout(tm); ro.disconnect(); sc.stop(); cv.remove(); pl.remove(); box.classList.remove('flat'); } };
}
function solid() {
  const cv = make('canvas', 'cv'); box.append(cv); let e = null; const fall = () => { cv.remove(); box.querySelectorAll('.over').forEach((x) => x.remove()); };
  try { e = Glow3D.stage(cv, { reset: () => { e?.stop(); fall(); eng = null; boot(kind, true); } }); } catch (err) { console.warn('3D', err.message); e = null; } if (!e) { fall(); return null; }
  const to = e.to; e.to = (g, ms, how) => to(g === 'flat' ? e.flatShot() : g, ms, how); const row = Glow3D.row; e.row = (t, ms, how) => to(row(t), ms, how); return e;
}
function boot(n, force) { if (kind === n && eng && !force) return; const old = eng; const had = [...box.children]; if (old) { old.stop(); had.forEach((x) => x.remove()); } kind = n; eng = (n === 2 && Glow3D.ok() && solid()) || drawn(); if (now) { now.set?.(eng); eng.size(); now.paint(eng, 0); } }

let g = null; let quiet = 0; const at = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
box.addEventListener('pointerdown', (e) => { if (!now || e.button) return; g = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, lx: e.clientX, t: e.timeStamp, v: 0 }; if (now.drag === 'turn' && eng.turn) eng.turn.hold(); });
box.addEventListener('pointermove', (e) => {
  if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x; if (!g.on) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return; g.on = true; g.lx = e.clientX; try { box.setPointerCapture(g.id); } catch { /* палець уже відпустили */ } box.classList.add('held'); now.start?.(eng); }
  const step = e.clientX - g.lx; const dt = Math.max(1, e.timeStamp - g.t); g.v = 0.7 * g.v + 0.3 * ((step / dt) * 1000); g.lx = e.clientX; g.t = e.timeStamp; if (now.drag === 'turn' && eng.turn) { eng.turn.by(step); now.turned?.(); } else now.move?.(eng, dx, box.clientWidth, e);
});
const end = (e) => { if (!g || e.pointerId !== g.id) return; const q = g; g = null; box.classList.remove('held'); if (now?.drag === 'turn' && eng.turn) eng.turn.free(q.on ? q.v : 0); if (q.on) { quiet = performance.now(); if (now?.drag !== 'turn' || !eng.turn) now?.end?.(eng, q.lx - q.x, box.clientWidth, q.v); } };
box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
box.addEventListener('click', (e) => { if (!now || performance.now() - quiet < 300) return; now.tap?.(eng, ...at(e)); });

let still = false; const quietly = (f) => { still = true; try { f(); } finally { still = false; } };
function hold() { from = box.isConnected ? box.getBoundingClientRect() : null; if (from && (from.bottom < 40 || from.top > innerHeight)) from = null; }
function take(slot, client) {
  now?.drop?.(); now = client; box.setAttribute('role', 'img'); box.setAttribute('aria-label', client.label ?? 'Дім'); slot.prepend(box); if (!eng) boot(App.store.s.view); eng.size(true); eng.onframe = null; eng.turn?.lean(0); client.set?.(eng); client.paint(eng, still ? 0 : client.ms ?? 1100);
  return { get e() { return eng; }, get three() { return eng.three; }, leave() { if (now === client) { eng.onframe = null; eng.avoid = null; now = null; g = null; box.classList.remove('held'); } } };
}
addEventListener('scroll', () => { if (!box.isConnected || !eng?.turn || calm()) return; const r = box.getBoundingClientRect(); if (r.bottom < -60) return; eng.turn.lean(Math.sin(clamp(scrollY / 900, 0, 3) * 1.2) * 0.42); }, { passive: true });
const park = () => { box.remove(); };
function land() { const a = from; from = null; if (!a || !box.isConnected || calm() || !box.animate) return; const b = box.getBoundingClientRect(); const dx = a.left + a.width / 2 - b.left - b.width / 2; const dy = a.top + a.height / 2 - b.top - b.height / 2; if (Math.abs(dx) + Math.abs(dy) < 2) return; box.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.3,.7,.2,1)' }); }
return { take, hold, land, park, boot, calm, quietly, get e() { return eng; }, get three() { return !!eng?.three; } };
})();
