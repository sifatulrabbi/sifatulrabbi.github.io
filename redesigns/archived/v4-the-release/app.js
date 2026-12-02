(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const indigo = "#1d2152";
  const rose = "#d8365c";

  if (!reduceMotion) {
    root.classList.add("is-intro");
    setTimeout(() => root.classList.remove("is-intro"), 2600);
  }

  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  function drawPlate(ctx, pixels, w, h, scale, { cell, angle, value, ink, dx = 0, dy = 0 }) {
    const rad = (angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const cx = w / 2;
    const cy = h / 2;
    const reach = Math.ceil(Math.hypot(w, h) / 2 / cell) + 1;
    ctx.fillStyle = ink;
    ctx.beginPath();
    for (let i = -reach; i <= reach; i++) {
      for (let j = -reach; j <= reach; j++) {
        const gx = i * cell;
        const gy = j * cell;
        const x = cx + gx * cos - gy * sin;
        const y = cy + gx * sin + gy * cos;
        if (x < -cell || y < -cell || x > w + cell || y > h + cell) continue;
        const sx = Math.min(w - 1, Math.max(0, Math.round(x)));
        const sy = Math.min(h - 1, Math.max(0, Math.round(y)));
        const k = (sy * w + sx) * 4;
        if (pixels[k + 3] < 200) continue;
        const v = value(pixels[k], pixels[k + 1], pixels[k + 2], x / w, y / h);
        if (v < 0.04) continue;
        const r = (cell / 2) * Math.sqrt(v) * 1.38;
        ctx.moveTo((x + dx) * scale + r * scale, (y + dy) * scale);
        ctx.arc((x + dx) * scale, (y + dy) * scale, r * scale, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }

  function renderHalftone(canvas, img) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const src = document.createElement("canvas");
    src.width = w;
    src.height = h;
    const sctx = src.getContext("2d", { willReadFrequently: true });
    const drawH = h * 1.05;
    const drawW = (img.naturalWidth / img.naturalHeight) * drawH;
    const ox = w * 0.6 - drawW * 0.5;
    const oy = 40 - drawH * 0.2;
    sctx.filter = "blur(1.2px)";
    sctx.drawImage(img, ox, oy, drawW, drawH);
    const pixels = sctx.getImageData(0, 0, w, h).data;

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "multiply";

    drawPlate(ctx, pixels, w, h, dpr, {
      cell: 10,
      angle: 15,
      ink: rose,
      dx: 1.5,
      dy: -1,
      value: (r, g, b) => clamp((r - Math.max(g, b) - 70) / 90),
    });

    drawPlate(ctx, pixels, w, h, dpr, {
      cell: 6.5,
      angle: 45,
      ink: indigo,
      value: (r, g, b, u) => {
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const peak = Math.max(r, g, b) / 255;
        const tone = 0.55 * lum + 0.45 * peak;
        const edge = clamp((u - 0.16) * 6);
        return Math.pow(clamp((0.8 - tone) / 0.78), 1.25) * edge;
      },
    });
  }

  const canvas = document.querySelector(".halftone");
  if (canvas && canvas.getContext) {
    const img = new Image();
    img.onload = () => {
      try {
        renderHalftone(canvas, img);
      } catch (err) {
        root.classList.add("no-canvas");
      }
    };
    img.onerror = () => root.classList.add("no-canvas");
    img.src = "chair.jpg";
  } else {
    root.classList.add("no-canvas");
  }

  const disc = document.querySelector(".disc");
  const stage = document.querySelector(".stage");
  disc.addEventListener("click", () => {
    const playing = !disc.classList.contains("is-spinning");
    disc.classList.toggle("is-spinning", playing);
    stage.classList.toggle("is-playing", playing);
    disc.setAttribute("aria-pressed", String(playing));
    disc.setAttribute("aria-label", playing ? "Lift the needle and stop the record" : "Drop the needle and spin the record");
  });

  const barcode = document.querySelector(".barcode");
  if (barcode) {
    const seed = "SR005SIFATULRABBI";
    let x = 4;
    const ns = "http://www.w3.org/2000/svg";
    for (let i = 0; x < 176; i++) {
      const code = seed.charCodeAt(i % seed.length) + i;
      const bar = 1 + (code % 3);
      const gap = 1 + ((code >> 2) % 2);
      const rect = document.createElementNS(ns, "rect");
      rect.setAttribute("x", x);
      rect.setAttribute("y", 2);
      rect.setAttribute("width", bar);
      rect.setAttribute("height", i % 11 === 0 ? 56 : 50);
      barcode.appendChild(rect);
      x += bar + gap;
    }
  }
})();
