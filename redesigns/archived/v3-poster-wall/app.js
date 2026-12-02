(() => {
  const stage = document.getElementById("stage");
  const world = document.getElementById("world");
  const mapSvg = document.getElementById("map");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const SVG = "http://www.w3.org/2000/svg";
  const MIN_S = 0.08;
  const MAX_S = 2.5;

  const parseBox = (s) => {
    const [x, y, w, h] = s.split(",").map(Number);
    return { x, y, w, h };
  };

  const items = [...world.querySelectorAll("[data-box]")].map((el) => {
    const box = parseBox(el.dataset.box);
    Object.assign(el.style, { left: box.x + "px", top: box.y + "px", width: box.w + "px", height: box.h + "px" });
    return { el, box, room: el.dataset.room, poster: el.classList.contains("poster") };
  });
  const posters = items.filter((i) => i.poster);

  const union = (boxes) => {
    const x = Math.min(...boxes.map((b) => b.x));
    const y = Math.min(...boxes.map((b) => b.y));
    const r = Math.max(...boxes.map((b) => b.x + b.w));
    const btm = Math.max(...boxes.map((b) => b.y + b.h));
    return { x, y, w: r - x, h: btm - y };
  };
  const posterBox = (id) => posters.find((p) => p.el.id === id).box;

  const roomIds = ["intro", "testimonials", "work", "numbers", "skills", "contact"];
  const roomLabels = { intro: "Intro", testimonials: "Testimonials", work: "Work", numbers: "Numbers", skills: "Skills", contact: "Contact" };
  const rooms = Object.fromEntries(
    roomIds.map((id) => [id, union(items.filter((i) => i.room === id && i.el.dataset.room === id && !i.el.classList.contains("stamp")).map((i) => i.box))])
  );
  const worldBox = union(Object.values(rooms));

  const stops = [
    { id: "intro", label: "Intro", room: "intro", box: rooms.intro, dwell: 7000 },
    { id: "testimonials", label: "Testimonials", room: "testimonials", box: rooms.testimonials, dwell: 11000 },
    { id: "work", label: "Work, the whole wall", room: "work", box: rooms.work, dwell: 6000 },
    { id: "sequesto", label: "Work: Sequesto", room: "work", box: posterBox("sequesto"), dwell: 10000 },
    { id: "helloscribe", label: "Work: HelloScribe and Tambi", room: "work", box: union([posterBox("helloscribe"), posterBox("tambi")]), dwell: 10000 },
    { id: "earlier", label: "Work: X-Booker, Dhara, freelance", room: "work", box: union([posterBox("xbooker"), posterBox("dhara"), posterBox("freelance")]), dwell: 8000 },
    { id: "numbers", label: "Numbers", room: "numbers", box: rooms.numbers, dwell: 9000 },
    { id: "skills", label: "Skills", room: "skills", box: union([posterBox("skills-poster"), { x: 0, y: 3560, w: 1700, h: 10 }]), dwell: 8000 },
    { id: "background", label: "Skills: background and side projects", room: "skills", box: union([posterBox("about"), posterBox("side-projects")]), dwell: 8000 },
    { id: "contact", label: "Contact", room: "contact", box: rooms.contact, dwell: 9000 },
  ];

  let cam = { s: 1, tx: 0, ty: 0 };
  let anim = null;
  let stopIndex = 0;
  let focused = null;
  let liveRoom = null;
  let booted = false;
  let currentBox = null;

  const view = () => {
    const r = stage.getBoundingClientRect();
    return { w: r.width, h: r.height, left: r.left, top: r.top };
  };

  const fit = (b, pad = 40) => {
    const v = view();
    const availW = v.w - pad * 2;
    const availH = v.h - pad * 2;
    const s = Math.min(MAX_S, Math.max(MIN_S, Math.min(availW / b.w, availH / b.h)));
    return { s, tx: v.w / 2 - (b.x + b.w / 2) * s, ty: v.h / 2 - (b.y + b.h / 2) * s };
  };

  const apply = () => {
    world.style.transform = `translate3d(${cam.tx}px, ${cam.ty}px, 0) scale(${cam.s})`;
    drawViewport();
    updateLiveRoom();
  };

  const cancel = () => {
    if (anim) cancelAnimationFrame(anim.raf);
    anim = null;
  };

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const fly = (target, { instant = false, onDone } = {}) => {
    cancel();
    if (instant || reduceMotion.matches) {
      cam = { ...target };
      apply();
      onDone && onDone();
      return;
    }
    const v = view();
    const from = { ...cam };
    const c0 = { x: (v.w / 2 - from.tx) / from.s, y: (v.h / 2 - from.ty) / from.s };
    const c1 = { x: (v.w / 2 - target.tx) / target.s, y: (v.h / 2 - target.ty) / target.s };
    const dist = Math.hypot(c1.x - c0.x, c1.y - c0.y);
    const sMid = Math.min(from.s, target.s, (v.w * 0.85) / (dist + v.w / Math.min(from.s, target.s)));
    const l0 = Math.log(from.s);
    const l1 = Math.log(target.s);
    const dip = Math.max(0, Math.min(l0, l1) - Math.log(sMid));
    const duration = Math.min(1700, 650 + dist * 0.28);
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const e = ease(t);
      const s = Math.exp(l0 + (l1 - l0) * e - dip * Math.sin(Math.PI * e));
      const cx = c0.x + (c1.x - c0.x) * e;
      const cy = c0.y + (c1.y - c0.y) * e;
      cam = { s, tx: v.w / 2 - cx * s, ty: v.h / 2 - cy * s };
      apply();
      if (t < 1) anim.raf = requestAnimationFrame(step);
      else {
        cam = { ...target };
        apply();
        anim = null;
        onDone && onDone();
      }
    };
    anim = { raf: requestAnimationFrame(step) };
  };

  const zoomAt = (sx, sy, factor) => {
    currentBox = null;
    const s = Math.min(MAX_S, Math.max(MIN_S, cam.s * factor));
    const k = s / cam.s;
    cam = { s, tx: sx - (sx - cam.tx) * k, ty: sy - (sy - cam.ty) * k };
    apply();
  };

  const setHash = (id) => {
    history.replaceState(null, "", "#" + id);
  };

  const setFocused = (el) => {
    if (focused) focused.classList.remove("is-focused");
    focused = el;
    if (focused) focused.classList.add("is-focused");
  };

  const updateDock = () => {
    document.getElementById("stop-count").textContent = `Stop ${stopIndex + 1} of ${stops.length}`;
    document.getElementById("stop-label").textContent = stops[stopIndex].label;
  };

  const goStop = (i, opts = {}) => {
    stopIndex = (i + stops.length) % stops.length;
    setFocused(null);
    updateDock();
    setHash(stops[stopIndex].id);
    currentBox = () => fit(stops[stopIndex].box);
    fly(currentBox(), opts);
  };

  const goRoom = (id, opts) => goStop(stops.findIndex((s) => s.id === id), opts);

  const focusPoster = (p, opts = {}) => {
    setFocused(p.el);
    const si = stops.findIndex((s) => s.room === p.room);
    if (si >= 0 && stops[stopIndex].room !== p.room) stopIndex = si;
    updateDock();
    setHash(p.el.id);
    currentBox = () => fit(p.box, 36);
    fly(currentBox(), opts);
  };

  const overview = (opts) => {
    setFocused(null);
    setHash("overview");
    document.getElementById("stop-count").textContent = "Free roam";
    document.getElementById("stop-label").textContent = "The whole wall";
    currentBox = () => fit(worldBox, 40);
    fly(currentBox(), opts);
  };

  const updateLiveRoom = () => {
    if (!booted) return;
    const v = view();
    const cx = (v.w / 2 - cam.tx) / cam.s;
    const cy = (v.h / 2 - cam.ty) / cam.s;
    let best = null;
    let bestD = Infinity;
    for (const id of roomIds) {
      const b = rooms[id];
      const dx = Math.max(b.x - cx, 0, cx - (b.x + b.w));
      const dy = Math.max(b.y - cy, 0, cy - (b.y + b.h));
      const d = Math.hypot(dx, dy);
      if (d < bestD) { bestD = d; best = id; }
    }
    if (best === liveRoom) return;
    liveRoom = best;
    items.forEach((i) => i.el.classList.toggle("is-live", i.room === best));
    document.querySelectorAll(".bar-rooms a").forEach((a) => a.setAttribute("aria-current", String(a.dataset.go === best)));
    mapSvg.querySelectorAll("[data-map-room]").forEach((r) => r.setAttribute("opacity", r.dataset.mapRoom === best ? "1" : "0.55"));
  };

  const fitText = () => {
    document.querySelectorAll(".fit").forEach((el) => {
      if (!el.firstElementChild || el.firstElementChild.tagName !== "SPAN") {
        const span = document.createElement("span");
        span.textContent = el.textContent;
        el.textContent = "";
        el.appendChild(span);
      }
      const span = el.firstElementChild;
      const cs = getComputedStyle(el);
      const inner = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const prevTransition = el.style.transition;
      el.style.transition = "none";
      el.style.animation = "none";
      el.style.fontStretch = el.dataset.fitStretch + "%";
      el.style.fontSize = "100px";
      const w = span.getBoundingClientRect().width / cam.s;
      el.style.fontSize = (100 * inner) / w + "px";
      el.style.fontStretch = "";
      void el.offsetWidth;
      el.style.transition = prevTransition;
      el.style.animation = "";
    });
  };

  const fitNumerals = () => {
    document.querySelectorAll(".n .numeral").forEach((n) => {
      const tile = n.parentElement;
      const cs = getComputedStyle(tile);
      const inner = tile.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      n.style.transition = "none";
      n.style.animation = "none";
      n.style.fontSize = "";
      n.style.fontStretch = "62.5%";
      n.style.display = "inline-block";
      const w = n.scrollWidth;
      if (w > inner) n.style.fontSize = (parseFloat(getComputedStyle(n).fontSize) * inner) / w + "px";
      n.style.display = "";
      n.style.fontStretch = "";
      void n.offsetWidth;
      n.style.transition = "";
      n.style.animation = "";
    });
  };

  const buildMap = () => {
    const pad = 300;
    const vb = { x: worldBox.x - pad, y: worldBox.y - pad, w: worldBox.w + pad * 2, h: worldBox.h + pad * 2 };
    mapSvg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    mapSvg.dataset.vb = JSON.stringify(vb);
    const colors = { "c-yellow": "#ffe600", "c-blue": "#1b2cf5", "c-black": "#000", "c-paper": "#fff", "c-red": "#ff2e1f", "c-outline": "#cfcfca" };
    roomIds.forEach((id) => {
      const g = document.createElementNS(SVG, "g");
      g.dataset.mapRoom = id;
      posters.filter((p) => p.room === id).forEach((p) => {
        const r = document.createElementNS(SVG, "rect");
        const cls = Object.keys(colors).find((c) => p.el.classList.contains(c));
        Object.entries({ x: p.box.x, y: p.box.y, width: p.box.w, height: p.box.h, fill: colors[cls], stroke: "#000", "stroke-width": 14 }).forEach(([k, val]) => r.setAttribute(k, val));
        g.appendChild(r);
      });
      const t = document.createElementNS(SVG, "text");
      t.setAttribute("class", "map-label");
      t.setAttribute("x", rooms[id].x);
      t.setAttribute("y", rooms[id].y - 40);
      t.textContent = `${roomIds.indexOf(id) + 1} ${roomLabels[id]}`;
      g.appendChild(t);
      mapSvg.appendChild(g);
    });
    const vr = document.createElementNS(SVG, "rect");
    vr.setAttribute("class", "map-view");
    vr.id = "map-view";
    mapSvg.appendChild(vr);
  };

  const drawViewport = () => {
    const vr = document.getElementById("map-view");
    if (!vr) return;
    const v = view();
    Object.entries({ x: -cam.tx / cam.s, y: -cam.ty / cam.s, width: v.w / cam.s, height: v.h / cam.s }).forEach(([k, val]) => vr.setAttribute(k, val));
  };

  mapSvg.addEventListener("click", (e) => {
    stopTour();
    const r = mapSvg.getBoundingClientRect();
    const vb = JSON.parse(mapSvg.dataset.vb);
    const wx = vb.x + ((e.clientX - r.left) / r.width) * vb.w;
    const wy = vb.y + ((e.clientY - r.top) / r.height) * vb.h;
    const hit = posters.find((p) => wx >= p.box.x && wx <= p.box.x + p.box.w && wy >= p.box.y && wy <= p.box.y + p.box.h);
    if (hit) return goRoom(hit.room);
    const v = view();
    fly({ s: cam.s, tx: v.w / 2 - wx * cam.s, ty: v.h / 2 - wy * cam.s });
  });

  let tourTimer = null;
  const tourBtn = document.querySelector("[data-tour-toggle]");
  const stopTour = () => {
    clearTimeout(tourTimer);
    tourTimer = null;
    tourBtn.setAttribute("aria-pressed", "false");
    tourBtn.textContent = "Play tour";
  };
  const scheduleTour = () => {
    clearTimeout(tourTimer);
    tourTimer = setTimeout(() => {
      if (stopIndex === stops.length - 1) return stopTour();
      goStop(stopIndex + 1, { onDone: scheduleTour });
    }, stops[stopIndex].dwell);
  };
  const startTour = (fromStart) => {
    tourBtn.setAttribute("aria-pressed", "true");
    tourBtn.textContent = "Pause tour";
    const first = fromStart ? 1 : (stopIndex + 1) % stops.length;
    if (reduceMotion.matches) {
      goStop(first);
      tourBtn.setAttribute("aria-pressed", "false");
      tourBtn.textContent = "Play tour";
      return;
    }
    goStop(first, { onDone: scheduleTour });
  };
  tourBtn.addEventListener("click", () => (tourTimer || anim ? stopTour() : startTour(false)));
  document.querySelectorAll("[data-tour-start]").forEach((b) => b.addEventListener("click", () => startTour(true)));

  document.querySelectorAll("[data-step]").forEach((b) =>
    b.addEventListener("click", () => {
      stopTour();
      goStop(stopIndex + Number(b.dataset.step));
    })
  );
  document.querySelectorAll("[data-zoom]").forEach((b) =>
    b.addEventListener("click", () => {
      stopTour();
      const v = view();
      const k = b.dataset.zoom === "in" ? 1.35 : 1 / 1.35;
      const s = Math.min(MAX_S, Math.max(MIN_S, cam.s * k));
      const ratio = s / cam.s;
      currentBox = null;
      fly({ s, tx: v.w / 2 - (v.w / 2 - cam.tx) * ratio, ty: v.h / 2 - (v.h / 2 - cam.ty) * ratio });
    })
  );
  document.querySelector("[data-overview]").addEventListener("click", () => {
    stopTour();
    overview();
  });
  document.querySelectorAll("[data-go]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      stopTour();
      goRoom(a.dataset.go);
    })
  );

  const hint = document.querySelector(".dock-hint");
  const dismissHint = () => hint.classList.add("is-gone");

  let drag = null;
  let swallowClick = false;
  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: cam.tx, ty: cam.ty, moved: false };
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 5) {
      drag.moved = true;
      currentBox = null;
      cancel();
      stopTour();
      dismissHint();
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("is-dragging");
    }
    if (drag.moved) {
      cam = { ...cam, tx: drag.tx + dx, ty: drag.ty + dy };
      apply();
    }
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved) swallowClick = true;
    stage.classList.remove("is-dragging");
    drag = null;
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  stage.addEventListener(
    "click",
    (e) => {
      if (swallowClick) {
        swallowClick = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (e.target.closest("a, button")) return;
      const el = e.target.closest(".poster");
      if (!el) return;
      stopTour();
      if (el === focused) return goRoom(stops.find((s) => s.room === el.dataset.room).id);
      focusPoster(posters.find((p) => p.el === el));
    },
    true
  );

  stage.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      cancel();
      stopTour();
      dismissHint();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? view().h : 1;
      const dx = e.deltaX * unit;
      const dy = e.deltaY * unit;
      const v = view();
      currentBox = null;
      if (!e.ctrlKey && Math.abs(dx) > Math.abs(dy)) {
        cam = { ...cam, tx: cam.tx - dx };
        apply();
        return;
      }
      zoomAt(e.clientX - v.left, e.clientY - v.top, Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0018)));
    },
    { passive: false }
  );

  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const onControl = e.target.closest && e.target.closest("button, a, input, textarea");
    const v = view();
    const pan = Math.min(v.w, v.h) * 0.35;
    const panBy = (x, y) => (currentBox = null, fly({ ...cam, tx: cam.tx + x, ty: cam.ty + y }));
    const keys = {
      ArrowLeft: () => panBy(pan, 0),
      ArrowRight: () => panBy(-pan, 0),
      ArrowUp: () => panBy(0, pan),
      ArrowDown: () => panBy(0, -pan),
      "+": () => zoomAt(v.w / 2, v.h / 2, 1.25),
      "=": () => zoomAt(v.w / 2, v.h / 2, 1.25),
      "-": () => zoomAt(v.w / 2, v.h / 2, 0.8),
      "0": () => overview(),
      Escape: () => goStop(stopIndex),
      PageDown: () => goStop(stopIndex + 1),
      PageUp: () => goStop(stopIndex - 1),
      n: () => goStop(stopIndex + 1),
      p: () => goStop(stopIndex - 1),
    };
    if (e.key === " " && !onControl) {
      e.preventDefault();
      stopTour();
      dismissHint();
      return goStop(stopIndex + (e.shiftKey ? -1 : 1));
    }
    if (/^[1-6]$/.test(e.key)) {
      stopTour();
      return goRoom(roomIds[Number(e.key) - 1]);
    }
    const fn = keys[e.key];
    if (!fn) return;
    if (e.key.startsWith("Arrow") && onControl) return;
    e.preventDefault();
    stopTour();
    dismissHint();
    fn();
  });

  const fromHash = (opts) => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id === "overview") return overview(opts);
    if (stops.some((s) => s.id === id)) return goStop(stops.findIndex((s) => s.id === id), opts);
    const p = posters.find((q) => q.el.id === id);
    if (p) return focusPoster(p, opts);
    goStop(0, opts);
  };

  const pinScroll = () => {
    if (stage.scrollTop || stage.scrollLeft) stage.scrollTo(0, 0);
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  };
  stage.addEventListener("scroll", pinScroll);
  stage.addEventListener("focusin", (e) => {
    pinScroll();
    if (!e.target.matches(":focus-visible")) return;
    const el = e.target.closest(".poster");
    if (!el || el === focused) return;
    stopTour();
    focusPoster(posters.find((p) => p.el === el));
  });
  window.addEventListener("scroll", pinScroll);
  window.addEventListener("hashchange", () => fromHash());
  window.addEventListener("resize", () => {
    if (currentBox) fly(currentBox(), { instant: true });
  });

  buildMap();
  cam = fit(rooms.intro);
  apply();
  const boot = () => {
    fitText();
    fitNumerals();
    booted = true;
    pinScroll();
    fromHash({ instant: true });
  };
  boot();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      fitText();
      fitNumerals();
    });
  }
})();
