import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/* =====================================================================
   TOWER OF NIRMAN: an isometric stacking game.
   A slab slides in; tap to drop it. Whatever overhangs is sliced off
   and falls. Land within a hair for a PERFECTUS; chain them to grow
   the slab back. Colours drift through the NIRMAN palette as you climb.

   Modes: 'attract' (plays itself behind the title), 'play', 'over'.
   ===================================================================== */

const H = 1;              // slab height
const BASE = 3;           // starting slab size
const RANGE = 7;          // how far a slab travels from the centre
const PERFECT = 0.14;     // tolerance for a perfect drop

// palette ramp, shades of the five official colours: linen → sage → camo → grove → sanguine → linen gold (cycled)
const RAMP = ['#F5F0E1', '#D6D5BC', '#B5B496', '#87875A', '#5A6236', '#963232', '#B45A5A', '#D6C28E', '#ECE3C8'].map((h) => new THREE.Color(h));
const LINEN = new THREE.Color('#F5F0E1');
const SEPIA = new THREE.Color('#2D0000');
function ramp(t, out = new THREE.Color()) {
  const n = RAMP.length;
  const x = ((t % n) + n) % n;
  const i = Math.floor(x);
  return out.copy(RAMP[i]).lerp(RAMP[(i + 1) % n], x - i);
}
const STEP = 0.16; // colour advance per floor

export function createTower(canvas, cb = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) {
    return null;
  }
  // phones: a lower pixel ratio and plainer shadows keep the frame rate up
  const phone = window.matchMedia?.('(pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = phone ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 200);
  let view = 15;
  let frac = 0.74; // where the tower top sits (fraction of screen from the top)

  scene.add(new THREE.HemisphereLight('#fff8ea', '#5a4a3a', 1.35));
  const sun = new THREE.DirectionalLight('#fff1db', 2.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(phone ? 512 : 1024, phone ? 512 : 1024);
  sun.shadow.camera.left = -10; sun.shadow.camera.right = 10;
  sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -10;
  sun.shadow.bias = -0.002;
  scene.add(sun, sun.target);

  // ---------- pedestal (stylobate steps + plinth) ----------
  const pedMat = new THREE.MeshStandardMaterial({ color: '#2D0000', roughness: 0.85 });
  const pedMat2 = new THREE.MeshStandardMaterial({ color: '#4a1414', roughness: 0.85 });
  const ped = new THREE.Group();
  const step = (s, y, h, m) => { const b = new THREE.Mesh(new RoundedBoxGeometry(s, h, s, 2, 0.05), m); b.position.y = y; b.receiveShadow = true; b.castShadow = true; ped.add(b); };
  step(BASE + 0.4, -0.25, 0.5, pedMat2);
  step(BASE + 1.0, -0.75, 0.5, pedMat);
  step(BASE + 1.6, -1.25, 0.5, pedMat2);
  step(BASE + 1.6, -11.5, 20, pedMat);
  scene.add(ped);

  // ---------- state ----------
  const blockMat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.02 });
  let stack = [];      // {mesh, x, z, w, d}
  let moving = null;   // {mesh, x, z, w, d, axis, dir}
  let debris = [];     // {mesh, vx, vy, vz, rx, rz}
  let ripples = [];
  let mode = 'attract';
  let combo = 0;
  let camY = 0;
  let shake = 0;
  let zoom = 1;
  let zoomTarget = 1;
  let aiMiss = 0;
  let capital = null;

  const geoCache = new Map();
  const geo = (w, d) => {
    const k = `${w.toFixed(3)}|${d.toFixed(3)}`;
    if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, H, d, 2, 0.06));
    return geoCache.get(k);
  };

  function addSlab(x, z, w, d, level) {
    const m = new THREE.Mesh(geo(w, d), blockMat(ramp(level * STEP)));
    m.position.set(x, level * H + H / 2, z);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
    return m;
  }

  function clear() {
    [...stack, ...debris].forEach((b) => scene.remove(b.mesh));
    if (moving) scene.remove(moving.mesh);
    ripples.forEach((r) => scene.remove(r.mesh));
    if (capital) { scene.remove(capital); capital = null; }
    stack = []; debris = []; ripples = []; moving = null;
    for (const g of geoCache.values()) g.dispose();
    geoCache.clear();
  }

  function theme(level) {
    const a = ramp(level * STEP + 6.6).lerp(LINEN, 0.5);
    const b = ramp(level * STEP + 5.5).lerp(LINEN, 0.08);
    cb.onTheme && cb.onTheme(`#${a.getHexString()}`, `#${b.getHexString()}`);
  }

  function reset(nextMode) {
    clear();
    mode = nextMode;
    combo = 0;
    zoomTarget = 1;
    stack.push({ mesh: addSlab(0, 0, BASE, BASE, 0), x: 0, z: 0, w: BASE, d: BASE });
    spawn();
    theme(0);
  }

  function level() { return stack.length; }

  function spawn() {
    const top = stack[stack.length - 1];
    const axis = stack.length % 2 ? 'x' : 'z';
    const m = addSlab(top.x, top.z, top.w, top.d, level());
    moving = { mesh: m, x: top.x, z: top.z, w: top.w, d: top.d, axis, dir: 1, t: -RANGE };
    if (axis === 'x') moving.x = -RANGE; else moving.z = -RANGE;
    m.position.x = moving.x; m.position.z = moving.z;
  }

  function speed() { return Math.min(15, 6.5 + level() * 0.22); }

  function ripple(top) {
    const g = new THREE.EdgesGeometry(new THREE.BoxGeometry(top.w + 0.15, 0.02, top.d + 0.15));
    const mesh = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 1 }));
    mesh.position.set(top.x, top.mesh.position.y + H / 2 + 0.02, top.z);
    scene.add(mesh);
    ripples.push({ mesh, age: 0 });
  }

  function chop(x, y, z, w, d, color, vx, vz) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, H, d, 2, 0.06), blockMat(color));
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    scene.add(mesh);
    debris.push({ mesh, vx, vy: 1.5, vz, rx: vz * 0.6, rz: -vx * 0.6, own: true });
  }

  function place() {
    if (!moving) return;
    const top = stack[stack.length - 1];
    const ax = moving.axis;
    const delta = ax === 'x' ? moving.x - top.x : moving.z - top.z;
    const size = ax === 'x' ? moving.w : moving.d;
    const overlap = size - Math.abs(delta);
    const y = moving.mesh.position.y;
    const color = moving.mesh.material.color.clone();

    if (overlap <= 0) {
      // total miss: the slab tumbles off
      debris.push({ mesh: moving.mesh, vx: ax === 'x' ? moving.dir * 3 : 0, vy: 0, vz: ax === 'z' ? moving.dir * 3 : 0, rx: 1.2, rz: 1.2 });
      moving = null;
      return end();
    }

    let nx = moving.x; let nz = moving.z; let nw = moving.w; let nd = moving.d;
    if (Math.abs(delta) < PERFECT) {
      combo += 1;
      nx = top.x; nz = top.z;
      if (combo >= 3) { nw = Math.min(BASE, nw + 0.18); nd = Math.min(BASE, nd + 0.18); }
      cb.onPerfect && mode === 'play' && cb.onPerfect(combo);
    } else {
      combo = 0;
      const s = Math.sign(delta);
      if (ax === 'x') {
        nw = overlap; nx = top.x + delta / 2;
        chop(nx + s * (overlap / 2 + Math.abs(delta) / 2), y, nz, Math.abs(delta), nd, color, s * 2.5, 0);
      } else {
        nd = overlap; nz = top.z + delta / 2;
        chop(nx, y, nz + s * (overlap / 2 + Math.abs(delta) / 2), nw, Math.abs(delta), color, 0, s * 2.5);
      }
      cb.onDrop && mode === 'play' && cb.onDrop();
    }
    scene.remove(moving.mesh);
    const lvl = level();
    const placed = { mesh: addSlab(nx, nz, nw, nd, lvl), x: nx, z: nz, w: nw, d: nd };
    placed.mesh.material.color.copy(color);
    stack.push(placed);
    if (combo > 0) ripple(placed);
    moving = null;
    if (mode === 'play') cb.onScore && cb.onScore(stack.length - 1);
    theme(lvl);

    if (mode === 'attract' && stack.length > 22) { reset('attract'); return; }
    spawn();
  }

  function end() {
    if (mode === 'attract') { setTimeout(() => mode === 'attract' && reset('attract'), 900); return; }
    mode = 'over';
    shake = 0.5;
    const n = stack.length - 1;
    // crown the tower with a capital and zoom out to admire it
    const top = stack[stack.length - 1];
    capital = new THREE.Group();
    const c1 = new THREE.Mesh(new RoundedBoxGeometry(top.w + 0.6, 0.35, top.d + 0.6, 2, 0.05), pedMat2);
    const c2 = new THREE.Mesh(new RoundedBoxGeometry(top.w + 0.9, 0.3, top.d + 0.9, 2, 0.05), pedMat);
    c1.position.y = 0.18; c2.position.y = 0.5;
    capital.add(c1, c2);
    capital.position.set(top.x, stack.length * H, top.z);
    capital.traverse((o) => { o.castShadow = true; });
    scene.add(capital);
    zoomTarget = Math.min(1, view / (n * H + 8));
    cb.onOver && cb.onOver(n);
  }

  // ---------- public input ----------
  function tap() {
    if (mode === 'attract' || mode === 'over') { reset('play'); cb.onScore && cb.onScore(0); return 'start'; }
    place();
    return 'drop';
  }

  // ---------- loop ----------
  let last = performance.now();
  let raf = 0;
  let active = true;

  function resize() {
    const w = canvas.clientWidth || 1; const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    view = aspect < 0.8 ? 25 : 16;
    camera.left = (-view * aspect) / 2; camera.right = (view * aspect) / 2;
    // the tower's top sits ~60% down the screen, leaving room for the title / score
    camera.top = view * frac; camera.bottom = -view * (1 - frac);
    camera.updateProjectionMatrix();
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!active) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (moving) {
      const sp = speed() * (mode === 'attract' ? 0.85 : 1);
      const key = moving.axis;
      moving[key] += moving.dir * sp * dt;
      if (moving[key] > RANGE) { moving[key] = RANGE; moving.dir = -1; }
      if (moving[key] < -RANGE) { moving[key] = -RANGE; moving.dir = 1; }
      moving.mesh.position.x = moving.x;
      moving.mesh.position.z = moving.z;

      if (mode === 'attract') {
        const top = stack[stack.length - 1];
        const off = moving[key] - top[key];
        if (!aiMiss) aiMiss = (Math.random() < 0.55 ? 0.03 : 0.25 + Math.random() * 0.6) * (Math.random() < 0.5 ? -1 : 1) || 0.01;
        if (Math.abs(off - aiMiss) < sp * dt * 0.6 && moving.dir * (off - aiMiss) >= -0.01) { aiMiss = 0; place(); }
      }
    }

    debris.forEach((p) => {
      p.vy -= 22 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += p.rx * dt;
      p.mesh.rotation.z += p.rz * dt;
    });
    const floor = stack.length * H - 30;
    debris = debris.filter((p) => {
      if (p.mesh.position.y > floor) return true;
      scene.remove(p.mesh);
      if (p.own) p.mesh.geometry.dispose();
      return false;
    });

    ripples = ripples.filter((r) => {
      r.age += dt;
      const k = r.age / 0.6;
      r.mesh.scale.set(1 + k * 0.5, 1, 1 + k * 0.5);
      r.mesh.material.opacity = 1 - k;
      if (k >= 1) { scene.remove(r.mesh); r.mesh.geometry.dispose(); return false; }
      return true;
    });

    // camera follows the top of the tower (or frames the whole thing after game over)
    const n = stack.length;
    const targetY = mode === 'over' ? (n * H) / 2 : n * H - 1;
    camY += (targetY - camY) * Math.min(1, dt * 4);
    zoom += (zoomTarget - zoom) * Math.min(1, dt * 2.5);
    const fracT = mode === 'attract' ? 0.76 : 0.6;
    frac += (fracT - frac) * Math.min(1, dt * 3);
    camera.top = view * frac; camera.bottom = -view * (1 - frac);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    shake = Math.max(0, shake - dt);
    const sx = (Math.random() - 0.5) * shake * 0.6;
    camera.position.set(12 + sx, camY + 12, 12);
    camera.lookAt(0 + sx, camY, 0);
    sun.position.set(6, camY + 14, 9);
    sun.target.position.set(0, camY, 0);

    renderer.render(scene, camera);
  }

  resize();
  window.addEventListener('resize', resize);
  reset('attract');
  // compile the shaders and draw one frame now, while the landing waits, so the first real frame
  // after the doors open doesn't stall (that hitch was most visible on phones)
  try { renderer.compile(scene, camera); renderer.render(scene, camera); } catch { /* first frame will do it */ }
  raf = requestAnimationFrame(frame);

  return {
    tap,
    get mode() { return mode; },
    setActive(v) { active = v; },
    resize,
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      clear();
      renderer.dispose();
    },
  };
}
