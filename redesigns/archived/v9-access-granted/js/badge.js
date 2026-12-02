import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildCard, holoMaterial, makeTexture, setupStage } from './card3d.js';
import { BADGE, lanyardTexture } from './textures.js';

const STRAND_SEGMENTS = 18;
const STRAND_LENGTH = 9.2;
const CRIMP_TO_SLOT = 1.5;
const SLOT_TO_BOTTOM = BADGE.h - BADGE.slotFromTop;
const GRAVITY = -260;
const STEP = 1 / 120;

class Particle {
  constructor(v, invMass) {
    this.p = v.clone();
    this.o = v.clone();
    this.invMass = invMass;
    this.pinned = false;
  }
}

export function createBadgeScene({ canvas, front, back, onFlip }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  setupStage(renderer, scene);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 200);
  camera.position.set(0, 0, 34);

  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-8, 12, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, near: 1, far: 60 });
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0004;
  scene.add(sun, sun.target);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.ShadowMaterial({ opacity: 0.2 }));
  wall.position.z = -1.6;
  wall.receiveShadow = true;
  scene.add(wall);

  const holo = holoMaterial();
  const badge = buildCard({
    w: BADGE.w,
    h: BADGE.h,
    depth: 0.08,
    radius: 0.32,
    slot: { x: (BADGE.w - BADGE.slot.w) / 2, y: BADGE.h - BADGE.slotFromTop - BADGE.slot.h / 2, w: BADGE.slot.w, h: BADGE.slot.h },
    origin: { x: BADGE.w / 2, y: BADGE.h - BADGE.slotFromTop },
    front: front.canvas,
    back: back.canvas,
    overlays: [{ type: 'holo', ...front.holo }],
    renderer,
    holo,
  });
  scene.add(badge);

  const metal = new THREE.MeshStandardMaterial({ color: 0xc9ced3, metalness: 1, roughness: 0.22, envMapIntensity: 1.4 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(CRIMP_TO_SLOT / 2 + 0.06, 0.07, 14, 48), metal);
  ring.castShadow = true;
  const crimp = new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.5, 0.3, 3, 0.09), new THREE.MeshStandardMaterial({ color: 0x9aa2a9, metalness: 1, roughness: 0.34, envMapIntensity: 1.1 }));
  crimp.castShadow = true;
  scene.add(ring, crimp);

  const ribbonTex = makeTexture(lanyardTexture(), renderer);
  ribbonTex.wrapS = THREE.RepeatWrapping;
  ribbonTex.wrapT = THREE.RepeatWrapping;
  const ribbonMat = new THREE.MeshStandardMaterial({ map: ribbonTex, roughness: 0.85, side: THREE.DoubleSide });
  const SAMPLES = 64;
  const makeRibbon = () => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SAMPLES * 2 * 3), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(SAMPLES * 2 * 2), 2));
    const index = [];
    for (let i = 0; i < SAMPLES - 1; i++) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    geo.setIndex(index);
    const mesh = new THREE.Mesh(geo, ribbonMat);
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  const ribbons = [makeRibbon(), makeRibbon()];

  const particles = [];
  const links = [];
  const add = (v, invMass) => {
    const pt = new Particle(v, invMass);
    particles.push(pt);
    return pt;
  };
  const link = (a, b, len, rope) => links.push({ a, b, len, rope });

  let anchorX = 6;
  const anchorY = 10.8;
  const anchors = [];
  const strands = [];
  const crimpP = add(new THREE.Vector3(anchorX, 2.4, 0), 0.6);
  const slotP = add(new THREE.Vector3(anchorX, 2.4 - CRIMP_TO_SLOT, 0), 0.25);
  const bottomP = add(new THREE.Vector3(anchorX, 2.4 - CRIMP_TO_SLOT - SLOT_TO_BOTTOM, 0), 0.25);
  link(crimpP, slotP, CRIMP_TO_SLOT, false);
  link(slotP, bottomP, SLOT_TO_BOTTOM, false);
  for (const side of [-1, 1]) {
    const anchor = add(new THREE.Vector3(anchorX + side * 2.6, anchorY, -0.6), 0);
    anchors.push({ p: anchor, side });
    const strand = [anchor];
    for (let i = 1; i < STRAND_SEGMENTS; i++) {
      const t = i / STRAND_SEGMENTS;
      strand.push(add(new THREE.Vector3().lerpVectors(anchor.p, crimpP.p, t), 1));
    }
    strand.push(crimpP);
    for (let i = 0; i < strand.length - 1; i++) link(strand[i], strand[i + 1], STRAND_LENGTH / STRAND_SEGMENTS, true);
    strands.push(strand);
  }

  for (const pt of [slotP, bottomP, crimpP]) {
    pt.p.x += 3.2;
    pt.p.y += 2;
    pt.o.copy(pt.p);
  }
  for (const strand of strands) {
    for (let i = 1; i < strand.length - 1; i++) {
      strand[i].p.lerpVectors(strand[0].p, crimpP.p, i / (strand.length - 1));
      strand[i].o.copy(strand[i].p);
    }
  }

  let yaw = 0;
  let yawVel = 0;
  let yawTarget = 0;
  let flipped = false;
  let wind = 0;

  function simulate(dt, time) {
    wind = Math.sin(time * 0.6) * 0.35 + Math.sin(time * 1.7) * 0.12;
    for (const pt of particles) {
      if (pt.invMass === 0 || pt.pinned) {
        pt.o.copy(pt.p);
        continue;
      }
      const vx = (pt.p.x - pt.o.x) * 0.993;
      const vy = (pt.p.y - pt.o.y) * 0.993;
      const vz = (pt.p.z - pt.o.z) * 0.99;
      pt.o.copy(pt.p);
      pt.p.x += vx + wind * dt * dt;
      pt.p.y += vy + GRAVITY * dt * dt;
      pt.p.z += vz - pt.p.z * 0.6 * dt * dt * 60;
    }
    const d = new THREE.Vector3();
    for (let iter = 0; iter < 24; iter++) {
      for (const { a, b, len, rope } of links) {
        d.subVectors(b.p, a.p);
        const dist = d.length() || 1e-6;
        if (rope && dist < len) continue;
        const wa = a.pinned ? 0 : a.invMass;
        const wb = b.pinned ? 0 : b.invMass;
        const sum = wa + wb;
        if (sum === 0) continue;
        const k = (dist - len) / dist / sum;
        a.p.addScaledVector(d, k * wa);
        b.p.addScaledVector(d, -k * wb);
      }
    }
    const spin = (yawTarget - yaw) * 38 - yawVel * 4.2;
    yawVel += spin * dt;
    yaw += yawVel * dt;
  }

  const up = new THREE.Vector3();
  const fwd = new THREE.Vector3();
  const right = new THREE.Vector3();
  const basis = new THREE.Matrix4();
  const yawQ = new THREE.Quaternion();
  const curve = new THREE.CatmullRomCurve3([]);
  const tmp = new THREE.Vector3();
  const side = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const Z = new THREE.Vector3(0, 0, 1);

  function pose() {
    up.subVectors(slotP.p, bottomP.p).normalize();
    fwd.copy(Z).addScaledVector(up, -Z.dot(up)).normalize();
    right.crossVectors(up, fwd).normalize();
    basis.makeBasis(right, up, fwd);
    badge.quaternion.setFromRotationMatrix(basis);
    yawQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    badge.quaternion.multiply(yawQ);
    badge.position.copy(slotP.p);

    const badgeRight = new THREE.Vector3(1, 0, 0).applyQuaternion(badge.quaternion);
    const badgeNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(badge.quaternion);
    const link = new THREE.Vector3().subVectors(crimpP.p, slotP.p).normalize();
    ring.position.lerpVectors(crimpP.p, slotP.p, 0.5);
    ring.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(badgeNormal, link, badgeRight));

    tangent.set(0, 0, 0);
    for (const strand of strands) tangent.add(tmp.subVectors(strand[strand.length - 2].p, crimpP.p).normalize());
    tangent.normalize();
    crimp.position.copy(crimpP.p).addScaledVector(tangent, 0.15);
    const cx = new THREE.Vector3().crossVectors(tangent, Z).normalize();
    crimp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(cx, tangent, new THREE.Vector3().crossVectors(cx, tangent)));

    strands.forEach((strand, si) => {
      curve.points = strand.map((pt) => pt.p);
      const geo = ribbons[si].geometry;
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      let length = 0;
      let prev = null;
      for (let i = 0; i < SAMPLES; i++) {
        const t = i / (SAMPLES - 1);
        const pt = curve.getPoint(t);
        curve.getTangent(t, tangent);
        side.crossVectors(tangent, Z).normalize().multiplyScalar(0.55);
        if (prev) length += pt.distanceTo(prev);
        prev = pt;
        const zOff = si === 0 ? 0.0 : 0.02;
        pos.setXYZ(i * 2, pt.x - side.x, pt.y - side.y, pt.z + zOff);
        pos.setXYZ(i * 2 + 1, pt.x + side.x, pt.y + side.y, pt.z + zOff);
        uv.setXY(i * 2, 0, length / 11);
        uv.setXY(i * 2 + 1, 1, length / 11);
      }
      pos.needsUpdate = true;
      uv.needsUpdate = true;
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
    });
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  let drag = null;
  let hovering = false;

  function toNdc(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }
  function hitBadge(e) {
    toNdc(e);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObject(badge, true)[0];
  }
  function planePoint(e) {
    toNdc(e);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.ray.intersectPlane(dragPlane, new THREE.Vector3());
  }

  canvas.addEventListener('pointerdown', (e) => {
    const hit = hitBadge(e);
    if (!hit) return;
    dragPlane.constant = -hit.point.z;
    const grabbed = hit.point.distanceTo(slotP.p) < hit.point.distanceTo(bottomP.p) * 0.6 ? slotP : bottomP;
    const target = planePoint(e);
    drag = { particle: grabbed, offset: grabbed.p.clone().sub(target), start: [e.clientX, e.clientY], t: performance.now(), moved: 0, lastX: target.x };
    grabbed.pinned = true;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag) {
      const target = planePoint(e);
      if (!target) return;
      drag.particle.p.copy(target.add(drag.offset));
      drag.particle.p.z = 0;
      const vx = target.x - drag.lastX;
      yawVel += vx * 2.2;
      drag.lastX = target.x;
      drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.start[0], e.clientY - drag.start[1]));
      return;
    }
    const over = !!hitBadge(e);
    if (over !== hovering) {
      hovering = over;
      canvas.style.cursor = over ? 'grab' : '';
    }
  });
  const release = (e) => {
    if (!drag) return;
    const { particle, moved, t } = drag;
    particle.pinned = false;
    if (moved < 6 && performance.now() - t < 450) flip();
    drag = null;
    canvas.style.cursor = hovering ? 'grab' : '';
    if (e.pointerId !== undefined && canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  function flip() {
    flipped = !flipped;
    yawTarget += Math.PI;
    yawVel += 1.5;
    for (const pt of [slotP, bottomP]) pt.o.x -= 0.04;
    onFlip?.(flipped);
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const visibleH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const visibleW = visibleH * camera.aspect;
    const nextX = (0.7 - 0.5) * visibleW;
    const dx = nextX - anchorX;
    anchorX = nextX;
    for (const { p, side: s } of anchors) {
      p.p.x = anchorX + s * 2.6;
      p.o.x = p.p.x;
    }
    if (Math.abs(dx) > 0.001) {
      for (const pt of particles) {
        if (pt.invMass === 0) continue;
        pt.p.x += dx;
        pt.o.x += dx;
      }
    }
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  let running = true;
  let last = performance.now();
  let acc = 0;
  let elapsed = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      elapsed += STEP;
      simulate(STEP, elapsed);
      acc -= STEP;
    }
    holo.uniforms.uTime.value = elapsed;
    pose();
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  new IntersectionObserver(([entry]) => {
    const visible = entry.isIntersecting;
    if (visible && !running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
    if (!visible) running = false;
  }).observe(canvas);

  const project = (v) => {
    const p = v.clone().project(camera);
    const r = canvas.getBoundingClientRect();
    return { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height };
  };

  return {
    flip,
    state: () => ({
      flipped,
      yaw,
      facing: Math.cos(yaw) > 0 ? 'front' : 'back',
      center: project(new THREE.Vector3(0, -SLOT_TO_BOTTOM / 2, 0).applyMatrix4(badge.matrixWorld)),
      slot: project(slotP.p),
      bottom: project(bottomP.p),
      speed: bottomP.p.distanceTo(bottomP.o) / STEP,
    }),
  };
}
