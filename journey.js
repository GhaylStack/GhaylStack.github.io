;(()=>{
const externalArrow='<svg class="externalArrow" aria-hidden="true" focusable="false" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16 16 4M5 4h11v11"/></svg>';
const t=L,q=s=>document.querySelector(s),arrow=ar?'←':'→',docsBase='/docs/'+(ar?'ar':'en')+'/',hero=q('.hero'),start=q('#launch'),tour=q('#tour');
hero.querySelector('h1').innerHTML=t('Build enterprise apps<br><em>with .NET 11</em>','ابنِ تطبيقات مؤسسية<br><em>باستخدام <bdi dir="ltr">.NET 11</bdi></em>');
hero.querySelector('p').textContent=t('Give each organization its own workspace. Route requests by department, delegate approvals and track service deadlines in Arabic or English.','امنح كل مؤسسة مساحة بهويتها. وجّه الطلبات حسب القسم، وفوّض الموافقات، وتابع مهل الخدمة بالعربية والإنجليزية.');
hero.querySelector('.cta').textContent=t('Run locally','شغّل غَيْل محليًا')+' '+arrow;
hero.querySelector('.secondary').href='#story';
const more=hero.querySelector('.gdmore');more.href=docsBase;more.textContent=t('Developer handbook','دليل المطوّر')+' '+arrow;
hero.insertAdjacentHTML('beforeend','<div class="flowline" aria-hidden="true"></div>');
q('#technology small').textContent=t('04 / GHAYLSTACK','٠٤ / GHAYLSTACK');
tour.before(start);q('#technology').after(start);
const phoneProof=document.createElement('div');phoneProof.className='releaseProof';
phoneProof.innerHTML='<strong>'+t('Mobile verification','التحقق من تطبيق الهاتف')+'</strong><p>'+t('Mobile source is available. Android emulator and iOS Simulator runs passed at fa7b60f. Physical-device journeys, on-device push and hardware-specific accessibility are deferred. Distribution signing has a separate verification step.','مصدر تطبيق الهاتف متاح. نجحت اختبارات محاكيَي Android وiOS في fa7b60f. أُجّلت تجارب الأجهزة الفعلية وإشعارات الدفع وفحوص الإتاحة التي تتطلب عتادًا. يتطلب توقيع نسخ التوزيع تحققًا مستقلًا.')+'</p><div><a href="'+docsBase+'mobile-android/">'+t('Android setup','إعداد Android')+'</a><a href="'+docsBase+'mobile-ios/">'+t('iOS setup','إعداد iOS')+'</a><a href="https://github.com/GhaylStack/ghaylstack/actions/runs/48620265445/job/149441579681">'+t('iOS Simulator log','سجل محاكي iOS')+'</a></div>';
q('#platforms .platform-lead').after(phoneProof);
const data=[
 ['brand-dark','organizations',t('Workspace','المؤسسة'),t('Give each organization its own space','مساحة تحمل هوية المؤسسة'),t('Set the logo and colors for a workspace. Use departments and roles to decide who can see each request.','خصّص الشعار والألوان لكل مؤسسة، وحدّد من يطّلع على الطلبات بحسب القسم والدور.'),t('Organization guide','دليل الهيكل التنظيمي')],
 ['workflows_definitions','workflows',t('Approvals','الموافقات'),t('Route a request to the right person','من يعتمد الطلب؟'),t('For a leave request, define the approval steps and decide who can act while a manager is away.','في طلب الإجازة مثلًا، حدّد مراحل الاعتماد ومن ينوب عن المدير أثناء غيابه.'),t('Approvals and delegation','الموافقات والتفويضات')],
 ['tickets','tickets',t('Tickets','التذاكر'),t('Follow the service deadline','تابع مهلة الخدمة'),t('Assign a support ticket, check its deadline and review escalations when the team misses a target.','أسند تذكرة الدعم إلى الفريق المختص، وتابع الوقت المتبقي وإجراءات التصعيد عند تجاوز المهلة.'),t('Tickets and service levels','التذاكر ومستويات الخدمة')],
 ['reports','reporting',t('Reports','التقارير'),t('Review the results','راجع نتائج الفريق'),t('Filter the records and export a report to discuss service performance with the team.','صفِّ السجلات وصدّر تقريرًا لمراجعة أداء الخدمة مع الفريق.'),t('Reporting guide','دليل التقارير')]];
more.insertAdjacentHTML('afterend','<a class="getZip" href="https://github.com/GhaylStack/ghaylstack/releases/download/v1.1.0/ghaylstack-1.1.0-source.zip">'+t('Download source ZIP','تنزيل المصدر ZIP')+' ↓</a>');
more.insertAdjacentHTML('afterend','<a class="getZip" href="/docs/'+t('en','ar')+'/releases/">'+t('Release guide · v1.1.0','دليل الإصدار 1.1.0')+'</a>');
const currentRelease=document.querySelector('#current-release');if(currentRelease)currentRelease.href='/docs/'+t('en','ar')+'/releases/';
more.insertAdjacentHTML('afterend','<a class="getZip" href="https://github.com/GhaylStack/ghaylstack/releases/tag/v1.1.0">GitHub v1.1.0 '+externalArrow+'</a>');
more.insertAdjacentHTML('afterend','<a class="getZip" href="/downloads/">'+t('Offline packages','تحميل الحزم')+' ↓</a>');
const section=document.createElement('section');section.id='story';tour.before(section);
section.innerHTML='<small>GHAYLSTACK &nbsp; / &nbsp; '+t('WORKSPACE','مساحة العمل')+'</small><h2>'+t('Inside GhaylStack','داخل غَيْل')+'</h2><div class="showcase"><div class="scText"><div class="scPick">'+data.map((d,i)=>'<button data-sc="'+i+'" aria-controls="scDetail">'+d[2]+'</button>').join('')+'</div><div id="scDetail" aria-live="polite"></div><a href="#tour">'+t('Watch the walkthroughs','شاهد جولات الويب والهاتف')+' '+arrow+'</a></div><button class="scShot"><img loading="lazy" width="1440" height="900"><span></span></button></div>';
function select(i){const d=data[i];section.querySelectorAll('[data-sc]').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));q('#scDetail').innerHTML='<h3>'+d[3]+'</h3><p>'+d[4]+'</p><a href="'+docsBase+d[1]+'/">'+d[5]+' '+arrow+'</a>';const image=q('.scShot img');setPreview(image,d[0]);image.alt=d[2];q('.scShot span').textContent=t('Enlarge screenshot','تكبير الصورة')+' ↗';if(!document.body.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)image.animate([{opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:290})}
section.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>select(+b.dataset.sc));select(0);
q('.scShot').onclick=()=>{let a=q('#zoom img'),b=q('.scShot img');setPreview(a,b.dataset.previewKey);a.alt=b.alt;q('#zoom').showModal()};
const pause=document.createElement('button');pause.className='motionToggle';q('#technology h2').after(pause);
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let stopped=false;try{stopped=localStorage.ghaylStill==='1'}catch{}
function motion(){
  document.body.classList.toggle('still',stopped||reduceMotion.matches);
  pause.disabled=reduceMotion.matches;
  pause.textContent=reduceMotion.matches?t('Reduced motion follows your device','الحركة مخفّضة حسب إعداد جهازك'):
    stopped?t('Resume motion','تشغيل الحركات'):t('Pause motion','إيقاف الحركات');
}
pause.onclick=()=>{stopped=!stopped;try{localStorage.ghaylStill=stopped?'1':'0'}catch{}motion()};motion();
reduceMotion.addEventListener?.('change',motion);
// Keep these rules aligned with the CLI's ProjectNameValidator and GhaylConstants.
const reservedProjectNames=new Set([
 'con','prn','aux','nul','com1','com2','com3','com4','com5','com6','com7','com8','com9',
 'lpt1','lpt2','lpt3','lpt4','lpt5','lpt6','lpt7','lpt8','lpt9',
 'ghaylstack','ghayl','system','microsoft','nuget'
]);
const reservedProjectKeywords=new Set([
 'abstract','as','base','bool','break','byte','case','catch','char','checked','class','const',
 'continue','decimal','default','delegate','do','double','else','enum','event','explicit','extern',
 'false','finally','fixed','float','for','foreach','goto','if','implicit','in','int','interface',
 'internal','is','lock','long','namespace','new','null','object','operator','out','override','params',
 'private','protected','public','readonly','ref','return','sbyte','sealed','short','sizeof','static',
 'string','struct','switch','this','throw','true','try','typeof','uint','ulong','unchecked','unsafe',
 'ushort','using','virtual','void','volatile','while'
]);
function projectNameError(name){
 if(!name.trim())return t('Enter a project name.','أدخل اسم المشروع.');
 if(name.length>128)return t('Use 128 characters or fewer.','استخدم 128 حرفًا أو أقل.');
 if(!/^[A-Za-z][A-Za-z0-9._-]*$/.test(name))return t('Start with an English letter. Use letters, digits, dots, hyphens or underscores.','ابدأ بحرف إنجليزي، واستخدم الحروف والأرقام والنقاط والشرطة (-) أو الشرطة السفلية (_).');
 if(name.startsWith('.')||name.endsWith('.'))return t('The project name cannot start or end with a dot.','لا يمكن أن يبدأ اسم المشروع بنقطة أو ينتهي بها.');
 if(name.includes('..'))return t('Use a single dot between name segments.','استخدم نقطة واحدة بين أجزاء الاسم.');
 if(reservedProjectNames.has(name.toLowerCase()))return t('This name is reserved by Windows or the platform. Choose another project name.','هذا الاسم محجوز في Windows أو المنصة. اختر اسمًا آخر للمشروع.');
 if(reservedProjectKeywords.has(name))return t('This name is a C# keyword. Try a name such as MyCompany.','هذا الاسم كلمة محجوزة في C#. جرّب اسمًا مثل MyCompany.');
 return null;
}
const builder=document.createElement('section');builder.id='createProject';
builder.innerHTML='<small>GHAYLSTACK　/　CLI</small><h2>'+t('What are you building?','جهّز أمر إنشاء مشروعك')+'</h2><div class="buildGrid"><div class="buildForm"><label>'+t('Project name','اسم المشروع')+'<input dir="ltr" id="projectName" value="MyCompany" maxlength="128" autocomplete="off" spellcheck="false"></label><div class="buildChoices"></div><p>'+t('Install CLI and StarterKit 1.1.0 together, then choose an empty project directory.','ثبّت الأداة والقالب بإصدار 1.1.0، ثم اختر مجلدًا فارغًا للمشروع.')+'</p><a href="'+docsBase+'cli/">'+t('Install g','طريقة تثبيت أداة g')+' '+arrow+'</a></div><div class="terminal"><div><i aria-hidden="true"></i><bdi>g</bdi><button type="button">'+t('Copy','نسخ')+'</button></div><pre dir="ltr" tabindex="0"></pre><p aria-live="polite"></p></div></div>';
section.after(builder);
const pick=builder.querySelector('.buildChoices'),field=q('#projectName'),cmd=builder.querySelector('pre'),msg=builder.querySelector('.terminal p'),copyBtn=builder.querySelector('button');
pick.innerHTML=[['frontend',t('Admin and Dashboard','واجهتا الإدارة والمؤسسة'),true],['aspire','Aspire',true],['mobile',t('Mobile app','تطبيق الهاتف'),false]].map(([k,label,on])=>'<label><input type="checkbox" name="'+k+'" '+(on?'checked':'')+'>'+label+'</label>').join('');
function refresh(){
 const n=field.value.trim(),error=projectNameError(n),valid=error===null;
 field.setAttribute('aria-invalid',String(!valid));copyBtn.disabled=!valid;
 const args=[...pick.querySelectorAll('input')].flatMap(x=>x.name==='mobile'?(x.checked?['--mobile']:[]):(x.checked?[]:['--no-'+x.name]));
 cmd.textContent=valid?['g','new',n,...args].join(' '):'';
 msg.textContent=error??(pick.querySelector('[name=mobile]').checked?t('Open clients/mobile/README.md in your new project for native build steps.','افتح clients/mobile/README.md داخل مشروعك الجديد لخطوات بناء التطبيق الأصلي.'):t('Open README.md in the new project folder for the next steps.','بعد الإنشاء، افتح README.md داخل مجلد مشروعك واتبع خطوات التشغيل.'));
}
builder.addEventListener('input',refresh);refresh();
copyBtn.onclick=async()=>{try{await navigator.clipboard.writeText(cmd.textContent);msg.textContent=t('Command copied.','نُسخ الأمر.')}catch{const range=document.createRange();range.selectNodeContents(cmd);getSelection().removeAllRanges();getSelection().addRange(range);msg.textContent=t('Command selected. Copy it manually.','حُدّد الأمر. انسخه يدويًا.')}};
const jump=document.createElement('a');jump.href='#createProject';jump.className='buildJump';jump.textContent=t('Create a project','أنشئ مشروعك')+' '+arrow;hero.querySelector('.getZip').after(jump);

const recordLink='https://github.com/GhaylStack/ghaylstack/',proof='<div class="releaseProof"><strong>'+t('Earlier release checks','فحوص إصدار سابق')+' · <bdi>v1.0.1</bdi></strong><p>'+t('The source archive check generated a project, started a fresh database and verified sign-in to both web apps against the running API.','أنشأ اختبار أرشيف المصدر مشروعًا، وشغّل قاعدة بيانات جديدة، وتحقق من تسجيل الدخول إلى واجهتي الويب عبر الخادم الفعلي.')+'</p><div><a href="'+recordLink+'releases/tag/v1.0.1">'+t('Release notes','ملاحظات الإصدار')+'</a><a href="'+recordLink+'actions/runs/47196803229/job/144577064249">'+t('Source archive test','اختبار أرشيف المصدر')+'</a><a href="'+recordLink+'actions/runs/47196766318">CodeQL</a><a href="'+recordLink+'blob/v1.0.1/THIRD-PARTY-NOTICES.md">'+t('Third-party notices','تراخيص المكوّنات')+'</a></div><p><a href="'+recordLink+'actions/runs/47196766186/job/144583513757">'+t('Backend line coverage · 89.27%','تغطية أسطر الخادم · 89.27%')+'</a> '+t('(20,718 of 23,209 measured lines; 80% minimum). The five suites reported no skipped tests, and Playwright reported no flaky tests in this release run.','(20,718 من أصل 23,209 سطور مقاسة، والحد الأدنى 80%). لم تُتخطَّ اختبارات في المجموعات الخمس، ولم يسجّل Playwright اختبارات متقلّبة النتيجة في تشغيل الإصدار.')+'</p></div>';
start.insertAdjacentHTML('beforeend',proof);
 const evidence=document.createElement('p');
 evidence.innerHTML=t('v1.0.1 · 641 Playwright browser tests with mocked API responses','الإصدار 1.0.1 · 641 اختبارًا للواجهات باستخدام Playwright مع محاكاة ردود الخادم')+' · <a href="'+recordLink+'actions/runs/47196766303/job/144577258864">'+t('Admin (262)','الإدارة (262)')+'</a> · <a href="'+recordLink+'actions/runs/47196766303/job/144577258933">'+t('Dashboard (379)','المؤسسة (379)')+'</a>';
 start.querySelector('.releaseProof').append(evidence);
const currentChecks = document.createElement('div');
currentChecks.className = 'releaseProof';
currentChecks.id = 'verification';
currentChecks.innerHTML = `<strong>${t('Release verification','التحقق من الإصدار')} · <bdi>v1.1.0</bdi></strong>
<p>${t('Review the installation steps and test records for this version. Check ongoing development separately in GitHub Actions.', 'راجع خطوات التثبيت وسجلات اختبارات هذا الإصدار. لمتابعة نتائج التطوير اللاحقة، افتح GitHub Actions.')}</p>
<div>
  <a href="${docsBase}releases/">${t('Release guide','دليل الإصدار')}</a>
  <a href="${recordLink}actions/runs/48941290613">${t('Backend tests','اختبارات الخادم')}</a>
  <a href="${recordLink}actions">${t('Latest checks','أحدث الفحوص')}</a>
  <a href="${recordLink}blob/v1.1.0/KNOWN-LIMITATIONS.md">${t('Known limitations','القيود المعروفة')}</a>
</div>`;
start.querySelector('.releaseProof').before(currentChecks);
if(location.hash==='#story'||location.hash==='#launch')requestAnimationFrame(()=>q(location.hash)?.scrollIntoView({behavior:'instant'}));
})();
