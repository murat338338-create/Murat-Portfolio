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
    else if (m < 115) { now.textContent = 'Home, 18:40'; say.textContent = 'Park outside your own door and tap your phone on the kerb.'; }
    else if (m < 300) { now.textContent = 'Plugged in, waiting'; say.textContent = 'It waits for the cheap night rate on your own meter.'; }
    else if (m < 335) { now.textContent = 'Someone walks past'; say.textContent = 'With a buggy, in the dark. The pavement is clear.'; }
    else if (m < 450) { now.textContent = 'Plugged in, waiting'; say.textContent = 'Cheap rate starts at half past midnight.'; }
    else if (m < 690) { now.textContent = 'Charging'; say.textContent = 'The ring fills as the battery does. You can check it from your window.'; }
    else if (m < 860) { now.textContent = 'Full enough'; say.textContent = 'It stops when the cheap rate ends, ready for the morning.'; }
    else { now.textContent = 'Unplugged, kerb flat'; say.textContent = 'The cable reels in, the head sinks. The street looks the same as before.'; }
  };
  if (calm || !nightEl.closest('.scene')) show(.6);
  else ScrollTrigger.create({ trigger: nightEl.closest('.scene'), start: 'top top', end: 'bottom bottom', scrub, onUpdate: s => show(s.progress), onRefresh: s => show(s.progress) });
}
