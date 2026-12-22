// Flush page: the rising film plays only while it is on screen, and one night on a terraced street plays as you scroll.
const { calm, scrub, clamp, seg, smooth } = window.M;
const $ = (s, r = document) => r.querySelector(s);

/* ---------- the film: pay, and it rises. Plays in view, rests on its poster otherwise ---------- */
const film = $('[data-fl-film] video');
if (film) {
  if (calm) { film.removeAttribute('autoplay'); film.controls = true; }
  else new IntersectionObserver(([e]) => { if (e.isIntersecting) film.play().catch(() => { film.controls = true; }); else film.pause(); }, { threshold: .4 }).observe(film);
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
    else if (m < 115) { now.textContent = 'Home, 18:40'; say.textContent = 'Park by the kerb and tap your phone on the sign beside it.'; }
    else if (m < 300) { now.textContent = 'Plugged in, waiting'; say.textContent = 'It waits for the cheap night rate.'; }
    else if (m < 335) { now.textContent = 'Someone walks past'; say.textContent = 'With a buggy, in the dark. The pavement is clear.'; }
    else if (m < 450) { now.textContent = 'Plugged in, waiting'; say.textContent = 'Cheap rate starts at half past midnight.'; }
    else if (m < 690) { now.textContent = 'Charging'; say.textContent = 'The ring fills as the battery does. You can check it from your window.'; }
    else if (m < 860) { now.textContent = 'Full enough'; say.textContent = 'It stops when the cheap rate ends, ready for the morning.'; }
    else { now.textContent = 'Unplugged, kerb flat'; say.textContent = 'The cable reels in, the head sinks. The street looks the same as before.'; }
  };
  if (calm || !nightEl.closest('.scene')) show(.6);
  else ScrollTrigger.create({ trigger: nightEl.closest('.scene'), start: 'top top', end: 'bottom bottom', scrub, onUpdate: s => show(s.progress), onRefresh: s => show(s.progress) });
}

/* ---------- the app: tap a pin, see the street, hold the charger for 15 minutes ---------- */
const app = $('[data-fl-app]');
if (app) {
  const pins = [...app.querySelectorAll('[data-pin]')], sheet = $('[data-sheet]', app), card = $('.fap__card', app), hint = $('.fap__hint', app);
  const name = $('.fap__name', app), meta = $('.fap__meta', app), go = $('[data-hold]', app), only = $('[data-free-only]', app);
  let cur = null, timer = 0, left = 0;
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const stop = () => { clearInterval(timer); timer = 0; go.textContent = 'Hold it for 15 min'; go.classList.remove('is-held'); if (cur) cur.classList.remove('is-held'); };
  const pick = pin => {
    if (cur && cur !== pin) stop();
    pins.forEach(p => p.setAttribute('aria-pressed', p === pin));
    cur = pin; const free = +pin.dataset.free;
    name.textContent = pin.dataset.name;
    meta.textContent = `${free ? `${free} free now` : 'All in use, one frees up around 06:00'} · ${pin.dataset.walk} min walk`;
    go.disabled = !free; card.hidden = false; hint.hidden = true; sheet.classList.add('is-open');
  };
  pins.forEach(p => p.addEventListener('click', () => pick(p)));
  go.addEventListener('click', () => {
    if (timer) return stop();
    left = 15 * 60; go.classList.add('is-held'); cur.classList.add('is-held');
    const tick = () => { go.textContent = `Held for you · ${mmss(left)} · Cancel`; if (left-- <= 0) stop(); };
    tick(); timer = setInterval(tick, 1000);
  });
  only.addEventListener('click', () => {
    const on = only.getAttribute('aria-pressed') !== 'true'; only.setAttribute('aria-pressed', on);
    pins.forEach(p => { p.hidden = on && !+p.dataset.free; });
    if (on && cur && !+cur.dataset.free) { cur = null; card.hidden = true; hint.hidden = false; sheet.classList.remove('is-open'); }
  });
  // open on the nearest free one so the screen is never empty
  pick(pins[0]);
}
