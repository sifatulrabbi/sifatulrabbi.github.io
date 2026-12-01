import * as THREE from 'three';
import { buildCard, holoMaterial, makeTexture, setupStage } from './card3d.js';
import { KEY, chipTexture } from './textures.js';

const FLAT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
const FLIP = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);

export function createDeckScene({ canvas, faces, onHover, onSelect }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  setupStage(renderer, scene);
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 300);
  const lookAt = new THREE.Vector3(0, 0, -0.6);

  const sun = new THREE.DirectionalLight(0xffffff, 1.35);
  sun.position.set(-14, 40, -6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 20, bottom: -20, near: 1, far: 80 });
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0004;
  scene.add(sun, sun.target);

  const desk = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), new THREE.ShadowMaterial({ opacity: 0.16 }));
  desk.rotation.x = -Math.PI / 2;
  desk.receiveShadow = true;
  scene.add(desk);

  const holo = holoMaterial();
  const chipTex = makeTexture(chipTexture(), renderer);
  const cards = faces.map((face, i) => {
    const mesh = buildCard({
      w: KEY.w,
      h: KEY.h,
      depth: 0.08,
      radius: 0.34,
      slot: { x: KEY.slotFromLeft - KEY.slot.w / 2, y: (KEY.h - KEY.slot.h) / 2, w: KEY.slot.w, h: KEY.slot.h },
      origin: { x: KEY.w / 2, y: KEY.h / 2 },
      front: face.front.canvas,
      back: face.back.canvas,
      overlays: [
        { type: 'chip', ...face.front.chip },
        { type: 'holo', ...face.front.holo },
      ],
      renderer,
      holo,
      chipTex,
    });
    mesh.userData.index = i;
    scene.add(mesh);
    return { mesh, index: i, home: { p: new THREE.Vector3(), q: new THREE.Quaternion() }, lift: 0 };
  });

  const count = cards.length;
  function layout() {
    const step = 6.55;
    cards.forEach((c, i) => {
      const k = i - (count - 1) / 2;
      const yaw = -k * 0.06 + (i % 2 ? 0.025 : -0.02);
      c.home.p.set(k * step, 0.06 + i * 0.1, k * k * 0.32 - 1.2 + (i % 2) * 0.35);
      c.home.q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw).multiply(FLAT);
    });
  }
  layout();
  for (const c of cards) {
    c.mesh.position.copy(c.home.p).add(new THREE.Vector3(0, 6 + c.index * 1.5, -14));
    c.mesh.quaternion.copy(c.home.q);
  }

  let hovered = -1;
  let open = -1;
  const target = new THREE.Vector3();
  const targetQ = new THREE.Quaternion();
  const camRight = new THREE.Vector3();
  const camUp = new THREE.Vector3();
  const camFwd = new THREE.Vector3();
  const tilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.32);

  function openPose(out, outQ) {
    camera.getWorldDirection(camFwd);
    camRight.setFromMatrixColumn(camera.matrixWorld, 0);
    camUp.setFromMatrixColumn(camera.matrixWorld, 1);
    const dist = 16;
    const visibleH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const visibleW = visibleH * camera.aspect;
    out.copy(camera.position).addScaledVector(camFwd, dist).addScaledVector(camRight, -visibleW * 0.235).addScaledVector(camUp, visibleH * 0.01);
    outQ.copy(camera.quaternion).multiply(FLIP);
  }

  function update(dt) {
    const k = 1 - Math.exp(-dt * 7.5);
    cards.forEach((c) => {
      if (c.index === open) {
        openPose(target, targetQ);
      } else {
        const lift = c.index === hovered && open === -1 ? 1 : 0;
        c.lift += (lift - c.lift) * (1 - Math.exp(-dt * 12));
        target.copy(c.home.p);
        target.y += c.lift * 1.6;
        target.z += c.lift * 0.9;
        targetQ.copy(c.home.q);
        if (c.lift > 0.001) targetQ.multiply(new THREE.Quaternion().slerp(tilt, c.lift));
      }
      c.mesh.position.lerp(target, k);
      c.mesh.quaternion.slerp(targetQ, k);
    });
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(cards.map((c) => c.mesh), true);
    for (const h of hits) {
      let o = h.object;
      while (o && o.userData.index === undefined) o = o.parent;
      if (o) return o.userData.index;
    }
    return -1;
  }

  function setHover(i, fromScene) {
    if (i === hovered) return;
    hovered = i;
    canvas.style.cursor = i >= 0 ? 'pointer' : '';
    if (fromScene) onHover?.(i);
  }

  canvas.addEventListener('pointermove', (e) => setHover(pick(e), true));
  canvas.addEventListener('pointerleave', () => setHover(-1, true));
  canvas.addEventListener('click', (e) => {
    const i = pick(e);
    if (open >= 0) {
      onSelect?.(i === open || i < 0 ? -1 : i);
      return;
    }
    if (i >= 0) onSelect?.(i);
  });

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const visibleW = 45;
    const dist = visibleW / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / camera.aspect;
    const elevation = THREE.MathUtils.degToRad(66);
    camera.position.set(0, lookAt.y + Math.sin(elevation) * dist, lookAt.z + Math.cos(elevation) * dist);
    camera.lookAt(lookAt);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  let running = true;
  let last = performance.now();
  let elapsed = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    elapsed += dt;
    update(dt);
    holo.uniforms.uTime.value = elapsed;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
    if (!entry.isIntersecting) running = false;
  }).observe(canvas);

  function project(v) {
    const p = v.clone().project(camera);
    const r = canvas.getBoundingClientRect();
    return { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height };
  }

  return {
    hover: (i) => setHover(i, false),
    open: (i) => {
      open = i;
      cards.forEach((c) => c.mesh.traverse((o) => {
        if (o.isMesh && o.material.type !== 'ShaderMaterial') o.castShadow = c.index !== i;
      }));
      if (i >= 0) hovered = -1;
    },
    state: () => ({
      open,
      hovered,
      grabPoints: cards.map((c) => project(new THREE.Vector3(-KEY.w / 2 + 2.2, KEY.h / 2 - 1.1, 0).applyMatrix4(c.mesh.matrixWorld))),
      openCenter: open >= 0 ? project(cards[open].mesh.position) : null,
      showingBack:
        open >= 0 ? new THREE.Vector3(0, 0, -1).applyQuaternion(cards[open].mesh.quaternion).dot(camera.position.clone().sub(cards[open].mesh.position).normalize()) > 0.9 : false,
    }),
  };
}
