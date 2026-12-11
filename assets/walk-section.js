import {walks,photoFor,imagePath,walkPath} from './walk-data.js?v=7';
const e=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]);
const el=id=>document.getElementById(id);
const secure=v=>typeof v==='string'&&/^https:\/\//.test(v)?v:'';
const ext=(label,url)=>secure(url)?'<a href="'+e(url)+'">'+e(label)+'</a>':'';
const toTwo=v=>String(v).padStart(2,'0');
const q=new URLSearchParams(location.search);
const key=q.get('p');
const route=Object.hasOwn(walks,key)?walks[key]:null;
const box=el('walk-view'), related=el('walk-related');
const navMarkup=options=>'<ul>'+options.map(([k,r])=>'<li><a href="'+e(walkPath(k))+'">'+e(r.section)+': '+e(r.title)+'</a></li>').join('')+'</ul>';
if(!route){
 el('walk-intro').textContent='Выберите раздел и пройдите его фотомаршрут.';
 box.innerHTML='<nav class="walk-related" aria-label="Все фотопрогулки">'+navMarkup(Object.entries(walks))+'</nav>';
}else{
 document.title=route.title+' · Фотопрогулка «Успенского»';
 el('walk-kicker').textContent=route.eyebrow;
 el('walk-title').textContent=route.title;
 el('walk-intro').textContent=route.intro;
 const sectionLink='./?p='+encodeURIComponent(key);
 el('back-section').href=sectionLink;
 el('back-section').textContent='Вернуться в раздел';
 el('walk-section-title').href=sectionLink;
 el('walk-section-title').textContent=route.section;
 el('walk-main').dataset.section=key;
 related.hidden=false;
 related.innerHTML='<h2>Другие фотопрогулки</h2>'+navMarkup(Object.entries(walks).filter(([k])=>k!==key));
 box.innerHTML='<p class="walk-disclosure">Фото показывают реальные места, материалы или тематические примеры. Где кадр не относится к конкретному событию, это отмечено. Фотографии и записи самих событий открываются по ссылкам на источники.</p><div id="walk-stage" class="walk-stage" tabindex="0" role="group" aria-label="Фотопрогулка" aria-describedby="walk-controls-help"><figure id="walk-figure"><img id="walk-image" alt="" decoding="async" fetchpriority="high"><figcaption id="walk-credit"></figcaption></figure><div class="walk-note"><p id="walk-progress" class="eyebrow"></p><h2 id="walk-stop-title"></h2><p id="walk-caption"></p><ul id="walk-sources"></ul><div class="walk-controls"><button type="button" id="walk-back-step">← Назад</button><button type="button" id="walk-next-step">Далее →</button></div><p id="walk-controls-help" class="walk-key">На клавиатуре: Tab, затем ← и → для смены кадра. Home и End — первая и последняя остановки.</p><p id="walk-status" class="walk-announcement" role="status" aria-live="polite"></p></div></div><nav class="walk-chapters" aria-label="Остановки маршрута"><ul>'+route.stops.map((x,idx)=>'<li><a href="#'+e(x.id)+'" data-chapter="'+idx+'"><span>'+toTwo(idx+1)+'</span><span>'+e(x.title)+'</span></a></li>').join('')+'</ul></nav>';
 const stage=el('walk-stage'), back=el('walk-back-step'), next=el('walk-next-step'), img=el('walk-image');
 const chapters=[...box.querySelectorAll('[data-chapter]')];
 const fromHash=()=>Math.max(0,route.stops.findIndex(x=>'#'+x.id===location.hash));
 let idx=fromHash();
 function render(announce=false){
  const step=route.stops[idx], photo=photoFor(step.photo);
  el('walk-progress').textContent='Остановка '+toTwo(idx+1)+' / '+toTwo(route.stops.length);
  el('walk-stop-title').textContent=step.title;
  el('walk-caption').textContent=step.caption;
  el('walk-sources').innerHTML=step.references.map(x=>'<li>'+ext(x.label,x.url)+'</li>').join('');
  el('walk-figure').hidden=!photo;
  if(photo){
   img.alt=photo.alt;
   img.src=imagePath(photo);
   el('walk-credit').innerHTML=e(photo.context)+' '+ext('Оригинал: '+photo.by,photo.source)+' · '+ext(photo.license,photo.licenseUrl)+'. '+e(photo.modified||'Веб-копия.');
  }
  back.disabled=idx===0;next.disabled=idx===route.stops.length-1;
  chapters.forEach((a,i)=>i===idx?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  if(announce)el('walk-status').textContent='Остановка '+(idx+1)+' из '+route.stops.length+': '+step.title;
 }
 function choose(i,active){
  const newIdx=Math.min(route.stops.length-1,Math.max(0,i));
  if(newIdx===idx)return;
  idx=newIdx;
  history.pushState({route:key,idx},'', '#'+route.stops[idx].id);
  render(true);
  if(active===back && back.disabled)next.focus();
  if(active===next && next.disabled)back.focus();
 }
 back.onclick=()=>choose(idx-1,back);next.onclick=()=>choose(idx+1,next);
 for(const a of chapters)a.addEventListener('click',ev=>{
  if(ev.ctrlKey||ev.altKey||ev.shiftKey||ev.metaKey)return;
  ev.preventDefault();choose(Number(a.dataset.chapter),a);
 });
 const listen=ev=>{
  if(ev.ctrlKey||ev.altKey||ev.shiftKey||ev.metaKey)return;
  if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'||ev.key==='Home'||ev.key==='End'){
   ev.preventDefault();
   const i=ev.key==='Home'?0:ev.key==='End'?route.stops.length-1:idx+(ev.key==='ArrowRight'?1:-1);
   choose(i,document.activeElement);
  }
 };
 stage.addEventListener('keydown',listen);box.querySelector('.walk-chapters').addEventListener('keydown',listen);
 for(const name of ['popstate','hashchange'])addEventListener(name,()=>{
  const nextIdx=fromHash();if(nextIdx!==idx){idx=nextIdx;render(true);}
 });
 let opts={};try{opts=JSON.parse(localStorage.getItem('kic-a11y'))||{}}catch{}
 for(const [k,allowed] of Object.entries({size:['large','huge'],theme:['dark','light','blue'],font:['sans','serif'],space:['wide']}))if(allowed.includes(opts[k]))document.documentElement.classList.add(k+'-'+opts[k]);
 if(opts.motion)document.documentElement.classList.add('no-motion');
 if(opts.images)document.documentElement.classList.add('no-images');
 render();
}
