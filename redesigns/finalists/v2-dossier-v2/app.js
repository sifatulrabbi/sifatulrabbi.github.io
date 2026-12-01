const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const tabs = Array.from(document.querySelectorAll(".ledger-row"));
const panelOf = (tab) => document.getElementById(tab.getAttribute("aria-controls"));

function setActive(tab) {
  tabs.forEach((t) => {
    const active = t === tab;
    t.setAttribute("aria-selected", String(active));
    t.tabIndex = active ? 0 : -1;
    panelOf(t).hidden = !active;
  });
}

function selectCase(tab, focus) {
  setActive(tab);
  const panel = panelOf(tab);
  panel.classList.remove("is-entering");
  void panel.offsetWidth;
  panel.classList.add("is-entering");
  if (focus) tab.focus();
}

// Panels are all visible in the markup so the file reads without JS; JS turns them into tabs.
const hashTab = tabs.find((t) => "#" + t.getAttribute("aria-controls") === window.location.hash);
setActive(hashTab || tabs[0]);

tabs.forEach((tab, i) => {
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

// Record entries open their story: activate that tab and bring the cases into view.
document.querySelectorAll("a[data-case]").forEach((link) => {
  link.addEventListener("click", (e) => {
    const tab = document.getElementById(link.dataset.case);
    if (!tab) return;
    e.preventDefault();
    selectCase(tab, false);
    document.querySelector("#cases .band-head").scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
    tab.focus({ preventScroll: true });
    history.replaceState(history.state, "", "#" + tab.getAttribute("aria-controls"));
  });
});

// Scroll-spy: each section lights its own divider, or the one named in data-tab.
const dividers = Array.from(document.querySelectorAll(".divider"));
const sections = Array.from(document.querySelectorAll("main > section"));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const target = entry.target.dataset.tab || entry.target.id;
      dividers.forEach((d) => d.classList.toggle("is-active", d.dataset.target === target));
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);

sections.forEach((s) => observer.observe(s));
dividers[0].classList.add("is-active");

// When the dividers are a horizontal strip (narrow screens), keep the active tab in view.
const strip = document.querySelector(".dividers");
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
    ".cover, .polaroid, .profile-card, .ref-slip, .band-head, .statement, .letter, .sticky-note, .ledger-hint, .ledger, .case-stack, .register-sheet, .tag, .form-sheet, .attach-title, .attach, .notes-sheet, .envelope"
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
