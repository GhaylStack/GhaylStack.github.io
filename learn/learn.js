'use strict';
(() => {
 const get = id => document.getElementById(id);
 const all = (q, parent = document) => Array.from(parent.querySelectorAll(q));
 const ar = document.documentElement.lang === 'ar';
 const lang = (en, arabic) => ar ? arabic : en;
 const labs = all('[data-lab-button]');
 const entries = all('[data-project-button]');
 const switcher = get('language');
 const base = switcher.getAttribute('href');
 const nodes = (root, n) => get(root + n);
 const linkState = id => { switcher.setAttribute('href', base + '#' + id); };
 function update(id) {
   if (history.replaceState && location.protocol !== 'file:') history.replaceState(null,'','#' + id);
   linkState(id);
 }
 function lab(index, navigate = true) {
   for (const [j, button] of labs.entries()) {
     const on = index === j;
     button.setAttribute('aria-pressed',String(on));
     nodes('story',j).hidden = !on;
     nodes('example',j).hidden = !on;
   }
   if(navigate){
     update('lab-' + (index+1));
     get('intro').scrollIntoView({block:'start'});
     nodes('focus',index).focus({preventScroll:true});
   }
 }
 function project(id, navigate = true) {
   for (const button of entries) {
     const key = button.dataset.projectButton;
     const on = id === key;
     button.setAttribute('aria-pressed',String(on));
     nodes('entry-',key).hidden = !on;
   }
   get('select-project').value = id;
   if(navigate) {
     update('app-' + id);
     if (get('catalog').getBoundingClientRect().top < -12) get('catalog').scrollIntoView({block:'start'});
   }
 }
 function quiz(el, fx) {
   const controls = all('button[data-answer]', el);
   const result = el.querySelector('[role="status"]');
   controls.forEach((button,index) => button.addEventListener('click', () => {
     for(const option of controls) option.setAttribute('aria-pressed',String(option===button));
     const correct = fx(index);
     button.dataset.ok = result.dataset.ok = String(correct);
     const content = result.querySelector('[data-reply]');
     content.textContent = (correct ? lang('Correct. ','صحيح. ') : lang('Try again. ','جرّب مجددًا. ')) + button.dataset.feedback;
   }));
 }
 const amounts = [524,525,526];
 quiz(get('example0'), i => (amounts[i] >= 525) !== (amounts[i] > 525));
 const receipts = [[1,true],[2,true],[2,false]];
 quiz(get('example1'), i => {
   const [stage,pending] = receipts[i];
   return (stage === 2 && !pending) !== (stage === 2);
 });
 const previews = [['Good',false],['Damaged',true],['Damaged',false]];
 quiz(get('example2'), i => previews[i][0] === 'Damaged' && !previews[i][1]);
 const keyboard = get('example3');
 const arrows = all('button[data-answer]',keyboard);
 const chosen = () => get('demo-lang').getAttribute('aria-pressed')==='true';
 quiz(keyboard, i => chosen() ? i===0 : i===1);
 const annotation = keyboard.querySelector('[data-reply]');
 const firstText = annotation.textContent;
 function flipDemo(isRTL) {
   const control = get('demo-lang');
   control.setAttribute('aria-pressed',String(isRTL));
   control.textContent = isRTL ? lang('Try English','جرّب الإنجليزية') : lang('Try Arabic','جرّب العربية');
   const demo = get('filters');
   demo.dir = isRTL ? 'rtl' : 'ltr';
   demo.lang = isRTL ? 'ar' : 'en';
   demo.children[0].textContent = isRTL ? 'لم يُمسح' : 'Unscanned';
   demo.children[1].textContent = isRTL ? 'موقع مختلف' : 'Wrong site';
   keyboard.querySelector('[role="status"]').removeAttribute('data-ok');
   annotation.textContent = firstText;
   arrows.forEach((button,key)=>{
     button.setAttribute('aria-pressed','false');
     button.dataset.feedback = (key === 0) === isRTL ?
       lang('The filter selects A-04 and A-11. Check focus as well as the results.','يختار المرشّح المعدّتين A-04 وA-11. افحص موضع التركيز والنتائج.') :
       (isRTL ? lang('The second filter is to the left in Arabic.','المرشّح الثاني على اليسار في العربية.') : lang('The second filter is to the right in English.','المرشّح الثاني على اليمين في الإنجليزية.'));
   });
 }
 flipDemo(ar);
 get('demo-lang').addEventListener('click',()=>flipDemo(!chosen()));
 keyboard.addEventListener('keydown', e => {
   if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
   if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
     e.preventDefault();
     const control=arrows[+(e.key==='ArrowRight')];
     control.focus();
     control.click();
   }
 });
 for(const [i,b]of labs.entries()){
   b.addEventListener('click',()=>lab(i));
   nodes('next',i).addEventListener('click',()=>lab((i+1)%4));
 }
 for (const b of entries) {
   const key=b.dataset.projectButton;
   const card = nodes('entry-',key);
   quiz(card, i => Number(card.dataset.correct) === i);
   b.addEventListener('click',()=>project(key));
 }
 get('select-project').addEventListener('change',e=>project(e.target.value));
 function route(){
   const hash = location.hash.slice(1);
   const entry = entries.find(button =>'app-' + button.dataset.projectButton === hash);
   if (entry) {
     project(entry.dataset.projectButton,false);
     linkState(hash);
     get('projects').scrollIntoView({block:'start',behavior:'instant'});
   } else if (/^lab-[1-4]$/.test(hash)) {
     lab(Number(hash.at(-1))-1,false);
     linkState(hash);
   } else if (hash === 'projects') linkState('projects');
 }
 addEventListener('hashchange',route);
 route();
})();

