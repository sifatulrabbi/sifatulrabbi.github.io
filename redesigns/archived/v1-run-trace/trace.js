(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t0 = performance.now();
  const elapsedEl = document.querySelector("[data-elapsed]");
  const tokensEl = document.querySelector("[data-tokens]");
  const statusEl = document.querySelector("[data-status]");
  const streamEls = [...document.querySelectorAll("[data-stream]")];
  const afterEls = [...document.querySelectorAll("[data-after-stream]")];

  document.querySelectorAll("[data-dots]").forEach((el) => {
    const n = Number(el.dataset.dots);
    el.innerHTML = Array.from({ length: n }, () => "<i></i>").join("");
  });

  const tokenize = (el) => {
    const parts = el.textContent.match(/\s+|[^\s]{1,7}/g) || [];
    el.textContent = "";
    return parts.map((p) => {
      if (/^\s+$/.test(p)) {
        const t = document.createTextNode(p);
        el.appendChild(t);
        return null;
      }
      const s = document.createElement("span");
      s.className = "tok";
      s.textContent = p;
      el.appendChild(s);
      return s;
    }).filter(Boolean);
  };

  const finish = (count) => {
    tokensEl.textContent = String(count);
    elapsedEl.textContent = ((performance.now() - t0) / 1000).toFixed(2) + "s";
    statusEl.textContent = "completed";
    document.querySelectorAll(".answer .role-agent em").forEach((em) => (em.textContent = "done"));
    statusEl.classList.remove("running");
    afterEls.forEach((el, i) => {
      setTimeout(() => el.classList.add("revealed"), reduced ? 0 : i * 140);
    });
  };

  const run = () => {
    const groups = streamEls.map((el) => ({ el, toks: tokenize(el) }));
    const total = groups.reduce((n, g) => n + g.toks.length, 0);
    if (reduced) {
      finish(total);
      return;
    }
    statusEl.textContent = "running";
    statusEl.classList.add("running");
    afterEls.forEach((el) => el.classList.add("pending"));
    groups.forEach((g) => g.toks.forEach((t) => (t.style.visibility = "hidden")));
    let gi = 0, ti = 0, count = 0, last = null;
    const tick = () => {
      if (last) last.classList.remove("caret");
      const g = groups[gi];
      if (!g) {
        finish(count);
        return;
      }
      const tok = g.toks[ti];
      tok.style.visibility = "visible";
      tok.classList.add("fresh", "caret");
      setTimeout(() => tok.classList.remove("fresh"), 260);
      last = tok;
      count++;
      tokensEl.textContent = String(count);
      elapsedEl.textContent = ((performance.now() - t0) / 1000).toFixed(2) + "s";
      ti++;
      let delay = gi === 0 ? 70 : gi === 1 ? 32 : 22;
      if (ti >= g.toks.length) {
        gi++;
        ti = 0;
        delay = 180;
      }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 350);
  };

  run();

  const links = [...document.querySelectorAll(".spans a")];
  const sections = links.map((a) => document.getElementById(a.dataset.step));
  const bar = document.querySelector("[data-progress]");
  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
    const probe = scrollY + innerHeight * 0.35;
    let active = 0;
    sections.forEach((s, i) => { if (s.offsetTop <= probe) active = i; });
    if (scrollY >= max - 4) active = sections.length - 1;
    links.forEach((a, i) => {
      a.classList.toggle("is-active", i === active);
      a.classList.toggle("is-done", i < active);
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();
})();
