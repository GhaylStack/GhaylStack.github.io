// Keep the product site lightweight; documentation is a static, addressable handbook.
(() => {
  'use strict';
  const $ = s => document.querySelector(s), t = L, lang = ar ? 'ar' : 'en';
  const base = '/docs/' + lang + '/', arrow = ar ? '←' : '→';
  const legacy = {
    docs: '', quick: 'quickstart/', setup: 'prerequisites/', first: 'add-feature/',
    units: '#section-modules', guides: '#section-guides',
    'doc-0': 'quickstart/', 'doc-1': 'frontend/', 'doc-2': 'project-generation/',
    'doc-3': 'mobile-android/', 'doc-4': 'architecture/', 'doc-5': 'migrations/',
    'doc-6': 'pdf/', 'doc-7': 'testing/', 'doc-8': 'releases/', 'doc-9': 'contributing/',
    'doc-10': 'tenants/', 'doc-11': 'identity/', 'doc-12': 'organizations/',
    'doc-13': 'workflows/', 'doc-14': 'tickets/', 'doc-15': 'reporting/',
    'doc-16': 'catalog/', 'doc-17': 'billing/', 'doc-18': 'chat/', 'doc-19': 'files/',
    'doc-20': 'notifications/', 'doc-21': 'webhooks/', 'doc-22': 'auditing/',
    'doc-23': 'mobile-ios/'
  };
  function destination(hash) {
    const key = hash.replace(/^#/, '').split('/')[0];
    return Object.hasOwn(legacy, key) ? base + legacy[key] : null;
  }
  function redirectLegacy() {
    const target = destination(location.hash);
    if (target) location.replace(target);
  }
  function rewriteLinks() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      const target = destination(a.getAttribute('href'));
      if (target) a.href = target;
    });
  }
  $('.metrics').hidden = true;
  $('.hero .cta').href = base + 'quickstart/';
  $('.logo').href = '/?lang=' + lang;
  $('.hero .secondary').insertAdjacentHTML('afterend', '<a class="gdmore" href="' + base + '">' + t('Developer handbook', 'دليل المطوّر') + ' ' + arrow + '</a>');
  const paths = {
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    run: 'M14 2 4 14h7l-1 8 10-13h-7z',
    box: 'm12 2 10 5-10 5L2 7z M2 7v10l10 5 10-5V7M12 12v10',
    code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
    layers: 'm12 2 10 5-10 5L2 7z M2 12l10 5 10-5M2 17l10 5 10-5',
    git: 'M6 6v11m12-9v2q0 4-10 6M8 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0m12 2a2 2 0 1 1-4 0 2 2 0 0 1 4 0M8 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0'
  };
  const cards = [
    ['run', base + 'quickstart/', t('Quick start', 'البدء السريع'), t('Install dependencies, start the services and verify your first sign-in.', 'ثبّت التبعيات وشغّل الخدمات وتحقق من أول تسجيل دخول.')],
    ['book', base, t('Documentation', 'التوثيق'), t('Explore GhaylStack 1.1.0 in 51 guides.', 'استكشف غيل 1.1.0 في ٥١ دليلًا.')],
    ['code', base + 'add-feature/', t('Your first feature', 'ميزتك الأولى'), t('Follow a feature through its contract, handler, permissions and interface.', 'تتبّع الميزة من العقد والمعالج إلى الصلاحيات والواجهة.')],
    ['box', base + '#section-modules', t('Platform modules', 'وحدات المنصة'), t('Understand each module’s API, permissions, data and failure cases.', 'افهم واجهات كل وحدة وصلاحياتها وبياناتها وحالات الخطأ.')],
    ['layers', base + 'architecture/', t('Architecture', 'المعمارية'), t('Trace requests, tenant isolation, persistence and background work.', 'تتبّع الطلبات وعزل المؤسسات وحفظ البيانات والعمل الخلفي.')],
    ['git', 'https://github.com/GhaylStack/ghaylstack', 'GitHub', t('Explore the platform source and contribute a reviewed change.', 'استكشف مصدر المنصة وساهم بتغيير واضح ومراجع.')]
  ];
  const steps = [t('Check your tools', 'تحقّق من الأدوات'), t('Prepare the project', 'جهّز المشروع'), t('Run and sign in', 'شغّل غَيْل وسجّل الدخول')];
  $('.metrics').insertAdjacentHTML('afterend', '<section id="launch"><small>GHAYLSTACK / ' + t('DOCUMENTATION', 'التوثيق') + '</small><h2>' + t('Start building with GhaylStack', 'ابدأ مشروعك مع غَيْل') + '</h2><div class="gdtiles">' + cards.map(([glyph, href, title, text]) => '<a class="gdtile" href="' + href + '"><b>' + icon('<path d="' + paths[glyph] + '"/>') + '<span class="arr">' + arrow + '</span></b><h3>' + title + '</h3><p>' + text + '</p></a>').join('') + '</div><div class="steps"><small>v1.1.0</small><h2>' + t('Run locally in three steps', 'شغّل غَيْل محليًا في ثلاث خطوات') + '</h2><ol>' + steps.map((s, i) => '<li><span class="num">0' + (i + 1) + '</span>' + s + '</li>').join('') + '</ol><p>' + t('The guide includes exact commands, expected results and fixes for common startup errors.', 'يتضمن الدليل الأوامر المطلوبة والنتائج المتوقعة وحلول أخطاء التشغيل الشائعة.') + '</p><a class="cta" href="' + base + 'quickstart/">' + t('Follow the steps', 'تابع الخطوات') + ' ' + arrow + '</a></div></section>');
  function search() { location.assign('/library/' + lang + '/#query'); }
  $('#search').setAttribute('aria-label',t('Search all product guides','ابحث في أدلة كل المنتجات') + ' ' + searchShortcut);
  $('#search').onclick = search;
  document.onkeydown = e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search(); }
  };
  // Catch links created by interactive platform diagrams after initial rendering.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const target = destination(a.getAttribute('href'));
    if (target) a.href = target;
  }, true);
  addEventListener('hashchange', redirectLegacy);
  addEventListener('DOMContentLoaded', rewriteLinks);
  rewriteLinks();
  redirectLegacy();
})();
