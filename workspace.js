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
  const scenarios = [
    {
      control: t("Include departments", "تضمين الأقسام"),
      off: t("Branch only", "الفرع فقط"),
      on: t("Branch + 3 departments", "الفرع و٣ أقسام")
    },
    {
      control: t("Use delegation", "تفعيل التفويض"),
      off: t("Manager reviews leave", "المدير يراجع الإجازة"),
      on: t("Deputy reviews leave", "النائب يراجع الإجازة")
    },
    {
      control: t("Advance one hour", "تقديم الوقت ساعة"),
      off: t("First reply due in 30 min", "بقيت ٣٠ دقيقة للرد الأول"),
      on: t("First reply 30 min late", "تأخّر الرد الأول ٣٠ دقيقة")
    }
  ];
  const enabled = scenarios.map(() => false);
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
          <linearGradient id="lit-core" x1="0" x2="1" y1="0" y2="1">
            <stop stop-color="#fffad2"/><stop offset="1" stop-color="#ffae53"/>
          </linearGradient>
          <radialGradient id="signal">
            <stop stop-color="#ffbf52" stop-opacity=".82"/><stop offset="1" stop-color="#fb8524" stop-opacity="0"/>
          </radialGradient>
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
          <g id="active-block">
            <ellipse rx="46" ry="26" fill="url(#signal)" cy="6"/>
            <use href="#module-block"/>
            <path d="M-19 -11V7L0 17 19 7V-11Z" fill="#b97330" stroke="#ffedac"/>
            <path d="M-19 -11L0 -21 19 -11 0 -1Z" fill="url(#lit-core)" stroke="#fff7de"/>
            <path d="M0 -1V17" stroke="#ffeaaa"/>
          </g>
        </defs>
        <path d="M0 148L260 16 520 148 260 284Z" stroke="#3397c9" stroke-opacity=".4" stroke-dasharray="3 8"/>
        <g transform="translate(260 204)"><use href="#base-tile"/><path class="m-edge" d="M-152 19L0 93L151 20" stroke="#94ffff" stroke-width="3"/></g>
        <g transform="translate(260 158)"><use href="#base-tile"/><path class="m-edge" d="M152 19L0 93L-151 20" stroke="#a3f7ff" stroke-width="3"/></g>
        <g transform="translate(260 111)">
          <use href="#base-tile"/>
          <g class="m-diagram">
            <path d="M0 -32V3M-85 28V4H85V28M0 4V28" stroke="#66bad9" stroke-width="3" stroke-dasharray="4 7"/>
            <g class="m-off">
              <use href="#module-block" y="32"/><use href="#module-block" x="-85" y="26"/><use href="#module-block" x="85" y="26"/>
            </g>
            <g class="m-on">
              <path class="m-route" d="M0 -32V4H-85V28M0 4H85V28M0 4V28" pathLength="1"/>
              <use href="#active-block" y="32"/><use href="#active-block" x="-85" y="26"/><use href="#active-block" x="85" y="26"/>
            </g>
            <use href="#active-block" y="-33"/>
          </g>
          <g class="m-diagram">
            <path d="M-100 0L0 -45 100 0 0 45Z" stroke="#9dfaff" stroke-width="2.6" stroke-dasharray="6 5"/>
            <g class="m-off">
              <path class="m-route" d="M-100 0L0 -45 100 0" pathLength="1"/>
              <use href="#active-block" y="-45"/><use href="#module-block" y="45"/>
            </g>
            <g class="m-on">
              <path class="m-route" d="M-100 0L0 45 100 0" pathLength="1"/>
              <use href="#module-block" y="-45"/><use href="#active-block" y="45"/>
            </g>
            <use href="#module-block" x="-100"/><use href="#module-block" x="100"/>
            <path d="M89 -12l8 5 14-12" stroke="#003652" stroke-width="3"/>
          </g>
          <g class="m-diagram">
            <g transform="scale(1 .55)">
              <circle r="90" fill="#031e36" stroke="#95fbf5" stroke-width="3"/>
              <circle r="74" stroke="#3ed6fb" stroke-width="9" stroke-dasharray="3 16.374"/>
              <path d="M-66 -38A76 76 0 0 1 -38 -66" stroke="#ffca68" stroke-width="8"/>
              <path class="m-hand" d="M0 0L-53 -14" stroke="#ffe6a4" stroke-width="7"/>
              <path d="M0 0V59" stroke="#fff" stroke-width="4"/>
              <circle r="8" fill="#39ece9"/>
            </g>
          </g>
        </g>
        <g stroke="#74e5fc" stroke-dasharray="3 6" opacity=".75">
          <path d="M88 116V204M432 116V204M260 200V284"/>
        </g>
        <path d="M23 43V22H44M476 22H497V43M23 267V288H44M476 288H497V267" stroke="#438bb6"/>
      </svg>
    </div>
    <div class="model-select" role="group"></div>
    <div class="model-example">
      <button type="button" class="model-experiment" aria-controls="model-result"></button>
      <div><span>${t("Example", "مثال")}</span><output id="model-result"></output></div>
    </div>
    <div class="model-note" aria-live="polite" aria-atomic="true">
      <strong></strong><div></div><a></a>
    </div>`;
  const group = panel.querySelector(".model-select");
  group.setAttribute("aria-label", t("Explore a module", "استكشف وحدة"));
  const note = panel.querySelector(".model-note");
  const link = note.querySelector("a");
  const diagrams = panel.querySelectorAll(".m-diagram");
  const toggle = panel.querySelector(".model-experiment");
  const outcome = panel.querySelector("#model-result");
  let current = 0;
  function renderCase() {
    const sample = scenarios[current];
    panel.classList.toggle("model-active", enabled[current]);
    toggle.textContent = sample.control;
    toggle.setAttribute("aria-pressed", String(enabled[current]));
    outcome.textContent = enabled[current] ? sample.on : sample.off;
  }
  toggle.addEventListener("click", () => {
    enabled[current] = !enabled[current];
    renderCase();
  });
  function select(index) {
    current = index;
    renderCase();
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
    button.addEventListener("keydown", event => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const forward = event.key === (language === "ar" ? "ArrowLeft" : "ArrowRight");
      const next = event.key === "Home" ? 0 : event.key === "End" ? steps.length - 1
        : (index + (forward ? 1 : -1) + steps.length) % steps.length;
      group.children[next].focus();
      select(next);
    });
    group.append(button);
  });
  const topic = new URLSearchParams(location.search).get("module");
  const initial = steps.findIndex(step => step[0] === topic);
  select(initial < 0 ? 1 : initial);
  // Keep the brand artwork as the no-script fallback.
  art.replaceWith(panel);
  hero.classList.add("model-ready");
  if ("IntersectionObserver" in window) {
    const views = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === panel) panel.classList.toggle("model-visible", entry.isIntersecting);
        else if (entry.isIntersecting) {
          entry.target.classList.add("workspace-arrived");
          views.unobserve(entry.target);
        }
      }
    }, {threshold:.09});
    views.observe(panel);
    document.querySelectorAll(".product-home, #story .showcase, #platforms .device, #launch .releaseProof")
      .forEach(node => views.observe(node));
  }
})();
