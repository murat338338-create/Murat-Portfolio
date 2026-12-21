/* Shared motion: smooth scroll, springs, dragging, nav, headings. */
(() => {
  const html = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if ('scrollRestoration' in history && location.hash) history.scrollRestoration = 'auto';

  let lenis = null;
  if (!calm && fine) {
    lenis = new Lenis({ lerp: .14, anchors: { duration: 1 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (y, duration = .9) => lenis ? lenis.scrollTo(y, { duration }) : scrollTo_(y);
  const scrollTo_ = y => window.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const smooth = t => t * t * (3 - 2 * t);
  const rubber = (over, dim) => Math.sign(over) * (Math.abs(over) * dim * .55) / (dim + .55 * Math.abs(over));
  const project = (v, d = .998) => (v / 1000) * d / (1 - d);

  /* A spring you can grab at any moment: it always carries on from where it is and how fast it's going. */
  class Spring {
    constructor(value, { damping = 1, response = .4, on } = {}) {
      Object.assign(this, { value, target: value, v: 0, damping, response, on, live: false });
      this.tick = (_, ms) => {
        let left = Math.min(ms, 64) / 1000;
        const w = 2 * Math.PI / this.response;
        while (left > 0) {
          const dt = Math.min(left, 1 / 240); left -= dt;
          this.v += (-w * w * (this.value - this.target) - 2 * this.damping * w * this.v) * dt;
          this.value += this.v * dt;
        }
        if (Math.abs(this.v) < .01 && Math.abs(this.value - this.target) < .001) { this.value = this.target; this.v = 0; this.stop(); }
        this.on && this.on(this.value, this.v);
      };
    }
    to(target, { velocity, damping, response } = {}) {
      this.target = target;
      if (velocity !== undefined) this.v = velocity;
      if (damping) this.damping = damping;
      if (response) this.response = response;
      if (calm) return this.jump(target);
      if (!this.live) { this.live = true; gsap.ticker.add(this.tick); }
    }
    jump(v) { this.value = this.target = v; this.v = 0; this.stop(); this.on && this.on(v, 0); }
    stop() { if (this.live) { this.live = false; gsap.ticker.remove(this.tick); } }
  }

  /* Dragging that tracks the pointer 1:1 and hands its speed over on release. A press that never moves stays a click. */
  function drag(el, { start, move, end, slop = 6, axis }) {
    let id = null, x0, y0, on = false, log = [];
    el.addEventListener('mousedown', e => { if (!e.button) e.preventDefault(); }); // no text selection, so dragging past the edge never scrolls the page
    el.addEventListener('pointerdown', e => {
      if (id !== null || e.button) return;
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; on = false; log = [[e.timeStamp, x0, y0]];
    });
    const onMove = e => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      log.push([e.timeStamp, e.clientX, e.clientY]); if (log.length > 6) log.shift();
      if (!on) {
        const far = axis === 'x' ? Math.abs(dx) : axis === 'y' ? Math.abs(dy) : Math.hypot(dx, dy);
        if (far < slop) return;
        on = true; el.classList.add('is-drag'); try { el.setPointerCapture(id); } catch {}
        start && start(e);
      }
      move && move(dx, dy, e);
    };
    const onEnd = e => {
      if (e.pointerId !== id) return;
      id = null; if (!on) return;
      on = false; el.classList.remove('is-drag');
      const a = log[0], b = log[log.length - 1], dt = Math.max(1, b[0] - a[0]);
      const stale = e.timeStamp - b[0] > 90;
      const vx = stale ? 0 : (b[1] - a[1]) / dt * 1000, vy = stale ? 0 : (b[2] - a[2]) / dt * 1000;
      el.dataset.dragged = '1'; setTimeout(() => delete el.dataset.dragged, 0);
      end && end(vx, vy, e.clientX - x0, e.clientY - y0);
    };
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerup', onEnd); addEventListener('pointercancel', onEnd);
    el.addEventListener('click', e => { if (el.dataset.dragged) { e.preventDefault(); e.stopPropagation(); } }, true);
  }

  /* nav: out of the way going down, back the moment you go up */
  const nav = document.querySelector('.nav');
  let last = 0;
  nav.classList.toggle('is-top', scrollY < 60);
  addEventListener('scroll', () => {
    const y = scrollY; if (Math.abs(y - last) < 6) return;
    nav.classList.toggle('is-away', y > last && y > innerHeight * .4); nav.classList.toggle('is-top', y < 60); last = y;
  }, { passive: true });

  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const scrub = lenis ? true : .35;

  function common() {
    if (calm) return;
    $$('[data-lines]').forEach(el => {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
        onSplit: s => gsap.from(s.lines, { yPercent: 115, duration: .95, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: el, start: 'top 86%', once: true } })
      });
    });
    $$('[data-par] > img').forEach(im => gsap.fromTo(im, { yPercent: -5.5 }, { yPercent: 5.5, ease: 'none', scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom top', scrub } }));
    $$('[data-zoom] > img').forEach(im => gsap.fromTo(im, { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom bottom', scrub } }));
    $$('.tests__g > div').length && gsap.from('.tests__g > div', { y: 28, opacity: 0, duration: .7, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: '.tests__g', start: 'top 88%', once: true } });
    $$('[data-next]').forEach(n => {
      gsap.fromTo(n.querySelector('.disc'), { xPercent: -36, rotation: -120 }, { xPercent: 0, rotation: 60, ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'bottom bottom', scrub } });
    });
    $$('[data-posters]').forEach(p => gsap.from(p.children, { yPercent: 34, rotationX: -32, transformOrigin: '50% 100%', ease: 'power2.out', stagger: .14, scrollTrigger: { trigger: p, start: 'top bottom', end: 'top 18%', scrub } }));
  }
  /* top bar: underline the section you're in (homepage only) */
  const spy = $$('[data-spy]').filter(a => a.getAttribute('href').startsWith('#'));
  if (spy.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const a = spy.find(l => l.dataset.spy === e.target.id); if (!a) return;
      if (e.isIntersecting) { spy.forEach(l => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'location'); }
      else if (a.hasAttribute('aria-current')) a.removeAttribute('aria-current');
    }), { rootMargin: '-45% 0px -45% 0px' });
    spy.forEach(a => { const t = document.getElementById(a.dataset.spy); t && io.observe(t); });
  }

  /* right-hand rail: a map of the page. Every tick is a section at its true position; drag the thumb to scrub, tap a tick to jump */
  function rail() {
    const here = document.querySelector('.nav__here');
    const secs = $$('main > section').map((s, i) => {
      const h = s.querySelector('h1,h2'), raw = s.dataset.nav || (i === 0 && here ? here.textContent : h && (h.getAttribute('aria-label') || h.textContent)) || '';
      const l = raw.replace(/\s+/g, ' ').trim();
      return l ? { s, l: l.length > 28 ? l.slice(0, 27).trim() + '…' : l } : null;
    }).filter(Boolean);
    if (secs.length < 3) return;
    const el = document.createElement('nav');
    el.className = 'rail'; el.setAttribute('aria-label', 'Sections on this page');
    el.innerHTML = `<div class="rail__track"><span class="rail__fill"></span><span class="rail__thumb" aria-hidden="true"></span>${secs.map((x, i) => `<button type="button" class="rail__tick" data-i="${i}"><span class="rail__lbl">${x.l}</span></button>`).join('')}</div>`;
    document.body.append(el);
    const track = el.firstElementChild, fill = el.querySelector('.rail__fill'), thumb = el.querySelector('.rail__thumb'), ticks = $$('.rail__tick', el);
    let tops = [], H = 1, T = 1, max = 1, cur = -1, quiet;
    const measure = () => {
      max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      T = track.offsetHeight; H = Math.max(14, T * innerHeight / (max + innerHeight));
      tops = secs.map(x => x.s.getBoundingClientRect().top + scrollY);
      ticks.forEach((t, i) => t.style.transform = `translateY(${(Math.min(tops[i], max) / max * (T - H) + H / 2).toFixed(1)}px)`);
      thumb.style.height = H + 'px'; update();
    };
    const update = () => {
      const p = clamp(scrollY / max), y = p * (T - H);
      thumb.style.transform = `translateY(${y.toFixed(1)}px)`; fill.style.transform = `scaleY(${((y + H / 2) / T).toFixed(4)})`;
      let a = 0; tops.forEach((t, i) => { if (t <= scrollY + innerHeight * .4) a = i; });
      if (a !== cur) {
        ticks[cur] && ticks[cur].removeAttribute('aria-current'); ticks[a].setAttribute('aria-current', 'location'); cur = a;
      }
      el.classList.add('is-talk'); clearTimeout(quiet); quiet = setTimeout(() => { if (!grab) el.classList.remove('is-talk'); }, 1400);
    };
    const go = (y, smooth = true) => smooth ? scrollTo(y) : lenis ? lenis.scrollTo(y, { immediate: true }) : window.scrollTo(0, y);
    ticks.forEach((t, i) => t.addEventListener('click', () => { if (!el.classList.contains('is-drag')) go(tops[i] + 2); }));
    // drag anywhere on the track: 1:1 with the pointer, the page follows
    let grab = null;
    track.addEventListener('pointerdown', e => {
      if (e.button) return;
      const r = track.getBoundingClientRect(), y = e.clientY - r.top, ty = clamp(scrollY / max) * (T - H);
      const onThumb = y >= ty - 6 && y <= ty + H + 6;
      grab = { id: e.pointerId, off: onThumb ? y - ty : H / 2, moved: false, y0: e.clientY };
      if (!onThumb && e.target === track) go(clamp((y - H / 2) / (T - H)) * max);
    });
    addEventListener('pointermove', e => {
      if (!grab || e.pointerId !== grab.id) return;
      if (!grab.moved && Math.abs(e.clientY - grab.y0) < 4) return;
      if (!grab.moved) { grab.moved = true; el.classList.add('is-drag'); try { track.setPointerCapture(e.pointerId); } catch {} }
      const r = track.getBoundingClientRect();
      go(clamp((e.clientY - r.top - grab.off) / (T - H)) * max, false);
    }, { passive: true });
    const drop = e => { if (!grab || e.pointerId !== grab.id) return; grab = null; setTimeout(() => el.classList.remove('is-drag'), 0); update(); };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', measure); ScrollTrigger.addEventListener('refresh', measure);
    measure();
  }

  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', () => setTimeout(rail, 60));
  addEventListener('load', refresh);
  document.fonts && document.fonts.ready.then(refresh);

  window.M = { html, calm, fine, lenis, scrub, scrollTo, clamp, lerp, seg, smooth, rubber, project, Spring, drag, $$, common };
})();
