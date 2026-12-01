import { parts, roles } from "./data.js";

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, kids = []) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "text") n.textContent = v;
    else if (k === "html") n.innerHTML = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const c of [].concat(kids)) if (c) n.append(c);
  return n;
};

const revOf = { "Sequesto": "E", "HelloScribe AI": "C", "Tambi.ai": "D", "X-Booker": "B", "Inkphase": "F", "Freelance": "A" };
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reducedMotion) document.documentElement.classList.add("reduced");

const listeners = { select: [], hover: [] };
const state = { selected: null, hovered: null };
const on = (ev, fn) => listeners[ev].push(fn);
function selectPart(id) {
  state.selected = id;
  listeners.select.forEach((f) => f(id));
}
function hoverPart(id) {
  if (state.hovered === id) return;
  state.hovered = id;
  listeners.hover.forEach((f) => f(id));
}
const partById = (id) => parts.find((p) => p.id === id);
const partByNo = (no) => parts.find((p) => p.no === no);

function renderPartsList() {
  const ol = $("#parts");
  for (const p of parts) {
    const btn = el("button", { class: "part-btn", type: "button", "data-part": p.id, onclick: () => selectPart(p.id), onmouseenter: () => hoverPart(p.id), onmouseleave: () => hoverPart(null) }, [
      el("span", { class: "balloon-css", text: String(p.no) }),
      el("span", { class: "p-name", text: p.name }),
      el("span", { class: "p-short", text: p.short }),
      el("span", { class: "p-fig", html: `${p.callout} <span>in ${p.builds.length} build${p.builds.length > 1 ? "s" : ""}</span>` }),
    ]);
    ol.append(el("li", {}, btn));
  }
  on("hover", (id) => ol.querySelectorAll(".part-btn").forEach((b) => b.classList.toggle("hot", b.dataset.part === id)));
}

function renderSpecSheet(id) {
  const list = $("#spec-list");
  const sheet = $("#spec-sheet");
  if (!id) {
    sheet.hidden = true;
    list.hidden = false;
    return;
  }
  const p = partById(id);
  const i = parts.indexOf(p);
  const prev = parts[(i + parts.length - 1) % parts.length];
  const next = parts[(i + 1) % parts.length];
  sheet.replaceChildren(...[
    el("button", { class: "sheet-back", type: "button", text: "Back to parts list", onclick: () => selectPart(null) }),
    el("div", { class: "ss-head" }, [el("span", { class: "balloon-css", text: String(p.no) }), el("h2", { text: p.name })]),
    el("p", { class: "ss-summary", text: p.summary }),
    p.modules ? el("ul", { class: "ss-modules", "aria-label": "Sub-assemblies" }, p.modules.map((m) => el("li", { text: m }))) : null,
    ...p.builds.map((b) => el("section", { class: "ss-build" }, [
      el("h3", { text: revOf[b.role] ? `${b.role}, rev ${revOf[b.role]}` : b.role }),
      el("ul", {}, b.items.map((t) => el("li", { text: t }))),
    ])),
    el("p", { class: "ss-stack", html: `<b>Materials</b> ${p.stack.join(", ")}` }),
    el("nav", { class: "ss-nav", "aria-label": "Other parts" }, [
      el("button", { class: "sheet-back", type: "button", text: `Part ${prev.no}: ${prev.name}`, onclick: () => selectPart(prev.id) }),
      el("button", { class: "sheet-back", type: "button", text: `Part ${next.no}: ${next.name}`, onclick: () => selectPart(next.id) }),
    ]),
  ].filter(Boolean));
  list.hidden = true;
  sheet.hidden = false;
  sheet.scrollTop = 0;
}

function layerPins(nos) {
  return el("span", { class: "layer-pins", "aria-label": `Layers ${nos.map((n) => partByNo(n).name).join(", ")}` },
    parts.map((p) => el("span", { class: nos.includes(p.no) ? "" : "off", title: p.name, "aria-hidden": "true", text: String(p.no) })));
}

function renderRevisions() {
  const body = $("#rev-body");
  roles.forEach((r, idx) => {
    const detailId = `rev-${r.rev}`;
    const toggle = el("button", { class: "rev-toggle", type: "button", "aria-expanded": "false", "aria-controls": detailId }, el("span", { class: "rev-co", text: r.company }));
    const row = el("tr", { class: "rev-row", "aria-expanded": "false" }, [
      el("td", {}, el("span", { class: "rev-tri", text: r.rev })),
      el("td", {}, toggle),
      el("td", {}, el("span", { class: "rev-role", text: r.role })),
      el("td", {}, el("span", { class: "rev-date", text: r.period })),
      el("td", {}, el("span", { class: "rev-lead", text: r.lead })),
      el("td", {}, layerPins(r.layers)),
    ]);
    const detail = el("tr", { class: "rev-detail", id: detailId, hidden: "" }, el("td", { colspan: "6" }, el("div", { class: "inner" }, [
      el("div", { class: "meta" }, [el("p", { text: r.what }), el("p", { text: r.where })]),
      el("ul", {}, r.items.map((t) => el("li", { text: t }))),
    ])));
    const setOpen = (open) => {
      row.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-expanded", String(open));
      detail.hidden = !open;
    };
    row.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      setOpen(row.getAttribute("aria-expanded") !== "true");
    });
    if (idx === 1) setOpen(true);
    body.append(row, detail);
  });
}

function renderMaterials() {
  document.querySelectorAll(".mat-part[data-part]").forEach((td) => {
    const wrap = el("span", { class: "layer-pins" });
    td.dataset.part.split(",").map(Number).forEach((no) => {
      const p = partByNo(no);
      wrap.append(el("button", { type: "button", text: String(no), title: `Show part ${no}: ${p.name}`, "aria-label": `Show part ${no}, ${p.name}, in the assembly`, onclick: () => {
        selectPart(p.id);
        window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      } }));
    });
    td.append(wrap);
  });
}

function renderFallback() {
  const box = $("#fallback");
  box.hidden = false;
  for (const p of parts) {
    const b = el("button", { type: "button", "data-part": p.id, onclick: () => selectPart(p.id) }, el("span", { text: `${p.no}  ${p.name}` }));
    box.append(b);
  }
  on("select", (id) => box.querySelectorAll("button").forEach((b) => b.classList.toggle("sel", b.dataset.part === id)));
  $("#hint").textContent = "Select a layer to see where he built it.";
}

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

renderPartsList();
renderRevisions();
renderMaterials();
on("select", renderSpecSheet);

const forceNoGL = new URLSearchParams(location.search).has("nogl");
if (forceNoGL || !webglAvailable()) {
  document.documentElement.classList.add("no-webgl");
  renderFallback();
} else {
  import("./scene.js").then(({ createAssembly }) => {
    createAssembly({ parts, state, on, selectPart, hoverPart, reducedMotion });
  }).catch((err) => {
    console.error(err);
    document.documentElement.classList.add("no-webgl");
    renderFallback();
  });
}

window.__portfolio = { selectPart, state };
