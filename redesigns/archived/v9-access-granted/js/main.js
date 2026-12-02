import { roles } from './data.js';
import { BADGE, KEY, badgeBack, badgeFront, chipTexture, keycardBack, keycardFront, loadImage } from './textures.js';

const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

async function fontsReady() {
  await Promise.all([
    document.fonts.load('900 40px Archivo'),
    document.fonts.load('600 40px Archivo'),
    document.fonts.load('700 40px Archivo'),
  ]);
  await document.fonts.ready;
}

const sheets = [...document.querySelectorAll('.sheet')];
const panel = document.getElementById('clearance');
const registerRows = [...document.querySelectorAll('.log tbody tr')];
let deck = null;
let current = -1;

function select(i) {
  current = i;
  sheets.forEach((s, k) => {
    s.hidden = k !== i;
  });
  panel.hidden = i < 0;
  root.dataset.cardOpen = i >= 0 ? roles[i].id : '';
  registerRows.forEach((r, k) => r.classList.toggle('is-open', k === i));
  deck?.open(i);
}

function selectFromRegister(i) {
  select(i);
  document.getElementById('desk').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
}

document.querySelectorAll('.log-open').forEach((b) => {
  b.addEventListener('click', () => selectFromRegister(roles.findIndex((r) => r.id === b.dataset.role)));
});
registerRows.forEach((row, i) => {
  row.addEventListener('mouseenter', () => deck?.hover(i));
  row.addEventListener('mouseleave', () => deck?.hover(-1));
});
document.getElementById('clearance-close').addEventListener('click', () => select(-1));
document.querySelectorAll('.clearance-nav').forEach((b) => {
  b.addEventListener('click', () => select((current + Number(b.dataset.step) + roles.length) % roles.length));
});
document.addEventListener('keydown', (e) => {
  if (current < 0) return;
  if (e.key === 'Escape') select(-1);
  if (e.key === 'ArrowRight') select((current + 1) % roles.length);
  if (e.key === 'ArrowLeft') select((current - 1 + roles.length) % roles.length);
});

function paintOverlays(canvas, unitsWide, overlays) {
  const ctx = canvas.getContext('2d');
  const s = canvas.width / unitsWide;
  for (const o of overlays) {
    const [x, y, w, h] = [o.x * s, o.y * s, o.w * s, o.h * s];
    if (o.type === 'chip') {
      ctx.drawImage(chipTexture(), x, y, w, h);
    } else {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      ['#f7b3c8', '#c9b6ff', '#9fe3f2', '#c8f5b0', '#fbe39c', '#f7b3c8'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
    }
  }
}

function staticBadge(front, back) {
  paintOverlays(front.canvas, BADGE.w, [{ type: 'holo', ...front.holo }]);
  const holder = document.getElementById('badge-static');
  for (const [c, label] of [[front.canvas, 'Badge front'], [back.canvas, 'Badge back']]) {
    c.className = 'badge-face';
    c.setAttribute('aria-label', label);
    holder.append(c);
  }
}

function staticDeck(faces) {
  const holder = document.getElementById('deck-static');
  faces.forEach(({ front }, i) => {
    paintOverlays(front.canvas, KEY.w, [{ type: 'chip', ...front.chip }, { type: 'holo', ...front.holo }]);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'static-card';
    b.setAttribute('aria-label', `Read clearance for ${roles[i].company}`);
    front.canvas.setAttribute('aria-hidden', 'true');
    b.append(front.canvas);
    b.addEventListener('click', () => select(current === i ? -1 : i));
    holder.append(b);
  });
}

async function boot() {
  await fontsReady();
  const photo = await loadImage('assets/portrait.jpg').catch(() => null);
  const front = badgeFront(photo);
  const back = badgeBack();
  const faces = roles.map((r, i) => ({ front: keycardFront(r, i, roles.length), back: keycardBack(r) }));

  const use3d = !reduceMotion && webglAvailable();
  if (!use3d) {
    root.dataset.mode = 'static';
    staticBadge(front, back);
    staticDeck(faces);
    select(0);
    window.__v9 = { mode: 'static', select, current: () => current };
    return;
  }

  try {
    const [{ createBadgeScene }, { createDeckScene }] = await Promise.all([import('./badge.js'), import('./deck.js')]);
    root.dataset.mode = '3d';
    const flipButton = document.getElementById('flip-button');
    const badge = createBadgeScene({
      canvas: document.getElementById('badge-canvas'),
      front,
      back,
      onFlip: (flipped) => {
        flipButton.setAttribute('aria-pressed', String(flipped));
        flipButton.textContent = flipped ? 'Show front' : 'Flip badge';
      },
    });
    flipButton.addEventListener('click', () => badge.flip());
    deck = createDeckScene({
      canvas: document.getElementById('deck-canvas'),
      faces,
      onHover: (i) => registerRows.forEach((r, k) => r.classList.toggle('is-lit', k === i)),
      onSelect: (i) => select(i),
    });
    window.__v9 = { mode: '3d', badge, deck, select, current: () => current };
  } catch (err) {
    console.error(err);
    root.dataset.mode = 'static';
    staticBadge(front, back);
    staticDeck(faces);
    window.__v9 = { mode: 'static', select, current: () => current };
  }
}

boot();
