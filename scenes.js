/* The live pieces: Droop, Yen, Kambur, Tazele and the Home Court carpets. Used on the homepage and on each project page. */
(() => {
  const { calm, fine, scrub, clamp, lerp, seg, smooth, rubber, project, Spring, drag, $$ } = M;
  const S = window.Scenes = {};
  const press = (btn, on) => { btn.setAttribute('aria-pressed', on); btn.textContent = on ? btn.dataset.on : btn.dataset.off; };
  /* Scroll plays the state once as you pass; the button always wins until you pass again. */
  const passing = S.passing = (trigger, start, go) => calm || ScrollTrigger.create({ trigger, start, end: 'max', onToggle: s => go(s.isActive ? 1 : 0) });

  S.droop = el => {
    const letters = $$('.droop__word span', el), low = el.querySelector('.droop__slump'), btn = el.querySelector('[data-act]');
    const drop = [[2.1, 0, -2], [3.9, 0, 3], [4.5, 1, 6], [5.4, 1.6, 8], [6.4, 2.2, 10]];
    const draw = v => {
      const u = innerWidth / 100;
      letters.forEach((l, i) => l.style.transform = `translate(${drop[i][1] * v * u}px,${drop[i][0] * v * u}px) rotate(${drop[i][2] * v * .8}deg)`);
      low.style.opacity = smooth(seg(v, .25, .6));
    };
    const sp = new Spring(0, { damping: .72, response: .62, on: draw });
    const go = v => { sp.to(v, v ? { damping: .62, response: .7 } : { damping: .9, response: .45 }); press(btn, !!v); };
    btn.addEventListener('click', () => go(sp.target ? 0 : 1));
    addEventListener('resize', () => draw(sp.value));
    return { go, letters };
  };

  S.yen = (el, scene) => {
    const down = el.querySelector('.yen__down'), globe = el.querySelector('.yen__globe'), btn = el.querySelector('[data-act]'), fit = el.querySelector('.yen__photo');
    const A = 49, B = 74; // where the cuff starts and stops, in % of the photo
    let held = false;
    const draw = v => { down.style.setProperty('--cut', v <= 0 ? '0%' : v >= .995 ? '103%' : lerp(A, B, v) + '%'); };
    const sp = new Spring(0, { damping: 1, response: .5, on: draw });
    const go = v => { sp.to(v, { damping: v ? .9 : 1 }); press(btn, !!v); };
    btn.addEventListener('click', () => go(sp.target ? 0 : 1));
    globe.addEventListener('click', () => go(sp.target ? 0 : 1));
    if (fine) globe.style.touchAction = 'none';
    let from = 0;
    drag(globe, {
      axis: 'y',
      start: () => { held = true; from = sp.value; sp.stop(); },
      move: (_, dy) => { const span = fit.offsetHeight * (B - A) / 100; let v = from + dy / span; v = v < 0 ? rubber(v * span, span) / span : v > 1 ? 1 : v; sp.value = sp.target = v; draw(v); },
      end: (_, vy) => { held = false; const span = fit.offsetHeight * (B - A) / 100, vv = vy / span; const t = sp.value + project(vv, .99) > .5 ? 1 : 0; sp.to(t, { velocity: vv }); press(btn, !!t); }
    });
    const st = $$('.st', el);
    if (!calm && scene) {
      const order = st.map((s, i) => [s, s.getBBox().x + s.getBBox().y * .35 + i * .001]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
      const home = document.body.classList.contains('p-home');
      gsap.from(order, { y: -46, opacity: 0, duration: .5, ease: 'back.out(1.6)', stagger: { amount: 1 }, ...(home ? { scrollTrigger: { trigger: scene, start: 'top 70%', end: '32% bottom', scrub } } : { delay: .15 }) });
      gsap.fromTo(fit, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom bottom', scrub } });
      passing(scene, '22% top', v => held || go(v));
    }
    draw(0);
    return { go };
  };

  S.kambur = (el, scene) => {
    const letters = $$('.kambur__word span', el), bent = el.querySelector('.kambur__bent'), up = bent.previousElementSibling, btn = el.querySelector('[data-act]');
    const draw = v => {
      const size = parseFloat(getComputedStyle(letters[0]).fontSize);
      letters.forEach((l, i) => { const k = Math.pow(i / 5, 1.7); l.style.transform = `translateY(${k * v * size * .5}px) rotate(${k * v * 24}deg)`; });
      const m = smooth(seg(v, .2, .7)), blur = 5 * Math.sin(Math.PI * m);
      bent.style.opacity = m; up.style.filter = bent.style.filter = blur > .2 ? `blur(${blur}px)` : '';
    };
    const sp = new Spring(0, { damping: .7, response: .8, on: draw });
    const go = v => { sp.to(v, v ? { damping: .66, response: .85 } : { damping: .95, response: .45 }); press(btn, !!v); };
    btn.addEventListener('click', () => go(sp.target ? 0 : 1));
    if (scene) passing(scene, '22% top', go);
    addEventListener('resize', () => draw(sp.value));
    return { go };
  };

  S.tazele = el => {
    const glass = el.querySelector('.tz__glass'), tea = el.querySelector('.tz__tea'), spoon = el.querySelector('.tz__spoon'), hint = el.querySelector('.tz__hint'), word = el.querySelector('.tz__word span');
    let level = 1, on = false, busy = null;
    const y = l => lerp(158, 14, l);
    const say = t => { if (hint.textContent !== t) hint.textContent = t; };
    const tilt = { r: 0, up: 0, l: 1 };
    const draw = () => { glass.style.transform = `translateY(${-tilt.up}px) rotate(${tilt.r}deg)`; tea.setAttribute('transform', `translate(0 ${y(tilt.l)}) rotate(${-tilt.r} 50 0)`); };
    const pour = (d = 1.1) => { level = 1; gsap.to(tilt, { l: 1, duration: calm ? 0 : d, ease: 'power2.inOut', overwrite: 'auto', onUpdate: draw, onComplete: draw }); };
    const drink = () => {
      if (on) { say('The spoon’s on, so no more tea.'); calm || gsap.fromTo(tilt, { r: -2.4 }, { r: 0, duration: .5, ease: 'elastic.out(1.2,.3)', overwrite: true, onUpdate: draw }); return; }
      level = level <= .1 ? 0 : level - .34; if (level < .1) level = 0;
      busy && busy.kill();
      busy = gsap.timeline({ onUpdate: draw });
      if (calm) { tilt.l = level || 1; if (!level) level = 1; draw(); say(level === 1 ? 'Here’s another one.' : 'Go on, finish it.'); return; }
      busy.to(tilt, { r: 13, up: 34, duration: .28, ease: 'power3.out' }).to(tilt, { l: level, duration: .42, ease: 'power1.inOut' }, .16).to(tilt, { r: 0, up: 0, duration: .42, ease: 'power3.inOut' }, .56);
      if (level === 0) { say('Here’s another one.'); level = 1; busy.to(tilt, { l: 1, duration: 1, ease: 'power2.inOut' }, 1.1); } else say(level > .5 ? 'Go on.' : 'Go on, finish it.');
    };
    glass.addEventListener('click', drink);

    /* the spoon: pick it up and lay it across the rim */
    const rest = () => ({ x: 0, y: 0 });
    const rim = () => { spoon.style.transform = 'none'; const s = spoon.getBoundingClientRect(), g = glass.getBoundingClientRect(); draw2(); return { x: g.left + g.width / 2 - (s.left + s.width / 2), y: g.top + g.height * .02 - (s.top + s.height / 2) }; };
    let pos = { x: 0, y: 0 };
    const draw2 = () => { const r = on && !spoon.classList.contains('is-drag') ? 0 : clamp(sx.v / 160, -12, 12); spoon.style.transform = `translate(${pos.x}px,${pos.y}px) rotate(${calm ? 0 : r}deg)`; };
    const sx = new Spring(0, { damping: .82, response: .42, on: v => { pos.x = v; draw2(); } });
    const sy = new Spring(0, { damping: .82, response: .42, on: v => { pos.y = v; draw2(); } });
    const lay = (want, vx = 0, vy = 0) => {
      const t = want ? rim() : rest(); on = want;
      sx.to(t.x, { velocity: vx }); sy.to(t.y, { velocity: vy });
      spoon.setAttribute('aria-label', want ? 'Take the spoon off the glass' : 'Lay the spoon across the glass');
      say(want ? 'Yeter. That’s enough tea.' : 'Drink it. Click the glass.');
      if (!want && level < 1) pour();
    };
    let ox = 0, oy = 0;
    drag(spoon, {
      start: () => { ox = pos.x; oy = pos.y; sx.stop(); sy.stop(); },
      move: (dx, dy) => { sx.value = sx.target = pos.x = ox + dx; sy.value = sy.target = pos.y = oy + dy; draw2(); },
      end: (vx, vy) => { const t = rim(), px = pos.x + project(vx, .99), py = pos.y + project(vy, .99); const near = Math.hypot(px - t.x, py - t.y) < Math.hypot(px, py); lay(near, vx, vy); }
    });
    spoon.addEventListener('click', () => lay(!on));
    spoon.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lay(!on); } });
    addEventListener('resize', () => { const t = on ? rim() : rest(); sx.jump(t.x); sy.jump(t.y); });

    draw();
    if (!calm) {
      tilt.l = 0; draw();
      ScrollTrigger.create({ trigger: el, start: 'top 45%', once: true, onEnter: () => pour(1.5) });
      gsap.from(word, { xPercent: -9, rotation: -3, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub } });
    }
  };

  S.court = el => {
    const cs = $$('.carpet', el), out = el.closest('.hc') && el.closest('.hc').querySelector('.hc__rule'), def = out && out.textContent;
    cs.forEach(c => c.addEventListener('click', () => {
      const open = c.getAttribute('aria-pressed') !== 'true';
      cs.forEach(o => o.setAttribute('aria-pressed', o === c && open));
      if (out) out.innerHTML = open ? `<span>Flat ${c.dataset.flat}</span> ${c.dataset.rule}` : def;
    }));
    return cs;
  };

  /* a small tilt towards the pointer, on springs */
  S.tilt = (box, el, amt = 9) => {
    if (!fine || calm) return;
    const put = () => el.style.transform = `rotateX(${rx.value}deg) rotateY(${ry.value}deg)`;
    const rx = new Spring(0, { response: .5, on: put }), ry = new Spring(0, { response: .5, on: put });
    box.addEventListener('pointermove', e => { const b = box.getBoundingClientRect(); ry.to(((e.clientX - b.left) / b.width - .5) * amt * 2); rx.to(-((e.clientY - b.top) / b.height - .5) * amt * 1.4); });
    box.addEventListener('pointerleave', () => { rx.to(0); ry.to(0); });
  };
})();
