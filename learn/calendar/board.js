'use strict';
(() => {
  const get = id => document.getElementById(id);
  const tag = (name, text) => {
    const node = document.createElement(name);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const set = (id, text) => { get(id).textContent = text; };
  const press = (button, on) => button.setAttribute('aria-pressed', String(on));
  let ar = location.hash === '#ar';
  let delay = 1;
  let countDays = false;
  let mode = '';
  let guess = '';
  const t = (en, arabic) => ar ? arabic : en;
  const n = x => ar ? x.toLocaleString('ar-EG') : String(x);
  const names = ['Survey', 'Design', 'Review', 'Handover', 'None'];
  const tasks = names.slice(0, 4);
  const choices = ['Survey', 'Design', 'Review', 'None'];
  const label = name => t(name, ['المسح','التصميم','المراجعة','التسليم','لا شيء'][names.indexOf(name)]);
  const delays = [0, 1, 3];
  const dates = values => values.map(n).join(t(' and ', ' و'));
  const same = (a, b) => a.length === b.length && a.every((v, j) => v === b[j]);
  function words() {
    document.documentElement.lang = t('en','ar');
    document.documentElement.dir = t('ltr','rtl');
    document.title = t('Find the hidden day off · Learn Codex with GhaylStack','مهمّة في يوم عطلة · تعلّم Codex مع غَيْل ستاك');
    set('switch', t('العربية', 'English'));
    get('switch').lang = t('ar','en');
    set('home', t('Learn Codex','تعلّم Codex'));
    get('home').href = 'https://ghaylstack.github.io/learn/' + t('','ar/');
    set('crumb', t('LEARN CODEX   /   05      ·      GHAYL PROJECTS','تعلّم Codex   /   ٠٥      ·      غَيْل بروجيكتس'));
    set('heading', t('Six tests pass. Who works on a day off?', 'نجحت ستة اختبارات. مَن يعمل يوم العطلة؟'));
    set('explain', t('We changed one rule in a training copy. Check the handover, then inspect each task.', 'غيّرنا شرطًا واحدًا في نسخة تدريبية. تحقّق من موعد التسليم، ثم راجع أيام العمل لكل مهمّة.'));
    set('files', t('Get the code', 'ملفات التمرين'));
    get('files').href = 'https://github.com/GhaylStack/.github/' + t('tree/main/labs/calendar-review','blob/main/labs/calendar-review/README.ar.md');
    set('chart-heading',t('Project schedule','جدول المشروع'));
    get('source').setAttribute('aria-label',t('Method','طريقة الحساب'));
    set('exercise', t('Exercise','التمرين'));
    set('counter', t('Count working days','عدّ أيام العمل'));
    set('shift',t('Start delay','تأخير البدء'));
    set('d0',t('Baseline','الأصل'));
    set('d1',t('+1 day','يوم إضافي'));
    set('d3',t('+3 days','٣ أيام إضافية'));
    set('day',t('Make day 5 a day off','اليوم الخامس عطلة'));
    set('caption',t('The columns are calendar days 1 through 11. Each filled cell is one scheduled day.', 'الأعمدة للأيام من ١ إلى ١١. تبيّن كل خلية ملوّنة يوم عمل مجدولًا.'));
    get('reset').querySelector('span').textContent = t('Reset','إعادة ضبط');
    set('guess-label',t('01   /   PREDICT','٠١   /   توقّع'));
    set('test-label',t('02   /   VERIFY','٠٢   /   تحقّق'));
    set('test-heading',t('Run all six scenarios','اختبر الحالات الست'));
    set('weak',t('Handover only','التسليم فقط'));
    set('strong',t('Every task','كل المهام'));
    set('prompt-label',t('03   /   REPAIR','٠٣   /   أصلح'));
    set('prompt-heading',t('Give Codex a result it can check','أعطِ Codex نتيجة يمكن اختبارها'));
    set('prompt',t('In this exercise, start one day late and make day five a day off. Design must use days four and six. Keep handover on day nine. Add a failing test, propose the smallest change in schedule.js, then run all six scenarios. Show the results before and after.', 'في هذا التمرين، أخّر البدء يومًا واجعل اليوم الخامس عطلة. يجب أن يقع التصميم في اليومين الرابع والسادس، ويبقى التسليم في التاسع. أضف اختبارًا يفشل، واقترح أصغر تعديل في schedule.js، ثم شغّل الحالات الست واعرض النتائج قبل الإصلاح وبعده.'));
    set('scope',t('Run these commands in the downloaded exercise folder with Node.js. Leave the reference and the public demo unchanged.', 'نفّذ الأوامر في مجلد التمرين باستخدام Node.js. أبقِ طريقة العدّ المرجعية والعرض العام كما هما.'));
    set('solution',t('Check the one-character fix','راجع الإصلاح بحرف واحد'));
    set('clue',t('The first working slot is zero. Slot four lands on the fifth day. Include that slot when you skip the holiday.', 'يبدأ ترقيم أيام العمل من الصفر، فيوافق الموضع ٤ اليوم الخامس. عند تجاوز العطلة، ضمّن هذا الموضع في الشرط.'));
    set('after', t('Edit the downloaded schedule.js and reload the local page. With the fix, all 24 rows should match the working-day count. The hosted exercise keeps the original mistake so other viewers can try it.', 'عدّل ملف schedule.js في النسخة المنزّلة وأعد تحميل الصفحة المحلية. بعد الإصلاح، تتطابق الصفوف الأربعة والعشرون مع عدّ أيام العمل. تبقى النسخة المنشورة بالخطأ المقصود ليجرّبها غيرك.'));
    set('context',t('Independent teaching exercise based on a fixed example in Ghayl Projects. The original demo already skips day five correctly. All calculations run on this device.', 'تمرين تعليمي مستقل مبني على مثال ثابت في غَيْل بروجيكتس. يتجاوز العرض الأصلي اليوم الخامس بشكل صحيح. تجرى الحسابات على جهازك.'));
    set('original',t('Open the original demo ↗','العرض الأصلي ↗'));
    get('original').href='https://ghaylstack.github.io/ghayl-projects/'+t('index.en.html','')+'#example';
    set('source-link',t('Inspect the original code ↗','الشيفرة الأصلية ↗'));
    for (const choice of choices) set('answer-' + choice, label(choice));
  }
  function table() {
    const dayOff = get('off').checked;
    const plan = (countDays ? reference : schedule)(delay,dayOff);
    press(get('counter'),countDays);
    press(get('exercise'),!countDays);
    for (const shift of delays) press(get('d'+shift),shift===delay);
    const head = tag('tr');
    const left = tag('th',t('Task / Day','المهمّة / اليوم'));
    left.scope = 'col';
    head.append(left);
    for(let i=1;i<=11;i++) {
      const c = tag('th',n(i));
      c.scope = 'col';
      c.dataset.col=String(i);
      if (i===5 && dayOff) {
        c.className='closed';
        c.setAttribute('aria-label',t('Day 5, day off','اليوم الخامس، عطلة'));
      }
      head.append(c);
    }
    const grid = get('chart');
    grid.tHead.replaceChildren(head);
    grid.tBodies[0].replaceChildren();
    for (const task of tasks) {
      const row = tag('tr');
      row.dataset.task = task;
      const name = tag('th',label(task));
      name.scope='row';
      row.append(name);
      for (let i=1;i<=11;i++) {
        const c=tag('td');
        c.dataset.col=String(i);
        if (i===5 && dayOff) c.className='closed';
        if (plan[task].includes(i)) {
          c.append(tag('span',n(i)));
          if (i===5 && dayOff) {
            const warning=tag('i',t(' work on a day off',' عمل في يوم عطلة'));
            warning.className='sr';
            c.append(warning);
          }
        }
        row.append(c);
      }
      grid.tBodies[0].append(row);
    }
    set('ending', t('Handover on day ','التسليم في اليوم ')+n(plan.Handover[0]));
    set('current', t('Design on days ','التصميم في اليومين ')+dates(plan.Design));
    set('question', t('Which task is on a day off in this view?', 'أيّ مهمّة تقع في العطلة في هذا العرض؟'));
    const answer = dayOff ? tasks.find(key=>plan[key].includes(5))||'None' : 'None';
    const note = get('note');
    for (const choice of choices) press(get('answer-'+choice),guess===choice);
    if (!guess) {
      note.removeAttribute('data-correct');
      note.textContent=t('Read the selected schedule. Change the delay and try again.', 'اقرأ الجدول المختار، ثم غيّر التأخير وحاول مرّة أخرى.');
    } else {
      note.dataset.correct = String(answer===guess);
      const prefix=answer===guess ? t('Correct. ','صحيح. ') : t('Look again. ','راجع الجدول. ');
      const hint = !dayOff ? t('Day five is a working day here.','اليوم الخامس يوم عمل هنا.') :
        answer==='None' ? t('The entire fifth column is clear.','العمود الخامس خالٍ من المهام.') :
        t(answer+' uses days ', 'يأتي '+label(answer)+' في اليومين ')+dates(plan[answer])+t('. Day five is closed.','، واليوم الخامس عطلة.');
      note.textContent=prefix+hint;
    }
  }
  function tests() {
    const box=get('results');
    box.replaceChildren();
    press(get('weak'),mode==='finish');
    press(get('strong'),mode==='all');
    if(!mode) {
      box.textContent=t('Compare the exercise with the working-day count for three delays, with day five open and closed.', 'قارِن التمرين بعدّ أيام العمل في حالات التأخير الثلاث، مع العطلة ودونها.');
      return;
    }
    const failures=[];
    let total=0;
    for(const shift of delays) for(const off of [false,true]) {
      const got=schedule(shift,off);
      const expected=reference(shift,off);
      for(const task of mode==='finish'?['Handover']:tasks) {
        total++;
        if(!same(got[task],expected[task])) failures.push({shift,off,task,got:got[task],expected:expected[task]});
      }
    }
    const line=tag('p', t(n(total-failures.length)+' of '+n(total)+' passed', 'اجتاز التمرين '+n(total-failures.length)+' من '+n(total)+' اختبارًا'));
    line.className=failures.length?'fail':'pass';
    box.append(line);
    for(const f of failures) {
      const p=tag('div');
      const delayName = f.shift===0 ? t('Baseline','الأصل') : f.shift===1 ? t('+1 day','يوم إضافي') : t('+3 days','٣ أيام إضافية');
      const who=tag('b',label(f.task)+' · '+delayName+' · '+(f.off?t('off','عطلة'):t('open','عمل')));
      const days=tag('span','['+f.got.join(', ')+'] → ['+f.expected.join(', ')+']');
      p.append(who,days);
      box.append(p);
    }
    if(failures.length)box.append(tag('small',t('Each arrow goes from the exercise to the expected dates.', 'يشير السهم من أيام التمرين إلى الأيام المتوقعة.')));
    else box.append(tag('small',mode==='finish'?t('Do the earlier tasks also match?', 'هل تتطابق المهام السابقة أيضًا؟'):t('All four rows agree in each scenario.', 'تتطابق الصفوف الأربعة في كل حالة.')));
  }
  function change(fn) {fn();guess='';table()}
  for(const shift of delays) {
    const b=get('d'+shift);
    b.addEventListener('click',()=>change(()=>delay=shift));
    b.addEventListener('keydown',event=>{
      if(event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const key=event.key;
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(key))return;
      event.preventDefault();
      const step=key===(ar?'ArrowLeft':'ArrowRight')?1:-1;
      const i=key==='Home'?0:key==='End'?2:(delays.indexOf(shift)+step+3)%3;
      const target=get('d'+delays[i]);
      target.focus();
      target.click();
    });
  }
  for (const choice of choices) {
    const b=tag('button');
    b.id='answer-'+choice;
    b.addEventListener('click',()=>{guess=choice;table()});
    get('answers').append(b);
  }
  get('exercise').onclick=()=>change(()=>countDays=false);
  get('counter').onclick=()=>change(()=>countDays=true);
  get('off').onchange=()=>change(()=>{});
  get('weak').onclick=()=>{mode='finish';tests()};
  get('strong').onclick=()=>{mode='all';tests()};
  get('reset').onclick=()=>{
    change(()=>{delay=1;countDays=false;get('off').checked=true;mode='';get('reveal').open=false});
    tests();
  };
  function refresh() {words();table();tests()}
  window.addEventListener('hashchange',()=>{ar=location.hash==='#ar';refresh()});
  get('switch').onclick=()=>{location.hash=ar?'en':'ar'};
  refresh();
})();
