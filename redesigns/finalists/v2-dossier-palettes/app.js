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

// Scroll reveals: papers are laid on the desk as they come into view. Hidden states
// live in CSS behind `.reveal` (added only here) and prefers-reduced-motion:
// no-preference, so without JS, without IntersectionObserver, or with reduced motion
// everything simply shows. Hero pieces only animate under 1200px (CSS decides); they
// carry a landing wait so the stacked folder plays in order on load, and fall back
// to an immediate reveal when reached later by scrolling.
if ("IntersectionObserver" in window && !reduceMotion.matches) {
  const t0 = performance.now();
  const landingWait = [[".cover", 480], [".polaroid", 880], [".profile-card", 1020], [".ref-slip", 1160]];
  const items = Array.from(document.querySelectorAll(
    ".cover, .polaroid, .profile-card, .ref-slip, .band-head, .letter, .sticky-note, .ledger-hint, .ledger, .case-stack, .tag, .form-sheet, .attach-title, .attach, .envelope"
  ));

  const show = (el, delay) => {
    if (delay > 0) el.style.setProperty("--rv-delay", Math.round(delay) + "ms");
    el.classList.add("is-in");
    revealer.unobserve(el);
  };

  const revealer = new IntersectionObserver(
    (entries) => {
      const elapsed = performance.now() - t0;
      let n = 0;
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.isIntersecting) {
          const wait = landingWait.find(([sel]) => el.matches(sel));
          // Things arriving together are dealt one after another.
          show(el, Math.max(wait ? wait[1] - elapsed : 0, Math.min(n++, 4) * 110));
        } else if (entry.boundingClientRect.bottom < 0) {
          show(el, 0); // already scrolled past (deep link): don't leave it hidden above
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px" }
  );

  items.forEach((el) => {
    el.classList.add("rv");
    revealer.observe(el);
  });
  document.documentElement.classList.add("reveal");
  window.addEventListener("beforeprint", () => items.forEach((el) => show(el, 0)));
}
