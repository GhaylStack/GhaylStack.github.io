(() => {
  const html = document.documentElement;
  const arabic = html.lang === "ar";
  const one = selector => document.querySelector(selector);
  const theme = one("#theme");
  const apply = light => {
    html.classList.toggle("light", light);
    theme.textContent = light ? "☾" : "☼";
    theme.setAttribute("aria-pressed", String(light));
  };
  let preference;
  try { preference = localStorage.getItem("theme"); } catch {}
  try { html.classList.toggle("still", localStorage.getItem("ghaylStill") === "1"); } catch {}
  apply(preference ? preference === "light" : matchMedia("(prefers-color-scheme:light)").matches);
  theme.hidden = false;
  theme.addEventListener("click", () => {
    apply(!html.classList.contains("light"));
    try { localStorage.setItem("theme", html.classList.contains("light") ? "light" : "dark"); } catch {}
  });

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
