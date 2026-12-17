"""Build two localized entry pages. Individual handbooks keep their own indexes."""
from pathlib import Path
from html import escape

ROOT = Path(__file__).resolve().parents[1] / 'library'

for lang in ('en', 'ar'):
    def t(en, ar):
        return en if lang == 'en' else ar
    other = t('ar', 'en')
    direction = t('ltr','rtl')
    title = t('Guide library','مكتبة الأدلة')
    prompt = t('Search across four handbooks','ابحث في أدلة المنتجات الأربعة')
    examples = [
        ('stack', t('Approvals','الموافقات')),
        ('ai', t('Citations','الاستشهادات')),
        ('fleet', t('Maintenance','الصيانة')),
        ('frames', t('Recover drafts','استعادة المسودات')),
    ]
    names = {'all':t('All guides','كل الأدلة'), 'stack':'GhaylStack','ai':'Ghayl AI','fleet':'Ghayl Fleet','frames':'Ghayl Frames'}
    samples = ''.join(f'<button data-sample="{app}">{label}</button>' for app,label in examples)
    tabs = ''.join(f'<button data-id="{key}" aria-pressed="{str(key=="all").lower()}"><bdi>{label}</bdi><span></span></button>' for key,label in names.items())
    root = 'https://ghaylstack.github.io/library/'
    page = f"""<!doctype html>
<html lang="{lang}" dir="{direction}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · GhaylStack</title>
<meta name="description" content="{escape(prompt)} · GhaylStack, Ghayl AI, Ghayl Fleet, Ghayl Frames">
<link rel="canonical" href="{root}{lang}/">
<link rel="alternate" hreflang="{other}" href="{root}{other}/">
<link rel="stylesheet" href="/type.css">
<link rel="stylesheet" href="../library.css">
<link rel="icon" href="/a/mark.svg">
<script defer src="../indexer.js"></script>
<script defer src="../library.js"></script>
</head><body>
<a class="skip" href="#results">{t('Skip to results','انتقل إلى النتائج')}</a>
<header><nav>
<a class="brand" href="/?lang={lang}" dir="ltr"><img alt="" width="33" height="33" src="/a/mark.svg">GhaylStack</a>
<a href="/?lang={lang}#products">{t('Products','المنتجات')}</a>
<a href="/launch/{lang}/">{t('Demos','التجارب')}</a>
<button id="theme" hidden aria-label="{t('Toggle light theme','تبديل المظهر الفاتح')}" aria-pressed="false">
<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor"/></svg></button>
<a id="locale" href="../{other}/" lang="{other}">{t('العربية','English')}</a>
</nav></header>
<main>
<div class="hero">
<section>
<div class="kicker">{title}</div>
<h1>{t('What are you working on?', 'على ماذا تعمل اليوم؟')}</h1>
<div role="search">
<div class="query">
<svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
<input type="search" id="query" autocomplete="off" spellcheck="false" disabled aria-label="{prompt}" maxlength="120" placeholder="{t('Search guides and topics','ابحث في الأدلة والمواضيع')}" aria-controls="list" aria-keyshortcuts="Control+k Meta+k" dir="auto">
<kbd dir="ltr">Ctrl K</kbd>
</div>
<div class="examples" hidden><span>{t('Try','جرّب')}</span>{samples}</div>
<p class="note">{t('Your search stays in this browser.', 'تبقى كلمات البحث داخل متصفحك.')}</p>
</div>
</section>
<img src="../shelf.svg" alt="" width="540" height="364">
</div>
<section id="results" tabindex="-1" aria-label="{t('Results','النتائج')}">
<div class="scope" hidden role="group" aria-label="{t('Filter by product','تصفية حسب المنتج')}">{tabs}</div>
<div id="notice" role="status" hidden><span></span><button id="retry">{t('Try again','إعادة المحاولة')}</button></div>
<p id="status" role="status" hidden></p>
<div id="list"></div>
<button id="more" hidden>{t('Show more guides','اعرض المزيد من الأدلة')}</button>
<button id="reset" hidden>{t('Clear search and filters','مسح البحث والمرشحات')}</button>
</section>
</main>
<footer>
<strong>{t('Open a handbook','افتح أحد الأدلة')}</strong>
<a href="/docs/{lang}/">GhaylStack</a>
<a href="/ghayl-ai/docs/{lang}/">Ghayl AI</a>
<a href="/ghayl-fleet/docs/{lang}/">Ghayl Fleet</a>
<a href="/frames/docs/{lang}/">Ghayl Frames</a>
</footer>
</body></html>
"""
    dest = ROOT / lang
    dest.mkdir(parents=True,exist_ok=True)
    (dest/'index.html').write_text(page,encoding='utf-8',newline='\n')
