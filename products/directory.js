(() => {
  const html = document.documentElement;
  const arabic = html.lang === "ar";
  const one = selector => document.querySelector(selector);
  // A single site preference, including the handbook and other open tabs.
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const validTheme = value => value === "light" || value === "dark";
  const readTheme = () => {
    try {
      const saved = localStorage.getItem("theme");
      if (validTheme(saved)) return saved;
      const previous = localStorage.getItem("ghayl-site-theme");
      if (validTheme(previous)) return previous;
    } catch {}
    return null;
  };
  let chosen = readTheme();
  document.addEventListener("ghayl:controls", applyTheme);
  function applyTheme() {
    const mode = chosen || (scheme.matches ? "dark" : "light");
    const light = mode === "light";
    root.classList.toggle("light", light);
    root.dataset.theme = mode;
    const ar = root.lang === "ar";
    const label = light
      ? (ar ? "التبديل إلى الوضع الداكن" : "Switch to dark mode")
      : (ar ? "التبديل إلى الوضع الفاتح" : "Switch to light mode");
    const shape = light
      ? '<path d="M20.8 13.35A9 9 0 0 1 10.65 3.2 9 9 0 1 0 20.8 13.35Z"/>'
      : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>';
    for (const button of document.querySelectorAll("#theme, #theme-toggle, [data-tour-theme]")) {
      button.innerHTML = '<svg aria-hidden="true" focusable="false" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + shape + '</svg>';
      button.title = label;
      button.setAttribute("aria-label", label);
      button.dataset.icon = light ? "moon" : "sun";
      button.hidden = false;
    }
    document.dispatchEvent(new CustomEvent("ghayl:theme", {detail: mode}));
  }
  document.addEventListener("click", event => {
    if (!event.target.closest?.("#theme, #theme-toggle, [data-tour-theme]")) return;
    chosen = root.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem("theme", chosen); } catch {}
    applyTheme();
  });
  window.addEventListener("storage", event => {
    if (event.key === "theme" || event.key === null) {
      chosen = validTheme(event.newValue) ? event.newValue : null;
      applyTheme();
    }
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) { chosen = readTheme(); applyTheme(); }
  });
  scheme.addEventListener?.("change", () => { if (!chosen) applyTheme(); });
  applyTheme();
  try { html.classList.toggle("still", localStorage.getItem("ghaylStill") === "1"); } catch {}

  // Match each preview's Try button. Without scripts the illustrated tour still works.
  for (const link of document.querySelectorAll('#catalog .try[href$="#tour"]')) {
    link.setAttribute("href", link.getAttribute("href").replace(/#tour$/, "#example"));
  }

  const fold = text => text.normalize("NFKC").toLowerCase()
    .replace(/[\u0640\u064b-\u065f\u0670]/g, "").replace(/[أإآٱ]/g, "ا");
  const field = one("#term");
  const options = [...document.querySelectorAll("button[data-goal]")];
  const records = [...document.querySelectorAll("#catalog article")].map(row => ({
    row, text: fold(row.querySelector(".purpose").textContent),
  }));
  const url = new URL(location.href);
  const other = new URL(one(".language").href);
  let goal = options.find(button => button.dataset.goal === url.searchParams.get("goal"))?.dataset.goal || "all";

  function show() {
    options.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.goal === goal)));
    const terms = fold(field.value).split(/\s+/).filter(Boolean);
    let count = 0;
    for (const {row, text} of records) {
      row.hidden = (goal !== "all" && row.dataset.group !== goal) || !terms.every(term => text.includes(term));
      if (!row.hidden) {
        row.style.setProperty("--order", Math.min(count, 5));
        count++;
      }
    }
    one("#empty").hidden = count !== 0;
    one("#count").textContent = arabic ? count + " من " + records.length : count + " of " + records.length;
    if (goal === "all") other.searchParams.delete("goal");
    else other.searchParams.set("goal", goal);
    one(".language").href = other.href;
  }

  function select(value) {
    goal = value;
    show();
    // Only the visitor's broad category is shareable. Keep search text out of URLs.
    const destination = new URL(location.href);
    if (goal === "all") destination.searchParams.delete("goal");
    else destination.searchParams.set("goal", goal);
    destination.hash = "";
    if (/^https?:$/.test(location.protocol)) history.replaceState(null, "", destination);
  }
  options.forEach(button => button.addEventListener("click", () => select(button.dataset.goal)));
  field.addEventListener("input", show);
  field.addEventListener("keydown", event => {
    if (event.isComposing) return;
    if (event.key === "Escape") { field.value = ""; show(); }
    if (event.key === "ArrowDown" || event.key === "Enter") {
      event.preventDefault();
      one("#catalog article:not([hidden]) a.try")?.focus();
    }
  });
  one("#empty button").addEventListener("click", () => {
    field.value = "";
    select("all");
    field.focus();
  });
  one(".filters").hidden = one(".finder").hidden = false;
  show();
})();
