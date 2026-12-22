// The MK mark: an eagle, from the signet ring. The wings make the M; head, right wing and tail make the K.
// Three pieces on a 100 grid, so the wings can move. Run `node src/mark.mjs` to rewrite the icon files and the old pages' headers.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const W = 13.2, ST = 6.4, TH = W * Math.SQRT2, a = +(50 - ST).toFixed(2), b = 50 + ST, r = n => +n.toFixed(2);
const J = p => 'M' + p.map(q => q.map(r).join(' ')).join('L') + 'Z';
const left = J([[2, 2], [50, 50], [50, 50 + TH], [2 + W, 2 + W + TH], [2 + W, 58], [2, 58 + W]]);
const right = J([[98, 2], [50, 50], [50, 50 + TH], [98 - W, 2 + W + TH], [98 - W, 58], [98, 58 + W]]);
const y0 = 50 - ST + TH, x1 = 85, x2 = x1 - 17.8;
const body = J([[a, 25], [a + 6, 19], [b + 1, 19], [b + 9, 28], [b, 31], [b, y0], [x1, 98], [x2, 98], [b, 98 - (x2 - b) * (98 - y0) / (x1 - b)], [b, 98], [a, 98]]);
export const paths = `<path class="mk__l" d="${left}"/><path class="mk__r" d="${right}"/><path d="${body}"/>`;
export const mark = (cls = '') => `<svg class="mk${cls ? ' ' + cls : ''}" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${paths}</svg>`;
if (process.argv[1] && process.argv[1].endsWith('mark.mjs')) {
  const root = new URL('../', import.meta.url), flat = paths.replace(/ class="[^"]+"/g, '');
  writeFileSync(new URL('img/mk-mark.svg', root), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Murat Kurul" fill="#141416">${flat}</svg>\n`);
  writeFileSync(new URL('img/mk-mark-light.svg', root), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Murat Kurul" fill="#fbf5ee">${flat}</svg>\n`);
  writeFileSync(new URL('favicon.svg', root), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="13" fill="#141416"/><g transform="translate(9 9) scale(.46)" fill="#fbf5ee">${flat}</g></svg>\n`);
  let n = 0;
  for (const f of readdirSync(root, { recursive: true })) {
    if (!f.endsWith('.html') || /^(node_modules|OUTPACE|Portfolio|Rolex|\.)/.test(f)) continue;
    const s = readFileSync(new URL(encodeURI(f), root), 'utf8'), t = s.replace(/(<a class="wordmark" href="[^"]*"[^>]*>)(?:<svg class="mk"[\s\S]*?<\/svg>)?\s*Murat Kurul/g, (_, q) => q + mark() + 'Murat Kurul');
    if (t !== s) { writeFileSync(new URL(encodeURI(f), root), t); n++; }
  }
  console.log(n + ' old headers updated');
}
