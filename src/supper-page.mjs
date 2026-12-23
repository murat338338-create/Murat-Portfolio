// Supper page: the live model opens layer by layer as you scroll, and one day aboard plays with its battery.
const { calm, scrub, clamp, lerp, seg, smooth, Spring, $$ } = window.M;
const $ = (s, r = document) => r.querySelector(s);
const here = new URL('.', document.currentScript.src).href, ver = new URL(document.currentScript.src).search;

/* ---------- the model ---------- */
const el = $('[data-su-model]');
if (el) {
  const canvas = $('canvas', el), dots = $$('.brp__dot', el), items = $$('.brp__list li', el), btn = $('[data-light]', el);
  let opened = () => {}, v = null, open = 0, seen = false, dirty = true;
  const light = new Spring(0, { damping: 1, response: .9, on: x => { el.style.setProperty('--lit', clamp(x).toFixed(3)); if (v) v.s.light = clamp(x); dirty = true; } });
  const draw = () => { if (!v) return; v.s.open = open; v.frame(); dots.forEach(d => { const [x, y] = v.where(d.dataset.k); d.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; }); };
  const show = p => { open = p; el.style.setProperty('--on', smooth(seg(p, .5, .85)).toFixed(3)); dirty = true; };
  btn.addEventListener('click', () => { const on = btn.getAttribute('aria-pressed') !== 'true'; btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'Put the lantern out' : 'Light the lantern'; light.to(on ? 1 : 0); });
  items.forEach((li, i) => { const on = x => dots[i].classList.toggle('is-on', x); li.addEventListener('pointerenter', () => on(true)); li.addEventListener('pointerleave', () => on(false)); });

  const still = () => { el.classList.add('no-gl'); dots.forEach(d => d.remove()); btn.parentElement.remove(); el.style.setProperty('--on', 1); };
  const load = () => {
    const s = document.createElement('script'); s.src = here + 'model.js' + ver;
    s.onerror = still; s.onload = () => window.SupperModel(canvas, here + 'supper.glb' + ver).then(m => {
      v = m; v.s.light = clamp(light.value); draw(); el.classList.add('is-ready'); opened();
      let last = performance.now();
      const loop = now => {
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (seen) {
          if (!v.s.drag) { v.s.yaw += v.s.vel * dt; v.s.vel *= Math.pow(.04, dt); if (!calm && Math.abs(v.s.vel) < .05 && open < .02) { v.s.yaw += dt * .07; dirty = true; } }
          if (dirty || v.s.drag || Math.abs(v.s.vel) > .005) { dirty = false; draw(); }
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }).catch(still);
    document.head.append(s);
  };
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, { rootMargin: '1800px' }); near.observe(el);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; dirty = true; }, { rootMargin: '80px' }).observe(canvas);
  addEventListener('resize', () => { dirty = true; });

  /* turn it with a finger, the mouse or the arrow keys; it keeps spinning a little when let go */
  let id = null, x0 = 0, y0 = 0, t0 = 0;
  canvas.addEventListener('pointerdown', e => { if (!v || e.button) return; id = e.pointerId; canvas.setPointerCapture(id); x0 = e.clientX; y0 = v.s.yaw; t0 = performance.now(); v.s.drag = true; v.s.vel = 0; });
  canvas.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const ny = y0 + (e.clientX - x0) * .009, n = performance.now(); v.s.vel = (ny - v.s.yaw) / Math.max(.008, (n - t0) / 1000); v.s.yaw = ny; t0 = n; });
  const up = e => { if (e.pointerId !== id) return; id = null; v.s.drag = false; v.s.vel = calm ? 0 : clamp(v.s.vel, -5, 5); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('keydown', e => { if (v && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); v.s.yaw += e.key === 'ArrowLeft' ? -.2 : .2; dirty = true; } });

  const flat = matchMedia('(max-width:820px),(max-height:560px)').matches;
  if (calm) show(1);
  else if (flat) { show(0); opened = () => { const o = { p: 0 }; gsap.to(o, { p: 1, duration: 1.8, ease: 'power2.inOut', onUpdate: () => show(o.p), scrollTrigger: { trigger: el, start: 'top 30%', once: true } }); }; }
  else { const f = s => show(seg(s.progress, .12, .85)); ScrollTrigger.create({ trigger: el.closest('.scene'), start: 'top top', end: 'bottom bottom', scrub, onUpdate: f, onRefresh: f }); }
}

/* ---------- one day aboard: 10:00 to 10:00, five hours of sailing and one night at anchor ---------- */
const day = $('[data-su-day]');
if (day) {
  const FULL = 160, SAIL = 4.9, NIGHT = 25, START = 96; // kWh: battery, an hour under sail, a night at anchor, and what is left at 10:00
  const pics = $$('.sud__pics img', day), time = $('[data-time]', day), what = $('[data-what]', day), say = $('[data-say]', day), pct = $('[data-pct]', day), bar = $('[data-bar]', day);
  const S = [
    [10, 'Sails up', 'The wind drives the boat, and the water it moves through turns the propeller.'],
    [15, 'Anchor down', 'Five hours have put back about 25 kWh. Someone lays the table, and the roof starts to glow.'],
    [23, 'Everyone in bed', 'The lights, the fridge and the hot water have all come out of the battery.'],
    [30.5, 'Coffee', 'Nearly back to where yesterday started. The sails go up again.'],
  ];
  let now = -1;
  const show = p => {
    const h = lerp(10, 34, p), i = S.reduce((a, s, j) => h >= s[0] ? j : a, 0), k = START + SAIL * clamp(h - 10, 0, 5) - NIGHT * clamp((h - 15) / 17), m = Math.floor(h * 4) * 15;
    time.textContent = `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    pct.textContent = Math.round(k / FULL * 100) + '%'; bar.style.transform = `scaleX(${(k / FULL).toFixed(4)})`;
    if (i !== now) { now = i; what.textContent = S[i][1]; say.textContent = S[i][2]; pics.forEach((x, j) => x.classList.toggle('is-on', j === i)); day.dataset.at = i; }
  };
  if (calm) show(.3); else ScrollTrigger.create({ trigger: day.closest('.scene'), start: 'top top', end: 'bottom bottom', scrub, onUpdate: s => show(s.progress), onRefresh: s => show(s.progress) });
}
