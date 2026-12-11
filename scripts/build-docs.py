#!/usr/bin/env python3
"""Generate static bilingual docs: pip install -r scripts/requirements-docs.txt."""
from __future__ import annotations
import html
import json
import math
import re
import unicodedata
from pathlib import Path
from markdown_it import MarkdownIt

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / 'docs'
SOURCE = 'https://github.com/GhaylStack/ghaylstack/blob/b8990e533c7f44ed6600815cbd8f89303c225a0c/'
REVIEW = SOURCE.replace('/blob/', '/commit/').rstrip('/')
ORIGIN = 'https://ghaylstack.github.io'
VERSION = '1.1.0'
PUBLISHED = '1.0.2'
SECTIONS = [
 ('getting-started', 'Getting started', 'ابدأ مع غيل'),
 ('architecture', 'Architecture', 'المعمارية'),
 ('modules', 'Platform modules', 'وحدات المنصة'),
 ('shared', 'Shared services', 'الخدمات المشتركة'),
 ('security', 'Security and access', 'الأمن والصلاحيات'),
 ('frontend', 'Web and mobile', 'الويب والهاتف'),
 ('guides', 'Build and extend', 'التطوير والتوسعة'),
 ('operations', 'Operations', 'التشغيل والنشر'),
 ('testing', 'Testing', 'الاختبارات'),
 ('reference', 'Reference', 'المرجع والمساهمة'),
]
EXPECTED = 'introduction prerequisites quickstart project-generation demo-accounts troubleshooting cli configuration deployment migrations pdf production observability releases contributing architecture module-boundaries request-lifecycle multitenancy persistence background-jobs caching eventing mailing authentication authorization sessions add-feature add-module add-permission testing ci identity tenants organizations workflows tickets reporting catalog billing chat files notifications webhooks auditing frontend localization branding add-page mobile-android mobile-ios'.split()
T = {
 'en': dict(docs='Documentation', home='Website', search='Search documentation', close='Close', menu='Browse documentation', toc='On this page', next='Next', previous='Previous', source='View Markdown', code='Code', copy='Copy', copied='Copied', failed='Select and copy', results='results', none='No results. Try another term.', loading='Searching the handbook…', unavailable='Search could not load. Browse the sections below.', hint='Search commands, concepts, modules…', skip='Skip to the article', read='min read', language='العربية', theme='Switch color theme', back='Back to top', overview='Documentation home', edited='Preview source', title='Build with GhaylStack.', intro='Practical guides for your first run, your next feature and your production environment.', start='Start building', browse='Browse all topics', topics='guides', sourcecode='Platform source', footer='Open source · Built for enterprise', keys='Use ↑ ↓ to move, Enter to open and Esc to close.'),
 'ar': dict(docs='التوثيق', home='الموقع', search='ابحث في التوثيق', close='إغلاق', menu='تصفّح التوثيق', toc='في هذه الصفحة', next='التالي', previous='السابق', source='مصدر المقالة', code='كود', copy='نسخ', copied='تم النسخ', failed='حدّد النص وانسخه', results='نتيجة', none='لا توجد نتائج. جرّب كلمة أخرى.', loading='جارٍ البحث في الدليل…', unavailable='تعذّر تحميل البحث. تصفّح الأقسام أدناه.', hint='ابحث عن أمر أو مفهوم أو وحدة…', skip='انتقل إلى المقالة', read='دقائق قراءة', language='English', theme='تبديل المظهر', back='إلى أعلى الصفحة', overview='رئيسية التوثيق', edited='مصدر المعاينة', title='ابنِ تطبيقك مع غيل.', intro='أدلة عملية من أول تشغيل إلى تطوير ميزتك التالية وتجهيز بيئة الإنتاج.', start='ابدأ التطوير', browse='تصفّح جميع الموضوعات', topics='دليلًا', sourcecode='مصدر المنصة', footer='مفتوح المصدر · مصمّم للمؤسسات', keys='استخدم ↑ ↓ للتنقل، وEnter للفتح، وEsc للإغلاق.'),
}
ICONS = {
 'search': '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 'theme': '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',
 'menu': '<path d="M4 6h16M4 12h16M4 18h16"/>',
 'book': '<path d="M12 5C9 3 5 3 3 4v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-2-1-6-1-9 1Zm0 0v15"/>',
 'code': '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>',
 'layers': '<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 17l10 5 10-5"/>',
 'shield': '<path d="m12 2 8 3v7c0 5-8 10-8 10S4 17 4 12V5Zm-4 10 3 3 5-6"/>',
 'terminal': '<rect x="2" y="3" width="20" height="18" rx="3"/><path d="m6 8 4 4-4 4m7 0h5"/>',
 'copy': '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 5V3H3v14h2"/>',
}

def icon(name):
 return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS.get(name, ICONS["book"])}</svg>'

def e(value):
 return html.escape(str(value), quote=True)

def section_name(key, lang):
 return next((row[2 if lang == 'ar' else 1] for row in SECTIONS if row[0] == key), key)

def load_pages():
 pages = {'en': {}, 'ar': {}}
 for lang in pages:
  for p in sorted((DOCS / 'content' / lang).glob('*.md')):
   raw = p.read_text(encoding='utf-8')
   if not raw.startswith('---\n'):
    raise ValueError(f'Missing metadata: {p}')
   front, body = raw[4:].split('\n---', 1)
   meta = {}
   for line in front.splitlines():
    if not line.strip(): continue
    key, value = line.split(':', 1)
    try: meta[key] = json.loads(value.strip())
    except json.JSONDecodeError: meta[key] = value.strip().strip('"')
   if meta['section'] not in [s[0] for s in SECTIONS]:
    raise ValueError(f'Unknown section in {p}: {meta["section"]}')
   pages[lang][p.stem] = {**meta, 'slug': p.stem, 'body': body.strip()}
 return pages

def render_markdown(page, lang, pages):
 md = MarkdownIt('commonmark', {'html': False, 'typographer': False}).enable('table')
 tokens = md.parse(page['body'])
 headings, seen = [], {}
 for i, token in enumerate(tokens):
  if token.type == 'heading_open':
   text = tokens[i+1].content
   slug = re.sub(r'[^\w\-\s]', '', text, flags=re.UNICODE).strip().lower()
   slug = re.sub(r'[\s_]+', '-', slug) or 'section'
   seen[slug] = seen.get(slug, 0) + 1
   if seen[slug] > 1: slug += '-' + str(seen[slug])
   token.attrSet('id', slug)
   if token.tag in ('h2', 'h3'): headings.append((token.tag, slug, text))
  if token.children:
   for child in token.children:
    if child.type == 'link_open':
     href = child.attrGet('href') or ''
     match = re.match(r'^(?:\./)?([a-z0-9-]+)\.md(#[^\s]*)?$', href)
     if match:
      if match[1] not in pages[lang]: raise ValueError(f'Unknown page {href} in {page["slug"]}')
      child.attrSet('href', f'/docs/{lang}/{match[1]}/{match[2] or ""}')
     elif href.startswith('https://'):
      child.attrSet('rel', 'noopener noreferrer')
    if child.type == 'code_inline': child.attrSet('dir', 'ltr')
 def fence(ts, idx, opts, env):
  token = ts[idx]; language = token.info.strip().split()[0] if token.info.strip() else 'text'
  label = language if language != 'text' else T[lang]['code']
  return f'<div class="code-block"><div class="code-toolbar"><span dir="ltr">{e(label)}</span><button type="button" data-copy>{icon("copy")}<span>{T[lang]["copy"]}</span></button></div><pre tabindex="0" dir="ltr"><code class="language-{e(language)}">{e(token.content)}</code></pre></div>\n'
 md.renderer.rules['fence'] = fence
 md.renderer.rules['table_open'] = lambda *args: '<div class="table-wrap" tabindex="0"><table>\n'
 md.renderer.rules['table_close'] = lambda *args: '</table></div>\n'
 result = md.renderer.render(tokens, md.options, {})
 plain = re.sub(r'<[^>]+>', ' ', result)
 plain = re.sub(r'\s+', ' ', html.unescape(plain)).strip()
 return result, headings, plain

def ordered(pages, lang):
 ranking = {s[0]: i for i, s in enumerate(SECTIONS)}
 return sorted(pages[lang].values(), key=lambda p: (ranking[p['section']], int(p.get('order', 0)), p['slug']))

def nav(pages, lang, slug):
 active = pages[lang].get(slug, {}).get('section')
 parts = [f'<a class="nav-home" href="/docs/{lang}/"'+(' aria-current="page"' if not slug else '')+f'>{icon("book")}{T[lang]["overview"]}</a>']
 for key, _, _ in SECTIONS:
  items = [p for p in ordered(pages, lang) if p['section'] == key]
  if not items: continue
  links = ''.join(f'<a href="/docs/{lang}/{p["slug"]}/"'+(' aria-current="page"' if slug == p['slug'] else '')+f'>{e(p["title"])}</a>' for p in items)
  parts.append(f'<details'+(' open' if key == active or not slug or key == 'getting-started' else '')+f'><summary>{section_name(key,lang)}</summary><div>{links}</div></details>')
 return ''.join(parts)

def shell(pages, lang, page=None):
 labels = T[lang]; rtl = lang == 'ar'; slug = page['slug'] if page else ''; other = 'en' if rtl else 'ar'
 path = f'/docs/{lang}/'+(slug+'/' if slug else '')
 other_path = f'/docs/{other}/'+(slug+'/' if slug else '')
 title = (page['title'] if page else labels['title'])+' · '+labels['docs']+' · GhaylStack'
 description = page['description'] if page else labels['intro']
 preview = 'معاينة' if rtl else 'Preview'
 release_note = (
  f'هذا دليل غيل <bdi>v{VERSION}</bdi>. إلى حين اكتمال فهرسة الحزمتين يمكن استخدام المصدر. آخر نسخة تحققنا من حزمتَيها هي <bdi>v{PUBLISHED}</bdi>.'
  if rtl else f'GhaylStack v{VERSION}. Use the source checkout while package indexing completes. The last verified NuGet package pair is v{PUBLISHED}.'
 )
 release_link = 'الفرق بين النسختين' if rtl else 'Compare versions'
 notice = f'<p class="release-note">{release_note} <a href="/docs/{lang}/releases/">{release_link}</a></p>'
 toc = ''; content = ''; crumbs = f'<a href="/docs/{lang}/">{labels["docs"]}</a>'
 if page:
  rendered, headings, plain = render_markdown(page, lang, pages)
  page['_plain'] = plain
  crumbs += f'<span aria-hidden="true">/</span><a href="/docs/{lang}/#section-{page["section"]}">{section_name(page["section"],lang)}</a>'
  minutes = max(2, math.ceil(len(plain.split())/(165 if rtl else 210)))
  content = f'<header class="article-header"><p class="eyebrow">{section_name(page["section"],lang)}</p><h1>{e(page["title"])}</h1><p class="lead">{e(description)}</p><div class="article-meta"><span>{minutes} {labels["read"]}</span><a href="{REVIEW}">{labels["edited"]} <bdi>v{VERSION}</bdi></a></div></header><div class="prose">{rendered}</div>'
  allpages = ordered(pages,lang); idx = next(i for i,p in enumerate(allpages) if p['slug']==slug)
  paging = []
  for direction, at in [('previous', idx-1), ('next',idx+1)]:
   if 0 <= at < len(allpages):
    p=allpages[at]; paging.append(f'<a class="{direction}" href="/docs/{lang}/{p["slug"]}/"><small>{labels[direction]}</small><strong>{e(p["title"])}</strong></a>')
  content += '<nav class="paging" aria-label="'+('تسلسل القراءة' if rtl else 'Reading order')+'">'+''.join(paging)+'</nav>'
  content += f'<div class="article-tools"><a href="/docs/content/{lang}/{slug}.md">{labels["source"]}</a><a href="#top">{labels["back"]}</a></div>'
  toc_links=''.join(f'<a class="level-{tag}" href="#{e(anchor)}">{e(text)}</a>' for tag,anchor,text in headings)
  toc=f'<aside class="toc" aria-label="{labels["toc"]}"><strong>{labels["toc"]}</strong>{toc_links}</aside>'
 else:
  content=f'<header class="landing-header"><p class="eyebrow">GHAYLSTACK / {labels["docs"]}</p><h1>{labels["title"]}</h1><p class="lead">{labels["intro"]}</p><div class="landing-actions"><a class="primary" href="/docs/{lang}/quickstart/">{labels["start"]}</a><button class="search-trigger secondary" type="button">{icon("search")}{labels["search"]}</button></div></header>'
  picks=[('quickstart','terminal'),('add-module','code'),('authorization','shield'),('deployment','layers')]
  content += '<div class="start-cards">'
  for key, glyph in picks:
   if key in pages[lang]:
    p=pages[lang][key];content+=f'<a href="/docs/{lang}/{key}/">{icon(glyph)}<h2>{e(p["title"])}</h2><p>{e(p["description"])}</p></a>'
  content+=f'<a href="/demo/?lang={lang}">{icon("layers")}<h2>{"جرّب غيل الآن" if rtl else "Try the browser demo"}</h2><p>{"تذاكر وموافقات وكتالوج ببيانات توضيحية، دون تثبيت أو خادم متصل." if rtl else "Tickets, approvals and a catalog with sample data. No installation or connected server."}</p></a>'
  content+=f'<a href="/start/?lang={lang}">{icon("terminal")}<h2>{"شرح التشغيل في دقيقة" if rtl else "Setup explained in a minute"}</h2><p>{"فيديو قصير مع المتطلبات والأوامر القابلة للنسخ والنص الكامل." if rtl else "A short video with prerequisites, copyable commands and a complete transcript."}</p></a>'
  content+='</div><div class="directory-heading"><h2>'+labels['browse']+'</h2><span>'+str(len(pages[lang]))+' '+labels['topics']+'</span></div><div class="directory">'
  for key,_,_ in SECTIONS:
   items=[p for p in ordered(pages,lang) if p['section']==key]
   if not items: continue
   content+=f'<section id="section-{key}"><h2>{section_name(key,lang)}</h2><ul>'+''.join(f'<li><a href="/docs/{lang}/{p["slug"]}/">{e(p["title"])}</a></li>' for p in items)+'</ul></section>'
  content+='</div>'
 dialog=f'<dialog id="doc-search" aria-labelledby="search-heading"><div class="search-top"><h2 id="search-heading">{labels["search"]}</h2><button class="close-search icon-button" type="button" aria-label="{labels["close"]}">×</button></div><label class="search-field">{icon("search")}<input type="search" id="search-input" autocomplete="off" placeholder="{labels["hint"]}" aria-label="{labels["search"]}"></label><p id="search-status" role="status"></p><div id="search-results"></div><p class="search-help">{labels["keys"]}</p></dialog>'
 return f'''<!doctype html>
<html lang="{lang}" dir="{'rtl' if rtl else 'ltr'}" data-language="{lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>{e(title)}</title><meta name="description" content="{e(description)}"><link rel="icon" href="/a/mark.svg" type="image/svg+xml"><link rel="canonical" href="{ORIGIN}{path}"><link rel="alternate" hreflang="{lang}" href="{ORIGIN}{path}"><link rel="alternate" hreflang="{other}" href="{ORIGIN}{other_path}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(description)}"><meta property="og:type" content="article"><meta property="og:url" content="{ORIGIN}{path}"><script>try{{document.documentElement.dataset.theme=localStorage.theme||(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark')}}catch{{}}</script><link rel="stylesheet" href="/docs/assets/docs.css?v=labels2"><script defer src="/docs/assets/docs.js?v=labels2"></script></head>
<body id="top" data-page="{e(slug)}"><a class="skip-link" href="#article">{labels['skip']}</a>
<header class="docs-header"><a class="brand" href="/?lang={lang}"><img src="/a/mark.svg" alt="" width="32" height="32"><span>GhaylStack</span></a><a class="docs-label" href="/docs/{lang}/">{labels['docs']}</a><a class="version" href="/docs/{lang}/releases/" >{preview} <bdi>v{VERSION}</bdi></a><div class="header-spacer"></div><button class="search-trigger header-search" type="button" aria-keyshortcuts="Control+k Meta+k">{icon('search')}<span>{labels['search']}</span> <kbd dir="ltr">⌘ K</kbd></button><a class="language-switch" href="{other_path}" lang="{other}" hreflang="{other}">{labels['language']}</a><button id="theme-toggle" class="icon-button" type="button" aria-label="{labels['theme']}">{icon('theme')}</button><a class="website-link" href="/?lang={lang}">{labels['home']}</a></header>
<div class="mobile-bar"><button id="docs-menu-toggle" type="button" aria-expanded="false" aria-controls="docs-sidebar">{icon('menu')}{labels['menu']}</button><span>{section_name(page['section'],lang) if page else labels['docs']}</span></div><div class="sidebar-scrim" hidden></div>
<div class="docs-layout {'is-index' if not page else ''}"><nav id="docs-sidebar" class="docs-sidebar" aria-label="{labels['menu']}">{nav(pages,lang,slug)}</nav><main id="article" tabindex="-1"><nav class="breadcrumbs" aria-label="{'مسار الصفحة' if rtl else 'Breadcrumb'}">{crumbs}</nav>{notice}{content}<footer class="docs-footer"><span>{labels['footer']}</span><a href="https://github.com/GhaylStack/ghaylstack">GitHub</a><a href="/legal/LICENSE.txt">MIT</a></footer></main>{toc}</div>{dialog}<script type="application/json" id="docs-labels">{json.dumps(labels,ensure_ascii=False).replace('</','<\\/')}</script></body></html>'''

def write(path, content):
 path.parent.mkdir(parents=True,exist_ok=True); path.write_text(content,encoding='utf-8')

def main():
 pages=load_pages()
 missing={lang:sorted(set(EXPECTED)-set(items)) for lang,items in pages.items()}
 if any(missing.values()): raise SystemExit('Missing docs: '+json.dumps(missing,ensure_ascii=False))
 if set(pages['en'])!=set(pages['ar']): raise SystemExit('Locale topics differ')
 for lang in pages:
  write(DOCS/lang/'index.html',shell(pages,lang))
  for page in pages[lang].values(): write(DOCS/lang/page['slug']/'index.html',shell(pages,lang,page))
 for lang in pages:
  other='ar' if lang=='en' else 'en'
  index=[]
  for p in ordered(pages,lang):
   peer=pages[other][p['slug']]
   index.append(dict(title=p['title'],description=p['description'],section=section_name(p['section'],lang),url=f'/docs/{lang}/{p["slug"]}/',text=p['_plain'],aliases=p['slug']+' '+peer['title']+' '+peer['description']))
  write(DOCS/f'search-{lang}.json',json.dumps(index,ensure_ascii=False,separators=(',',':')))
 root=shell(pages,'en')
 redirect="<script>try{const p=new URLSearchParams(location.search);let l=p.get('lang')||localStorage.getItem('ghayl-docs-language')||(navigator.language.startsWith('ar')?'ar':'en');l=l==='ar'?'ar':'en';location.replace('/docs/'+l+'/'+(p.has('q')?'?q='+encodeURIComponent(p.get('q')):''))}catch{}</script>"
 root=root.replace('</head>',redirect+'</head>')
 write(DOCS/'index.html',root)
 urls=[f'{ORIGIN}/',f'{ORIGIN}/docs/',f'{ORIGIN}/start/',f'{ORIGIN}/demo/']+[f'{ORIGIN}/docs/{lang}/' for lang in pages]+[f'{ORIGIN}/docs/{lang}/{slug}/' for lang in pages for slug in pages[lang]]
 write(ROOT/'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{e(u)}</loc></url>' for u in urls)+'</urlset>\n')
 write(ROOT/'robots.txt',f'User-agent: *\nAllow: /\nSitemap: {ORIGIN}/sitemap.xml\n')
 print(f'Built {sum(map(len,pages.values()))} articles, 3 index pages and 2 search indexes.')

if __name__=='__main__': main()
