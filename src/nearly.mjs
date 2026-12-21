// Nearly: the hand pebble for MRI scans, modelled live. Bundled into ../nearly/post.js by `node src/bundle.mjs`.
// No metal and no battery: it works on air alone, through the line the scanner already runs to the call ball.
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const BEADS = 8;
const mat = (color, roughness = .5, more = {}) => new T.MeshStandardMaterial({ color, roughness, metalness: 0, ...more });
const M = {
  shell: mat('#c9b9a3', .82), base: mat('#7d7266', .86), dish: mat('#b3a28c', .7),
  bead: mat('#f08a5d', .55, { emissive: '#f08a5d', emissiveIntensity: 0 }), seat: mat('#3a3431', .8),
  lung: mat('#f3e6da', .35, { transparent: true, opacity: .55 }), call: mat('#9fd6c0', .6), line: mat('#e6e1d8', .4, { transparent: true, opacity: .8 }),
};
const A = .62, B = .3, C = .45; // half-length, height, half-width of the pebble
const shellY = (x, z) => B * Math.sqrt(Math.max(0, 1 - (x / A) ** 2 - (z / C) ** 2));
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
const half = (top, m) => { const g = new T.SphereGeometry(1, 72, 36, 0, Math.PI * 2, top ? 0 : Math.PI / 2, Math.PI / 2); g.scale(A, top ? B : B * .62, C); return new T.Mesh(g, m); };

export function buildPebble() {
  const root = new T.Group(), parts = {};
  const part = (k, dy, more = {}) => { const g = new T.Group(); g.userData = { dy, ...more }; root.add(g); parts[k] = g; return g; };

  // 1 top shell with the thumb dish
  const top = part('top', .62);
  top.add(half(true, M.shell));
  const dish = add(top, new T.CylinderGeometry(.17, .15, .02, 64), M.dish, -.08, B - .006, 0);
  dish.scale.z = .9;

  // 2 the ring of air beads round the dish: each rises as the scan goes on
  const beads = part('beads', 1.0), bs = [];
  for (let i = 0; i < BEADS; i++) {
    const a = i / BEADS * Math.PI * 2 - Math.PI / 2, x = -.08 + Math.cos(a) * .25, z = Math.sin(a) * .21, y = shellY(x, z);
    add(beads, new T.CylinderGeometry(.04, .04, .012, 28), M.seat, x, y + .002, z);
    const b = add(beads, new T.SphereGeometry(.036, 28, 18), M.bead.clone(), x, y - .01, z);
    b.userData.y = y; bs.push(b);
  }
  // the thin manifold under them
  const man = add(beads, new T.TorusGeometry(.25, .006, 8, 80), M.line, -.08, .17, 0); man.rotation.x = Math.PI / 2; man.scale.y = .84;

  // 3 the lung: a soft bladder that breathes in the quiet between scans
  const lung = part('lung', .12);
  const lg = new T.SphereGeometry(1, 48, 24); lg.scale(A * .66, B * .45, C * .62);
  add(lung, lg, M.lung, 0, .06, 0);

  // 4 the call chamber, kept from the old squeeze ball: squeeze hard and the staff come
  const call = part('call', -.16);
  const cg = new T.SphereGeometry(1, 40, 20); cg.scale(.2, .07, .16);
  add(call, cg, M.call, .2, -.08, 0);

  // 5 the base shell, with a thin parting line where the halves meet
  const base = part('base', -.36);
  base.add(half(false, M.base));
  const seam = add(base, new T.TorusGeometry(1, .006, 8, 120), M.seat, 0, 0, 0); seam.rotation.x = Math.PI / 2; seam.scale.set(A, C, 1);

  // 6 the air line, out of the tail like the call ball's
  const line = part('line', -.1, { dx: .35 });
  const curve = new T.CatmullRomCurve3([[.58, 0, 0], [.8, -.02, 0], [1.05, -.08, .06], [1.5, -.12, .12]].map(p => new T.Vector3(...p)));
  line.add(new T.Mesh(new T.TubeGeometry(curve, 48, .022, 12), M.line));

  root.userData = { parts, bs, lung };
  return root;
}

function shadowTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const x = cv.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(.5, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new T.CanvasTexture(cv);
}

/* One live view. s.fill 0..1 (beads up), s.breathe 0..1 (lung on), s.explode 0..1. */
export function view(canvas, { yaw = -.5, dist = 3.7, height = 1.7, auto = true } = {}) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = .82; r.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(), pm = new T.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .7;
  const key = new T.DirectionalLight('#fff1e2', 1.4); key.position.set(2, 4, 2.5); scene.add(key);
  const cam = new T.PerspectiveCamera(26, 1, .1, 40);
  const peb = buildPebble(), U = peb.userData; scene.add(peb);
  const sh = new T.Mesh(new T.PlaneGeometry(2.2, 1.6), new T.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -B * .62 - .005; scene.add(sh);

  const s = { fill: 0, breathe: 0, explode: 0, yaw, calm: !auto, drag: false, vel: 0, t: 0 };
  let w = 0, h = 0, live = true, last = performance.now();
  const place = () => {
    const fit = Math.max(1, .9 / cam.aspect), k = 1 + s.explode * .55;
    cam.position.set(0, height * fit * k, dist * fit * k); cam.lookAt(0, s.explode * .12, 0);
  };
  const size = () => {
    const b = canvas.getBoundingClientRect(); if (!b.width || !b.height || (b.width === w && b.height === h)) return;
    w = b.width; h = b.height; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; s.t += dt;
    size(); place();
    if (!s.drag) { s.yaw += s.vel * dt; s.vel *= Math.pow(.04, dt); if (!s.calm && Math.abs(s.vel) < .05) s.yaw += dt * .12; }
    peb.rotation.y = s.yaw;
    const e = s.explode * s.explode * (3 - 2 * s.explode);
    for (const k in U.parts) { const p = U.parts[k], d = p.userData; p.position.set((d.dx || 0) * e, (d.dy || 0) * e, 0); }
    // beads rise one after another as the scan goes on
    U.bs.forEach((b, i) => { const q = Math.min(1, Math.max(0, s.fill * U.bs.length - i)); b.position.y = b.userData.y - .01 + q * .03; b.material.emissiveIntensity = q * .35; });
    // in the quiet the pebble breathes, six slow breaths a minute
    const br = s.breathe * (s.calm ? .5 : (1 - Math.cos(s.t * Math.PI * 2 / 10)) / 2);
    peb.scale.set(1 + br * .035, 1 + br * .06, 1 + br * .035);
    U.lung.scale.setScalar(1 + br * .12);
    r.render(scene, cam);
  };
  let raf; const loop = now => { if (live) frame(now); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
  new IntersectionObserver(([en]) => { live = en.isIntersecting; }, { rootMargin: '120px' }).observe(canvas);
  return { s, frame: () => frame(performance.now()), root: peb, cam, r, parts: U.parts };
}

/* Turn it with a finger or the mouse; it keeps spinning a little when let go. */
export function turnable(el, v) {
  let x0 = 0, t0 = 0, y0 = 0, id = null;
  el.addEventListener('pointerdown', e => { id = e.pointerId; el.setPointerCapture(id); x0 = e.clientX; y0 = v.s.yaw; t0 = performance.now(); v.s.drag = true; v.s.vel = 0; });
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const ny = y0 + (e.clientX - x0) * .011, now = performance.now();
    v.s.vel = (ny - v.s.yaw) / Math.max(.008, (now - t0) / 1000); v.s.yaw = ny; t0 = now;
  });
  const up = e => { if (e.pointerId !== id) return; id = null; v.s.drag = false; v.s.vel = Math.max(-6, Math.min(6, v.s.vel)); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); v.s.vel = e.key === 'ArrowLeft' ? -3 : 3; } });
}
