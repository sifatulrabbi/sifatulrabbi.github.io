import { KIND } from './data.js';

export const INK = '#17202C';
export const COBALT = '#2443D6';
export const VISITOR = '#F4C430';
export const PVC = '#F6F7F3';
export const LOBBY = '#D3D9D2';

export const BADGE = { w: 5.4, h: 8.56, slotFromTop: 0.9, slot: { w: 1.4, h: 0.3 } };
export const KEY = { w: 8.56, h: 5.4, slotFromLeft: 0.7, slot: { w: 0.3, h: 1.4 } };

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function setFont(ctx, weight, size, stretch = 'normal', style = 'normal') {
  ctx.font = `${style} ${weight} ${size}px Archivo, sans-serif`;
  ctx.fontStretch = stretch;
}

function fitFont(ctx, text, weight, maxSize, maxWidth, stretch) {
  let size = maxSize;
  setFont(ctx, weight, size, stretch);
  while (ctx.measureText(text).width > maxWidth && size > 10) {
    size -= 2;
    setFont(ctx, weight, size, stretch);
  }
  return size;
}

function wrap(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines += 1;
      line = word;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y + lines * lineHeight);
    lines += 1;
  }
  return lines;
}

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hashString(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

function grain(ctx, w, h, amount, seed) {
  const rand = seeded(seed);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * amount;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

function guilloche(ctx, w, h, color, alpha, density, seed) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  const rand = seeded(seed);
  const phase = rand() * Math.PI * 2;
  for (let k = 0; k < density; k++) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 6) {
      const y = h * (k / density) + Math.sin(x / 70 + k * 0.45 + phase) * 26 + Math.sin(x / 23 + k) * 5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function microLine(ctx, text, x, y, width, color, size = 13) {
  ctx.save();
  setFont(ctx, 600, size, 'condensed');
  ctx.fillStyle = color;
  let s = '';
  while (ctx.measureText(s).width < width) s += `${text}   `;
  ctx.beginPath();
  ctx.rect(x, y - size, width, size * 1.4);
  ctx.clip();
  ctx.fillText(s, x, y);
  ctx.restore();
}

function barcode(ctx, text, x, y, w, h, color) {
  const rand = seeded(hashString(text));
  const bars = [];
  let total = 0;
  while (total < w) {
    const bw = 2 + Math.floor(rand() * 4) * 2;
    const gap = 2 + Math.floor(rand() * 3) * 2;
    bars.push([total, bw]);
    total += bw + gap;
  }
  ctx.fillStyle = color;
  for (const [bx, bw] of bars) if (bx + bw < w) ctx.fillRect(x + bx, y, bw, h);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function coverImage(ctx, img, sx, sy, sw, sh, dx, dy, dw, dh) {
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function lanyardTexture() {
  const c = makeCanvas(128, 1024);
  const ctx = c.getContext('2d');
  ctx.fillStyle = COBALT;
  ctx.fillRect(0, 0, 128, 1024);
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#0B1A6E';
  for (let y = 0; y < 1024; y += 4) ctx.fillRect(0, y, 128, 2);
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = '#7E95FF';
  for (let y = 0; y < 1024; y += 14) {
    ctx.fillRect(8, y, 3, 8);
    ctx.fillRect(117, y, 3, 8);
  }
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(64, 0);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  const size = fitFont(ctx, 'SIFATULRABBI.COM', 800, 46, 440, 'expanded');
  setFont(ctx, 800, size, 'expanded');
  ctx.fillText('SIFATULRABBI.COM', 36, 0);
  ctx.fillText('SIFATULRABBI.COM', 548, 0);
  ctx.restore();
  return c;
}

export function badgeFront(photo) {
  const W = 1080;
  const H = 1712;
  const s = W / BADGE.w;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = PVC;
  ctx.fillRect(0, 0, W, H);
  guilloche(ctx, W, H, COBALT, 0.07, 46, 7);

  ctx.fillStyle = COBALT;
  ctx.fillRect(0, 0, W, 340);
  guilloche(ctx, W, 340, '#FFFFFF', 0.1, 10, 3);
  ctx.fillStyle = '#FFFFFF';
  setFont(ctx, 700, 30, 'expanded');
  ctx.fillText('sifatulrabbi.com', 64, 92);
  ctx.textAlign = 'right';
  ctx.fillText('Remote', W - 64, 92);
  ctx.textAlign = 'left';
  setFont(ctx, 800, 64, 'expanded');
  ctx.fillText('Full-stack & AI', 64, 292);

  const px = 64;
  const py = 400;
  const pw = 450;
  const ph = 560;
  ctx.save();
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.clip();
  if (photo) {
    coverImage(ctx, photo, 190, 150, 380, 473, px, py, pw, ph);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(220, 228, 240, 0.35)';
    ctx.fillRect(px, py, pw, ph);
    ctx.globalCompositeOperation = 'source-over';
  } else {
    ctx.fillStyle = '#B8C0C6';
    ctx.fillRect(px, py, pw, ph);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(23,32,44,0.25)';
  ctx.lineWidth = 2;
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.stroke();

  const fx = 560;
  const fields = [
    ['Based in', 'Dhaka, Bangladesh'],
    ['Works', 'Remote'],
    ['Overlap', '4+ h with EU/US'],
    ['Building', '5 years'],
  ];
  fields.forEach(([k, v], i) => {
    const y = py + 40 + i * 135;
    ctx.fillStyle = 'rgba(23,32,44,0.55)';
    setFont(ctx, 600, 28, 'condensed');
    ctx.fillText(k, fx, y);
    ctx.fillStyle = INK;
    fitFont(ctx, v, 700, 42, 360, 'semi-condensed');
    ctx.fillText(v, fx, y + 50);
  });

  ctx.fillStyle = INK;
  const nameSize = fitFont(ctx, 'SIFATUL', 900, 190, W - 128 - 110, 'ultra-expanded');
  setFont(ctx, 900, nameSize, 'ultra-expanded');
  ctx.fillText('SIFATUL', 60, 1150);
  ctx.fillText('RABBI', 60, 1150 + nameSize * 0.92);
  setFont(ctx, 600, 44, 'normal');
  ctx.fillText('Software Engineer (Full-stack & AI)', 64, 1150 + nameSize * 0.92 + 84);

  barcode(ctx, 'sifatulrabbi', 64, 1520, 520, 110, INK);
  setFont(ctx, 600, 26, 'condensed');
  ctx.fillStyle = 'rgba(23,32,44,0.6)';
  ctx.fillText('Issued by sifatulrabbi.com', 64, 1668);
  microLine(ctx, 'SIFATUL RABBI SOFTWARE ENGINEER FULL-STACK AND AI', 0, H - 10, W, 'rgba(36,67,214,0.55)', 12);
  grain(ctx, W, H, 10, 11);
  return { canvas: c, holo: { x: 920 / s, y: 400 / s, w: 96 / s, h: 1240 / s } };
}

export function badgeBack() {
  const W = 1080;
  const H = 1712;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = PVC;
  ctx.fillRect(0, 0, W, H);
  guilloche(ctx, W, H, INK, 0.05, 40, 19);
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, W, 300);
  ctx.fillStyle = VISITOR;
  setFont(ctx, 800, 30, 'expanded');
  ctx.fillText('Holder details', 64, 250);

  let y = 400;
  const block = (label, lines, size = 46, weight = 700) => {
    ctx.fillStyle = 'rgba(23,32,44,0.55)';
    setFont(ctx, 600, 30, 'condensed');
    ctx.fillText(label, 64, y);
    y += 58;
    ctx.fillStyle = INK;
    setFont(ctx, weight, size, 'normal');
    for (const line of lines) {
      const n = wrap(ctx, line, 64, y, W - 128, size * 1.18);
      y += n * size * 1.18;
    }
    y += 44;
  };
  block('Availability', ['Open to senior full-stack and AI-agent roles. Remote.'], 52, 800);
  block('Timezone overlap', ['4+ hours with EU/US teams. Two years on Belgian business hours from Dhaka.'], 40, 600);
  block('Contact', ['sifatulrabbii@gmail.com', 'github.com/sifatulrabbi', 'linkedin.com/in/sifatulrabbi'], 40, 700);
  block('Languages', ['English, Bengali, Hindi'], 36, 600);

  ctx.fillStyle = VISITOR;
  ctx.fillRect(0, H - 170, W, 170);
  ctx.fillStyle = INK;
  setFont(ctx, 700, 34, 'expanded');
  ctx.fillText('If found, return to sifatulrabbi.com', 64, H - 72);
  grain(ctx, W, H, 10, 12);
  return { canvas: c };
}

export function keycardFront(role, index, total) {
  const W = 1600;
  const H = Math.round(W * (KEY.h / KEY.w));
  const s = W / KEY.w;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const kind = KIND[role.kind];
  ctx.fillStyle = PVC;
  ctx.fillRect(0, 0, W, H);
  guilloche(ctx, W, H, kind.color === VISITOR ? '#9A7A10' : kind.color, 0.08, 30, hashString(role.id));

  const band = 270;
  ctx.fillStyle = kind.color;
  ctx.fillRect(0, 0, band, H);
  ctx.save();
  ctx.translate(band - 36, H - 70);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = kind.ink;
  setFont(ctx, 800, 64, 'expanded');
  ctx.fillText(kind.label, 0, 0);
  ctx.restore();

  const x = band + 80;
  ctx.fillStyle = 'rgba(23,32,44,0.55)';
  setFont(ctx, 600, 34, 'condensed');
  ctx.fillText(`Access card ${index + 1} of ${total}`, x, 120);

  ctx.fillStyle = INK;
  const nameText = role.company.toUpperCase();
  const size = fitFont(ctx, nameText, 900, 150, 820, 'ultra-expanded');
  setFont(ctx, 900, size, 'ultra-expanded');
  ctx.fillText(nameText, x - 6, 120 + 40 + size * 0.82);

  setFont(ctx, 600, 50, 'normal');
  wrap(ctx, role.role, x, 400, 780, 60);

  ctx.fillStyle = INK;
  setFont(ctx, 800, 52, 'semi-condensed');
  ctx.fillText(`${role.from} – ${role.to}`, x, 800);
  ctx.fillStyle = 'rgba(23,32,44,0.62)';
  setFont(ctx, 600, 40, 'semi-condensed');
  ctx.fillText(role.place, x, 860);

  ctx.strokeStyle = 'rgba(23,32,44,0.55)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(1470, 470, 24 + i * 24, -0.7, 0.7);
    ctx.stroke();
  }
  microLine(ctx, `SIFATUL RABBI ${role.company.toUpperCase()} ${role.from.toUpperCase()} ${role.to.toUpperCase()}`, band, H - 14, W - band, 'rgba(23,32,44,0.4)', 13);
  grain(ctx, W, H, 9, hashString(role.id) + 1);

  return {
    canvas: c,
    chip: { x: 1180 / s, y: 380 / s, w: 210 / s, h: 165 / s },
    holo: { x: 1290 / s, y: 700 / s, w: 200 / s, h: 200 / s },
  };
}

export function keycardBack(role) {
  const W = 1600;
  const H = Math.round(W * (KEY.h / KEY.w));
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const kind = KIND[role.kind];
  ctx.fillStyle = PVC;
  ctx.fillRect(0, 0, W, H);

  const stripe = ctx.createLinearGradient(0, 60, 0, 230);
  stripe.addColorStop(0, '#2A2F36');
  stripe.addColorStop(0.5, '#16191E');
  stripe.addColorStop(1, '#23272D');
  ctx.fillStyle = stripe;
  ctx.fillRect(0, 60, W, 170);

  const x = 70;
  const right = W - 300;
  let y = 320;
  const row = (label, value) => {
    ctx.fillStyle = 'rgba(23,32,44,0.55)';
    setFont(ctx, 600, 30, 'condensed');
    ctx.fillText(label, x, y);
    ctx.fillStyle = INK;
    setFont(ctx, 700, 40, 'semi-condensed');
    ctx.fillText(value, x + 190, y);
    y += 58;
  };
  row('Holder', 'Sifatul Rabbi');
  row('Role', role.role);
  row('Valid', `${role.from} – ${role.to}`);
  row('Site', `${role.place}. ${role.terms}`);

  y += 20;
  ctx.fillStyle = kind.color === VISITOR ? '#8A6A00' : kind.color;
  setFont(ctx, 800, 32, 'expanded');
  ctx.fillText('Cleared for', x, y);
  y += 54;
  const colW = role.figure ? 820 : right - x - 40;
  for (const item of role.cleared) {
    ctx.fillStyle = kind.color === VISITOR ? '#C79A00' : kind.color;
    ctx.fillRect(x, y - 24, 16, 16);
    ctx.fillStyle = INK;
    setFont(ctx, 600, 36, 'normal');
    const n = wrap(ctx, item, x + 36, y, colW, 42);
    y += n * 42 + 10;
  }

  if (role.figure) {
    const fx = 990;
    ctx.fillStyle = INK;
    const fs = fitFont(ctx, role.figure, 900, 150, 380, 'expanded');
    setFont(ctx, 900, fs, 'expanded');
    ctx.fillText(role.figure, fx, 690);
    setFont(ctx, 600, 34, 'normal');
    ctx.fillStyle = 'rgba(23,32,44,0.75)';
    wrap(ctx, role.figureLabel, fx, 750, 340, 40);
  }

  ctx.fillStyle = kind.color;
  ctx.fillRect(0, H - 34, W, 34);
  grain(ctx, W, H, 9, hashString(role.id) + 2);
  return { canvas: c };
}

export function chipTexture() {
  const c = makeCanvas(256, 200);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 200);
  g.addColorStop(0, '#E9CF86');
  g.addColorStop(0.5, '#C9A24A');
  g.addColorStop(1, '#E2C273');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 200);
  ctx.strokeStyle = 'rgba(70,50,10,0.75)';
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, 244, 188);
  ctx.beginPath();
  ctx.moveTo(90, 6);
  ctx.lineTo(90, 70);
  ctx.lineTo(6, 70);
  ctx.moveTo(90, 130);
  ctx.lineTo(6, 130);
  ctx.moveTo(90, 194);
  ctx.lineTo(90, 130);
  ctx.moveTo(166, 6);
  ctx.lineTo(166, 70);
  ctx.lineTo(250, 70);
  ctx.moveTo(166, 130);
  ctx.lineTo(250, 130);
  ctx.moveTo(166, 194);
  ctx.lineTo(166, 130);
  ctx.stroke();
  ctx.strokeRect(90, 70, 76, 60);
  return c;
}
