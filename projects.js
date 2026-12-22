/* Project pages. Each block only runs where its section exists. */
(() => {
  const { calm, fine, scrub, scrollTo, clamp, lerp, seg, smooth, project, Spring, drag, $$ } = M;
  const $ = s => document.querySelector(s);
  const when = (sel, fn) => { const el = $(sel); el && fn(el); };
  const scene = (el, on) => calm ? on(1) : ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', scrub, onUpdate: s => on(s.progress), onRefresh: s => on(s.progress) });

  /* ---------- heroes ---------- */
  when('[data-droop]', el => {
    const d = Scenes.droop(el), s = el.closest('.scene');
    if (calm) return;
    gsap.from(d.letters, { yPercent: -60, opacity: 0, duration: .9, ease: 'expo.out', stagger: .06, clearProps: 'opacity,transform' });
    Scenes.passing(s, '20% top', d.go);
  });
  when('[data-yen]', el => Scenes.yen(el, el.closest('.scene')));
  when('[data-kambur]', el => Scenes.kambur(el, el.closest('.scene')));
  when('[data-tz]', el => Scenes.tazele(el));
  when('[data-hc-hero]', el => {
    const cs = Scenes.court(el.querySelector('[data-court]'));
    if (calm) return;
    const t = $$('.hc__title path', el); t.forEach(p => p.setAttribute('pathLength', 1));
    const tl = gsap.timeline();
    // on phones the court is a flat stack of carpets, so it only settles in; tilting it would push it off the screen
    const flat = matchMedia('(max-width:760px)').matches;
    tl.fromTo(el.querySelector('.court'), { rotationX: 0, scale: .94 }, { rotationX: flat ? 0 : 34, scale: 1, duration: 1.6, ease: 'expo.out' }, .15);
    tl.fromTo(t, { strokeDasharray: '1.02 1.02', strokeDashoffset: 1.02 }, { strokeDashoffset: 0, duration: .7, ease: 'power2.inOut', stagger: .05 }, 0);
    cs.forEach((c, i) => tl.fromTo(c, { clipPath: i % 4 < 2 ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .75, ease: 'expo.out' }, .25 + (i % 4) * .08 + (i > 3 ? .16 : 0)));
    tl.fromTo('.court__lines path', { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, .75);
  });

  /* ---------- Droop ---------- */
  when('[data-longer]', el => {
    if (calm) return;
    gsap.fromTo(el.querySelector('em'), { scaleY: 1 }, { scaleY: 1.8, ease: 'none', scrollTrigger: { trigger: el, start: 'top 65%', end: 'top 12%', scrub } });
    gsap.fromTo(el.querySelector('span'), { yPercent: 0 }, { yPercent: 78, ease: 'none', scrollTrigger: { trigger: el, start: 'top 65%', end: 'top 12%', scrub } });
  });
  when('[data-rib]', el => {
    const svg = el.querySelector('svg'), rib = el.querySelector('.rib'), n = 11; let h = '<defs><clipPath id="rb"><rect id="rbc" x="0" width="300" rx="150"/></clipPath></defs><g clip-path="url(#rb)"><rect width="300" height="520" fill="#f4511e"/>';
    for (let i = 0; i < n; i++) h += '<rect class="r" x="0" width="300" fill="#123f2f"/>';
    svg.innerHTML = h + '</g>';
    const rs = $$('.r', svg), clip = svg.querySelector('#rbc');
    scene(el, p => {
      const v = smooth(seg(p, .12, .82)), H = lerp(300, 505, v), top = 260 - H / 2, cell = H / n, solid = lerp(cell + .6, 300 / n * .82, v);
      clip.setAttribute('y', top); clip.setAttribute('height', H);
      rs.forEach((r, i) => { r.setAttribute('y', top + cell * i + (cell - solid) / 2); r.setAttribute('height', solid); });
      rib.classList.toggle('is-low', v > .45);
    });
  });

  /* ---------- Yen ---------- */
  when('[data-sw]', el => {
    const ps = $$('.sw__p', el), bs = $$('.sw__t button', el), h = el.querySelector('h2'), t = el.querySelector('.sw__t'); let now = 0;
    const pick = i => {
      if (i === now) return; const p = ps[i], old = ps[now], r = bs[i].getBoundingClientRect(), b = p.getBoundingClientRect(); now = i;
      gsap.killTweensOf(ps); ps.forEach(q => { q.style.zIndex = q === p ? 2 : q === old ? 1 : 0; q === old || q === p || q.removeAttribute('data-on'); q.style.clipPath = ''; });
      old.setAttribute('data-on', '');
      const cx = (r.left + r.width / 2 - b.left) / b.width * 100, cy = (r.top + r.height / 2 - b.top) / b.height * 100;
      if (calm) p.setAttribute('data-on', '');
      else gsap.fromTo(p, { clipPath: `circle(0% at ${cx}% ${cy}%)` }, { clipPath: `circle(120% at ${cx}% ${cy}%)`, duration: .8, ease: 'power3.out', onComplete() { p.setAttribute('data-on', ''); p.style.clipPath = ''; old.removeAttribute('data-on'); } });
      if (calm) old.removeAttribute('data-on');
      bs.forEach((x, j) => x.setAttribute('aria-pressed', j === i)); h.textContent = bs[i].getAttribute('aria-label'); t.style.color = bs[i].dataset.ink; t.style.setProperty('--ring', bs[i].dataset.ink);
    };
    t.style.color = bs[0].dataset.ink; t.style.zIndex = 3;
    let st = null;
    if (!calm) st = ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: s => pick(Math.min(3, Math.floor(s.progress * 4))) });
    bs.forEach((b, i) => b.addEventListener('click', () => st ? (pick(i), scrollTo(lerp(st.start, st.end, (i + .5) / 4), .5)) : pick(i)));
  });
  when('[data-turn]', el => {
    const btn = el.querySelector('button'), pic = btn.firstElementChild, F = 24; let a = 0, playing = false, seen = false, f = -1;
    const draw = v => { a = v; const n = ((Math.round(v / 15) % F) + F) % F; if (n === f) return; f = n; pic.style.backgroundPosition = `${(n % 6) * 20}% ${Math.floor(n / 6) * 33.3333}%`; };
    const sp = new Spring(0, { damping: 1, response: .9, on: draw });
    const spin = (_, ms) => { if (seen && playing) { sp.value = sp.target = a + ms * .045; draw(sp.value); } };
    if (!calm) { playing = true; gsap.ticker.add(spin); ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: s => seen = s.isActive }); }
    btn.addEventListener('click', () => { playing = !playing; if (calm) sp.jump(a + 45); });
    let g = 0;
    drag(btn, { axis: 'x', start: () => { playing = false; sp.stop(); g = a; }, move: dx => { sp.value = sp.target = g - dx * .6; draw(sp.value); }, end: vx => sp.to(a - project(vx * .6, .9965), { velocity: -vx * .6 }) });
    draw(0);
  });

  /* ---------- Kambur: one drawing that bends ---------- */
  when('[data-pose]', el => {
    const split = (p, t = .55) => { const m = (a, b) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], [a, b, c, d] = p, ab = m(a, b), bc = m(b, c), cd = m(c, d), x = m(ab, bc), y = m(bc, cd), z = m(x, y); return [a, ab, x, z, y, cd, d]; };
    const V = [
      { b: [[84.1, 359.6], [79.3, 275.7], [84.1, 203.8], [100.9, 146.2]], h: [110.5, 98.3], n: split([[359.8, 359.6], [359.8, 283.7], [359.8, 207.8], [359.8, 131.9]]), s: [[304.7, 139.1], [304.7, 83.9], [415, 83.9], [415, 139.1]] },
      { b: [[79.3, 359.6], [65, 282.9], [88.9, 201.4], [139.3, 165.4]], h: [160.9, 122.3], n: split([[359.8, 359.6], [359.8, 251.7], [364.6, 179.8], [314.3, 158.2]]), s: [[258, 199.2], [232.1, 150.5], [329.5, 98.8], [355.4, 147.4]] },
      { b: [[53, 359.6], [19.4, 275.7], [48.2, 189.4], [115.3, 199]], h: [151.3, 187], n: [[359.8, 359.6], [359.8, 239.7], [386.2, 167.8], [321.5, 167.8], [283.1, 167.8], [268.7, 196.6], [264, 225.4]], s: [[212.1, 267], [198.8, 213.5], [305.8, 186.8], [319.1, 240.3]] }];
    const mix = (k, i, t) => V[i][k].map((p, j) => [lerp(p[0], V[i + 1][k][j][0], t), lerp(p[1], V[i + 1][k][j][1], t)]);
    const P = a => a.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' ');
    const q = s => el.querySelector(s), body = q('.body'), head = q('.head'), neck = q('.neck'), shade = q('.shade'), ray = q('.ray'), bs = $$('.pose__s button', el);
    const draw = v => {
      v = clamp(v, 0, 2); const i = Math.min(1, Math.floor(v)), t = v - i, b = mix('b', i, t), n = mix('n', i, t), s = mix('s', i, t), hx = lerp(V[i].h[0], V[i + 1].h[0], t), hy = lerp(V[i].h[1], V[i + 1].h[1], t);
      body.setAttribute('d', `M${P([b[0]])}C${P(b.slice(1))}`); head.setAttribute('cx', hx); head.setAttribute('cy', hy);
      neck.setAttribute('d', `M${P([n[0]])}C${P(n.slice(1))}`); shade.setAttribute('d', `M${P([s[0]])}C${P(s.slice(1))}Z`);
      ray.setAttribute('d', `M${hx + 34} ${hy + 16}L343 345`);
      const near = Math.round(v); bs.forEach((x, j) => x.setAttribute('aria-pressed', j === near));
    };
    const sp = new Spring(0, { damping: .8, response: .5, on: draw });
    let st = null;
    if (!calm) st = ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: s => sp.to(smooth(seg(s.progress, .08, .45)) + smooth(seg(s.progress, .5, .9))) });
    bs.forEach((b, i) => b.addEventListener('click', () => { sp.to(i); st && scrollTo(lerp(st.start, st.end, [0, .475, .95][i]), .6); }));
    draw(0);
  });
  when('[data-spin-slow] img', im => calm || gsap.fromTo(im, { rotation: -40, scale: 1.05 }, { rotation: 40, scale: 1.05, ease: 'none', scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom top', scrub } }));

  /* ---------- Tazele ---------- */
  if (!calm) $$('[data-shade] .fill').forEach((r, i) => gsap.from(r, { y: 152, duration: 1.4, delay: i * .16, ease: 'power2.inOut', scrollTrigger: { trigger: r.closest('.shades'), start: 'top 55%', once: true } }));
  when('[data-sauce]', el => {
    const btn = el.querySelector('button'), svg = btn.firstElementChild; let mine = 0, sc = 0;
    const draw = () => svg.style.transform = `rotate(${mine + sc}deg)`;
    const sp = new Spring(0, { damping: .85, response: .8, on: v => { mine = v; draw(); } }), one = 360 / 7;
    btn.addEventListener('click', () => sp.to(Math.round(sp.target / one) * one + one, { damping: .8, response: .6 }));
    let c, a0, g, lastA; const ang = e => Math.atan2(e.clientY - c.y, e.clientX - c.x) * 180 / Math.PI;
    drag(btn, {
      start: e => { const r = btn.getBoundingClientRect(); c = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; sp.stop(); lastA = ang(e); g = mine; },
      move: (_, __, e) => { const a = ang(e); g += ((a - lastA + 540) % 360) - 180; lastA = a; sp.value = sp.target = mine = g; draw(); },
      end: (vx, vy) => { const r = lastA * Math.PI / 180, w = (-Math.sin(r) * vx + Math.cos(r) * vy) / c.r * 180 / Math.PI; sp.to(mine + project(w, .998), { velocity: w, damping: 1, response: 1.6 }); }
    });
    if (!calm) ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', scrub, onUpdate: s => { sc = s.progress * 150; draw(); } });
  });
  when('[data-swing] img', im => {
    if (calm) return;
    im.style.transformOrigin = '50% -10%'; im.style.top = '-6%'; im.style.height = '116%';
    const sp = new Spring(0, { damping: .16, response: 1.5, on: v => im.style.transform = `scale(1.07) rotate(${v}deg)` });
    ScrollTrigger.create({ trigger: im.parentElement, start: 'top bottom', end: 'bottom top', onUpdate: s => { sp.to(0); sp.v = clamp(sp.v + s.getVelocity() / 900, -9, 9); } });
    im.style.transform = 'scale(1.07)';
  });

  /* ---------- Home Court ---------- */
  when('[data-floor]', el => {
    const btn = el.querySelector('.floor__b'), ims = $$('img', btn), li = $$('.floor__l li', el);
    const T = { stone: [570, 360], tarmac: [446, 316], smooth: [336, 307], carpets: [226, 301], lines: [116, 301], clear: [6, 295] };
    let k = 1; const fit = () => { k = Math.min(btn.clientWidth / 880, btn.clientHeight / 1000); };
    const draw = v => {
      ims.forEach(im => { const [a, b] = T[im.dataset.k]; im.style.transform = `translate(${(-435 + (im.dataset.k === 'clear' ? -3 : 0)) * k}px,${lerp(b, a, v) * k}px) scale(${k})`; });
      const n = clamp(Math.floor(v * 6.99), 0, 6), phone = innerWidth <= 760;
      li.forEach((l, i) => { const on = 5 - i < n; l.classList.toggle('is-now', phone && (n ? 6 - i === n : false)); l.style.opacity = phone ? '' : on ? 1 : .18; l.style.transition = 'opacity .3s'; });
    };
    const sp = new Spring(0, { damping: 1, response: .35, on: draw });
    let st = null; fit(); draw(calm ? 1 : 0); sp.value = sp.target = calm ? 1 : 0;
    if (!calm) st = ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: s => sp.to(smooth(seg(s.progress, .06, .86)), { damping: 1, response: .3 }), onRefresh: () => { fit(); draw(sp.value); } });
    btn.addEventListener('click', () => { const t = sp.target > .5 ? 0 : 1; sp.to(t, { damping: .82, response: .6 }); });
    addEventListener('resize', () => { fit(); draw(sp.value); });
  });
  when('[data-bounce]', el => {
    const box = el.querySelector('.bounce__d'), ball = el.querySelector('.ball'), sh = el.querySelector('.bounce__sh'), KEEP = 1.06 / 1.8, g = 9.81;
    let h = 1.8, v = 0, going = false, squash = 0, spin = 0;
    const span = () => box.clientHeight - 74 - ball.offsetHeight;
    const draw = () => { const q = squash * .16; ball.style.transform = `translateY(${-h / 1.8 * span()}px) scale(${1 + q * .7},${1 - q})`; ball.firstElementChild.style.transform = `rotate(${spin}deg)`; const f = 1 - clamp(h / 2); sh.style.transform = `scaleX(${.45 + f * .6})`; sh.style.opacity = .25 + f * .75; };
    const tick = (_, ms) => {
      let dt = Math.min(ms, 50) / 1000 / 1.15; squash *= Math.exp(-dt * 26);
      while (dt > 0) { const s = Math.min(dt, 1 / 480); dt -= s; v -= g * s; h += v * s; if (h <= 0) { h = 0; const hit = -v; v = hit * Math.sqrt(KEEP); squash = Math.max(squash, clamp(hit / 6)); if (v < .45) { v = 0; squash = 0; stop(); break; } } }
      spin += .6 * (h > 0); draw();
    };
    const stop = () => { going = false; gsap.ticker.remove(tick); };
    const drop = from => { h = from; v = 0; if (calm) { h = 0; return draw(); } if (!going) { going = true; gsap.ticker.add(tick); } };
    ball.addEventListener('click', () => drop(1.8));
    let h0 = 0;
    drag(ball, { slop: 4, axis: 'y', start: () => { stop(); squash = 0; h0 = h; }, move: (_, dy) => { h = clamp(h0 - dy / span() * 1.8, 0, 2.05); draw(); }, end: (_, vy) => { drop(h); v = clamp(-vy / span() * 1.8, -8, 3); } });
    draw(); addEventListener('resize', draw);
    calm || ScrollTrigger.create({ trigger: box, start: 'top 45%', once: true, onEnter: () => drop(1.8) });
  });

  /* ---------- Fresha: hold the scanner over the plate and it reads ---------- */
  when('[data-fr]', el => {
    const D = JSON.parse(el.dataset.fr), C = 2 * Math.PI * 372, c = 2 * Math.PI * 33, q = s => el.querySelector(s);
    const box = q('.fr'), foods = $$('.f', el), plate = q('.fr__plate'), dev = q('.fr__dev'), arc = q('.r-a'), track = q('.r-t'), sArc = q('.s-arc'), sN = q('.s-n'), sT = q('.s-t'), num = q('.fr__n'), say = q('.fr__say'), what = q('.fr__what');
    let now = 0, read = 1, held = false, x = 0, y = 0, tw = null, words = '';
    const put = (n, t) => { if (n.textContent !== t) n.textContent = t; };
    const show = () => {
      const d = D[now], done = read > .995, pct = d.pct === null ? null : Math.round(d.pct * read);
      arc.style.stroke = track.style.stroke = sArc.style.stroke = d.ring; sArc.style.stroke = d.pct === null ? '#7d8a83' : d.ring;
      if (d.pct === null) { arc.setAttribute('stroke-dasharray', '58 39.39'); arc.style.opacity = read; arc.style.rotate = ''; sArc.setAttribute('stroke-dasharray', '9 8.3'); }
      else { arc.style.opacity = read > 0 ? 1 : 0; arc.setAttribute('stroke-dasharray', `${C * d.pct / 100 * read} ${C}`); sArc.setAttribute('stroke-dasharray', `${c * d.pct / 100 * read} ${c}`); }
      const idle = read <= 0;
      put(sN, idle ? 'Ready' : d.pct === null ? '–' : pct + '%'); sN.setAttribute('font-size', idle ? 18 : 23); put(sT, done ? d.say.replace('.', '') : '');
      put(num, idle ? 'Hold it' : d.pct === null ? (done ? 'Can’t tell' : '–') : pct + '%');
      const w = done ? d.say : idle ? 'over the plate.' : 'Reading…'; if (w !== words) { words = w; put(say, w); } put(what, d.what);
    };
    const scan = on => { tw && tw.kill(); const s = { r: read }; if (calm) { read = on ? 1 : 0; return show(); } tw = gsap.to(s, { r: on ? 1 : 0, duration: on ? 1.05 * (1 - read) + .05 : .3, ease: on ? 'power2.out' : 'power2.out', onUpdate() { read = s.r; show(); }, onComplete() { read = on ? 1 : 0; show(); } }); };
    const place = () => dev.style.transform = `translate(${x}px,${y}px) rotate(${calm ? 0 : clamp(sx.v / 260, -9, 9)}deg)`;
    const sx = new Spring(0, { damping: .85, response: .5, on: v => { x = v; place(); } }), sy = new Spring(0, { damping: .85, response: .5, on: v => { y = v; place(); } });
    const over = () => { const d = dev.getBoundingClientRect(), p = plate.getBoundingClientRect(); return Math.hypot(d.left + d.width * .2 - p.left - p.width / 2, d.top + d.height * .16 - p.top - p.height / 2) < p.width * .5; };
    let on = true;
    const check = () => { const o = over(); if (o !== on) { on = o; scan(o); } };
    const go = i => {
      if (i === now) return; const a = foods[now], b = foods[i], dir = i > now ? 1 : -1; now = i;
      box.style.setProperty('--bg', D[i].bg); box.style.setProperty('--ink', D[i].ink);
      foods.forEach(f => { if (f !== a && f !== b) { gsap.killTweensOf(f); f.style.visibility = 'hidden'; } });
      b.style.visibility = 'visible'; tw && tw.kill(); read = 0; show();
      if (calm) { a.style.visibility = 'hidden'; read = 1; return show(); }
      gsap.to(a, { x: -dir * innerWidth * .9, rotation: -dir * 140, duration: .6, ease: 'power3.in', overwrite: true, onComplete: () => a.style.visibility = 'hidden' });
      gsap.fromTo(b, { x: dir * innerWidth * .8, rotation: dir * 150 }, { x: 0, rotation: 0, duration: .85, ease: 'expo.out', delay: .12, overwrite: true });
      if (!held) { sx.to(innerWidth * .12); sy.to(innerHeight * .14); gsap.delayedCall(.55, () => { if (!held && now === i) { sx.to(0); sy.to(0); on = true; scan(true); } }); }
    };
    let ox, oy;
    drag(dev, { slop: 3, start: () => { held = true; ox = x; oy = y; sx.stop(); sy.stop(); }, move: (dx, dy) => { sx.value = sx.target = x = ox + dx; sy.value = sy.target = y = oy + dy; place(); check(); }, end: (vx, vy) => { held = false; sx.to(0, { velocity: vx }); sy.to(0, { velocity: vy }); if (!on) { on = true; scan(true); } } });
    let st = null;
    if (!calm) { st = ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: s => go(Math.min(3, Math.floor(s.progress * 4))) }); read = 0; sx.jump(innerWidth * .3); sy.jump(innerHeight * .3); gsap.delayedCall(.35, () => { sx.to(0); sy.to(0); scan(true); }); }
    el.querySelector('.btn').addEventListener('click', () => { const n = (now + 1) % 4; st ? scrollTo(lerp(st.start, st.end, (n + .5) / 4), n ? .7 : 1) : go(n); });
    show();
  });
  if (!calm) {
    when('.sniff', el => { const n = el.querySelector('.sniff__n svg'); gsap.fromTo(n, { xPercent: -70 }, { xPercent: 0, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 80%', end: 'top 10%', scrub } }); gsap.to(n, { keyframes: { scaleX: [1, 1.04, 1, 1.04, 1], scaleY: [1, .985, 1, .985, 1] }, transformOrigin: '30% 70%', duration: .9, scrollTrigger: { trigger: el, start: 'top 12%' } }); });
    $$('[data-fposts] [data-arc]').forEach((a, i) => { const s = { v: 0 }, L = 2337.35 * a.dataset.arc / 100; a.setAttribute('stroke-dasharray', `0 2338`); gsap.to(s, { v: 1, duration: 1.2, delay: i * .12, ease: 'power2.inOut', onUpdate: () => a.setAttribute('stroke-dasharray', `${L * s.v} 2338`), scrollTrigger: { trigger: a.closest('.fp'), start: 'top 70%', once: true } }); });
  }
  when('[data-bin]', el => {
    const b = el.querySelector('.bin'), lid = el.querySelector('.bin__lid'), print = el.querySelector('.bin__print'), sp = new Spring(0, { damping: .7, response: .7, on: v => { lid.style.transform = `rotateX(${v * 104}deg)`; print.style.opacity = v * 104 > 90 ? 0 : 1; } });
    const go = v => { sp.to(v, v ? { damping: .75, response: .75 } : { damping: .55, response: .5 }); b.setAttribute('aria-label', v ? 'Close the bin' : 'Open the bin'); };
    b.addEventListener('click', () => go(sp.target ? 0 : 1));
    Scenes.passing(el, 'center 62%', go);
  });
  when('[data-film]', b => { const v = $('.film video'); const say = p => { b.textContent = p ? 'Pause the film' : 'Play the film'; b.setAttribute('aria-pressed', p); }; b.addEventListener('click', () => v.paused ? v.play() : v.pause()); v.addEventListener('play', () => say(true)); v.addEventListener('pause', () => say(false)); v.addEventListener('click', () => b.click()); });
  /* ---------- Anatude: climb the Annapurna trail and the layers change ---------- */
  when('[data-an-climb]', el => {
    const m = el.querySelector('[data-m]'), place = el.querySelector('[data-place]'), vent = el.querySelector('[data-vent]'), dot = el.querySelector('[data-dot]'), hi = el.querySelector('.anc__hi');
    const L = k => el.querySelector(`[data-layer="${k}"]`);
    const C = [[232, 87, 42], [91, 63, 196], [20, 26, 58]];
    const mix = t => { const [a, b, u] = t < .5 ? [C[0], C[1], t * 2] : [C[1], C[2], t * 2 - 1]; return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * u)).join(',')})`; };
    const show = p => {
      const h = Math.round(822 + (8091 - 822) * p);
      m.textContent = h.toLocaleString('en-GB');
      place.textContent = h < 2000 ? 'Pokhara' : h < 3600 ? 'Rhododendron forest' : h < 6000 ? 'Annapurna Base Camp' : 'Towards Annapurna I';
      L('mid').classList.toggle('is-on', h >= 2500); L('shell').classList.toggle('is-on', h >= 4000);
      vent.textContent = h < 3600 ? 'open' : 'shut';
      el.style.setProperty('--bg', mix(p)); dot.style.bottom = `${(p * 100).toFixed(1)}%`;
      hi.style.opacity = clamp((h - 3400) / 900);
    };
    scene(el.closest('.scene'), show);
  });
  when('[data-app]', d => {
    const f = d.querySelector('iframe');
    let back = null;
    const open = e => { back = e.currentTarget; if (!f.src) f.src = f.dataset.src; d.showModal(); M.lenis && M.lenis.stop && M.lenis.stop(); };
    document.querySelectorAll('[data-app-open]').forEach(b => b.addEventListener('click', open));
    d.querySelector('[data-app-close]').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => { M.lenis && M.lenis.start && M.lenis.start(); back && back.focus(); });
  });
  M.common();
})();
