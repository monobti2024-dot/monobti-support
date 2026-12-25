var App = (() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s); const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const chk = (t) => t.replace(/\[\[(.+?)\]\]/g, '$1');

const store = { s: { view: 2 } };
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const visit = { from: '', draft: {}, path: [], step: 0 };

const root = document.documentElement; const wear = () => { Stage.boot(store.s.view); if (!Stage.three) store.s.view = 1; root.dataset.look = store.s.view; };
const SLOW = 85; function pace() { const L = []; let last = 0; const t0 = performance.now(); const tick = (t) => { if (!Stage.three) return; const run = !document.hidden && Stage.e.state().busy; if (run && last) L.push(t - last); last = run ? t : 0; if (L.length > 17) { const q = L.slice(4).sort((a, b) => a - b); if (q[q.length >> 1] > SLOW) { store.s.view = 1; wear(); } return; } if (t - t0 < 25000) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }

const SHORT = /(^|[\s(«])((?:в|у|і|й|з|із|зі|на|до|за|не|та|по|чи|що|як|це|про|від|для|або|ні|а|ще|№)) (?=\S)/giu;
function tidy(el) { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const L = []; while (w.nextNode()) if (!/^(SCRIPT|STYLE|TEXTAREA)$/.test(w.currentNode.parentNode.nodeName)) L.push(w.currentNode); for (const n of L) { const t = n.data.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(SHORT, '$1$2\u00a0').replace(SHORT, '$1$2\u00a0').replace(/(\d) (?=(м²|грн|км|дн|год|хв))/g, '$1\u00a0'); if (t !== n.data) n.data = t; } }

const NAV = [['', 'Головна'], ['shema-namiriv-zabudovi', 'Схема намірів забудови'], ['vigotovlennya-proektu', 'Проєкт'], ['tehnichnij-pasport', 'Техпаспорт на дім'], ['tehnichnij-pasport-na-kvartiru', 'Техпаспорт на квартиру'], ['vartist-poslug', 'Ціни'], ['yak-pracyuyemo', 'Як ми працюємо'], ['plan', 'План із MonoБТІ'], ['inshi-poslugi', 'Інші послуги'], ['kontakti', 'Контакти']];
function menu() {
  const m = $('#menu');
  m.innerHTML = `<div class="wrap"><div class="top"><a class="logo" href="#"><span>Mono<b>БТІ</b></span></a><button class="ico" data-close aria-label="Закрити меню">${Pages.ic('close', 26)}</button></div><ul>${NAV.map(([h, t]) => `<li><a href="#${h}"${h === route().name ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul>
    <a class="btn" href="#zayavka">Залишити заявку</a></div>`;
  tidy(m); if (m.showModal) m.showModal(); else m.setAttribute('open', ''); if (!Stage.calm() && m.animate) $$('li a', m).forEach((a, i) => a.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 320, delay: i * 26, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'backwards' }));
}
const shut = () => { const m = $('#menu'); if (m.close) m.close(); else m.removeAttribute('open'); };
$('#menu').addEventListener('click', (e) => { const m = e.currentTarget; if (e.target.closest('[data-close], a') || e.target === m) shut(); });

let watch = null;
function bar(page) {
  const b = $('#bar'); watch?.disconnect(); watch = null; const on = page.bar !== false; document.body.classList.toggle('hasbar', on); root.classList.toggle('hasbar', on); b.classList.remove('on'); if (!on) { b.innerHTML = ''; return; }
  const d = page.order ?? { text: 'Залишити заявку', href: '#zayavka' }; b.innerHTML = `<a class="call" href="tel:${DATA.PHONE.tel}" aria-label="Подзвонити">${Pages.ic('phone', 24)}</a><a class="btn"${d.id ? ` data-order="${d.id}"` : ''} href="${d.href}">${d.text}</a>`;
  const seen = new Set(); watch = new IntersectionObserver((L) => { for (const e of L) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); const deep = scrollY > 240; b.classList.toggle('on', deep && !seen.size); }, { threshold: 0.4 });
  $$('[data-cta], .foot-all .tel').forEach((q) => watch.observe(q)); const again = () => b.classList.toggle('on', scrollY > 240 && !seen.size); addEventListener('scroll', again, { passive: true }); const was = watch.disconnect.bind(watch); watch.disconnect = () => { removeEventListener('scroll', again); was(); };
}

const other = new Set(DATA.OTHER.flatMap(([, L]) => L.map(([k]) => k)));
function route() {
  let raw = ''; try { raw = decodeURIComponent(location.hash.slice(1)); } catch { raw = ''; } if (raw === 'z-monobti') return { name: 'tehnichnij-pasport' };
  if (own(Pages.all, raw)) return { name: raw }; if (own(DATA.OLD, raw)) return { name: DATA.OLD[raw], old: raw }; if (other.has(raw)) return { name: 'inshi-poslugi', item: raw, old: raw }; return { name: '' };
}
let leave = null; let last = null; let link = false; const here = () => route().name; const spots = new Map(); const open = (h) => { link = true; location.hash = h; };
function sweep(main, back) {
  if (Stage.calm() || !main.animate) return; const W = innerWidth; const T = 640; const L = $$('.words > *, .tool, .box, .panel, .say, .view > .seg, .view > .road, .home .road, .slide, .sheet > .wrap, .mist > .wrap, .band > .wrap, .foot-all > .wrap', main);
  for (const el of L) { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) continue; const a = Math.max(0, r.left / W); const w = Math.min(1, r.width / W); el.animate([{ clipPath: back ? 'inset(-14px -14px -14px 100%)' : 'inset(-14px 100% -14px -14px)' }, { clipPath: 'inset(-14px -14px -14px -14px)' }], { duration: Math.max(180, T * w), delay: T * (back ? Math.max(0, 1 - a - w) : a), easing: 'linear', fill: 'backwards' }); }
  $('.sweep')?.remove(); const b = document.createElement('div'); b.className = 'sweep'; document.body.append(b); const X = [`translateX(${-30}px)`, `translateX(${W + 10}px)`]; if (back) X.reverse(); const m = b.animate([{ transform: X[0] }, { transform: X[1] }], { duration: T, easing: 'linear' }); m.onfinish = m.oncancel = () => b.remove(); setTimeout(() => b.remove(), T + 400);
}
let ray = null; function lower(main) {
  ray?.disconnect(); ray = null; if (Stage.calm() || !main.animate || !window.IntersectionObserver) return; const all = $$('.sheet .sec, .sheet .rows, .sheet .wrap > .narrow, .mist .go, .band .words, .band .show, .band .do', main); const L = all.filter((el) => !all.some((q) => q !== el && q.contains(el)) && el.getBoundingClientRect().top > innerHeight - 20); if (!L.length) return;
  ray = new IntersectionObserver((E) => { for (const e of E) { if (!e.isIntersecting) continue; ray.unobserve(e.target); const w = e.target.clientWidth; e.target.animate([{ clipPath: 'inset(-14px 100% -14px -14px)' }, { clipPath: 'inset(-14px -14px -14px -14px)' }], { duration: 520, easing: 'cubic-bezier(.3,.1,.4,1)' }); const i = document.createElement('i'); i.className = 'ray'; e.target.append(i); const m = i.animate([{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${w}px)`, opacity: 0.2 }], { duration: 520, easing: 'cubic-bezier(.3,.1,.4,1)' }); m.onfinish = m.oncancel = () => i.remove(); setTimeout(() => i.remove(), 900); } }, { rootMargin: '0px 0px 30px 0px' }); L.forEach((el) => ray.observe(el));
}
function show(first, back) {
  const r = route(); const page = Pages.all[r.name]; if (last && last.name !== 'zayavka' && last.name !== 'konfidencijnist') visit.from = last.name; if (last) spots.set(last.key, scrollY);
  if (!first) Stage.hold(); leave?.(); leave = null; const p = page.make(r); const main = $('#main'); main.innerHTML = p.html; tidy(main); document.title = p.title ? `${p.title} — МОНО-БТІ` : 'МОНО-БТІ'; const undo = page.mount?.(main, r); leave = () => { undo?.(); };
  bar({ ...page, ...p }); const key = location.hash; scrollTo({ top: back && spots.has(key) ? spots.get(key) : 0, behavior: 'instant' }); last = { name: r.name, key };
  lower(main); if (!first) { Stage.land(); sweep(main, back); const h = $('h1', main); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  if (r.item) $(`[data-item="${r.item}"]`, main)?.scrollIntoView({ block: 'center' });
}
const again = (focus, still) => { const y = scrollY; const r = route(); Stage.hold(); leave?.(); const page = Pages.all[r.name]; const p = page.make(r); const main = $('#main'); main.innerHTML = p.html; tidy(main); let undo = null; const go = () => { undo = page.mount?.(main, r); }; if (still) Stage.quietly(go); else go(); leave = () => undo?.(); bar({ ...page, ...p }); scrollTo({ top: y, behavior: 'instant' }); Stage.land(); if (!still) lower(main); if (focus) { const f = $(focus, main); if (f) { if (f.tabIndex < 0) f.tabIndex = -1; f.focus({ preventScroll: true }); } } };
addEventListener('hashchange', () => { if ($('#menu').hasAttribute('open')) shut(); const back = !link; link = false; show(false, back); });
document.addEventListener('click', (e) => { if (e.target.closest('[data-menu]')) { menu(); return; } const a = e.target.closest('a[href^="#"]'); if (!a) return; if (a.getAttribute('href') === '#' && location.hash) { e.preventDefault(); open(''); } else if (a.hash === location.hash || (a.getAttribute('href') === '#' && !location.hash)) { e.preventDefault(); if ($('#menu').hasAttribute('open')) shut(); if (location.hash) show(); else scrollTo({ top: 0, behavior: Stage.calm() ? 'instant' : 'smooth' }); } else link = true; });
function start() {
  try { history.scrollRestoration = 'manual'; } catch { /* браузер вирішить сам */ }
  wear(); show(true); pace();
}
return { $, $$, esc, chk, store, visit, tidy, again, open, here, start, NAV };
})();
App.start();
