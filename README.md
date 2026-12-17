# GhaylStack · غَيْل

[العربية](README.ar.md) · [Contributing](CONTRIBUTING.md)

[الموقع العربي](https://ghaylstack.github.io/?lang=ar) · [English website](https://ghaylstack.github.io/?lang=en) · [التوثيق العربي](https://ghaylstack.github.io/docs/ar/) · [English documentation](https://ghaylstack.github.io/docs/en/) · [Platform source](https://github.com/GhaylStack/ghaylstack)

[جرّب غيل](https://ghaylstack.github.io/demo/?lang=ar) · [Try the browser demo](https://ghaylstack.github.io/demo/?lang=en) · [شرح التشغيل في دقيقة](https://ghaylstack.github.io/start/?lang=ar) · [One-minute setup guide](https://ghaylstack.github.io/start/?lang=en)

This repository contains the official bilingual website and developer handbook. GitHub Pages serves the static files at the repository root. The handbook has 51 topics in each language, with independently readable HTML pages under `/docs/ar/` and `/docs/en/`.

يضم المستودع موقع غيل ودليل المطور بالعربية والإنجليزية. تُحرر المقالات في ملفات Markdown ثم تُولد صفحات HTML وفهارس البحث. عند تعديل موضوع، حدّث نسختيه وراجع الأوامر والروابط وصور الواجهات قبل النشر.

## Install GhaylStack 1.1.0

Try the interactive diagram on the homepage before installing. Select Teams, Approvals or Tickets and use the switch to see a department grant, delegated review or missed reply deadline. Each example keeps its own setting while the page is open. Arrow keys follow the language direction. No example changes a real workspace.

جرّب الرسم التفاعلي على الصفحة الرئيسية قبل التثبيت. اختر الفِرق أو الموافقات أو التذاكر، ثم بدّل الخيار لمعرفة أثر شمول الأقسام أو تفويض المراجعة أو تجاوز مهلة الرد. يحتفظ كل مثال بإعداده ما دامت الصفحة مفتوحة. تتبع الأسهم اتجاه اللغة. لا يغيّر المثال أي مساحة عمل فعلية.

[Download the CLI, template, source and checksums](https://github.com/GhaylStack/ghaylstack/releases/tag/v1.1.0). The [bilingual installation guide](https://ghaylstack.github.io/downloads/) uses both 1.1.0 packages from the GitHub release.

Updated guides: [Windows local setup](https://ghaylstack.github.io/docs/en/quickstart/), [production HTTPS](https://ghaylstack.github.io/docs/en/deployment/), [التشغيل المحلي](https://ghaylstack.github.io/docs/ar/quickstart/) and [النشر الآمن](https://ghaylstack.github.io/docs/ar/deployment/). These guides describe the Windows launcher and the optional Caddy HTTPS production overlay.

## Find a product

[All products](https://ghaylstack.github.io/products/en/) · [كل المنتجات](https://ghaylstack.github.io/products/ar/)

Choose a goal or search by name. Each row opens the product website, a browser example, source code, setup instructions and GitHub. A version number identifies a published release. Rows labeled **Source code** link to ZIP archives of the current branch. Record the commit you download and check its tests and recovery evidence before production use. The browser examples use sample data. No installation is required to explore them.

اختر هدفك أو ابحث باسم المنتج. يتيح كل صف زيارة موقع المنتج وتجربته في المتصفّح وتنزيل مصدره وقراءة تعليمات الإعداد وفتح المستودع. يشير رقم الإصدار إلى حزمة منشورة. يتيح لك وسم **الشيفرة المصدرية** تنزيل ملف ZIP يتغيّر مع تحديث الفرع. دوّن معرّف المراجعة وتحقّق من نتائج الاختبار والاستعادة قبل التشغيل الفعلي. تعمل الأمثلة ببيانات توضيحية ولا تحتاج إلى تثبيت.

Update both languages in `scripts/build-products.py` and run `python scripts/build-products.py`. To omit an unavailable product from the directory, add its short key to `HOLD` and regenerate. Each static directory remains usable without scripts. With Playwright installed, point `GHAYL_SITE_ORIGIN` at a combined Pages export with the product sites mounted on their project paths and run `python scripts/check-directory.py`. It checks the local destinations and link shapes. Verify the release files and branch visibility independently.

عدّل نصوص اللغتين في `scripts/build-products.py` وشغّل `python scripts/build-products.py`. لحجب منتج من الدليل مؤقتًا، أضف مفتاحه إلى `HOLD` وأعد توليد الصفحات. تعمل روابط الدليل دون جافاسكربت. يفحص `scripts/check-directory.py` الوجهات المحلية وبنية الروابط. تحقّق على حدة من توفر ملفات الإصدار وصلاحية الوصول إلى الفرع.

## Search the public handbooks

[English library](https://ghaylstack.github.io/library/en/) · [مكتبة الأدلة](https://ghaylstack.github.io/library/ar/)

Use Ctrl K or ⌘ K on the homepage. Type a term, choose a product, then press Down to review results or Enter to open the first guide. Escape returns to the input, then clears it. Each product retains its independent handbook and version history. Only the product filter enters the URL. Text matching happens in the browser.

اضغط Ctrl K أو ⌘ K في الصفحة الرئيسية. اكتب كلمة واختر منتجًا، ثم اضغط السهم للأسفل لاستعراض النتائج أو Enter لفتح الدليل الأول. يعيدك Escape إلى حقل البحث، ثم يمسحه عند الضغط مرة أخرى. تجري المطابقة في المتصفح ولا يتضمّن الرابط نص البحث. يحتفظ كل منتج بدليله وسجل إصداراته.

```sh
python scripts/build-library.py
node --test scripts/test-library.mjs
python scripts/check-library.py
```

Serve this checkout at the origin root, the AI site at `/ghayl-ai/` and the Fleet site at `/ghayl-fleet/`. Set `GHAYL_SITE_ORIGIN` to that origin for the browser checks. With Playwright installed, set `GHAYL_BROWSER_CHANNEL=chrome` to use installed Chrome. If one index is unavailable, the other results remain searchable. Retry fetches only the missing catalog. The footer retains the direct routes without JavaScript.

شغّل الموقع في جذر الخادم وثبّت مساري موقعي الذكاء الاصطناعي والأسطول كما هو موضح أعلاه. حدّد عنوان الخادم في `GHAYL_SITE_ORIGIN` قبل اختبار المتصفح. عند تعذّر قراءة فهرس، يبقى البحث متاحًا في الأدلة الأخرى. تُعيد المحاولة جلب الفهرس المفقود وحده. تبقى روابط الأدلة المباشرة متاحة دون جافاسكربت.

### Design references | مراجع التصميم

[GitLab Docs](https://docs.gitlab.com/) surfaces common tasks alongside its product documentation. [Docker Docs](https://docs.docker.com/) provides keyboard search and progressively reveals more results. Here a suggested task selects one handbook and puts the matching topic first. The three indexes load independently. The library never sends a query to an answer service.

تُبرز وثائق GitLab المهام الشائعة وتتيح وثائق Docker البحث بلوحة المفاتيح وعرض مزيد من النتائج. في مكتبة غيل يختار المثال دليل المنتج ويضع الموضوع المطابق في البداية. تُحمّل الفهارس بصورة مستقلة.

## Content and generated files

| Path | Purpose |
| --- | --- |
| `docs/content/{ar,en}/*.md` | Editable handbook articles |
| `scripts/build-docs.py` | Static article, navigation and search-index generator |
| `scripts/requirements-docs.txt` | Pinned Python build dependency |
| `scripts/validate-docs.py` | Documentation validation |
| `docs/assets/docs.css` and `docs/assets/docs.js` | Handbook presentation and browser interactions |
| `docs/{ar,en}/` | Generated localized indexes and article pages |
| `docs/search-ar.json` and `docs/search-en.json` | Generated full-text search indexes |
| `docs/index.html` | Generated language-selecting entry with a usable static fallback |
| `sitemap.xml` and `robots.txt` | Generated discovery files |
| `404.html` | Bilingual recovery page for unknown addresses |
| `legal/` | License and attribution notices |
| `demo/` | Independent browser demo with synthetic records and local storage |
| `start/` | Bilingual setup video, transcript and copyable commands |
| `a/quickstart/` | Localized MP4, posters, captions and canonical storyboard |
| `scripts/render-quickstart-video.py` | Reproducible illustrated video generator |
| `try.js` and `try.css` | Homepage demo and setup-video entry points |
| `workspace.js` and `workspace.css` | Keyboard-operated module diagrams with links to the corresponding handbook article |

Open `/?lang=en&module=organizations`, `/?lang=en&module=workflows` or `/?lang=en&module=tickets` to start with a specific example. The diagrams use static examples. The separate demo uses sample records. When testing a local copy of all three sites, set `GHAYL_SITE_ORIGIN` to the common origin before running `python scripts/check-products.py` with Playwright and Chromium.

اختر وحدة من الرسم التفاعلي لفتح دليلها. لعرض مثال التذاكر مباشرة استخدم `/?lang=ar&module=tickets`. يشرح الرسم عمل الوحدة بمثال ثابت، وتتيح التجربة المستقلة التعامل مع سجلات توضيحية. لاختبار المواقع الثلاثة محليًا، اضبط `GHAYL_SITE_ORIGIN` على عنوان الخادم المشترك ثم شغّل `python scripts/check-products.py` بعد تثبيت Playwright وChromium.

Edit the Markdown or the generator, then rebuild. Direct changes to generated HTML or search JSON are overwritten on the next build. The marketing website and its media have their own files at the repository root.

## Source revision and evidence

The handbook documents [platform source f9c552f](https://github.com/GhaylStack/ghaylstack/commit/f9c552ffd44e75c12d00747af4a31c101bb4f512) for the **1.1.0** release. The historical setup video retains its original CLI version. Current installation instructions accompany the video.

When updating the documented release, review the changed source behavior, update affected articles in both languages and align the generator's `SOURCE`, `VERSION` and `PUBLISHED` values. Keep commands for the GhaylStack source checkout distinct from commands for a generated application whose solution and host names have changed.

Documentation generation and validation check this website. They do not run the platform's backend, database, browser or device test suites. Attribute release results to the revision and recorded run that produced them; describe an unexecuted command as an instruction, not a successful test.

## Edit an article

Use the same filename in both locale directories. Metadata is a simple header with one value per line:

```markdown
---
title: "Quick start"
description: "Run the application and verify the first session."
section: "getting-started"
order: 3
---

## Choose your project paths

Article content goes here. Continue with [Configuration](configuration.md).
```

Keep `title`, `description` and `section` quoted, and use an integer for `order`. Supported sections are `getting-started`, `architecture`, `modules`, `shared`, `security`, `frontend`, `guides`, `operations`, `testing` and `reference`. The generator orders articles by section, then `order`, then filename.

Start the body with an H2; the page template supplies the H1. Use meaningful sections, executable examples where appropriate, expected results, verification steps and relevant troubleshooting. Link to another article as `[Title](slug.md)` so generation keeps readers in their current language. Link implementation evidence to actual files at the pinned source revision.

For a new topic, add both locale files and update the generator's expected-topic list and any corresponding validation expectations. Keep old public addresses working when renaming a topic. Prefer local, meaningful images and alt text; raw HTML inside article Markdown is disabled by the generator.

## Install, build and validate

Use Python 3 with pip from the repository root. A separate virtual environment keeps build dependencies isolated:

```sh
python -m venv ../ghayl-docs-venv
```

Activate it with `source ../ghayl-docs-venv/bin/activate` on macOS/Linux, or `..\ghayl-docs-venv\Scripts\Activate.ps1` in PowerShell. Then run:

```sh
python -m pip install -r scripts/requirements-docs.txt
python scripts/build-docs.py
python scripts/validate-docs.py
python -m http.server 8000
```

Open `http://localhost:8000/docs/en/` and `http://localhost:8000/docs/ar/`. Serve the repository root rather than opening HTML through `file://`; search fetches JSON and the site uses root-relative URLs. The build creates article pages, the indexes, navigation, search data and discovery files. Resolve validation failures before preparing the site change.

The validator needs no mandatory arguments. It also checks referenced source paths when a sibling `ghayl-source` checkout is available. For a checkout elsewhere, use `python scripts/validate-docs.py --source-root /path/to/ghayl-source`. Without a checkout it reports that local source-path verification was skipped; the website checks still run.

In the browser, review at least one short and one long article in both languages. Check search results and the empty state, language switching on the same topic, code copying, mobile navigation, tables and code overflow, keyboard focus, and both color themes. Confirm an article remains readable with JavaScript disabled. Inspect `404.html` directly for the local recovery-page preview; GitHub Pages serves it for unknown production routes.

## Languages, media and old links

Arabic and English articles share a topic identifier and equivalent commands, links and feature scope. Arabic prose uses RTL; code and technical values remain LTR. Check the actual rendered page after translation, including tables and long headings.

Match a screenshot or recording to the language and platform it actually shows. An English capture stays identified as English if an Arabic capture is unavailable. A translated caption does not translate image contents. Keep an Android emulator recording separate from evidence of physical-device or iOS operation, and identify illustrative previews accurately.

Legacy entry points now lead to the handbook:

| Old path | Destination |
| --- | --- |
| `/quickstart/` | `/docs/{language}/quickstart/` |
| `/guides/` | `/docs/{language}/#section-guides` |
| `/modules/` | `/docs/{language}/#section-modules` |
| `/ar/guide.html`, `/en/guide.html` | Quick start in the path's language |
| `/ar/reference.html`, `/en/reference.html` | Documentation index in the path's language |
| `/ar/demo.html`, `/en/demo.html` | Interactive browser demo in the path's language |

Generic redirects accept only `ar` or `en`, choosing a valid `?lang=` first, then `ghayl-docs-language` in local storage, then the browser language. They preserve a `q` search parameter and provide static links in both languages. Fixed-language paths retain their language. Unknown addresses remain on the useful bilingual 404 page instead of silently redirecting to the homepage.

## Maintain the demo and setup video

The `/demo/` experience is a separate, static simulation of selected product scenarios. It does not run the platform's React clients, .NET API, authorization, tenant isolation or database. Synthetic changes stay in the visitor's browser under a dedicated storage key, with a visible reset action. Keep this distinction visible in the experience and every entry point. See [demo/README.md](demo/README.md) for behavior and maintenance.

The two setup videos are silent, illustrated 60-second explanations, with localized posters, captions and transcripts. They are not timed installation recordings. See [a/quickstart/README.md](a/quickstart/README.md) for regeneration and provenance. When commands change, update both video languages and `/start/start.js`, compare them against the quickstart articles, and rebuild the handbook. Do not add autoplay or remove the text alternative.

Before publishing demo changes, check ticket create/edit/search/filter, approval decisions/history, catalog-to-ticket creation, branding, language/theme switching, refresh persistence, reset and narrow-screen dialogs. Check both video players, caption tracks, command copying and links back to the handbook. [DEMO-REVIEW.md](DEMO-REVIEW.md) records the initial review and its limits.

## Publish through the existing GitHub Pages setup

Keep the repository's existing Pages source configuration. Include the reviewed Markdown, generator/assets changes and regenerated static output in the site update. The build command prepares files; it does not publish them.

After the authorized repository update, inspect the actual GitHub Pages deployment and verify the public homepage, both documentation indexes, a deep article URL, search, a legacy redirect and an unknown route. Check the deployed revision before reporting publication success. Preserve license and attribution files under `legal/`.
