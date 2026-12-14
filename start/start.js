(() => {
  'use strict';
  const lang = new URLSearchParams(location.search).get('lang') === 'ar' ? 'ar' : 'en';
  const ar = lang === 'ar', L = (en, arabic) => ar ? arabic : en;
  const docs = `/docs/${lang}/`;
  const commandGroups = [
    ['g --version', 'dotnet new uninstall'],
    ['g new MyCompany', 'cd MyCompany'],
    ['dotnet build src/MyCompany.slnx -c Release', 'pwsh src/Host/MyCompany.Api/bin/Release/net11.0/playwright.ps1 install chromium'],
    ['g run --dry-run', 'g run']
  ];
  const allCommands = commandGroups.flat().join('\n');
  document.documentElement.lang = lang;
  document.documentElement.dir = ar ? 'rtl' : 'ltr';
  document.title = L('GhaylStack — Setup explained in one minute', 'غيل — شرح خطوات التشغيل في دقيقة');
  document.querySelector('.skip').textContent = L('Skip to content', 'انتقل إلى المحتوى');
  document.querySelector('nav').setAttribute('aria-label', L('Page navigation', 'روابط الصفحة'));
  document.querySelector('#home').href = `/?lang=${lang}`;
  document.querySelector('#docs').href = docs;
  document.querySelector('#docs').textContent = L('Documentation', 'التوثيق');
  const languageLink = document.querySelector('#language');
  languageLink.href = `?lang=${ar ? 'en' : 'ar'}${location.hash}`;
  languageLink.lang = ar ? 'en' : 'ar';
  languageLink.textContent = L('العربية', 'English');
  document.querySelector('#footer-text').textContent = L('GhaylStack · Free and open source', 'غيل · مجاني ومفتوح المصدر');
function drawTheme(button, light) {
  const ar = document.documentElement.lang === 'ar';
  const label = light ? (ar ? 'استخدم المظهر الداكن' : 'Use dark theme') : (ar ? 'استخدم المظهر الفاتح' : 'Use light theme');
  button.innerHTML = light ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 13a9 9 0 0 1-9.8-9.8A9 9 0 1 0 20.8 13Z"/></svg>' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  button.title = label;
  button.setAttribute('aria-label', label);
  button.removeAttribute('aria-pressed');
}
  let theme = matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark';
  try { theme = localStorage.getItem('theme') || localStorage.getItem('ghayl-setup-theme') || theme; } catch {}
  const themeButton = document.querySelector('#theme');
  function paintTheme() {
    document.documentElement.dataset.theme = theme;
    drawTheme(themeButton, theme === 'light');
    const video = document.querySelector('video');
    if (video) video.poster = theme === 'light' ? `/a/ui/${lang}/setup-light.svg` : `/a/quickstart/poster-${lang}.webp`;
  }
  window.addEventListener('storage', event => {
    if (event.key !== 'theme' && event.key !== null) return;
    const mode = event.newValue || (matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark');
    theme = mode;
    paintTheme();
  });
  themeButton.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark'; paintTheme();
    try { localStorage.setItem('theme', theme); } catch {}
  });
  const titles = [L('Check the CLI and template', 'تحقّق من الأداة والقالب'), L('Create your project', 'أنشئ مشروعك'), L('Build and prepare PDF printing', 'ابنِ المشروع وجهّز طباعة PDF'), L('Start the local environment', 'شغّل البيئة المحلية')];
  const notes = [
    L('Verify that the CLI and the only GhaylStack template are both 1.1.0. The illustrated video shows an earlier CLI, version 1.0.0.', 'تأكد من أن إصدار الأداة والقالب الوحيد لغيل هو 1.1.0. يعرض الفيديو التوضيحي نسخة سابقة من الأداة برقم 1.0.0.'),
    L('Use a new project directory. Default options include Admin, Dashboard and Aspire.', 'اختر مجلدًا جديدًا. تشمل الخيارات الافتراضية واجهتي Admin وDashboard ومضيف Aspire.'),
    L('Chromium is used for PDF printing. Linux may require additional system libraries; see the PDF guide.', 'يُستخدم Chromium لطباعة PDF. قد يحتاج Linux مكتبات نظام إضافية؛ راجع دليل الطباعة.'),
    L('Open the Aspire link printed in the terminal. Wait for initialization, then open Admin or Dashboard from its endpoints. Root accounts use Admin; Acme and Globex accounts use Dashboard. The development account list is linked below.', 'افتح رابط Aspire الظاهر في الطرفية. انتظر اكتمال التهيئة، ثم افتح Admin أو Dashboard من الروابط المعروضة. تستخدم حسابات root واجهة Admin، وتستخدم حسابات Acme وGlobex واجهة Dashboard. قائمة حسابات التطوير مرتبطة أدناه.')
  ];
  const transcripts = [
    ['00:00', L('GhaylStack on your computer: the setup steps in one minute.', 'غيل على جهازك: شرح خطوات التشغيل في دقيقة.')],
    ['00:05', L('Prepare .NET 11, Node.js and Git. Start Docker. The PDF browser installer uses PowerShell 7.', 'جهّز .NET 11 وNode.js وGit، وشغّل Docker. يحتاج مثبت متصفح PDF إلى PowerShell 7.')],
    ['00:12', L('Install the GhaylStack CLI, version 1.0.0.', 'ثبّت أداة GhaylStack.CLI بالإصدار 1.0.0.')],
    ['00:19', L('Create MyCompany and open its folder.', 'أنشئ مشروع MyCompany وادخل مجلده.')],
    ['00:26', L('Build the project, then install the PDF browser.', 'ابنِ المشروع وثبّت متصفح طباعة PDF.')],
    ['00:38', L('Start AppHost to launch the local environment.', 'شغّل AppHost لبدء البيئة المحلية.')],
    ['00:47', L('Open the Aspire URL shown in the terminal. Wait for initialization, then open Admin or Dashboard.', 'افتح رابط Aspire الظاهر في الطرفية. انتظر التهيئة، ثم افتح Admin أو Dashboard.')],
    ['00:54', L('Use a development account to explore tickets and the catalog. Follow the complete quickstart for details.', 'استخدم حساب تطوير لاستكشاف التذاكر والكتالوج. تابع التفاصيل في دليل التشغيل الكامل.')]
  ];
  // Only trusted, fixed bilingual copy is interpolated into this page.
  document.querySelector('#content').innerHTML = `
    <div class="eyebrow">GHAYLSTACK / ${L('START HERE', 'ابدأ من هنا')}</div>
    <h1>${L('Setup explained in one minute.', 'شرح خطوات التشغيل في دقيقة.')}</h1>
    <p class="intro">${L('Watch the steps, copy the commands, and start your own project. Or explore the browser demo before installing anything.', 'شاهد الخطوات، وانسخ الأوامر، وابدأ مشروعك. ويمكنك استكشاف التجربة المباشرة قبل تثبيت أي شيء.')}</p>
    <div class="watch-layout">
      <figure class="film" id="watch">
        <video controls playsinline preload="none" poster="/a/quickstart/poster-${lang}.webp" aria-label="${L('One-minute illustrated setup guide, silent', 'شرح توضيحي صامت لخطوات التشغيل، مدته دقيقة')}">
          <source src="/a/quickstart/setup-${lang}.mp4" type="video/mp4">
          <track kind="captions" src="/a/quickstart/captions-${lang}.vtt" srclang="${lang}" label="${ar ? 'العربية' : 'English'}" default>
          <track kind="captions" src="/a/quickstart/captions-${ar ? 'en' : 'ar'}.vtt" srclang="${ar ? 'en' : 'ar'}" label="${ar ? 'English' : 'العربية'}">
          ${L('Your browser cannot play this video. Read the steps below.', 'لا يدعم متصفحك تشغيل الفيديو. اقرأ الخطوات أدناه.')}
        </video>
        <figcaption>${L('60-second silent explanation. Commands are illustrated; this is not a timed installation recording. Actual installation time depends on your computer and connection.', 'شرح صامت مدته 60 ثانية. الأوامر معروضة للتوضيح، وليست تسجيلًا لزمن تثبيت فعلي. مدة التثبيت تعتمد على جهازك واتصالك.')}</figcaption>
        <div class="film-links"><a href="#steps">${L('Read and copy the steps', 'اقرأ الخطوات وانسخ الأوامر')}</a><a href="/a/quickstart/setup-${lang}.mp4" download>${L('Download MP4', 'تنزيل الفيديو MP4')}</a><a href="#transcript">${L('Read the transcript', 'النص الكامل للفيديو')}</a></div>
      </figure>
      <aside class="demo-card">
        <span class="badge">${L('NO INSTALLATION', 'بدون تثبيت')}</span>
        <h2>${L('Try it in your browser.', 'جرّب من متصفحك.')}</h2>
        <p>${L('Create a sample ticket, make an approval decision, browse products and try your own workspace colors.', 'أنشئ تذكرة توضيحية، واتخذ قرار موافقة، وتصفح المنتجات وجرّب ألوان مؤسستك.')}</p>
        <a class="button" href="/demo/?lang=${lang}">${L('Open interactive demo', 'افتح التجربة التفاعلية')} ${ar ? '←' : '→'}</a>
        <p class="note">${L('A browser simulation with sample data. Changes stay in this browser; no live API or database is connected.', 'محاكاة داخل المتصفح ببيانات توضيحية. تبقى التغييرات في هذا المتصفح؛ لا تتصل التجربة بخادم API أو قاعدة بيانات فعلية.')}</p>
      </aside>
    </div>
    <section class="setup" id="steps">
      <h2>${L('Your local setup, step by step.', 'التشغيل المحلي، خطوة بخطوة.')}</h2>
      <p><a href="/downloads/">${L('Install CLI and StarterKit 1.1.0', 'ثبّت الأداة والقالب بإصدار 1.1.0')}</a>. ${L('Use a fresh profile and run the following commands outside the package download folder.', 'ابدأ بملف مستخدم جديد ونفّذ الأوامر التالية خارج مجلد تنزيل الحزم.')}</p>
      <p>${L('Run these commands from your terminal. This example creates a project called MyCompany with the default Aspire configuration.', 'نفّذ الأوامر في الطرفية. ينشئ هذا المثال مشروع MyCompany بإعدادات Aspire الافتراضية.')}</p>
      <div class="requirements"><p><strong>${L('Before you begin:', 'قبل البدء:')}</strong> ${L('Install .NET SDK 11.0.101 (or a compatible patch), compatible Node.js, Git and PowerShell 7. Start Docker with Linux containers.', 'ثبّت .NET SDK 11.0.101 (أو تحديثًا متوافقًا)، وNode.js متوافقًا وGit وPowerShell 7. شغّل Docker بحاويات Linux.')} <a href="${docs}prerequisites/">${L('Check the full prerequisites and HTTPS certificate trust', 'راجع المتطلبات وخطوات الوثوق بشهادة HTTPS المحلية')}</a>.</p></div>
      <ol class="steps">${commandGroups.map((commands, i) => `<li><div class="step-title"><h3>${titles[i]}</h3></div><div class="terminal"><div class="terminal-top"><bdi dir="ltr">${i === 2 ? 'Build / PDF' : 'Terminal'}</bdi><button class="copy" type="button" data-copy="${i}" aria-label="${L('Copy step', 'نسخ الخطوة')} ${i+1}">${L('Copy', 'نسخ')}</button></div><pre tabindex="0" dir="ltr"><code>${commands.join('\n')}</code></pre></div><p>${notes[i]}</p></li>`).join('')}</ol>
      <div class="links-row"><button class="button" type="button" data-copy="all">${L('Copy all commands', 'انسخ جميع الأوامر')}</button><a href="${docs}quickstart/">${L('Complete quickstart', 'دليل التشغيل الكامل')}</a><a href="${docs}demo-accounts/">${L('Development accounts', 'حسابات التطوير')}</a><a href="${docs}pdf/">${L('PDF setup', 'إعداد طباعة PDF')}</a></div>
      <p class="copy-status" role="status" id="copy-status"></p>
      <div class="help"><details><summary>${L('Did npm report a warning?', 'هل ظهر تحذير من npm؟')}</summary><div><p>${L('The CLI attempts to install both web clients. If installation failed, or you used --skip-install, run these commands from the project folder before starting AppHost:', 'تحاول الأداة تثبيت حزم الواجهتين. إذا فشل التثبيت أو استخدمت --skip-install، نفّذ الأمرين من مجلد المشروع قبل تشغيل AppHost:')}</p><div class="terminal"><pre tabindex="0" dir="ltr"><code>npm ci --prefix clients/admin\nnpm ci --prefix clients/dashboard</code></pre></div></div></details><p class="note">${L('The AppHost command does not apply to projects generated with --no-aspire.', 'لا ينطبق أمر AppHost على المشاريع المنشأة بخيار --no-aspire.')} <a href="${docs}troubleshooting/">${L('Troubleshoot your first run', 'حل مشكلات التشغيل الأول')}</a>.</p></div>
    </section>
    <details class="transcript" id="transcript"><summary>${L('Video transcript · 60 seconds', 'النص الكامل للفيديو · 60 ثانية')}</summary><ol>${transcripts.map(([time, text])=>`<li><bdi dir="ltr">${time}</bdi> — ${text}</li>`).join('')}</ol></details>
  `;
  paintTheme();
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      const value = button.dataset.copy === 'all' ? allCommands : commandGroups[Number(button.dataset.copy)].join('\n');
      const status = document.querySelector('#copy-status');
      try { await navigator.clipboard.writeText(value); status.textContent = L('Commands copied. Paste them into your terminal.', 'نُسخت الأوامر. الصقها في الطرفية.'); }
      catch { status.textContent = L('Clipboard access is unavailable. Select the command text and copy it manually.', 'تعذّر الوصول إلى الحافظة. حدّد نص الأوامر وانسخه يدويًا.'); }
    });
  });
  if (location.hash === '#transcript') document.querySelector('#transcript').open = true;
  document.querySelector('a[href="#transcript"]').addEventListener('click', () => { document.querySelector('#transcript').open = true; });
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
})();
