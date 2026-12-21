// Breather: the water post, modelled live. Bundled into ../breather/post.js by `node src/bundle.mjs`.
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const C = { idle: new T.Color('#e9f3ee'), hot: new T.Color('#ff7a2f'), water: new T.Color('#43c4ff') };
const mat = (color, roughness = .5, metalness = 0, more = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...more });
const M = {
  body: mat('#e3e6e0', .42), dark: mat('#1d2b2c', .55), steel: mat('#cfd5d8', .22, 1), petrol: mat('#0e6b70', .38),
  globe: mat('#101213', .62), screen: mat('#071214', .4), water: mat('#43c4ff', .2, 0, { emissive: '#1b86c4', emissiveIntensity: .5 }),
};
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
const tube = (pts, r, m) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 40, r, 12), m);

/* The timer face is a small canvas, redrawn only when the time changes. */
function face() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
  const x = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  let last = '';
  const draw = (s, col) => {
    if (s + col === last) return; last = s + col;
    x.fillStyle = '#071214'; x.fillRect(0, 0, 256, 128);
    x.fillStyle = col; x.font = '700 84px ui-monospace,Menlo,monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(s, 128, 68); tex.needsUpdate = true;
  };
  draw('--:--', '#2f4a4c');
  return { tex, draw };
}

export function buildPost() {
  const post = new T.Group(), parts = {};
  const part = (k, y, dy) => { const g = new T.Group(); g.position.y = y; g.userData = { y, dy }; post.add(g); parts[k] = g; return g; };

  // 7 base and tank (with the line link out of the back)
  const base = part('base', 0, -.08);
  add(base, new RoundedBoxGeometry(.56, .06, .5, 4, .02), M.dark, 0, .03, 0);
  add(base, new T.CylinderGeometry(.2, .215, .8, 56), M.body, 0, .46, 0);
  add(base, new T.CylinderGeometry(.205, .205, .02, 56), M.petrol, 0, .87, 0);
  add(base, new RoundedBoxGeometry(.05, .5, .02, 2, .008), M.dark, 0, .44, .205);
  const lvl = add(base, new T.BoxGeometry(.026, .34, .01), M.water, 0, .37, .214);
  const link = tube([[0, .1, -.16], [0, .05, -.32], [0, .02, -.6], [0, .02, -1.1]], .018, M.dark); base.add(link);

  // column
  const col = part('col', 0, 0);
  add(col, new T.CylinderGeometry(.045, .045, 1.02, 32), M.body, 0, 1.38, 0);

  // 5 cold tap and drip tray
  const tap = part('tap', .98, .02); tap.userData.dz = .22;
  add(tap, new RoundedBoxGeometry(.13, .1, .09, 3, .02), M.body, 0, 0, .06);
  tap.add(tube([[0, -.01, .1], [0, -.01, .16], [0, -.07, .19]], .012, M.steel));
  add(tap, new RoundedBoxGeometry(.03, .07, .02, 2, .008), M.petrol, .045, .045, .12).rotation.x = -.35;
  add(tap, new RoundedBoxGeometry(.3, .025, .2, 3, .01), M.steel, 0, -.19, .17);

  // 6 cups on an arm
  const cups = part('cups', .98, .02); cups.userData.dx = .3;
  add(cups, new T.CylinderGeometry(.012, .012, .2, 12), M.steel, .14, -.03, 0).rotation.z = Math.PI / 2;
  for (let i = 0; i < 3; i++) add(cups, new T.CylinderGeometry(.04, .032, .08, 28, 1, true), new T.MeshStandardMaterial({ color: '#d8dde0', roughness: .25, metalness: 1, side: T.DoubleSide }), .25, -.05 + i * .035, 0);

  // 3 break timer
  const timer = part('timer', 1.2, .12); timer.userData.dz = .16;
  add(timer, new RoundedBoxGeometry(.22, .13, .06, 3, .015), M.dark, 0, 0, .04);
  const f = face(); const scr = add(timer, new T.PlaneGeometry(.18, .09), new T.MeshBasicMaterial({ map: f.tex, toneMapped: false }), 0, 0, .0705);
  scr.castShadow = false;

  // 4 fan
  const fan = part('fan', 1.48, .24); fan.userData.dz = .3;
  const guard = new T.Group(); guard.position.z = .07; fan.add(guard);
  add(guard, new T.TorusGeometry(.2, .009, 10, 72), M.steel);
  add(guard, new T.TorusGeometry(.12, .005, 8, 60), M.steel, 0, 0, .025);
  for (let i = 0; i < 8; i++) { const s = add(guard, new T.CylinderGeometry(.004, .004, .4, 6), M.steel, 0, 0, .012); s.rotation.z = i * Math.PI / 8; }
  add(fan, new T.CylinderGeometry(.07, .06, .07, 32), M.dark, 0, 0, 0).rotation.x = Math.PI / 2;
  const rotor = new T.Group(); rotor.position.z = .06; fan.add(rotor);
  add(rotor, new T.SphereGeometry(.04, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.petrol).rotation.x = Math.PI / 2;
  const blade = new T.Shape(); blade.moveTo(0, .035); blade.bezierCurveTo(.06, .07, .17, .06, .18, 0); blade.bezierCurveTo(.16, -.03, .07, -.03, 0, -.02);
  const bg = new T.ExtrudeGeometry(blade, { depth: .004, bevelEnabled: false });
  for (let i = 0; i < 5; i++) { const b = new T.Mesh(bg, M.petrol); b.rotation.z = i * Math.PI * 2 / 5; b.rotation.x = .28; b.castShadow = true; rotor.add(b); }

  // 2 heat sensor: a black globe and a shaded air sensor, at seated head height
  const sensor = part('sensor', 1.74, .36);
  add(sensor, new T.CylinderGeometry(.009, .009, .32, 10), M.steel, 0, 0, 0).rotation.z = Math.PI / 2;
  add(sensor, new T.SphereGeometry(.055, 40, 28), M.globe, -.17, 0, 0);
  for (let i = 0; i < 6; i++) add(sensor, new T.CylinderGeometry(.052 - i * .002, .056 - i * .002, .008, 36), M.body, .17, -.045 + i * .018, 0);

  // 1 light ring
  const ring = part('ring', 1.92, .5);
  add(ring, new T.CylinderGeometry(.05, .05, .02, 32), M.dark, 0, -.07, 0);
  const lampM = new T.MeshStandardMaterial({ color: '#f4f8f5', roughness: .3, emissive: C.idle.clone(), emissiveIntensity: .25 });
  add(ring, new T.CylinderGeometry(.088, .088, .12, 56), lampM, 0, 0, 0);
  add(ring, new T.CylinderGeometry(.092, .092, .018, 56), M.dark, 0, .068, 0);
  const glow = new T.PointLight(C.idle.clone(), .0, 2.2, 2); glow.position.y = 0; ring.add(glow);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: haloTex(), color: C.water.clone(), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }));
  halo.scale.set(.9, .9, 1); ring.add(halo);

  post.userData = { parts, lampM, glow, halo, rotor, face: f, lvl };
  return post;
}

function haloTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const x = cv.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(cv);
}
function shadowTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const x = cv.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(.45, 'rgba(0,0,0,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new T.CanvasTexture(cv);
}

/* One live view of the post. state: heat 0..1 (1 = at the limit), brk 0..1 (break running), explode 0..1. */
export function view(canvas, { yaw = -.55, dist = 4.6, target = 1.02, fov = 28, auto = true } = {}) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(), pm = new T.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const key = new T.DirectionalLight('#fff4e8', 1.6); key.position.set(2.5, 4, 3); scene.add(key);
  const cam = new T.PerspectiveCamera(fov, 1, .1, 50);
  const post = buildPost(), U = post.userData; scene.add(post);
  const sh = new T.Mesh(new T.PlaneGeometry(1.8, 1.8), new T.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .002; scene.add(sh);

  const s = { heat: 0, brk: 0, explode: 0, yaw, spin: 0, time: '', calm: !auto, drag: false, vel: 0 };
  let w = 0, h = 0, live = true, last = performance.now();
  const size = () => {
    const b = canvas.getBoundingClientRect(); if (!b.width || !b.height) return;
    if (b.width === w && b.height === h) return; w = b.width; h = b.height;
    r.setSize(w, h, false); cam.aspect = w / h;
    const fit = Math.max(1, .62 / cam.aspect); cam.position.set(0, target + .25, dist * fit * (1 + s.explode * .22)); cam.lookAt(0, target + s.explode * .12, 0); cam.updateProjectionMatrix();
  };
  const col = new T.Color();
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    size();
    if (!s.drag) { s.yaw += s.vel * dt; s.vel *= Math.pow(.04, dt); if (!s.calm && Math.abs(s.vel) < .05) s.yaw += dt * .16; }
    post.rotation.y = s.yaw;
    for (const k in U.parts) { const p = U.parts[k], d = p.userData, e = s.explode * s.explode * (3 - 2 * s.explode); p.position.set((d.dx || 0) * e, d.y + (d.dy || 0) * e, (d.dz || 0) * e); }
    cam.position.z = dist * Math.max(1, .62 / cam.aspect) * (1 + s.explode * .22); cam.lookAt(0, target + s.explode * .12, 0);
    // light: white at rest, warming with heat, blue on a break
    col.copy(C.idle).lerp(C.hot, Math.min(1, s.heat)).lerp(C.water, s.brk);
    U.lampM.emissive.copy(col); U.lampM.emissiveIntensity = .25 + s.heat * .9 + s.brk * 1.8;
    U.glow.color.copy(col); U.glow.intensity = s.heat * .6 + s.brk * 2.2;
    U.halo.material.color.copy(col); U.halo.material.opacity = Math.min(.9, s.heat * .35 + s.brk * .8);
    s.spin += dt * (s.calm ? 0 : 1.2 + s.brk * 22); U.rotor.rotation.z = -s.spin;
    U.face.draw(s.time || '--:--', s.brk > .5 ? '#43c4ff' : s.heat > .6 ? '#ff7a2f' : '#9fb8b3');
    r.render(scene, cam);
  };
  const loop = now => { if (live) frame(now); raf = requestAnimationFrame(loop); };
  let raf = requestAnimationFrame(loop);
  // only draw while on screen
  new IntersectionObserver(([e]) => { live = e.isIntersecting; }, { rootMargin: '120px' }).observe(canvas);
  return { s, frame: () => frame(performance.now()), post, cam, r, parts: U.parts, stop: () => cancelAnimationFrame(raf) };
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
