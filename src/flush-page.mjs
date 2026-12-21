// Flush page: the kerb charger in 3D, one night on a terraced street as you scroll, and the parts pulled apart.
import { view, turnable } from './flush.mjs';

const { calm, scrub, clamp, seg, smooth, $$ } = window.M;
const $ = (s, r = document) => r.querySelector(s);
const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
const mount = (el, opts) => {
  if (!gl) { el.classList.add('no-gl'); return null; }
  try { return view($('canvas', el), { auto: !calm, ...opts }); } catch { el.classList.add('no-gl'); return null; }
};

/* ---------- hero: tap a card, it rises and charges; unplug, it sinks back level ---------- */
const hero = $('[data-fl-hero]');
if (hero) {
  const v = mount(hero, { yaw: -.6 });
  const n = $('.brh__n', hero), unit = $('.brh__u', hero), say = $('.brh__say', hero), btn = $('.brh__go', hero);
  const st = { rise: 0, reach: 0, charge: .31 };
  let on = false, run = null;
  const paint = () => { if (v) Object.assign(v.s, { rise: st.rise, reach: st.reach, charge: on || st.reach > .05 ? st.charge : 0 }); n.textContent = on ? Math.round(st.charge * 100) + '%' : 'Flat'; };
  const line = (t, mode) => { say.textContent = t; hero.dataset.state = mode; };
  paint(); if (v) turnable($('canvas', hero), v);
  btn.addEventListener('click', () => {
    if (run) run.kill();
    if (!on) {
      on = true; btn.textContent = 'Unplug'; unit.textContent = ' charged';
      line('It rises out of the kerb and the cable reaches your car. Nothing crosses the pavement.', 'on');
      if (calm) { Object.assign(st, { rise: 1, reach: 1, charge: .62 }); paint(); return; }
      run = gsap.timeline({ onUpdate: paint }).to(st, { rise: 1, duration: .9, ease: 'power2.out' }).to(st, { reach: 1, duration: .8, ease: 'power2.inOut' }).to(st, { charge: .9, duration: 6, ease: 'none' });
    } else {
      on = false; btn.textContent = 'Tap your card'; unit.textContent = '';
      line('Unplugged. The cable reels in and the head sinks back. The kerb is level again.', 'off');
      if (calm) { Object.assign(st, { rise: 0, reach: 0 }); paint(); return; }
      run = gsap.timeline({ onUpdate: paint }).to(st, { reach: 0, duration: .7, ease: 'power2.in' }).to(st, { rise: 0, duration: .8, ease: 'power2.inOut' });
    }
  });
}

/* ---------- one night on the street, 17:00 to 08:00, as you scroll ---------- */
const nightEl = $('[data-fl-night]');
if (nightEl) {
  const svg = $('svg', nightEl), X0 = +svg.dataset.x0, X1 = +svg.dataset.x1, SPAN = 900;
  const car = $('.car', svg), headEl = $('.fh', svg), cab = $('.cab', svg), walker = $('.walker', svg), ph = $('.ph', svg), fill = $('.sgf', svg), win = $('.win', svg);
  const clock = $('.brr__t', nightEl), now = $('.brr__n', nightEl), say = $('.brr__say', nightEl), cnt = $('.brr__c', nightEl);
  const hm = m => { const t = (17 * 60 + m) % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`; };
  const show = p => {
    const m = p * SPAN;
    const carIn = smooth(seg(m, 100, 112)) * (1 - smooth(seg(m, 868, 882)));
    const up = smooth(seg(m, 112, 115)) * (1 - smooth(seg(m, 862, 866)));
    const plugged = m >= 115 && m < 860;
    const batt = 31 + 59 * clamp((m - 450) / 240);
    car.setAttribute('transform', `translate(${(1 - carIn) * (m > 500 ? -760 : 760)} 0)`);
    headEl.setAttribute('transform', `translate(0 ${(-22 * up).toFixed(1)})`);
    cab.style.opacity = plugged ? 1 : 0;
    walker.style.opacity = m > 300 && m < 330 ? 1 : 0;
    walker.setAttribute('transform', `translate(${(clamp((m - 305) / 22) * 700).toFixed(0)} 0)`);
    win.style.opacity = m > 60 && m < 360 ? 1 : .25;
    ph.setAttribute('transform', `translate(${(X0 + p * (X1 - X0)).toFixed(1)} 0)`);
    fill.setAttribute('width', ((X1 - X0) * clamp((m - 450) / 240) * 240 / SPAN).toFixed(1));
    clock.textContent = hm(m);
    nightEl.dataset.on = plugged ? (m >= 450 && m < 690 ? 'charge' : 'wait') : 'flat';
    cnt.textContent = carIn > .5 ? `Battery ${Math.round(m < 450 ? 31 : batt)}%` : 'No car outside';
    if (m < 100) { now.textContent = 'Kerb flat'; say.textContent = 'An ordinary kerb. Nothing to trip on, nothing to steal.'; }
    else if (m < 115) { now.textContent = 'Home, 18:40'; say.textContent = 'Park outside your own door and tap your card on the kerb.'; }
    else if (m < 300) { now.textContent = 'Plugged in, waiting'; say.textContent = 'It waits for the cheap night rate from your own meter.'; }
    else if (m < 335) { now.textContent = 'Someone walks past'; say.textContent = 'With a buggy, in the dark. The pavement is clear.'; }
    else if (m < 450) { now.textContent = 'Plugged in, waiting'; say.textContent = 'Cheap rate starts at half past midnight.'; }
    else if (m < 690) { now.textContent = 'Charging'; say.textContent = 'The ring fills as the battery does. Neighbours can see it is working.'; }
    else if (m < 860) { now.textContent = 'Full enough'; say.textContent = 'It stops when the cheap rate ends, ready for the morning.'; }
    else { now.textContent = 'Unplugged, kerb flat'; say.textContent = 'The cable reels in, the head sinks. The street looks the same as before.'; }
  };
  if (calm || !nightEl.closest('.scene')) show(.6);
  else ScrollTrigger.create({ trigger: nightEl.closest('.scene'), start: 'top top', end: 'bottom bottom', scrub, onUpdate: s => show(s.progress), onRefresh: s => show(s.progress) });
}

/* ---------- the parts, pulled apart as you scroll ---------- */
const partsEl = $('[data-fl-parts]');
if (partsEl) {
  const v = mount(partsEl, { yaw: -.8, dist: 4.4, height: 2.6, auto: false });
  const dots = $$('.brp__dot', partsEl), items = $$('.brp__list li', partsEl);
  const at = { head: [-.12, -.05, .11], ring: [.17, -.03, .1], reel: [-.06, -.17, .07], lift: [.1, -.05, .03], tray: [-.15, -.29, .1], duct: [0, -.14, -.9] };
  const V = v && new v.root.position.constructor();
  const place = () => {
    if (!v) return;
    const b = v.r.domElement.getBoundingClientRect();
    dots.forEach(d => { const p = v.parts[d.dataset.k]; V.set(...at[d.dataset.k]); p.localToWorld(V); V.project(v.cam); d.style.translate = `${((V.x + 1) / 2 * b.width).toFixed(1)}px ${((1 - V.y) / 2 * b.height).toFixed(1)}px`; });
  };
  const show = p => {
    if (v) { v.s.explode = p; v.s.yaw = -.8 + p * .4; v.s.rise = 1; v.s.reach = 0; v.s.charge = .6; v.frame(); place(); }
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
