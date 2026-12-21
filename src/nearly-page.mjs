// Nearly page: the pebble in 3D, a scan felt through the hand, and the parts pulled apart.
import { view, turnable } from './nearly.mjs';

const { calm, scrub, clamp, lerp, seg, smooth, $$ } = window.M;
const $ = (s, r = document) => r.querySelector(s);
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
const mount = (el, opts) => {
  if (!gl) { el.classList.add('no-gl'); return null; }
  try { return view($('canvas', el), { auto: !calm, ...opts }); } catch { el.classList.add('no-gl'); return null; }
};

/* ---------- hero: run a short scan and feel it ---------- */
const hero = $('[data-ny-hero]');
if (hero) {
  const v = mount(hero, { yaw: -.55 });
  const n = $('.brh__n', hero), unit = $('.brh__u', hero), say = $('.brh__say', hero), btn = $('.brh__go', hero);
  const st = { fill: 0, breathe: 1, left: 210 };
  const paint = () => { n.textContent = mmss(st.left); if (v) { v.s.fill = st.fill; v.s.breathe = st.breathe; } };
  const line = (t, mode) => { say.textContent = t; hero.dataset.state = mode; };
  paint(); if (v) turnable($('canvas', hero), v);
  let run = null;
  btn.addEventListener('click', () => {
    if (run) return;
    btn.disabled = true;
    if (calm) { Object.assign(st, { fill: .5, breathe: 0, left: 105 }); paint(); line('Loud now, so keep still. Half the beads are up: half this scan is done.', 'noise'); btn.textContent = 'Run it again'; btn.disabled = false; return; }
    run = gsap.timeline({ onUpdate: paint, onComplete: () => { run = null; btn.disabled = false; btn.textContent = 'Run it again'; } })
      .call(() => { line('Loud now, so keep still. Each bead that rises is an eighth of this scan done.', 'noise'); unit.textContent = ' left of this scan'; })
      .set(st, { fill: 0, left: 210 })
      .to(st, { breathe: 0, duration: .4 })
      .to(st, { fill: 1, left: 0, duration: 6, ease: 'none' })
      .call(() => line('Quiet. You can swallow and move your fingers. It breathes slowly, so you can too.', 'quiet'))
      .to(st, { breathe: 1, fill: 0, duration: .6, ease: 'power2.out' })
      .to({}, { duration: 4 })
      .call(() => line('The next one is shorter. Three beads up already.', 'noise'))
      .set(st, { left: 150 })
      .to(st, { breathe: 0, duration: .4 })
      .to(st, { fill: 1, left: 0, duration: 4, ease: 'none' })
      .call(() => { line('Done. You knew how long every part would take.', 'done'); unit.textContent = ' left'; })
      .to(st, { breathe: 1, fill: 0, duration: .8, ease: 'power2.out' });
  });
}

/* ---------- a whole knee scan, felt through the hand, as you scroll ---------- */
const scanEl = $('[data-ny-scan]');
if (scanEl) {
  const SEQ = [30, 210, 240, 270, 210, 300], GAP = 30;
  const parts = []; let t = 0;
  SEQ.forEach((d, i) => { parts.push({ a: t, b: t + d, i }); t += d + (i < SEQ.length - 1 ? GAP : 0); });
  const total = t;
  const svg = $('svg', scanEl), beads = $$('.bd', svg), peb = $('.pb', svg), fill = $$('.sgf', svg), ph = $('.ph', svg);
  const clock = $('.brr__t', scanEl), now = $('.brr__n', scanEl), say = $('.brr__say', scanEl), cnt = $('.brr__c', scanEl);
  const X0 = +svg.dataset.x0, X1 = +svg.dataset.x1;
  // on a narrow screen, stack the pebble over the timeline so both stay big enough to read
  const lay = () => {
    const narrow = matchMedia('(max-width:820px)').matches;
    svg.setAttribute('viewBox', narrow ? '0 0 1200 900' : '0 0 1200 460');
    $('.pbw', svg).setAttribute('transform', narrow ? 'translate(124 -132) scale(1.7)' : '');
    $('.tl', svg).setAttribute('transform', narrow ? 'translate(-965 124) scale(1.83)' : '');
  };
  lay(); addEventListener('resize', lay);
  const show = p => {
    const s = p * total, cur = parts.find(q => s >= q.a && s < q.b), done = parts.filter(q => s >= q.b).length;
    clock.textContent = mmss(s);
    fill.forEach((f, i) => { const q = parts[i]; f.setAttribute('width', Math.max(0, (clamp((s - q.a) / (q.b - q.a)) * (q.b - q.a) / total * (X1 - X0))).toFixed(1)); });
    ph.setAttribute('transform', `translate(${(X0 + p * (X1 - X0)).toFixed(1)} 0)`);
    if (cur) {
      const k = (s - cur.a) / (cur.b - cur.a);
      beads.forEach((b, i) => b.classList.toggle('on', k * beads.length >= i + .5));
      peb.style.transform = '';
      now.textContent = `Scan ${cur.i + 1} of ${SEQ.length}, ${mmss(cur.b - s)} left`;
      say.textContent = k < .5 ? 'Loud. Keep still. The beads rise as it runs.' : 'Over halfway. More beads up than down.';
      scanEl.dataset.on = 'noise';
    } else {
      beads.forEach(b => b.classList.remove('on'));
      const br = (1 - Math.cos(s / 10 * Math.PI * 2)) / 2;
      peb.style.transform = `scale(${(1 + br * .05).toFixed(3)})`;
      now.textContent = done === SEQ.length ? 'All done' : `Quiet, ${mmss(parts[done].a - s)} until scan ${done + 1}`;
      say.textContent = done === SEQ.length ? 'Six scans, and you knew how long each one would take.' : 'Quiet. Swallow, wriggle your toes. It breathes, so you can too.';
      scanEl.dataset.on = done === SEQ.length ? 'done' : 'quiet';
    }
    cnt.textContent = `${done} of ${SEQ.length} scans done`;
  };
  if (calm || !scanEl.closest('.scene')) show(.31);
  else ScrollTrigger.create({ trigger: scanEl.closest('.scene'), start: 'top top', end: 'bottom bottom', scrub, onUpdate: s => show(s.progress), onRefresh: s => show(s.progress) });
}

/* ---------- the parts, pulled apart as you scroll ---------- */
const partsEl = $('[data-ny-parts]');
if (partsEl) {
  const v = mount(partsEl, { yaw: -.7, dist: 3.4, height: 2.2, auto: false });
  const dots = $$('.brp__dot', partsEl), items = $$('.brp__list li', partsEl);
  const at = { top: [.34, .2, .12], beads: [-.33, .3, 0], lung: [.12, .1, .24], call: [.2, -.08, .16], base: [-.34, -.12, .22], line: [.95, -.06, .07] };
  const V = v && new v.root.position.constructor();
  const place = () => {
    if (!v) return;
    const b = v.r.domElement.getBoundingClientRect();
    dots.forEach(d => { const p = v.parts[d.dataset.k]; V.set(...at[d.dataset.k]); p.localToWorld(V); V.project(v.cam); d.style.translate = `${((V.x + 1) / 2 * b.width).toFixed(1)}px ${((1 - V.y) / 2 * b.height).toFixed(1)}px`; });
  };
  const show = p => {
    if (v) { v.s.explode = p; v.s.yaw = -.7 + p * .45; v.s.fill = .5; v.s.breathe = 0; v.frame(); place(); }
    partsEl.style.setProperty('--on', smooth(seg(p, .55, .9)).toFixed(3));
  };
  if (v) { v.s.calm = true; turnable($('canvas', partsEl), v); }
  items.forEach((li, i) => { const on = x => dots[i] && dots[i].classList.toggle('is-on', x); li.addEventListener('pointerenter', () => on(true)); li.addEventListener('pointerleave', () => on(false)); });
  if (calm || !partsEl.closest('.scene')) show(1);
  else if (matchMedia('(max-width:820px)').matches) { const o = { p: 0 }; show(0); gsap.to(o, { p: 1, duration: 1.6, ease: 'power2.inOut', onUpdate: () => show(o.p), scrollTrigger: { trigger: partsEl, start: 'top 55%', once: true } }); }
  else ScrollTrigger.create({ trigger: partsEl.closest('.scene'), start: 'top top', end: 'bottom bottom', scrub, onUpdate: s => show(s.progress), onRefresh: s => show(s.progress) });
  if (v) { const tick = () => { if (v.s.drag || Math.abs(v.s.vel) > .01) { v.frame(); place(); } requestAnimationFrame(tick); }; tick(); }
  addEventListener('resize', () => requestAnimationFrame(place));
}
