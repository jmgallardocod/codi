'use strict';
const one=(s,el=document)=>el.querySelector(s);
const all=(s,el=document)=>Array.from(el.querySelectorAll(s));
const entries=all('article');
const hero=one('.hero');
let position=0, items=entries, selected=null;
function feature(idx){
  position=(idx+items.length)%items.length;
  const entry=items[position], card=one('.entry',entry);
  one('h1',hero).textContent=one('h3',card).textContent;
  one('.meta',hero).textContent=one('.meta',card).textContent;
  one('p',hero).textContent=one('p',card).textContent;
  one('.state',hero).replaceWith(one('.state',card).cloneNode(true));
  const device=one('.device',card).cloneNode(true);
  one('img',device).loading='eager';
  one('.stage').replaceChildren(device);
  one('.stage').setAttribute('aria-label',card.getAttribute('aria-label'));
  for(const a of all('.stage,.open',hero))a.href=card.getAttribute('href');
  one('.counter span').textContent=String(position+1).padStart(2,'0');
  one('.track i').style.width=(position+1)/items.length*100+'%';
  one('.counter').lastChild.textContent=String(items.length).padStart(2,'0');
}
one('.prev').onclick=()=>feature(position-1);
one('.next').onclick=()=>feature(position+1);
all('[data-filter]').forEach(button=>button.onclick=()=>{
  const key=button.dataset.filter;
  for(const b of all('[data-filter]'))b.setAttribute('aria-pressed',String(b===button));
  for(const e of entries)e.hidden=key!=='all'&&e.dataset.group!==key;
  items=entries.filter(e=>!e.hidden);
  one('sup').textContent=String(items.length).padStart(2,'0');
  feature(0);
});
function picture(d,index){
  const list=one('template',d).content.querySelectorAll('img');
  index=(index+list.length)%list.length;
  const img=list[index].cloneNode();
  img.loading='eager';
  one('.raw',d).replaceChildren(img);
  d.dataset.shot=index;
  all('.view',d).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
function zoom(d,on){
  if(on)d.dataset.lastScroll=d.scrollTop;
  d.classList.toggle('zoomed',on);
  const es=document.documentElement.lang==='es';
  one('.magnify',d).setAttribute('aria-label',on?(es?'Reducir captura':'Reduce screenshot'):(es?'Ampliar captura':'Enlarge screenshot'));
  d.scrollTop=on?0:Number(d.dataset.lastScroll||0);
}
function route(){
  const target=entries.find(el=>el.dataset.key===location.hash.slice(1));
  if(selected&&(!target||target.dataset.key!==selected.id)){
    selected.close();
    selected=null;
  }
  if(target&&!selected){
    if(target.hidden)one('[data-filter="all"]').click();
    selected=one('dialog',target);
    selected.showModal();
    zoom(selected,false);
    selected.scrollTop=0;
    picture(selected,0);
  }
  for(const a of all('.langs a'))a.hash=target?location.hash:'';
}
function dismiss(){
  if(!selected)return;
  if(selected.classList.contains('zoomed')){zoom(selected,false);return}
  if(history.state?.codiEntry)history.back();
  else{history.replaceState(null,'',location.pathname+location.search);route()}
}
for(const a of all('.entry,.stage,.open')){
  a.addEventListener('click',ev=>{
    if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
    ev.preventDefault();
    history.pushState({codiEntry:true},'',a.getAttribute('href'));
    route();
  });
}
for(const d of all('dialog')){
  one('.close',d).onclick=dismiss;
  one('.magnify',d).onclick=()=>zoom(d,!d.classList.contains('zoomed'));
  d.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  d.addEventListener('click',e=>{if(e.target===d)dismiss()});
  for(const b of all('.view',d))b.onclick=()=>picture(d,Number(b.dataset.idx));
  d.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();picture(d,Number(d.dataset.shot)+(e.key==='ArrowRight'?1:-1));
    }
  });
}
for(const panel of all('.stage,.showroom')){
  let point;
  panel.addEventListener('touchstart',e=>{point=e.touches.length===1?e.touches[0]:null},{passive:true});
  panel.addEventListener('touchend',e=>{
    if(!point||e.touches.length)return;
    const dx=e.changedTouches[0].clientX-point.clientX,dy=e.changedTouches[0].clientY-point.clientY;
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6){
      const step=dx>0?-1:1;
      if(selected)picture(selected,Number(selected.dataset.shot)+step);
      else feature(position+step);
    }
    point=null;
  },{passive:true});
}
window.addEventListener('popstate',route);
window.addEventListener('hashchange',route);
route();
