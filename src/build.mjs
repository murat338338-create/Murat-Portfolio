// Writes the six pages in this folder. Run: node next/src/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { PLATES, NOSE } from './plates.mjs';
import { CARPETS, ORDER } from './carpets.mjs';
import { noBell, lateGame } from './campaigns.mjs';
import { mark } from './mark.mjs';
import { supper } from './supper.mjs';
import { createHash } from 'node:crypto';
const here = new URL('.', import.meta.url), out = new URL('../', here);
const V = createHash('md5').update(['next.css', 'core.js', 'scenes.js', 'ring.js', 'projects.js', 'campaigns.js', 'tazele/games.js', 'tazele/games.css'].map(f => readFileSync(new URL('../' + f, import.meta.url))).join('')).digest('hex').slice(0, 8);
// changes with the file, so nobody is shown a saved older PDF
const PDF_V = createHash('md5').update(readFileSync(new URL('../uploads/Murat_Kurul_CV_and_Portfolio.pdf', import.meta.url))).digest('hex').slice(0, 8);
const knit = readFileSync(new URL('yen-knit.svg', here), 'utf8').replace('<svg ', '<svg class="knit" role="img" aria-label="Yen" ').replace(/<rect[^>]*>/g, '').replace(/\n+/g, '');
const lines = readFileSync(new URL('img/lines.svg', out), 'utf8').match(/ d="([^"]+)"/)[1];

const P = [
  ['droop', 'Droop', 'A knitted band for your back', '#de9fa3', '#123f2f', 'droop/'],
  ['supper', 'Supper', 'A yacht built round a dinner table', '#0f2a22', '#ffc987', 'supper/'],
  ['fresha', 'Fresha', 'Food-safety scanner and app', '#cfe3c6', '#1c3a2a', 'eat-or-bin/'],
  ['yen', 'Yen', 'A lamp in a jumper', '#f6d26b', '#4a1620', 'yen/'],
  ['tunnel-vision', 'Tunnel Vision', 'Campaign concept for PUMA and Prime Video', '#7fd1c7', '#0e2f2e', 'tunnel-vision/'],
  ['liman', 'Liman', 'My clothing label, from İzmir', '#2f63a8', '#fbf0d2', 'liman/'],
  ['kambur', 'Kambur', 'A desk lamp that slouches when you do', '#4a1620', '#f6d26b', 'kambur/'],
  ['aero', 'AERØ', 'A shoe dryer you clip in after training', '#f08a4b', '#2a1608', 'aero/'],
  ['tazele', 'Tazele', 'Turkish tea brand, a concept', '#d9281c', '#fff3e0', 'tazele/'],
  ['home-court', 'Home Court', 'An outdoor court painted with carpets', '#3a3c42', '#f1b02a', 'home-court/'],
  ['late-game', 'Late Game', 'A basketball league for over-65s', '#c8452c', '#f6ecdc', 'late-game/'],
  ['lime', 'No Bell', 'Deer posters for Forest e-bike riders in Richmond Park', '#c96a32', '#1f2a17', 'no-bell/'],
  ['flush', 'Flush', 'An electric car charger built into the kerb', '#1b1e22', '#cfff4a', 'flush/'],
  ['settle', 'Settle', 'An app for shared house bills', '#3b2fa0', '#f1eeff', 'settle/'],
  ['taigh-clo', 'Taigh Clò', 'A weaver’s tiny home on Harris', '#5c6246', '#fbf0d2', 'taigh-clo/'],
  ['postura', 'Postura', 'A wristband that notices the slouch', '#b6e04a', '#1d2b06', 'postura/'],
  ['night-court', 'Night Court', 'Streetball warm-ups', '#18224a', '#f59c8e', 'night-court/'],
  ['drape', 'Drape', 'Finding the right oversized fit', '#e7c79b', '#6b2a12', 'drape/'],
  ['look-good', 'Look Good, Play Good?', 'My dissertation, on what kit does to how you play', '#e8e6e1', '#1a1a1a', 'writing/look-good-play-good/'],
  ['anatude', 'Anatude', 'A climbing suit that changes with height', '#2f3a8f', '#f5e9d6', 'anatude/'],
  ['conuk', 'Conuk', 'A website for a London textile company', '#7b1d1d', '#f4ece4', 'https://conukltd.co.uk/'],
  ['portfolio', 'This site', 'My portfolio, built as a ring of CDs', '#1d1d1f', '#fbf5ee', 'this-site/'],
  ['ring', 'Signet ring', 'My Tatar and Pomak roots, in silver', '#5b5f63', '#f1efe9', 'ring/'],
  ['outpace', 'Outpace', 'A chase game on Roblox', '#d3121c', '#fff4ec', 'https://www.roblox.com/games/127296835315714/OUTPACE'],
];
const by = Object.fromEntries(P.map(p => [p[0], p]));
const ext = u => u.startsWith('http') ? ' target="_blank" rel="noopener"' : '';

const page = ({ dir, title, desc, body, home, theme, js }) => {
  const r = home ? '' : '../'; if (!home) mkdirSync(new URL(dir + '/', out), { recursive: true });
  writeFileSync(new URL(home ? 'index.html' : dir + '/index.html', out), `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="${theme}">
<link rel="icon" href="${r}favicon.svg">
<link rel="preload" href="${r}fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}next.css?v=${V}">
<script>if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('fx')${home ? ";try{if(!sessionStorage.getItem('mk-in')&&!location.hash)document.documentElement.classList.add('is-intro')}catch(e){}" : ''}}</script>
</head>
<body class="p-${home ? 'home' : dir}">${home ? `
<div class="intro" aria-hidden="true"><div class="intro__cd"><span class="disc"></span><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" pathLength="1"/></svg><span class="intro__label"></span>${mark('intro__mark')}</div><p class="intro__name">Murat Kurul</p></div>` : ''}
<a class="skip" href="#main">Skip to the work</a>
<header class="nav"><nav aria-label="Main"><a class="nav__me" href="${home ? '#top' : '../'}">${mark()}Murat Kurul</a>${home ? '' : `<span class="nav__here">${title.split(/[,.]/)[0]}</span>`}<span class="nav__links"><a href="${r}#work" data-spy="work">Work</a><a href="${r}#about" data-spy="about">About</a><a href="${r}#contact" data-spy="contact">Contact</a><a class="nav__cta" href="mailto:mmuratkurul@gmail.com">Email me</a></span></nav></header>
<main id="main">
${body}
</main>
${['gsap', 'ScrollTrigger', 'SplitText', 'lenis'].map(l => `<script src="${r}lib/${l}.min.js" defer></script>`).join('\n')}
<script src="${r}core.js?v=${V}" defer></script>
<script src="${r}scenes.js?v=${V}" defer></script>
${home ? `<script src="ring.js?v=${V}" defer></script>` : `<script src="${r}projects.js?v=${V}" defer></script>`}${js ? `\n<script src="${js}?v=${V}" defer></script>` : ''}
</body>
</html>
`);
};

const img = (r, n, alt, w, h, more = '') => `<img src="${r}img/${n}.webp" alt="${alt}" width="${w}" height="${h}" decoding="async"${/eager/.test(more) ? '' : ' loading="lazy"'} ${more.replace('eager', '')}>`;
const more = u => u ? `<a class="more" href="${u}">See the whole project</a>` : '';

/* ---------- live pieces shared by the homepage and the project pages ---------- */
const droop = (r, link, H = 'h2') => `<div class="droop" data-droop>
  <div class="fit droop__photo">${img(r, 'droop-up', 'Someone sitting upright, seen from behind, wearing a green knitted band across the shoulders', 2000, 1500, 'eager')}${img(r, 'droop-slump', '', 2000, 1500, 'eager class="droop__slump"')}</div>
  <${H} class="droop__word" aria-label="Droop"><span aria-hidden="true">D</span><span aria-hidden="true">r</span><span aria-hidden="true">o</span><span aria-hidden="true">o</span><span aria-hidden="true">p</span></${H}>
  <div class="droop__side"><p class="droop__line big">A knitted band for your back</p><p>Sit up and it’s green. Slump and the orange comes out.</p><div class="droop__act"><button class="btn" type="button" data-act aria-pressed="false" data-on="Sit up" data-off="Slump">Slump</button>${more(link)}</div></div>
</div>`;
const yen = (r, link, H = 'h2') => `<div class="yen" data-yen>
  <div class="fit yen__photo">${img(r, 'yen-b', 'A curved lamp wearing a butter-yellow knitted sleeve, with its round bulb lit', 2000, 1500, 'eager')}${img(r, 'yen-a', '', 2000, 1500, 'eager class="yen__down"')}<div class="yen__globe" aria-hidden="true"></div></div>
  <${H} class="yen__word">${knit}</${H}>
  <div class="yen__side"><p class="big">A lamp in a jumper</p><p>To dim it, pull the cuff over the light.</p><button class="btn" type="button" data-act aria-pressed="false" data-on="Push the cuff up" data-off="Pull the cuff down">Pull the cuff down</button>${more(link)}</div>
</div>`;
const kambur = (r, link, H = 'h2') => `<div class="kambur" data-kambur>
  <div class="kambur__photo">${img(r, 'kambur-up', 'A yellow desk lamp with a ribbed fabric neck, standing up straight', 1400, 1751, 'eager')}${img(r, 'kambur-down', '', 1400, 1751, 'eager class="kambur__bent"')}</div>
  <${H} class="kambur__word" aria-label="Kambur">${[...'Kambur'].map(c => `<span aria-hidden="true">${c}</span>`).join('')}</${H}>
  <div class="kambur__side"><p class="big">A desk lamp that slouches when you do.</p><button class="btn" type="button" data-act aria-pressed="false" data-on="Sit back" data-off="Lean in">Lean in</button>${more(link)}</div>
</div>`;
const glass = 'M8 0H92C90 40 71 52 71 76C71 96 91 104 91 128C91 148 76 160 62 160H38C24 160 9 148 9 128C9 104 29 96 29 76C29 52 10 40 8 0Z';
const spoon = 'M8 24C8 10 34 4 62 6C88 8 104 17 122 19L420 14C430 14 436 18 436 24C436 30 430 34 420 34L122 29C104 31 88 40 62 42C34 44 8 38 8 24Z';
const tazele = (r, link, H = 'h2', id = 'a') => `<div class="tz" data-tz>
  <${H} class="tz__word" aria-label="Tazele"><span aria-hidden="true">ta<i>Z</i>ele</span></${H}>
  <div class="tz__table"></div>
  <button class="tz__glass" type="button" aria-label="Drink the tea"><svg viewBox="-3 -3 106 168" aria-hidden="true"><defs><clipPath id="g${id}"><path d="${glass}"/></clipPath></defs><g clip-path="url(#g${id})"><path d="${glass}" fill="#fff3e0" opacity=".14"/><g class="tz__tea"><rect x="-60" y="0" width="220" height="230" fill="#a32c0c" opacity=".86"/><rect x="-60" y="-1.2" width="220" height="2.4" fill="#f2b01e"/></g><path d="M18 9C21 30 34 46 36 60" stroke="#fff3e0" stroke-width="4" stroke-linecap="round" opacity=".55" fill="none"/></g><path d="${glass}" fill="none" stroke="#fff3e0" stroke-width="1.8"/></svg></button>
  <div class="tz__spoon" role="button" tabindex="0" aria-label="Lay the spoon across the glass"><svg viewBox="0 0 444 48" aria-hidden="true"><path d="${spoon}" fill="#35111e"/></svg></div>
  <div class="tz__side"><p class="big">Turkish tea that keeps coming until you lay the spoon across the glass</p>${more(link)}</div>
  <p class="tz__hint" aria-live="polite">Drink it. Click the glass.</p>
</div>`;
const C = [[0, 0, 340, 364, 4, 'Winner makes the tea', '#7d1526', '#f1b02a'], [340, 0, 300, 364, 9, 'No shoes on this one', '#17204a', '#f1b02a'], [640, 0, 380, 364, 2, 'Left hand only', '#f1b02a', '#7d1526'], [1020, 0, 340, 364, 11, 'Sing while you dribble', '#f0761b', '#17204a'], [0, 364, 420, 364, 7, 'Everyone touches the ball first', '#0e6a66', '#f3a0bd'], [420, 364, 300, 364, 1, 'Kids shoot first', '#d9301f', '#fff3e0'], [720, 364, 340, 364, 12, 'Say sorry when you foul', '#f3a0bd', '#7d1526'], [1060, 364, 300, 364, 6, 'One bounce, then shoot', '#2546c4', '#f1b02a']];
const pc = n => +(n * 100).toFixed(3) + '%';
const court = () => `<div class="court" data-court>${C.map(([x, y, w, h, f, t], i) => `<button type="button" class="carpet" aria-pressed="false" aria-label="Flat ${f}’s carpet" data-rule="${t}" data-flat="${f}" style="--x:${pc(x / 1360)};--y:${pc(y / 728)};--w:${pc(w / 1360)};--ar:${w}/${h}"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${CARPETS[ORDER[i]](w, h)}</svg></button>`).join('')}<svg class="court__lines" viewBox="0 0 1360 728" aria-hidden="true"><path d="${lines}" pathLength="1"/></svg></div>`;
const hcTitle = H => `<${H} class="hc__title" aria-label="Home Court"><svg viewBox="0 28 1818 220" aria-hidden="true"><path d="M16 41.6V231.6M16 136.6H136M136 41.6V231.6"/><path d="M281 41.6A95 95 0 1 1 280.9 41.6Z"/><path d="M426 231.6V41.6L514 157.6L602 41.6V231.6"/><path d="M768 41.6H660V231.6H768M660 136.6H756"/><path d="M1012 41.6H967A95 95 0 0 0 967 231.6H1012"/><path d="M1145 41.6A95 95 0 1 1 1144.9 41.6Z"/><path d="M1290 41.6V161.6A70 70 0 0 0 1430 161.6V41.6"/><path d="M1488 231.6V41.6H1558A52 52 0 0 1 1558 145.6H1488M1554 145.6L1616 231.6"/><path d="M1662 41.6H1802M1732 41.6V231.6"/></svg></${H}>`;
const cd = (r, id, tag = 'span') => `<${tag} class="cd"><span class="disc"></span><span class="cd__case">${img(r, 'cd-' + id, '', 560, 560)}</span></${tag}>`;

/* ---------- home ---------- */
const half = id => { const [, n, l, bg, ink, u] = by[id]; return `<a class="half" href="${u}" style="--bg:${bg};--ink:${ink}"><span class="half__txt"><b>${n}</b><span>${l}</span></span>${cd('', id)}</a>`; };
page({
  home: true, title: 'Murat Kurul, designer', desc: 'Lamps, apps, clothes, a tea brand and a basketball court. Work by Murat Kurul.', theme: '#fbf5ee', body: `
<h1 class="sr">Murat Kurul, multidisciplinary designer</h1>
<section class="open open--ring" id="top" data-open data-nav="Start"><div class="open__pin">
  <div class="ring" data-ring role="group" aria-label="Every project, as a ring of CDs. Drag it to turn it.">
    <div class="ring__stage">${[0, 1].map(k => P.map((p, i) => `<a class="rcd" href="${p[5] || '#work'}"${ext(p[5])} data-id="${p[0]}" data-name="${p[1]}" data-line="${p[2]}" draggable="false"${k ? ' tabindex="-1" aria-hidden="true"' : ` aria-label="${p[1]}. ${p[2]}"`} style="--edge:${p[3]}"><span class="rcd__edge"></span><img src="img/cd-${p[0]}.webp" alt="" width="560" height="560" draggable="false" decoding="async"></a>`).join('')).join('')}</div>
    <div class="ring__txt" aria-live="polite"><p class="ring__name">Droop</p><p class="ring__line">A knitted band for your back</p></div>
    <div class="ring__ctl"><button type="button" class="arrow" data-step="-1" aria-label="Previous project"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="arrow" data-step="1" aria-label="Next project"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
  </div>
</div></section>
<section class="pile" id="work" data-nav="All projects"><h2 class="huge" data-lines>The whole pile</h2>
  <ul>${P.map((p, i) => { const inner = `<b>${p[1]}</b><span>${p[2]}</span>`; const st = `style="--bg:${p[3]};--ink:${p[4]};--dx:${[2, -1, 1.4, -1.8, .6, 1.8, -.6, 1, -1.4, 0, 2.2, -.4, 1.2, -1, .8, -1.6][i % 16]}%"`; return `<li>${p[5] ? `<a class="spine" ${st} href="${p[5]}"${ext(p[5])} data-id="${p[0]}">${inner}</a>` : `<button type="button" class="spine" ${st} data-id="${p[0]}" data-dialog>${inner}</button>`}</li>`; }).join('')}</ul>
  <div class="peek" aria-hidden="true"><span class="disc"></span><img alt="" width="560" height="560"></div>
</section>
<section class="open open--droop" data-dopen data-nav="Droop"><div class="open__pin">
  <div class="dopen__cd" aria-hidden="true"><span class="disc"></span><img src="img/cd-droop.webp" alt="" width="560" height="560" decoding="async"><p class="dopen__txt"><b>Droop</b><span>A knitted band for your back</span></p></div>
  ${droop('', 'droop/')}
</div></section>
<section class="pair" data-pair data-nav="Fresha, Liman">${half('fresha')}${half('liman')}</section>
<section class="scene scene--yen" data-scene data-nav="Yen"><div class="pin">${yen('', 'yen/')}</div></section>
<section class="pair" data-pair data-nav="Supper, Taigh Clò">${half('supper')}${half('taigh-clo')}</section>
<section class="pair" data-pair data-nav="AERØ, Tunnel Vision">${half('aero')}${half('tunnel-vision')}</section>
<section class="scene scene--kambur" data-scene data-nav="Kambur"><div class="pin">${kambur('', 'kambur/')}</div></section>
<section class="live-tz" data-nav="Tazele">${tazele('', 'tazele/')}</section>
<section class="scene scene--hc" data-scene data-hc data-nav="Home Court"><div class="pin hc">
  <div class="hc__top">${hcTitle('h2')}<div><p>An outdoor basketball court painted with the neighbours’ own carpets.</p><p class="hc__rule" aria-live="polite">Click a carpet to read its rule.</p>${more('home-court/')}</div></div>
  <div class="hc__stage">${court()}</div>
</div></section>
<section class="pair" data-pair data-nav="Late Game, No Bell">${half('late-game')}${half('lime')}</section>
<section class="pair" data-pair data-nav="Flush, Settle">${half('flush')}${half('settle')}</section>
<section class="about" id="about" data-nav="About"><div><h2 class="huge" data-lines>Hi, I’m Murat</h2><p class="lead">I’m a multidisciplinary designer in Richmond, London. I studied industrial design at Loughborough and spent a year in product development at Contex Textile and Conuk Ltd.</p><p class="lead">I’m open to design roles, and to moving for one.</p></div><div class="about__me">${img('', 'me', 'Murat Kurul', 1000, 1477)}</div></section>
<section class="contact" id="contact" data-nav="Contact"><span class="disc contact__disc" data-spin></span><h2 class="huge" data-lines>Let’s make something</h2><p><a class="mail" href="mailto:mmuratkurul@gmail.com">mmuratkurul@gmail.com</a></p><p class="links"><a href="https://www.linkedin.com/in/murat-kurul" target="_blank" rel="noopener">LinkedIn</a><a href="uploads/Murat_Kurul_CV_and_Portfolio.pdf?v=${PDF_V}" target="_blank" rel="noopener">CV and portfolio (PDF)</a></p><p class="note">Droop, Yen, Kambur, Tazele, Home Court, Flush, Late Game and No Bell are concepts I set myself. Their photographs are AI-generated (Higgsfield).</p></section>`
});

/* ---------- project pages ---------- */
const tests = (title, items, note, cls = '') => `<section class="tests ${cls}"><h2 class="huge" data-lines>${title}</h2><div class="tests__g">${items.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>${note}</section>`;
const next = id => { const [, n, l, bg, ink, u] = by[id]; return `<a class="nextp" data-next href="../${u}" style="--bg:${bg};--ink:${ink}"><span><small>Next project</small><b class="huge">${n}</b><span>${l}</span></span>${cd('../', id)}</a>`; };
const photo = (n, alt, w, h, cls = '') => `<section class="photo ${cls}" data-par>${img('../', n, alt, w, h)}</section>`;
const L = (u, t) => `<a class="src" href="${u}" target="_blank" rel="noopener">${t}</a>`;

page({
  dir: 'droop', title: 'Droop, a knitted band for your back. Murat Kurul', desc: 'A knitted band that shows orange when you slump. A concept by Murat Kurul.', theme: '#de9fa3', body: `
<section class="scene scene--droop" data-scene><div class="pin">${droop('../', '', 'h1')}</div></section>
${photo('droop-library', 'Students working round a library table. The person nearest is slumped and their band shows orange', 2000, 1129)}
<section class="say" style="--bg:#f4511e;--ink:#141416"><h2 class="huge" data-longer>Your back gets <em>longer</em> <span>when you slump.</span></h2><div><p>Put a hand between your shoulder blades and slump. You can feel it stretch.</p><p>The ribs run across that stretch, so they spread like gills and show the orange knitted inside. You feel a small tug. Whoever sits behind you gets the colour.</p></div></section>
<section class="photo photo--knit" data-zoom>${img('../', 'droop-knit', 'Two thumbs pulling green ribbed knit apart so orange shows between the ribs', 1800, 1350)}</section>
<section class="scene scene--rib" data-rib><div class="pin rib"><div class="rib__t"><h2 class="h1">It won’t pull you straight</h2><p>${L('https://doi.org/10.3390/healthcare11111555', 'Students typed for half an hour with a shoulder brace on, and again without. It made no clear difference to their pain.')}</p><p>${L('https://doi.org/10.2519/jospt.2019.0610', 'Physios writing in 2019 said there’s no single correct way to sit, and that moving is what tends to help.')}</p><p><strong>So Droop doesn’t hold you up. It tells you you’ve been there a while.</strong></p></div><div class="rib__d"><svg viewBox="0 0 300 520" aria-hidden="true"></svg><p class="rib__l"><span>Sitting up</span><span>Slumped</span></p></div></div></section>
<section class="wear"><div class="wear__a" data-par>${img('../', 'droop-pairs', 'Three bands in green, navy and brown hanging in a row', 1817, 2272)}</div><div class="wear__b" data-par>${img('../', 'droop-flat', 'The green band laid flat on pink', 2000, 1500)}</div><div class="wear__c"><h2 class="big">A rucksack with nothing in it</h2><p>You put it on the same way, over whatever you’re wearing. It hangs by the door on its own loop.</p></div></section>
${tests('What I’d test first', [['Does it open enough', 'A sleeve of rib knit, a tape measure and a friend slumping over a laptop. Over a T-shirt, then over a jumper.'], ['The armpits', 'Loops that dig in there would put anyone off. Wear one for a whole library day.'], ['Being seen', 'You can’t see your own back. Ask people if a mate spotting the orange is funny or annoying.']], '<p class="note">A self-set concept, not a medical device. Photographs are AI-generated (Higgsfield).</p>', 't-droop')}
${next('yen')}` });

const SW = [['Butter', '#f6d26b', '#7f8edb', 'yen-b', '#4a1620', '#fbf0d2'], ['Tomato', '#d9301f', '#f3c9c9', 'yen-s3', '#b9ccd8', '#141416'], ['Forest', '#1f4a33', '#fbf0d2', 'yen-s2', '#dd8f9b', '#141416'], ['Cobalt', '#2546a4', '#f0552b', 'yen-s1', '#a89a22', '#141416']];
page({
  dir: 'yen', title: 'Yen, a lamp in a jumper. Murat Kurul', desc: 'A lamp you dim by pulling its knitted cuff over the light. A concept by Murat Kurul.', theme: '#4a1620', body: `
<section class="scene scene--yen" data-scene><div class="pin">${yen('../', '', 'h1')}</div></section>
${photo('yen-night', 'Someone eating noodles on the floor of a half-unpacked room, with the lamp on a cardboard box', 2000, 1125)}
<section class="say" style="--bg:#f6d26b;--ink:#4a1620"><h2 class="huge" data-lines>Yen is Turkish for the end of a sleeve.</h2><div><p><strong lang="tr">Kol kırılır, yen içinde kalır.</strong></p><p>The arm breaks but it stays inside the sleeve. It’s an old saying about keeping things in the family. Here the arm is the lamp, and what stays in the sleeve is the light.</p></div></section>
<section class="pull" data-par>${img('../', 'yen-pull', 'A hand pulling the striped knitted cuff down over the lit bulb', 2000, 1500)}<div><h2 class="big">You know when you’re cold and you pull your sleeves over your hands</h2><p class="big">That’s the dimmer.</p></div></section>
<section class="scene scene--sw" data-sw><div class="pin sw">${SW.map((s, i) => `<div class="fit sw__p"${i ? '' : ' data-on'} style="--bg:${s[4]}">${img('../', s[3], i ? '' : 'The lamp in four sleeve colours', 2000, 1500)}</div>`).join('')}<div class="sw__t"><h2 class="huge" aria-live="polite">Butter</h2><div role="group" aria-label="Sleeve colour">${SW.map((s, i) => `<button type="button" aria-pressed="${!i}" aria-label="${s[0]}" data-ink="${s[5]}" style="--a:${s[1]};--b:${s[2]}"></button>`).join('')}</div></div></div></section>
<section class="wear wear--yen"><div class="wear__a" data-par>${img('../', 'yen-airer', 'The knitted sleeve drying on a clothes airer next to socks', 1800, 2251)}</div><div class="wear__b" data-par>${img('../', 'yen-parts', 'The lamp in parts: base, stem, globe, cable and sleeve', 2000, 1500)}</div><div class="wear__c"><h2 class="big">It goes in the wash with your socks</h2><p>The sleeve slides off. The rest unscrews into four parts, so it can go in a suitcase when you move again.</p></div></section>
<section class="turn" data-turn><button type="button" class="turn__l" aria-label="Stop or start the turning lamp. Drag to spin it."><span></span></button><div><h2 class="h1">Drag it round. Click it to stop it.</h2><p>Drawn as 84 flat slices, one pixel thick, stacked from the table up. That’s why you can see round the back.</p></div></section>
${tests('What I’d test first', [['Heat', 'Wool sitting on a lit globe needs a cool LED and a proper fire test before anyone plugs it in overnight.'], ['The pull', 'A cuff goes baggy. Pull one down 500 times and see if it still holds on to the glass.'], ['The light', 'Rib knit has gaps. Try three yarns on a real globe and see which one glows instead of just going dark.']], '<p class="note">A self-set concept, not a product you can buy. Photographs are AI-generated (Higgsfield).</p>', 't-yen')}
${next('kambur')}` });

page({
  dir: 'kambur', title: 'Kambur, a lamp that slouches when you do. Murat Kurul', desc: 'A desk lamp that copies your back. A concept by Murat Kurul.', theme: '#4a1620', body: `
<section class="scene scene--kambur" data-scene><div class="pin">${kambur('../', '', 'h1')}</div></section>
${photo('kambur-desk', 'Someone hunched over a laptop at night while the lamp beside them hunches the same way', 2000, 1129)}
<section class="say" style="--bg:#f6d26b;--ink:#4a1620"><h2 class="huge" data-lines>Nobody likes being told to sit up. But you’d straighten a lamp.</h2><div><p>Kambur is Turkish for hunched.</p><p>Kambur copies your back. Lean towards the screen and its neck sinks a little. Stay there and it sinks further, and your light goes with it.</p><p>Sit back and it gets up. That’s the whole product.</p></div></section>
<section class="scene scene--pose" data-pose><div class="pin pose"><h2 class="h1">It measures one distance, and there’s no camera</h2><svg class="pose__d" viewBox="0 40 432 340" role="img" aria-label="A drawing of someone leaning in while the lamp sinks with them"><path d="M-300 362H732" stroke="#4a1620" stroke-width="4.8"/><path class="body" stroke="#4a1620" stroke-width="36" stroke-linecap="round" fill="none"/><circle class="head" r="31.2" fill="#4a1620"/><path class="ray" stroke="#c98f86" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="3.6 11" fill="none"/><path class="neck" stroke="#d9a92e" stroke-width="26.4" stroke-linecap="round" fill="none"/><path class="shade" fill="#d9a92e"/><rect x="319" y="340.4" width="81.5" height="19.2" rx="7" fill="#d9a92e"/></svg><div class="pose__s" role="group" aria-label="How you’re sitting"><button type="button" aria-pressed="true"><b>Sitting back</b><span>The neck stands up straight.</span></button><button type="button" aria-pressed="false"><b>Leaning in</b><span>It starts to sink, slowly enough that you don’t jump.</span></button><button type="button" aria-pressed="false"><b>Hunched</b><span>It’s down by the keyboard. So is your light.</span></button></div></div></section>
<section class="after"><div class="after__c" data-spin-slow>${img('../', 'postura-bands', 'Coloured Postura wristbands', 560, 560)}</div><div><h2 class="h1" data-lines>My first try was a wristband</h2><p>Postura learned what my slouch looked like and buzzed when it saw one. But you have to wear it, charge it and put up with being buzzed.</p><p>Kambur does the opposite. There’s nothing on your body and nothing to switch off. It just sits there looking the way you look.</p><p><a class="more" href="../postura/">See Postura</a></p></div></section>
${tests('What I’d build next', [['A rough neck', 'One cable, one motor and a sleeve cut off a jumper, to see if the sinking feels funny or sad.'], ['A week on a real desk', 'To find out how long it takes to stop noticing it.']], '<p class="note">First draft. Photographs are AI-generated (Higgsfield).</p>', 't-kambur')}
${next('tazele')}` });

const G = ['M248 30H352C349.5 71 326 83.3 326 107.9C326 128.4 350.8 136.6 350.8 161.2C350.8 181.7 332.2 194 314.9 194H285.1C267.8 194 249.2 181.7 249.2 161.2C249.2 136.6 274 128.4 274 107.9C274 83.3 250.5 71 248 30Z'];
page({
  dir: 'tazele', title: 'Tazele, a Turkish tea brand. Murat Kurul', desc: 'Turkish tea that keeps coming until you lay the spoon across the glass. A concept by Murat Kurul.', theme: '#d9281c', body: `
<section class="live-tz">${tazele('../', '', 'h1')}</section>
${photo('tz-tins', 'Three glass-shaped tea tins in mustard, red and aubergine', 2000, 1125)}
<section class="shades"><h2 data-lines>In Turkey you order tea by its colour, so there are three.</h2><div>${[['Açık', 'Pale. Easy to drink, so nobody counts the glasses.', '#e0912a'], ['Tavşan kanı', 'Rabbit’s blood. The clear red everyone is trying to pour.', '#c3270f'], ['Demli', 'Dark. Leave it on the stove, then argue about it.', '#5c1408']].map(([a, b, c], i) => `<div data-shade style="--c:${c}"><svg viewBox="-3 -3 106 166" aria-hidden="true"><defs><clipPath id="s${i}"><path d="${glass}"/></clipPath></defs><g clip-path="url(#s${i})"><rect class="fill" x="0" y="14" width="100" height="150" fill="${c}"/></g><path d="${glass}" fill="none" stroke="#fff3e0" stroke-width="2"/></svg><h3 lang="tr">${a}</h3><p>${b}</p></div>`).join('')}</div></section>
<section class="sauce" data-sauce><button type="button" class="sauce__d" aria-label="Turn the saucer. Drag to spin it."><svg viewBox="0 0 600 600" aria-hidden="true"><circle cx="300" cy="300" r="300" fill="#fff3e0"/><circle cx="300" cy="300" r="282.5" fill="none" stroke-width="7" stroke="#d9281c"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="${G[0]}" fill="#d9281c" transform="rotate(${(i * 360 / 7).toFixed(2)} 300 300)"/>`).join('')}<circle cx="300" cy="300" r="52" fill="#d9281c"/><circle cx="300" cy="300" r="31" fill="#fff3e0"/><circle cx="300" cy="300" r="13" fill="#d9281c"/></svg></button><div><h2 class="shrik" data-lines>Seven glasses round a saucer</h2><p>${L('https://www.learnturkishwithseda.com/post/the-tea-saucer-you-never-really-looked-at', 'The classic red and white Turkish tea saucer has seven red shapes round its edge.')}</p><p>I redrew them as seven tea glasses. That one drawing is the stamp on every tin. Click the saucer to turn it.</p></div></section>
<section class="wear wear--tz"><div class="wear__a" data-par>${img('../', 'tz-tray', 'Someone in a pink jacket carrying glasses of tea across a London street on a hanging tray', 2000, 2673)}</div><div class="wear__b" data-swing>${img('../', 'tz-gift', 'Three tins hanging from a hand on the tray gift set', 2000, 1500)}</div><div class="wear__c"><h2 class="shrik">The gift box is a tray</h2><p>Tea boys in Turkey carry orders on a hanging tray. It swings, and nothing spills. The gift set hangs from the same ring, and you keep the tray.</p></div></section>
<section class="posters" style="--bg:#fff3e0" data-posters>${[['tz-p1', 'Poster: tavşan kanı, a rabbit-eared tea glass'], ['tz-p2', 'Poster: yeter. Spoon on, tea off.'], ['tz-p3', 'Poster: bir daha. One more. Always one more.']].map(([a, b]) => img('../', a, b, 880, 1280)).join('')}</section>
${photo('tz-bar', 'A small red tea bar under a railway arch, with people on red stools', 2000, 1125)}
<link rel="stylesheet" href="games.css?v=${V}">
<section class="gm" data-games><div class="gm__in">
<div class="gm__top"><div><h2 class="shrik" data-lines>Stay for a game</h2><p>In a Turkish tea house the glass sits next to a tavla board or a set of okey tiles. Both are here, and you can play them. Loser buys the tea.</p></div><div class="gm__tabs" role="tablist" aria-label="Choose a game"><button type="button" role="tab" id="t-tavla" aria-controls="g-tavla" aria-selected="true">Tavla</button><button type="button" role="tab" id="t-okey" aria-controls="g-okey" aria-selected="false" tabindex="-1">Okey</button></div></div>
<div class="gm__g tv" id="g-tavla" role="tabpanel" aria-labelledby="t-tavla" data-tavla><div><svg role="group" aria-label="Tavla board"></svg><div class="gm__bar"><p class="gm__say" data-say aria-live="polite"></p><div class="gm__btns"><button type="button" class="btn btn--2" data-undo hidden>Undo</button><button type="button" class="btn" data-go>Roll the dice</button></div></div></div>
<div class="gm__side"><h3>Tavla</h3><ul><li>You are the white saucers. Bring all fifteen into the bottom right, then take them off.</li><li>One dark checker alone can be hit. Two or more block you.</li><li>A double is played four times.</li><li>Each point on the board is a tea glass.</li></ul><p class="gm__more">Steps left: <span data-pips></span></p><button type="button" class="gm__link" data-new>New game</button></div></div>
<div class="gm__g ok" id="g-okey" role="tabpanel" aria-labelledby="t-okey" data-okey hidden><div><div class="ok-table">
<div class="ok-zone" data-zone="2"><span class="ok-pit"></span></div><span class="ok-seat" data-seat="2" lang="tr">Dayı</span><div class="ok-zone" data-zone="1"><span class="ok-pit"></span></div>
<span class="ok-seat" data-seat="3" lang="tr">Abla</span><div class="ok-mid"><button type="button" class="ok-pile" data-pile aria-label="Take a tile from the pile"><span class="ok-stack"></span><span>Pile, <span data-left></span></span></button><div class="ok-ind"><span data-ind></span><span>Face up</span></div></div><span class="ok-seat" data-seat="1" lang="tr">Hala</span>
<button type="button" class="ok-zone" data-zone="3"><span class="ok-pit"></span></button><span></span><button type="button" class="ok-zone" data-zone="0"><span class="ok-pit"></span></button></div>
<div class="ok-shelf"><div class="ok-rack" role="group" aria-label="Your tiles"></div></div><div class="ok-win" data-win role="img" hidden></div>
<div class="gm__bar"><p class="gm__say" data-say aria-live="polite"></p><div class="gm__btns"><button type="button" class="btn btn--2" data-sort>Sort</button><button type="button" class="btn" data-go>Throw this tile</button></div></div></div>
<div class="gm__side"><h3>Okey</h3><ul><li>Take a tile, throw a tile. First to put fourteen into sets and runs wins.</li><li>A run is three or more in a row in one colour. A set is one number in different colours.</li><li><span data-okeyis></span></li><li>A green line means that tile already belongs. Drag to move them around.</li></ul><button type="button" class="gm__link" data-new>New game</button></div></div>
<p class="gm__bill" data-bill>Nobody owes a tea yet.</p>
</div></section>
<script src="games.js?v=${V}" defer></script>
${tests('What I’d test first', [['The spoon', 'Pour for twelve friends and explain nothing. Count how many work out the spoon on their own.'], ['The tin', 'A waist this narrow needs two pressed halves. Ask a tin maker what it costs before falling in love with it.'], ['The name', 'A restaurant in Istanbul is already called Tazele. Check the name properly before selling anything.']], '<p class="note">A self-set concept. The photographs are AI-generated. The lettering, saucer, glass and posters are drawn in Figma.</p>', 't-tz')}
${next('home-court')}` });

const F = [['clear', 'See-through coat', 'Thin, clear and slightly rough. It protects the pattern and keeps your grip.'], ['lines', 'Court lines', 'White court paint.'], ['carpets', 'The carpets', 'Outdoor paint with fine sand in it. No fabric, so nothing soaks up water.'], ['smooth', 'Smooth coat', 'Fills the pits, so the pattern stays sharp.'], ['tarmac', 'Tarmac', 'This is what the ball really hits. It slopes about 1 cm every metre, so rain runs off.'], ['stone', 'Stone base', 'Packed stone keeps the ground firm.']];
page({
  dir: 'home-court', title: 'Home Court, a court painted with carpets. Murat Kurul', desc: 'An outdoor basketball court painted with the neighbours’ own carpets. A concept by Murat Kurul.', theme: '#3a3c42', body: `
<section class="hc hc--hero" data-hc-hero><div class="hc__top">${hcTitle('h1')}<div><p>An outdoor basketball court painted with the neighbours’ own carpets.</p><p class="hc__rule" aria-live="polite">Click a carpet to read its rule.</p></div></div><div class="hc__stage">${court()}</div></section>
${photo('hc-air', 'The painted court seen from the tenth floor, between brick flats', 1800, 1013)}
<section class="split" style="--bg:#f1b02a;--ink:#17204a"><div class="split__p" data-par>${img('../', 'hc-carry', 'Two neighbours smiling with a rolled Turkish carpet and a basketball', 1760, 1328)}</div><div><h2 class="unb" data-lines>Every flat gives a carpet and a rule</h2><p>We photograph the carpet, paint it on the court and give it back the same day.</p><p>Two of them come from my own house: a camel kilim runner from the hallway, and an old tapestry of trees round a castle.</p><p>Then the court has house rules. Stand on Flat 4’s carpet and you play Flat 4’s way.</p></div></section>
${photo('hc-low', 'Someone dribbling across the painted court, seen from the ground', 1800, 1013)}
<section class="scene scene--floor" data-floor><div class="pin floor"><div class="floor__h"><h2 class="unb">It looks like carpet. It plays like a street court.</h2><p>Click the floor to put it together.</p></div><button type="button" class="floor__b" aria-label="Take the floor apart or put it together">${[...F].reverse().map(([k]) => `<img src="../img/f-${k}.svg" alt="" data-k="${k}" width="870" height="368">`).join('')}</button><ol class="floor__l">${F.map(([k, a, b]) => `<li data-k="${k}"><b>${a}</b><span>${b}</span></li>`).join('')}</ol></div></section>
<section class="bounce" data-bounce><div><h2 class="unb" data-lines>The ball bounces the same</h2><p>The paint is far too thin to be soft, so the ball is really hitting tarmac.</p><p>A match ball is pumped up so that a 1.8 m drop comes back to between 1.035 and 1.085 m. That is the test I would run on this floor.</p><p class="hint">Click the ball to drop it, or lift it and let go.</p></div><div class="bounce__d"><i style="--m:1.8"><span>1.8 m</span></i><i style="--m:1.06"><span>about 1.06 m</span></i><button type="button" class="ball" aria-label="Drop the ball"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#f0761b"/><path d="M50 0V100M0 50H100M14 16C36 34 36 66 14 84M86 16C64 34 64 66 86 84" fill="none" stroke="#17204a" stroke-width="4"/></svg></button><span class="bounce__sh"></span><span class="bounce__f"></span></div></section>
<section class="split split--r" style="--bg:#f3a0bd;--ink:#17204a"><div class="split__p" data-par>${img('../', 'hc-rain', 'A basketball on the wet painted court, with rain sitting on the surface', 1800, 1350)}</div><div><h2 class="unb" data-lines>No fabric, so nothing to smell</h2><p>Carpets smell when wet fibres stay wet. Out here there are no fibres. The carpet is only paint.</p><p>Rain sits on the clear coat, runs down the slope and leaves. A hose and a brush do the rest.</p></div></section>
<section class="split" style="--bg:#17204a;--ink:#f1b02a"><div class="split__p" data-par>${img('../', 'hc-mat', 'A patterned doormat with a white court line across it, outside a blue door', 1800, 1350)}</div><div><h2 class="unb" data-lines>Everyone takes a bit of court home</h2><p>Each flat gets a doormat with its own part of the court on it, white line and all. Put every mat together and you have the whole court.</p></div></section>
<section class="posters" style="--bg:#f0761b" data-posters>${[['hc-p1', 'Poster: Say sorry when you foul'], ['hc-p2', 'Poster: Everyone touches the ball first'], ['hc-p3', 'Poster: Left hand only']].map(([a, b]) => img('../', a, b, 864, 1320)).join('')}</section>
${tests('What I’d test first', [['Real carpets', 'Ask ten neighbours for a carpet and a rule. If they start telling me stories about it, the idea works.'], ['One square of floor', 'Paint a 2 m test square. Drop a ball on it, wet it, and get a proper slip test before anyone plays.'], ['Whose court it is', 'London already has painted courts. This one only matters if the carpets are truly theirs.']], `<p class="note">Where the facts come from: ${[['Bounce, official rules', 'https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2024-official-basketball-rules-and-basketball-equipment.pdf'], ['Court coats and sand', 'https://neyra.com/wp-content/uploads/2018/05/Asphalt-Basketball-Court-Color-Coating-Specifications.pdf'], ['Clear coat for court art', 'https://honest-paints.com/blog/best-paint-for-outdoor-basketball-court'], ['Slope for rain', 'https://dinkprocourts.com/court-slope-and-drainage/'], ['Damp and mould', 'https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home']].map(([a, u]) => L(u, a)).join(', ')}.</p><p class="note">A self-set concept, not a real court. The flats and their rules are made up. The photographs are AI-generated from my court drawing. Layers are drawn thicker than real life.</p>`, 't-hc')}
${next('fresha')}` });

/* ---------- Fresha: the "Eat it or bin it" campaign ---------- */
const RC = 2337.35; // length of the reading ring, radius 372
const ringArc = (p, cls = '') => p.pct === null ? `<circle class="ring ${cls}" cx="400" cy="400" r="372" stroke="${p.ring}" stroke-dasharray="58 39.39"/>` : `<circle class="ring ${cls}" cx="400" cy="400" r="372" stroke="${p.ring}" transform="rotate(-90 400 400)" stroke-dasharray="${(RC * p.pct / 100).toFixed(1)} ${RC}" data-arc="${p.pct}"/>`;
const poster = p => `<article class="fp${p.pct === null ? ' fp--no' : ''}" style="--bg:${p.bg};--ink:${p.ink}"><svg viewBox="0 0 800 800" aria-hidden="true">${p.art}${ringArc(p)}</svg><p class="a">${p.say}</p><p class="b"><span>${p.what}${p.pct === null ? '' : ', ' + p.pct + '%'}</span><span>Fresha</span></p></article>`;
const scanner = r => `<svg viewBox="0 0 934 1054" aria-hidden="true"><image href="${r}img/fresha-scanner.webp" width="934" height="1054"/><g transform="matrix(1.33 -.55 1.275 .675 45 69)"><rect x="2" y="3" width="96" height="190" rx="9" fill="#050706"/><circle cx="50" cy="62" r="33" fill="none" stroke="#26302a" stroke-width="7"/><circle class="s-arc" cx="50" cy="62" r="33" fill="none" stroke-width="7" transform="rotate(-90 50 62)"/><text class="s-n" x="50" y="70" text-anchor="middle" fill="#fff" font-weight="700" font-size="23">Ready</text><text class="s-t" x="50" y="132" text-anchor="middle" fill="#fff" font-weight="600" font-size="13"></text></g></svg>`;
page({
  dir: 'eat-or-bin', title: 'Fresha, eat it or bin it. Murat Kurul', desc: 'A launch campaign for Fresha, a scanner that tells you if food is still safe to eat.', theme: '#cfe3c6', body: `
<section class="scene scene--fr" style="--len:4.4" data-fr='${JSON.stringify(PLATES.map(({ art, id, ...p }) => p)).replace(/'/g, '&#39;')}'><div class="pin"><div class="fr" style="--bg:${PLATES[0].bg};--ink:${PLATES[0].ink}">
  <h1>Eat it<br>or bin it</h1>
  <div class="fr__plate">${PLATES.map((p, i) => `<div class="f"${i ? ' style="visibility:hidden"' : ''}><svg viewBox="0 0 800 800" aria-hidden="true">${p.art}</svg></div>`).join('')}<svg class="fr__ring" viewBox="0 0 800 800" aria-hidden="true"><circle class="r-t" cx="400" cy="400" r="372" opacity=".16"/><circle class="r-a" cx="400" cy="400" r="372" transform="rotate(-90 400 400)"/></svg></div>
  <div class="fr__dev" role="img" aria-label="The Fresha scanner. Drag it over the plate to read it.">${scanner('../')}</div>
  <div class="fr__out" aria-live="polite"><p class="fr__n">97%</p><p class="fr__say big">Eat it.</p><p class="fr__what">Last night’s curry</p><button class="btn" type="button">Next plate</button></div>
</div></div></section>
<section class="sniff"><div class="sniff__n"><svg viewBox="0 0 600 900" preserveAspectRatio="xMinYMax meet" aria-hidden="true">${NOSE}</svg></div><div class="sniff__t"><h2 class="huge" data-lines>We’ve all sniffed the milk</h2><p>People throw food away because they can’t tell whether it has gone off, not because it has.</p><p>So the campaign takes the one thing Fresha knows, a number in a ring, and puts it where your nose used to go: round the edge of the plate.</p></div></section>
<section class="fposts" data-fposts aria-label="Four posters">${PLATES.map(poster).join('')}</section>
<section class="film"><video src="film.mp4" poster="../img/fresha-film.webp" width="1080" height="1920" muted playsinline loop preload="none" aria-label="The launch film. A nose sniffs a plate, then Fresha reads curry at 97 percent, chicken at 14 percent, and refuses to guess at a sealed pack."></video><div><h2 class="h1" data-lines>Twelve seconds, no voiceover</h2><p>Made upright for phones. The ring does the talking, so it works with the sound off.</p><button class="btn" type="button" data-film aria-pressed="false">Play the film</button></div></section>
<section class="binn" data-bin><button type="button" class="bin" aria-label="Open the bin"><svg viewBox="0 0 800 800" aria-hidden="true"><circle cx="400" cy="400" r="392" fill="#6d7571"/><circle cx="400" cy="400" r="352" fill="#101211"/><g transform="translate(96 100) scale(.76)">${PLATES[0].art}</g><circle cx="400" cy="400" r="352" fill="#000" opacity=".28"/></svg><svg class="bin__lid" viewBox="0 0 800 800" aria-hidden="true"><circle cx="400" cy="400" r="382" fill="#e9ece7"/><g class="bin__print"><circle cx="400" cy="400" r="300" fill="none" stroke="#12a53f" stroke-width="44" stroke-dasharray="1828 1885" transform="rotate(-90 400 400)"/><text x="400" y="392" text-anchor="middle" font-size="112" font-weight="800" letter-spacing="-6" fill="#12301f">Did you</text><text x="400" y="494" text-anchor="middle" font-size="112" font-weight="800" letter-spacing="-6" fill="#12301f">ask?</text></g></svg></button><div><h2 class="huge" data-lines>The last ad you see is on the bin</h2><p>A free sticker for the lid, sent out with every scanner. It’s the only advert that turns up at the exact moment you’re about to waste something.</p><p>Click the bin to look inside.</p></div></section>
<section class="guess"><div><h2 class="huge" data-lines>It won’t guess</h2><p>A sealed pack gives the sensor nothing to read, so Fresha shows a dashed ring and no number. A wrong 97% on chicken is worse than no answer.</p><p>Most brands would hide that. I’d put it on a poster.</p><p class="guess__go"><button class="btn" type="button" data-app-open>Try the app</button><a class="more" href="../fresha/">How the scanner works</a></p></div><button class="guess__s" type="button" data-app-open aria-label="Open the Fresha app and try it"><img src="../assets/fresha-noread.webp" alt="" loading="lazy" decoding="async"><span class="guess__tap">Tap to try the app</span></button></section>
<dialog class="appd" data-app aria-label="The Fresha app"><button class="appd__x" type="button" data-app-close>Close</button><iframe title="The Fresha app, running in your browser" data-src="../fresha/app.html"></iframe></dialog>
${tests('What I’d test first', [['The promise', 'Fresha is a concept. Before a real poster says “Eat it”, a lab has to prove the reading, food by food.'], ['Use-by dates', 'They’re there for safety. The campaign must never tell anyone to eat something past one.'], ['The ring', 'Show the posters for two seconds each. If people can’t say what amber means, the words have to do more.']], '<p class="note">A concept campaign for a competition project. The readings are made up. The food, posters, bin and film are drawn in code from my own design, and the scanner is my 3D render.</p>', 't-fr')}
${next('droop')}` });
/* ---------- Signet ring ---------- */
page({
  dir: 'ring', title: 'Signet ring, a silver ring for my family. Murat Kurul', desc: 'A hand-made silver signet ring with an eagle, drawn from my parents’ places of origin.', theme: '#e9e6df', body: `
<section class="rgh"><div class="rgh__t"><h1 class="huge" data-lines>Signet ring</h1><p class="lead">My grandparents are Tatar and Pomak. This ring carries both in one symbol: an eagle with its wings open.</p></div><figure class="rgh__p"><img src="../img/ring-stone.webp" width="1400" height="1378" alt="The silver signet ring, engraved with a spread-winged eagle, resting on a stone" decoding="async"><figcaption>The ring. Photograph</figcaption></figure></section>
<section class="rgs"><figure><img src="../img/ring-face.webp" width="1100" height="1100" alt="Close-up of the oval face of the ring and its engraved eagle" loading="lazy" decoding="async"></figure><div class="rgs__t"><h2 class="h1" data-lines>Tatar and Pomak, one symbol</h2><p>A signet ring used to carry a family’s mark. I wanted mine to carry the two peoples my grandparents come from, so the research came first and the drawing second.</p><p>The eagle had to read at the size of a fingernail, so every feather is a single cut line and the body is kept to a few blocks.</p></div></section>
<section class="rgg"><figure class="rgg__a"><img src="../img/ring-bench.webp" width="1100" height="1375" alt="The ring on a jeweller’s bench next to a file, a saw frame and a pencil drawing of the eagle" loading="lazy" decoding="async"><figcaption>From the drawing to the bench</figcaption></figure><figure class="rgg__b"><img src="../img/ring-hand.webp" width="1100" height="1375" alt="The ring worn on the little finger, the hand resting on a stone wall" loading="lazy" decoding="async"><figcaption>Worn on the little finger, the traditional place</figcaption></figure></section>
<section class="rgn"><p>Hand-made in silver. Culture as a starting point, the same way Liman and Night Court started.</p><p class="note">The first photograph is the real ring. The other three are AI-generated (Higgsfield) from it, to show the ring from more sides.</p></section>
${next('droop')}` });

/* ---------- Flush: an EV charger in the kerb ---------- */
// a terraced street at night, side on, and a timeline from 17:00 to 08:00; flush-page.mjs moves it
const nightSvg = () => {
  const X0 = 80, X1 = 1120, sx = m => X0 + m / 900 * (X1 - X0);
  const ticks = [0, 180, 360, 540, 720, 900].map(m => `<text x="${sx(m).toFixed(0)}" y="420" class="sgt" text-anchor="middle">${String((17 + m / 60) % 24).padStart(2, '0')}:00</text>`).join('');
  return `<svg viewBox="0 0 1200 440" data-x0="${X0}" data-x1="${X1}" role="img" aria-label="A terraced house at night, side on, with a car parked at the kerb and a charger rising out of it, above a timeline from 5pm to 8am">
  <rect x="0" y="0" width="1200" height="300" class="sky"/>
  <g class="house"><rect x="160" y="40" width="420" height="250" class="hs"/><rect x="200" y="80" width="110" height="90" class="win"/><rect x="420" y="150" width="70" height="140" class="door"/><rect x="590" y="40" width="420" height="250" class="hs hs--2"/><rect x="660" y="80" width="110" height="90" class="win2"/></g>
  <rect x="0" y="290" width="1200" height="18" class="pave"/><rect x="0" y="308" width="1200" height="40" class="road"/>
  <g class="walker" style="opacity:0"><circle cx="120" cy="246" r="9"/><path d="M120 256 v26 M112 290 l8 -10 l8 10 M106 266 l28 4"/><rect x="134" y="262" width="26" height="18" rx="6"/><circle cx="138" cy="286" r="4"/><circle cx="156" cy="286" r="4"/></g>
  <g class="fh"><rect x="604" y="290" width="40" height="22" rx="3" class="fh__b"/><rect x="604" y="290" width="40" height="4" class="fh__r"/></g>
  <rect x="580" y="304" width="90" height="10" class="kerb"/>
  <path d="M640 286 C 660 300 690 300 708 282" class="cab" style="opacity:0"/>
  <g class="car" transform="translate(760 0)"><path d="M700 300 h330 q10 0 10 -10 v-26 q0 -8 -8 -10 l-60 -10 l-40 -34 q-6 -6 -16 -6 h-120 q-10 0 -18 6 l-46 36 l-26 6 q-8 2 -8 10 v28 q0 10 10 10 z" class="car__b"/><circle cx="770" cy="302" r="22" class="car__w"/><circle cx="970" cy="302" r="22" class="car__w"/><rect x="704" y="268" width="8" height="10" rx="2" class="car__p"/></g>
  <rect x="${X0}" y="372" width="${X1 - X0}" height="12" rx="6" class="sg"/><rect x="${sx(450).toFixed(1)}" y="372" width="${(sx(690) - sx(450)).toFixed(1)}" height="12" rx="6" class="sgc"/><rect x="${sx(450).toFixed(1)}" y="372" width="0" height="12" rx="6" class="sgf"/>
  <text x="${((sx(450) + sx(690)) / 2).toFixed(0)}" y="364" class="sgl">cheap night rate</text>
  ${ticks}<g class="ph"><line x1="0" y1="364" x2="0" y2="392"/><circle cx="0" cy="364" r="5"/></g></svg>`;
};
const FPARTS = [['Granite cap', 'A slice of the same stone as the kerb. Down, it is all you see.', 8],
  ['Light ring', 'Fills as the car charges, so you can check it from your window.', 15],
  ['Head', 'Marine-grade stainless steel, with a standard Type 2 socket and a flap against rain.', 27],
  ['Cable reel', 'A spring drum that pays the cable out to the car and pulls it back in.', 47],
  ['Lift', 'A sealed electric actuator. It stops and drops back if anything is in the way.', 56],
  ['Frame and well', 'Ductile iron, built to the load class for kerbs, so a lorry can run over it.', 66],
  ['Drain and heater', 'Water runs out to the gully, and a low heater stops it freezing shut.', 77],
  ['Power module', 'Earth-leak and DC-fault protection, the payment link and the off-peak timer. An armoured cable runs under the pavement to the street supply.', 87]];
const STEPS = [['Pay', 'Tap your phone or card on the sign beside it, or start it in the app.'],
  ['Rise', 'The lift raises the head 25 cm. If a foot or a bag is on it, it stops.'],
  ['Plug in', 'The cable reels out to the car. Power flows only once the plug is locked in.'],
  ['Charge', 'On the cheap night rate. The app tells you when the car is full.'],
  ['Sink', 'Unplug, and the cable reels in and the head goes down. The kerb is level again.']];
page({
  dir: 'flush', js: 'post.js', title: 'Flush, an electric car charger built into the kerb. Murat Kurul', desc: 'For homes with no driveway. It sits level with the kerb, rises when you pay, and no cable ever crosses the pavement.', theme: '#1b1e22', body: `
<section class="flh"><picture><source media="(max-width:760px)" srcset="../img/flush-hero-m.webp"><img src="../img/flush-hero.webp" alt="A wet London kerb at dusk: a brushed steel charger with a lime light ring has risen out of the kerb and is plugged into a parked car, with a slim Flush pay sign on a post beside it" width="2000" height="1125" fetchpriority="high"></picture>
  <div class="flh__t"><h1 class="flh__logo"><img src="../img/flush-logo-light.svg" alt="Flush" width="691" height="246"></h1><p class="lead">An electric car charger built into the kerb, for homes with no driveway. No cable ever crosses the pavement.</p></div><p class="flh__note">Concept render</p></section>
<section class="brq flq"><p class="huge">No driveway means no cheap charging. So people run a cable out of the window and across the pavement.</p><div><p class="lead">Charging at home costs a few pence a mile. Public chargers cost several times that, so people with a terraced house try to charge from their own socket.</p><p class="lead">The cable lies across the path all night. Someone with a pram, a stick or a white cane has to get over it in the dark.</p></div></section>
<section class="scene scene--brr" style="--len:4.4"><div class="pin brr flr" data-fl-night data-on="flat">
  <div class="brr__h"><h2 class="h1" data-lines>One night on the street</h2><p>Scroll from five in the evening to eight in the morning. Watch the car, the kerb and the pavement.</p></div>
  <div class="brr__out" aria-live="off"><p class="brr__t">17:00</p><p class="brr__r"><span class="brr__n">Kerb flat</span></p><p class="brr__say">An ordinary kerb.</p><p class="brr__c">No car outside</p></div>
  <div class="brr__svg">${nightSvg()}</div>
</div></section>
<section class="flv" data-fl-film><div class="flv__t"><h2 class="h1" data-lines>Pay at the sign, and it rises</h2><p class="lead">Down, it is just kerb. Tap to pay on the sign beside it and the head lifts out of the stone.</p></div>
  <video src="rise.mp4" poster="../img/flush-down.webp" muted loop playsinline preload="none" aria-label="A hand taps a phone on the Flush pay sign, and a steel charger head rises out of the flat kerb beside it"></video></section>
<section class="flw"><h2 class="h1" data-lines>How it would work</h2><ol class="flw__s">${STEPS.map(([a, b], i) => `<li><span>${i + 1}</span><b>${a}</b><p>${b}</p></li>`).join('')}</ol>
  <div class="flw__x"><p class="lead">Pop-up chargers already exist. One rises out of the pavement as a bollard, another is a flat socket you plug a personal adaptor into. Flush goes in the kerb, not the pavement, so there is no edge to trip on. It keeps its own cable, so there is nothing to carry. You pay at a slim sign beside it, so the part in the kerb has no screen to break.</p></div></section>
<link rel="stylesheet" href="app.css?v=3"><script src="app.js?v=3" defer></script>
<section class="fap"><div class="fap__t"><h2 class="h1" data-lines>Find one, like a hire bike</h2><p class="lead">Lime and Forest show you where the bikes are. The Flush app does the same for kerbs, then runs the whole charge. It’s working on the phone, so try it.</p>
  <ol class="fap__steps"><li>Tap a green pin, pick a bay and hold it for 15 minutes.</li><li>Tap <b>I’m here</b>, then <b>Start charging</b>. The head rises out of the kerb.</li><li>Plug in. You don’t confirm it, the charger feels the plug lock. Press <b>Push the plug in</b> under the phone, or just wait.</li><li>It waits for the 00:30 night rate. Press <b>Skip to 00:30</b> under the phone and watch it fill.</li><li>Unplug to finish and get your receipt. Swipe from the left edge to go back, like on an iPhone.</li></ol>
  <p class="fap__more"><a href="app.html" target="_blank" rel="noopener">Open it full screen</a><a href="https://www.figma.com/proto/Cawq4Of20lcVZ0Di1TKyRL/Flush?node-id=127-3755&amp;p=f&amp;scaling=min-zoom&amp;content-scaling=fixed&amp;page-id=126%3A3750&amp;starting-point-node-id=127%3A3755" target="_blank" rel="noopener">Try it in Figma</a></p></div>
  <div class="fap__brand"><img src="../img/flush-mark.svg" alt="" width="112" height="112"><img class="fap__word" src="../img/flush-logo-light.svg" alt="Flush" width="691" height="246"><p>Kerb charging, for iPhone</p></div>
  <div class="flz" data-flz><div class="flz__stage"><div class="flz__phone"><div class="flz__screen" role="group" aria-label="The Flush app, working. Tap inside the phone."></div></div></div><div class="flz__ctl" role="group" aria-label="Demo controls, not part of the app"><span>Demo controls</span><button type="button" data-world hidden></button><button type="button" data-reset>Start again</button></div></div></section>
<section class="fbr"><div class="fbr__t"><h2 class="h1" data-lines>The l is the charger</h2><p class="lead">The l in flush is the charger head, risen out of the kerb line, with its lime light ring. Down, the logo is a line. Up, it is a word.</p><p>The same mark sits on every pay sign, so you can spot a Flush from down the street.</p></div>
  <div class="fbr__g"><div class="fbr__logo"><img src="../img/flush-logo.svg" alt="The Flush logo" width="691" height="246"></div><div class="fbr__icon"><img src="../img/flush-mark.svg" alt="The Flush app icon: the charger head over the kerb line" width="100" height="100"></div><img class="fbr__sign" src="../img/flush-sign.webp" alt="The Flush pay sign on a slim post: the logo, a lime Tap to pay circle, and Bay 3, Elm Grove" width="700" height="986" loading="lazy"></div></section>
<section class="fle"><div class="fle__stage"><img src="../img/flush-exploded.webp" alt="The charger pulled apart into eight parts stacked in a column: granite cap, light ring, steel head, cable reel, lift, iron frame, drain tray and power module" width="1400" height="1400" loading="lazy">${FPARTS.map(([, , y], i) => `<span class="fle__dot" style="top:${y}%" aria-hidden="true">${i + 1}</span>`).join('')}</div>
  <div class="fle__t"><h2 class="h1" data-lines>Eight parts under one stone</h2><ol class="fle__list">${FPARTS.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol></div></section>
<section class="brf"><h2 class="h1" data-lines>Why it matters</h2><div class="brf__g">
  <div><p class="brf__n">£1,500</p><p>a year a driver can save by charging at home instead of running a petrol or diesel car.</p><p class="note">${L('https://www.gov.uk/government/news/new-63-million-boost-for-britains-electric-vehicle-revolution', 'Department for Transport, July 2025')}</p></div>
  <div><p class="brf__n">2p</p><p>a mile is what home electricity can cost. Flush is meant to bring that night price to the kerb.</p><p class="note">${L('https://www.gov.uk/government/news/new-63-million-boost-for-britains-electric-vehicle-revolution', 'Same announcement')}</p></div>
  <div><p class="brf__n">£25m</p><p>set aside to help councils cut cable channels under pavements. Flush is the part that sits at the end of one.</p><p class="note">${L('https://www.gov.uk/government/news/new-63-million-boost-for-britains-electric-vehicle-revolution', 'Same announcement')}</p></div>
</div></section>
<section class="split" style="--bg:#cfff4a;--ink:#1b1e22"><div class="brs"><svg viewBox="0 0 400 400" aria-hidden="true"><rect x="40" y="230" width="320" height="60" fill="#a9a59c"/><rect x="150" y="170" width="100" height="60" fill="#2e3136"/><rect x="150" y="170" width="100" height="10" fill="#a9a59c"/><rect x="150" y="180" width="100" height="5" fill="#1b1e22"/><path d="M250 210 C 290 240 320 240 350 200" fill="none" stroke="#1b1e22" stroke-width="10" stroke-linecap="round"/></svg></div><div><h2 class="h1" data-lines>Made for the street it sits in</h2><p>It fits the space of one standard kerb stone and uses the under-pavement channel councils are already paying for. A company that makes chargers and street equipment could fit it on a whole road in a week.</p><p>Any car can use any Flush, and the app shows which ones are free tonight.</p></div></section>
${tests('What I’d test first', [['With people who use the pavement', 'Walk it with someone who uses a white cane and someone with a buggy. Check it reads as plain kerb when it is down.'], ['With a council', 'Ask a highways officer what a kerb charger must survive: a lorry wheel, a gritter, a road sweeper.'], ['In the rain', 'Fill the well with water and grit in winter and see whether the drain tray keeps up.']], `<p class="note">A concept I set myself, not made with or for any charger maker or council. The pictures and film are AI renders (Higgsfield) of my design, not a built product, and the night on the street is an example.</p>`, 'tests--br tests--fl')}
${next('tazele')}` });
page({
  dir: 'this-site', title: 'This site, my portfolio built as a ring of CDs. Murat Kurul', desc: 'How I designed this portfolio: every project gets a cover, and the covers turn in a ring.', theme: '#1d1d1f', body: `
<section class="pfh"><div class="pfh__t"><h1 class="huge">This site</h1><p class="lead">My portfolio, built as a ring of CDs. Every project gets a cover, like an album.</p></div>
  ${img('../', 'pf-hero', 'This portfolio open on a laptop: a ring of square project covers with Droop at the front', 1800, 1157, 'eager class="pfh__img"')}</section>
<section class="pfs"><div class="pfs__t"><h2 class="h1" data-lines>Scroll, and the ring turns</h2><p class="lead">Then it breaks apart into a pile you read like a shelf. Each spine is the colour of its project. Point at one and its cover slides out.</p></div>
  ${img('../', 'pf-pile', 'The project list, drawn as a leaning pile of coloured CD spines', 1440, 900, 'class="pfs__img"')}</section>
<section class="pfp"><h2 class="h1" data-lines>Made for a phone too</h2><p class="lead">Every page is checked on a small phone, a large phone, a tablet and a desktop.</p>
  <div class="pfp__row">${[1, 2, 3].map((n, i) => img('../', 'pf-m' + n, ['The ring of covers on a phone', 'The Kambur lamp on a phone', 'The pile of spines on a phone'][i], 600, 1299)).join('')}</div></section>
<section class="pfr"><h2 class="h1" data-lines>Rules I kept</h2><ol>
  <li><b>One idea per screen.</b><span>Each project opens on one picture and one line.</span></li>
  <li><b>Every button does something.</b><span>Pull Yen’s cuff, slump Droop, drop the ball on Home Court.</span></li>
  <li><b>Motion follows your scroll.</b><span>Stop scrolling and it stops. Grab the ring and it turns with your hand.</span></li>
  <li><b>Calm when you ask.</b><span>With reduced motion on, everything still works, it just keeps still.</span></li>
</ol><p class="pfr__how">Drawn in Figma first, then coded in HTML, CSS and JavaScript, with GSAP and Lenis for the scroll. It runs as a static site on GitHub Pages.</p></section>
${next('droop')}` });
page({
  dir: 'anatude', title: 'Anatude, a climbing suit that changes with height. Murat Kurul', desc: 'A layered climbing suit for the Annapurna range, and a campaign that dresses you by altitude.', theme: '#141a3a', body: `
<section class="anh"><img src="../img/an-ridge.webp" alt="A climber on a snowy Annapurna ridge at blue hour in the Anatude suit: orange chest, black centre panel, iridescent blue sleeves, trousers fading from blue to orange" width="2000" height="1125" fetchpriority="high">
  <div class="anh__t"><h1 class="anh__w">Anatude</h1><p class="lead">A climbing suit that changes with height. Orange at the boots, blue at the shoulders, like the climb from the valley to the snow.</p></div>
  <p class="anh__note">Concept render</p></section>
<section class="anw"><p class="anw__k">Who did what</p><div><p class="lead"><b>Group work:</b> the suit itself, its sketches and the moodboard, made by a team of four that I was part of.</p><p class="lead"><b>New, and mine:</b> the renders, the campaign, the posters, the swing tag and this page.</p></div></section>
<section class="scene" style="--len:3.4"><div class="pin anc" data-an-climb>
  <div class="anc__pics"><img src="../img/an-forest.webp" alt="A climber on a stone trail through red rhododendron forest in the mid layer, side vents open, shell strapped to the pack" width="1100" height="1375" loading="lazy"><img class="anc__hi" src="../img/an-ridge.webp" alt="Higher up: the climber on a snowy ridge with the shell on and the hood up" width="2000" height="1125" loading="lazy"></div>
  <div class="anc__t"><h2 class="h1" data-lines>Dress by height</h2><p>Scroll up the Annapurna trail. The suit tells you what to wear.</p>
    <p class="anc__m"><b data-m>822</b> m</p><p class="anc__place" data-place>Pokhara</p>
    <ul class="anc__l"><li data-layer="base" class="is-on">Base layer</li><li data-layer="mid">Mid layer</li><li data-layer="shell">Shell</li><li data-layer="vent" class="is-on">Vents <span data-vent>open</span></li></ul></div>
  <div class="anc__bar" aria-hidden="true"><span data-dot></span></div>
</div></section>
<section class="ans"><div class="ans__t"><h2 class="h1" data-lines>From the sketch</h2><p class="lead">We drew it by hand. I turned the drawing into a real-looking suit, keeping every panel where the sketch put it: the orange yoke, the black centre, the feather-print sleeves and the knees in a lattice of grip.</p></div>
  <figure class="ans__a"><img src="../img/an-sketch.webp" alt="The group's hand-drawn line-up: the suit front and back, three layers, close-ups of the zips and vents, and a Himalayan monal" width="1400" height="1242" loading="lazy"><figcaption>The group sketch</figcaption></figure>
  <figure class="ans__b"><img src="../img/an-studio.webp" alt="The same suit rendered as a real garment on a model in a grey studio" width="1100" height="1375" loading="lazy"><figcaption>My render</figcaption></figure></section>
<section class="anv"><img src="../img/an-vent.webp" alt="A gloved hand unzips a vent on the feather-print sleeve, showing cyan mesh underneath" width="1100" height="1100" loading="lazy"><div><h2 class="h1" data-lines>Coloured like the Danphe</h2><p class="lead">The sleeves take their print from the Himalayan monal, the Danphe, Nepal’s national bird. It lives high on the same slopes, and its feathers change colour as the light moves.</p><p>The vents unzip with a glove on. Open on the way up through the forest, shut before the snow.</p></div></section>
<section class="anp"><h2 class="huge" data-lines>The campaign: Dressed by altitude</h2><p class="lead anp__l">Each poster is a height on the Annapurna trail and the one thing to change there. Together they are the whole climb.</p>
  <div class="anp__g">
    <figure class="anp__p" style="--c:#e8572a"><img src="../img/an-forest.webp" alt="" width="1100" height="1375" loading="lazy"><figcaption><b>2,500 m</b><span>Vents open.</span><i>Anatude</i></figcaption></figure>
    <figure class="anp__p" style="--c:#5b3fc4"><img src="../img/an-ridge.webp" alt="" width="2000" height="1125" loading="lazy"><figcaption><b>4,130 m</b><span>Shell on.</span><i>Anatude</i></figcaption></figure>
    <figure class="anp__p" style="--c:#1a2a7a"><img src="../img/an-vent.webp" alt="" width="1100" height="1100" loading="lazy"><figcaption><b>Danphe</b><span>Coloured like the bird that lives up here.</span><i>Anatude</i></figcaption></figure>
  </div>
  <p class="anp__k">Where it would launch: Kendal Mountain Festival in Cumbria, each November. The posters climb the stairwell of the venue, lowest height on the ground floor, the snow at the top.</p></section>
<section class="ant"><div class="ant__t"><h2 class="h1" data-lines>The swing tag is the instructions</h2><p class="lead">It hangs off the zip as a strip of the suit’s own colours, with the heights marked on it. Check it at a rest stop and you know what to put on.</p></div>
  <div class="ant__tag" aria-label="The swing tag: a strip running from orange to deep blue with four heights marked"><span class="ant__hole"></span><b class="ant__w">Anatude</b><ol><li><b>8,091 m</b><span>Annapurna I</span><em>Hood up. Everything on.</em></li><li><b>4,130 m</b><span>Annapurna Base Camp</span><em>Shell on. Vents shut.</em></li><li><b>2,500 m</b><span>Rhododendron forest</span><em>Add the mid layer.</em></li><li><b>822 m</b><span>Pokhara</span><em>Base layer. Vents open.</em></li></ol></div></section>
${tests('What I’d test first', [['On a real trail', 'Walk a day of the Annapurna trail in it and note every stop where the tag was wrong.'], ['The gloves', 'Can every vent zip be found and opened with a thick glove on, without looking?'], ['The posters', 'Hang them on a stairwell and ask people which floor feels coldest. If they guess, the colour works.']], `<p class="note">The suit, sketches and moodboard were group work. The renders are AI-generated (Higgsfield) from our sketch, and the campaign, posters and tag are my own new work. A concept, not a product you can buy.</p>`)}
${next('flush')}` });
const H = { img, L, tests, next };
page({ dir: 'supper', js: 'post.js', title: 'Supper, a sailing yacht built round a dinner table. Murat Kurul', desc: 'A 32 m sailing yacht with a table for six under one long glass roof. A concept by Murat Kurul.', theme: '#0f2a22', body: supper(H) });
page({ dir: 'no-bell', js: '../campaigns.js', title: 'No Bell, slow down for deer in Richmond Park. Murat Kurul', desc: 'He doesn’t have a bell. A concept campaign asking hire-bike riders to slow down for the deer in Richmond Park.', theme: '#c96a32', body: noBell(H) });
page({ dir: 'late-game', js: '../campaigns.js', title: 'Late Game, a basketball league for over-65s. Murat Kurul', desc: 'A made-up basketball league for over-65s where every shirt number is the player’s age.', theme: '#c8452c', body: lateGame(H) });
console.log('10 pages written');
