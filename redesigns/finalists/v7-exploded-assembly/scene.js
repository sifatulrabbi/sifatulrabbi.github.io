import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const INK = new THREE.Color("#24206b");
const BODY = new THREE.Color("#f4f5f2");
const BODY_DARK = new THREE.Color("#d9dbe6");
const HI = new THREE.Color("#f2ec3b");
const HOT = new THREE.Color("#f7f3a6");
const SVGNS = "http://www.w3.org/2000/svg";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

function makePart(id) {
  const group = new THREE.Group();
  group.userData.id = id;
  const meshes = [];
  const lines = [];
  const add = (geo, pos, opts = {}) => {
    const mat = new THREE.MeshLambertMaterial({ color: opts.dark ? BODY_DARK.clone() : BODY.clone(), transparent: true, opacity: 1, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    mat.userData.base = mat.color.clone();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    if (opts.rot) mesh.rotation.set(...opts.rot);
    mesh.userData.partId = id;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, opts.angle ?? 30), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 1 }));
    mesh.add(edges);
    (opts.parent ?? group).add(mesh);
    meshes.push(mesh);
    lines.push(edges);
    return mesh;
  };
  return { group, meshes, lines, add, height: 0, top: [] };
}

function buildInfra() {
  const p = makePart("infra");
  p.add(new THREE.BoxGeometry(5, 0.5, 3.8), [0, 0.25, 0]);
  p.add(new THREE.BoxGeometry(4.2, 0.06, 3.0), [0, 0.53, 0], { dark: true });
  for (let i = 0; i < 9; i++) {
    const z = -1.6 + i * 0.4;
    p.add(new THREE.BoxGeometry(0.28, 0.34, 0.07), [-2.32, 0.67, z]);
    p.add(new THREE.BoxGeometry(0.28, 0.34, 0.07), [2.32, 0.67, z]);
  }
  for (const [x, z] of [[-2.2, -1.6], [2.2, -1.6], [-2.2, 1.6], [2.2, 1.6]]) p.add(new THREE.CylinderGeometry(0.16, 0.2, 0.22, 16), [x, -0.11, z]);
  for (let i = 0; i < 4; i++) p.add(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 14), [-1.2 + i * 0.8, 0.25, 1.95], { rot: [Math.PI / 2, 0, 0], dark: true });
  p.height = 0.56;
  return p;
}

function buildData() {
  const p = makePart("data");
  p.add(new THREE.BoxGeometry(4, 0.14, 3), [0, 0.07, 0]);
  for (let i = 0; i < 3; i++) {
    p.add(new THREE.CylinderGeometry(1.0, 1.0, 0.26, 48), [-0.55, 0.14 + 0.13 + i * 0.32, 0], { angle: 40 });
  }
  for (let i = 0; i < 2; i++) p.add(new THREE.CylinderGeometry(0.5, 0.5, 0.22, 36), [1.3, 0.14 + 0.11 + i * 0.27, -0.55], { angle: 40, dark: i === 1 });
  p.add(new THREE.BoxGeometry(0.9, 0.36, 0.7), [1.3, 0.32, 0.85]);
  for (let i = 0; i < 4; i++) p.add(new THREE.BoxGeometry(0.7, 0.03, 0.04), [1.3, 0.22 + i * 0.07, 1.21], { dark: true });
  p.height = 1.1;
  return p;
}

function buildAgent() {
  const p = makePart("agent");
  p.add(new THREE.BoxGeometry(4, 0.14, 3), [0, 0.07, 0]);
  p.add(new THREE.CylinderGeometry(0.5, 0.62, 0.72, 6), [0, 0.5, 0], { angle: 20 });
  p.add(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 24), [0, 0.93, 0], { dark: true, angle: 40 });
  const ring = p.add(new THREE.TorusGeometry(1.12, 0.05, 8, 64), [0, 0.42, 0], { rot: [Math.PI / 2, 0, 0], angle: 80 });
  ring.userData.ring = true;
  const modules = [];
  const shapes = [
    () => new THREE.BoxGeometry(0.5, 0.42, 0.5),
    () => new THREE.CylinderGeometry(0.26, 0.26, 0.42, 6),
    () => new THREE.BoxGeometry(0.46, 0.5, 0.36),
    () => new THREE.OctahedronGeometry(0.3, 0),
    () => new THREE.CylinderGeometry(0.28, 0.22, 0.3, 20),
  ];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * (Math.PI * 2 / 5) + Math.PI / 5;
    const holder = new THREE.Group();
    holder.userData.angle = a;
    holder.position.set(Math.cos(a) * 1.12, 0.42, Math.sin(a) * 1.12);
    p.group.add(holder);
    p.add(shapes[i](), [0, i === 3 ? 0.1 : 0.06, 0], { parent: holder, angle: 20 });
    if (i === 2) for (let k = 0; k < 3; k++) p.add(new THREE.BoxGeometry(0.5, 0.03, 0.4), [0, -0.1 + k * 0.14, 0], { parent: holder, dark: true });
    const spoke = p.add(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), [0, 0.42, 0], { dark: true });
    spoke.userData.spokeFor = holder;
    modules.push(holder);
  }
  p.modules = modules;
  p.height = 1.0;
  return p;
}

function buildApi() {
  const p = makePart("api");
  p.add(new THREE.BoxGeometry(4, 0.14, 3), [0, 0.07, 0]);
  p.add(new THREE.BoxGeometry(3.4, 0.3, 0.42), [0, 0.29, -1.1]);
  for (let i = 0; i < 6; i++) p.add(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 20), [-1.5 + i * 0.6, 0.31, 1.05], { angle: 40 });
  for (let i = 0; i < 6; i++) p.add(new THREE.CylinderGeometry(0.07, 0.07, 0.36, 10), [-1.5 + i * 0.6, 0.36, 1.05], { dark: true, angle: 40 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) p.add(new THREE.BoxGeometry(0.08, 0.2, 0.08), [-1.4 + c * 0.4, 0.24, -0.4 + r * 0.38], { dark: true });
  p.add(new THREE.BoxGeometry(0.9, 0.34, 0.9), [1.3, 0.31, 0.0]);
  p.height = 0.48;
  return p;
}

function buildUi() {
  const p = makePart("ui");
  p.add(new THREE.BoxGeometry(4.3, 0.18, 3.2), [0, 0.09, 0]);
  p.add(new THREE.BoxGeometry(3.9, 0.04, 2.8), [0, 0.2, 0], { dark: true });
  p.add(new THREE.BoxGeometry(1.1, 0.1, 2.5), [-1.3, 0.27, 0]);
  for (let i = 0; i < 4; i++) p.add(new THREE.BoxGeometry(i % 2 ? 0.7 : 0.55, 0.04, 0.28), [i % 2 ? -1.12 : -1.45, 0.34, -0.9 + i * 0.5], { dark: i % 2 === 0 });
  for (let c = 0; c < 3; c++) {
    p.add(new THREE.BoxGeometry(0.6, 0.05, 1.5), [-0.15 + c * 0.72, 0.245, -0.45]);
    for (let k = 0; k < 3 - (c % 2); k++) p.add(new THREE.BoxGeometry(0.48, 0.08, 0.3), [-0.15 + c * 0.72, 0.31, -1.0 + k * 0.4], { dark: k === 0 });
  }
  for (let r = 0; r < 3; r++) p.add(new THREE.BoxGeometry(0.6 + r * 0.45, 0.07, 0.16), [-0.45 + 0.35 + r * 0.22, 0.26, 0.6 + r * 0.24]);
  p.height = 0.36;
  return p;
}

export function createAssembly({ parts, state, on, selectPart, hoverPart, reducedMotion }) {
  const canvas = document.getElementById("scene");
  if (reducedMotion) document.getElementById("hint").textContent = "Drag to rotate. Click a part.";
  const viewport = document.getElementById("viewport");
  const svg = document.getElementById("callouts");
  const slider = document.getElementById("explode");
  const track = document.getElementById("assembly");

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a98c8, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.3);
  sun.position.set(-4, 10, 7);
  scene.add(sun);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const target = new THREE.Vector3(0, 4.2, 0);
  camera.position.set(14, 4.2 + 10.5, 14);
  camera.lookAt(target);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(target);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.7;
  controls.minPolarAngle = 0.45;
  controls.maxPolarAngle = 1.45;
  controls.autoRotate = !reducedMotion;
  controls.autoRotateSpeed = 0.35;
  canvas.style.touchAction = "pan-y";

  const builders = { infra: buildInfra, data: buildData, agent: buildAgent, api: buildApi, ui: buildUi };
  const order = ["infra", "data", "agent", "api", "ui"];
  const P = {};
  let y = 0;
  for (const id of order) {
    const part = builders[id]();
    part.closedY = y;
    y += part.height;
    part.info = parts.find((d) => d.id === id);
    P[id] = part;
    scene.add(part.group);
  }
  const GAP = 1.55;
  order.forEach((id, i) => (P[id].openY = P[id].closedY + i * GAP));

  const centerGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 12, 0)]);
  const centerLine = new THREE.Line(centerGeo, new THREE.LineDashedMaterial({ color: INK, dashSize: 0.5, gapSize: 0.12, transparent: true, opacity: 0.55 }));
  centerLine.computeLineDistances();
  scene.add(centerLine);

  const allMeshes = Object.values(P).flatMap((p) => p.meshes);
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  let explode = reducedMotion ? 0.85 : 0;
  let explodeShown = explode;
  const loadStart = performance.now();
  let lastInteraction = performance.now();

  function scrollProgress() {
    const r = track.getBoundingClientRect();
    const range = track.offsetHeight - innerHeight;
    return range > 0 ? clamp(-r.top / range) : 0;
  }
  const P0 = 0.04, P1 = 0.62;
  function readScroll() {
    if (reducedMotion) return;
    explode = clamp((scrollProgress() - P0) / (P1 - P0));
    slider.value = String(Math.round(explode * 100));
  }
  addEventListener("scroll", readScroll, { passive: true });
  slider.addEventListener("input", () => {
    const v = Number(slider.value) / 100;
    const range = track.offsetHeight - innerHeight;
    const top = track.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (P0 + v * (P1 - P0)) * range, behavior: "auto" });
    explode = v;
  });
  readScroll();

  function resize() {
    const w = viewport.clientWidth;
    const h = viewport.clientHeight;
    renderer.setSize(w, h, false);
    camera.userData.w = w;
    camera.userData.h = h;
  }
  addEventListener("resize", resize);
  resize();

  function frameCamera(e) {
    const w = camera.userData.w, h = camera.userData.h;
    const reserve = THREE.MathUtils.lerp(90, 236, clamp(e * 1.6));
    const usableW = w - reserve;
    const usableH = h - 150;
    const objW = THREE.MathUtils.lerp(7.8, 8.4, e);
    const objH = THREE.MathUtils.lerp(6.8, 13.4, e);
    const upp = Math.max(objW / usableW, objH / usableH);
    const offX = (THREE.MathUtils.lerp(45, 30, e) + usableW / 2) - w / 2;
    const offY = (16 + usableH / 2) - h / 2;
    camera.left = (-w / 2 - offX) * upp;
    camera.right = (w / 2 - offX) * upp;
    camera.top = (h / 2 + offY) * upp;
    camera.bottom = (-h / 2 + offY) * upp;
    camera.updateProjectionMatrix();
    const stackTop = P.ui.openY * e + P.ui.closedY * (1 - e) + P.ui.height;
    const cy = stackTop / 2 - 0.25;
    const d = cy - controls.target.y;
    controls.target.y += d;
    camera.position.y += d;
  }

  function applyPose(t) {
    const e = smooth(explodeShown);
    order.forEach((id, i) => {
      const part = P[id];
      let yy = THREE.MathUtils.lerp(part.closedY, part.openY, e);
      if (!reducedMotion) {
        const k = clamp((t - loadStart - 150 - i * 110) / 900);
        yy += (1 - easeOutCubic(k)) * (3.2 + i * 0.6);
        part.group.visible = k > 0;
        yy += Math.sin(t / 1400 + i * 0.9) * 0.025 * e;
      }
      part.group.position.y = yy;
    });
    const ag = P.agent;
    for (const holder of ag.modules) {
      const r = 1.12 + 0.55 * e;
      holder.position.x = Math.cos(holder.userData.angle) * r;
      holder.position.z = Math.sin(holder.userData.angle) * r;
    }
    for (const m of ag.meshes) {
      const h = m.userData.spokeFor;
      if (!h) continue;
      const len = Math.hypot(h.position.x, h.position.z);
      m.scale.y = len;
      m.position.set(h.position.x / 2, 0.42, h.position.z / 2);
      m.rotation.set(0, 0, 0);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(h.position.x, 0, h.position.z).normalize());
    }
    const ring = ag.meshes.find((m) => m.userData.ring);
    const s = (1.12 + 0.55 * e) / 1.12;
    ring.scale.set(s, s, 1);
    const top = P.ui.group.position.y + P.ui.height + 1.0;
    const pos = centerGeo.attributes.position;
    pos.setY(0, -0.9);
    pos.setY(1, top);
    pos.needsUpdate = true;
    centerLine.computeLineDistances();
  }

  function paint() {
    const sel = state.selected, hov = state.hovered;
    for (const id of order) {
      const part = P[id];
      const isSel = sel === id;
      const ghost = sel && !isSel;
      for (const m of part.meshes) {
        const base = m.material.userData.base;
        const c = isSel ? (base.equals(BODY_DARK) ? new THREE.Color("#d9d22a") : HI) : hov === id ? HOT : base;
        m.material.color.copy(c);
        m.material.opacity = ghost ? 0.28 : 1;
        m.material.depthWrite = !ghost;
      }
      for (const l of part.lines) l.material.opacity = ghost ? 0.22 : 1;
    }
  }
  on("select", (id) => {
    paint();
    if (id && explode < 0.45 && !reducedMotion) {
      const range = track.offsetHeight - innerHeight;
      const top = track.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + (P0 + 0.85 * (P1 - P0)) * range, behavior: "smooth" });
    }
  });
  on("hover", paint);

  let down = null;
  canvas.addEventListener("pointerdown", (ev) => {
    down = { x: ev.clientX, y: ev.clientY };
    canvas.classList.add("dragging");
    lastInteraction = performance.now();
    controls.autoRotate = false;
  });
  addEventListener("pointerup", (ev) => {
    canvas.classList.remove("dragging");
    if (!down) return;
    const moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y);
    down = null;
    if (moved > 5 || ev.target !== canvas) return;
    const id = pick(ev);
    selectPart(id ?? null);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (down) return;
    const id = pick(ev);
    canvas.classList.toggle("over-part", !!id);
    hoverPart(id);
  });
  canvas.addEventListener("pointerleave", () => hoverPart(null));

  function pick(ev) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(allMeshes, false)[0];
    return hit ? hit.object.userData.partId : null;
  }

  const v = new THREE.Vector3();
  const project = (x, yy, z, w, h) => {
    v.set(x, yy, z).project(camera);
    return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h };
  };

  const svgEl = (tag, attrs) => {
    const n = document.createElementNS(SVGNS, tag);
    for (const [k, val] of Object.entries(attrs)) n.setAttribute(k, val);
    return n;
  };
  const labels = {};
  const dimG = svgEl("g", {});
  svg.append(dimG);
  const dimLine = svgEl("path", { class: "dimline" });
  const extTop = svgEl("line", { class: "ext" });
  const extBot = svgEl("line", { class: "ext" });
  const dimText = svgEl("text", { class: "dimtext" });
  dimText.textContent = "End to end: 5 years, backend to UI";
  dimG.append(extTop, extBot, dimLine, dimText);
  const modTags = svgEl("g", {});
  svg.append(modTags);
  const modLabels = (P.agent.info.modules || []).map((name) => {
    const g = svgEl("g", {});
    const t = svgEl("text", { class: "c-fig", "text-anchor": "middle" });
    t.textContent = name;
    const bg = svgEl("rect", { fill: "#e6e8e4", stroke: "#24206b", "stroke-width": "0.75", rx: "0" });
    g.append(bg, t);
    modTags.append(g);
    return { g, t, bg };
  });

  for (const id of order) {
    const info = P[id].info;
    const g = svgEl("g", { "data-part": id });
    const leader = svgEl("path", { class: "leader" });
    const dot = svgEl("circle", { class: "dot", r: "2.5" });
    const balloon = svgEl("circle", { class: "balloon", r: "13" });
    const n = svgEl("text", { class: "balloon-n" });
    n.textContent = String(info.no);
    const name = svgEl("text", { class: "c-name" });
    name.textContent = info.name;
    const fig = svgEl("text", { class: "c-fig" });
    fig.textContent = info.callout;
    const hit = svgEl("rect", { class: "hit", fill: "transparent", width: "190", height: "40" });
    hit.addEventListener("click", () => selectPart(id));
    hit.addEventListener("mouseenter", () => hoverPart(id));
    hit.addEventListener("mouseleave", () => hoverPart(null));
    g.append(leader, dot, balloon, n, name, fig, hit);
    svg.append(g);
    labels[id] = { g, leader, dot, balloon, n, name, fig, hit };
  }

  function drawCallouts() {
    const w = camera.userData.w, h = camera.userData.h;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const e = smooth(explodeShown);
    const alpha = clamp((explodeShown - 0.18) / 0.3);
    const labelX = w - 196;
    const anchors = [];
    let minX = Infinity, minTopY = 0, maxBotY = 0;
    for (const id of order) {
      const part = P[id];
      const gy = part.group.position.y;
      const yTop = gy + (id === "data" ? 0.14 : id === "agent" ? 0.14 : id === "infra" ? 0.5 : id === "ui" ? 0.18 : 0.14);
      const hw = id === "infra" ? 2.5 : id === "ui" ? 2.15 : 2;
      const hd = id === "infra" ? 1.9 : id === "ui" ? 1.6 : 1.5;
      let best = null;
      for (const [cx, cz] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) {
        const s = project(cx, yTop - 0.05, cz, w, h);
        if (!best || s.x > best.x) best = s;
        minX = Math.min(minX, s.x);
      }
      anchors.push({ id, ...best });
    }
    const topPt = project(0, P.ui.group.position.y + P.ui.height, 0, w, h);
    const botPt = project(0, P.infra.group.position.y, 0, w, h);
    const sorted = [...anchors].sort((a, b) => a.y - b.y);
    let prevY = -Infinity;
    for (const a of sorted) {
      a.ly = Math.max(a.y, prevY + 50);
      prevY = a.ly;
    }
    const over = prevY - (h - 110);
    if (over > 0) sorted.forEach((a) => (a.ly -= over));
    for (const a of anchors) {
      const L = labels[a.id];
      const sel = state.selected === a.id || state.hovered === a.id;
      L.g.classList.toggle("sel", sel);
      L.g.style.opacity = String(state.selected && state.selected !== a.id ? alpha * 0.45 : alpha);
      L.g.style.display = alpha < 0.01 ? "none" : "";
      const bx = labelX;
      const elbowX = bx - 40;
      L.leader.setAttribute("d", `M${a.x.toFixed(1)},${a.y.toFixed(1)} L${elbowX.toFixed(1)},${a.ly.toFixed(1)} L${(bx - 13).toFixed(1)},${a.ly.toFixed(1)}`);
      L.dot.setAttribute("cx", a.x.toFixed(1));
      L.dot.setAttribute("cy", a.y.toFixed(1));
      L.balloon.setAttribute("cx", bx);
      L.balloon.setAttribute("cy", a.ly.toFixed(1));
      L.n.setAttribute("x", bx);
      L.n.setAttribute("y", a.ly.toFixed(1));
      L.name.setAttribute("x", bx + 20);
      L.name.setAttribute("y", (a.ly - 2).toFixed(1));
      L.fig.setAttribute("x", bx + 20);
      L.fig.setAttribute("y", (a.ly + 13).toFixed(1));
      L.hit.setAttribute("x", bx - 14);
      L.hit.setAttribute("y", (a.ly - 18).toFixed(1));
    }
    const dx = Math.max(28, minX - 46);
    dimG.style.opacity = String(alpha);
    dimLine.setAttribute("d", `M${dx},${topPt.y} L${dx},${botPt.y} M${dx - 4},${topPt.y + 9} L${dx},${topPt.y} L${dx + 4},${topPt.y + 9} M${dx - 4},${botPt.y - 9} L${dx},${botPt.y} L${dx + 4},${botPt.y - 9}`);
    extTop.setAttribute("x1", dx - 8); extTop.setAttribute("x2", topPt.x); extTop.setAttribute("y1", topPt.y); extTop.setAttribute("y2", topPt.y);
    extBot.setAttribute("x1", dx - 8); extBot.setAttribute("x2", botPt.x); extBot.setAttribute("y1", botPt.y); extBot.setAttribute("y2", botPt.y);
    const my = (topPt.y + botPt.y) / 2;
    dimText.setAttribute("transform", `translate(${dx - 8},${my}) rotate(-90)`);

    const showMods = state.selected === "agent" && e > 0.4;
    modTags.style.display = showMods ? "" : "none";
    if (showMods) {
      const wp = new THREE.Vector3();
      P.agent.modules.forEach((holder, i) => {
        holder.getWorldPosition(wp);
        const s = project(wp.x, wp.y + 0.55, wp.z, w, h);
        const m = modLabels[i];
        m.t.setAttribute("x", s.x);
        m.t.setAttribute("y", s.y);
        const tw = m.t.getComputedTextLength() + 10;
        m.bg.setAttribute("x", s.x - tw / 2);
        m.bg.setAttribute("y", s.y - 13);
        m.bg.setAttribute("width", tw);
        m.bg.setAttribute("height", 18);
      });
    }
  }

  function tick(t) {
    explodeShown += (explode - explodeShown) * (reducedMotion ? 1 : 0.12);
    if (!reducedMotion && !controls.autoRotate && t - lastInteraction > 5000 && !down) controls.autoRotate = true;
    applyPose(t);
    frameCamera(smooth(explodeShown));
    controls.update();
    renderer.render(scene, camera);
    drawCallouts();
    requestAnimationFrame(tick);
  }
  paint();
  requestAnimationFrame(tick);

  window.__assembly = { get explode() { return explodeShown; }, get azimuth() { return controls.getAzimuthalAngle(); }, project: (id) => {
    const w = camera.userData.w, h = camera.userData.h;
    const g = P[id].group;
    const s = project(0, g.position.y + P[id].height / 2, 0, w, h);
    const r = canvas.getBoundingClientRect();
    return { x: r.left + s.x, y: r.top + s.y };
  } };
}
