"""Generate the bilingual launch pages. Run with Python 3.11+."""
from pathlib import Path
from math import sin, exp

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://ghaylstack.github.io'
OUT = ROOT / 'launch'
REPOS = 'https://github.com/GhaylStack'
ARROW = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
COPY = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/></svg>'
paths = []
for i in range(34):
    points = []
    for x in range(-5, 1610, 8):
        y = 246 + 6*i - (160-2*i)*exp(-((x-1360+i*5)/185)**2) - 83*exp(-((x-1070-i*4)/135)**2) + (19+0.2*i)*sin(x/67+i/9) + 7*sin(x/24-i/7)
        points.append(f'{x},{y:.1f}')
    paths.append('<polyline points="'+' '.join(points)+'"/>')
OUT.mkdir(exist_ok=True)
(OUT/'ridge.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 500" fill="none" stroke="#4de5ce" stroke-width=".95">'+''.join(paths)+'</svg>')

for lang in ('ar','en'):
    ar = lang=='ar'
    def t(en, arabic):
        return arabic if ar else en
    other = t('ar','en')
    labels = ['stack','ai','fleet']
    products = [
        ('GhaylStack','ghaylstack',t('/a/tickets.webp','/a/ar/tickets.webp'),f'/demo/?lang={lang}',
         t('Open a support ticket','افتح تذكرة دعم'),
         t('A teammate needs help. Create a ticket in a sample workspace and follow its status.', 'زميلك يحتاج إلى مساعدة. أنشئ تذكرة في مساحة عمل تجريبية وتابع حالتها.'),
         t('Build on an open-source .NET foundation with separate workspaces, permissions and approvals.', 'ابنِ تطبيقك على أساس مفتوح المصدر بتقنية ‎.NET يدعم مساحات العمل المستقلة والصلاحيات والموافقات.'),
         t('Support ticket list','قائمة تذاكر الدعم')),
        ('Ghayl AI','ghayl-ai',f'/ghayl-ai/assets/tour/ask-{lang}-dark.png',f'/ghayl-ai/{lang}/demo/',
         t('Check the evidence','تحقّق من الإجابة'),
         t('When does the retention period start? Open the citation and compare the answer with the policy.', 'متى تبدأ مدة الاحتفاظ بالسجلات؟ افتح الاستشهاد وقارن الإجابة بنص السياسة.'),
         t('The full app searches your documents on your infrastructure. This demo uses prepared answers and sample documents.', 'يبحث التطبيق الكامل في مستنداتك على خوادمك. تستخدم التجربة إجابات معدّة مسبقًا ووثائق افتراضية.'),
         t('Answer with document citations','إجابة مع استشهادات من المستندات')),
        ('Ghayl Fleet','ghayl-fleet',f'/a/fleet-overview-{lang}-dark.png',f'/fleet-demo/?lang={lang}',
         t('Book a vehicle','احجز مركبة'),
         t('Choose a vehicle for a work trip. Approve the booking, return the vehicle and check the cost.', 'اختر مركبة لرحلة عمل. اعتمد الحجز وأعد المركبة وراجع تكلفة الرحلة.'),
         t('The full app brings vehicle records, driver schedules, maintenance and operating costs together.', 'يجمع التطبيق الكامل سجلات المركبات وجداول السائقين والصيانة وتكاليف التشغيل في مكان واحد.'),
         t('Fleet dashboard with sample vehicles','لوحة الأسطول بمركبات تجريبية'))]
    home = f'/launch/{lang}/'
    def link(k):
        return home + (k+'/' if k!='suite' else '')
    def action(url,label,style='primary'):
        return f'<a class="{style}" href="{url}">{label}{ARROW}</a>'
    def card(i):
        name,repo,img,demo,task,desc,full,alt=products[i]
        more = link(labels[i])
        return f"""<article class="{labels[i]}">
<div class="name"><bdi>{name}</bdi><small>0{i+1}</small></div>
<a class="screen" href="{more}" aria-label="{alt}"><img src="{img}" alt="{alt}"></a>
<div class="in"><h2>{task}</h2><p>{desc}</p>
<div class="row">{action(demo,t('Try it','جرّب الآن'))}<a class="more" href="{more}">{t('Details','التفاصيل')}</a></div></div></article>"""
    for key in ['suite',*labels]:
        slug = link(key)
        url = BASE + slug
        image = f'{BASE}/launch/media/{key}-{lang}.png'
        if key=='suite':
            title = t('Three open-source apps from Oman','ثلاثة تطبيقات مفتوحة المصدر من عُمان')
            description = t('Try three tasks in your browser with sample data. No installation or account needed.','جرّب ثلاث مهام ببيانات افتراضية في متصفحك، دون تثبيت أو إنشاء حساب.')
            content = f"""<section class="intro"><strong>{t('OPEN SOURCE  /  MADE IN OMAN','مفتوح المصدر  /  صُنع في عُمان')}</strong>
<h1>{t('Three apps. <em>Where will you start?</em>','ثلاثة تطبيقات. <em>بأيّها تبدأ؟</em>')}</h1>
<p>{description}</p></section><section class="cards">{''.join(card(i) for i in range(3))}</section>"""
        else:
            i=labels.index(key)
            name,repo,img,demo,task,description,full,alt=products[i]
            title = name+' · '+task
            tabs = ''.join(f'<a href="{link(k)}"'+(' aria-current="page"' if key==k else '')+f'>{products[j][0]}</a>' for j,k in enumerate(labels))
            content = f"""<nav class="tabs">{tabs}</nav><section class="detail {key}"><div>
<strong dir="ltr">0{i+1} &nbsp; / &nbsp; {name}</strong><h1>{task}</h1><p>{description}</p>
{action(demo,t('Start the demo','ابدأ التجربة'))}
<small>{t('Browser simulation · Sample data · No sign-in','محاكاة في المتصفح · بيانات افتراضية · دون تسجيل')}</small></div>
<button class="zoom" aria-label="{t('Enlarge','تكبير')} · {alt}"><img src="{img}" alt="{alt}"><span>⤢</span></button></section>
<section class="install"><p>{full}</p><div>{action(f'/easy/?app={key}&amp;lang={lang}#install',t('Setup guide','دليل التثبيت'),'more')}
<a class="more" href="{REPOS}/{repo}">GitHub ↗</a></div></section>
<dialog aria-label="{alt}"><button aria-label="{t('Close','إغلاق')}">×</button><img src="{img}" alt="{alt}"></dialog>"""
        html = f"""<!doctype html>
<html lang="{lang}" dir="{t('ltr','rtl')}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} | GhaylStack</title><meta name="description" content="{description}">
<link rel="canonical" href="{url}"><link rel="alternate" hreflang="{lang}" href="{url}"><link rel="alternate" hreflang="{other}" href="{url.replace(home,'/launch/'+other+'/')}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{description}">
<meta property="og:type" content="website"><meta property="og:url" content="{url}"><meta property="og:image" content="{image}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{title}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{image}">
<link rel="icon" href="/a/mark.svg"><link rel="stylesheet" href="/type.css"><link rel="stylesheet" href="/launch/gallery.css"><script defer src="/launch/gallery.js"></script></head>
<body><header><a class="brand" href="{home if key!='suite' else '/?lang='+lang}" dir="ltr"><img src="/a/mark.svg" alt="">GhaylStack</a><div>
<a href="{home if key!='suite' else REPOS}">{t('All apps','كل التطبيقات') if key!='suite' else 'GitHub ↗'}</a>
<a class="language" lang="{other}" href="{slug.replace(home,'/launch/'+other+'/')}">{t('العربية','English')}</a></div></header>
<main>{content}</main>
<footer><a href="/?lang={lang}#products">{t('Explore the documentation','استكشف الأدلة')} ↗</a><button id="copy">{COPY}<span aria-live="polite">{t('Copy page link','انسخ رابط الصفحة')}</span></button></footer></body></html>
"""
        target = ROOT/slug.strip('/')
        target.mkdir(parents=True,exist_ok=True)
        (target/'index.html').write_text(html,encoding='utf8')
