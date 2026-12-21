// Eight painted carpets for Home Court, drawn from Anatolian rugs and kilims.
// Each returns the inside of an <svg viewBox="0 0 w h">. Shapes are stepped, like a weave.
const r = n => +n.toFixed(1);
const rect = (x, y, w, h, f) => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="${f}"/>`;
const poly = (pts, f) => `<path d="M${pts.map(p => p.map(r).join(' ')).join('L')}Z" fill="${f}"/>`;
// a stepped (woven) diamond centred on cx,cy
const sdiamond = (cx, cy, rx, ry, f, steps = 5) => {
  const pts = [], sx = rx / steps, sy = ry / steps;
  for (let i = 0; i < steps; i++) pts.push([cx + i * sx, cy - ry + i * sy], [cx + (i + 1) * sx, cy - ry + i * sy]);
  for (let i = 0; i < steps; i++) pts.push([cx + rx - i * sx, cy + i * sy], [cx + rx - i * sx, cy + (i + 1) * sy]);
  for (let i = 0; i < steps; i++) pts.push([cx - i * sx, cy + ry - i * sy], [cx - (i + 1) * sx, cy + ry - i * sy]);
  for (let i = 0; i < steps; i++) pts.push([cx - rx + i * sx, cy - i * sy], [cx - rx + i * sx, cy - (i + 1) * sy]);
  return poly(pts, f);
};
const diamond = (cx, cy, rx, ry, f) => poly([[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]], f);
// a frame of bands from the outside in, then fringe on the short ends
const frame = (w, h, bands) => { let s = '', i = 0; for (const [t, f] of bands) { s += rect(i, i, w - 2 * i, h - 2 * i, f); i += t; } return [s, i]; };
const fringe = (w, h, c) => { let s = ''; for (let x = 6; x < w - 3; x += 7) s += `<path d="M${x} 0v-9M${x} ${h}v9" stroke="${c}" stroke-width="2.4"/>`; return s; };
// a band of small repeated motifs along all four sides
const border = (w, h, o, t, fn) => {
  let s = '', n = Math.max(3, Math.round((w - 2 * o) / t));
  const sx = (w - 2 * o) / n; for (let i = 0; i < n; i++) s += fn(o + sx * (i + .5), o + t / 2, sx) + fn(o + sx * (i + .5), h - o - t / 2, sx);
  const m = Math.max(3, Math.round((h - 2 * o - 2 * t) / t)), sy = (h - 2 * o - 2 * t) / m;
  for (let i = 0; i < m; i++) s += fn(o + t / 2, o + t + sy * (i + .5), sy) + fn(w - o - t / 2, o + t + sy * (i + .5), sy);
  return s;
};

export const CARPETS = {
  // Uşak medallion: red field, a navy star-medallion, quarter medallions in the corners
  ushak: (w, h) => {
    const [f, i] = frame(w, h, [[6, '#e9d7b4'], [26, '#17204a'], [5, '#e9b52b'], [0, '#a3191f']]);
    const cx = w / 2, cy = h / 2, med = (x, y, a, b) => sdiamond(x, y, a, b, '#17204a', 6) + sdiamond(x, y, a * .68, b * .68, '#e9b52b', 5) + sdiamond(x, y, a * .4, b * .4, '#a3191f', 4) + diamond(x, y, a * .14, b * .14, '#e9d7b4');
    let s = f + med(cx, cy, w * .3, h * .28);
    for (const [x, y] of [[i, i], [w - i, i], [i, h - i], [w - i, h - i]]) s += `<g clip-path="inset(0)">${sdiamond(x, y, w * .17, h * .15, '#17204a', 4)}${sdiamond(x, y, w * .1, h * .09, '#e9b52b', 3)}</g>`;
    s += border(w, h, 6, 26, (x, y) => diamond(x, y, 6, 7, '#e9b52b') + diamond(x, y, 2.4, 2.8, '#a3191f'));
    return `<clipPath id="cu"><rect x="${i}" y="${i}" width="${w - 2 * i}" height="${h - 2 * i}"/></clipPath>` + s.replace(/<g clip-path="inset\(0\)">/g, '<g clip-path="url(#cu)">') + fringe(w, h, '#e9d7b4');
  },
  // Lotto: a yellow arabesque lattice on red, with a navy pseudo-kufic border
  lotto: (w, h) => {
    const [f, i] = frame(w, h, [[5, '#e9d7b4'], [24, '#1b2a57'], [4, '#e9d7b4'], [0, '#b3261e']]);
    let s = f, g = 46;
    for (let y = i + g / 2; y < h - i; y += g) for (let x = i + g / 2; x < w - i; x += g) {
      s += sdiamond(x, y, 15, 15, '#efb62c', 3) + rect(x - 2.5, y - g / 2, 5, g, '#efb62c') + rect(x - g / 2, y - 2.5, g, 5, '#efb62c') + diamond(x, y, 5, 5, '#1b2a57');
    }
    s = `<clipPath id="cl"><rect x="${i}" y="${i}" width="${w - 2 * i}" height="${h - 2 * i}"/></clipPath>` + f + `<g clip-path="url(#cl)">${s.slice(f.length)}</g>`;
    s += border(w, h, 5, 24, (x, y, t) => rect(x - t * .3, y - 7, t * .18, 14, '#e9d7b4') + rect(x + t * .12, y - 7, t * .18, 14, '#e9d7b4') + rect(x - t * .3, y - 7, t * .6, 4, '#e9d7b4'));
    return s + fringe(w, h, '#e9d7b4');
  },
  // Holbein small-pattern: octagons in a grid, each with an interlaced star
  holbein: (w, h) => {
    const [f, i] = frame(w, h, [[6, '#f1e3c4'], [22, '#0e5b52'], [4, '#f1b02a'], [0, '#c0352b']]);
    let s = f; const cols = 3, rows = 3, cw = (w - 2 * i) / cols, ch = (h - 2 * i) / rows;
    for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
      const x = i + cw * (a + .5), y = i + ch * (b + .5), R = Math.min(cw, ch) * .42, oc = [];
      for (let k = 0; k < 8; k++) { const t = (k + .5) * Math.PI / 4; oc.push([x + R * Math.cos(t), y + R * Math.sin(t)]); }
      s += poly(oc, (a + b) % 2 ? '#0e5b52' : '#17204a') + sdiamond(x, y, R * .7, R * .7, '#f1b02a', 3) + rect(x - R * .12, y - R * .62, R * .24, R * 1.24, '#c0352b') + rect(x - R * .62, y - R * .12, R * 1.24, R * .24, '#c0352b') + diamond(x, y, R * .16, R * .16, '#f1e3c4');
    }
    s += border(w, h, 6, 22, (x, y) => rect(x - 5, y - 5, 10, 10, '#f1e3c4') + rect(x - 2, y - 2, 4, 4, '#c0352b'));
    return s + fringe(w, h, '#f1e3c4');
  },
  // Kilim with a row of elibelinde, hands on hips, between coloured bands
  elibelinde: (w, h) => {
    let s = rect(0, 0, w, h, '#efe3c8'); const bands = ['#a3191f', '#17204a', '#efb62c', '#0e6a66', '#a3191f'];
    const bh = h / bands.length;
    bands.forEach((c, k) => {
      const y0 = k * bh; s += rect(0, y0 + 8, w, bh - 16, c);
      const n = 3, fill = k % 2 ? '#efb62c' : '#efe3c8', fill2 = c === '#efb62c' ? '#17204a' : fill;
      for (let j = 0; j < n; j++) {
        const x = w * (j + .5) / n, y = y0 + bh / 2, a = bh * .36;
        // hourglass body, arms bent to the hips, a head
        s += poly([[x - a * .55, y - a], [x + a * .55, y - a], [x + a * .12, y], [x + a * .55, y + a], [x - a * .55, y + a], [x - a * .12, y]], fill2)
          + poly([[x - a * .5, y - a * .45], [x - a, y - a * .1], [x - a * .5, y + a * .25], [x - a * .62, y - a * .1]], fill2)
          + poly([[x + a * .5, y - a * .45], [x + a, y - a * .1], [x + a * .5, y + a * .25], [x + a * .62, y - a * .1]], fill2)
          + diamond(x, y - a * 1.12, a * .2, a * .2, fill2);
      }
      for (let x = 0; x < w; x += 16) s += poly([[x, y0 + 8], [x + 8, y0 + 2], [x + 16, y0 + 8]], c);
    });
    return s + fringe(w, h, '#efe3c8');
  },
  // Koçboynuzu, ram's horns, in rows, teal and saffron
  koc: (w, h) => {
    const [f, i] = frame(w, h, [[6, '#f3e6cc'], [20, '#e8892b'], [4, '#f3e6cc'], [0, '#0d5f5b']]);
    let s = f; const gx = 70, gy = 74;
    const horn = (x, y, c) => {
      const p = (d) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="square" stroke-linejoin="miter"/>`;
      return p(`M${x} ${y + 22}V${y - 16}`) + p(`M${x} ${y - 16}H${x - 22}V${y + 6}H${x - 11}V${y - 4}`) + p(`M${x} ${y - 16}H${x + 22}V${y + 6}H${x + 11}V${y - 4}`);
    };
    let row = 0;
    for (let y = i + gy * .6; y < h - i; y += gy, row++) for (let x = i + gx / 2 + (row % 2) * gx / 2; x < w - i; x += gx) s += horn(x, y, row % 2 ? '#f3e6cc' : '#e8892b');
    s = `<clipPath id="ck"><rect x="${i}" y="${i}" width="${w - 2 * i}" height="${h - 2 * i}"/></clipPath>` + f + `<g clip-path="url(#ck)">${s.slice(f.length)}</g>`;
    s += border(w, h, 6, 20, (x, y) => sdiamond(x, y, 6, 6, '#0d5f5b', 2));
    return s + fringe(w, h, '#f3e6cc');
  },
  // Göz, the eye: nested stepped diamonds with hooks, against the evil eye
  goz: (w, h) => {
    let s = rect(0, 0, w, h, '#f4ead6'), i = 18; s += rect(i, i, w - 2 * i, h - 2 * i, '#b3261e');
    const n = 2, m = 3, cw = (w - 2 * i) / n, ch = (h - 2 * i) / m;
    for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) {
      const x = i + cw * (a + .5), y = i + ch * (b + .5);
      s += sdiamond(x, y, cw * .46, ch * .46, '#f4ead6', 5) + sdiamond(x, y, cw * .34, ch * .34, '#17204a', 4) + sdiamond(x, y, cw * .2, ch * .2, '#efb62c', 3) + rect(x - 5, y - 5, 10, 10, '#17204a');
      for (const d of [-1, 1]) s += rect(x + d * cw * .46 - (d > 0 ? 0 : 8), y - 3, 8, 6, '#f4ead6');
    }
    for (let x = 0; x < w; x += 18) s += diamond(x + 9, 9, 6, 6, '#17204a') + diamond(x + 9, h - 9, 6, 6, '#17204a');
    return s + fringe(w, h, '#f4ead6');
  },
  // Yıldız, Bergama stars: eight-pointed stars on a wine field
  yildiz: (w, h) => {
    const [f, i] = frame(w, h, [[6, '#f7d9c4'], [22, '#f19bb0'], [4, '#5a1022'], [0, '#7d1526']]);
    let s = f; const cols = 3, rows = 3, cw = (w - 2 * i) / cols, ch = (h - 2 * i) / rows;
    for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
      const x = i + cw * (a + .5), y = i + ch * (b + .5), R = Math.min(cw, ch) * .44, st = [];
      for (let k = 0; k < 16; k++) { const t = k * Math.PI / 8 - Math.PI / 2, q = k % 2 ? R * .55 : R; st.push([x + q * Math.cos(t), y + q * Math.sin(t)]); }
      s += poly(st, (a + b) % 2 ? '#f19bb0' : '#efb62c') + sdiamond(x, y, R * .36, R * .36, '#7d1526', 3) + diamond(x, y, R * .12, R * .12, '#f7d9c4');
    }
    s += border(w, h, 6, 22, (x, y) => poly([[x - 6, y + 6], [x, y - 6], [x + 6, y + 6]], '#5a1022'));
    return s + fringe(w, h, '#f7d9c4');
  },
  // A modern Istanbul kilim: big colour blocks, one stepped diamond cut by the edge
  modern: (w, h) => {
    let s = rect(0, 0, w, h, '#e7ddcb');
    s += rect(0, 0, w * .58, h * .62, '#2546c4') + rect(w * .58, 0, w * .42, h * .3, '#efb62c') + rect(w * .3, h * .62, w * .7, h * .38, '#d9301f') + rect(0, h * .62, w * .3, h * .38, '#17204a');
    s += `<clipPath id="cm"><rect width="${w}" height="${h}"/></clipPath><g clip-path="url(#cm)">${sdiamond(w * .78, h * .56, w * .34, h * .3, '#e7ddcb', 6)}${sdiamond(w * .78, h * .56, w * .2, h * .18, '#2546c4', 4)}</g>`;
    for (let y = 10; y < h; y += 9) s += `<path d="M0 ${y}H${w}" stroke="#e7ddcb" stroke-opacity="${(.05 + .07 * Math.abs(Math.sin(y * .7))).toFixed(2)}" stroke-width="2"/>`;
    return s + fringe(w, h, '#e7ddcb');
  },
};
// which carpet lies where on the court, in the order of C in build.mjs

// From Murat's house: a camel kilim runner with a dark striped middle and stepped red-and-black ends
CARPETS.runner = (w, h) => {
  const r = n => +n.toFixed(1); let s = `<rect width="${w}" height="${h}" fill="#b49a72"/>`;
  for (let y = 4; y < h; y += 6) s += `<path d="M0 ${y}H${w}" stroke="#a3896299" stroke-width="1.4"/>`;
  const t = h * .24, b = h * .76, band = b - t, cell = w / 22;
  s += `<rect x="0" y="${r(t)}" width="${w}" height="${r(band)}" fill="#3a1d18"/>`;
  // stepped ends: checks of red and black that eat into the camel unevenly
  for (const [y0, dir] of [[t, -1], [b, 1]]) for (let i = 0; i < 22; i++) {
    const n = (i * 7 + (dir > 0 ? 3 : 0)) % 4; for (let k = 0; k < n; k++) s += `<rect x="${r(i * cell)}" y="${r(dir < 0 ? y0 - (k + 1) * cell * .8 : y0 + k * cell * .8)}" width="${r(cell)}" height="${r(cell * .8)}" fill="${(i + k) % 2 ? '#b8452a' : '#1c0f0c'}"/>`;
  }
  // stripes with small hooked figures, and thin diamond chains between
  const rows = 6;
  for (let j = 0; j < rows; j++) {
    const y = t + band * (j + .5) / rows;
    if (j % 2 === 0) {
      s += `<rect x="0" y="${r(y - band * .05)}" width="${w}" height="${r(band * .1)}" fill="#b8452a"/>`;
      for (let x = cell; x < w; x += cell * 1.6) s += `<path d="M${r(x - 6)} ${r(y - 5)}H${r(x + 6)}M${r(x)} ${r(y - 7)}V${r(y + 7)}M${r(x - 6)} ${r(y + 5)}H${r(x + 6)}" stroke="#1c0f0c" stroke-width="2.6"/>`;
    } else for (let x = cell * .5; x < w; x += cell) s += `<path d="M${r(x)} ${r(y - 6)}L${r(x + cell / 2)} ${r(y)}L${r(x)} ${r(y + 6)}L${r(x - cell / 2)} ${r(y)}Z" fill="none" stroke="#b8452a" stroke-width="1.8"/>`;
  }
  for (let x = 4; x < w; x += 6) s += `<path d="M${x} 0v-8M${x} ${h}v8" stroke="#e7dcc6" stroke-width="2"/>`;
  return s;
};
// From Murat's house: an old verdure tapestry, trees round a castle and a bridge, inside a flowered border
CARPETS.verdure = (w, h) => {
  const r = n => +n.toFixed(1), o = Math.min(w, h) * .09; let s = `<rect width="${w}" height="${h}" fill="#3b2f22"/>`;
  for (let i = 0; i < 2 * (w + h) / 26; i++) {
    const d = i * 26, [x, y] = d < w ? [d, o / 2] : d < w + h ? [w - o / 2, d - w] : d < 2 * w + h ? [w - (d - w - h), h - o / 2] : [o / 2, h - (d - 2 * w - h)];
    s += `<circle cx="${r(x)}" cy="${r(y)}" r="${r(o * .3)}" fill="${['#c9a865', '#a8644a', '#d8c79a'][i % 3]}"/><circle cx="${r(x)}" cy="${r(y)}" r="${r(o * .12)}" fill="#3b2f22"/>`;
  }
  const W = w - 2 * o, H = h - 2 * o, X = v => r(o + v * W), Y = v => r(o + v * H);
  s += `<clipPath id="cv"><rect x="${o}" y="${o}" width="${r(W)}" height="${r(H)}"/></clipPath><g clip-path="url(#cv)"><rect x="${o}" y="${o}" width="${r(W)}" height="${r(H)}" fill="#d9c79c"/>`;
  s += `<rect x="${X(0)}" y="${Y(.62)}" width="${r(W)}" height="${r(H * .4)}" fill="#7d8a5a"/>`;
  // castle and bridge in the middle distance
  s += `<path d="M${X(.33)} ${Y(.62)}V${Y(.46)}H${X(.38)}V${Y(.38)}H${X(.42)}V${Y(.46)}H${X(.5)}V${Y(.4)}H${X(.55)}V${Y(.46)}H${X(.62)}V${Y(.62)}Z" fill="#c4ae84" stroke="#8a7350" stroke-width="2"/>`;
  s += `<path d="M${X(.52)} ${Y(.8)}Q${X(.66)} ${Y(.66)} ${X(.8)} ${Y(.8)}V${Y(.84)}H${X(.74)}Q${X(.66)} ${Y(.74)} ${X(.58)} ${Y(.84)}H${X(.52)}Z" fill="#a8916a"/>`;
  // tree canopies: dark clusters with pale light on top
  for (const [cx, cy, rr] of [[.12, .2, .2], [.3, .1, .16], [.08, .5, .16], [.86, .18, .2], [.7, .06, .14], [.95, .5, .14], [.25, .82, .14], [.82, .9, .12]])
    s += `<circle cx="${X(cx)}" cy="${Y(cy)}" r="${r(rr * W)}" fill="#2c4430"/><circle cx="${X(cx - .04)}" cy="${Y(cy - .03)}" r="${r(rr * W * .62)}" fill="#46613f"/><circle cx="${X(cx - .06)}" cy="${Y(cy - .06)}" r="${r(rr * W * .28)}" fill="#c9b27a"/>`;
  s += `<path d="M${X(.17)} ${Y(1)}V${Y(.4)}M${X(.85)} ${Y(1)}V${Y(.45)}" stroke="#4a3624" stroke-width="${r(W * .03)}"/></g>`;
  return s;
};
export const ORDER = ['ushak', 'runner', 'verdure', 'elibelinde', 'koc', 'goz', 'yildiz', 'modern'];
