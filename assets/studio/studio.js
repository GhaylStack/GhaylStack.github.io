/* The example is local. No requests, accounts or production data. */
const routes = {
  draft: {submit:'review'}, review:{delegate:'delegated', approve:'open',reject:'declined'},
  delegated:{approve:'open',reject:'declined'}, open:{finish:'closed',wait:'late'},
  late:{finish:'recovered'}, closed:{}, recovered:{}, declined:{}
};
function estimate(pairs) {
  if (!pairs.length || pairs.some(pair=>pair.some(n=>n==='' || !Number.isFinite(+n) || +n<0 || +n>100000))) return null;
  return pairs.reduce((total,[build,adapt])=>total+Number(build)-Number(adapt),0);
}
if(typeof document!=='undefined') {
  const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q));
  const ar=document.documentElement.lang==='ar', t=(en,arabic)=>ar?arabic:en;
  const board=$('[data-demo]');
  if(board){
    let history=['draft'];
    function draw(){
      const state=history[history.length-1];
      all('[data-state]').forEach(el=>el.hidden=el.dataset.state!==state);
      all('[data-action]').forEach(el=>el.hidden=!(el.dataset.action in routes[state]));
      const events=history.map(k=>$('[data-state="'+k+'"] h3').textContent);
      $('#timeline').replaceChildren(...events.map(label=>{let li=document.createElement('li');li.textContent=label;return li}));
      $('#status').textContent=events[events.length-1];
      $('#back').disabled=history.length===1;
      $('#restart').disabled=history.length===1;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches && board.animate)
        board.animate([{opacity:.72,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:200});
    }
    board.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.id==='restart')history=['draft'];
      else if(b.id==='back'&&history.length>1)history.pop();
      else {const next=routes[history[history.length-1]][b.dataset.action];if(!next)return;history.push(next)}
      draw();$('#status').focus({preventScroll:true});
    });draw();
    const calc=()=>{
      const rows=all('[data-pair]').map(row=>Array.from(row.querySelectorAll('input'),e=>e.value));
      const filled=rows.filter(pair=>pair.some(v=>v!==''));
      const result=estimate(filled);
      $('#hours').textContent=result===null?t('Enter both estimates for each selected area.','أدخل التقديرين لكل مجال تختاره.'):
        new Intl.NumberFormat(ar?'ar-OM':'en',{maximumFractionDigits:2}).format(Math.abs(result))+' '+(result<0?t('extra hours with GhaylStack','ساعة إضافية مع غَيْل'):t('estimated hours saved','ساعة توفير تقديرية'));
    };
    $('#estimate').addEventListener('input',calc);
    $('#clear').onclick=()=>{all('[data-pair] input').forEach(e=>e.value='');calc()};calc();
  }
  const steps=all('.guide h2[id]');
  if(steps.length){
    const menu=document.createElement('details'),summary=document.createElement('summary'),list=document.createElement('ol');
    menu.className='steps';menu.append(summary,list);steps[0].before(menu);
    const refresh=()=>summary.textContent=t('Guide progress','تقدّم القراءة')+' · '+list.querySelectorAll(':checked').length+' / '+steps.length;
    steps.forEach((step,i)=>{
      const item=document.createElement('li'),box=document.createElement('input'),link=document.createElement('a');
      const key='ghayl-guide-'+location.pathname.split('/').pop()+'-'+i;
      box.type='checkbox';box.setAttribute('aria-label',t('Completed ','اكتمل ')+step.textContent);
      try{box.checked=localStorage.getItem(key)==='1'}catch{}
      box.onchange=()=>{try{localStorage.setItem(key,box.checked?'1':'0')}catch{} refresh()};
      link.href='#'+step.id;link.textContent=step.textContent;item.append(box,link);list.append(item);
    });refresh();
  }
  all('.guide pre').forEach(pre=>{
    const b=document.createElement('button');b.className='copycmd';b.textContent=t('Copy commands','نسخ الأوامر');
    b.onclick=async()=>{try{await navigator.clipboard.writeText(pre.textContent);b.textContent=t('Copied','تم النسخ')}catch{
      const range=document.createRange();range.selectNodeContents(pre);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);b.textContent=t('Selected · copy manually','تم التحديد، انسخ يدويًا')}};
    pre.before(b);
  });
}
