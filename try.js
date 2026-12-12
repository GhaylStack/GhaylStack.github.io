;(() => {
  const isArabic = new URLSearchParams(location.search).get('lang') === 'ar';
  const language = isArabic ? 'ar' : 'en';
  const text = (en, ar) => isArabic ? ar : en;
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const actions = document.createElement('div');
  actions.className = 'try-actions';
  const demo = document.createElement('a');
  demo.className = 'cta'; demo.href = `/demo/?lang=${language}`;
  demo.textContent = text('Try the interactive demo', 'جرّب غيل الآن') + (isArabic ? ' ←' : ' →');
  const watch = document.createElement('a');
  watch.className = 'try-watch'; watch.href = `/start/?lang=${language}`;
  watch.textContent = text('Watch setup · 1 minute', 'شاهد شرح التشغيل · دقيقة');
  // guide.js and journey.js have already localized and linked these nodes.
  const local = hero.querySelector('.cta');
  const explore = hero.querySelector('.secondary');
  const resources = document.createElement('div');
  resources.className = 'hero-resources';
  resources.setAttribute('role', 'group');
  resources.setAttribute('aria-label', text('Product resources', 'روابط المنصة'));
  local.before(actions, resources);
  local.className = 'secondary';
  explore.classList.remove('secondary');
  actions.append(demo, local);
  resources.append(watch, explore, hero.querySelector('.gdmore'),
    hero.querySelector('a[href="/downloads/"]'), hero.querySelector('.buildJump'),
    ...hero.querySelectorAll('.getZip:not([href="/downloads/"])'));
  const section = document.createElement('section'); section.id = 'try';
  section.innerHTML = `<small>GHAYLSTACK / ${text('TRY & BUILD', 'جرّب وابدأ')}</small><h2>${text('Try GhaylStack. Start your project.', 'جرّب غيل، وابدأ مشروعك.')}</h2><p>${text('A hands-on browser demo and a short setup guide, in Arabic and English.', 'تجربة تفاعلية مباشرة وشرح مختصر للتشغيل، بالعربية والإنجليزية.')}</p><div class="try-grid"><article><span class="try-label">${text('INTERACTIVE DEMO', 'تجربة تفاعلية')}</span><h3>${text('Explore without installing.', 'استكشف بدون تثبيت.')}</h3><p>${text('Create a sample ticket, decide an approval, browse the catalog and personalize a workspace.', 'أنشئ تذكرة توضيحية، واتخذ قرار موافقة، وتصفح الكتالوج وخصّص هوية المؤسسة.')}</p><a class="cta" href="/demo/?lang=${language}">${text('Open the demo', 'افتح التجربة')} ${isArabic ? '←' : '→'}</a><p class="try-note">${text('Sample-data simulation in your browser. No live API or database. No account required.', 'محاكاة ببيانات توضيحية داخل متصفحك، بدون خادم أو قاعدة بيانات فعلية. لا تحتاج إلى حساب.')}</p></article><article><span class="try-label">${text('SETUP / 60 SECONDS', 'شرح التشغيل / 60 ثانية')}</span><a class="try-poster" href="/start/?lang=${language}" aria-label="${text('Watch the one-minute setup explanation', 'شاهد شرح خطوات التشغيل في دقيقة')}"><img src="/a/quickstart/poster-${language}.webp" width="1280" height="720" loading="lazy" alt="${text('GhaylStack illustrated setup guide', 'شرح توضيحي لخطوات تشغيل غيل')}"><span aria-hidden="true">▶</span></a><h3>${text('Watch, copy, then build.', 'شاهد، وانسخ، وابدأ.')}</h3><p>${text('The real commands, prerequisites and links to the full handbook. Installation time varies by computer.', 'الأوامر الفعلية والمتطلبات وروابط الدليل الكامل. يختلف وقت التثبيت حسب الجهاز.')}</p><a class="secondary" href="/start/?lang=${language}">${text('Watch the guide and copy commands', 'شاهد الشرح وانسخ الأوامر')} ${isArabic ? '←' : '→'}</a></article></div>`;
  const target = document.querySelector('#story') || document.querySelector('#tour');
  target.before(section);
  const footer = document.querySelector('footer');
  if (footer) { const link = document.createElement('a'); link.href = demo.href; link.textContent = text('Interactive demo', 'التجربة التفاعلية'); footer.append(' · ', link); }
  if (location.hash === '#try') requestAnimationFrame(() => section.scrollIntoView());
})();
