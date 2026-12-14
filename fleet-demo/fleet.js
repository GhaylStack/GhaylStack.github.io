"use strict";

const $ = id => document.getElementById(id);
let ar = (new URLSearchParams(location.search).get("lang") || navigator.language).startsWith("ar");
const t = (en, arabic) => ar ? arabic : en;
const copy = {
  sample: ["Interactive demo · Sample data", "تجربة تفاعلية · بيانات توضيحية"],
  title: ["Trips & bookings", "الرحلات والحجوزات"],
  reset: ["Reset", "إعادة ضبط"],
  summary: ["Trip summary", "ملخّص الرحلة"],
  distance: ["Distance", "المسافة"],
  products: ["All products", "جميع التطبيقات"],
  setup: ["Set up Ghayl Fleet", "تثبيت غيل فليت"],
  notice: ["This simulation runs in your browser. Reloading clears the booking.", "تجربة محاكاة داخل متصفحك. تُمسح بيانات الحجز عند إعادة تحميل الصفحة."],
};

const vehicles = [
  { id: "CAR-01", label: ["Sedan", "سيارة"], meter: 12400, rate: 80 },
  { id: "VAN-04", label: ["Van", "حافلة"], meter: 25700, rate: 120 },
];
const routes = [
  { label: ["Seeb", "السيب"], km: 30 },
  { label: ["Barka", "بركاء"], km: 65 },
];
const state = { step: 0, vehicle: 0, route: 0, returnMeter: null };
const vehicle = () => vehicles[state.vehicle];
const route = () => routes[state.route];
const km = value => value.toLocaleString("en-US") + t(" km", " كم");
// Rates are stored in baisa so monetary arithmetic stays integral.
const money = baisa => (baisa / 1000).toFixed(3) + t(" OMR", " ر.ع.");
const status = () => [
  t("Draft", "مسوّدة"), t("Awaiting approval", "بانتظار الاعتماد"),
  t("Scheduled", "مجدولة"), t("In progress", "جارية"), t("Completed", "مكتملة"),
][state.step];
const vehicleState = () => [
  t("Available", "متاحة"), t("Available", "متاحة"), t("Reserved", "محجوزة"),
  t("On trip", "في رحلة"), t("Available again", "متاحة مجددًا"),
][state.step];

function facts(rows) {
  return rows.map(([term, value]) => `<div><dt>${term}</dt><dd><bdi>${value}</bdi></dd></div>`).join("");
}

function updateSummary() {
  const v = vehicle();
  const distance = state.returnMeter == null ? route().km : state.returnMeter - v.meter;
  $("from").textContent = t("Muscat", "مسقط");
  $("to").textContent = t(...route().label);
  $("status").textContent = status();
  $("distance").textContent = km(distance);
  $("cost-label").textContent = state.step === 4 ? t("Trip cost", "تكلفة الرحلة") : t("Estimated cost", "التكلفة المقدّرة");
  $("cost").textContent = money(distance * v.rate);
  $("details").innerHTML = facts([
    [t("Vehicle", "المركبة"), v.id],
    [t("Availability", "حالة المركبة"), vehicleState()],
    [t("Driver", "السائق"), t("Demo driver", "سائق تجريبي")],
  ]);
  $("formula").textContent = t(
    "Sample rate of " + money(v.rate) + " per kilometre. Distances are illustrative.",
    "تعرفة تجريبية قدرها " + money(v.rate) + " لكل كيلومتر. المسافات توضيحية.",
  );
  document.querySelector(".route").classList.toggle("moving", state.step >= 3);
}

function choices(name, legend, options) {
  const labels = options.map(([label, detail], i) => `
    <label>
      <input type="radio" name="${name}" value="${i}" ${state[name] === i ? "checked" : ""}>
      <span><b>${label}</b><small><bdi>${detail}</bdi></small></span>
    </label>`).join("");
  return `<fieldset><legend>${legend}</legend><div class="choices">${labels}</div></fieldset>`;
}

function readMeter() {
  const value = $("meter").value.trim().replace(/[٠-٩۰-۹]/g, d => String(d.charCodeAt(0) % 16));
  const delta = Number(value) - vehicle().meter;
  return /^\d{1,8}$/.test(value) && delta > 0 && delta <= 1000 ? Number(value) : null;
}

function showMeter() {
  const reading = readMeter();
  state.returnMeter = reading;
  $("meter").setAttribute("aria-invalid", String(reading == null));
  $("error").textContent = reading == null ? t(
    "Enter a whole reading between " + km(vehicle().meter + 1) + " and " + km(vehicle().meter + 1000) + ".",
    "أدخل قراءة صحيحة دون كسور بين " + km(vehicle().meter + 1) + " و" + km(vehicle().meter + 1000) + ".",
  ) : "";
  $("preview").textContent = reading == null ? "" :
    km(reading - vehicle().meter) + " · " + money((reading - vehicle().meter) * vehicle().rate);
  updateSummary();
}

function render(focus = false) {
  const v = vehicle();
  const trip = t("Muscat to ", "مسقط إلى ") + t(...route().label);
  const step = state.step;
  const headings = [
    t("Where are you going?", "إلى أين ستذهب؟"),
    t("Review the request", "مراجعة الطلب"),
    t("Ready to leave", "جاهز للانطلاق"),
    t("Record the return", "تسجيل العودة"),
    t("Trip completed", "اكتملت الرحلة"),
  ];
  const descriptions = [
    t("Choose a vehicle and a destination from Muscat.", "اختر مركبة ووجهة للانطلاق من مسقط."),
    t("Approve this request to reserve the vehicle and schedule the trip.", "اعتمد الطلب لحجز المركبة وجدولة الرحلة."),
    t("The vehicle is reserved. Check the starting odometer before departure.", "حُجزت المركبة. راجع قراءة العدّاد قبل الانطلاق."),
    t("Use the suggested reading or change it to see the cost update.", "استخدم القراءة المقترحة أو عدّلها لمشاهدة تغيّر التكلفة."),
    t("The vehicle is available for another booking.", "عادت المركبة وأصبحت متاحة لحجز جديد."),
  ];
  const actions = [
    t("Request trip", "طلب رحلة"), t("Approve & schedule", "اعتماد وجدولة"),
    t("Start trip", "بدء الرحلة"), t("Complete trip", "إنهاء الرحلة"),
    t("Book another trip", "حجز رحلة أخرى"),
  ];
  const steps = [t("Request", "الطلب"), t("Approve", "الاعتماد"), t("Start", "البدء"), t("Return", "العودة")];
  $("steps").innerHTML = steps.map((label, i) =>
    `<li class="${i <= step ? "active" : ""}" ${i === step ? 'aria-current="step"' : ""}>${i < step ? "✓ " : ""}${label}</li>`).join("");
  $("heading").textContent = headings[step];
  $("description").textContent = descriptions[step];
  $("action").textContent = actions[step];
  const details = [
    [t("Route", "المسار"), trip],
    [t("Vehicle", "المركبة"), v.id],
  ];
  if (step === 0) {
    $("content").innerHTML =
      choices("vehicle", t("Available vehicles", "المركبات المتاحة"), vehicles.map(item =>
        [t(...item.label), ar ? money(item.rate) + " لكل كم" : item.id + " · " + money(item.rate) + "/km"])) +
      choices("route", t("Destination", "الوجهة"), routes.map(item => [t(...item.label), km(item.km)]));
  } else if (step === 1 || step === 2) {
    $("content").innerHTML = "<dl>" + facts([...details,
      [t("Status", "الحالة"), status()],
      step === 1 ? [t("Estimated cost", "التكلفة المقدّرة"), money(v.rate * route().km)]
        : [t("Starting odometer", "عدّاد الانطلاق"), km(v.meter)],
    ]) + "</dl>";
  } else if (step === 3) {
    $("content").innerHTML = `<dl>${facts([[t("Starting odometer", "عدّاد الانطلاق"), km(v.meter)]])}</dl>
      <div><label for="meter">${t("Return odometer (km)", "عدّاد العودة (كم)")}</label>
      <input id="meter" type="text" inputmode="numeric" maxlength="8" autocomplete="off" aria-describedby="error">
      <p id="error" role="alert"></p></div>
      <bdi class="done" id="preview" aria-live="polite"></bdi>`;
    $("meter").value = String(state.returnMeter ?? (v.meter + route().km));
    $("meter").addEventListener("input", showMeter);
    showMeter();
  } else {
    const distance = state.returnMeter - v.meter;
    $("content").innerHTML = `<div class="result">
      <span>${t("Total trip cost", "إجمالي تكلفة الرحلة")}</span>
      <bdi>${money(distance * v.rate)}</bdi>
      <span>${km(distance)} × ${money(v.rate)}${t(" per km", " لكل كم")}</span>
      </div><dl>${facts([[t("Starting odometer", "عدّاد الانطلاق"), km(v.meter)],
        [t("Return odometer", "عدّاد العودة"), km(state.returnMeter)]])}</dl>`;
  }
  updateSummary();
  if (focus) {
    $("heading").focus({ preventScroll: true });
    if (document.querySelector(".work").getBoundingClientRect().top < 0) {
      document.querySelector(".work").scrollIntoView({ block: "start" });
    }
    $("announcement").textContent = status();
  }
}

function switchLanguage() {
  const html = document.documentElement;
  html.lang = t("en", "ar");
  html.dir = t("ltr", "rtl");
  document.title = t("Ghayl Fleet · Interactive demo", "غيل فليت · تجربة تفاعلية");
  $("language").lang = t("ar", "en");
  $("language").textContent = t("العربية", "English");
  $("brand").href = $("products").href = "/?lang=" + html.lang + "#products";
  $("setup").href = "/easy/?app=fleet&lang=" + html.lang;
  document.querySelectorAll("[data-key]").forEach(node => { node.textContent = t(...copy[node.dataset.key]); });
  themeLabel();
  render();
}

function reset() {
  Object.assign(state, { step: 0, vehicle: 0, route: 0, returnMeter: null });
  render(true);
}

const prefersLight = matchMedia('(prefers-color-scheme:light)').matches;
let initialLight = prefersLight;
try {
 const saved = localStorage.getItem('theme');
 if (saved) initialLight = saved === 'light';
} catch {}
document.documentElement.classList.toggle('light',initialLight);
  window.addEventListener('storage', event => {
    if (event.key !== 'theme' && event.key !== null) return;
    const mode = event.newValue || (matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark');
    document.documentElement.classList.toggle('light',mode === 'light');
    themeLabel();
  });
function themeLabel() {
  $("theme").setAttribute("aria-label", document.documentElement.classList.contains("light")
    ? t("Dark theme", "المظهر الداكن") : t("Light theme", "المظهر الفاتح"));
}
$("theme").addEventListener("click", () => {
  const light = document.documentElement.classList.toggle("light");
  try { localStorage.setItem('theme',light ? 'light' : 'dark'); } catch {}
  themeLabel();
});
$("language").addEventListener("click", () => {
  const input = $("meter")?.value;
  ar = !ar;
  history.replaceState(null, "", "?lang=" + t("en", "ar"));
  switchLanguage();
  if (input !== undefined && $("meter")) {
    $("meter").value = input;
    showMeter();
  }
});
$("reset").addEventListener("click", reset);
$("trip").addEventListener("change", event => {
  const field = event.target;
  if (field.name !== "vehicle" && field.name !== "route") return;
  state[field.name] = Number(field.value);
  updateSummary();
});
$("trip").addEventListener("submit", event => {
  event.preventDefault();
  if (state.step === 4) return reset();
  if (state.step === 3 && readMeter() == null) {
    showMeter();
    $("meter").focus();
    return;
  }
  if (state.step === 3) state.returnMeter = readMeter();
  state.step++;
  render(true);
});
switchLanguage();
