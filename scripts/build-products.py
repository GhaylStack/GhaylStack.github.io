"""Build the two standalone product directories. Run from the checkout with Python 3.11+."""
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "products"
ORIGIN = "https://ghaylstack.github.io"
SOURCE_VERSION = "2026.12"
# Add a short key here and rebuild to omit an unavailable product in both languages.
HOLD = set()

GOALS = {
    "all": ("All", "الكل"),
    "build": ("Build apps", "بناء التطبيقات"),
    "records": ("Information", "المعلومات"),
    "operations": ("Run operations", "العمليات الميدانية"),
    "plan": ("Manage work", "إدارة العمل"),
    "video": ("Make videos", "صناعة الفيديو"),
}
RELEASES = {
    "stack": ("v1.1.0", "ghaylstack-1.1.0-source.zip"),
    "ai": ("v1.0.0", "ghayl-ai-1.0.0.tar.gz"),
    "fleet": ("v1.1.0", "ghayl-fleet-v1.1.0.zip"),
    "pilot": ("v1.0.0", "ghayl-pilot-1.0.0-source.zip"),
    "frames": ("v1.0.0", "Ghayl-Frames-1.0.0.zip"),
}
# Identifier, goal, purpose in each language, local SVG icon.
PRODUCTS = [
    ("stack", "build", "Build .NET apps with separate workspaces and approvals.",
     "ابنِ تطبيقات دوت نت بمساحات عمل مستقلة ومسارات للموافقة.",
     "M3 7l9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 17l9 5 9-5"),
    ("ai", "records", "Ask a question and check the cited passage.",
     "اطرح سؤالًا وراجع المقطع الذي استندت إليه الإجابة.",
     "M4 17V7m4 13V4m4 11V9m5-6v8m-4-4h8m-4 8v6m-3-3h6"),
    ("fleet", "operations", "Book a vehicle and check the cost per kilometre.",
     "احجز مركبة واحسب تكلفة الكيلومتر بعد الرحلة.",
     "M4 17H2V5h12v12H8m6-9h4l4 5v4h-2m-4 0h-2M14 13h8M8 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"),
    ("pilot", "plan", "Preview desktop commands locally and learn their keyboard shortcuts.",
     "عاين أوامر سطح المكتب محليًا وتعلّم اختصارات لوحة المفاتيح.",
     "M8 17H3V4h18v13h-3M7 21h4m0-10 1 11 3-4 5-2-9-5Z"),
    ("projects", "plan", "Compare scheduled hours with team capacity before setting a deadline.",
     "قارن ساعات العمل بوقت الفريق المتاح قبل تحديد موعد التسليم.",
     "M3 3v18h18M7 6h8v3H7zm4 7h9v3h-9zM8 9v5h3"),
    ("flow", "plan", "Track a purchase request, its reviewer and the next deadline.",
     "تابع طلب الشراء واعرف من يراجعه ومتى تنتهي المهلة.",
     "M3 3h6v6H3zm12 12h6v6h-6zM9 6h7a2 2 0 0 1 2 2v3m-3-2 3 3 3-3M6 9v7a2 2 0 0 0 2 2h3"),
    ("docs", "records", "Link incoming letters to replies and track attachment versions.",
     "اربط المراسلات الواردة بالردود وتتبّع إصدارات المرفقات.",
     "M3 8V4h13v4M2 9h20v12H2zM2 9l10 7L22 9M7 2h12v4"),
    ("insight", "records", "Compare sales by region and check the latest import before sharing.",
     "قارن المبيعات حسب المنطقة وراجع آخر استيراد قبل المشاركة.",
     "M3 3v18h18M7 17v-4m6 4V9m6 8V5M7 8l6-4"),
    ("shield", "plan", "See why evidence was returned and who needs to correct it.",
     "اعرف سبب إعادة الدليل ومن يتولّى تصحيحه.",
     "M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM8 12l3 3 5-6"),
    ("assets", "operations", "Find an asset’s current custodian, location and service history.",
     "اعرف صاحب العهدة الحالي وموقع الأصل وسجل صيانته.",
     "M3 3h10l9 9-10 10-9-9zm6 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm2 9 5-5m-2 7 4-4"),
    ("geo", "operations", "Find nearby sites awaiting inspection and record each visit.",
     "حدّد المواقع القريبة التي تنتظر التفتيش وسجّل كل زيارة.",
     "M19 9q0 5-7 12-7-7-7-12a7 7 0 0 1 14 0Zm-4 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM3 21h3m12 0h3"),
    ("studio", "build", "Show relevant form fields and keep earlier entries on their original version.",
     "أظهر الحقول المناسبة للطلب واحتفظ بكل سجل مع إصدار نموذجه.",
     "M3 3h18v18H3zm4 5h4m3 0h3M7 12h10M7 16h4m3 0h3"),
    ("frames", "video", "Turn a script into a video with scenes, photos and narration in Arabic or English.",
     "حوّل نصّك إلى فيديو مع الصور والتعليق الصوتي بالعربية أو الإنجليزية في غيل فريمز.",
     "M16 3H4a2 2 0 0 0-2 2v11M7 7h15v14H7zM13 11l5 3-5 3z"),
]


def destinations(key, lang):
    """Keep demo, distribution, setup and repository routes together for each channel."""
    if key == "frames":
        site = "https://github.com/GhaylStack/GhaylStack.github.io"
        version, filename = RELEASES[key]
        return (f"/frames/?lang={lang}", f"/frames/Ghayl-Frames.html?lang={lang}",
                f"{site}/releases/download/frames-{version}/{filename}",
                f"{site}/blob/main/frames/docs/{lang}.md", f"{site}/tree/main/frames")
    repo = "ghaylstack" if key == "stack" else "ghayl-" + key
    github = "https://github.com/GhaylStack/" + repo
    if key in RELEASES:
        version, file = RELEASES[key]
        home, demo = {
            "stack": (f"/?lang={lang}", f"/demo/?lang={lang}"),
            "ai": (f"/ghayl-ai/{lang}/", f"/ghayl-ai/{lang}/demo/"),
            "fleet": ("/ghayl-fleet/" + ("index.en.html" if lang == "en" else ""), f"/fleet-demo/?lang={lang}"),
            "pilot": ("/ghayl-pilot/" + ("index.en.html" if lang == "en" else ""), f"/ghayl-pilot/demo.html?lang={lang}"),
        }[key]
        setup = home + "#start" if key == "pilot" else f"/easy/?app={key}&lang={lang}#install"
        return home, demo, f"{github}/releases/download/{version}/{file}", setup, github
    home = f"/{repo}/" + ("index.en.html" if lang == "en" else "")
    tag = "source-" + SOURCE_VERSION
    archive = f"{github}/releases/download/{tag}/{repo}-{SOURCE_VERSION}-source.zip"
    return home, home + "#case", archive, home + "#start", github


def render(lang, entries):
    ar = lang == "ar"
    t = lambda en, arabic: arabic if ar else en
    other = t("ar", "en")
    directory = t("All products", "كل المنتجات")
    title = t("What do you want to do?", "ماذا تريد أن تنجز؟")
    intro = t("Try a task in your browser with sample data. For local setup, download the source and follow the guide.",
              "جرّب مهمة ببيانات توضيحية في المتصفّح. للتشغيل على جهازك نزّل المصدر واتبع دليل الإعداد.")
    controls = []
    rows = []
    for goal, labels in GOALS.items():
        count = sum(goal in ("all", item[1]) for item in entries)
        if count:
            controls.append(f'<button type="button" data-goal="{goal}" aria-pressed="{str(goal == "all").lower()}">{t(*labels)} <span>{count}</span></button>')
    for key, group, en, arabic, path in entries:
        name = "GhaylStack" if key == "stack" else "Ghayl " + ("AI" if key == "ai" else key.title())
        home, demo, archive, setup, source = (escape(url, quote=True) for url in destinations(key, lang))
        stage = RELEASES[key][0] if key in RELEASES else t("Source code", "الشيفرة المصدرية") + " · " + SOURCE_VERSION
        ext = "tar.gz" if archive.endswith(".tar.gz") else "ZIP"
        rows.append(f'''<article data-group="{group}" id="{key}" aria-labelledby="{key}-name">
  <svg class="emblem" viewBox="0 0 24 24" aria-hidden="true"><path d="{path}"/></svg>
  <div class="purpose">
    <div><h2 id="{key}-name"><a href="{home}" dir="ltr">{name}</a></h2><span class="stage {'release' if key in RELEASES else 'source'}"><bdi>{stage}</bdi></span></div>
    <p>{escape(t(en, arabic))}</p>
  </div>
  <div class="actions">
    <a class="try" href="{demo}">{t("Try in browser","جرّب في المتصفّح")}<span class="sr"> {name}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12M9 3l5 5-5 5"/></svg></a>
    <a class="download" href="{archive}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v10m-4-4 4 4 4-4M3 14v3h14v-3"/></svg>{t("Download", "تنزيل")} <bdi>{ext}</bdi><span class="sr"> {name} · {stage}</span></a>
    <a class="setup" href="{setup}">{t("Setup","الإعداد")}<span class="sr"> {name}</span></a>
    <a class="repo" href="{source}">GitHub<span class="sr"> {name}</span></a>
  </div>
</article>''')
    return f'''<!doctype html>
<html lang="{lang}" dir="{t("ltr","rtl")}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{directory} · GhaylStack</title><meta name="description" content="{intro}">
<link rel="canonical" href="{ORIGIN}/products/{lang}/"><link rel="alternate" hreflang="{other}" href="{ORIGIN}/products/{other}/">
<link rel="icon" href="/a/mark.svg"><link rel="stylesheet" href="/type.css"><link rel="stylesheet" href="../directory.css">
<script defer src="../directory.js?v=direct1"></script></head><body>
<a class="skip" href="#catalog">{t("Skip to products","انتقل إلى المنتجات")}</a>
<header><nav class="wrap" aria-label="{t("Main","الرئيسية")}">
  <a class="brand" href="/?lang={lang}" dir="ltr"><img src="/a/mark.svg" alt="" width="30" height="32">GhaylStack</a>
  <a class="guides" href="/library/{lang}/">{t("Handbooks","الأدلة")}</a>
  <a class="language" href="../{other}/" lang="{other}">{t("العربية","English")}</a>
  <button type="button" id="theme" hidden aria-label="{t("Light theme","المظهر الفاتح")}"></button>
</nav></header>
<main class="wrap">
  <section class="intro">
    <div>
      <strong>{directory} <bdi>{len(entries):02d}</bdi></strong>
      <h1>{title}</h1>
      <p>{intro}</p>
    </div>
    <div class="finder" hidden>
      <label for="term">{t("Find a product or task","ابحث عن منتج أو مهمة")}</label>
      <div><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input type="search" dir="auto" id="term" maxlength="100" autocomplete="off" aria-controls="catalog" placeholder="{t("Try a word like report","جرّب كلمة مثل تقرير")}"></div>
    </div>
  </section>
  <div class="filters" role="group" aria-label="{t("Filter by goal","اختر هدفك")}" hidden>{"".join(controls)}</div>
  <div class="summary"><span>{t("Each download points to a published release. Source ZIPs contain the code for local setup. Review test and recovery results before production.",
    "يرتبط كل تنزيل بإصدار منشور. تحتوي حزم المصدر على الشيفرة اللازمة للتشغيل المحلي. راجع نتائج الاختبار والاستعادة قبل التشغيل الفعلي.")}</span>
    <output id="count" aria-live="polite" aria-atomic="true"></output></div>
  <section id="catalog" aria-label="{directory}" tabindex="-1">{"".join(rows)}</section>
  <section id="empty" hidden><h2>{t("No matching products","لا توجد منتجات مطابقة")}</h2>
    <button type="button">{t("Show all products","عرض كل المنتجات")}</button></section>
</main>
<footer class="wrap"><a href="/?lang={lang}">{t("GhaylStack home","صفحة غيل الرئيسية")}</a>
  <a href="/library/{lang}/">{t("Search the handbooks","ابحث في الأدلة")}</a>
  <a href="https://github.com/GhaylStack">GitHub</a></footer></body></html>
'''


if __name__ == "__main__":
    keys = {entry[0] for entry in PRODUCTS}
    if len(keys) != len(PRODUCTS) or not HOLD <= keys:
        raise ValueError("Duplicate product key or unrecognized hold")
    available = [item for item in PRODUCTS if item[0] not in HOLD]
    for language in ("ar", "en"):
        folder = DEST / language
        folder.mkdir(parents=True, exist_ok=True)
        (folder / "index.html").write_text(render(language, available), encoding="utf-8", newline="\n")
    print(f"Generated two directories for {len(available)} products")
