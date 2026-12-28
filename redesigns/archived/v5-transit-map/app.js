(() => {
  const NS = "http://www.w3.org/2000/svg";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const LINES = {
    A: { name: "Agents", home: 240, start: 540, conv: 276 },
    B: { name: "Backend", home: 280, start: 170, conv: 292 },
    F: { name: "Frontend", home: 320, start: 330, conv: 308 },
    I: { name: "Infrastructure", home: 360, start: 170, conv: 324 },
  };
  const ORDER = ["A", "B", "F", "I"];
  const BREAKS = [[0, 110], [370, 110], [480, 0], [720, 0], [790, 70], [880, 70], [950, 0]];
  const CONV_X = 1030;
  const TERM = { x: 1140, y: 300, r: 40 };
  const PSY = { y: 120, x0: 40, x1: 540 };

  const STATIONS = [
    {
      id: "college", x: PSY.x1, psych: true, label: "above",
      name: "Dhaka College", board: "DHAKA COLLEGE", role: "BS in Psychology", dates: "2019 – 2023", place: "Dhaka, Bangladesh",
      blurb: "The degree is in psychology, not computer science.",
      lines: ["P"],
      rows: [["P", "BS in Psychology, Dhaka College, 2019 – 2023."], ["P", "Self-taught as an engineer."]],
    },
    {
      id: "freelance", x: 170, label: "below",
      name: "Freelance", board: "FREELANCE", role: "Software Engineer", dates: "Nov 2021 – present", place: "Remote, alongside main roles",
      blurb: "Client backends and deployments.",
      lines: ["B", "I"],
      rows: [
        ["B", "Weather-data ingestion backend on Apache Cassandra for high write throughput, with API-key access and architecture docs."],
        ["B", "Parcel-tracking platform: tracking, dashboard, auth, email/SMS notifications."],
        ["B", "Boutique hotel management system."],
        ["I", "CI/CD and deployments with GitHub Actions, AWS, and DigitalOcean."],
      ],
    },
    {
      id: "xbooker", x: 330, label: "below",
      name: "X-Booker", board: "X-BOOKER", role: "Full-Stack Developer & Project Lead", dates: "Apr 2022 – Feb 2024", place: "UK (remote, contract)",
      blurb: "Lead management, booking, and project-management SaaS for surveyors.",
      lines: ["B", "F", "I"],
      rows: [
        ["B", "Worked directly with the founder; designed and built about 90% of the product single-handedly."],
        ["B", "Lead-automation pipeline turning incoming leads into calendar entries, kanban items, and map pins."],
        ["A", "AI assistant that could list tasks and calendar events, draft and send email, update lead status, and report."],
        ["F", "In-app calling with automatic call recording."],
        ["I", "Deployed on Kubernetes (GKE) with container CI."],
        ["B", "Onboarded and mentored a junior developer."],
      ],
    },
    {
      id: "helloscribe", x: 540, label: "aboveLeft",
      name: "HelloScribe AI", board: "HELLOSCRIBE AI", role: "Co-Founder & Lead Full-Stack Developer", dates: "Nov 2022 – Jun 2024", place: "Florida, USA (remote; co-founder from Feb 2024)",
      blurb: "AI writing and research SaaS, a thinking partner for writers and researchers.",
      lines: ["A", "B", "F"],
      rows: [
        ["A", "Agent with multi-step planning, sub-agents, agent-rendered UIs, and deep research on GPT-3/3.5, before native tool calling existed."],
        ["B", "Scaled the agent backend with Redis pub/sub and async Python; held 5,000+ concurrent users in load tests."],
        ["B", "Led a team of four developers through the v2 rebuild: architecture, code review, product alignment."],
        ["F", "Collaborative user-and-agent document editing from scratch with Tiptap."],
        ["F", "Cut frontend memory on data-heavy screens from 2 GB to about 300 MB."],
        ["B", "Migrated 2,000+ users’ data through three schema reshapes with zero loss or corruption."],
        ["B", "Rebuilt v2 authentication on Auth0 with MFA; built pay-as-you-go billing with subscriptions (Stripe, Togai)."],
        ["B", "Built a buffered logger sending incident alerts to Slack, speeding up the team’s response."],
        ["F", "Learned Vue in about a week to take on the frontend."],
      ],
    },
    {
      id: "tambi", x: 670, label: "above",
      name: "Tambi.ai", board: "TAMBI.AI", role: "Full-Stack & AI Developer", dates: "Aug 2024 – Oct 2024", place: "New York, USA (remote, contract)",
      blurb: "Customer-support automation combining LLM agents with live human handover.",
      lines: ["A", "B", "F"],
      rows: [
        ["A", "Optimized the agent’s prompts, cutting prompt tokens by half and ensuring cache hits."],
        ["A", "Built and deployed a tenant-isolated, cron-based LLM pipeline for conversation insights."],
        ["F", "Built an embeddable chat widget from scratch with origin-scoped keys."],
        ["B", "Made the Python/FastAPI database layer fully async to raise request concurrency."],
      ],
    },
    {
      id: "sequesto", x: 835, label: "below",
      name: "Sequesto BV", board: "SEQUESTO BV", role: "Full-Stack & AI Developer", dates: "Oct 2024 – Nov 2026", place: "Melsele, Belgium (remote, contract)",
      blurb: "B2B AI-powered RFX response and agentic productivity SaaS.",
      lines: ["A", "B", "F", "I"],
      rows: [
        ["A", "Designed and built James, the product’s core AI agent: around 600 weekly active users across 50+ companies. It played an important part in the company’s funding round."],
        ["A", "Led feature planning and code review once a second AI developer joined."],
        ["A", "Designed and shipped document generation and editing, long-term memory, collaborative file editing, RAG, web scraping, auto-compaction, Slack and Microsoft Teams integration, and an early skills system."],
        ["A", "Delivered agentic DOCX generation in 3 weeks and PPTX in 5 weeks, meeting early customer needs."],
        ["A", "Automated evals of the agent’s DOCX/PPTX output against CTO-defined standards and domain research."],
        ["A", "Researched and fixed two reliability blockers: DOCX/PPTX editing went from unpredictable to near-100% reliable, and a backend rework made agent stalls rare."],
        ["B", "Rewrote the agent’s capabilities from TypeScript to Go in 2 weeks with no performance loss."],
        ["F", "Built the chat frontend plus kanban, timeline, and third-party OAuth sign-in UIs."],
      ],
    },
    {
      id: "inkphase", x: 990, label: "above",
      name: "Inkphase", board: "INKPHASE", role: "Senior Software Engineer (part-time)", dates: "May 2026 – Jun 2026", place: "Remote",
      blurb: "Brought in to finalize a news portal system.",
      lines: ["A", "B", "I"],
      rows: [
        ["A", "Cut AI assessment costs from cents to fractions of a cent."],
        ["B", "Fixed caching gaps in the Laravel backend."],
        ["I", "Introduced Docker for local development and deployment."],
        ["A", "Advised on the design of the portal’s AI agent."],
      ],
    },
    {
      id: "team", x: TERM.x, terminus: true,
      name: "Your team", board: "YOUR TEAM", role: "Next stop", dates: "Open now", place: "Remote, from Dhaka, Bangladesh",
      blurb: "Open to full-stack and AI roles.",
      lines: ["A", "B", "F", "I"],
      rows: [
        ["A", "Customer-facing AI agents, shipped to production, with the whole stack around them."],
        ["B", "Turns loosely defined product needs into a technical plan and working software."],
        ["F", "Learns whatever the feature needs: Vue in a week, C#, Go, AWS, Kubernetes."],
        ["I", "Works EU or US business hours; worked Belgian business hours from Bangladesh for two years."],
      ],
      contact: true,
    },
  ];

  const FACTS = [
    ["5 yrs", "Building full-stack and AI products for startups", "Whole network", "ABFI"],
    ["~600", "Weekly active users across 50+ companies on the agent he designed and built", "Sequesto", "A"],
    ["3 wk", "Agentic DOCX generation shipped; PPTX in 5 weeks", "Sequesto", "A"],
    ["2 wk", "Full agent port to Go, performance preserved", "Sequesto", "B"],
    ["5,000+", "Concurrent users held in load tests", "HelloScribe", "B"],
    ["~300 MB", "Frontend memory on data-heavy screens, down from 2 GB", "HelloScribe", "F"],
    ["2,000+", "Users migrated through 3 schema reshapes, zero data loss", "HelloScribe", "B"],
    ["~90%", "Of a SaaS product built single-handedly", "X-Booker", "BFI"],
    ["GPT-3", "Building agents since, before native tool calling", "HelloScribe", "A"],
  ];

  const ROUTES = {
    A: ["Custom agent harnesses", "RAG", "pgvector", "ChromaDB", "Prompt engineering", "Context engineering", "Evals (LLM-as-a-judge and rubric-based)"],
    B: ["Node.js", "Bun", "Fastify", "Express", "FastAPI", "Flask", "GraphQL", "REST", "Socket.IO", "Hocuspocus (Yjs)", "PostgreSQL", "Redis", "MongoDB", "Cassandra", "Elasticsearch", "Auth0"],
    F: ["React", "Next.js", "Vue", "React Native", "Vite", "Tailwind CSS", "Zustand", "Redux", "Tiptap"],
    I: ["AWS Lambda, SQS", "AWS ECS/Fargate, S3, EC2", "GCP (GKE, Kubernetes)", "Azure (AI Foundry, Entra ID)", "Docker", "Render", "GitHub Actions", "NGINX", "Cloudflare"],
  };

  const QUOTES = [
    ["He designed and built our AI agent, the core of our product, and it played an important part in our funding round.", "Evrard t’Serstevens", "Co-Founder & CTO, SEQUESTO BV"],
    ["His ability to oversee both front-end and back-end deliverables made him an indispensable asset to the team.", "Paul Thompson", "CEO & Founder, HelloScribe"],
    ["I would bring him a product need, often loosely defined, and he would come back with a clear technical plan and then build it.", "Evrard t’Serstevens", "Co-Founder & CTO, SEQUESTO BV"],
    ["Sifatul is a fast learner, constantly seeking new knowledge and skills.", "Paul Thompson", "CEO & Founder, HelloScribe"],
    ["…I recommend him strongly and without reservation for AI engineering, full-stack, or backend roles.", "Evrard t’Serstevens", "Co-Founder & CTO, SEQUESTO BV"],
  ];

  const LINE_NAME = { A: "Agents", B: "Backend", F: "Frontend", I: "Infrastructure", P: "Psychology" };

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  };
  const h = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const bullet = (l) => {
    const b = h("span", `bullet b${l}`, l);
    b.title = `${LINE_NAME[l]} line`;
    return b;
  };

  const shift = (x) => {
    for (let i = 0; i < BREAKS.length - 1; i++) {
      const [x0, s0] = BREAKS[i];
      const [x1, s1] = BREAKS[i + 1];
      if (x <= x1) return x <= x0 ? s0 : s0 + ((x - x0) / (x1 - x0)) * (s1 - s0);
    }
    return BREAKS[BREAKS.length - 1][1];
  };
  const yAt = (l, x) => LINES[l].home + shift(x);

  const waypoints = (l) => {
    const L = LINES[l];
    const pts = [[L.start, yAt(l, L.start)]];
    for (const [bx] of BREAKS) if (bx > L.start) pts.push([bx, yAt(l, bx)]);
    const d = Math.abs(L.conv - L.home);
    pts.push([CONV_X, L.home], [CONV_X + d, L.conv], [TERM.x - 6, L.conv]);
    return pts;
  };

  const roundPath = (pts, r) => {
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [px, py] = pts[i - 1];
      const [cx, cy] = pts[i];
      const [nx, ny] = pts[i + 1];
      const l1 = Math.hypot(cx - px, cy - py);
      const l2 = Math.hypot(nx - cx, ny - cy);
      const rr = Math.min(r, l1 / 2, l2 / 2);
      const ax = cx - ((cx - px) / l1) * rr;
      const ay = cy - ((cy - py) / l1) * rr;
      const bx = cx + ((nx - cx) / l2) * rr;
      const by = cy + ((ny - cy) / l2) * rr;
      d += ` L${ax.toFixed(1)},${ay.toFixed(1)} Q${cx},${cy} ${bx.toFixed(1)},${by.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    return d + ` L${last[0]},${last[1]}`;
  };

  const svg = document.getElementById("map");
  svg.setAttribute("viewBox", "20 66 1180 470");

  const defs = el("defs", {}, svg);
  const pat = el("pattern", { id: "hatch", width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
  el("line", { x1: 0, y1: 0, x2: 0, y2: 8, class: "hatch" }, pat);

  const zone = el("g", { class: "zone" }, svg);
  el("rect", { x: 486, y: 214, width: 112, height: 214, rx: 10, fill: "url(#hatch)", class: "zone-r" }, zone);
  const zt = el("text", { x: 542, y: 400, class: "zone-t", "text-anchor": "middle" }, zone);
  zt.textContent = "Before native";
  const zt2 = el("text", { x: 542, y: 416, class: "zone-t", "text-anchor": "middle" }, zone);
  zt2.textContent = "tool calling";

  const psy = el("g", { class: "psy" }, svg);
  el("path", { d: `M${PSY.x0},${PSY.y} L${PSY.x1},${PSY.y}`, class: "line lP draw", pathLength: 1, style: "--i:0" }, psy);
  el("line", { x1: PSY.x0, y1: PSY.y - 11, x2: PSY.x0, y2: PSY.y + 11, class: "endbar draw-fade" }, psy);
  const pl = el("text", { x: PSY.x0, y: PSY.y - 22, class: "line-name" }, psy);
  pl.textContent = "Psychology line, 2019";
  el("path", { d: `M${PSY.x1},${PSY.y + 12} L${PSY.x1},${yAt("A", PSY.x1) - 12}`, class: "transfer draw-fade" }, psy);

  const linesG = el("g", {}, svg);
  ORDER.forEach((l, i) => {
    el("path", { d: roundPath(waypoints(l), 16), class: `line l${l} draw`, pathLength: 1, style: `--i:${i + 1}` }, linesG);
  });

  const stnG = el("g", {}, svg);
  const nodes = {};
  const select = (id, fromUser) => {
    const s = STATIONS.find((x) => x.id === id);
    Object.values(nodes).forEach((n) => n.classList.toggle("on", n === nodes[id]));
    renderBoard(s, fromUser);
  };

  STATIONS.forEach((s, idx) => {
    const g = el("g", { class: "stn draw-pop", tabindex: 0, role: "button", "aria-label": `${s.name}, ${s.role}, ${s.dates}`, style: `--j:${idx}` }, stnG);
    nodes[s.id] = g;
    let top, bot, cx = s.x;
    if (s.terminus) {
      el("circle", { cx: TERM.x, cy: TERM.y, r: TERM.r, class: "term-ring" }, g);
      el("circle", { cx: TERM.x, cy: TERM.y, r: TERM.r - 15, class: "term-in" }, g);
      const t1 = el("text", { x: TERM.x, y: TERM.y + TERM.r + 26, "text-anchor": "middle", class: "stn-name big" }, g);
      t1.textContent = "Your team";
      const t2 = el("text", { x: TERM.x, y: TERM.y + TERM.r + 44, "text-anchor": "middle", class: "stn-date" }, g);
      t2.textContent = "Next stop";
      const t3 = el("text", { x: TERM.x, y: TERM.y - TERM.r - 14, "text-anchor": "middle", class: "stn-date" }, g);
      t3.textContent = "Terminus";
      return;
    }
    if (s.psych) {
      top = PSY.y - 11; bot = PSY.y + 11;
    } else {
      const ys = s.lines.map((l) => yAt(l, s.x));
      top = Math.min(...ys) - 11; bot = Math.max(...ys) + 11;
    }
    el("rect", { x: cx - 11, y: top, width: 22, height: bot - top, rx: 11, class: "cap" }, g);
    const left = s.label === "aboveLeft";
    const ly = s.label === "below" ? bot + 28 : top - 34;
    const lx = left ? cx - 20 : cx;
    const anchor = left ? "end" : "middle";
    const n = el("text", { x: lx, y: ly, "text-anchor": anchor, class: "stn-name" }, g);
    n.textContent = s.name;
    const dt = el("text", { x: lx, y: ly + 19, "text-anchor": anchor, class: "stn-date" }, g);
    dt.textContent = s.dates;
  });

  Object.entries(nodes).forEach(([id, g]) => {
    g.addEventListener("click", () => select(id, true));
    g.addEventListener("mouseenter", () => select(id, true));
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(id, true); }
    });
  });

  const legend = document.getElementById("legend");
  [...ORDER, "P"].forEach((l) => {
    const li = h("li", `lg lg${l}`);
    li.append(bullet(l), h("span", "", `${LINE_NAME[l]}${l === "P" ? " (closed 2023)" : ""}`));
    legend.append(li);
  });

  const FLAP = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let flapTimer;
  const flap = (node, text) => {
    clearInterval(flapTimer);
    if (reduced) { node.textContent = text; return; }
    let f = 0;
    const total = 10;
    flapTimer = setInterval(() => {
      f++;
      node.textContent = text.split("").map((c, i) => (c === " " || f > total * (i + 1) / text.length + 2 ? c : FLAP[(Math.random() * FLAP.length) | 0])).join("");
      if (f > total + 3) { clearInterval(flapTimer); node.textContent = text; }
    }, 34);
  };

  const renderBoard = (s, animate) => {
    const name = document.getElementById("bName");
    if (animate) flap(name, s.board); else name.textContent = s.board;
    document.getElementById("bRole").textContent = s.role;
    document.getElementById("bMeta").textContent = `${s.dates}. ${s.place}`;
    document.getElementById("bBlurb").textContent = s.blurb;
    const bl = document.getElementById("bLines");
    bl.replaceChildren(...s.lines.map(bullet));
    const rows = document.getElementById("bRows");
    rows.replaceChildren(...s.rows.map(([l, t]) => {
      const li = h("li");
      li.append(bullet(l), h("span", "", t));
      return li;
    }));
    if (s.contact) {
      const li = h("li", "board-contact");
      const a = h("a", "", "Email hello@sifatulrabbi.com");
      a.href = "mailto:hello@sifatulrabbi.com";
      li.append(a);
      rows.append(li);
    }
  };
  select("sequesto", false);

  const clock = document.getElementById("clock");
  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }).format(new Date());
  };
  tick();
  setInterval(tick, 15000);

  const factRows = document.getElementById("factRows");
  FACTS.forEach(([fig, what, where, lines]) => {
    const li = h("li");
    const fg = h("span", "bb-fig", fig);
    const wl = h("span", "bb-lines");
    lines.split("").forEach((l) => wl.append(bullet(l)));
    li.append(fg, h("span", "bb-what", what), h("span", "bb-where", where), wl);
    factRows.append(li);
  });

  const strip = document.getElementById("strip");
  const chrono = ["college", "freelance", "xbooker", "helloscribe", "tambi", "sequesto", "inkphase"];
  const startIdx = { A: 3, B: 1, F: 2, I: 1 };
  [...chrono].reverse().forEach((id) => {
    const s = STATIONS.find((x) => x.id === id);
    const ci = chrono.indexOf(id);
    const li = h("li", "st");
    const when = h("div", "st-when");
    when.append(h("span", "st-dates", s.dates), h("span", "st-place", s.place));
    const lanes = h("div", "st-lanes");
    if (s.psych) {
      const ln = h("span", "lane lP");
      ln.style.setProperty("--k", 0);
      lanes.append(ln);
      const cap = h("span", "lane-cap");
      cap.style.setProperty("--a", 0);
      cap.style.setProperty("--b", 0);
      lanes.append(cap);
    } else {
      ORDER.forEach((l, k) => {
        if (ci < startIdx[l]) return;
        const ln = h("span", `lane l${l}${ci === startIdx[l] ? " first" : ""}`);
        ln.style.setProperty("--k", k);
        lanes.append(ln);
      });
      const ks = s.lines.map((l) => ORDER.indexOf(l));
      const cap = h("span", "lane-cap");
      cap.style.setProperty("--a", Math.min(...ks));
      cap.style.setProperty("--b", Math.max(...ks));
      lanes.append(cap);
    }
    const body = h("div", "st-body");
    const head = h("div", "st-head");
    head.append(h("h3", "", s.name));
    const bl = h("span", "st-bullets");
    s.lines.forEach((l) => bl.append(bullet(l)));
    head.append(bl);
    body.append(head, h("p", "st-role", s.role), h("p", "st-blurb", s.blurb));
    const ul = h("ul", "st-rows");
    s.rows.forEach(([l, t]) => {
      const r = h("li");
      r.append(bullet(l), h("span", "", t));
      ul.append(r);
    });
    body.append(ul);
    li.append(when, lanes, body);
    strip.append(li);
  });

  const routes = document.getElementById("routes");
  ORDER.forEach((l) => {
    const col = h("div", `route r${l}`);
    const hd = h("div", "route-head");
    hd.append(bullet(l), h("h3", "", `${LINE_NAME[l]} line`));
    col.append(hd);
    const ul = h("ul");
    ROUTES[l].forEach((t) => ul.append(h("li", "", t)));
    col.append(ul);
    routes.append(col);
  });

  let qi = 0;
  let qTimer;
  const fig = document.getElementById("annFig");
  const showQ = (i) => {
    qi = (i + QUOTES.length) % QUOTES.length;
    const [q, who, role] = QUOTES[qi];
    fig.classList.remove("in");
    void fig.offsetWidth;
    document.getElementById("annQ").textContent = `“${q}”`;
    const c = document.getElementById("annC");
    c.replaceChildren(h("strong", "", who), h("span", "", role));
    document.getElementById("annN").textContent = `${qi + 1} / ${QUOTES.length}`;
    fig.classList.add("in");
  };
  const auto = () => {
    clearInterval(qTimer);
    if (!reduced) qTimer = setInterval(() => showQ(qi + 1), 8000);
  };
  document.getElementById("annPrev").addEventListener("click", () => { showQ(qi - 1); auto(); });
  document.getElementById("annNext").addEventListener("click", () => { showQ(qi + 1); auto(); });
  const ann = document.querySelector(".announce");
  ann.addEventListener("mouseenter", () => clearInterval(qTimer));
  ann.addEventListener("mouseleave", auto);
  ann.addEventListener("focusin", () => clearInterval(qTimer));
  showQ(0);
  auto();

  const ns = document.getElementById("nextstop");
  const onScroll = () => ns.classList.toggle("show", window.scrollY > 640);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (!reduced) document.body.classList.add("animate");
})();
