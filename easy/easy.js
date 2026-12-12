'use strict';
const params = new URLSearchParams(location.search);
const ar = params.has('lang') ? params.get('lang') === 'ar' : navigator.language.startsWith('ar');
const lang = ar ? 'ar' : 'en';
const txt = (en, arabic) => ar ? arabic : en;
const el = id => document.getElementById(id);
const key = ['ai','fleet'].includes(params.get('app')) ? params.get('app') : 'stack';
const products = {
  stack: {
    title:'GhaylStack', repo:'ghaylstack', version:'v1.1.0', file:'ghaylstack-1.1.0-source.zip',
    hash:'11f3c1cf2a3729058b27d3b0dff94e3a162f7c9053d5f7fada98db51c46ea318',
    image: ar ? '/a/ar/tickets.webp' : '/a/tickets.webp', demo:'/demo/?lang='+lang,
    task:txt('Create a support ticket and follow its progress.', 'افتح تذكرة دعم وتابع حالتها.'),
    needs:txt('Windows, .NET SDK 11.0.101, Node.js 22.13+ with npm, and Docker Desktop running Linux containers.', 'ويندوز، و.NET SDK 11.0.101، وNode.js 22.13 أو أحدث مع npm، وبرنامج Docker Desktop يعمل بوضع حاويات Linux.'),
    after:txt('Keep the window open. Once Aspire finishes starting, open the dashboard at <bdi>http://localhost:5174</bdi> and select a demo account.', 'اترك النافذة مفتوحة. بعد اكتمال تشغيل Aspire افتح لوحة التحكم على <bdi>http://localhost:5174</bdi> واختر حسابًا تجريبيًا.')
  },
  ai: {
    title:'Ghayl AI', repo:'ghayl-ai', version:'v1.0.0', file:'ghayl-ai-1.0.0.tar.gz',
    hash:'b27070bab6e3fd3ef1373cd640c5c0b8a625c7316ce1ee46a00e12681cb51b31',
    image:'/ghayl-ai/assets/tour/ask-'+lang+'-dark.png', demo:'/ghayl-ai/'+lang+'/demo/',
    task:txt('Compare an answer with a sample document. No upload or model download.', 'قارن الإجابة بنص وثيقة تجريبية دون رفع ملفات أو تنزيل نموذج.'),
    needs:txt('Full local use requires technical setup. The native path uses Linux x86-64, Python 3.11+, .NET 11, Node.js 24, PostgreSQL 18 and llama.cpp. Allow about 3.4 GB just for the text models.', 'التشغيل الكامل يحتاج إعدادًا تقنيًا. يتطلب المسار المباشر Linux x86-64 وPython 3.11 أو أحدث و.NET 11 وNode.js 24 وPostgreSQL 18 وllama.cpp. حجم تنزيل نماذج النص وحدها نحو 3.4 جيجابايت.')
  },
  fleet: {
    title:'Ghayl Fleet', repo:'ghayl-fleet', version:'v1.1.0', file:'ghayl-fleet-v1.1.0.zip',
    hash:'e070aa8d06a56f0cd3d2b9f833a78028b0ef4fe204aa4b68ffa7ebe3b78b33cc',
    image:'/a/fleet-overview-'+lang+'-dark.png', demo:'/fleet-demo/?lang='+lang,
    task:txt('Book a vehicle, finish a trip and review its cost.', 'احجز مركبة وأنهِ رحلة وراجع تكلفتها.'),
    needs:txt('Windows with Docker Desktop running Linux containers and Compose v2. The first build needs internet access.', 'ويندوز مع Docker Desktop يعمل بوضع حاويات Linux ويدعم Compose v2. تحتاج اتصالًا بالإنترنت عند التشغيل الأول.'),
    after:txt('Wait for the readiness check in the guide. Open <bdi>http://localhost:8081</bdi> to create your workspace. Keep the generated password private.', 'انتظر نجاح فحص الجاهزية الموضح في الدليل، ثم افتح <bdi>http://localhost:8081</bdi> لإنشاء مساحة العمل. احتفظ بكلمة المرور المولّدة لنفسك.')
  }
};
const app = products[key];
document.documentElement.lang=lang;
document.documentElement.dir=ar?'rtl':'ltr';
document.title=txt('Get started','ابدأ هنا')+' · '+app.title;
el('language').href='?app='+key+'&lang='+txt('ar','en');
el('language').textContent=txt('العربية','English');
document.querySelector('.brand').href='/?lang='+lang+'#products';
const nav=document.querySelector('nav');
nav.setAttribute('aria-label',txt('Choose a product','اختر التطبيق'));
for(const [id,item] of Object.entries(products)){
  const link=document.createElement('a');
  link.href='?app='+id+'&lang='+lang;
  link.dir='ltr';
  link.textContent=item.title;
  if(id===key) link.setAttribute('aria-current','page');
  nav.append(link);
}
const guide=(key==='stack'?'':'/'+app.repo)+'/docs/'+lang+'/quickstart/';
const release='https://github.com/GhaylStack/'+app.repo+'/releases/download/'+app.version+'/'+app.file;
el('intro').innerHTML=`<div><h1>${txt('Try ','جرّب ')}<bdi>${app.title}</bdi></h1>
<p>${app.task} ${txt('Sample data in your browser. No installation or sign-in.', 'محاكاة ببيانات تجريبية في المتصفح، بدون تثبيت أو حساب.')}</p>
<div class="actions"><a class="button" id="try" href="${app.demo}">${txt('Try now','جرّب الآن')}</a>
<a class="more" href="#install">${txt('Run on my computer','شغّل على جهازي')}</a></div></div>
<img src="${app.image}" alt="">`;
const ai=key==='ai';
el('install').innerHTML=`<h2>${txt('Run the full app','شغّل التطبيق كاملًا')} · <bdi>${app.version}</bdi></h2>
<p>${txt('For a fresh installation on a computer. The download contains source code.','هذه الخطوات للتثبيت الأول على الكمبيوتر. التنزيل يحتوي على ملفات المصدر.')}</p>
<ol><li><h3>${txt('Check what you need','تأكّد من المتطلبات')}</h3><p>${app.needs}</p>
<a href="${guide}">${txt('Setup guide and other options','دليل التجهيز وخيارات التشغيل الأخرى')}</a></li>
<li><h3>${txt('Download the release','نزّل الإصدار')}</h3>
<a class="button" id="download" href="${release}">${txt('Download','تنزيل')} <bdi>&nbsp;${ai?'TAR.GZ':'ZIP'}</bdi></a>
<details><summary>${txt('Check the file before opening','تحقّق من الملف قبل فتحه')}</summary>
<p>${txt('Choose the downloaded file. It stays on this device.','اختر الملف الذي نزّلته. يجري التحقق على جهازك دون رفع الملف.')}</p>
<input type="file" id="file" aria-label="${txt('Release archive','ملف الإصدار')}"><output for="file" id="result"></output>
<small dir="ltr">${app.file}<br>SHA-256 · ${app.hash}</small></details></li>
<li><h3>${ai?txt('Prepare the models','جهّز النماذج'):txt('Extract and start','فك الضغط وشغّل التطبيق')}</h3>
<p>${ai?txt('Extract the archive and follow the Linux guide to set up a separate database and download the models. This release requires terminal commands.', 'فك ضغط الملف واتبع دليل لينكس لإنشاء قاعدة مستقلة وتنزيل النماذج. يحتاج هذا الإصدار إلى استخدام سطر الأوامر.'):txt('Choose Extract All into a short, writable path. Open the extracted folder and double-click <code>run-local.cmd</code>. ', 'اختر «استخراج الكل» إلى مسار قصير تملك صلاحية الكتابة فيه. افتح المجلد المستخرج وانقر مرتين على <code>run-local.cmd</code>. ')+app.after}</p>
<a href="${guide}">${txt('Follow the steps and sign in','متابعة الخطوات وتسجيل الدخول')}</a></li></ol>
${key==='stack'?'<a href="/docs/'+lang+'/cli/">'+txt('Developers · Create a project with the g CLI','للمطورين · أنشئ مشروعًا بأداة g')+'</a>':''}`;
const input=el('file');
input.onchange=async()=>{
  const file=input.files[0];
  const out=el('result');
  if(!file){out.textContent='';return;}
  const fail=txt('File does not match. Do not open it. Download this release again.', 'الملف غير مطابق. لا تفتحه، وأعد تنزيل هذا الإصدار.');
  if(file.size>20000000){out.textContent=fail;return;}
  out.textContent=txt('Checking…','جارٍ التحقق…');
  try{
    const bytes=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
    if(file!==input.files[0])return;
    const hex=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
    out.textContent=hex===app.hash?txt('Matches this release.', 'الملف مطابق لهذا الإصدار.'):fail;
  }catch{
    if(file===input.files[0])out.textContent=txt('Unable to verify here. Use the guide.', 'تعذّر التحقق هنا. اتبع الدليل.');
  }
};
