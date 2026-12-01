import { W, D, T0, T1, TODAY, xOf, tOf, monthLabel, PEAKS, peakById, FREELANCE, STEP_TIME, SURVEY } from "./data.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const body = document.body;
const steps = [...document.querySelectorAll("[data-step]")];
const stepIds = steps.map((el) => el.dataset.step);
const SVGNS = "http://www.w3.org/2000/svg";

const svgEl = (tag, attrs = {}, parent) => {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (parent) parent.appendChild(el);
  return el;
};

function jumpTo(id) {
  const el = document.querySelector(`[data-step="${id}"]`);
  if (!el) return;
  const top = el.getBoundingClientRect().top + scrollY;
  const pad = body.classList.contains("static") ? 72 : 0;
  scrollTo({ top: id === "overview" ? 0 : top - pad, behavior: reduced ? "auto" : "smooth" });
}

function buildProfile(host, { compact = true } = {}) {
  host.textContent = "";
  const w = Math.max(host.clientWidth, 300);
  const h = Math.max(host.clientHeight, 80);
  const svg = svgEl("svg", { viewBox: `0 0 ${w} ${h}`, role: "group", "aria-label": "Route profile: roles by date, height is months in the role" }, host);
  const padL = 22, padR = 22;
  const px = (t) => padL + ((t - T0) / (T1 - T0)) * (w - padL - padR);
  const base = h - 24;
  const top = compact ? 36 : 48;
  const hOf = (m) => (m / 25) * (base - top);

  const hatch = svgEl("g", { class: "pf-hatch" }, svg);
  for (let x = px(TODAY) + 4; x < w; x += 7) svgEl("line", { x1: x, y1: base, x2: x + 10, y2: base - 14 }, hatch);

  for (let y = 2022; y <= 2027; y++) {
    const x = px((y - 2021) * 12);
    svgEl("line", { x1: x, y1: 8, x2: x, y2: base, class: "pf-grid" }, svg);
    svgEl("line", { x1: x, y1: base, x2: x, y2: base + 5, class: "pf-tick" }, svg);
    const t = svgEl("text", { x: x + 4, y: base + 16, class: "pf-year" }, svg);
    t.textContent = y;
  }
  svgEl("line", { x1: padL - 8, y1: base, x2: w - 4, y2: base, class: "pf-axis" }, svg);
  svgEl("line", { x1: px(TODAY), y1: 6, x2: px(TODAY), y2: base, class: "pf-today" }, svg);
  const tl = svgEl("text", { x: px(TODAY) + 5, y: 16, class: "pf-today-l" }, svg);
  tl.textContent = "Nov 2026";

  const groups = {};
  const focusable = (g, id, label) => {
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", label);
    g.dataset.jump = id;
    g.addEventListener("click", () => jumpTo(id));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); jumpTo(id); } });
    groups[id] = g;
  };

  const free = svgEl("g", { class: "pf-free" }, svg);
  svgEl("rect", { x: px(FREELANCE.start), y: base - 12, width: px(FREELANCE.end) - px(FREELANCE.start), height: 14, class: "pf-hit" }, free);
  svgEl("line", { x1: px(FREELANCE.start), y1: base - 3, x2: px(FREELANCE.end), y2: base - 3, class: "trail" }, free);
  svgEl("line", { x1: px(FREELANCE.start), y1: base - 3, x2: px(FREELANCE.end), y2: base - 3, class: "dash" }, free);
  const ft = svgEl("text", { x: px(FREELANCE.start) + 10, y: base - 9 }, free);
  ft.textContent = "Freelance";
  focusable(free, "freelance", "Freelance, Nov 2021 to present");

  const order = ["xbooker", "helloscribe", "tambi", "sequesto", "inkphase", "next"];
  for (const id of order) {
    const p = peakById[id];
    const xs = px(p.start), xe = px(p.end), xm = (xs + xe) / 2;
    const ph = p.next ? hOf(12) : Math.max(hOf(p.months), 5);
    const y = base - ph;
    const spread = Math.max(xm - xs, 8);
    const g = svgEl("g", { class: `pf-peak${p.side ? " side" : ""}${p.next ? " next" : ""}` }, svg);
    const d = `M${xm - spread - 6},${base} C${xm - spread * 0.45},${base} ${xm - spread * 0.32},${y} ${xm},${y} C${xm + spread * 0.32},${y} ${xm + spread * 0.45},${base} ${xm + spread + 6},${base} Z`;
    svgEl("path", { d, class: "body" }, g);
    const nm = svgEl("text", { x: xm, y: y - (p.months !== null ? 18 : 6), "text-anchor": "middle", class: "pf-name" }, g);
    nm.textContent = p.side ? "Inkphase" : p.name;
    if (p.months !== null) {
      const mo = svgEl("text", { x: xm, y: y - 5, "text-anchor": "middle", class: "pf-mo" }, g);
      mo.textContent = `${p.months} mo`;
    }
    focusable(g, id, `${p.name}${p.months !== null ? `, ${p.months} months` : ", next summit"}`);
  }

  const st = svgEl("g", { class: "pf-start" }, svg);
  svgEl("rect", { x: px(FREELANCE.start) - 10, y: base - 30, width: 26, height: 40, class: "pf-hit" }, st);
  svgEl("circle", { cx: px(FREELANCE.start), cy: base, r: 5 }, st);
  svgEl("path", { d: `M${px(FREELANCE.start)},${base - 5} v-20 l12,5 l-12,5 z` }, st);
  focusable(st, "trailhead", "Trailhead, Dhaka 2021");

  const cursor = svgEl("line", { x1: 0, y1: 6, x2: 0, y2: base, class: "pf-cursor", opacity: 0 }, svg);
  return { groups, cursor, px };
}

const profileHost = document.getElementById("profile");
let profile = buildProfile(profileHost);
let fallback = null;

const glOk = (() => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
})();

let relief = null;
if (glOk) {
  try {
    const THREE = await import("three");
    relief = createRelief(THREE);
  } catch (err) {
    console.warn("Relief model unavailable", err);
    relief = null;
  }
}
if (!relief) {
  body.classList.add("no-webgl");
  fallback = buildProfile(document.getElementById("fallback-map"), { compact: false });
}
if (reduced || !relief) body.classList.add("static");

document.querySelectorAll("[data-jump]").forEach((el) => {
  if (el.closest("svg")) return;
  el.addEventListener("click", () => jumpTo(el.dataset.jump));
});

const navLinks = [...document.querySelectorAll(".topbar nav a")];
let anchors = [];
function measure() {
  anchors = steps.map((el, i) => (i === 0 ? 0 : el.getBoundingClientRect().top + scrollY - innerHeight * 0.1));
}

function scrollState() {
  const y = scrollY;
  let i = anchors.length - 1;
  for (let k = 0; k < anchors.length - 1; k++) {
    if (y < anchors[k + 1]) { i = k; break; }
  }
  if (i === anchors.length - 1) return { i, j: i, f: 0 };
  const span = anchors[i + 1] - anchors[i];
  const hold = span * 0.42;
  let f = (y - anchors[i] - hold) / Math.max(span - hold, 1);
  f = Math.min(1, Math.max(0, f));
  f = f * f * (3 - 2 * f);
  return { i, j: i + 1, f };
}

let activeId = null;
function setActive(id, state) {
  if (id !== activeId) {
    activeId = id;
    body.dataset.active = id;
    for (const [gid, g] of Object.entries(profile.groups)) g.classList.toggle("on", gid === id);
    const navTarget = { overview: null, survey: "#survey", kit: "#kit", logbook: "#logbook", basecamp: "#basecamp" }[id] ?? "#route";
    navLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === navTarget));
    body.classList.toggle("show-bench", id === "survey");
    if (relief) relief.setActive(id);
  }
  const ti = STEP_TIME[stepIds[state.i]], tj = STEP_TIME[stepIds[state.j]];
  let t = null;
  if (ti != null && tj != null) t = ti + (tj - ti) * state.f;
  else if (ti != null && state.f < 0.5) t = ti;
  else if (tj != null && state.f >= 0.5) t = tj;
  if (t == null) profile.cursor.setAttribute("opacity", 0);
  else {
    const x = profile.px(t);
    profile.cursor.setAttribute("x1", x);
    profile.cursor.setAttribute("x2", x);
    profile.cursor.setAttribute("opacity", 1);
  }
}

function onScroll() {
  const s = scrollState();
  const id = stepIds[s.f < 0.5 ? s.i : s.j];
  setActive(id, s);
  if (relief) relief.setScroll(stepIds[s.i], stepIds[s.j], s.f);
}

addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", () => {
  profile = buildProfile(profileHost);
  if (fallback) fallback = buildProfile(document.getElementById("fallback-map"), { compact: false });
  activeId = null;
  measure();
  if (relief) relief.resize();
  onScroll();
});
document.fonts?.ready.then(() => { measure(); onScroll(); });
measure();
onScroll();

function createRelief(THREE) {
  THREE.ColorManagement.enabled = false;
  const canvas = document.getElementById("relief");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const C = (hex) => new THREE.Color(hex);
  const PAPER = 0xeceee7;
  renderer.setClearColor(PAPER, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 3000);

  const NX = 420, NZ = 198;
  const BASE = -7;

  const hash = (i, j) => {
    let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y, o = 5) => {
    let s = 0, a = 0.5, f = 1, n = 0;
    for (let k = 0; k < o; k++) { s += a * vnoise(x * f, y * f); n += a; a *= 0.5; f *= 2.03; }
    return s / n;
  };
  const ridged = (x, y) => {
    let s = 0, a = 0.5, f = 1, n = 0;
    for (let k = 0; k < 5; k++) { const r = 1 - Math.abs(vnoise(x * f, y * f) * 2 - 1); s += a * r * r; n += a; a *= 0.5; f *= 2.1; }
    return s / n;
  };

  const heightRaw = (x, z) => {
    const wx = x + 14 * (fbm(x * 0.022 + 11, z * 0.022 + 3, 3) - 0.5);
    const wz = z + 14 * (fbm(x * 0.022 + 5, z * 0.022 + 17, 3) - 0.5);
    let h = 4.2 * fbm(wx * 0.032, wz * 0.032) - 0.6;
    const front = Math.min(1, Math.max(0, (z - 16) / 22));
    h -= 1.8 * front * front;
    let infl = 0;
    for (const p of PEAKS) {
      const dx = (wx - p.x) / p.sx, dz = (wz - p.z) / p.sz;
      const r2 = dx * dx + dz * dz;
      const g = Math.exp(-r2 * 0.9) * 0.8 + Math.exp(-Math.sqrt(r2) * 1.7) * 0.2;
      h += p.H * g;
      infl = Math.max(infl, g * Math.min(1, p.H / 10));
    }
    const r = ridged(wx * 0.075, wz * 0.075);
    h += (infl * 9 + 1.1) * (r - 0.45);
    return h;
  };

  const grid = new Float32Array((NX + 1) * (NZ + 1));
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) grid[j * (NX + 1) + i] = heightRaw(-W / 2 + (i * W) / NX, -D / 2 + (j * D) / NZ);
  const heightAt = (x, z) => {
    const fx = Math.min(NX - 1e-4, Math.max(0, ((x + W / 2) / W) * NX));
    const fz = Math.min(NZ - 1e-4, Math.max(0, ((z + D / 2) / D) * NZ));
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const r = NX + 1;
    const a = grid[j * r + i], b = grid[j * r + i + 1], c = grid[(j + 1) * r + i], d = grid[(j + 1) * r + i + 1];
    return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
  };
  const summit = (p) => {
    let best = { x: p.x, z: p.z, y: -Infinity };
    for (let dx = -6; dx <= 6; dx += 1) for (let dz = -6; dz <= 6; dz += 1) {
      const y = heightAt(p.x + dx, p.z + dz);
      if (y > best.y) best = { x: p.x + dx, z: p.z + dz, y };
    }
    return best;
  };
  const SUM = Object.fromEntries(PEAKS.map((p) => [p.id, summit(p)]));

  const geo = new THREE.PlaneGeometry(W, D, NX, NZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let k = 0; k < pos.count; k++) {
    const i = k % (NX + 1), j = Math.floor(k / (NX + 1));
    pos.setY(k, grid[j * (NX + 1) + i]);
    pos.setZ(k, -D / 2 + (j * D) / NZ);
  }
  geo.computeVertexNormals();

  const uniforms = {
    uLight: { value: new THREE.Vector3(-0.75, 0.95, -0.25).normalize() },
    uTodayX: { value: xOf(TODAY) },
    uHoverX: { value: -999 },
    uHover: { value: 0 },
    uT0: { value: T0 },
    uMPU: { value: (T1 - T0) / W },
    cLow: { value: C(0xb9c69f) },
    cMid: { value: C(0xdcd6b2) },
    cHigh: { value: C(0xf3f1ea) },
    cShadow: { value: C(0x55617d) },
    cContour: { value: C(0x8f5a33) },
    cPaper: { value: C(0xf1f1ec) },
    cInk: { value: C(0x1f2a30) },
    cTrail: { value: C(0xcf1f2d) },
  };

  const terrainMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 vPos; varying vec3 vN;
      void main(){ vPos = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      uniform vec3 uLight; uniform float uTodayX; uniform float uHoverX; uniform float uHover; uniform float uT0; uniform float uMPU;
      uniform vec3 cLow; uniform vec3 cMid; uniform vec3 cHigh; uniform vec3 cShadow; uniform vec3 cContour; uniform vec3 cPaper; uniform vec3 cInk; uniform vec3 cTrail;
      varying vec3 vPos; varying vec3 vN;
      float iso(float v, float px){ float d = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 1e-5); return 1.0 - smoothstep(px - 0.5, px + 0.5, d); }
      float vline(float x, float at, float px){ float d = abs(x - at) / max(fwidth(x), 1e-5); return 1.0 - smoothstep(px - 0.5, px + 0.5, d); }
      void main(){
        vec3 n = normalize(vN);
        float h = vPos.y;
        float e = clamp((h + 1.0) / 26.0, 0.0, 1.0);
        vec3 tint = mix(cLow, cMid, smoothstep(0.04, 0.42, e));
        tint = mix(tint, cHigh, smoothstep(0.42, 0.9, e));
        float lam = dot(n, uLight);
        vec3 lit = tint * (0.94 + 0.12 * clamp(lam, 0.0, 1.0));
        vec3 shade = mix(tint * 0.92, cShadow, 0.5);
        vec3 col = mix(shade, lit, smoothstep(-0.25, 0.8, lam));
        col = mix(col, col * vec3(1.03, 1.01, 0.96), smoothstep(0.3, 0.9, lam));
        float uns = smoothstep(uTodayX - 0.3, uTodayX + 0.3, vPos.x);
        vec3 paperCol = cPaper * (0.9 + 0.1 * smoothstep(-0.3, 0.8, lam));
        col = mix(col, paperCol, uns);
        float c1 = iso(h / 1.0, 0.55);
        float c5 = iso(h / 5.0, 1.05);
        float dash = step(0.42, fract((vPos.x * 0.7 + vPos.z * 0.45)));
        float con = mix(max(c1 * 0.32, c5 * 0.78), max(c1 * 0.45, c5 * 0.8) * dash, uns);
        col = mix(col, cContour, con);
        float months = (vPos.x + ${(W / 2).toFixed(1)}) * uMPU + uT0;
        float yr = iso(months / 12.0, 0.5) * (1.0 - uns);
        col = mix(col, cInk, yr * 0.16);
        col = mix(col, cInk, vline(vPos.x, uTodayX, 0.75) * 0.75);
        col = mix(col, cTrail, vline(vPos.x, uHoverX, 0.9) * uHover);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    extensions: { derivatives: true },
  });
  scene.add(new THREE.Mesh(geo, terrainMat));

  const wallPos = [];
  const edge = (pts) => {
    for (let k = 0; k < pts.length - 1; k++) {
      const [x1, z1] = pts[k], [x2, z2] = pts[k + 1];
      const h1 = heightAt(x1, z1), h2 = heightAt(x2, z2);
      wallPos.push(x1, h1, z1, x1, BASE, z1, x2, BASE, z2, x1, h1, z1, x2, BASE, z2, x2, h2, z2);
    }
  };
  const along = (n, f) => Array.from({ length: n + 1 }, (_, k) => f(k / n));
  edge(along(NX, (s) => [-W / 2 + s * W, D / 2]));
  edge(along(NX, (s) => [-W / 2 + s * W, -D / 2]));
  edge(along(NZ, (s) => [-W / 2, -D / 2 + s * D]));
  edge(along(NZ, (s) => [W / 2, -D / 2 + s * D]));
  const wallGeo = new THREE.BufferGeometry();
  wallGeo.setAttribute("position", new THREE.Float32BufferAttribute(wallPos, 3));
  wallGeo.computeVertexNormals();
  const wallMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { cA: { value: C(0xd9d0b9) }, cB: { value: C(0xb7aa8c) }, cL: { value: C(0x8f5a33) }, uTodayX: uniforms.uTodayX, cPaper: uniforms.cPaper },
    vertexShader: `varying vec3 vPos; varying vec3 vN; void main(){ vPos = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 cA; uniform vec3 cB; uniform vec3 cL; uniform float uTodayX; uniform vec3 cPaper;
      varying vec3 vPos; varying vec3 vN;
      float iso(float v, float px){ float d = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 1e-5); return 1.0 - smoothstep(px - 0.5, px + 0.5, d); }
      void main(){
        float side = abs(normalize(vN).x);
        vec3 col = mix(cA, cB, side * 0.8);
        col = mix(col, cB * 0.85, smoothstep(${(BASE + 2).toFixed(1)}, ${BASE.toFixed(1)}, vPos.y));
        float band = iso((vPos.y - ${BASE.toFixed(1)}) / 1.0, 0.5) * 0.28 + iso((vPos.y - ${BASE.toFixed(1)}) / 5.0, 0.9) * 0.4;
        col = mix(col, cL, band);
        col = mix(col, mix(cPaper, cA, 0.4), step(uTodayX, vPos.x) * 0.7);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    extensions: { derivatives: true },
  });
  scene.add(new THREE.Mesh(wallGeo, wallMat));

  const sh = document.createElement("canvas");
  sh.width = 512; sh.height = 256;
  const sctx = sh.getContext("2d");
  sctx.filter = "blur(18px)";
  sctx.fillStyle = "rgba(40,50,60,0.38)";
  sctx.fillRect(70, 52, 380, 170);
  const shTex = new THREE.CanvasTexture(sh);
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.6, D * 2.2), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(6, BASE - 0.05, 10);
  scene.add(shadowPlane);

  const trailMat = (a, b, todayU = 2) => new THREE.ShaderMaterial({
    uniforms: { uLen: { value: 1 }, uProg: { value: 1 }, uTodayU: { value: todayU }, cA: { value: C(a) }, cB: { value: C(b) }, cPaper: uniforms.cPaper },
    vertexShader: `varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uLen; uniform float uProg; uniform float uTodayU; uniform vec3 cA; uniform vec3 cB; uniform vec3 cPaper;
      varying vec2 vUv; varying vec3 vN;
      void main(){
        float s = vUv.x * uLen;
        float stripe = step(0.66, fract(s / 2.4));
        vec3 col = mix(cA, cB, stripe);
        col *= 0.86 + 0.14 * clamp(normalize(vN).y, 0.0, 1.0);
        float ahead = smoothstep(uProg, uProg + 0.002, vUv.x);
        col = mix(col, mix(col, cPaper, 0.62), ahead);
        if (vUv.x > uTodayU) { if (fract(s / 1.8) > 0.55) discard; col = cA; }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const drape = (pts, lift, samples) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
    const out = [];
    for (let i = 0; i <= samples; i++) {
      const p = curve.getPoint(i / samples);
      p.y = heightAt(p.x, p.z) + lift;
      out.push(p);
    }
    const cum = [0];
    for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + out[i].distanceTo(out[i - 1]));
    return { pts: out, cum, len: cum[cum.length - 1] };
  };
  const uAt = (track, x, z) => {
    let best = 0, bd = Infinity;
    track.pts.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = i; } });
    return track.cum[best] / track.len;
  };
  const tube = (track, radius, mat) => {
    const curve = new THREE.CatmullRomCurve3(track.pts);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, track.pts.length * 2, radius, 7, false), mat);
    mat.uniforms.uLen.value = track.len;
    scene.add(mesh);
    return mesh;
  };

  const S = SUM;
  const startPt = [xOf(10), 30];
  const routeWay = [
    startPt, [xOf(11.5), 20], [-72, 6], [S.xbooker.x - 8, S.xbooker.z + 5], [S.xbooker.x, S.xbooker.z],
    [S.xbooker.x + 9, -4], [S.helloscribe.x - 6, S.helloscribe.z - 3], [S.helloscribe.x, S.helloscribe.z],
    [-17, 9], [-7, 2], [S.tambi.x, S.tambi.z], [14, -5], [S.sequesto.x - 7, S.sequesto.z + 4], [S.sequesto.x, S.sequesto.z],
    [S.sequesto.x + 12, -3], [xOf(TODAY) - 3, 1], [xOf(TODAY) + 4, 2], [S.next.x, S.next.z],
  ];
  const route = drape(routeWay, 0.32, 1400);
  const todayU = uAt(route, xOf(TODAY), 1);
  const routeMat = trailMat(0xcf1f2d, 0xffffff, todayU);
  tube(route, 0.36, routeMat);

  const free = drape([startPt, [-70, 33], [-40, 35], [-10, 33], [20, 36], [48, 34], [xOf(TODAY) - 2, 36]], 0.28, 900);
  const freeMat = trailMat(0xedb60c, 0x1f2a30);
  tube(free, 0.3, freeMat);
  const spurStart = route.pts.find((p) => p.x > S.sequesto.x + 9);
  const inkphase = drape([[spurStart.x, spurStart.z], [S.inkphase.x - 2, -18], [S.inkphase.x, S.inkphase.z]], 0.28, 300);
  const inkphaseMat = trailMat(0xedb60c, 0x1f2a30);
  tube(inkphase, 0.3, inkphaseMat);

  const campU = {
    overview: 1, trailhead: 0, freelance: 0,
    xbooker: uAt(route, S.xbooker.x, S.xbooker.z), helloscribe: uAt(route, S.helloscribe.x, S.helloscribe.z),
    tambi: uAt(route, S.tambi.x, S.tambi.z), sequesto: uAt(route, S.sequesto.x, S.sequesto.z),
    inkphase: uAt(route, S.sequesto.x + 10, -3), next: 1, survey: 1, kit: 1, logbook: 1, basecamp: 1,
  };

  const inkMat = new THREE.MeshBasicMaterial({ color: 0x1f2a30 });
  const flagGeo = new THREE.BufferGeometry();
  flagGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 2.4, -0.7, 0, 0, -1.4, 0], 3));
  const poleGeo = new THREE.CylinderGeometry(0.09, 0.09, 4.2, 6);
  const flag = (x, z, color) => {
    const y = heightAt(x, z);
    const g = new THREE.Group();
    const pole = new THREE.Mesh(poleGeo, inkMat);
    pole.position.y = 2.1;
    const f = new THREE.Mesh(flagGeo, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    f.position.y = 4.2;
    g.add(pole, f);
    g.position.set(x, y, z);
    scene.add(g);
    return new THREE.Vector3(x, y + 5.2, z);
  };
  const anchors3 = {};
  for (const p of PEAKS) anchors3[p.id] = flag(S[p.id].x, S[p.id].z, p.side ? 0xedb60c : p.next ? 0x94603a : 0xcf1f2d);
  anchors3.trailhead = flag(startPt[0], startPt[1], 0xcf1f2d);

  const benchGeo = new THREE.ConeGeometry(0.8, 1.6, 3);
  const benchTop = new THREE.SphereGeometry(0.28, 8, 6);
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const benchAnchors = SURVEY.map((s) => {
    const base = s.at === "trailhead" ? { x: s.x, z: s.z } : { x: S[s.at].x + s.dx, z: S[s.at].z + s.dz };
    const y = heightAt(base.x, base.z);
    const m = new THREE.Mesh(benchGeo, inkMat);
    m.position.set(base.x, y + 0.7, base.z);
    const t = new THREE.Mesh(benchTop, whiteMat);
    t.position.set(base.x, y + 0.6, base.z + 0.5);
    scene.add(m, t);
    return new THREE.Vector3(base.x, y + 1.8, base.z);
  });

  const labelsHost = document.getElementById("labels");
  const labels = [];
  const addLabel = (anchor, html, cls, jump) => {
    const el = document.createElement(jump ? "button" : "div");
    el.className = `lbl ${cls}`;
    el.innerHTML = html;
    if (jump) {
      el.type = "button";
      el.tabIndex = -1;
      el.addEventListener("click", () => jumpTo(jump));
    }
    labelsHost.appendChild(el);
    labels.push({ el, anchor, jump });
    return el;
  };
  for (const p of PEAKS) {
    const cls = `peak${p.side ? " side" : ""}${p.next ? " next" : ""}`;
    const sh = p.months !== null ? `<span class="sh">${p.months}</span>` : `<span class="sh">next summit</span>`;
    addLabel(anchors3[p.id], `<span class="nm">${p.name}</span>${sh}`, cls, p.id);
  }
  addLabel(anchors3.trailhead, `<span class="nm">Trailhead, Dhaka 2021</span>`, "peak", "trailhead");
  const fp = free.pts[Math.floor(free.pts.length * 0.42)];
  addLabel(new THREE.Vector3(fp.x, fp.y + 1.6, fp.z), "Freelance trail, Nov 2021 to now", "trail-name", "freelance");
  for (let y = 2022; y <= 2026; y++) {
    const x = xOf((y - 2021) * 12);
    addLabel(new THREE.Vector3(x, BASE - 0.3, D / 2 + 0.5), String(y), "year");
  }
  addLabel(new THREE.Vector3(xOf(TODAY), BASE - 0.3, D / 2 + 0.5), "Nov 2026, survey edge", "edge");
  SURVEY.forEach((s, k) => addLabel(benchAnchors[k], `<b>${s.big}</b><span>${s.small}</span><i></i>`, "bench"));

  const P = (target, d, az, el, s, v = 0) => ({ target: target.clone ? target.clone() : new THREE.Vector3(...target), d, az, el, s, v });
  const sv = (id, lift = -2) => new THREE.Vector3(S[id].x, S[id].y + lift, S[id].z);
  const OVER = P([3, 0, 4], 452, -0.06, 0.66, 0.214, 0.035);
  const POSES = {
    overview: OVER,
    trailhead: P([xOf(12), 1, 22], 120, -0.5, 0.62, -0.17),
    freelance: P([-30, 0, 30], 170, -0.05, 0.7, -0.17),
    xbooker: P(sv("xbooker", -8), 130, -0.42, 0.66, -0.17),
    helloscribe: P(sv("helloscribe", -8), 126, 0.2, 0.64, -0.17),
    tambi: P(sv("tambi", 0), 110, 0.06, 0.72, -0.17),
    sequesto: P(sv("sequesto", -9), 136, 0.3, 0.64, -0.17),
    inkphase: P(sv("inkphase", 0).add(new THREE.Vector3(-4, 0, 10)), 118, 0.5, 0.72, -0.17),
    next: P(sv("next", -2).add(new THREE.Vector3(-8, 0, 0)), 135, -0.28, 0.62, -0.17),
    survey: P([-2, 0, 4], 300, 0.0, 0.95, 0.215, 0.02),
    kit: OVER, logbook: OVER, basecamp: OVER,
  };

  const lerpPose = (a, b, f) => ({
    target: a.target.clone().lerp(b.target, f),
    d: a.d + (b.d - a.d) * f, az: a.az + (b.az - a.az) * f, el: a.el + (b.el - a.el) * f, s: a.s + (b.s - a.s) * f, v: a.v + (b.v - a.v) * f,
  });
  let goal = { ...lerpPose(OVER, OVER, 0), prog: 1 };
  let cur = { ...lerpPose(OVER, OVER, 0), prog: 1 };
  let introT = reduced ? 1 : 0;
  let w = 1, h = 1;

  const resize = () => {
    const staticMode = body.classList.contains("static");
    w = innerWidth;
    h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (staticMode) render();
  };

  const tmp = new THREE.Vector3();
  const place = () => {
    const { target, d, az, el, s, v } = cur;
    camera.position.set(target.x + d * Math.sin(az) * Math.cos(el), target.y + d * Math.sin(el), target.z + d * Math.cos(az) * Math.cos(el));
    camera.lookAt(target);
    camera.setViewOffset(w, h, -s * w, v * h, w, h);
    camera.updateMatrixWorld();
  };
  const placeLabels = () => {
    for (const L of labels) {
      tmp.copy(L.anchor).project(camera);
      const x = (tmp.x * 0.5 + 0.5) * w, y = (-tmp.y * 0.5 + 0.5) * h;
      const off = tmp.z > 1 || x < -100 || x > w + 100 || y < 66 || y > h + 40;
      L.el.classList.toggle("hide", off);
      if (!off) L.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) ${L.el.classList.contains("year") || L.el.classList.contains("edge") ? "translate(-50%, 0)" : L.el.classList.contains("trail-name") ? "translate(-50%, -50%)" : "translate(-50%, -100%)"}`;
    }
  };
  const render = () => {
    place();
    const ease = 1 - Math.pow(1 - introT, 3);
    routeMat.uniforms.uProg.value = Math.min(cur.prog, ease * 1.001);
    freeMat.uniforms.uProg.value = Math.min(1, ease * 1.2);
    inkphaseMat.uniforms.uProg.value = ease;
    renderer.render(scene, camera);
    placeLabels();
  };

  let last = performance.now();
  let hoverDirty = false;
  const loop = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const k = 1 - Math.exp(-dt * 3.2);
    const before = cur.v + cur.d + cur.az + cur.el + cur.s + cur.target.x + cur.target.y + cur.target.z + cur.prog;
    cur.target.lerp(goal.target, k);
    cur.d += (goal.d - cur.d) * k;
    cur.az += (goal.az - cur.az) * k;
    cur.el += (goal.el - cur.el) * k;
    cur.s += (goal.s - cur.s) * k;
    cur.v += (goal.v - cur.v) * k;
    cur.prog += (goal.prog - cur.prog) * k;
    const after = cur.v + cur.d + cur.az + cur.el + cur.s + cur.target.x + cur.target.y + cur.target.z + cur.prog;
    const introRunning = introT < 1;
    if (introRunning) introT = Math.min(1, introT + dt / 2.6);
    if (introRunning || Math.abs(after - before) > 1e-4 || hoverDirty) {
      hoverDirty = false;
      render();
    }
    requestAnimationFrame(loop);
  };

  const readout = document.getElementById("readout");
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pick = (cx, cy) => {
    ndc.set((cx / w) * 2 - 1, -(cy / h) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, dir = ray.ray.direction;
    let prev = null;
    for (let t = 1; t < 900; t += 1.5) {
      const x = o.x + dir.x * t, y = o.y + dir.y * t, z = o.z + dir.z * t;
      if (Math.abs(x) <= W / 2 && Math.abs(z) <= D / 2 && y <= heightAt(x, z)) {
        let lo = prev ?? t - 1.5, hi = t;
        for (let s = 0; s < 12; s++) {
          const m = (lo + hi) / 2;
          const mx = o.x + dir.x * m, my = o.y + dir.y * m, mz = o.z + dir.z * m;
          if (my <= heightAt(mx, mz)) hi = m; else lo = m;
        }
        return { x: o.x + dir.x * hi, z: o.z + dir.z * hi };
      }
      prev = t;
    }
    return null;
  };
  const activeAt = (t) => {
    const out = [];
    for (const p of PEAKS) if (!p.next && t >= p.start && t < p.end + 1) out.push(`<span class="${p.side ? "r-side" : ""}">${p.name}</span>`);
    if (t >= FREELANCE.start && t < TODAY + 1) out.push(`<span class="r-side">Freelance</span>`);
    return out;
  };
  addEventListener("mousemove", (e) => {
    if (e.target !== canvas) {
      if (uniforms.uHover.value) { uniforms.uHover.value = 0; hoverDirty = true; readout.hidden = true; }
      return;
    }
    const hit = pick(e.clientX, e.clientY);
    if (!hit) {
      if (uniforms.uHover.value) { uniforms.uHover.value = 0; hoverDirty = true; }
      readout.hidden = true;
      return;
    }
    const t = tOf(hit.x);
    uniforms.uHoverX.value = hit.x;
    uniforms.uHover.value = 0.85;
    hoverDirty = true;
    const roles = activeAt(t);
    readout.innerHTML = t > TODAY + 1
      ? `<b>${monthLabel(t)}</b><span class="r-none">Unsurveyed. Your team could be here.</span>`
      : `<b>${monthLabel(t)}</b>${roles.length ? roles.join("<br>") : `<span class="r-none">Before the first role</span>`}`;
    readout.style.left = `${e.clientX}px`;
    readout.style.top = `${e.clientY}px`;
    readout.hidden = false;
    if (body.classList.contains("static")) render();
  });
  canvas.addEventListener("mouseleave", () => { readout.hidden = true; uniforms.uHover.value = 0; hoverDirty = true; });

  resize();
  place();

  const api = {
    resize,
    setActive() {},
    setScroll(a, b, f) {
      if (body.classList.contains("static")) return;
      const pa = POSES[a] ?? OVER, pb = POSES[b] ?? OVER;
      const p = lerpPose(pa, pb, f);
      const ua = campU[a] ?? 1, ub = campU[b] ?? 1;
      goal = { ...p, prog: ua + (ub - ua) * f };
      if (reduced) { cur = { ...p, target: p.target.clone(), prog: goal.prog }; render(); }
    },
  };

  if (reduced) {
    requestAnimationFrame(() => render());
  } else {
    requestAnimationFrame(loop);
  }
  window.__relief = { render, labels: () => labels.length };
  return api;
}
