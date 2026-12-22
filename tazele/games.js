/* Tavla and okey, playable at the Tazele tea bar. Rules first, then the two tables.
   Tavla: standard setup, both dice must be used if they can be, the bigger one if only one can. A gammon (mars) counts double.
   Okey: 106 tiles, four players, fourteen tiles each, finish with sets and runs or seven pairs. No network, nothing stored. */
(function (root) {
  'use strict';
  const sum = a => a.reduce((x, y) => x + y, 0);

  /* ---------- tavla rules. Always seen from the side to move: b[i] > 0 is mine, I walk from 23 down to 0 ---------- */
  const Tavla = {
    start: () => { const b = Array(24).fill(0); b[23] = 2; b[12] = 5; b[7] = 3; b[5] = 5; b[0] = -2; b[11] = -5; b[16] = -3; b[18] = -5; return { b, bar: [0, 0], off: [0, 0] }; },
    flip: s => ({ b: s.b.map(v => -v).reverse(), bar: [s.bar[1], s.bar[0]], off: [s.off[1], s.off[0]] }),
    moves(s, d) {
      const out = [];
      if (s.bar[0]) { const t = 24 - d; if (s.b[t] >= -1) out.push({ from: 'bar', to: t, d }); return out; }
      let far = -1; for (let i = 23; i >= 0; i--) if (s.b[i] > 0) { far = i; break; }
      for (let i = 23; i >= 0; i--) {
        if (s.b[i] <= 0) continue;
        const t = i - d;
        if (t >= 0) { if (s.b[t] >= -1) out.push({ from: i, to: t, d }); }
        else if (far <= 5 && (t === -1 || i === far)) out.push({ from: i, to: 'off', d });
      }
      return out;
    },
    apply(s, m) {
      const n = { b: s.b.slice(), bar: s.bar.slice(), off: s.off.slice() };
      if (m.from === 'bar') n.bar[0]--; else n.b[m.from]--;
      if (m.to === 'off') n.off[0]++;
      else if (n.b[m.to] === -1) { n.b[m.to] = 1; n.bar[1]++; } else n.b[m.to]++;
      return n;
    },
    without(rem, d) { const r = rem.slice(); r.splice(r.indexOf(d), 1); return r; },
    key: (s, rem) => s.b.join() + '|' + s.bar + '|' + s.off + '|' + rem,
    most(s, rem, memo) {
      if (!rem.length) return 0;
      const k = Tavla.key(s, rem); if (memo.has(k)) return memo.get(k);
      let best = 0;
      for (const d of new Set(rem)) for (const m of Tavla.moves(s, d)) { best = Math.max(best, 1 + Tavla.most(Tavla.apply(s, m), Tavla.without(rem, d), memo)); if (best === rem.length) break; }
      memo.set(k, best); return best;
    },
    legal(s, rem, memo = new Map()) {
      const top = Tavla.most(s, rem, memo); if (!top) return [];
      let out = [];
      for (const d of new Set(rem)) for (const m of Tavla.moves(s, d)) if (1 + Tavla.most(Tavla.apply(s, m), Tavla.without(rem, d), memo) === top) out.push(m);
      if (top === 1 && rem.length === 2 && rem[0] !== rem[1]) { const big = Math.max(...out.map(m => m.d)); out = out.filter(m => m.d === big); }
      return out;
    },
    pips: s => s.bar[0] * 25 + sum(s.b.map((v, i) => v > 0 ? v * (i + 1) : 0)),
    value(s) {
      const o = Tavla.flip(s); let v = Tavla.pips(o) - Tavla.pips(s) + s.off[0] * 9, run = 0;
      const back = s.b.findIndex(x => x < 0), contact = s.bar[1] || (back >= 0 && s.b.some((x, i) => x > 0 && i > back));
      if (!contact) return v;
      for (let i = 0; i < 24; i++) {
        if (s.b[i] >= 2) { run++; v += i < 6 ? 5 : i < 12 ? 3 : 1; v += run * 1.4; if (s.b[i] > 3) v -= (s.b[i] - 3) * 1.5; } else run = 0;
        if (s.b[i] === 1) { let shots = 0; for (let d = 1; d <= 11; d++) { const j = i - d; if ((j >= 0 && s.b[j] < 0) || (j === -1 && s.bar[1])) shots += d <= 6 ? 11 + d : 14 - d; } v -= Math.min(shots, 34) / 36 * ((24 - i) + 7); }
      }
      return v + s.bar[1] * 6;
    },
    best(s, dice) {
      const memo = new Map(), seen = new Set(); let top = null;
      (function walk(st, rem, path) {
        const k = Tavla.key(st, rem); if (seen.has(k)) return; seen.add(k);
        const ms = rem.length ? Tavla.legal(st, rem, memo) : [];
        if (!ms.length) { const v = Tavla.value(st); if (!top || v > top.v) top = { v, path }; return; }
        for (const m of ms) walk(Tavla.apply(st, m), Tavla.without(rem, m.d), path.concat(m));
      })(s, dice, []);
      return top.path;
    }
  };

  /* ---------- okey rules. A tile is {id, c 0-3, n 1-13}; the two false jokers have c -1 ---------- */
  const RUNS = []; for (let len = 3; len <= 5; len++) for (let s = 1; s + len - 1 <= 14; s++) RUNS.push(Array.from({ length: len }, (_, i) => s + i));
  const Okey = {
    deck() { const d = []; for (let k = 0; k < 2; k++) { for (let c = 0; c < 4; c++) for (let n = 1; n <= 13; n++) d.push({ c, n }); d.push({ c: -1, n: 0 }); } return d.map((t, id) => ({ ...t, id })); },
    wildOf: g => ({ c: g.c, n: g.n % 13 + 1 }),
    isWild: (t, w) => t.c === w.c && t.n === w.n,
    /* The most tiles that can sit in runs and sets at once, with the melds */
    melds(tiles, w) {
      const cell = Array.from({ length: 4 }, () => Array.from({ length: 14 }, () => [])), wild = [];
      for (const t of tiles) Okey.isWild(t, w) ? wild.push(t) : t.c < 0 ? cell[w.c][w.n].push(t) : cell[t.c][t.n].push(t);
      const cnt = cell.map(r => r.map(x => x.length)), memo = new Map();
      const go = (W) => {
        let c = 0, n = 1; find: for (c = 0; c < 4; c++) for (n = 1; n < 14; n++) if (cnt[c][n]) break find;
        if (c > 3) return { v: 0, m: null };
        const k = cnt.map(r => r.join('')).join('') + W; const hit = memo.get(k); if (hit) return hit;
        cnt[c][n]--; const skip = go(W); let best = { v: skip.v, m: null, next: skip, }; cnt[c][n]++;
        const tryMeld = (cells, wilds) => {
          for (const [a, b] of cells) cnt[a][b]--;
          const r = go(W - wilds), v = r.v + cells.length + wilds; if (v > best.v) best = { v, m: { cells, wilds }, next: r };
          for (const [a, b] of cells) cnt[a][b]++;
        };
        for (const run of RUNS) {
          const at = run.map(x => x === 14 ? 1 : x); if (!at.includes(n)) continue;
          const cells = at.filter(x => cnt[c][x]).map(x => [c, x]), need = at.length - cells.length;
          if (need <= W) tryMeld(cells, need);
        }
        const others = [0, 1, 2, 3].filter(x => x !== c && cnt[x][n]);
        for (let mask = 0; mask < 1 << others.length; mask++) {
          const cells = [[c, n]].concat(others.filter((_, i) => mask >> i & 1).map(x => [x, n]));
          for (let size = Math.max(3, cells.length); size <= 4; size++) if (size - cells.length <= W) tryMeld(cells, size - cells.length);
        }
        memo.set(k, best); return best;
      };
      const top = go(wild.length), out = [], bag = cell.map(r => r.map(x => x.slice())), ws = wild.slice();
      for (let r = top; r; r = r.next) if (r.m) {
        const got = r.m.cells.map(([a, b]) => ({ n: b, t: bag[a][b].shift() })), nums = got.map(x => x.n);
        const flat = new Set(nums).size === 1 && got.length > 1, line = [];
        if (flat || (got.length === 1 && r.m.wilds)) { got.forEach(x => line.push(x.t)); for (let i = 0; i < r.m.wilds; i++) line.push(ws.shift()); }
        else {
          const hi = nums.includes(1) && nums.some(x => x > 5), at = got.map(x => ({ n: hi && x.n === 1 ? 14 : x.n, t: x.t })).sort((a, b) => a.n - b.n);
          let left = r.m.wilds; at.forEach((x, i) => { if (i) for (let g = at[i - 1].n + 1; g < x.n; g++) { line.push(ws.shift()); left--; } line.push(x.t); });
          while (left-- > 0) at[at.length - 1].n + 1 <= 14 ? (line.push(ws.shift()), at[at.length - 1].n++) : line.unshift(ws.shift());
        }
        out.push(line);
      }
      return { count: top.v, melds: out };
    },
    pairs(tiles, w) {
      const m = new Map(); let wilds = 0;
      for (const t of tiles) { if (Okey.isWild(t, w)) { wilds++; continue; } const k = t.c < 0 ? w.c + '-' + w.n : t.c + '-' + t.n; m.set(k, (m.get(k) || 0) + 1); }
      let p = 0, odd = 0; for (const v of m.values()) { p += v >> 1; odd += v & 1; }
      const u = Math.min(odd, wilds); return p + u + ((wilds - u) >> 1);
    },
    done: (tiles, w) => tiles.length === 14 && (Okey.pairs(tiles, w) === 7 || Okey.melds(tiles, w).count === 14),
    /* What to throw from fifteen tiles so the other fourteen win, or null */
    winner(tiles, w) { const seen = new Set(); for (const t of tiles) { const k = t.c + '-' + t.n; if (seen.has(k)) continue; seen.add(k); if (Okey.done(tiles.filter(x => x !== t), w)) return t; } return null; },
    worth(tiles, w) {
      const r = Okey.melds(tiles, w), used = new Set(r.melds.flat().map(t => t.id)), rest = tiles.filter(t => !used.has(t.id) && !Okey.isWild(t, w)); let near = 0;
      for (let i = 0; i < rest.length; i++) for (let j = i + 1; j < rest.length; j++) {
        const a = rest[i], b = rest[j]; if (a.c < 0 || b.c < 0) continue;
        const gap = Math.abs(a.n - b.n); if (a.c === b.c && (gap === 1 || gap === 12)) near += 3; else if (a.c === b.c && gap === 2) near += 2; else if (a.n === b.n && a.c !== b.c) near += 2.5;
      }
      return r.count * 10 + near + (tiles.length - used.size - rest.length) * 14;
    },
    drop(tiles, w) {
      const win = Okey.winner(tiles, w); if (win) return { t: win, win: true };
      let top = null; for (const t of tiles) { if (Okey.isWild(t, w)) continue; const v = Okey.worth(tiles.filter(x => x !== t), w); if (!top || v > top.v) top = { t, v }; }
      return top || { t: tiles[0], v: 0 };
    }
  };
  root.TazeleRules = { Tavla, Okey };
})(typeof window === 'undefined' ? globalThis : window);

(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  const box = document.querySelector('[data-games]'); if (!box) return;
  const { Tavla, Okey } = window.TazeleRules;
  const $ = (s, e = box) => e.querySelector(s), $$ = (s, e = box) => [...e.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 760px)');
  const EASE = 'cubic-bezier(.23,1,.32,1)', NS = 'http://www.w3.org/2000/svg';
  const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 260) : ms)), rnd = n => Math.random() * n | 0;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const teas = n => n + (n === 1 ? ' tea' : ' teas');

  /* The bill: loser buys the tea */
  const bill = { you: 0, house: 0 };
  const owe = (who, n) => { bill[who] += n; const d = bill.house - bill.you; $('[data-bill]').textContent = d > 0 ? `The house owes you ${teas(d)}.` : d < 0 ? `You owe the house ${teas(-d)}.` : 'All square.'; };

  /* Tabs */
  const tabs = $$('[role=tab]');
  const show = (t, focus) => { tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; }); if (focus) t.focus(); if (window.ScrollTrigger) ScrollTrigger.refresh(); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => show(t)); t.addEventListener('keydown', e => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); show(tabs[(i + 1) % tabs.length], true); } }); });

  /* ================= tavla ================= */
  (function () {
    const el = $('[data-tavla]'), svg = $('svg', el), say = $('[data-say]', el), go = $('[data-go]', el), undo = $('[data-undo]', el);
    const W = 980, H = 650, R = 28, NAMES = { '1-1': 'hep yek', '2-2': 'dubara', '3-3': 'dü se', '4-4': 'dört cihar', '5-5': 'dü beş', '6-6': 'dü şeş', '6-5': 'şeş beş' };
    const GLASS = 'M8 0H92C90 40 71 52 71 76C71 96 91 104 91 128C91 148 76 160 62 160H38C24 160 9 148 9 128C9 104 29 96 29 76C29 52 10 40 8 0Z';
    let tall = small.matches, s, men, lastUp = 0, dice = [], rem = [], phase, sel = null, past = [], game = 0, drag = null, seen = false;
    const at = (x, y) => tall ? [y, x] : [x, y];
    const px = i => { const c = i < 12 ? 11 - i : i - 12; return 63 + 66 * c + (c > 5 ? 56 : 0); };
    const spot = (loc, who, k, n) => {
      if (loc === 'bar') return at(454, who ? 250 - k * 34 : 400 + k * 34);
      if (loc === 'off') return at(922, who ? 54 + k * 17 : H - 54 - k * 17);
      const step = n > 5 ? 208 / (n - 1) : 52, d = 24 + R + 2 + k * step; return at(px(loc), loc < 12 ? H - d : d);
    };
    const mk = (tag, a, par) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (par) par.appendChild(e); return e; };
    const rect = (x, y, w, h, a, par) => { const [X, Y] = at(x, y); return mk('rect', { x: X, y: Y, width: tall ? h : w, height: tall ? w : h, ...a }, par); };
    let hits, ring, menG, diceG;
    const board = () => {
      svg.innerHTML = ''; svg.setAttribute('viewBox', tall ? `0 0 ${H} ${W}` : `0 0 ${W} ${H}`); el.classList.toggle('is-tall', tall);
      mk('rect', { width: tall ? H : W, height: tall ? W : H, rx: 26, fill: '#35111e' }, svg);
      rect(26, 22, 404, H - 44, { rx: 8, fill: '#5a2134' }, svg); rect(482, 22, 404, H - 44, { rx: 8, fill: '#5a2134' }, svg);
      rect(894, 22, 62, 284, { rx: 10, fill: '#230a13' }, svg); rect(894, H - 306, 62, 284, { rx: 10, fill: '#230a13' }, svg);
      for (let i = 0; i < 24; i++) {
        const x = px(i), up = i < 12, m = tall ? (up ? `translate(${H - 24} ${x - 27}) rotate(90)` : `translate(24 ${x + 27}) rotate(-90)`) : up ? `translate(${x - 27} ${H - 24}) scale(1 -1)` : `translate(${x - 27} 24)`;
        const g = mk('g', { transform: m }, svg); mk('path', { d: GLASS, transform: 'translate(-4.3 0) scale(.625 1.66)', fill: i % 2 ? '#d9281c' : '#eda32a' }, g);
      }
      ring = mk('g', { class: 'tv-rings' }, svg); menG = mk('g', {}, svg); diceG = mk('g', { class: 'tv-dice' }, svg); hits = {};
      for (let i = 0; i < 24; i++) hits[i] = rect(px(i) - 33, i < 12 ? H - 306 : 22, 66, 284, { fill: 'transparent' }, null);
      hits.bar = rect(430, 325, 52, 303, { fill: 'transparent' }, null); hits.off = rect(894, H - 306, 62, 284, { fill: 'transparent' }, null);
      for (const k in hits) { svg.insertBefore(hits[k], menG); const loc = isNaN(k) ? k : +k; hits[k].addEventListener('click', () => tap(loc)); hits[k].addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(loc); (hits[k].tabIndex < 0 ? nextFocus() : hits[k]).focus({ preventScroll: true }); } }); }
      men && men.forEach(m => m.el = null);
    };
    const nextFocus = () => Object.values(hits).find(h => h.getAttribute('tabindex') === '0') || go;
    const man = m => {
      const g = mk('g', { class: 'tv-man' + (m.who ? ' is-house' : '') }, menG);
      mk('circle', { r: R, fill: m.who ? '#1c0810' : '#fff3e0' }, g); mk('circle', { r: R - 4, fill: 'none', 'stroke-width': 2.4, stroke: m.who ? '#f2b01e' : '#d9281c' }, g);
      for (let i = 0; i < 7; i++) mk('ellipse', { cx: 0, cy: -14.5, rx: 3.4, ry: 5.6, fill: m.who ? '#f2b01e' : '#d9281c', transform: `rotate(${i * 360 / 7})` }, g);
      mk('circle', { r: 3.4, fill: m.who ? '#f2b01e' : '#d9281c' }, g);
      g.addEventListener('pointerdown', e => lift(e, m)); return g;
    };
    const col = (loc, who) => men.filter(m => m.loc === loc && m.who === who);
    const place = (m, x, y) => { m.x = x; m.y = y; m.el.style.transform = `translate(${x}px,${y}px)`; };
    const sync = () => {
      const h = Tavla.flip(s), want = [[], []];
      for (let i = 0; i < 24; i++) { for (let k = 0; k < Math.max(0, s.b[i]); k++) want[0].push(i); for (let k = 0; k < Math.max(0, -s.b[i]); k++) want[1].push(i); }
      for (let k = 0; k < s.bar[0]; k++) want[0].push('bar'); for (let k = 0; k < h.bar[0]; k++) want[1].push('bar');
      for (let k = 0; k < s.off[0]; k++) want[0].push('off'); for (let k = 0; k < h.off[0]; k++) want[1].push('off');
      [0, 1].forEach(w => { const free = []; const left = want[w].slice(); men.filter(m => m.who === w).forEach(m => { const j = left.indexOf(m.loc); j < 0 ? free.push(m) : left.splice(j, 1); }); free.forEach((m, i) => { m.loc = left[i]; m.t = performance.now(); }); });
      draw();
    };
    const legal = () => phase === 'move' ? Tavla.legal(s, rem) : [];
    const draw = () => {
      men.sort((a, b) => a.t - b.t); const n = {}, tot = {}; men.forEach(m => { const k = m.loc + '/' + m.who; tot[k] = (tot[k] || 0) + 1; });
      men.forEach(m => { const k = m.loc + '/' + m.who; n[k] = n[k] || 0; m.k = n[k]++; if (!m.el) m.el = man(m); const [x, y] = spot(m.loc, m.who, m.k, tot[k]); if (!drag || drag.m !== m) place(m, x, y); m.el.classList.toggle('is-off', m.loc === 'off'); });
      men.forEach(m => menG.lastElementChild !== m.el && m.k && m.el.previousElementSibling === null && menG.appendChild(m.el));
      const L = legal(), from = new Set(L.map(m => m.from)), to = sel === null ? [] : L.filter(m => m.from === sel).map(m => m.to);
      men.forEach(m => { const top = !m.who && from.has(m.loc) && m.k === tot[m.loc + '/0'] - 1; m.top = top; m.el.classList.toggle('can', top); m.el.classList.toggle('is-sel', top && m.loc === sel); });
      ring.innerHTML = ''; new Set(to).forEach(t => { const [x, y] = t === 'off' ? at(922, H - 164) : spot(t, 0, Math.max(0, s.b[t]) , Math.max(0, s.b[t]) + 1); mk('circle', { cx: x, cy: y, r: R - 1, class: 'tv-ring' }, ring); });
      for (const k in hits) { const loc = isNaN(k) ? k : +k, src = from.has(loc), dst = to.includes(loc), on = src || dst, v = s.b[loc] || 0; const h = hits[k];
        h.classList.toggle('on', on); h.setAttribute('tabindex', on ? 0 : -1); if (on) h.setAttribute('role', 'button'); else h.removeAttribute('role');
        h.setAttribute('aria-label', (loc === 'bar' ? 'Bar' : loc === 'off' ? 'Take off the board' : 'Point ' + (loc + 1)) + (loc >= 0 ? v > 0 ? `, ${v} of yours` : v < 0 ? `, ${-v} of the house` : ', empty' : '') + (dst ? '. Move here' : src ? '. Pick up' : '')); }
      diceDraw();
      $('[data-pips]', el).textContent = `You ${Tavla.pips(s)}, house ${Tavla.pips(Tavla.flip(s))}`;
      go.hidden = false; undo.hidden = !(past.length && phase === 'move' || phase === 'done' && past.length);
      go.disabled = phase === 'move' || phase === 'house' || phase === 'wait'; go.textContent = phase === 'over' ? 'Play again' : phase === 'done' ? 'Done' : phase === 'move' ? 'Your move' : phase === 'house' ? 'House’s turn' : 'Roll the dice';
    };
    const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    const diceDraw = () => {
      diceG.innerHTML = ''; const house = phase === 'house', left = rem.slice();
      dice.forEach((d, i) => { const j = left.indexOf(d), used = j < 0; if (!used) left.splice(j, 1); const n = dice.length, [x, y] = at((house ? 228 : 684) + (i - (n - 1) / 2) * 58, H / 2);
        const g = mk('g', { transform: `translate(${x} ${y}) rotate(${dice.roll ? rnd(60) - 30 : [-7, 6, -3, 8][i]})`, class: used ? 'is-used' : '' }, diceG); mk('rect', { x: -23, y: -23, width: 46, height: 46, rx: 11, fill: house ? '#1c0810' : '#fff3e0', stroke: house ? '#f2b01e' : 'none', 'stroke-width': 2 }, g);
        PIP[d].forEach(([a, b]) => mk('circle', { cx: a * 12, cy: b * 12, r: 4.6, fill: house ? '#f2b01e' : '#d9281c' }, g)); });
    };
    const roll = async id => { const t = calm ? 1 : 7; for (let i = 0; i < t; i++) { dice = [1 + rnd(6), 1 + rnd(6)]; dice.roll = i < t - 1; rem = dice.slice(); diceDraw(); await new Promise(r => setTimeout(r, 55)); if (id !== game) return; } if (dice[0] === dice[1]) dice = Array(4).fill(dice[0]); rem = dice.slice(); diceDraw(); };
    const call = () => { const a = Math.max(dice[0], dice[1]), b = Math.min(dice[0], dice[1]), n = NAMES[a + '-' + b]; return n ? `${a} and ${b}, ${n}.` : `${a} and ${b}.`; };
    const mine = async () => { const id = game; phase = 'wait'; go.disabled = true; past = []; await roll(id); if (id !== game) return; phase = 'move'; sel = null; const L = legal();
      if (!L.length) { say.textContent = `You rolled ${call()} Nothing can move, so the turn passes.`; phase = 'wait'; draw(); await wait(1500); if (id === game) house(); return; }
      say.textContent = `You rolled ${call()} ` + (s.bar[0] ? 'Bring your checker in from the middle first.' : 'Tap a ringed checker, then where it goes.'); draw(); };
    const step = m => { past.push({ s, rem: rem.slice() }); const hit = m.to !== 'off' && s.b[m.to] === -1; const mv = col(m.from, 0).pop(); if (hit) { const h = col(m.to, 1)[0]; h.loc = 'bar'; h.t = performance.now(); } mv.loc = m.to; mv.t = performance.now() + 1; s = Tavla.apply(s, m); rem = Tavla.without(rem, m.d); sel = null;
      if (s.off[0] === 15) return over(true); if (!legal().length) { phase = 'done'; say.textContent = rem.length ? 'No more moves with these dice. Tap Done.' : hit ? 'Kırık! You hit the house. Tap Done.' : 'Tap Done, or undo it.'; } else if (hit) say.textContent = 'Kırık! You hit the house. Keep going.'; draw(); if (phase === 'done' && document.activeElement && svg.contains(document.activeElement)) go.focus({ preventScroll: true }); };
    const house = async () => { const id = game; phase = 'house'; sel = null; past = []; say.textContent = 'The house is rolling.'; draw(); await roll(id); if (id !== game) return; await wait(420); if (id !== game) return;
      let h = Tavla.flip(s); const path = Tavla.best(h, rem); say.textContent = `The house rolled ${call()}` + (path.length ? '' : ' It cannot move.'); let hits_ = 0;
      for (const m of path) { if (id !== game) return; const from = m.from === 'bar' ? 'bar' : 23 - m.from, to = m.to === 'off' ? 'off' : 23 - m.to; if (to !== 'off' && s.b[to] === 1) { const x = col(to, 0)[0]; x.loc = 'bar'; x.t = performance.now(); hits_++; } const mv = col(from, 1).pop(); mv.loc = to; mv.t = performance.now() + 1; h = Tavla.apply(h, m); s = Tavla.flip(h); rem = Tavla.without(rem, m.d); draw(); await wait(430); }
      if (id !== game) return; if (s.off[1] === 15) return over(false); await wait(path.length ? 250 : 900); if (id !== game) return; phase = 'roll'; dice = []; rem = []; say.textContent = (hits_ ? 'The house hit you. ' : '') + 'Your turn. Roll the dice.'; draw(); };
    const over = won => { phase = 'over'; dice = []; rem = []; past = []; sel = null; const mars = s.off[won ? 1 : 0] === 0, n = mars ? 2 : 1; owe(won ? 'house' : 'you', n); say.textContent = won ? (mars ? 'Mars! You win double. The house buys two teas.' : 'You win. The house buys the tea.') : (mars ? 'Mars. The house wins double, so you buy two teas.' : 'The house wins. You buy the tea.'); draw(); };
    const tap = loc => { if (phase !== 'move') return; const L = legal(); if (sel !== null) { const m = L.filter(m => m.from === sel && m.to === loc).sort((a, b) => a.d - b.d)[0]; if (m) return step(m); } sel = sel === loc || !L.some(m => m.from === loc) ? null : loc; draw(); };
    const pt = e => { const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal; return [(e.clientX - r.left) * v.width / r.width, (e.clientY - r.top) * v.height / r.height]; };
    const lift = (e, m) => { if (e.button) return; if (!m.top) return; e.preventDefault(); const [x, y] = pt(e); drag = { m, x, y, ox: m.x, oy: m.y, on: false, id: e.pointerId, el: m.el }; m.el.setPointerCapture(e.pointerId); };
    svg.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const [x, y] = pt(e), d = drag; if (!d.on && Math.hypot(x - d.x, y - d.y) < 9) return; if (!d.on) { d.on = true; sel = d.m.loc; draw(); menG.appendChild(d.el); d.el.classList.add('is-drag'); } place(d.m, d.ox + x - d.x, d.oy + y - d.y); });
    const drop = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; lastUp = performance.now(); d.el.classList.remove('is-drag'); if (!d.on) { if (e.type === 'pointerup') tapMan(d.m); return; }
      const [x, y] = pt(e), to = new Set(legal().filter(m => m.from === d.m.loc).map(m => m.to)); let best = null; for (const t of to) { const v = svg.getBoundingClientRect(), b = hits[t].getBoundingClientRect(), cx = e.clientX, cy = e.clientY, g = Math.max(b.left - cx, cx - b.right, 0) + Math.max(b.top - cy, cy - b.bottom, 0); if (g < v.width * .05 && (!best || g < best.g)) best = { t, g }; }
      if (e.type === 'pointerup' && best) tap(best.t); else { sel = null; draw(); } };
    const tapMan = m => tap(m.loc);
    svg.addEventListener('pointerup', drop); svg.addEventListener('pointercancel', drop);
    svg.addEventListener('click', e => { const g = e.target.closest('.tv-man'); if (!g || performance.now() - lastUp < 40) return; const m = men.find(x => x.el === g); if (m && !m.top) tap(m.loc); });
    go.addEventListener('click', () => { if (phase === 'over') return fresh(); if (phase === 'done') return house(); if (phase === 'roll') mine(); });
    undo.addEventListener('click', () => { const p = past.pop(); if (!p) return; s = p.s; rem = p.rem; phase = 'move'; sel = null; say.textContent = 'Taken back.'; sync(); if (undo.hidden) go.focus({ preventScroll: true }); });
    const fresh = () => { game++; s = Tavla.start(); men = []; for (const w of [0, 1]) for (let i = 0; i < 24; i++) for (let k = 0; k < Math.max(0, w ? -s.b[i] : s.b[i]); k++) men.push({ who: w, loc: i, t: k }); menG.innerHTML = ''; dice = []; rem = []; past = []; sel = null; phase = 'roll'; say.textContent = 'You start. Roll the dice.'; draw(); };
    $('[data-new]', el).addEventListener('click', fresh);
    board(); fresh();
    small.addEventListener('change', () => { tall = small.matches; board(); draw(); });
    el.debug = { get: () => ({ s, phase, rem, L: legal() }), set: (st, ph) => { game++; s = st; phase = ph || 'roll'; dice = []; rem = []; sync(); } };
  })();

  /* ================= okey ================= */
  (function () {
    const el = $('[data-okey]'), say = $('[data-say]', el), rack = $('.ok-rack', el), pileB = $('[data-pile]', el), sort = $('[data-sort]', el), act = $('[data-go]', el);
    const zones = [0, 1, 2, 3].map(i => $(`[data-zone="${i}"]`, el)), seats = [null, ...[1, 2, 3].map(i => $(`[data-seat="${i}"]`, el))], WHO = ['You', 'Hala', 'Dayı', 'Abla'], INK = ['red', 'black', 'blue', 'yellow'];
    let cols, slots, hands, pile, ind, w, thrown, turn, phase, sel = null, game = 0, els = new Map(), drag = null, first;
    const name = t => t.c < 0 ? 'false joker' : INK[t.c] + ' ' + t.n;
    const face = t => { const star = t.c < 0; return `<span class="ok-n">${star ? '★' : t.n}</span><i class="ok-m" aria-hidden="true"></i>`; };
    const cls = t => 'ok-tile ' + (t.c < 0 ? 'c-j' : 'c-' + t.c) + (w && Okey.isWild(t, w) ? ' is-okey' : '');
    const mine = () => slots.filter(Boolean);
    const still = t => { const d = document.createElement('span'); d.className = cls(t); d.innerHTML = face(t); return d; };
    const pos = i => `translate(${i % cols * 100}%, ${(i / cols | 0) * 108}%)`;
    const fly = (node, from, ms = 380) => { if (calm || !from) return; const b = node.getBoundingClientRect(); if (!b.width) return; const base = getComputedStyle(node).transform, dx = from.left + from.width / 2 - b.left - b.width / 2, dy = from.top + from.height / 2 - b.top - b.height / 2; node.animate([{ transform: `translate(${dx}px,${dy}px) ${base === 'none' ? '' : base}` }, { transform: base }], { duration: ms, easing: EASE }); };
    const tileEl = t => { let b = els.get(t.id); if (b) return b; b = document.createElement('button'); b.type = 'button'; b.className = cls(t); b.innerHTML = face(t); b.addEventListener('pointerdown', e => lift(e, t, b)); b.addEventListener('keydown', e => { const i = slots.indexOf(t); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(t); } const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key]; if (d && slots[i + d] !== undefined) { e.preventDefault(); [slots[i], slots[i + d]] = [slots[i + d], slots[i]]; draw(); b.focus(); } }); els.set(t.id, b); rack.appendChild(b); b.style.transform = pos(slots.indexOf(t)); return b; };
    const draw = () => {
      const have = new Set(mine().map(t => t.id)); for (const [id, b] of els) if (!have.has(id)) { b.remove(); els.delete(id); }
      const good = new Set(Okey.melds(mine(), w).melds.flat().map(t => t.id)), can = phase === 'throw';
      slots.forEach((t, i) => { if (!t) return; const b = tileEl(t); if (!drag || drag.t !== t) b.style.transform = pos(i); b.classList.toggle('is-in', good.has(t.id)); b.classList.toggle('is-sel', sel === t); b.setAttribute('aria-pressed', sel === t); b.setAttribute('aria-label', name(t) + (Okey.isWild(t, w) ? ', the okey' : '') + (good.has(t.id) ? ', in a set or run' : '')); });
      thrown.forEach((a, i) => { const z = $('.ok-pit', zones[i]), t = a[a.length - 1]; if (z.dataset.id !== (t ? '' + t.id : '')) { z.innerHTML = ''; z.dataset.id = t ? t.id : ''; if (t) z.appendChild(still(t)); } });
      $('[data-left]', el).textContent = pile.length; const take = phase === 'take', last = thrown[3][thrown[3].length - 1];
      pileB.disabled = !take; zones[3].disabled = !(take && last); zones[3].setAttribute('aria-label', last ? `Take the ${name(last)} ${WHO[3]} threw` : 'Nothing thrown yet'); pileB.classList.toggle('is-on', take); zones[3].classList.toggle('is-on', take && !!last);
      zones[0].disabled = !(can && sel); zones[0].classList.toggle('is-on', can); zones[0].setAttribute('aria-label', sel && can ? `Throw the ${name(sel)}` : 'Your throws');
      const win = can && Okey.winner(mine(), w); act.textContent = phase === 'over' ? 'Play again' : win ? 'Finish' : 'Throw this tile'; act.disabled = !(phase === 'over' || win || can && sel); act.classList.toggle('is-win', !!win);
      seats.forEach((x, i) => x && x.classList.toggle('is-turn', turn === i && phase !== 'over')); sort.disabled = phase === 'over';
    };
    const pick = t => { sel = sel === t ? null : t; draw(); if (phase === 'throw' && sel) say.textContent = Okey.isWild(t, w) ? 'That is the okey, the best tile in the game. Keep it.' : `Throw the ${name(t)}?`; };
    const tidy = () => { const r = Okey.melds(mine(), w), out = Array(cols * 2).fill(null), used = new Set(r.melds.flat().map(t => t.id)); const rest = mine().filter(t => !used.has(t.id)).sort((a, b) => a.c - b.c || a.n - b.n), all = r.melds.slice().sort((a, b) => b.length - a.length), tot = mine().length;
      let i = 0, gaps = cols * 2 - tot; const put = g => { const row = i / cols | 0, end = (row + 1) * cols, room = end - i; if (g.length > room && room < g.length && gaps >= room && row === 0) { gaps -= room; i = end; } g.forEach(t => out[i++] = t); if (gaps > 0 && i % cols && i < cols * 2) { i++; gaps--; } };
      all.forEach(put); const by = []; rest.forEach(t => { const g = by[by.length - 1]; g && g[0].c === t.c ? g.push(t) : by.push([t]); }); by.forEach(put); slots = out; draw(); };
    const gain = (t, from) => { let i = slots.lastIndexOf(null); for (let k = 0; k < slots.length; k++) if (!slots[k] && k >= cols) { i = k; break; } if (i < 0) i = slots.indexOf(null); slots[i] = t; phase = 'throw'; sel = null; const win = Okey.winner(mine(), w); say.textContent = win ? 'That is it. Press Finish.' : `You took the ${name(t)}. Pick one to throw.`; draw(); fly(els.get(t.id), from); };
    const take = src => { if (phase !== 'take') return; if (src === 'pile') gain(pile.pop(), pileB.getBoundingClientRect()); else gain(thrown[3].pop(), zones[3].getBoundingClientRect()); };
    const toss = t => { if (phase !== 'throw' || !t) return; const from = els.get(t.id).getBoundingClientRect(); slots[slots.indexOf(t)] = null; thrown[0].push(t); sel = null; phase = 'wait'; turn = 1; say.textContent = `${WHO[1]} is thinking.`; draw(); fly($('.ok-pit', zones[0]).firstChild, from); bots(); };
    const bots = async () => { const id = game;
      for (let p = 1; p < 4; p++) { turn = p; draw(); await wait(620); if (id !== game) return; const last = thrown[p - 1][thrown[p - 1].length - 1], now = Okey.worth(hands[p], w); let x = last && Okey.drop(hands[p].concat(last), w), t = last, took = true;
        if (!(x && (x.win || x.v > now + 8))) { if (!pile.length) return flat(); t = pile.pop(); took = false; x = Okey.drop(hands[p].concat(t), w); } else thrown[p - 1].pop();
        say.textContent = took ? `${WHO[p]} took the ${name(t)}.` : `${WHO[p]} took one from the pile.`; draw(); await wait(480); if (id !== game) return;
        hands[p] = hands[p].concat(t).filter(q => q !== x.t); thrown[p].push(x.t); if (x.win) { draw(); return over(p); } draw(); fly($('.ok-pit', zones[p]).firstChild, seats[p].getBoundingClientRect()); }
      if (!pile.length && !Okey.winner(mine().concat(thrown[3][thrown[3].length - 1]), w)) return flat();
      turn = 0; phase = 'take'; const l = thrown[3][thrown[3].length - 1]; say.textContent = `Your turn. Take the ${name(l)}, or one from the pile.`; draw(); };
    const flat = () => { phase = 'over'; turn = 0; say.textContent = 'The pile is empty and nobody finished. Everyone pays for their own.'; draw(); };
    const over = p => { phase = 'over'; turn = p; sel = null; owe(p ? 'you' : 'house', 1); const h = p ? hands[p] : mine(), two = Okey.pairs(h, w) === 7;
      if (p) { const m = Okey.melds(h, w), box_ = $('[data-win]', el); box_.innerHTML = ''; m.melds.forEach(g => { const d = document.createElement('span'); g.forEach(t => d.appendChild(still(t))); box_.appendChild(d); }); box_.hidden = false; box_.setAttribute('aria-label', `${WHO[p]}’s hand`); }
      say.textContent = p ? `${WHO[p]} finished${two ? ' with seven pairs' : ''}. You buy the tea.` : `You finished${two ? ' with seven pairs' : ''}. ${WHO[1 + rnd(3)]} buys the tea.`; if (!p) tidy(); draw(); };
    const finish = () => { const t = Okey.winner(mine(), w); if (!t) return; const from = els.get(t.id).getBoundingClientRect(); slots[slots.indexOf(t)] = null; thrown[0].push(t); over(0); fly($('.ok-pit', zones[0]).firstChild, from); };
    const lift = (e, t, b) => { if (e.button || drag) return; const i = slots.indexOf(t); drag = { t, b, i, x: e.clientX, y: e.clientY, on: false, id: e.pointerId }; b.setPointerCapture(e.pointerId); };
    const inside = (e, r, pad = 0) => e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad;
    rack.addEventListener('pointermove', e => { const d = drag; if (!d || e.pointerId !== d.id) return; const x = e.clientX - d.x, y = e.clientY - d.y; if (!d.on && Math.hypot(x, y) < 6) return; if (!d.on) { d.on = true; d.b.classList.add('is-drag'); } d.b.style.transform = `translate(${x}px,${y}px) ${pos(d.i)} scale(1.08)`; zones[0].classList.toggle('is-over', phase === 'throw' && inside(e, zones[0].getBoundingClientRect(), 14)); });
    const drop = e => { const d = drag; if (!d || e.pointerId !== d.id) return; drag = null; d.b.classList.remove('is-drag'); zones[0].classList.remove('is-over'); if (!d.on) { if (e.type === 'pointerup') pick(d.t); return; }
      if (e.type === 'pointerup') { if (phase === 'throw' && inside(e, zones[0].getBoundingClientRect(), 14)) return toss(d.t); const r = rack.getBoundingClientRect(), c = Math.floor((e.clientX - r.left) / r.width * cols), row = Math.floor((e.clientY - r.top) / r.height * 2);
        if (inside(e, r, 20)) { const j = Math.min(1, Math.max(0, row)) * cols + Math.min(cols - 1, Math.max(0, c)); if (j !== d.i) shift(d.i, j); } } draw(); };
    /* Drop on a tile: the row makes room, as far as the nearest gap */
    const shift = (i, j) => { const t = slots[i]; slots[i] = null; if (slots[j]) { const a = (j / cols | 0) * cols, z = a + cols - 1; let r = j; while (r <= z && slots[r]) r++; let l = j; while (l >= a && slots[l]) l--; if (r <= z && (l < a || r - j <= j - l)) for (let k = r; k > j; k--) slots[k] = slots[k - 1]; else if (l >= a) for (let k = l; k < j; k++) slots[k] = slots[k + 1]; else { slots[i] = slots[j]; } } slots[j] = t; };
    rack.addEventListener('pointerup', drop); rack.addEventListener('pointercancel', drop); rack.addEventListener('dragstart', e => e.preventDefault());
    pileB.addEventListener('click', () => take('pile')); zones[3].addEventListener('click', () => take('left')); zones[0].addEventListener('click', () => toss(sel)); sort.addEventListener('click', tidy);
    act.addEventListener('click', () => { if (phase === 'over') return fresh(); if (Okey.winner(mine(), w)) return finish(); toss(sel); });
    const lay = () => { const n = small.matches ? 8 : 13; el.style.setProperty('--cols', n); return n; };
    const fresh = () => { game++; const d = shuffle(Okey.deck()); ind = d.splice(d.findIndex(t => t.c >= 0), 1)[0]; w = Okey.wildOf(ind); hands = [null, d.splice(0, 14), d.splice(0, 14), d.splice(0, 14)]; const h = d.splice(0, 15); pile = d; thrown = [[], [], [], []]; els.forEach(b => b.remove()); els = new Map(); cols = lay(); slots = h.concat(Array(cols * 2 - 15).fill(null)); turn = 0; sel = null; phase = 'throw'; $('[data-win]', el).hidden = true;
      const g = $('[data-ind]', el); g.innerHTML = ''; g.appendChild(still(ind)); $('[data-okeyis]', el).textContent = `Today’s okey is ${name(w)}. It can stand in for any tile. A star counts as ${name(w)}.`; $$('.ok-pit', el).forEach(p => { p.innerHTML = ''; p.dataset.id = ''; });
      say.textContent = 'You start with fifteen tiles. Pick one to throw.'; tidy(); };
    $('[data-new]', el).addEventListener('click', fresh);
    fresh();
    small.addEventListener('change', () => { cols = lay(); slots = mine(); slots = slots.concat(Array(cols * 2 - slots.length).fill(null)); tidy(); });
    el.debug = { get: () => ({ phase, turn, pile: pile.length, hand: mine(), w }), set: h => { slots = h.concat(Array(cols * 2 - h.length).fill(null)); phase = 'throw'; tidy(); } };
  })();
})();
