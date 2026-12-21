// Flush: an EV charger set into the kerb stone, modelled live. Bundled into ../flush/post.js by `node src/bundle.mjs`.
// Down, its top is level with the kerb. Tap a card and the head rises, the cable reels out to the car, then it all goes back.
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const SEG = 12;
const mat = (color, roughness = .5, more = {}) => new T.MeshStandardMaterial({ color, roughness, metalness: 0, ...more });
const M = {
  kerb: mat('#a9a59c', .92, { transparent: true }), pave: mat('#8d8a84', .95, { transparent: true }), road: mat('#2b2d31', .96, { transparent: true }),
  liner: mat('#141518', .7, { transparent: true }), body: mat('#2e3136', .38, { metalness: .55 }), top: mat('#a9a59c', .9),
  ring: mat('#cfff4a', .4, { emissive: '#cfff4a', emissiveIntensity: 0 }), off: mat('#3a3d42', .6), cable: mat('#1b1c1f', .55),
  plug: mat('#d9d6cf', .45), steel: mat('#8b9097', .3, { metalness: .8 }), tray: mat('#4a4e55', .6, { metalness: .3 }), duct: mat('#e2a33a', .6),
};
const W = .2, D = .11; // half-width and half-depth of the slot in the kerb
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
const box = (w, h, d) => new T.BoxGeometry(w, h, d);

export function buildFlush() {
  const root = new T.Group(), parts = {};
  const part = (k, dy, more = {}) => { const g = new T.Group(); g.userData = { dy, ...more }; root.add(g); parts[k] = g; return g; };

  // the street around it: kerb stone with a slot, a strip of pavement behind, road in front
  const street = new T.Group(); root.add(street);
  const KL = 1.1;
  add(street, box(KL - W, .3, .3), M.kerb, -(KL + W) / 2, -.15, 0);
  add(street, box(KL - W, .3, .3), M.kerb, (KL + W) / 2, -.15, 0);
  add(street, box(2 * W, .3, .15 - D), M.kerb, 0, -.15, -(.15 + D) / 2);
  add(street, box(2 * W, .3, .15 - D), M.kerb, 0, -.15, (.15 + D) / 2);
  add(street, box(2 * KL, .06, .9), M.pave, 0, -.03, -.6);
  add(street, box(2 * KL, .06, 1), M.road, 0, -.18, .65);
  add(street, box(2 * W, .26, 2 * D), M.liner, 0, -.16, 0); // the dark well you see when the head is up
  root.userData.street = street;

  // 1 the head: its top is a slice of the same stone, so down it disappears into the kerb
  const head = part('head', .75);
  add(head, box(2 * W - .02, .22, 2 * D - .02), M.body, 0, -.11, 0);
  add(head, box(2 * W - .02, .012, 2 * D - .02), M.top, 0, -.006, 0);
  const sock = add(head, new T.CylinderGeometry(.035, .035, .02, 28), M.plug, .08, -.09, D - .005); sock.rotation.x = Math.PI / 2;

  // 2 the light ring round the top edge: it fills as the car charges
  const ring = part('ring', 1.05), segs = [];
  for (let i = 0; i < SEG; i++) {
    const t = i / SEG, per = 4 * W + 4 * D, d = t * per;
    let x, z, w, dz; // walk the rim: front, right, back, left
    if (d < 2 * W) { x = -W + d + .02; z = D; w = .03; dz = .008; } else if (d < 2 * W + 2 * D) { x = W; z = D - (d - 2 * W) - .02; w = .008; dz = .03; } else if (d < 4 * W + 2 * D) { x = W - (d - 2 * W - 2 * D) - .02; z = -D; w = .03; dz = .008; } else { x = -W; z = -D + (d - 4 * W - 2 * D) + .02; w = .008; dz = .03; }
    segs.push(add(ring, box(w === .03 ? .045 : .014, .01, dz === .03 ? .03 : .014), M.ring.clone(), x * .9, .004, z * .82));
  }

  // 3 the cable on its spring reel: it pays out to the car's port and pulls itself back
  const reel = part('reel', .2, { dx: -.55 });
  const drum = add(reel, new T.CylinderGeometry(.07, .07, .14, 32), M.steel, -.06, -.17, 0); drum.rotation.x = Math.PI / 2;
  const cable = new T.Mesh(new T.BufferGeometry(), M.cable); reel.add(cable);
  const plug = add(reel, new T.CylinderGeometry(.03, .026, .09, 20), M.plug); plug.rotation.x = Math.PI / 2;

  // 4 the lift that raises the head, a sealed screw with no oil to leak into the drain
  const lift = part('lift', -.05, { dx: .5 });
  add(lift, new T.CylinderGeometry(.022, .022, .26, 16), M.steel, .1, -.17, 0);

  // 5 the drain tray: rain that gets into the well runs out to the gully
  const tray = part('tray', -.45);
  add(tray, box(2 * W - .01, .02, 2 * D - .01), M.tray, 0, -.29, 0);

  // 6 the duct back under the pavement to the house's own meter
  const duct = part('duct', -.3, { dz: -.4 });
  const dc = new T.CatmullRomCurve3([[0, -.27, -.05], [0, -.27, -.3], [0, -.14, -.6], [0, -.14, -1.02]].map(p => new T.Vector3(...p)));
  duct.add(new T.Mesh(new T.TubeGeometry(dc, 40, .02, 10), M.duct));

  root.userData = { parts, segs, cable, plug, street };
  return root;
}

const shadowTex = () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const x = cv.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return new T.CanvasTexture(cv);
};

/* One live view. s.rise 0..1 (head up), s.reach 0..1 (cable out), s.charge 0..1 (ring), s.explode 0..1. */
export function view(canvas, { yaw = -.55, dist = 4.6, height = 2.4, auto = true } = {}) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = .85; r.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(), pm = new T.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .65;
  const key = new T.DirectionalLight('#fff3e4', 1.3); key.position.set(2, 4, 3); scene.add(key);
  const cam = new T.PerspectiveCamera(26, 1, .1, 40);
  const root = buildFlush(), U = root.userData; scene.add(root);
  const sh = new T.Mesh(new T.PlaneGeometry(2.8, 2.4), new T.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -.215; scene.add(sh);

  const s = { rise: 0, reach: 0, charge: 0, explode: 0, yaw, calm: !auto, drag: false, vel: 0, t: 0 };
  let w = 0, h = 0, live = true, last = performance.now(), lastReach = -1;
  const P = new T.Vector3();
  const cableTo = k => { // the cable leaves the socket and arcs out towards a car parked at the kerb
    const sx = .08, sy = -.09 + .3 * s.rise, sz = D;
    const ex = sx + .1 * k, ey = sy + .05 * k, ez = sz + .02 + .62 * k;
    const c = new T.CatmullRomCurve3([new T.Vector3(sx, sy, sz), new T.Vector3(sx + .03 * k, sy - .12 * k, sz + .25 * k), new T.Vector3(ex, ey, ez)]);
    U.cable.geometry.dispose(); U.cable.geometry = new T.TubeGeometry(c, 30, .014, 8);
    c.getPoint(1, P); U.plug.position.copy(P); U.plug.visible = U.cable.visible = k > .02;
  };
  const place = () => {
    const fit = Math.max(1, .95 / cam.aspect), k = 1 + s.explode * .35;
    cam.position.set(0, height * fit * k, dist * fit * k); cam.lookAt(0, -.05 + s.explode * .2, 0);
  };
  const size = () => {
    const b = canvas.getBoundingClientRect(); if (!b.width || !b.height || (b.width === w && b.height === h)) return;
    w = b.width; h = b.height; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; s.t += dt;
    size(); place();
    if (!s.drag) { s.yaw += s.vel * dt; s.vel *= Math.pow(.04, dt); if (!s.calm && Math.abs(s.vel) < .05) s.yaw += dt * .1; }
    root.rotation.y = s.yaw;
    const e = s.explode * s.explode * (3 - 2 * s.explode), up = .3 * s.rise * (1 - e);
    for (const k in U.parts) { const p = U.parts[k], d = p.userData; p.position.set((d.dx || 0) * e, (d.dy || 0) * e + (k === 'head' || k === 'ring' ? up : 0), (d.dz || 0) * e); }
    if (Math.abs(s.reach - lastReach) > .002 || s.rise !== s._r) { cableTo(s.reach * (1 - e)); lastReach = s.reach; s._r = s.rise; }
    U.segs.forEach((g, i) => { const q = Math.min(1, Math.max(0, s.charge * SEG - i)); g.material.emissiveIntensity = q * 1.4; g.material.color.set(q > 0 ? '#cfff4a' : '#3a3d42'); });
    const fade = 1 - .85 * e; for (const o of U.street.children) o.material.opacity = fade;
    r.render(scene, cam);
  };
  let raf; const loop = now => { if (live) frame(now); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
  new IntersectionObserver(([en]) => { live = en.isIntersecting; }, { rootMargin: '120px' }).observe(canvas);
  return { s, frame: () => frame(performance.now()), root, cam, r, parts: U.parts };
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
