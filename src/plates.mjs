// The food drawings for Fresha's "Stop sniffing" campaign. 800 x 800, centred. The reading ring sits outside them.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const r1 = n => +n.toFixed(1);
const plate = '<circle cx="400" cy="400" r="330" fill="#fffaf0"/><circle cx="400" cy="400" r="262" fill="#f1e6d2"/>';

const grains = () => {
  seed = 11; let s = '';
  for (let i = 0; i < 120; i++) { const a = Math.PI * (.52 + rnd() * .98), d = 34 + Math.sqrt(rnd()) * 200, x = 400 + Math.cos(a) * d, y = 400 + Math.sin(a) * d; s += `<rect x="${r1(x - 13)}" y="${r1(y - 4.5)}" width="26" height="9" rx="4.5" fill="${['#fff', '#fffdf6', '#efe5cf', '#e6d9bd'][i % 4]}" transform="rotate(${r1(rnd() * 180)} ${r1(x)} ${r1(y)})"/>`; }
  return s;
};
const leaf = (x, y, r, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${r})"><path d="M0 34C-3 14-3 6 0-2" stroke="#1f6b35" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="-13" cy="-4" r="13" fill="#2f8f46"/><circle cx="13" cy="-4" r="13" fill="#2f8f46"/><circle cx="0" cy="-20" r="15" fill="#38a653"/></g>`;
const chunk = (x, y, a, c = '#f4b13e') => `<rect x="${x - 34}" y="${y - 27}" width="68" height="54" rx="17" fill="${c}" transform="rotate(${a} ${x} ${y})"/><rect x="${x - 22}" y="${y - 19}" width="28" height="11" rx="5.5" fill="#ffd98a" transform="rotate(${a} ${x} ${y})"/>`;

const curry = plate + '<path d="M388 176C300 170 172 262 172 400C172 532 270 626 382 626C360 540 420 500 392 420C372 356 420 268 388 176Z" fill="#f7efdc"/>' + grains()
  + '<path d="M392 172C530 164 628 280 628 402C628 532 520 634 388 628C352 560 416 508 384 424C360 350 412 262 392 172Z" fill="#d9541e"/><path d="M430 214C530 226 590 312 588 404C586 494 520 574 430 588C410 540 446 490 424 420C402 350 440 290 430 214Z" fill="#e8692a"/>'
  + chunk(486, 300, 18) + chunk(556, 398, -24) + chunk(470, 430, 40) + chunk(520, 512, 8) + '<circle cx="452" cy="358" r="19" fill="#c2200f"/><circle cx="452" cy="358" r="9" fill="#e8692a"/><circle cx="556" cy="318" r="17" fill="#c2200f"/><circle cx="556" cy="318" r="8" fill="#e8692a"/>'
  + leaf(430, 508, 1, -20) + leaf(520, 372, .9, 30) + leaf(486, 236, .8, 70);

const pea = (x, y) => `<circle cx="${x}" cy="${y}" r="25" fill="#cf9f55"/><circle cx="${x - 5}" cy="${y - 5}" r="17" fill="#e6bd78"/>`;
const hummus = '<circle cx="400" cy="400" r="330" fill="#2f63a8"/><circle cx="400" cy="400" r="306" fill="#244f8a"/><circle cx="400" cy="400" r="290" fill="#ecd3a2"/>'
  + '<path d="M400 400C420 372 462 392 454 432C444 484 368 490 338 440C300 376 352 296 432 296C530 296 578 392 546 474C508 572 372 594 288 526C196 450 204 304 296 228" fill="none" stroke="#d6b478" stroke-width="40" stroke-linecap="round"/>'
  + '<path d="M352 420C330 368 372 330 428 330C506 330 542 402 516 462" fill="none" stroke="#e0a21f" stroke-width="17" stroke-linecap="round"/><path d="M262 468C286 530 344 552 404 546" fill="none" stroke="#e0a21f" stroke-width="13" stroke-linecap="round"/>'
  + pea(392, 384) + pea(444, 404) + pea(406, 436)
  + (() => { seed = 23; let s = ''; for (let i = 0; i < 46; i++) { const a = rnd() * 6.283, d = 40 + rnd() * 200; s += `<circle cx="${r1(400 + Math.cos(a) * d)}" cy="${r1(400 + Math.sin(a) * d)}" r="${r1(3 + rnd() * 5)}" fill="#c43a1b"/>`; } return s; })()
  + '<path d="M612 188L742 96C764 82 790 112 772 132L650 232C628 248 596 212 612 188Z" fill="#f08a2c"/><path d="M632 200L716 140" stroke="#ffb469" stroke-width="10" stroke-linecap="round"/>';

const leg = t => `<g transform="${t}"><rect x="-19" y="96" width="38" height="130" rx="17" fill="#fff3dc"/><circle cx="-17" cy="224" r="25" fill="#fff3dc"/><circle cx="17" cy="224" r="25" fill="#fff3dc"/><path d="M0-168C84-168 122-92 106-14C94 46 50 82 32 132C22 152-22 152-32 132C-50 82-94 46-106-14C-122-92-84-168 0-168Z" fill="#9c4617"/><path d="M-12-146C52-150 88-88 76-22C68 24 36 58 18 96C4 50-58 34-74-22C-90-86-64-140-12-146Z" fill="#c4672a"/><path d="M-40-96C-24-118 6-122 26-108" stroke="#efa25c" stroke-width="15" stroke-linecap="round" fill="none"/></g>`;
const chicken = plate + '<g transform="translate(-14 -238)"><path d="M250 510A96 96 0 0 1 430 566Z" fill="#f6cf2f"/><path d="M268 514A78 78 0 0 1 414 560Z" fill="#fff0a6"/><path d="M341 537L296 482M341 537L352 468M341 537L402 500" stroke="#f6cf2f" stroke-width="7"/></g>'
  + leg('translate(420 372) rotate(40) scale(1.28)')
  + [[520, 560], [560, 520], [478, 582], [548, 578], [588, 474]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="21" fill="#4d9a3a"/><circle cx="${x - 5}" cy="${y - 6}" r="8" fill="#82c469"/>`).join('');

const slice = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-150 0C-150-86-84-118 4-112C94-106 152-66 148 6C144 82 82 112-10 110C-98 108-150 76-150 0Z" fill="#fbd3cf"/><path d="M-132 0C-132-72-74-100 4-95C82-90 132-56 129 5C125 68 72 94-9 92C-86 91-132 64-132 0Z" fill="#ee8f92"/><path d="M-74-26C-40-52 8-50 34-30M-58 34C-22 52 40 50 76 26" stroke="#f6b3b1" stroke-width="10" stroke-linecap="round" fill="none"/></g>`;
const ham = '<g transform="rotate(-8 400 400)"><rect x="176" y="118" width="448" height="564" rx="44" fill="#f4f7f8"/><rect x="206" y="148" width="388" height="504" rx="26" fill="#cfdbe2"/>'
  + slice(392, 270, 6) + slice(410, 350, -5) + slice(390, 432, 4) + slice(408, 516, -4)
  + '<path d="M206 330L420 148H512L206 420Z" fill="#fff" opacity=".42"/><path d="M330 652L594 420V490L412 652Z" fill="#fff" opacity=".34"/><path d="M624 118V230L506 118Z" fill="#9db1bd"/><path d="M506 118L624 230L540 214C520 210 508 196 508 178Z" fill="#fff"/><rect x="236" y="566" width="150" height="66" rx="8" fill="#f6d02f"/><path d="M256 590H348M256 610H316" stroke="#1c3a2a" stroke-width="8" stroke-linecap="round"/></g>';

export const PLATES = [
  { id: 'curry', art: curry, pct: 97, say: 'Eat it.', what: 'Last night’s curry', bg: '#cfe3c6', ink: '#12301f', ring: '#12a53f' },
  { id: 'hummus', art: hummus, pct: 48, say: 'Your call.', what: 'Half a tub of hummus', bg: '#d9c9f5', ink: '#33205c', ring: '#f08a12' },
  { id: 'chicken', art: chicken, pct: 14, say: 'Bin it.', what: 'Sunday’s chicken', bg: '#f9c6bd', ink: '#5a1212', ring: '#d9261c' },
  { id: 'ham', art: ham, pct: null, say: 'Open it first.', what: 'Ham, still sealed', bg: '#8fc3ea', ink: '#0f2c4a', ring: '#0f2c4a' },
];
/* A nose in profile, 600 x 900, coming in from the left edge. */
export const NOSE = '<path d="M-20-40H250C262 120 300 250 372 372C430 470 520 520 520 610C520 690 452 724 380 716C330 712 300 740 296 790C292 850 300 900 300 960H-20Z" fill="#f2b28c"/><path d="M262 640C296 586 372 592 384 650C388 676 366 694 340 686C308 676 290 664 262 640Z" fill="#8c3f2b"/><path d="M196 690C186 620 214 560 268 548" fill="none" stroke="#d98a63" stroke-width="16" stroke-linecap="round"/>';
