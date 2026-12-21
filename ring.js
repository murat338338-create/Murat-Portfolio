/* Homepage: the CD ring, the zoom into Droop, the scroll scenes and the pile. */
(() => {
  const { calm, fine, lenis, scrub, clamp, lerp, seg, smooth, project, Spring, drag, $$ } = M;
  const $ = s => document.querySelector(s);

  /* ---------- the ring ---------- */
  const ring = $('[data-ring]'), stage = $('.ring__stage'), cards = $$('.rcd'), N = cards.length, STEP = 360 / N, UNIQUE = N / 2;
  const nameEl = $('.ring__name'), lineEl = $('.ring__line'), txt = $('.ring__txt'), ctl = $('.ring__ctl');
  const disc = document.createElement('span'); disc.className = 'disc';
  let R = 500, H = 800, S = 240, phone = false, user = 0, scrollRot = 0, keep = 1, burst = 0, flat = 0, intro = calm ? 1 : 0, front = -1, tx = 0, ty = 0;
  const measure = () => { const b = ring.getBoundingClientRect(); H = b.height; phone = innerWidth <= 760; S = cards[0].offsetWidth; R = phone ? innerWidth * .74 : Math.min(innerWidth * .37, H * .74); };
  const wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
  const GAP = 17, SPREAD = STEP + GAP;
  function draw() {
    const rot = scrollRot + user * keep + (1 - intro) * 70;
    const tilt = lerp(-13, 0, flat);
    stage.style.transform = `translateZ(${-R}px) rotateX(${tilt + ty * (1 - flat)}deg) rotateY(${tx * (1 - flat)}deg)`;
    let best = 0, bd = 999;
    for (let i = 0; i < N; i++) {
      const a = wrap(i * STEP + rot), d = Math.abs(a), sg = a < 0 ? -1 : 1;
      if (d < bd) { bd = d; best = i; }
      const f = smooth(clamp(1 - d / STEP));
      const w = d < STEP ? sg * (d / STEP) * SPREAD : sg * (SPREAD + (d - STEP) * (180 - SPREAD) / (180 - STEP));
      const rad = R * (1 + burst * 1.5) + f * S * .55, local = lerp(-sg * 90, -w, f);
      const rise = (1 - intro) * (140 + (i * 53 % 160)), yy = f * S * .16 + rise + burst * (i % 2 ? -1 : 1) * 160 * (1 - f);
      const st = cards[i].style;
      st.transform = `rotateY(${w}deg) translateZ(${rad}px) rotateY(${local}deg) translateY(${yy}px) scale(${1 + f * .28})`;
      st.opacity = Math.min(intro * 1.6 - (i % UNIQUE) * .02, burst > 0 ? (1 - f) * (1 - burst) : 1);
    }
    if (best !== front) {
      front = best; const c = cards[best]; c.insertBefore(disc, c.firstChild);
      nameEl.textContent = c.dataset.name; lineEl.textContent = c.dataset.line;
    }
    const out = clamp(1 - bd / (STEP * .5));
    disc.style.transform = `translateZ(-3px) translateX(${out * 44 * (1 - flat)}%) rotate(${out * 70 + rot * 2}deg)`;
    ctl.style.opacity = Math.min(intro, 1 - flat * 2); txt.style.opacity = Math.min(intro, 1 - flat * 2, clamp(.15 + out * 1.6)); ctl.style.pointerEvents = flat > .3 ? 'none' : '';
    ctl.style.visibility = flat > .5 ? 'hidden' : '';
  }
  const sp = new Spring(0, { damping: .9, response: .5, on: v => { user = v; draw(); } });
  const snap = v => Math.round((v + scrollRot) / STEP) * STEP - scrollRot;
  const step = n => sp.to(snap(sp.target) - n * STEP, { damping: 1, response: .45 });
  measure(); draw();

  let grab = 0; const perPx = () => (phone ? 78 : 58) / R;
  drag(ring, {
    axis: 'x',
    start: () => { sp.stop(); grab = user; },
    move: dx => { sp.value = sp.target = user = grab + dx * perPx(); draw(); },
    end: vx => { const v = vx * perPx(); sp.to(snap(user + project(v, .9965)), { velocity: v, damping: .86, response: clamp(.45 + Math.abs(v) / 900, .45, .95) }); }
  });
  cards.forEach((c, i) => {
    c.addEventListener('click', e => {
      if (i === front) { if (box && c.dataset.id === 'baton') { e.preventDefault(); openCase(); } return; }
      e.preventDefault(); sp.to(user - wrap(i * STEP + scrollRot + user * keep), { damping: 1, response: .6 });
    });
    c.addEventListener('focus', () => { if (c.matches(':focus-visible')) sp.jump(user - wrap(i * STEP + scrollRot + user * keep)); });
  });
  $$('.arrow').forEach(b => b.addEventListener('click', () => step(+b.dataset.step)));
  ring.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); sp.jump(snap(sp.target) - d * STEP); } });
  if (fine && !calm) {
    const a = new Spring(0, { response: .8, on: v => { tx = v; draw(); } }), b = new Spring(0, { response: .8, on: v => { ty = v; draw(); } });
    ring.addEventListener('pointermove', e => { a.to((e.clientX / innerWidth - .5) * 7); b.to((e.clientY / innerHeight - .5) * -4); });
    ring.addEventListener('pointerleave', () => { a.to(0); b.to(0); });
  }
  if (!calm) gsap.to({ v: 0 }, { v: 1, duration: 1.5, ease: 'expo.out', onUpdate() { intro = this.targets()[0].v; draw(); } });

  /* ---------- the ring turns to Droop, its cover fills the screen, and it becomes the real thing ---------- */
  const dEl = $('[data-droop]'), dr = Scenes.droop(dEl), open = $('[data-open]');
  if (!calm) {
    const photo = dEl.querySelector('.droop__photo'), side = [dEl.querySelector('.droop__line'), dEl.querySelector('.droop__side')];
    let k0 = null, box = null, slumped = false;
    const letters = dr.letters.map(l => { const i = document.createElement('span'); i.style.cssText = 'position:static;display:inline-block'; i.textContent = l.textContent; l.textContent = ''; l.append(i); return i; });
    const aim = () => { // where the front cover sits, and where the same crop sits in the full photo
      const keepState = [scrollRot, keep, flat, burst, intro, tx, ty];
      scrollRot = -UNIQUE * STEP; keep = 0; flat = 1; burst = 0; intro = 1; tx = ty = 0; draw();
      const pin = open.firstElementChild.getBoundingClientRect(), c = cards[front].querySelector('img').getBoundingClientRect();
      k0 = { x: c.left - pin.left, y: c.top - pin.top, s: c.width };
      photo.style.transform = 'none'; const p = photo.getBoundingClientRect(); box = { x: p.left - pin.left, y: p.top - pin.top, w: p.width, h: p.height };
      [scrollRot, keep, flat, burst, intro, tx, ty] = keepState; draw();
    };
    const at = p => {
      const turn = smooth(seg(p, .02, .3)); scrollRot = -UNIQUE * STEP * turn; keep = 1 - seg(p, .02, .24); flat = smooth(seg(p, .22, .34)); burst = seg(p, .34, .5); draw();
      const z = seg(p, .34, .52), e = z * z * (3 - 2 * z);
      dEl.style.visibility = z > 0 ? 'visible' : '';
      dEl.style.background = z >= 1 ? '#dd9ea2' : 'none'; dEl.classList.toggle('is-full', z >= 1);
      const sx = .25, sy = 200 / 1752, sw = .5, sh = 1168 / 1752;
      const k = lerp(k0.s / (box.w * sw), 1, e);
      const X = lerp(k0.x - box.x - box.w * sx * k, 0, e), Y = lerp(k0.y - box.y - box.h * sy * k, 0, e);
      const i = 1 - e;
      photo.style.transformOrigin = '0 0';
      photo.style.transform = z >= 1 ? '' : `translate(${X}px,${Y}px) scale(${k})`;
      photo.style.clipPath = z >= 1 ? '' : `inset(${sy * i * 100}% ${sx * i * 100}% ${(1 - sy - sh) * i * 100}% ${sx * i * 100}%)`;
      const w = seg(p, .47, .6);
      letters.forEach((l, n) => { const q = 1 - Math.pow(1 - seg(w, n * .13, n * .13 + .6), 4); l.style.transform = `translateY(${(1 - q) * -110}%)`; l.style.opacity = q; });
      const t = 1 - Math.pow(1 - seg(p, .56, .64), 3); side.forEach(s => { s.style.opacity = t; s.style.transform = `translateY(${(1 - t) * 30}px)`; s.style.pointerEvents = t > .5 ? '' : 'none'; });
      const want = p > .74; if (want !== slumped) { slumped = want; dr.go(want ? 1 : 0); }
    };
    ScrollTrigger.create({ trigger: open, start: 'top top', end: 'bottom bottom', scrub, onRefresh: s => { measure(); aim(); at(s.progress); }, onUpdate: s => k0 && at(s.progress) });
  }
  addEventListener('resize', () => { measure(); draw(); });

  /* ---------- pairs ---------- */
  $$('[data-pair]').forEach(p => {
    const hs = $$('.half', p);
    hs.forEach(h => Scenes.tilt(h, h.querySelector('.cd')));
    if (calm) return;
    hs.forEach((h, i) => {
      gsap.fromTo(h.querySelector('.disc'), { x: 0, xPercent: 0, rotation: -140 }, { xPercent: 38, rotation: 30, ease: 'none', scrollTrigger: { trigger: h, start: 'top 80%', end: 'top 5%', scrub } });
      gsap.from(h.querySelector('.half__txt b'), { yPercent: 60, opacity: 0, duration: .8, ease: 'expo.out', delay: i * .07, scrollTrigger: { trigger: h, start: 'top 62%', once: true } });
    });
  });

  /* ---------- live scenes ---------- */
  const y = $('[data-yen]'); Scenes.yen(y, y.closest('.scene'));
  const k = $('[data-kambur]'); Scenes.kambur(k, k.closest('.scene'));
  Scenes.tazele($('[data-tz]'));

  /* ---------- Home Court: lines get painted, carpets unroll, the court lies down ---------- */
  const hc = $('[data-hc]'), court = hc.querySelector('[data-court]'), carpets = Scenes.court(court);
  gsap.matchMedia().add('(min-width:761px) and (prefers-reduced-motion:no-preference)', () => {
    const paths = $$('.hc__title path', hc); paths.forEach(p => p.setAttribute('pathLength', 1));
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hc, start: 'top 55%', end: 'bottom bottom', scrub } });
    tl.fromTo(paths, { strokeDasharray: '1.02 1.02', strokeDashoffset: 1.02 }, { strokeDashoffset: 0, duration: 1, stagger: .1 }, 0);
    tl.fromTo(court, { rotationX: 0, scale: .9 }, { rotationX: 34, scale: 1, duration: 2.6, ease: 'power1.inOut' }, .5);
    carpets.forEach((c, i) => { const side = i % 4 < 2 ? '0% 100% 0% 0%' : '0% 0% 0% 100%'; tl.fromTo(c, { clipPath: `inset(${side})` }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .8, ease: 'power2.out' }, 1 + (i % 4) * .22 + (i > 3 ? .5 : 0)); });
    tl.fromTo($$('.court__lines path', hc), { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3 }, 2.7);
    tl.to({}, { duration: .9 });
  });

  /* ---------- the pile ---------- */
  const spines = $$('.spine');
  if (!calm) spines.forEach((s, i) => gsap.from(s.parentElement, { xPercent: i % 2 ? 46 : -46, rotation: i % 2 ? 5 : -5, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: s.parentElement.parentElement, start: () => `top+=${i * 74} bottom`, end: () => `top+=${i * 74 + 190} bottom`, scrub } }));
  if (fine) {
    const peek = $('.peek'), pic = peek.querySelector('img'); let px = 0, py = 0;
    const put = () => peek.style.transform = `translate(${px}px,${py}px) rotate(${clamp(ax.v / 130, -11, 11)}deg)`;
    const ax = new Spring(0, { response: .32, on: v => { px = v; put(); } }), ay = new Spring(0, { response: .32, on: v => { py = v; put(); } });
    const goal = e => { const w = peek.offsetWidth; return [e.clientX > innerWidth * .62 ? e.clientX - w * 1.45 : e.clientX + 34, clamp(e.clientY - w * .5, 12, innerHeight - w - 12)]; };
    spines.forEach(s => {
      new Image().src = `img/cd-${s.dataset.id}.webp`;
      s.addEventListener('pointerenter', e => { pic.src = `img/cd-${s.dataset.id}.webp`; const [gx, gy] = goal(e); if (!peek.classList.contains('is-on')) { ax.jump(gx); ay.jump(gy); } peek.classList.add('is-on'); });
    });
    const list = $('.pile ul');
    list.addEventListener('pointermove', e => { const [gx, gy] = goal(e); ax.to(gx); ay.to(gy); });
    list.addEventListener('pointerleave', () => peek.classList.remove('is-on'));
    addEventListener('scroll', () => peek.classList.remove('is-on'), { passive: true });
  }

  /* a project without a page opens its case here */
  const box = $('.case');
  function openCase() { box.showModal(); lenis && lenis.stop(); if (!calm) gsap.fromTo(box.querySelector('.disc'), { xPercent: -38, rotation: -160 }, { xPercent: 0, rotation: 0, duration: .8, ease: 'expo.out', delay: .1 }); }
  if (box) {
    $$('[data-dialog]').forEach(b => b.addEventListener('click', openCase));
    $('.case__x').addEventListener('click', () => box.close());
    box.addEventListener('click', e => { if (e.target === box) box.close(); });
    box.addEventListener('close', () => lenis && lenis.start());
  }

  /* ---------- about and contact ---------- */
  if (!calm) {
    gsap.fromTo('.about__me img', { yPercent: 16, scale: 1.06 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom bottom', scrub } });
    gsap.fromTo('.contact__disc', { rotation: -120, xPercent: 45 }, { rotation: 90, xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub } });
  }
  M.common();
})();
