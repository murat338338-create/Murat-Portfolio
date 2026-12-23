// Supper's live model, loaded only when its section is near. Bundled into ../supper/model.js by `node src/bundle.mjs`.
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'meshoptimizer/meshopt_decoder.module.js';

// how far each layer lifts, in metres, and where its number sits (x along the boat, y up)
const LIFT = { sails: 17.5, roof: 11.5, deck: 6.2, rooms: 0, hull: -5, power: -8.6, keel: -11.5 };
const AT = { sails: [13, 4.4], roof: [11, 2.6], deck: [4.6, 1.3], rooms: [14, .9], hull: [25, .5], power: [12, -1.2], keel: [16, -3.4] };

window.SupperModel = async (canvas, src) => {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene(), pm = new T.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const sun = new T.DirectionalLight('#fff1dc', 2); sun.position.set(-14, 30, 24); scene.add(sun);
  const cam = new T.PerspectiveCamera(24, 1, 1, 400);
  const { scene: boat } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(src);
  const parts = {}, base = {}, glow = []; let glass = null, clear = .16;
  Object.keys(LIFT).forEach(k => { parts[k] = boat.getObjectByName(k); base[k] = parts[k].position.y; });
  boat.traverse(o => {
    if (!o.isMesh) return; const m = o.material;
    if (m.name === 'M_Hull') { m.color.set('#0c3a2b'); m.roughness = .34; if ('clearcoat' in m) m.clearcoat = .25; }
    if (m.name === 'M_Glass') { m.depthWrite = false; m.emissive.set('#000'); glass = m; clear = m.opacity; }
    if (/^M_(LightStrip|Lamp|ShadeIn|Pleat)$/.test(m.name)) glow.push([m, .35, 3.2, '#ffc27a']);
  });
  boat.position.x = -15.3; const turn = new T.Group(); turn.add(boat); scene.add(turn);
  // the lantern: warm lamps along the cabin
  const lamps = [9, 13.5, 18, 24].map(x => { const l = new T.PointLight('#ffb765', 0, 14, 1.4); l.position.set(x, 1.7, 0); parts.rooms.parent.add(l); return l; });
  const s = { open: 0, light: 0, yaw: -.62, vel: 0, drag: false };
  const V = new T.Vector3(); let w = 0, h = 0;
  const frame = () => {
    const b = canvas.getBoundingClientRect(); if (!b.width) return;
    if (b.width !== w || b.height !== h) { w = b.width; h = b.height; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const e = s.open * s.open * (3 - 2 * s.open);
    for (const k in parts) parts[k].position.y = base[k] + LIFT[k] * e;
    turn.rotation.y = s.yaw + .3 * e;
    // closed: the whole boat, mast and all. open: move in on the layers and let the sails leave the top of the frame
    const t = Math.tan(cam.fov * Math.PI / 360), fit = (tall, wide) => Math.max(tall / 2 / t, wide / 2 / t / cam.aspect);
    const dist = T.MathUtils.lerp(fit(47, 34) + 6, fit(42, 31) + 8, e), mid = T.MathUtils.lerp(17.8, 3.4, e);
    cam.position.set(0, mid + 9 + dist * .36 * e, dist); cam.lookAt(0, mid, 0);
    const l = s.light; scene.environmentIntensity = 1 - .8 * l; sun.intensity = 2 - 1.7 * l;
    glow.forEach(([m, a, z, c]) => { if (m.emissive) { m.emissive.set(c); m.emissiveIntensity = a + (z - a) * l; } });
    if (glass) { glass.emissive.set('#ff9226'); glass.emissiveIntensity = .72 * l; glass.opacity = clear + (.82 - clear) * l; }
    lamps.forEach(p => { p.intensity = 26 * l; });
    r.render(scene, cam);
  };
  const where = k => { V.set(AT[k][0], AT[k][1] + LIFT[k] * s.open * s.open * (3 - 2 * s.open), 0); boat.localToWorld(V); V.project(cam); return [(V.x + 1) / 2 * w, (1 - V.y) / 2 * h]; };
  await r.compileAsync(scene, cam);
  return { s, frame, where };
};
