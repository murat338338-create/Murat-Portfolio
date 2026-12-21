// Breather page: hero post, the parts, and a hot day on one sewing row.
import { view, turnable } from './breather.mjs';

const { calm, scrub, clamp, lerp, seg, smooth, $$ } = window.M;
const $ = (s, r = document) => r.querySelector(s);
const LIMIT = 29, BASE = 27;
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const hhmm = t => `${String(Math.floor(t)).padStart(2, '0')}:${String(Math.floor((t % 1) * 60 + 1e-6)).padStart(2, '0')}`;

const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
const mount = (el, opts) => {
  if (!gl) { el.classList.add('no-gl'); return null; }
  try { return view($('canvas', el), { auto: !calm, ...opts }); } catch { el.classList.add('no-gl'); return null; }
};

/* ---------- hero: make the row hot ---------- */
const hero = $('[data-br-hero]');
if (hero) {
  const v = mount(hero, { yaw: -.6 });
  const n = $('.brh__n', hero), say = $('.brh__say', hero), btn = $('.brh__go', hero);
  const st = { wbgt: BASE + .2, brk: 0, left: 0 };
  const paint = () => {
    n.textContent = st.wbgt.toFixed(1);
    if (!v) return;
    v.s.heat = clamp((st.wbgt - BASE) / (LIMIT - BASE)); v.s.brk = st.brk;
    v.s.time = st.brk > .5 ? mmss(st.left) : st.wbgt >= LIMIT - .6 ? 'HOT' : '';
  };
  const line = t => { say.textContent = t; };
  paint();
  if (v) turnable($('canvas', hero), v);
  let run = null;
  btn.addEventListener('click', () => {
    if (run) return;
    btn.disabled = true; hero.dataset.state = 'hot';
    if (calm) {
      Object.assign(st, { wbgt: 29.4, brk: 1, left: 180 }); paint();
      line('Too hot. The whole row stops for three paid minutes of water.'); hero.dataset.state = 'break';
      btn.textContent = 'Run it again'; btn.disabled = false; return;
    }
    line('The afternoon heats up…');
    run = gsap.timeline({ onUpdate: paint, onComplete: () => { run = null; btn.disabled = false; btn.textContent = 'Run it again'; } })
      .fromTo(st, { wbgt: BASE + .2, brk: 0, left: 180 }, { wbgt: 29.4, duration: 2.6, ease: 'power1.in' })
      .call(() => { line('Too hot. The light turns blue and the whole row stops for water. Paid.'); hero.dataset.state = 'break'; })
      .to(st, { brk: 1, duration: .45, ease: 'power2.out' })
      .to(st, { left: 0, duration: 6, ease: 'none' })
      .call(() => { line('Back to work. If it stays this hot, the next break is in an hour.'); hero.dataset.state = 'back'; })
      .to(st, { brk: 0, duration: .5, ease: 'power2.inOut' });
  });
}

/* ---------- the parts, pulled apart as you scroll ---------- */
const partsEl = $('[data-br-parts]');
if (partsEl) {
  const v = mount(partsEl, { yaw: -.75, dist: 5.2, target: 1.0, auto: false });
  const dots = $$('.brp__dot', partsEl), items = $$('.brp__list li', partsEl);
  const at = { ring: [0, .02, .09], sensor: [-.17, 0, .06], timer: [0, 0, .08], fan: [.14, .1, .09], tap: [0, -.05, .2], cups: [.25, -.02, .05], base: [0, .5, .22] };
  const V = v && new v.post.position.constructor();
  const place = () => {
    if (!v) return;
    const b = v.r.domElement.getBoundingClientRect();
    dots.forEach(d => {
      const p = v.parts[d.dataset.k]; V.set(...at[d.dataset.k]); p.localToWorld(V); V.project(v.cam);
      d.style.translate = `${((V.x + 1) / 2 * b.width).toFixed(1)}px ${((1 - V.y) / 2 * b.height).toFixed(1)}px`;
    });
  };
  const show = p => {
    if (v) { v.s.explode = p; v.s.yaw = -.75 + p * .5; v.s.heat = 0; v.s.brk = 0; v.frame(); place(); }
    partsEl.style.setProperty('--on', smooth(seg(p, .55, .9)).toFixed(3));
  };
  if (v) { v.s.calm = true; turnable($('canvas', partsEl), v); }
  // hovering a name lights its number
  items.forEach((li, i) => {
    const on = x => dots[i] && dots[i].classList.toggle('is-on', x);
    li.addEventListener('pointerenter', () => on(true)); li.addEventListener('pointerleave', () => on(false));
  });
  if (calm || !partsEl.closest('.scene')) show(1);
  else if (matchMedia('(max-width:820px)').matches) { const o = { p: 0 }; show(0); gsap.to(o, { p: 1, duration: 1.6, ease: 'power2.inOut', onUpdate: () => show(o.p), scrollTrigger: { trigger: partsEl, start: 'top 55%', once: true } }); }
  else ScrollTrigger.create({ trigger: partsEl.closest('.scene'), start: 'top top', end: 'bottom bottom', scrub, onUpdate: s => show(s.progress), onRefresh: s => show(s.progress) });
  if (v) { const tick = () => { if (v.s.drag || Math.abs(v.s.vel) > .01) { v.frame(); place(); } requestAnimationFrame(tick); }; tick(); }
  addEventListener('resize', () => requestAnimationFrame(place));
}

/* ---------- a hot day on one row ---------- */
const rowEl = $('[data-br-row]');
if (rowEl) {
  const wbgt = t => 26.6 + 4.2 * Math.exp(-(((t - 14.6) / 3.6) ** 2));
  // the first break comes when the row passes its limit, then one every hour while it stays over
  const B = []; for (let t = 8; t < 18; t += 1 / 60) if (wbgt(t) >= LIMIT) { if (!B.length || t - B[B.length - 1] >= 1) B.push(t); }
  const BW = .6, LEN = .05, total = 10 + B.length * BW;
  const at = p => {
    let u = p * total, t = 8;
    for (let i = 0; i < B.length; i++) {
      if (u <= B[i] - t) return { t: t + u, n: i, bp: -1 };
      u -= B[i] - t; t = B[i];
      if (u <= BW) return { t: t + LEN * u / BW, n: i + 1, bp: u / BW };
      u -= BW; t += LEN;
    }
    return { t: Math.min(18, t + u), n: B.length, bp: -1 };
  };
  const svg = $('svg', rowEl), W = $$('.w', svg), L = $$('.ml', svg), heat = $('.heat', svg), lamp = $('.lamp', svg), halo = $('.halo', svg);
  const clock = $('.brr__t', rowEl), num = $('.brr__n', rowEl), say = $('.brr__say', rowEl), cnt = $('.brr__c', rowEl);
  const home = W.map(w => w.dataset.xy.split(',').map(Number));
  const post = [1080, 410];
  const spot = W.map((_, i) => { const r = i < 5 ? 104 : 172, a = (i < 5 ? 72 - i * 36 : 58 - (i - 5) * 29) * Math.PI / 180; return [post[0] + r * Math.cos(a), post[1] - r * Math.sin(a)]; });
  const mix = (a, b, k) => `rgb(${a.map((x, i) => Math.round(lerp(x, b[i], k))).join(',')})`;
  const WHITE = [236, 243, 238], HOT = [255, 122, 47], BLUE = [67, 196, 255];
  let lastN = -1;
  const show = p => {
    const s = at(p), w = wbgt(s.t), on = s.bp >= 0, k = on ? smooth(seg(s.bp, 0, .3)) * (1 - smooth(seg(s.bp, .7, 1))) : 0;
    clock.textContent = hhmm(s.t); num.textContent = w.toFixed(1);
    heat.style.opacity = (clamp((w - 26.6) / 4.2) * .62).toFixed(3);
    const near = clamp((w - 27.6) / (LIMIT - 27.6));
    lamp.setAttribute('fill', on ? mix(mix(WHITE, HOT, near).match(/\d+/g).map(Number), BLUE, smooth(seg(s.bp, 0, .12)) * (1 - smooth(seg(s.bp, .88, 1)))) : mix(WHITE, HOT, near));
    halo.style.opacity = on ? (.9 * (1 - smooth(seg(s.bp, .88, 1)))).toFixed(2) : (near * .25).toFixed(2);
    W.forEach((g, i) => { const d = clamp(k * 1.15 - (i % 5) * .03); const x = lerp(home[i][0], spot[i][0], smooth(d)), y = lerp(home[i][1], spot[i][1], smooth(d)); g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); });
    L.forEach(l => l.classList.toggle('off', on));
    if (on) say.textContent = `Water break, ${mmss(180 * (1 - s.bp))} left. Paid.`;
    else if (w >= LIMIT) say.textContent = s.n < B.length ? `Over the limit. Next break at ${hhmm(B[s.n])}.` : 'Still hot. Last break done.';
    else say.textContent = s.t < 13 ? 'Under the limit. The row works.' : 'Cooler again. No more breaks needed.';
    if (s.n !== lastN) { lastN = s.n; cnt.textContent = `${s.n} of ${B.length} breaks, ${s.n * 3} paid minutes`; }
    rowEl.dataset.on = on ? 'break' : w >= LIMIT ? 'hot' : 'ok';
  };
  if (calm || !rowEl.closest('.scene')) show(B.length ? (B[0] - 8 + BW * .5) / total : .5);
  else ScrollTrigger.create({ trigger: rowEl.closest('.scene'), start: 'top top', end: 'bottom bottom', scrub, onUpdate: s => show(s.progress), onRefresh: s => show(s.progress) });
}
