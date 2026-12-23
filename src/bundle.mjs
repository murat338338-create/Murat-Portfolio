// Bundles the product page script with three.js. Run: node next/src/bundle.mjs (needs esbuild on the PATH or ESBUILD)
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url));
execFileSync(process.env.ESBUILD || 'esbuild', [here + 'flush-page.mjs', '--bundle', '--minify', '--format=iife', '--target=es2020', '--legal-comments=none', '--outfile=' + here + '../flush/post.js'], { stdio: 'inherit', env: { ...process.env, NODE_PATH: process.env.NODE_PATH || '' } });
for (const [src, dst] of [['supper-page', 'post'], ['supper-model', 'model']])
  execFileSync(process.env.ESBUILD || 'esbuild', [here + src + '.mjs', '--bundle', '--minify', '--format=iife', '--target=es2020', '--legal-comments=none', '--outfile=' + here + '../supper/' + dst + '.js'], { stdio: 'inherit', env: { ...process.env, NODE_PATH: process.env.NODE_PATH || '' } });
