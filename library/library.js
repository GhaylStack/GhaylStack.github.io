(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const lang = document.documentElement.lang;
  const t = (en, ar) => lang === 'ar' ? ar : en;
  const other = t('ar','en');
  const {prepare, read, find} = GhaylGuides;
  const products = [
    {id:'stack', name:'GhaylStack', prefix:'', aliases:'غيل ستاك',
      topics:{workflows:'approvals workflow الموافقات', organizations:'departments divisions الأقسام', tickets:'support desk تذاكر الدعم'}},
    {id:'ai', name:'Ghayl AI', prefix:'/ghayl-ai', aliases:'غيل الذكاء الاصطناعي',
      topics:{knowledge:'citations الاستشهادات الاقتباسات',processing:'transcription transcripts تفريغ الصوت والتسجيلات'}},
    {id:'frames', name:'Ghayl Frames', prefix:'/frames', aliases:'غيل فريمز محرر فيديو',
      topics:{recovery:'recover drafts autosave استعادة المسودات الحفظ التلقائي',export:'mp4 export video تصدير الفيديو',
        timeline:'scene split تقسيم المشاهد',media:'large projects المشاريع الكبيرة',audio:'narration صوت'}},
    {id:'fleet', name:'Ghayl Fleet', prefix:'/ghayl-fleet', aliases:'غيل فليت الأسطول',
      topics:{maintenance:'maintenance الصيانة', reports:'operating cost per kilometre تكلفة الكيلومتر'}}
  ];
  const input = $('#query'), list = $('#list'), status = $('#status'), more = $('#more');
  const switches = [...document.querySelectorAll('[data-id]')];
  const url = new URL(location.href);
  const initial = url.searchParams.get('product');
  let scope = products.some(item => item.id === initial) ? initial : 'all';
  let records = [], available = new Map(), shown = 9;

function drawTheme(button, light) {
  const ar = document.documentElement.lang === 'ar';
  const label = light ? (ar ? 'استخدم المظهر الداكن' : 'Use dark theme') : (ar ? 'استخدم المظهر الفاتح' : 'Use light theme');
  button.innerHTML = light ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 13a9 9 0 0 1-9.8-9.8A9 9 0 1 0 20.8 13Z"/></svg>' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  button.title = label;
  button.setAttribute('aria-label', label);
  button.removeAttribute('aria-pressed');
}
  function theme(light) {
    document.documentElement.classList.toggle('light',light);
    drawTheme($('#theme'), light);
  }
  let light = matchMedia('(prefers-color-scheme:light)').matches;
  try { if (localStorage.theme) light = localStorage.theme === 'light'; } catch {}
  theme(light);
  $('#theme').hidden = false;
  $('#theme').onclick = () => {
    light = !light;
    theme(light);
    try { localStorage.theme = light ? 'light' : 'dark'; } catch {}
  };
  window.addEventListener('storage', event => {
    if (event.key !== 'theme' && event.key !== null) return;
    const mode = event.newValue || (matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark');
    light = mode === 'light';
    theme(light);
  });
  const formatter = new Intl.NumberFormat(t('en','ar-OM'));
  const count = n => formatter.format(n);
  function updateLinks() {
    const href = new URL(location.href);
    const alt = new URL('../' + other + '/',href);
    if (scope === 'all') href.searchParams.delete('product');
    else {
      href.searchParams.set('product',scope);
      alt.searchParams.set('product',scope);
    }
    $('#locale').href = alt.href;
    history.replaceState(null,'',href);
  }
  function part(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }
  function result(item) {
    const link = document.createElement('a');
    link.href = item.url;
    link.dataset.product = item.product;
    const name = part('bdi',item.name);
    const body = document.createElement('div');
    body.append(part('h2',item.title),part('p',item.description));
    const arrow = part('span',t('→','←'));
    arrow.setAttribute('aria-hidden','true');
    link.append(name,body,arrow);
    return link;
  }
  function render() {
    const matches = find(records,input.value,'all');
    const filtered = scope === 'all' ? matches : matches.filter(item => item.product === scope);
    for (const button of switches) {
      const id = button.dataset.id;
      button.setAttribute('aria-pressed',String(id === scope));
      const num = id === 'all' ? matches.length : matches.filter(item => item.product === id).length;
      button.querySelector('span').textContent = available.has(id) || id === 'all' ? count(num) : '–';
    }
    list.replaceChildren(...filtered.slice(0,shown).map(result));
    more.hidden = filtered.length <= shown;
    $('#reset').hidden = filtered.length > 0 || (!input.value && scope === 'all');
    status.hidden = false;
    status.textContent = filtered.length ?
      t('Showing ' + count(list.children.length) + ' of ' + count(filtered.length) + ' guides',
        'نعرض ' + count(list.children.length) + ' من أصل ' + count(filtered.length) + ' دليلًا') :
      ((scope !== 'all' && !available.has(scope)) || !available.size) ?
        t('Handbook unavailable. Use the direct links below.','الدليل غير متاح. استخدم الروابط المباشرة أدناه.') :
        t('No matches. Try fewer words or another product.','لم نجد نتائج. جرّب كلمات أقل أو منتجًا آخر.');
  }
  function select(id) {
    scope = id;
    shown = 9;
    updateLinks();
    render();
  }
  switches.forEach(button => button.onclick = () => select(button.dataset.id));
  document.querySelectorAll('[data-sample]').forEach(button => button.onclick = () => {
    input.value = button.textContent;
    select(button.dataset.sample);
    input.focus();
    input.select();
  });
  input.oninput = () => { shown = 9; render(); };
  more.onclick = () => {
    const firstNew = list.children.length;
    shown += 9;
    render();
    list.children[firstNew]?.focus();
  };
  $('#reset').onclick = () => { input.value=''; select('all'); input.focus(); };
  document.addEventListener('keydown', event => {
    const {target,key} = event, links = [...list.children];
    if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 'k') {
      event.preventDefault();
      input.focus();
      input.select();
    } else if (key === 'Escape' && (target === input || list.contains(target))) {
      event.preventDefault();
      if (target === input) {input.value = ''; shown = 9; render();}
      input.focus();
    } else if (target === input && key === 'Enter' && !event.isComposing) {
      links[0]?.click();
    } else if ((target === input || list.contains(target)) && ['ArrowDown','ArrowUp'].includes(key)) {
      event.preventDefault();
      const next = links.indexOf(target) + (key === 'ArrowDown' ? 1 : -1);
      (next < 0 ? input : links[next] || (more.hidden ? input : more)).focus();
    }
  });

  async function fetchRows(product, locale) {
    const response = await fetch(product.prefix + '/docs/search-' + locale + '.json',
      {signal:AbortSignal.timeout(9000),redirect:'error'});
    if (!response.ok) throw new Error('Unavailable handbook');
    return read(await response.json(),product.prefix,locale);
  }
  async function load() {
    $('#retry').disabled = true;
    $('#results').setAttribute('aria-busy','true');
    if (!records.length) {
      status.hidden = false;
      status.textContent = t('Loading guides…','جارٍ تحميل الأدلة…');
    }
    const missing = [];
    await Promise.all(products.map(async product => {
      if (available.has(product.id)) return;
      try {
        const rows = await fetchRows(product,lang);
        available.set(product.id,prepare(product,rows));
      } catch { missing.push(product.name); }
    }));
    records = products.flatMap(p => available.get(p.id) || []);
    $('#notice').hidden = !missing.length;
    $('#notice span').textContent = missing.join(' · ') + t(' could not load.',' تعذّر التحميل.');
    $('#retry').disabled = false;
    $('#results').removeAttribute('aria-busy');
    input.disabled = $('.scope').hidden = $('.examples').hidden = !records.length;
    updateLinks();
    render();
    if (!input.disabled && location.hash === '#query' && document.activeElement === document.body) input.focus();
  }
  $('#retry').onclick = load;
  load();
})();
