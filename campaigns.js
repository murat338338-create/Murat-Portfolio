/* No Bell and Late Game. Each block only runs where its section exists. */
(() => {
  const { calm, clamp, Spring, drag, $$, scrollTo } = M;
  const $ = (s, r = document) => r.querySelector(s);
  const when = (sel, fn) => { const el = $(sel); el && fn(el); };

  /* ---------- No Bell ---------- */
  when('[data-lb]', el => {
    if (!calm) gsap.timeline()
      .from($('.lb__photo img', el), { scale: 1.12, duration: 1.4, ease: 'expo.out' }, 0)
      .from($('.lb__photo', el), { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'expo.out' }, 0)
      .from($$('.lb__txt > *', el), { y: 30, opacity: 0, duration: .8, ease: 'expo.out', stagger: .07, clearProps: 'transform,opacity' }, .2);
    const btn = $('[data-bell]', el), dome = $('.lb__dome', btn), said = $('.lb__said', el);
    const lines = ['Ring. He can’t ring back.', 'Still nothing.', 'He isn’t ignoring you. He hasn’t got one.'];
    let ac, n = 0;
    const swing = new Spring(0, { damping: .22, response: .32, on: v => dome.style.transform = `rotate(${v}deg)` });
    const ding = () => {
      try {
        ac = ac || new AudioContext(); const t = ac.currentTime;
        [[2093, .2], [2793, .09], [4186, .05]].forEach(([f, g]) => {
          const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = f;
          v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + 1.6);
          o.connect(v).connect(ac.destination); o.start(t); o.stop(t + 1.7);
        });
      } catch {}
    };
    const ring = () => { swing.to(0, { velocity: 260 }); ding(); said.textContent = lines[n++ % lines.length]; };
    btn.addEventListener('pointerdown', ring);
    btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ring(); } });
  });

  when('[data-dist]', el => {
    const svg = $('.lbd__svg', el), at = $('.rider__at', el), r = $('.rider', el), head = $('.stag__head', el), stag = $('.stag', el);
    const num = $('.lbd__n', el), say = $('.lbd__say', el), back = $('[data-back]', el);
    const PX = 920 / 120, MIN = 6, MAX = 120;
    let m = MAX, base = MAX, fled = false;
    const look = new Spring(-40, { on: v => head.setAttribute('transform', `rotate(${v} -46 -34)`) });
    const run = new Spring(0, { on: v => { stag.setAttribute('transform', `translate(${v} 0)`); stag.style.opacity = 1 - clamp(v / 300); } });
    const draw = mm => {
      m = mm; at.setAttribute('transform', `translate(${(1040 - m * PX).toFixed(1)} 262)`);
      const d = Math.round(clamp(m, MIN, MAX)); num.textContent = d + ' m';
      r.setAttribute('aria-valuenow', d); r.setAttribute('aria-valuetext', d + ' metres');
      el.classList.toggle('is-close', m < 50);
      say.textContent = m >= 50 ? (m > 90 ? 'Plenty of room. Ride on.' : 'Fine. He’s seen you.') : m >= 25 ? 'Too close. Give him 50.' : m >= 12 ? 'He can weigh 200 kg.' : 'And run at 30 mph. You can’t.';
      look.to(m < 50 ? 0 : -40);
      if (m < 12 && !fled) { fled = true; run.to(340, { velocity: 300 }); }
    };
    const scale = () => 1200 / svg.getBoundingClientRect().width;
    const pos = new Spring(MAX, { on: draw });
    drag(r, {
      axis: 'x',
      start: () => { pos.stop(); base = m; },
      move: dx => { let v = base - dx * scale() / PX; if (v > MAX) v = MAX + M.rubber(v - MAX, 30); if (v < MIN) v = MIN - M.rubber(MIN - v, 10); pos.jump(v); },
      end: vx => { const v = clamp(m, MIN, MAX); if (v !== m) pos.to(v, { velocity: -vx * scale() / PX }); }
    });
    r.addEventListener('keydown', e => {
      const k = { ArrowLeft: 5, ArrowDown: 5, ArrowRight: -5, ArrowUp: -5, Home: 999, End: -999 }[e.key];
      if (k === undefined) return; e.preventDefault(); pos.to(clamp(m + k, MIN, MAX));
    });
    back.addEventListener('click', () => { pos.to(MAX, { response: .6 }); fled = false; run.to(0); });
    look.jump(-40); draw(MAX);
  });

  when('[data-phone]', el => {
    const sc = $('.lba__screen', el), clock = $('.lba__s--1 span', el); let t0 = 0, timer;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-go]'); if (!b) return;
      sc.dataset.step = b.dataset.go; clearInterval(timer);
      if (b.dataset.go === '1') {
        t0 = Date.now(); clock.textContent = '00:00';
        timer = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); clock.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 1000);
      }
      $(`.lba__s--${b.dataset.go} button`, el).focus({ preventScroll: true });
    });
  });

  /* ---------- Late Game ---------- */
  const TEAMS = [['Freedom Pass', '#5b9fd6', '#10213f'], ['Early Doors', '#c8452c', '#f6ecdc'], ['Half Six', '#e3a92b', '#2a1a0c'], ['The Allotments', '#3f6b3a', '#f6ecdc']];
  when('[data-lg]', el => {
    const no = $('.lg__no', el);
    if (calm) return;
    const c = { n: 0 };
    gsap.timeline()
      .from($$('.lg__h span', el), { yPercent: 110, duration: 1, ease: 'expo.out', stagger: .08 }, 0)
      .from($('.lg__photo', el), { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.1, ease: 'expo.out' }, .1)
      .from($$('.lg__t p', el), { y: 24, opacity: 0, duration: .8, ease: 'expo.out', stagger: .07, clearProps: 'transform,opacity' }, .35)
      .to(c, { n: 71, duration: 1.4, ease: 'expo.out', onUpdate: () => no.textContent = Math.round(c.n) }, .2);
  });

  when('[data-shirt]', el => {
    const f = $('form', el), flip = $('.lgs__flip', el), say = $('.lgs__say', el), turn = $('[data-flipshirt]', el);
    const fr = $('.lgs__front', el), bk = $('.lgs__back', el), year = new Date().getFullYear();
    const paint = () => {
      const y = +f.y.value, t = TEAMS[+f.t.value || 0], age = y ? year - y : 0;
      const n = age > 0 && age < 120 ? String(age) : '?';
      [fr, bk].forEach(s => { s.style.setProperty('--c', t[1]); s.style.setProperty('--k', t[2]); $('.vn', s).textContent = n; });
      $('.vt', fr).textContent = t[0].toUpperCase(); $('.vt', bk).textContent = (f.n.value.trim() || 'Your name').toUpperCase();
      el.classList.toggle('is-young', age > 0 && age < 65);
      say.textContent = n === '?' ? 'Put in the year you were born.' : age < 65 ? `Number ${age}? Come back in ${65 - age} year${65 - age === 1 ? '' : 's'}.` : age > 105 ? `Number ${age}. Are you sure?` : `Number ${age}. You’re in.`;
    };
    f.addEventListener('input', paint);
    turn.addEventListener('click', () => { const on = turn.getAttribute('aria-pressed') !== 'true'; turn.setAttribute('aria-pressed', on); flip.classList.toggle('is-back', on); turn.textContent = on ? 'Show the front' : 'Turn it round'; });
    $$('[data-team]').forEach(b => b.addEventListener('click', () => { f.t.value = b.dataset.team; paint(); scrollTo(el.getBoundingClientRect().top + scrollY); }));
    paint();
  });

  when('[data-ticket]', el => {
    const stub = $('.tk__stub', el), say = $('.lgk__say', el), btn = $('[data-tear]', el);
    let torn = false, x = 0;
    const put = v => stub.style.transform = `translateX(${v}px) rotate(${v * .06}deg)`;
    const back = new Spring(0, { on: v => { x = v; put(v); } });
    const tear = vx => {
      torn = true; el.classList.add('is-torn'); say.textContent = 'See you Tuesday.'; btn.textContent = 'Another ticket';
      if (calm) { stub.style.opacity = 0; return; }
      gsap.to(stub, { x: x + 140 + Math.max(0, vx) * .12, y: 260, rotation: 28, opacity: 0, duration: .7, ease: 'power2.in' });
    };
    const reset = () => {
      torn = false; el.classList.remove('is-torn'); say.textContent = ''; btn.textContent = 'Tear it';
      gsap.killTweensOf(stub); gsap.set(stub, { clearProps: 'all' }); x = 0;
      if (!calm) gsap.from(stub, { opacity: 0, x: 30, duration: .4, ease: 'expo.out', clearProps: 'all' });
    };
    drag(stub, {
      axis: 'x',
      start: () => back.stop(),
      move: dx => { if (torn) return; x = dx > 0 ? dx : M.rubber(dx, 60); put(x); },
      end: vx => { if (torn) return; if (x > 90 || vx > 500) tear(vx); else back.to(0, { velocity: vx }); }
    });
    const act = () => torn ? reset() : tear(0);
    btn.addEventListener('click', act);
    stub.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
  });

  /* a season you can play one Tuesday at a time; the table re-sorts itself */
  when('[data-season]', el => {
    const FIX = JSON.parse(el.dataset.season), rows = $$('.lgl__row', el), res = $('.lgl__res', el), wk = $('.lgl__wk', el);
    const play = $('[data-play]', el), reset = $('[data-reset]', el);
    const NOTES = ['Number 82 scored from the line. Tea was late.', 'Two players turned up in the wrong kit. Both stayed.', 'Half Six asked for a rematch before the final whistle.', 'Someone’s grandson came to watch and was told to sit still.', 'A three-pointer, two hands, both feet on the floor.', 'The Allotments brought courgettes for everyone.', 'Freedom Pass came by bus, all five of them.', 'Early Doors were in before the caretaker.', 'Nobody ran. Everybody was tired anyway.'];
    let w, st, seed;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const start = () => {
      w = 0; seed = 4242; st = TEAMS.map(() => ({ p: 0, w: 0, pts: 0, d: 0 }));
      res.innerHTML = ''; wk.textContent = 'Nine Tuesdays, four teams. Nobody has played yet.';
      play.textContent = 'Play the first Tuesday'; play.disabled = false; reset.hidden = true; draw();
    };
    const draw = () => {
      const order = st.map((s, i) => i).sort((a, b) => st[b].pts - st[a].pts || st[b].d - st[a].d || a - b);
      order.forEach((t, r) => { const row = rows[t]; row.style.setProperty('--r', r); $('.lgl__pos', row).textContent = r + 1; $('.p', row).textContent = st[t].p; $('.w', row).textContent = st[t].w; $('.pts', row).textContent = st[t].pts; row.classList.toggle('is-top', w === FIX.length && r === 0); });
      return order;
    };
    play.addEventListener('click', () => {
      if (w >= FIX.length) return;
      const [date, games] = FIX[w];
      res.innerHTML = games.map(([a, b]) => {
        let x = 8 + Math.floor(rnd() * 13), y = 8 + Math.floor(rnd() * 13); if (x === y) x++;
        const win = x > y ? a : b, lose = x > y ? b : a;
        [a, b].forEach(t => st[t].p++); st[win].w++; st[win].pts += 2; st[a].d += x - y; st[b].d += y - x;
        return `<li><span style="--c:${TEAMS[a][1]};--k:${TEAMS[a][2]}">${TEAMS[a][0]}</span><b>${x}–${y}</b><span style="--c:${TEAMS[b][1]};--k:${TEAMS[b][2]}">${TEAMS[b][0]}</span></li>`;
      }).join('');
      w++; const order = draw();
      wk.textContent = w === FIX.length ? `${TEAMS[order[0]][0]} win season one.` : `Tuesday ${date}. ${NOTES[w - 1]}`;
      if (!calm) gsap.from(res.children, { y: 14, opacity: 0, duration: .5, ease: 'expo.out', stagger: .06 });
      play.textContent = w === FIX.length ? 'Season over' : 'Play the next Tuesday'; play.disabled = w === FIX.length; reset.hidden = false;
      if (w === FIX.length) reset.focus({ preventScroll: true });
    });
    reset.addEventListener('click', start);
    start();
  });

  /* a flyer with tabs you tear off */
  when('[data-flyer]', el => {
    const tabs = $$('.fl__tab', el), say = $('.lgn__say', el), again = $('[data-repin]', el);
    const count = () => {
      const n = tabs.filter(t => t.classList.contains('is-gone')).length;
      say.textContent = n ? (n === tabs.length ? 'All gone. Better bring more chairs.' : `${n} tab${n > 1 ? 's' : ''} gone. That’s ${n} more on Tuesday, maybe.`) : '';
      again.hidden = !n;
    };
    const tear = (t, vy = 0) => {
      if (t.classList.contains('is-gone')) return;
      t.classList.add('is-gone'); t.setAttribute('aria-disabled', 'true');
      const ghost = t.cloneNode(true); ghost.classList.add('fl__fall'); ghost.removeAttribute('tabindex'); ghost.setAttribute('aria-hidden', 'true');
      t.append(ghost); count();
      if (calm) { ghost.remove(); return; }
      gsap.fromTo(ghost, { y: t._y || 0 }, { y: 320 + Math.max(0, vy) * .1, rotation: (Math.random() - .5) * 50, opacity: 0, duration: .9, ease: 'power2.in', onComplete: () => ghost.remove() });
      t.style.transform = '';
    };
    tabs.forEach(t => {
      drag(t, {
        axis: 'y',
        move: (dx, dy) => { if (t.classList.contains('is-gone')) return; t._y = dy > 0 ? dy : M.rubber(dy, 40); t.style.transform = `translateY(${t._y}px) rotate(${t._y * .08}deg)`; },
        end: (vx, vy) => { if (t.classList.contains('is-gone')) return; if (t._y > 40 || vy > 400) tear(t, vy); else { const sp = new Spring(t._y, { on: v => t.style.transform = `translateY(${v}px) rotate(${v * .08}deg)` }); sp.to(0, { velocity: vy }); } t._y = 0; }
      });
      t.addEventListener('click', () => tear(t));
      t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tear(t); } });
    });
    again.addEventListener('click', () => {
      tabs.forEach(t => { t.classList.remove('is-gone'); t.removeAttribute('aria-disabled'); t.style.transform = ''; });
      if (!calm) gsap.from($('.fl', el), { rotation: -6, y: -30, opacity: 0, duration: .6, ease: 'expo.out', clearProps: 'all' });
      count(); tabs[0].focus({ preventScroll: true });
    });
  });
})();
