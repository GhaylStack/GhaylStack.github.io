;(() => {
  const isArabic = new URLSearchParams(location.search).get('lang') === 'ar';
  const language = isArabic ? 'ar' : 'en';
  const text = (en, ar) => isArabic ? ar : en;
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const arrow = '<svg class="action-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h18m-8-8 8 8-8 8"/></svg>';
  const actions = document.createElement('div');
  actions.className = 'try-actions';
  const demo = document.createElement('a');
  demo.className = 'cta';
  demo.href = `/demo/?lang=${language}`;
  demo.textContent = text('Try the demo', 'جرّب غيل الآن');

  // Reuse the versioned release links and the localized destinations from journey.js.
  const local = hero.querySelector('.cta');
  const explore = hero.querySelector('.secondary');
  const docs = hero.querySelector('.gdmore');
  const resources = document.createElement('div');
  resources.className = 'hero-resources';
  resources.setAttribute('role', 'group');
  resources.setAttribute('aria-label', text('Product resources', 'روابط المنصة'));
  local.before(actions, resources);
  local.href = `/easy/?app=stack&lang=${language}#install`;
  local.className = 'secondary';
  local.innerHTML = text('Run locally', '<span>شغّل <span class="local-brand">غَيْل </span>محليًا</span>');
  actions.append(demo, local);

  const watch = document.createElement('a');
  watch.href = `/start/?lang=${language}`;
  watch.innerHTML = icon('<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7L16 12Z" fill="currentColor" stroke="none"/>') + text('1-min setup', 'شرح في دقيقة');
  explore.classList.remove('secondary');
  explore.textContent = text('Product tour', 'جولة المنتج');
  docs.textContent = text('Handbook', 'دليل المطوّر');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.innerHTML = text('Downloads + CLI', 'التنزيلات والأداة') + icon('<path d="m6 9 6 6 6-6"/>');
  const tools = document.createElement('div');
  tools.id = 'project-tools';
  tools.hidden = true;
  toggle.setAttribute('aria-controls', tools.id);
  toggle.setAttribute('aria-expanded', 'false');
  const project = hero.querySelector('.buildJump');
  project.textContent = text('Create a project', 'أنشئ مشروعك');
  project.insertAdjacentHTML('beforeend', arrow);
  tools.append(project, ...hero.querySelectorAll('.getZip'));
  for (const link of tools.querySelectorAll('a[href="/downloads/"], a[href$=".zip"]')) {
    link.textContent = link.textContent.replace(/\s*↓$/, '');
    link.insertAdjacentHTML('beforeend', icon('<path d="M12 3v13m-5-5 5 5 5-5M4 16v4h16v-4"/>'));
  }
  // Keep the primary download tied to the same release as the CLI and handbook.
  const source = tools.querySelector('a[href$=".zip"]');
  if (source) {
    source.className = 'source-link';
    actions.append(source);
  }
  const directory = document.createElement('a');
  directory.href = '/products/' + language + '/';
  directory.textContent = text('All product downloads', 'تنزيلات كل المنتجات');
  tools.append(directory);
  resources.append(watch, explore, docs, toggle, tools);

  function showTools(open) {
    toggle.setAttribute('aria-expanded', String(open));
    tools.hidden = !open;
  }
  toggle.addEventListener('click', () => showTools(tools.hidden));
  resources.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !tools.hidden) {
      showTools(false);
      toggle.focus();
    }
  });

  const section = document.createElement('section'); section.id = 'try';
  section.innerHTML = `<small>GHAYLSTACK / ${text('TRY & BUILD', 'جرّب وابدأ')}</small><h2>${text('Try GhaylStack. Start your project.', 'جرّب غيل، وابدأ مشروعك.')}</h2><p>${text('A hands-on browser demo and a short setup guide, in Arabic and English.', 'تجربة تفاعلية مباشرة وشرح مختصر للتشغيل، بالعربية والإنجليزية.')}</p><div class="try-grid"><article><span class="try-label">${text('INTERACTIVE DEMO', 'تجربة تفاعلية')}</span><h3>${text('Explore without installing.', 'استكشف بدون تثبيت.')}</h3><p>${text('Create a sample ticket, decide an approval, browse the catalog and personalize a workspace.', 'أنشئ تذكرة توضيحية، واتخذ قرار موافقة، وتصفح الكتالوج وخصّص هوية المؤسسة.')}</p><a class="cta" href="/demo/?lang=${language}">${text('Open the demo', 'افتح التجربة')}</a><p class="try-note">${text('Sample-data simulation in your browser. No live API or database. No account required.', 'محاكاة ببيانات توضيحية داخل متصفحك، بدون خادم أو قاعدة بيانات فعلية. لا تحتاج إلى حساب.')}</p></article><article><span class="try-label">${text('SETUP / 60 SECONDS', 'شرح التشغيل / 60 ثانية')}</span><a class="try-poster" href="/start/?lang=${language}" aria-label="${text('Watch the one-minute setup explanation', 'شاهد شرح خطوات التشغيل في دقيقة')}"><img data-preview-key="setup" src="${asset('a/setup.webp')}" width="1280" height="720" loading="lazy" alt="${text('GhaylStack illustrated setup guide', 'شرح توضيحي لخطوات تشغيل غيل')}"><span aria-hidden="true">▶</span></a><h3>${text('Watch, copy, then build.', 'شاهد، وانسخ، وابدأ.')}</h3><p>${text('The real commands, prerequisites and links to the full handbook. Installation time varies by computer.', 'الأوامر الفعلية والمتطلبات وروابط الدليل الكامل. يختلف وقت التثبيت حسب الجهاز.')}</p><a class="secondary" href="/start/?lang=${language}">${text('Watch the guide and copy commands', 'شاهد الشرح وانسخ الأوامر')}</a></article></div>`;
  const target = document.querySelector('#story') || document.querySelector('#tour');
  target.before(section);
  for (const link of [demo, local, ...section.querySelectorAll('.cta, .secondary')]) {
    link.insertAdjacentHTML('beforeend', arrow);
  }

  const products = [
    ['GhaylStack', 'tickets', demo.href,
      text('Manage support tickets', 'أدِر تذاكر الدعم'),
      text('Open a sample ticket and follow its status in the browser demo.', 'افتح تذكرة تجريبية وتابع حالتها في محاكاة داخل المتصفح.')],
    ['Ghayl AI', 'ai-ask', `/ghayl-ai/${language}/demo/`,
      text('Find the source of an answer', 'تتبّع مصدر الإجابة'),
      text('Try a sample question and see which passages support the answer.', 'جرّب سؤالًا توضيحيًا وراجع المقاطع التي استندت إليها الإجابة.')],
    ['Ghayl Fleet', 'fleet-overview', `/fleet-demo/?lang=${language}`,
      text('See which vehicles are available', 'تعرّف على المركبات المتاحة'),
      text('Book a vehicle and check the cost of a trip using sample data.', 'احجز مركبة وراجع تكلفة رحلة في محاكاة ببيانات تجريبية.')]
  ];
  const versions = [
    ['ghaylstack', 'v1.1.0', 'docs/WINDOWS-LOCAL.md',
      text('Windows startup recovery', 'استعادة التشغيل على ويندوز')],
    ['ghayl-ai', 'v1.0.0', 'docs/features/cloud-import.md',
      text('Manual cloud text import without sync', 'استيراد نص سحابي يدويًا دون مزامنة')],
    ['ghayl-fleet', 'v1.1.0', `site/handbook/${language}/trips.md`,
      text('Trip location and odometer drafts', 'تسجيل موقع الرحلة ومسودات العدّاد')]
  ];
  const guides = [
    ['/docs', [
      ['organizations', text('Organizations', 'المؤسسات')],
      ['workflows', text('Approvals', 'الموافقات')],
      ['tickets', text('Tickets', 'التذاكر')],
      ['reporting', text('Reports', 'التقارير')]
    ]],
    ['/ghayl-ai/docs', [
      ['knowledge', text('Search & citations', 'البحث والمصادر')],
      ['processing', text('Scans & audio', 'المسح والتسجيلات')],
      ['automation', text('Workflows', 'المسارات')],
      ['models', text('Models', 'النماذج')]
    ]],
    ['/ghayl-fleet/docs', [
      ['trips', text('Trips', 'الرحلات')],
      ['maintenance', text('Maintenance', 'الصيانة')],
      ['fuel-cards', text('Fuel cards', 'بطاقات الوقود')],
      ['charging', text('EV charging', 'الشحن الكهربائي')]
    ]]
  ];
  const productKeys = ['stack','ai','fleet'];
  const productLink = document.createElement('a');
  productLink.className = 'directory-link';
  productLink.href = directory.href;
  productLink.textContent = text('Products','المنتجات');
  document.querySelector('nav .links').prepend(productLink);
  const gallery = document.createElement('section');
  gallery.id = 'products';
  gallery.setAttribute('aria-labelledby', 'products-title');
  gallery.innerHTML = `<div class="product-copy">
    <h2 id="products-title">${text('Featured products', 'منتجات مختارة')}</h2>
    <div class="product-picker" role="group" aria-labelledby="products-title"></div>
    <div aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>
    <div class="product-actions"><a class="secondary"></a><a class="easy-link">${text('Run on my computer','شغّل على جهازي')}</a></div>
    <div class="product-guides"></div>
    <div class="product-versions">
      <div><a href="/products/${language}/">${text('All products', 'كل المنتجات')}</a> · <a href="/launch/${language}/">${text('Compare demos', 'قارن التجارب')}</a> · <a href="/library/${language}/">${text('Search all guides','ابحث في كل الأدلة')}</a></div>
      <div>${text('Published release', 'الإصدار المنشور')} <a class="published" dir="ltr"></a></div>
      <div>${text('New on main', 'جديد في فرع التطوير')} · <a class="development"></a></div>
    </div></div>
    <a class="product-home"><img loading="lazy" alt=""><span></span></a>`;
  const picker = gallery.querySelector('.product-picker');
  const preview = gallery.querySelector('img');
  const visit = gallery.querySelector('a');
  function selectProduct(index, remember = false) {
    const [name, image, url, title, description] = products[index];
    Array.from(picker.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    gallery.querySelector('h3').textContent = title;
    gallery.querySelector('p').textContent = description;
    const [root, topics] = guides[index];
    const links = gallery.querySelector('.product-guides');
    links.replaceChildren();
    for (const [path, label] of [...topics, ['', text('All guides', 'كل الأدلة')]]) {
      const link = document.createElement('a');
      link.href = `${root}/${language}/${path ? path + '/' : ''}`;
      link.textContent = label;
      links.append(link);
    }
    const [repo, version, guide, feature] = versions[index];
    const base = `https://github.com/GhaylStack/${repo}`;
    const published = gallery.querySelector('.published');
    published.href = `${base}/releases/tag/${version}`;
    published.textContent = version;
    const development = gallery.querySelector('.development');
    development.href = `${base}/blob/main/${guide}`;
    development.textContent = feature;
    setPreview(preview,image);
    const home = gallery.querySelector('.product-home');
    const sites = [`/launch/${language}/stack/`, `/ghayl-ai/${language}/`, isArabic ? '/ghayl-fleet/' : '/ghayl-fleet/index.en.html'];
    home.href = sites[index];
    home.querySelector('span').textContent = text('Explore ' + name + ' →', 'استكشف ' + name + ' ←');
    preview.alt = [
      text('Ticket list in a sample workspace', 'قائمة تذاكر في مساحة تجريبية'),
      text('Answer and source passage', 'إجابة مع النص المستشهد به'),
      text('Fleet dashboard and availability', 'لوحة الأسطول وتوفّر المركبات')
    ][index];
    visit.href = url;
    const app = productKeys[index];
    gallery.dataset.product = app;
    if (remember) {
      const destination = new URL(location.href);
      destination.searchParams.set('product', app);
      destination.hash = 'products';
      history.replaceState(null, '', destination);
    }
    gallery.querySelector('.easy-link').href = `/easy/?app=${app}&lang=${language}#install`;
    visit.textContent = text('Try without installing', 'جرّب بدون تثبيت');
    visit.insertAdjacentHTML('beforeend', arrow);
  }
  products.forEach(([name], i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dir = 'ltr';
    button.textContent = name;
    button.addEventListener('click', () => selectProduct(i,true));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const step = (event.key === 'ArrowRight') !== isArabic ? 1 : -1;
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? products.length-1 :
        (i + products.length + step) % products.length;
      picker.children[next].focus();
      selectProduct(next,true);
    });
    picker.append(button);
  });
  selectProduct(Math.max(0,productKeys.indexOf(new URLSearchParams(location.search).get('product'))));
  section.before(gallery);
  if (location.hash === '#products') requestAnimationFrame(() => gallery.scrollIntoView());

  const footer = document.querySelector('.stack-foot');
  const demoLink = footer.querySelector('#footer-demo');
  demoLink.href = demo.href;
  demoLink.textContent = text('Interactive demo', 'التجربة التفاعلية');
  if (isArabic) {
    footer.querySelector('#footer-ai').href = '/ghayl-ai/ar/';
    footer.querySelector('#footer-fleet').href = '/ghayl-fleet/';
    footer.querySelector('#stack-motto').textContent = 'مفتوح المصدر. صُمّم للمؤسسات.';
    footer.querySelector('#windows-guide').textContent = 'التثبيت على ويندوز';
    const card = document.querySelector('.stack-start');
    card.querySelector('strong').textContent = 'دليل البدء';
    card.querySelector('h2').textContent = 'ابدأ مشروعك الأول';
    card.querySelector('p').textContent = 'تعرّف على متطلبات التشغيل، ثم أنشئ مشروعك وشغّل واجهة الإدارة ولوحة المعلومات على جهازك.';
    card.querySelector('a').href = docs.href;
    card.querySelector('a span').textContent = 'تصفّح التوثيق';
  }
  // Highlight the section under the sticky navigation, including on manual scroll.
  if ('IntersectionObserver' in window) {
    const targets = new Map();
    for (const link of document.querySelectorAll('nav .links a[href^="#"]')) {
      const section = document.getElementById(link.hash.slice(1));
      if (section) targets.set(section, link);
    }
    let observer;
    function observeSections() {
      observer?.disconnect();
      const top = Math.min(document.querySelector('header').offsetHeight + 48, innerHeight - 1);
      const bottom = innerHeight - top - 1;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const link = targets.get(entry.target);
          if (entry.isIntersecting) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }
      }, {rootMargin: `-${top}px 0px -${bottom}px`});
      for (const section of targets.keys()) observer.observe(section);
    }
    observeSections();
    window.addEventListener('resize', observeSections);
  }
  if (location.hash === '#try') requestAnimationFrame(() => section.scrollIntoView());
})();
