// A guided model of the three modules. No authentication or application state.
(() => {
  const hero = document.querySelector("main .hero");
  const art = hero?.querySelector(".landscape");
  if (!art) return;
  const language = document.documentElement.lang === "ar" ? "ar" : "en";
  const t = (en, ar) => language === "ar" ? ar : en;
  const steps = [
    ["organizations", t("Teams","الفِرق"), t("Who has access?","من يملك الصلاحية؟"),
      t("Assign a supervisor to a branch. Choose whether their grant covers its departments.",
        "عيّن مشرفًا لفرع وحدّد إن كانت صلاحيته تشمل الأقسام التابعة له.")],
    ["workflows", t("Approvals","الموافقات"), t("Who decides?","من يتّخذ القرار؟"),
      t("Choose a person, unit or role for each step. A request follows its assigned version of the path.",
        "اختر شخصًا أو وحدة أو دورًا لكل خطوة. يتبع الطلب نسخة المسار المرتبطة به.")],
    ["tickets", t("Tickets","التذاكر"), t("When is a reply due?","متى يحين موعد الرد؟"),
      t("Compare the first response with the resolution deadline. Inspect overdue tickets against their service policy.",
        "قارن مهلة الرد الأول بمهلة الحل. راجع التذاكر المتأخرة وفق سياسة الخدمة المرتبطة بها.")]
  ];
  const panel = document.createElement("div");
  panel.className = "workspace-model";
  panel.innerHTML = `
    <div class="model-canvas">
      <svg aria-hidden="true" viewBox="0 0 520 310" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <defs>
          <linearGradient id="wafer" x1="0" x2="1" y1="0" y2="1">
            <stop stop-color="#125078"/><stop offset=".46" stop-color="#0c385a"/><stop offset="1" stop-color="#04162d"/>
          </linearGradient>
          <linearGradient id="edge"><stop stop-color="#096991"/><stop offset=".5" stop-color="#55e5ea"/><stop offset="1" stop-color="#126d96"/></linearGradient>
          <linearGradient id="cap" x1="0" x2="1" y1="0" y2="1">
            <stop stop-color="#6bfbee"/><stop offset="1" stop-color="#009acf"/>
          </linearGradient>
          <pattern id="mesh" width="58" height="28" patternUnits="userSpaceOnUse">
            <path d="M0 0L58 28M58 0L0 28" stroke="#75e6ff" stroke-opacity=".34" stroke-width=".6"/>
          </pattern>
          <path id="tile" d="M0 -84Q8 -84 17 -80 L165 -9 Q183 0 165 9 L17 80 Q0 88 -17 80 L-165 9 Q-183 0 -165 -9 L-17 -80 Q-8 -84 0 -84Z"/>
          <g id="base-tile">
            <use href="#tile" y="10" fill="#071929" stroke="url(#edge)" stroke-width="1.6"/>
            <use href="#tile" y="5" fill="url(#edge)" opacity=".68"/>
            <use href="#tile" fill="url(#wafer)" stroke="#84efff" stroke-width="1.4"/>
            <use href="#tile" fill="url(#mesh)"/>
            <path d="M-154 0L0 73 154 0 0 -73Z" stroke="#6ae3fa" stroke-opacity=".45" stroke-dasharray="2 5"/>
          </g>
          <g id="module-block">
            <path d="M-19 -11V7L0 17 19 7V-11Z" fill="#077a9e" stroke="#5deef5"/>
            <path d="M-19 -11L0 -21 19 -11 0 -1Z" fill="url(#cap)" stroke="#c3feff"/>
            <path d="M0 -1V17" stroke="#80f6ff"/>
          </g>
        </defs>
        <path d="M0 148L260 16 520 148 260 284Z" stroke="#3397c9" stroke-opacity=".4" stroke-dasharray="3 8"/>
        <g transform="translate(260 204)"><use href="#base-tile"/><path d="M-78 47l46 22m17 8 9 4" stroke="#94ffff" stroke-width="3"/></g>
        <g transform="translate(260 158)"><use href="#base-tile"/><path d="M55 58l63-31" stroke="#a3f7ff" stroke-width="3"/></g>
        <g transform="translate(260 111)">
          <use href="#base-tile"/>
          <g class="m-diagram">
            <path d="M0 -32V3M-85 28V4H85V28M0 4V28" stroke="#52f2f9" stroke-width="3"/>
            <use href="#module-block" y="-33"/><use href="#module-block" y="32"/>
            <use href="#module-block" x="-85" y="26"/><use href="#module-block" x="85" y="26"/>
          </g>
          <g class="m-diagram">
            <path d="M-118 0H-81L0 -40 83 0H112M-81 0L0 40 83 0" stroke="#9dfaff" stroke-width="2.6" stroke-dasharray="6 5"/>
            <use href="#module-block" x="-100"/><use href="#module-block" y="-40"/>
            <use href="#module-block" y="40"/><use href="#module-block" x="100"/>
            <path d="M89 -12l8 5 14-12" stroke="#003652" stroke-width="3"/>
          </g>
          <g class="m-diagram">
            <ellipse rx="90" ry="46" fill="#031e36" stroke="#95fbf5" stroke-width="2"/>
            <ellipse rx="72" ry="35" stroke="#3ed6fb" stroke-width="6" stroke-dasharray="2 13"/>
            <path d="M0 -23V0L37 11" stroke="#fff" stroke-width="5"/><circle r="6" fill="#39ece9"/>
          </g>
        </g>
        <g stroke="#74e5fc" stroke-dasharray="3 6" opacity=".75">
          <path d="M88 116V204M432 116V204M260 200V284"/>
        </g>
        <path d="M23 43V22H44M476 22H497V43M23 267V288H44M476 288H497V267" stroke="#438bb6"/>
      </svg>
    </div>
    <div class="model-select" role="group"></div>
    <div class="model-note" aria-live="polite" aria-atomic="true">
      <strong></strong><div></div><a></a>
    </div>`;
  const group = panel.querySelector(".model-select");
  group.setAttribute("aria-label", t("Explore a module", "استكشف وحدة"));
  const note = panel.querySelector(".model-note");
  const link = note.querySelector("a");
  const diagrams = panel.querySelectorAll(".m-diagram");
  function select(index) {
    const [slug, label, title, detail] = steps[index];
    [...group.children].forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === index));
      diagrams[i].classList.toggle("selected", i === index);
    });
    note.querySelector("strong").textContent = title;
    note.querySelector("div").textContent = detail;
    link.href = `/docs/${language}/${slug}/`;
    link.textContent = t(label + " guide →", "دليل " + label + " ←");
  }
  steps.forEach((step, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = step[1];
    button.addEventListener("click", () => select(index));
    group.append(button);
  });
  const topic = new URLSearchParams(location.search).get("module");
  const initial = steps.findIndex(step => step[0] === topic);
  select(initial < 0 ? 1 : initial);
  // Keep the brand artwork as the no-script fallback.
  art.replaceWith(panel);
  hero.classList.add("model-ready");
})();
