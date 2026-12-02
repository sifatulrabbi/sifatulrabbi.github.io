// Palette comparison tool. Loaded in <head> so the palette applies before first paint.
// Priority: ?palette=<name> in the URL, then the last choice saved in localStorage, else Blueprint.
(function () {
  var PALETTES = [
    ["original", "Original"],
    ["midnight", "Midnight"],
    ["daylight", "Daylight"],
    ["walnut", "Walnut"],
    ["graphite", "Graphite"],
    ["blueprint", "Blueprint"],
    ["cyanotype", "Cyanotype"],
    ["whiteprint", "Whiteprint"],
    ["amber", "Blueprint Amber"],
    ["teal", "Drafting Teal"],
    ["nightshift", "Night Shift"]
  ];
  var KEY = "dossier-palette";
  var names = PALETTES.map(function (p) { return p[0]; });
  var root = document.documentElement;

  function valid(name) { return names.indexOf(name) !== -1; }

  function read() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function save(name) {
    try { localStorage.setItem(KEY, name); } catch (e) { /* storage unavailable: ignore */ }
  }

  function apply(name, persist) {
    if (!valid(name)) return;
    root.setAttribute("data-palette", name);
    if (!persist) return;
    save(name);
    try {
      var url = new URL(window.location.href);
      url.searchParams.set("palette", name);
      history.replaceState(history.state, "", url.toString());
    } catch (e) { /* ignore */ }
  }

  var fromUrl = null;
  try { fromUrl = new URLSearchParams(window.location.search).get("palette"); } catch (e) { /* ignore */ }
  var DEFAULT = "blueprint";
  var initial = valid(fromUrl) ? fromUrl : read();
  if (!valid(initial)) initial = DEFAULT;
  root.setAttribute("data-palette", initial);
  if (fromUrl === initial) save(initial);

  function build() {
    var panel = document.createElement("div");
    panel.className = "pal-switch";
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", "Palette comparison tool");

    var prev = document.createElement("button");
    prev.type = "button";
    prev.textContent = "‹";
    prev.setAttribute("aria-label", "Previous palette");

    var label = document.createElement("label");
    label.setAttribute("for", "pal-select");
    var dot = document.createElement("span");
    dot.className = "pal-dot";
    dot.style.background = "var(--desk)";
    dot.setAttribute("aria-hidden", "true");
    var text = document.createElement("span");
    text.className = "pal-text";
    text.textContent = "Palette";
    label.appendChild(dot);
    label.appendChild(text);

    var select = document.createElement("select");
    select.id = "pal-select";
    PALETTES.forEach(function (p) {
      var o = document.createElement("option");
      o.value = p[0];
      o.textContent = p[1];
      select.appendChild(o);
    });
    var current = root.getAttribute("data-palette");
    select.value = valid(current) ? current : DEFAULT;

    var next = document.createElement("button");
    next.type = "button";
    next.textContent = "›";
    next.setAttribute("aria-label", "Next palette");

    function step(dir) {
      var i = names.indexOf(select.value);
      var n = names[(i + dir + names.length) % names.length];
      select.value = n;
      apply(n, true);
    }

    select.addEventListener("change", function () { apply(select.value, true); });
    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });

    panel.appendChild(prev);
    panel.appendChild(label);
    panel.appendChild(select);
    panel.appendChild(next);
    document.body.appendChild(panel);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
