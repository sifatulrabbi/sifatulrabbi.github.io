const tabs = Array.from(document.querySelectorAll(".ledger-row"));

function selectCase(tab, focus) {
  tabs.forEach((t) => {
    const active = t === tab;
    t.setAttribute("aria-selected", String(active));
    t.tabIndex = active ? 0 : -1;
    const panel = document.getElementById(t.getAttribute("aria-controls"));
    panel.hidden = !active;
    if (active) {
      panel.classList.remove("is-entering");
      void panel.offsetWidth;
      panel.classList.add("is-entering");
    }
  });
  if (focus) tab.focus();
}

tabs.forEach((tab, i) => {
  tab.tabIndex = i === 0 ? 0 : -1;
  tab.addEventListener("click", () => selectCase(tab, false));
  tab.addEventListener("keydown", (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (step) {
      e.preventDefault();
      selectCase(tabs[(i + step + tabs.length) % tabs.length], true);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectCase(tabs[0], true);
    } else if (e.key === "End") {
      e.preventDefault();
      selectCase(tabs[tabs.length - 1], true);
    }
  });
});

const dividers = Array.from(document.querySelectorAll(".divider"));
const sections = dividers.map((d) => document.getElementById(d.dataset.target));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      dividers.forEach((d) => d.classList.toggle("is-active", d.dataset.target === entry.target.id));
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);

sections.forEach((s) => observer.observe(s));
dividers[0].classList.add("is-active");

// When the dividers are a horizontal strip (narrow screens), keep the active tab in view.
const strip = document.querySelector(".dividers");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
new MutationObserver(() => {
  if (strip.scrollWidth <= strip.clientWidth + 1) return;
  const active = strip.querySelector(".divider.is-active");
  if (!active) return;
  const left = active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2;
  strip.scrollTo({ left, behavior: reduceMotion.matches ? "auto" : "smooth" });
}).observe(strip, { subtree: true, attributeFilter: ["class"] });
