/* GhaylStack browser demo. Synthetic data only; no API, credentials or backend. */
(() => {
  'use strict';
  const KEY = 'ghaylstack.browserDemo.v1';
  const THEME_KEY = 'theme';
  const app = document.querySelector('#app');
  const dialog = document.querySelector('#detail-dialog');
  const dialogContent = document.querySelector('#dialog-content');
  const toast = document.querySelector('#toast');
  const url = new URL(location.href);
  let lang = url.searchParams.get('lang') === 'en' ? 'en' : 'ar';
  let theme = matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark';
  let storageOK = true;
  let toastTimer;
  let dialogOpener;
  let ticketSearch = '';
  let ticketFilter = '';
  let catalogSearch = '';
  let catalogFilter = '';
  let selectedAccent;
  const statuses = ['Open', 'InProgress', 'Resolved', 'Closed'];
  const priorities = ['Low', 'Medium', 'High', 'Critical'];
  const accents = ['#087c76', '#176ba3', '#7054aa'];
  const sections = ['tickets', 'approvals', 'catalog', 'branding'];
  const icons = {
    tickets: '<path d="M4 4h16v5a3 3 0 0 0 0 6v5H4v-5a3 3 0 0 0 0-6V4Z"/><path d="M14 7v2m0 3v2m0 3v1"/>',
    approvals: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8 13l3 3 5-6"/>',
    catalog: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v9l9 5 9-5V8M12 13v9M7 6l9 5"/>',
    branding: '<path d="M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 0-4h-1a1 1 0 0 1 0-2h3a5 5 0 0 0 0-10L12 3Z"/><circle cx="7.5" cy="10" r=".8"/><circle cx="10" cy="6.5" r=".8"/><circle cx="15" cy="7" r=".8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    reset: '<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
    moon: '<path d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z"/>',
    building: '<path d="M5 21V4h14v17M2 21h20M9 8h1m4 0h1m-6 4h1m4 0h1M10 21v-5h4v5"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    support: '<path d="M4 14v-3a8 8 0 0 1 16 0v3M4 11H2v7h4v-7H4Zm16 0h2v7h-4v-7h2Zm0 7v2h-8"/>',
    shield: '<path d="M12 2 3 6v6c0 6 9 10 9 10s9-4 9-10V6l-9-4Z"/><path d="m8 12 3 3 5-6"/>',
    report: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 16v-3m4 3V8m4 8v-5"/>',
  };
  const t = (ar, en) => lang === 'ar' ? ar : en;
  const pick = value => typeof value === 'string' ? value : value?.[lang] || '';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.catalog}</svg>`;
  const labels = {
    tickets: () => t('تذاكر الخدمة', 'Service tickets'), approvals: () => t('الموافقات', 'Approvals'),
    catalog: () => t('كتالوج المنتجات', 'Product catalog'), branding: () => t('هوية المؤسسة', 'Tenant branding'),
    Open: () => t('مفتوحة', 'Open'), InProgress: () => t('قيد التنفيذ', 'In progress'),
    Resolved: () => t('تم الحل', 'Resolved'), Closed: () => t('مغلقة', 'Closed'),
    Low: () => t('منخفضة', 'Low'), Medium: () => t('متوسطة', 'Medium'), High: () => t('عالية', 'High'), Critical: () => t('حرجة', 'Critical'),
    Pending: () => t('بانتظار القرار', 'Awaiting decision'), Approved: () => t('معتمد', 'Approved'), Rejected: () => t('مرفوض', 'Rejected'),
    Services: () => t('خدمات', 'Services'), Software: () => t('برمجيات', 'Software'), Support: () => t('دعم', 'Support'),
  };
  const label = key => labels[key]?.() || key;
  const plain = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
  const textValue = (v, max) => typeof v === 'string' ? plain(v, max) : v && typeof v === 'object' ? { ar: plain(v.ar, max), en: plain(v.en, max) } : '';
  const stamp = () => new Date().toISOString();
  const date = value => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? '' : new Intl.DateTimeFormat(lang === 'ar' ? 'ar-OM' : 'en-GB', { day:'numeric', month:'short' }).format(parsed);
  };
  const seed = () => ({
    version: 1, nextTicket: 1007, tasks: { ticket:false, approval:false, branding:false },
    branding: { name: { ar:'مؤسسة الوادي', en:'Al Wadi Company' }, accent:accents[0] },
    tickets: [
      { id:'1006', title:{ ar:'إعداد حساب الفريق الجديد', en:'Set up the new team workspace' }, description:{ ar:'نحتاج إلى مساحة عمل لفريق خدمة العملاء مع الصلاحيات المناسبة.', en:'Create a workspace for the customer service team with suitable access.' }, status:'Open', priority:'High', created:'2026-12-05T07:30:00Z', history:[] },
      { id:'1005', title:{ ar:'مراجعة تقرير الطلبات الشهري', en:'Review the monthly requests report' }, description:{ ar:'مراجعة تصنيفات الطلبات والأرقام قبل مشاركة التقرير.', en:'Review request categories and totals before sharing the report.' }, status:'InProgress', priority:'Medium', created:'2026-12-04T10:00:00Z', history:[] },
      { id:'1004', title:{ ar:'تحديث هوية مساحة العمل', en:'Update workspace branding' }, description:{ ar:'تطبيق لون المؤسسة واسمها على واجهة مساحة العمل.', en:'Apply the company name and accent color to the workspace.' }, status:'Resolved', priority:'Low', created:'2026-12-03T08:30:00Z', history:[] },
      { id:'1003', title:{ ar:'إضافة خدمة إلى الكتالوج', en:'Add a service to the catalog' }, description:{ ar:'إضافة خدمة تدريب الفريق مع الوصف والسعر التوضيحي.', en:'Add a team training service with a description and sample price.' }, status:'Open', priority:'Medium', created:'2026-12-02T09:00:00Z', history:[] },
      { id:'1002', title:{ ar:'تنظيم فئات تذاكر الدعم', en:'Organize support ticket categories' }, description:{ ar:'اتفق الفريق على الفئات الجديدة وأُكملت المراجعة.', en:'The team agreed on the new categories and completed the review.' }, status:'Closed', priority:'Low', created:'2026-12-01T11:30:00Z', history:[] },
      { id:'1001', title:{ ar:'متابعة صلاحيات فريق العمليات', en:'Review the operations team access' }, description:{ ar:'مراجعة الأدوار المطلوبة لأعضاء فريق العمليات.', en:'Review the roles needed by operations team members.' }, status:'InProgress', priority:'High', created:'2026-12-01T07:00:00Z', history:[] },
    ],
    approvals: [
      { id:'REQ-204', title:{ ar:'طلب تدريب فريق خدمة العملاء', en:'Customer service training request' }, description:{ ar:'جلسة تدريب لفريق من ٨ أعضاء على إدارة التذاكر ومتابعة الطلبات.', en:'A training session for eight team members on tickets and request follow-up.' }, requester:{ ar:'سارة — خدمة العملاء', en:'Sara — Customer service' }, amount:240, status:'Pending', history:[] },
      { id:'REQ-203', title:{ ar:'طلب إعداد مساحة عمل جديدة', en:'New workspace setup request' }, description:{ ar:'تهيئة مساحة لفريق العمليات ومراجعة الهوية والأدوار الأولية.', en:'Set up a workspace for the operations team and review branding and initial roles.' }, requester:{ ar:'خالد — العمليات', en:'Khalid — Operations' }, amount:120, status:'Pending', history:[] },
    ],
  });
  const products = [
    { id:'training', title:{ ar:'تدريب الفريق', en:'Team training' }, category:'Services', price:240, icon:'support', description:{ ar:'جلسة تعريفية لإدارة التذاكر والموافقات داخل المؤسسة.', en:'An introduction to managing tickets and approvals across your team.' }, features:{ ar:['جلسة تدريب توضيحية','سيناريوهات يومية للفريق','مراجعة سير العمل'], en:['Sample training session','Everyday team scenarios','Workflow review'] } },
    { id:'workspace', title:{ ar:'تهيئة مساحة عمل', en:'Workspace setup' }, category:'Services', price:120, icon:'building', description:{ ar:'إعداد هوية المؤسسة وتنظيم الأدوار الأساسية لمساحة العمل.', en:'Configure tenant branding and organize initial workspace roles.' }, features:{ ar:['اسم المؤسسة وألوانها','تصور أولي للأدوار','تهيئة فريق العمل'], en:['Tenant name and colors','Initial role planning','Team onboarding'] } },
    { id:'reports', title:{ ar:'حزمة التقارير', en:'Reporting package' }, category:'Software', price:85, icon:'report', description:{ ar:'نماذج تقارير لمتابعة الطلبات وأداء الفرق ومؤشرات الخدمة.', en:'Sample reports for requests, team activity and service metrics.' }, features:{ ar:['مؤشرات الطلبات','ملخص نشاط الفريق','عرض بيانات توضيحية'], en:['Request metrics','Team activity summary','Illustrative data views'] } },
    { id:'support', title:{ ar:'دعم فرق العمل', en:'Team support' }, category:'Support', price:60, icon:'shield', description:{ ar:'مثال لخدمة دعم ومتابعة الاستفسارات عبر تذاكر منظمة.', en:'A sample support service for following up questions through organized tickets.' }, features:{ ar:['تصنيف الاستفسارات','متابعة حالة الطلب','ملاحظات الحل'], en:['Question categorization','Request status tracking','Resolution notes'] } },
  ];
  function readState() {
    const initial = seed();
    try {
      theme = localStorage.getItem(THEME_KEY) || localStorage.getItem('ghaylstack.browserDemo.theme') || theme;
      const raw = localStorage.getItem(KEY);
      if (!raw || raw.length > 180000) return initial;
      const stored = JSON.parse(raw);
      if (stored?.version !== 1 || !Array.isArray(stored.tickets)) return initial;
      initial.tickets = stored.tickets.slice(0,50).filter(row => row && typeof row.id === 'string' && /^\d{4,8}$/.test(row.id) && statuses.includes(row.status) && priorities.includes(row.priority)).map(row => ({
        id:row.id, title:textValue(row.title,100), description:textValue(row.description,1200), status:row.status, priority:row.priority,
        created:Number.isNaN(Date.parse(row.created)) ? stamp() : row.created,
        history:Array.isArray(row.history) ? row.history.slice(-12).map(event => ({ kind:plain(event?.kind,20), status:statuses.includes(event?.status) ? event.status : 'Open', time:plain(event?.time,40) })) : [],
      }));
      initial.nextTicket = Math.max(1007,...initial.tickets.map(item => Number(item.id)+1));
      if (stored.branding) {
        initial.branding.name = textValue(stored.branding.name,40) || initial.branding.name;
        initial.branding.accent = accents.includes(stored.branding.accent) ? stored.branding.accent : accents[0];
      }
      if (stored.tasks) for (const key of ['ticket','approval','branding']) initial.tasks[key] = stored.tasks[key] === true;
      if (Array.isArray(stored.approvals)) initial.approvals = initial.approvals.map(request => {
        const saved = stored.approvals.find(item => item?.id === request.id);
        if (!saved || !['Pending','Approved','Rejected'].includes(saved.status)) return request;
        return { ...request, status:saved.status, history:Array.isArray(saved.history) ? saved.history.slice(-4).map(event => ({ status:['Approved','Rejected'].includes(event?.status) ? event.status : 'Approved', note:plain(event?.note,300), time:plain(event?.time,40) })) : [] };
      });
      return initial;
    } catch { storageOK = false; return initial; }
  }
  let state = readState();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); storageOK = true; }
    catch { storageOK = false; }
  }
  function notify(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('visible');
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 5000);
  }
  const savedMessage = () => storageOK ? t('حُفظت التغييرات في هذا المتصفح فقط.', 'Changes saved in this browser only.') : t('التغيير متاح لهذه الجلسة؛ التخزين في المتصفح غير متاح.', 'Changed for this session; browser storage is unavailable.');
  const section = () => sections.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'tickets';
  const doc = topic => `/docs/${lang}/${topic}/`;
  const tag = status => `<span class="tag tag-${status.toLowerCase()}">${esc(label(status))}</span>`;
  const money = amount => new Intl.NumberFormat(lang === 'ar' ? 'ar-OM' : 'en-GB', { maximumFractionDigits:0 }).format(amount);
  const ticketNumber = id => `TKT-${id}`;
  function shell() {
    document.querySelector('.skip').textContent = t('انتقل إلى مساحة العمل', 'Skip to workspace');
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = theme;
    document.title = `${t('تجربة غيل', 'GhaylStack demo')} · ${label(section())}`;
    const pending = state.approvals.filter(item => item.status === 'Pending').length;
    app.innerHTML = `
      <header class="topbar"><a class="logo" href="/?lang=${lang}"><img src="/a/mark.svg" alt=""><bdi>GhaylStack</bdi></a>
        <span class="demo-pill"><span class="dot"></span>${t('تجربة تفاعلية ببيانات توضيحية','Interactive demo · sample data')}</span>
        <div class="top-actions"><a class="home-link" href="/?lang=${lang}">${t('الموقع','Website')}</a><a class="start-link" href="/start/?lang=${lang}">${t('شاهد التشغيل','Setup video')}</a>
          <button type="button" data-action="language" lang="${lang === 'ar' ? 'en' : 'ar'}">${t('English','العربية')}</button>
          <button type="button" data-action="theme" aria-label="${t(theme === 'dark' ? 'تفعيل الوضع الفاتح':'تفعيل الوضع الداكن',theme === 'dark' ? 'Switch to light theme':'Switch to dark theme')}">${icon(theme === 'dark' ? 'sun':'moon')}</button>
        </div></header>
      <div class="layout"><aside class="sidebar"><span class="workspace-label">${t('مساحة العمل التوضيحية','Sample workspace')}</span><div class="tenant"><span class="tenant-icon">${icon('building')}</span><div><strong>${esc(pick(state.branding.name))}</strong><small>${t('عضو فريق تجريبي','Demo team member')}</small></div></div>
        <nav class="menu" aria-label="${t('أقسام التجربة','Demo sections')}">${sections.map(name => `<a href="#${name}" ${section() === name ? 'aria-current="page"' : ''}>${icon(name)}${label(name)}${name === 'approvals' && pending ? `<span class="count">${pending}</span>`:''}</a>`).join('')}</nav>
        <div class="side-bottom"><a class="text-link" href="${doc('quickstart')}">${t('شغّل غيل على جهازك','Run GhaylStack locally')} ↗</a><p>${t('جرّب الخطوات بحرية. تستطيع استعادة البيانات التوضيحية في أي وقت.','Explore freely. You can restore the sample data at any time.')}</p><button class="reset" data-action="reset">${icon('reset')}${t('إعادة ضبط التجربة','Reset demo')}</button></div></aside>
        <main class="main" id="workspace" tabindex="-1"><div class="notice">${icon('info')}<p><strong>${t('تجربة تفاعلية ببيانات توضيحية.','Interactive demo with sample data.')}</strong> ${t('تحاكي هذه المساحة بعض سيناريوهات غيل. التغييرات محلية في هذا المتصفح، دون اتصال بخادم .NET أو قاعدة بيانات مشتركة.','This space simulates selected GhaylStack scenarios. Changes stay in this browser, with no .NET server or shared database connection.')}</p></div>
          ${guide()}<div id="section-content">${content()}</div>
          <div class="bottom-cta"><p>${t('جاهز لاستكشاف المشروع الكامل؟','Ready to explore the full project?')}</p><div><a href="/start/?lang=${lang}">${t('شاهد شرح التشغيل','Watch the setup guide')}</a><a href="${doc(section() === 'approvals' ? 'workflows' : section() === 'branding' ? 'branding' : section())}">${t('اقرأ توثيق هذا القسم','Read this section’s documentation')}</a><button class="reset mobile-reset" data-action="reset">${icon('reset')}${t('إعادة الضبط','Reset demo')}</button></div></div>
        </main></div>`;
    selectedAccent = state.branding.accent;
    if (section() === 'branding') updateBrandPreview();
  }
  function guide() {
    const done = Object.values(state.tasks).filter(Boolean).length;
    const steps = [['ticket','tickets',t('أنشئ تذكرة','Create a ticket')],['approval','approvals',t('اتخذ قرار موافقة','Decide a request')],['branding','branding',t('خصّص هوية المؤسسة','Customize branding')]];
    return `<section class="tour-guide" aria-label="${t('جولة مقترحة','Suggested walkthrough')}"><div><h2>${done === 3 ? t('أكملت الجولة','Walkthrough complete') : t('ابدأ بثلاث خطوات','Start with three steps')}</h2><small>${t(`${done} من ٣ خطوات مكتملة`,`${done} of 3 steps complete`)}</small></div><ol>${steps.map(([key,route,text],i) => `<li><a href="#${route}" ${key === 'ticket' && !state.tasks.ticket ? 'data-action="guide-ticket"' : ''} class="${state.tasks[key] ? 'complete':''}"><span class="step-number" aria-hidden="true">${state.tasks[key] ? '✓':i+1}</span><span>${text}${state.tasks[key] ? `<span class="sr-only"> ${t('مكتملة','complete')}</span>`:''}</span></a></li>`).join('')}</ol></section>`;
  }
  function titleRow(name, description, action = '') {
    return `<div class="title-row"><div><span class="eyebrow">${t('مساحة العمل / تجربة غيل','WORKSPACE / GHAYLSTACK DEMO')}</span><h1>${label(name)}</h1><p>${description}</p></div>${action}</div>`;
  }
  function content() {
    if (section() === 'approvals') return approvalPage();
    if (section() === 'catalog') return catalogPage();
    if (section() === 'branding') return brandingPage();
    return ticketsPage();
  }
  function ticketsPage() {
    const counts = [state.tickets.length,state.tickets.filter(i=>i.status==='Open').length,state.tickets.filter(i=>i.status==='InProgress').length,state.tickets.filter(i=>i.status==='Resolved'||i.status==='Closed').length];
    return titleRow('tickets',t('أنشئ طلبًا وتابع حالته ضمن بيانات التجربة.','Create a request and follow its status in the sample workspace.'),`<button class="primary" data-action="new-ticket">${icon('plus')}${t('تذكرة جديدة','New ticket')}</button>`) +
      `<div class="stats">${[t('إجمالي التذاكر','Total tickets'),label('Open'),label('InProgress'),t('محلولة أو مغلقة','Resolved or closed')].map((text,i)=>`<div class="stat"><span>${text}</span><strong>${counts[i]}</strong>${icon(['tickets','clock','approvals','check'][i])}</div>`).join('')}</div>
      <section class="panel" aria-label="${t('قائمة التذاكر','Ticket list')}"><div class="toolbar"><div class="field search-field"><label for="ticket-search">${t('ابحث عن تذكرة','Search tickets')}</label><input id="ticket-search" type="search" maxlength="100" value="${esc(ticketSearch)}" placeholder="${t('العنوان أو رقم التذكرة…','Title or ticket number…')}" autocomplete="off"></div><div class="field"><label for="ticket-filter">${t('الحالة','Status')}</label><select id="ticket-filter"><option value="">${t('جميع الحالات','All statuses')}</option>${statuses.map(value=>`<option value="${value}" ${value===ticketFilter?'selected':''}>${label(value)}</option>`).join('')}</select></div></div><div id="ticket-results">${ticketResults()}</div></section>`;
  }
  function normal(value) { return String(value).toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي'); }
  function ticketResults() {
    const query = normal(ticketSearch.trim());
    const rows = state.tickets.filter(row=>(!ticketFilter||row.status===ticketFilter)&&(!query||normal(`${pick(row.title)} ${ticketNumber(row.id)}`).includes(query)));
    return rows.length ? `<div class="table-wrap"><table><thead><tr><th scope="col">${t('التذكرة','Ticket')}</th><th scope="col">${t('الحالة','Status')}</th><th scope="col">${t('الأولوية','Priority')}</th><th scope="col">${t('تاريخ الإنشاء','Created')}</th><th scope="col"><span class="sr-only">${t('إجراءات','Actions')}</span></th></tr></thead><tbody>${rows.map(row=>`<tr><td class="ticket-cell"><button class="ticket-title" data-action="edit-ticket" data-id="${row.id}">${esc(pick(row.title))}</button><bdi class="ticket-number">${ticketNumber(row.id)}</bdi></td><td>${tag(row.status)}</td><td><span class="priority priority-${row.priority.toLowerCase()}">${label(row.priority)}</span></td><td class="date-cell">${date(row.created)}</td><td><button class="mini-action" data-action="edit-ticket" data-id="${row.id}" aria-label="${esc(t('فتح التذكرة','Open ticket')+' '+ticketNumber(row.id))}">${t('فتح','Open')}</button></td></tr>`).join('')}</tbody></table></div><div class="table-foot"><span role="status">${t(`عرض ${rows.length} من ${state.tickets.length} تذاكر`,`Showing ${rows.length} of ${state.tickets.length} tickets`)}</span><span>${t('بيانات توضيحية','Sample data')}</span></div>` : `<div class="empty" role="status"><strong>${t('لا توجد تذاكر مطابقة','No matching tickets')}</strong>${t('جرّب كلمة أخرى أو اختر جميع الحالات.','Try another search or choose all statuses.')}</div>`;
  }
  function approvalPage() {
    return titleRow('approvals',t('راجع الطلب ثم اعتمده أو ارفضه، وتابع سجل القرار.','Review a request, approve or reject it, then inspect the decision history.')) + `<div class="grid-2">${state.approvals.map(item=>`<article class="panel approval-card"><div class="approval-top"><bdi class="approval-id">${item.id}</bdi>${tag(item.status)}</div><h2>${esc(pick(item.title))}</h2><p>${esc(pick(item.description))}</p><dl class="metadata"><div><dt>${t('مقدّم الطلب','Requested by')}</dt><dd>${esc(pick(item.requester))}</dd></div><div><dt>${t('القيمة التوضيحية','Sample amount')}</dt><dd>${money(item.amount)} ${t('ر.ع.','OMR')}</dd></div></dl><ol class="stages"><li>✓ ${t('تقديم الطلب','Request submitted')}</li><li class="${item.status==='Pending'?'current':''}">${item.status==='Pending'?'2':item.status==='Approved'?'✓':'×'} ${t('قرار المسؤول','Manager decision')}</li></ol><div class="card-actions"><button class="${item.status==='Pending'?'primary':'secondary'}" data-action="review-approval" data-id="${item.id}">${item.status==='Pending'?t('مراجعة واتخاذ قرار','Review and decide'):t('عرض القرار والسجل','View decision history')}</button></div></article>`).join('')}</div><p class="inline-note">${t('مسار توضيحي من مرحلتين. لا تُرسل إشعارات أو تُنفذ طلبات شراء من هذه التجربة.','This is a sample two-stage flow. The demo sends no notifications and places no orders.')}</p>`;
  }
  function catalogPage() {
    return titleRow('catalog',t('استكشف منتجات وخدمات توضيحية، ثم أنشئ تذكرة مرتبطة بأحدها.','Explore sample products and services, then create a related ticket.')) + `<section class="panel"><div class="toolbar"><div class="field search-field"><label for="catalog-search">${t('ابحث في الكتالوج','Search the catalog')}</label><input id="catalog-search" type="search" maxlength="100" value="${esc(catalogSearch)}" placeholder="${t('اسم المنتج أو الخدمة…','Product or service name…')}" autocomplete="off"></div><div class="field"><label for="catalog-filter">${t('التصنيف','Category')}</label><select id="catalog-filter"><option value="">${t('جميع التصنيفات','All categories')}</option>${['Services','Software','Support'].map(value=>`<option value="${value}" ${value===catalogFilter?'selected':''}>${label(value)}</option>`).join('')}</select></div></div><div id="catalog-results">${catalogResults()}</div></section><p class="inline-note">${t('الأسماء والأسعار أمثلة توضيحية، وليست عروضًا تجارية. لا توجد عمليات دفع في التجربة.','Names and prices are illustrative, not commercial offers. This demo has no payment flow.')}</p>`;
  }
  function catalogResults() {
    const query = normal(catalogSearch.trim());
    const rows = products.filter(item=>(!catalogFilter||item.category===catalogFilter)&&(!query||normal(pick(item.title)+' '+pick(item.description)).includes(query)));
    if (!rows.length) return `<div class="empty" role="status"><strong>${t('لا توجد نتائج مطابقة','No matching results')}</strong>${t('جرّب كلمة أو تصنيفًا آخر.','Try another search or category.')}</div>`;
    return `<div class="catalog-grid">${rows.map(item=>`<article class="product"><div class="product-symbol">${icon(item.icon)}</div><h3>${esc(pick(item.title))}</h3><p>${esc(pick(item.description))}</p><div class="product-meta"><span class="tag">${label(item.category)}</span><span class="product-price">${money(item.price)} <small>${t('ر.ع.','OMR')}</small></span></div><button data-action="product-detail" data-id="${item.id}">${t('عرض التفاصيل','View details')}</button></article>`).join('')}</div><div class="table-foot"><span role="status">${t(`${rows.length} عناصر توضيحية`,`${rows.length} sample items`)}</span></div>`;
  }
  function brandingPage() {
    return titleRow('branding',t('غيّر اسم المؤسسة ولونها، وشاهد المعاينة فورًا.','Change the tenant name and accent color, and preview the result instantly.')) + `<div class="branding-grid"><section class="panel branding-editor"><h2>${t('إعدادات الهوية','Brand settings')}</h2><p>${t('هذه الإعدادات تخص مساحة التجربة في متصفحك.','These settings affect your browser demo workspace.')}</p><form id="branding-form"><div class="field"><label for="tenant-name">${t('اسم المؤسسة','Tenant name')}</label><input id="tenant-name" name="tenantName" required maxlength="40" value="${esc(pick(state.branding.name))}" autocomplete="off"></div><label id="palette-label" class="field-hint">${t('اللون الأساسي','Accent color')}</label><div class="palette" role="group" aria-labelledby="palette-label">${accents.map((color,i)=>`<button type="button" style="--swatch:${color}" data-action="accent" data-color="${color}" aria-label="${[t('فيروزي','Teal'),t('أزرق','Blue'),t('بنفسجي','Purple')][i]}" aria-pressed="${color===state.branding.accent}">${color===state.branding.accent?'✓':''}</button>`).join('')}</div><div class="field"><label for="brand-theme">${t('مظهر التجربة','Demo appearance')}</label><select id="brand-theme"><option value="dark" ${theme==='dark'?'selected':''}>${t('داكن','Dark')}</option><option value="light" ${theme==='light'?'selected':''}>${t('فاتح','Light')}</option></select></div><button class="primary" type="submit">${icon('check')}${t('حفظ الهوية','Save branding')}</button><p class="inline-note">${t('لن تتغيّر إعدادات المشروع الأصلي أو مساحات المستخدمين الآخرين.','This does not change the source project or other visitors’ workspaces.')}</p></form></section><section class="panel preview-card" aria-labelledby="preview-label" style="--preview-accent:${state.branding.accent}"><div class="preview-head"><span class="tenant-icon">${icon('building')}</span><strong id="preview-name">${esc(pick(state.branding.name))}</strong></div><div class="preview-body"><small id="preview-label">${t('معاينة مباشرة','Live preview')}</small><h3 id="preview-welcome">${t('مرحبًا بفريق العمل','Welcome, team')}</h3><p>${t('كل الطلبات والموافقات في مساحة واحدة.','Requests and approvals, in one workspace.')}</p><div class="preview-metrics"><div><strong>${state.tickets.length}</strong><span>${t('تذاكر','Tickets')}</span></div><div><strong>${state.approvals.filter(i=>i.status==='Pending').length}</strong><span>${t('بانتظار القرار','Pending')}</span></div><div><strong>4</strong><span>${t('عناصر الكتالوج','Catalog items')}</span></div></div><span class="preview-cta">${t('لون أزرار المؤسسة','Tenant button color')}</span></div><p class="preview-caption">${t('مثال مبسط لتطبيق الهوية على واجهة مساحة العمل.','A simplified preview of branding applied to a workspace.')}</p></section></div>`;
  }
  function updateBrandPreview() {
    const input = document.querySelector('#tenant-name');
    const preview = document.querySelector('.preview-card');
    if (!input || !preview) return;
    document.querySelector('#preview-name').textContent = input.value.trim() || t('اسم المؤسسة','Tenant name');
    preview.style.setProperty('--preview-accent', accents.includes(selectedAccent) ? selectedAccent : accents[0]);
  }
  function showDialog(title, body) {
    dialogOpener = document.activeElement;
    dialogContent.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2><button class="dialog-close" type="button" data-action="close-dialog" aria-label="${t('إغلاق النافذة','Close dialog')}">×</button></div><div class="dialog-body">${body}</div>`;
    dialog.showModal();
    const first = dialog.querySelector('input,textarea,select');
    if (first) first.focus();
  }
  function closeDialog() {
    dialog.close();
    if (dialogOpener?.isConnected) dialogOpener.focus();
    else document.querySelector('#workspace')?.focus({preventScroll:true});
  }
  dialog.addEventListener('close', () => {
    if (!dialog.open && dialogOpener?.isConnected) dialogOpener.focus();
  });
  function openTicket(id, prefill = '') {
    const item = id ? state.tickets.find(row=>row.id===id) : null;
    if (id && !item) return;
    if (!item && state.tickets.length >= 50) { notify(t('وصلت إلى حد التجربة: ٥٠ تذكرة. أعد ضبط البيانات للبدء من جديد.','Demo limit reached: 50 tickets. Reset the sample data to start again.')); return; }
    const history = item?.history || [];
    showDialog(item ? ticketNumber(item.id) : t('إنشاء تذكرة جديدة','Create a new ticket'), `<form id="ticket-form" data-id="${item?.id||''}"><div class="field"><label for="ticket-title">${t('عنوان التذكرة','Ticket title')}</label><input id="ticket-title" name="title" maxlength="100" required value="${esc(item?pick(item.title):prefill)}" placeholder="${t('مثال: إعداد مساحة عمل للفريق','Example: Set up a team workspace')}" autocomplete="off"></div><div class="field"><label for="ticket-description">${t('التفاصيل','Description')}</label><textarea id="ticket-description" name="description" maxlength="1200" rows="3" placeholder="${t('اشرح الطلب بإيجاز، واستخدم بيانات توضيحية فقط.','Briefly describe the request. Use sample data only.')}">${esc(item?pick(item.description):'')}</textarea></div><div class="form-row"><div class="field"><label for="ticket-priority">${t('الأولوية','Priority')}</label><select id="ticket-priority" name="priority">${priorities.map(value=>`<option value="${value}" ${value===(item?.priority||'Medium')?'selected':''}>${label(value)}</option>`).join('')}</select></div>${item?`<div class="field"><label for="ticket-status">${t('الحالة','Status')}</label><select id="ticket-status" name="status">${statuses.map(value=>`<option value="${value}" ${value===item.status?'selected':''}>${label(value)}</option>`).join('')}</select></div>`:''}</div><p class="field-hint">${t('سيُحفظ هذا الطلب محليًا ضمن التجربة فقط.','This request is saved locally in the demo only.')}</p>${history.length?`<details><summary>${t('سجل التغييرات','Change history')} (${history.length})</summary><ol class="history">${history.map(event=>`<li><strong>${event.kind==='created'?t('أُنشئت التذكرة','Ticket created'):t('حُدثت التذكرة','Ticket updated')}</strong> · ${label(event.status)}<time>${date(event.time)}</time></li>`).join('')}</ol></details>`:''}<div class="dialog-actions"><button type="button" data-action="close-dialog">${t('إلغاء','Cancel')}</button><button class="primary" type="submit">${item?t('حفظ التغييرات','Save changes'):t('إنشاء التذكرة','Create ticket')}</button></div></form>`);
  }
  function openApproval(id) {
    const item = state.approvals.find(row=>row.id===id);
    if (!item) return;
    showDialog(t('مراجعة الطلب','Review request')+' · '+item.id, `<h3>${esc(pick(item.title))}</h3><p>${esc(pick(item.description))}</p><dl class="metadata"><div><dt>${t('مقدّم الطلب','Requested by')}</dt><dd>${esc(pick(item.requester))}</dd></div><div><dt>${t('القيمة التوضيحية','Sample amount')}</dt><dd>${money(item.amount)} ${t('ر.ع.','OMR')}</dd></div></dl>${tag(item.status)}${item.status==='Pending'?`<form id="approval-form" data-id="${item.id}"><div class="field" style="margin-top:20px"><label for="approval-note">${t('ملاحظة على القرار (اختياري)','Decision note (optional)')}</label><textarea id="approval-note" name="note" maxlength="300" rows="2"></textarea></div><p class="field-hint">${t('ستتغير حالة هذا الطلب في التجربة فقط.','This only changes the sample request in your browser.')}</p><div class="dialog-actions"><button class="danger" type="submit" name="decision" value="Rejected">${t('رفض الطلب','Reject request')}</button><button class="primary" type="submit" name="decision" value="Approved">${icon('check')}${t('اعتماد الطلب','Approve request')}</button></div></form>`:`<h3 style="margin-top:23px">${t('سجل القرار','Decision history')}</h3><ol class="history">${item.history.map(event=>`<li><strong>${label(event.status)}</strong> · ${t('عضو فريق تجريبي','Demo team member')}<time>${date(event.time)}</time>${event.note?`<p>${esc(event.note)}</p>`:''}</li>`).join('')}</ol><p class="status-notice">${t('لاستكشاف قرار مختلف، استخدم «إعادة ضبط التجربة».','To explore a different decision, use “Reset demo”.')}</p>`}`);
  }
  function openProduct(id) {
    const item = products.find(row=>row.id===id);
    if (!item) return;
    showDialog(pick(item.title), `<div class="product-symbol">${icon(item.icon)}</div><p>${esc(pick(item.description))}</p><dl class="metadata"><div><dt>${t('التصنيف','Category')}</dt><dd>${label(item.category)}</dd></div><div><dt>${t('السعر التوضيحي','Sample price')}</dt><dd>${money(item.price)} ${t('ر.ع.','OMR')}</dd></div></dl><ul class="feature-list">${item.features[lang].map(value=>`<li>${esc(value)}</li>`).join('')}</ul><p class="status-notice">${t('منتج توضيحي داخل التجربة. إنشاء التذكرة لا يُجري شراءً أو دفعًا.','A sample catalog item. Creating a ticket does not make a purchase or payment.')}</p><div class="dialog-actions"><button data-action="close-dialog">${t('إغلاق','Close')}</button><button class="primary" data-action="product-ticket" data-id="${item.id}">${t('إنشاء تذكرة مرتبطة','Create a related ticket')}</button></div>`);
  }
  function resetDialog() {
    showDialog(t('إعادة ضبط التجربة','Reset the demo'), `<p>${t('ستُحذف التذاكر والقرارات وتخصيص الهوية التي أضفتها في هذه التجربة، وتعود البيانات التوضيحية الأصلية.','This removes the tickets, decisions and branding changes you made in this demo and restores the original sample data.')}</p><div class="dialog-actions"><button data-action="close-dialog">${t('إلغاء','Cancel')}</button><button class="primary" data-action="confirm-reset">${t('إعادة ضبط البيانات','Restore sample data')}</button></div>`);
  }
  window.addEventListener('storage', event => {
    if (event.key !== 'theme' && event.key !== null) return;
    const mode = event.newValue || (matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark');
    setTheme(mode, false);
  });
  function setTheme(value, persist = true) {
    theme = value === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    const toggle = document.querySelector('[data-action="theme"]');
    if (toggle) { toggle.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon'); toggle.setAttribute('aria-label', t(theme === 'dark' ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme')); }
    const selector = document.querySelector('#brand-theme');
    if (selector) selector.value = theme;
    if (!persist) return;
    try { localStorage.setItem(THEME_KEY,theme); } catch { /* Theme still works for this page. */ }
  }
  function handleClick(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    if (action==='new-ticket') openTicket();
    else if (action==='edit-ticket') openTicket(button.dataset.id);
    else if (action==='review-approval') openApproval(button.dataset.id);
    else if (action==='product-detail') openProduct(button.dataset.id);
    else if (action==='product-ticket') {
      const item = products.find(row=>row.id===button.dataset.id);
      if (item) { closeDialog(); openTicket(null,t('استفسار عن: ','Question about: ')+pick(item.title)); }
    }
    else if (action==='close-dialog') closeDialog();
    else if (action==='reset') resetDialog();
    else if (action==='confirm-reset') {
      state = seed(); ticketSearch='';ticketFilter='';catalogSearch='';catalogFilter=''; save(); closeDialog(); shell();
      document.querySelector('#workspace')?.focus({preventScroll:true}); notify(t('أُعيدت البيانات التوضيحية الأصلية.','Original sample data restored.'));
    }
    else if (action==='language') {
      lang = lang==='ar'?'en':'ar'; const nextURL=new URL(location.href); nextURL.searchParams.set('lang',lang); history.replaceState(null,'',nextURL); shell(); document.querySelector('[data-action="language"]')?.focus();
    }
    else if (action==='theme') { setTheme(theme==='dark'?'light':'dark'); shell(); document.querySelector('[data-action="theme"]')?.focus(); }
    else if (action==='accent') {
      if (!accents.includes(button.dataset.color)) return;
      selectedAccent=button.dataset.color;
      document.querySelectorAll('[data-action="accent"]').forEach(item=>{ const selected=item.dataset.color===selectedAccent;item.setAttribute('aria-pressed',String(selected));item.textContent=selected?'✓':''; }); updateBrandPreview();
    }
    else if (action==='guide-ticket') { event.preventDefault(); if(section()!=='tickets'){history.replaceState(null,'','#tickets');shell();} openTicket(); }
  }
  app.addEventListener('click',handleClick);
  dialog.addEventListener('click',handleClick);
  app.addEventListener('input',event=>{
    if(event.target.id==='ticket-search'){ticketSearch=event.target.value;document.querySelector('#ticket-results').innerHTML=ticketResults();}
    else if(event.target.id==='catalog-search'){catalogSearch=event.target.value;document.querySelector('#catalog-results').innerHTML=catalogResults();}
    else if(event.target.id==='tenant-name')updateBrandPreview();
  });
  app.addEventListener('change',event=>{
    if(event.target.id==='ticket-filter'){ticketFilter=event.target.value;document.querySelector('#ticket-results').innerHTML=ticketResults();}
    else if(event.target.id==='catalog-filter'){catalogFilter=event.target.value;document.querySelector('#catalog-results').innerHTML=catalogResults();}
    else if(event.target.id==='brand-theme')setTheme(event.target.value);
  });
  app.addEventListener('submit',event=>{
    if(event.target.id!=='branding-form')return;
    event.preventDefault(); const input=document.querySelector('#tenant-name'); const name=input.value.trim();
    if(!name){input.setCustomValidity(t('أدخل اسمًا للمؤسسة.','Enter a tenant name.'));input.reportValidity();input.addEventListener('input',()=>input.setCustomValidity(''),{once:true});return;}
    state.branding={name:name===pick(state.branding.name)?state.branding.name:name.slice(0,40),accent:accents.includes(selectedAccent)?selectedAccent:accents[0]};state.tasks.branding=true;save();shell();document.querySelector('#tenant-name')?.focus();notify(savedMessage());
  });
  dialog.addEventListener('submit',event=>{
    event.preventDefault();const form=event.target;
    if(form.id==='ticket-form'){
      const data=new FormData(form), title=String(data.get('title')||'').trim().slice(0,100);
      if(!title){const input=form.querySelector('[name="title"]');input.setCustomValidity(t('أدخل عنوانًا للتذكرة.','Enter a ticket title.'));input.reportValidity();input.addEventListener('input',()=>input.setCustomValidity(''),{once:true});return;}
      const priority=String(data.get('priority'));if(!priorities.includes(priority))return;
      let item=state.tickets.find(row=>row.id===form.dataset.id);const now=stamp();
      if(item){const status=String(data.get('status'));if(!statuses.includes(status))return;if(title!==pick(item.title))item.title=title;const description=String(data.get('description')||'').trim().slice(0,1200);if(description!==pick(item.description))item.description=description;item.priority=priority;item.status=status;item.history.push({kind:'updated',status,time:now});item.history=item.history.slice(-12);}
      else{if(state.tickets.length>=50)return;item={id:String(state.nextTicket++),title,description:String(data.get('description')||'').trim().slice(0,1200),priority,status:'Open',created:now,history:[{kind:'created',status:'Open',time:now}]};state.tickets.unshift(item);state.tasks.ticket=true;}
      save();closeDialog();ticketSearch='';ticketFilter='';history.replaceState(null,'','#tickets');shell();document.querySelector(`[data-action="edit-ticket"][data-id="${item.id}"]`)?.focus({preventScroll:true});notify(savedMessage());
    }else if(form.id==='approval-form'){
      const item=state.approvals.find(row=>row.id===form.dataset.id),decision=event.submitter?.value;
      if(!item||item.status!=='Pending'||!['Approved','Rejected'].includes(decision))return;
      const data=new FormData(form);item.status=decision;item.history.push({status:decision,note:String(data.get('note')||'').trim().slice(0,300),time:stamp()});state.tasks.approval=true;save();closeDialog();shell();document.querySelector(`[data-action="review-approval"][data-id="${item.id}"]`)?.focus({preventScroll:true});notify(savedMessage());
    }
  });
  window.addEventListener('hashchange',()=>{if(dialog.open)closeDialog();shell();document.querySelector('#workspace')?.focus({preventScroll:true});});
  shell();
  if(!storageOK)notify(t('التخزين غير متاح. يمكنك التجربة، لكن تغييراتك قد لا تبقى بعد إغلاق الصفحة.','Storage is unavailable. You can explore, but changes may not survive closing the page.'));
})();
