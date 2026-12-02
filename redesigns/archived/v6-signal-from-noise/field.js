(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.getElementById("field");
  const nameEl = document.getElementById("name");
  const stack = document.getElementById("stack");
  const svg = stack.querySelector(".edges");
  const clusters = [...stack.querySelectorAll(".cluster")];
  const edgePairs = [[0, 1], [0, 2], [0, 3], [0, 4], [2, 4], [2, 5], [4, 6], [1, 3], [5, 6], [3, 4]];

  function drawEdges() {
    const box = stack.getBoundingClientRect();
    const hubs = clusters.map((c) => {
      const r = c.querySelector(".hub").getBoundingClientRect();
      return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
    });
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    svg.innerHTML = edgePairs
      .map(([a, b]) => `<line x1="${hubs[a][0]}" y1="${hubs[a][1]}" x2="${hubs[b][0]}" y2="${hubs[b][1]}"/>`)
      .join("");
  }

  drawEdges();
  addEventListener("resize", drawEdges);
  document.fonts && document.fonts.ready.then(drawEdges);

  if (reduce || !canvas || !window.createFieldRenderer) return;
  const gfx = window.createFieldRenderer(canvas);
  if (!gfx) return;
  root.classList.add("motion");

  document.querySelectorAll(".q blockquote").forEach((bq) => {
    const words = bq.textContent.split(/\s+/).filter(Boolean);
    bq.setAttribute("aria-label", bq.textContent);
    bq.innerHTML = words
      .map((w) => `<span class="w" aria-hidden="true" style="transition-delay:${(Math.random() * 0.9).toFixed(2)}s">${w}</span>`)
      .join(" ");
  });

  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("on")),
    { threshold: 0.35 }
  );
  document.querySelectorAll(".q").forEach((q) => io.observe(q));

  const BG = [12, 37, 64];
  const N = 3600;
  const LANE = 22;
  const px = new Float32Array(N), py = new Float32Array(N);
  const vx = new Float32Array(N), vy = new Float32Array(N);
  const nx = new Float32Array(N), ny = new Float32Array(N);
  const hasName = new Uint8Array(N);
  const seed = new Float32Array(N);
  const hubOf = new Uint8Array(N);
  const orbitR = new Float32Array(N);
  const buf = new Float32Array(N * 3);
  const BONE = [233, 239, 236];
  let W = 0, H = 0, dpr = 1;
  let hubPage = [];
  let emailLine = { x: 0, y: 0, w: 0 };
  const sections = [...document.querySelectorAll("main > section")];
  const mouse = { x: -9999, y: -9999, active: false };

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth;
    H = innerHeight;
    gfx.resize(W, H, dpr, BG);
    measure();
  }

  function measure() {
    const sy = scrollY;
    hubPage = clusters.map((c) => {
      const r = c.querySelector(".hub").getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 + sy, w: +c.dataset.weight };
    });
    const total = hubPage.reduce((s, h) => s + h.w, 0);
    let acc = 0;
    const bounds = hubPage.map((h) => (acc += h.w / total));
    for (let i = 0; i < N; i++) {
      const u = seed[i];
      let k = 0;
      while (k < bounds.length - 1 && u > bounds[k]) k++;
      hubOf[i] = k;
      orbitR[i] = 12 + Math.pow(Math.random(), 1.8) * (34 + hubPage[k].w * 14);
    }
    const er = document.getElementById("email").getBoundingClientRect();
    emailLine = { x: er.left, y: er.bottom - 8 + sy, w: er.width };
    sampleName();
  }

  function sampleName() {
    const sy = scrollY;
    const cs = getComputedStyle(nameEl);
    const off = document.createElement("canvas");
    const box = nameEl.getBoundingClientRect();
    off.width = Math.ceil(box.width + 40);
    off.height = Math.ceil(box.height + 80);
    const o = off.getContext("2d");
    o.fillStyle = "#fff";
    o.textBaseline = "alphabetic";
    [...nameEl.children].forEach((span) => {
      const s = getComputedStyle(span);
      o.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${cs.fontFamily}`;
      o.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing;
      const r = span.getBoundingClientRect();
      const m = o.measureText(span.textContent);
      const asc = m.fontBoundingBoxAscent || parseFloat(s.fontSize) * 0.8;
      const desc = m.fontBoundingBoxDescent || parseFloat(s.fontSize) * 0.2;
      const lh = parseFloat(s.lineHeight) || r.height;
      const padL = parseFloat(s.paddingLeft) || 0;
      const base = r.top - box.top + (lh - (asc + desc)) / 2 + asc;
      o.fillText(span.textContent, r.left - box.left + padL, base);
    });
    const data = o.getImageData(0, 0, off.width, off.height).data;
    const pts = [];
    const step = 4;
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        if (data[(y * off.width + x) * 4 + 3] > 140) pts.push(x + box.left, y + box.top + sy);
      }
    }
    const count = pts.length / 2;
    for (let i = 0; i < N; i++) hasName[i] = 0;
    if (!count) return;
    const order = [...Array(N).keys()].sort(() => Math.random() - 0.5);
    const use = Math.floor(N * 0.8);
    for (let j = 0; j < use; j++) {
      const i = order[j];
      const k = Math.floor((j * count) / use) * 2;
      nx[i] = pts[k] + (Math.random() - 0.5) * 2;
      ny[i] = pts[k + 1] + (Math.random() - 0.5) * 2;
      hasName[i] = 1;
    }
  }

  for (let i = 0; i < N; i++) {
    px[i] = Math.random() * innerWidth;
    py[i] = Math.random() * innerHeight;
    seed[i] = Math.random();
  }

  function modeNow() {
    const mid = H * 0.5;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) {
        const progress = Math.min(1, Math.max(0, (mid - r.top) / r.height));
        return { mode: s.dataset.mode, progress };
      }
    }
    return { mode: "flow", progress: 0 };
  }

  function field(x, y, t) {
    return (
      Math.sin(x * 0.0042 + t * 0.6) * Math.cos(y * 0.0051 - t * 0.45) +
      0.6 * Math.sin((x + y) * 0.0023 + t * 0.25) +
      0.4 * Math.cos(x * 0.011 - y * 0.007 + t)
    );
  }

  let order = 0;
  let born = performance.now();
  let resolved = false;
  const resolveName = () => {
    if (!resolved) {
      resolved = true;
      nameEl.classList.add("resolved");
    }
  };
  setTimeout(resolveName, 2600);

  function frame(now) {
    const t = now * 0.001;
    const sy = scrollY;
    const { mode, progress } = modeNow();
    const targetOrder = mode === "flow" ? Math.min(1, 0.05 + progress * 1.35) : mode === "name" ? 0 : 1;
    order += (targetOrder - order) * 0.03;
    const age = (now - born) / 1000;
    const settle = Math.min(1, Math.max(0, (age - 0.25) / 1.6));
    if (mode === "name" && settle >= 0.85) resolveName();

    gfx.fade(BG, mode === "name" ? 0.28 : 0.16);
    let drawn = 0;

    const alpha = mode === "lanes" ? 0.24 : mode === "name" ? 0.85 : mode === "nodes" ? 0.7 : mode === "line" ? 0.5 : 0.42 - order * 0.14;
    const mr = 130, mr2 = mr * mr;

    for (let i = 0; i < N; i++) {
      let x = px[i], y = py[i];
      let ax = 0, ay = 0, damp = 0.9;
      const s = seed[i];

      if (mode === "name" && hasName[i]) {
        const k = 0.012 + 0.05 * settle * settle;
        const jitter = (1 - settle) * 3;
        ax = (nx[i] - x) * k + Math.sin(t * 3 + s * 40) * 0.08 + (Math.random() - 0.5) * jitter;
        ay = (ny[i] - sy - y) * k + Math.cos(t * 2.6 + s * 30) * 0.08 + (Math.random() - 0.5) * jitter;
        damp = 0.82;
      } else if (mode === "nodes") {
        const h = hubPage[hubOf[i]];
        const a = s * 6283 + t * (0.15 + s * 0.35) * (s > 0.5 ? 1 : -1);
        const r = orbitR[i] * (1 + 0.08 * Math.sin(t * 1.3 + s * 20));
        ax = (h.x + Math.cos(a) * r * 1.25 - x) * 0.02;
        ay = (h.y - sy + Math.sin(a) * r * 0.8 - y) * 0.02;
        damp = 0.86;
      } else if (mode === "line") {
        const u = (i / N);
        const span = Math.max(emailLine.w, W * 0.5);
        const tx = emailLine.x - 40 + u * (span + 80);
        const wave = Math.sin(u * 48 + t * 2.2) * 2.5 + Math.sin(u * 9 - t) * 1.5;
        ax = (tx - x) * 0.03;
        ay = (emailLine.y - sy + wave + (s - 0.5) * 3 - y) * 0.03;
        damp = 0.84;
      } else {
        const ang = field(x, y, t * 0.6) * Math.PI * (1 - order) + Math.sin(t + s * 10) * 0.05 * order;
        const speed = 0.9 + s * 1.4 + order * 1.2;
        ax = (Math.cos(ang) * speed - vx[i]) * 0.08;
        ay = (Math.sin(ang) * speed - vy[i]) * 0.08;
        if (order > 0.2) {
          const lane = Math.round((y + sy * 0.3) / LANE) * LANE - sy * 0.3;
          ay += (lane - y) * 0.03 * order;
        }
        damp = 0.98;
      }

      if (mouse.active) {
        const dx = x - mouse.x, dy = y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < mr2 && d2 > 0.01) {
          const f = (1 - d2 / mr2) * 2.4;
          const d = Math.sqrt(d2);
          ax += (dx / d) * f;
          ay += (dy / d) * f;
        }
      }

      vx[i] = (vx[i] + ax) * damp;
      vy[i] = (vy[i] + ay) * damp;
      x += vx[i];
      y += vy[i];

      if (mode === "flow" || mode === "lanes" || (mode === "name" && !hasName[i])) {
        if (x > W + 4) x -= W + 8;
        else if (x < -4) x += W + 8;
        if (y > H + 4) y -= H + 8;
        else if (y < -4) y += H + 8;
      }

      px[i] = x;
      py[i] = y;
      const o = drawn++ * 3;
      buf[o] = x;
      buf[o + 1] = y;
      buf[o + 2] = s > 0.93 ? 3 : 2;
    }

    gfx.points(buf, drawn, BONE, alpha);
    requestAnimationFrame(frame);
  }

  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  });
  addEventListener("pointerleave", () => (mouse.active = false));
  document.addEventListener("mouseleave", () => (mouse.active = false));

  let rz;
  addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(resize, 120);
  });

  const start = () => {
    resize();
    born = performance.now();
    requestAnimationFrame(frame);
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
  else start();
})();
