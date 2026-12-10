# GhaylStack · غَيْل

[الموقع العربي](https://ghaylstack.github.io/?lang=ar) · [English website](https://ghaylstack.github.io/?lang=en) · [التوثيق العربي](https://ghaylstack.github.io/docs/ar/) · [English documentation](https://ghaylstack.github.io/docs/en/) · [Platform source](https://github.com/GhaylStack/ghaylstack)

[جرّب غيل](https://ghaylstack.github.io/demo/?lang=ar) · [Try the browser demo](https://ghaylstack.github.io/demo/?lang=en) · [شرح التشغيل في دقيقة](https://ghaylstack.github.io/start/?lang=ar) · [One-minute setup guide](https://ghaylstack.github.io/start/?lang=en)

This repository contains the official bilingual website and developer handbook. GitHub Pages serves the static files at the repository root. The handbook has 51 topics in each language, with independently readable HTML pages under `/docs/ar/` and `/docs/en/`.

يضم المستودع موقع غيل ودليل المطور بالعربية والإنجليزية. تُحرر المقالات في ملفات Markdown ثم تُولد صفحات HTML وفهارس البحث. عند تعديل موضوع، حدّث نسختيه وراجع الأوامر والروابط وصور الواجهات قبل النشر.

## GhaylStack v1.0.2 — current GitHub release

**Current stable release:** [v1.0.2](https://github.com/GhaylStack/ghaylstack/releases/tag/v1.0.2). Both [GhaylStack.CLI](https://www.nuget.org/packages/GhaylStack.CLI/1.0.2) and [GhaylStack.NET.StarterKit](https://www.nuget.org/packages/GhaylStack.NET.StarterKit/1.0.2) are available on NuGet.org, verified by the [successful publishing workflow](https://github.com/GhaylStack/ghaylstack/actions/runs/47535901964). GitHub Release assets and SHA-256 checksums remain available for offline installation. See [Windows and Caddy changes](https://github.com/GhaylStack/ghaylstack/pull/7).

Updated guides: [Windows local setup](https://ghaylstack.github.io/docs/en/quickstart/), [production HTTPS](https://ghaylstack.github.io/docs/en/deployment/), [التشغيل المحلي](https://ghaylstack.github.io/docs/ar/quickstart/) and [النشر الآمن](https://ghaylstack.github.io/docs/ar/deployment/). These guides describe the v1.0.2 Windows launcher and the optional Caddy HTTPS production overlay.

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

Edit the Markdown or the generator, then rebuild. Direct changes to generated HTML or search JSON are overwritten on the next build. The marketing website and its media have their own files at the repository root.

## Source revision and evidence

The handbook previews [platform source e964163](https://github.com/GhaylStack/ghaylstack/commit/e9641636f591ae10d983db847f6fe73fd10736d5) for the proposed **1.1.0** release. Implementation links use that exact revision. The published CLI and template remain **1.0.2**. The public installation path and historical setup video retain their own version labels. Preview source links establish which files to inspect. They do not certify every documented deployment or device.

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
