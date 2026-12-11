import {dayInKrasnoyarsk,upcoming,archive,forMonth} from './event-rules.js';
import {walks,photoFor,imagePath,walkPath} from './walk-data.js?v=7';
const main=document.querySelector('#main'), nav=document.querySelector('#nav'), footer=document.querySelector('#footer');
const url=new URL(location.href), q=url.searchParams;
const base=new URL('../',import.meta.url).pathname;
const web=(v)=>typeof v==='string' && v.startsWith('/') && !v.startsWith('//') && !v.startsWith(base) ? base+v.slice(1) : v;
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.documentElement.classList.contains('no-motion');
document.documentElement.dataset.material='ready';
let routes={
 center:{title:'Культурно-исторический центр',short:'О центре',image:'center', intro:'Народное искусство, история Красноярского края и ремёсла Сибири на берегу Енисея.',subs:{history:'История',contact:'Контакты',methods:'Методические сборники',gallery:'Галерея',month:'План мероприятий',news:'Новости центра'}},
 choir:{title:'Сибирский мужской хор',short:'Сибирский мужской хор',image:'choir',intro:'Мужская хоровая традиция: концерты, репертуар и записи выступлений.',subs:{about:'О коллективе',news:'Новости и события',media:'Медиаматериалы',booklet:'Буклет об участниках'}},
 lab:{title:'Инклюзивная творческая лаборатория',short:'Творческая лаборатория',image:'lab',intro:'Творческие практики и адаптированные занятия для людей с разными возможностями.',subs:{history:'История',documents:'Документы',accessibility:'Доступная среда',news:'Новости и события',partners:'Партнёры',gallery:'Галерея'}},
 festival:{title:'Фестиваль мужских хоров',short:'Фестиваль мужских хоров',image:'festival',intro:'Духовная, академическая и народная музыка в исполнении мужских коллективов.',subs:{archive:'Архив и выпуски',news:'Новости',documents:'Документы',media:'Медиаматериалы'}},
 events:{title:'Афиши',short:'Афиши',image:'events',intro:'Расписание мероприятий и открытый архив прошедших событий.',subs:{upcoming:'Предстоящие',archive:'Архив афиш'}}
};
let data={items:[],settings:{}}, localCms=false;
try{
 if(document.querySelector('meta[name=kic-static]'))throw new Error('static mode');
 const res=await fetch(web('/api/content'),{cache:'no-store'});if(!res.ok)throw new Error('api');
 data=await res.json();localCms=true;
}catch{
 try{const res=await fetch(web('/assets/content-snapshot.json'));if(!res.ok)throw new Error();data=await res.json()}catch{data={items:[],settings:{}}}
}
const items=Array.isArray(data.items)?data.items:[], s=data.settings??{};
const e=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]);
const safe=v=>typeof v==='string'&&(/^\/(?![\/\\])/.test(v)||/^https:\/\//i.test(v)||/^mailto:[^\s]+$/i.test(v)||/^tel:\+?[0-9]+$/i.test(v))?v:'';
const path=(key='',sub='',extra={})=>{let t=new URLSearchParams(extra);if(key)t.set('p',key);if(sub)t.set('sub',sub);return t.size?'/?'+t.toString():'/'};
const lk=(v,label,classes='')=>safe(v)?'<a '+(classes?'class="'+classes+'" ':'')+'href="'+e(web(v))+'">'+e(label)+'</a>':'';
const img=(v,alt,attrs='')=>safe(v)?'<img src="'+e(web(v))+'" alt="'+e(alt)+'" '+attrs+'>':'';
const art=key=>'/assets/content-'+(routes[key]?.image||'center')+'.svg';
const norm=v=>String(v??'').toLocaleLowerCase('ru').replaceAll('ё','е');
const fm=new Intl.DateTimeFormat('ru-RU',{dateStyle:'long',timeZone:'UTC'});
const fmt=v=>{if(!v)return '';const d=new Date(v+'T00:00:00Z');return Number.isNaN(+d)?String(v):fm.format(d)};
const label=(v,text)=>v?'<dt>'+e(text)+'</dt><dd>'+e(v)+'</dd>':'';
const official='https://фестивальмужскиххоров.рф/';
const visibleItems=items.filter(x=>q.get('demo')==='1'||!x.studyOnly);
const soup=(key,kind)=>visibleItems.filter(x=>(!key||x.section===key)&&(!kind||kind.includes(x.type)));
const p=q.get('p')||'home', sub=q.get('sub')||'', id=q.get('id')||'';
const detailItem=p==='item'&&items.find(x=>x.slug===id||x.id===id);
const section=detailItem?detailItem.section:p;
const crumbs=(key,name)=>'<p class="breadcrumbs">'+lk('/','Главная')+(key&&routes[key]&&name!==routes[key].title?' / '+lk(path(key),routes[key].title):'')+(name?' / '+e(name):'')+'</p>';
const subnav=(key,active)=>'<ul class="subnav">'+Object.entries(routes[key].subs).map(([v,n])=>'<li><a href="'+e(web(path(key,v)))+'"'+(active===v?' aria-current="page"':'')+'>'+e(n)+'</a></li>').join('')+'</ul>';
function title(name,strap,lead=''){return '<header class="heritage-title">'+(strap?'<p class="eyebrow">'+e(strap)+'</p>':'')+'<h1>'+e(name)+'</h1>'+(lead?'<p class="lead">'+e(lead)+'</p>':'')+'</header>'}
function body(text){return String(text??'').trim().split(/\n+/).filter(Boolean).map(x=>'<p>'+e(x)+'</p>').join('')}
function empty(text='В этом разделе пока нет опубликованных материалов.'){return '<p class="notice">'+e(text)+'</p>'}
function itemLink(x){return path('item','',{id:x.slug||x.id})}
function contextualPhoto(x){
 if(x.walkPhoto) return photoFor(x.walkPhoto);
 if(walks[x.section]&&(!x.image||x.image===art(x.section)))return photoFor(walks[x.section].cover);
 return null;
}
function attribution(photo,full=false){
 return (full?e(photo.context)+' ':'Фото для контекста · ')+lk(photo.source,'Оригинал: '+photo.by)+' · '+lk(photo.licenseUrl,photo.license)+'. '+e(photo.modified||'Веб-копия.');
}
function picturedItem(x,photo){
 return photo?img('/'+imagePath(photo),photo.alt,'loading="lazy" decoding="async"'):img(x.image||art(x.section),x.imageAlt||'','loading="lazy" decoding="async"');
}
function card(x,featured=false){
 const meta=x.type==='event'?fmt(x.startDate)+(x.startTime?' · '+x.startTime:''):x.date?fmt(x.date):x.category||'';
 const photo=contextualPhoto(x);
 return '<article class="card'+(featured?' card-feature':'')+'"><div class="card-image">'+picturedItem(x,photo)+'</div><div class="card-copy">'+(meta?'<p class="badge">'+e(meta)+'</p>':'')+'<h3>'+lk(itemLink(x),x.title)+'</h3>'+(x.summary?'<p>'+e(x.summary)+'</p>':'')+(x.venue?'<p class="card-venue">'+e(x.venue)+'</p>':'')+(photo?'<p class="card-credit"><small>'+attribution(photo)+'</small></p>':'')+'</div></article>';
}
const grid=(xs,featured=false)=>xs.length?'<div class="grid'+(featured&&xs.length>=3?' grid-editorial':'')+'">'+xs.map((x,i)=>card(x,featured&&i===0)).join('')+'</div>':empty();
const deptNav=()=>Object.entries(routes).map(([k,v])=>({key:k,title:v.title}));
let configuredMenu=Array.isArray(s.menu)?s.menu:[];
nav.innerHTML='<ul>'+deptNav().map(({key,title})=>'<li><a href="'+e(web(path(key)))+'"'+(section===key?' aria-current="true"':'')+'>'+e(configuredMenu.find(x=>x?.key===key)?.label||title)+'</a></li>').join('')+'</ul>';
let footerLinks=[['documents','Документы'],['center/contact','Контакты'],['lab/accessibility','Видеопаспорт доступности'],['center/month','План мероприятий на месяц'],['map','Карта сайта'],['privacy','Политика обработки данных']];
let partners=Array.isArray(s.partners)&&s.partners.length?s.partners:[
 {title:'ГЦНТ',url:'https://krasfolk.ru/'},{title:'ПРО.Культура.РФ',url:'https://pro.culture.ru/'},{title:'Культура24',url:'https://culture24.ru/'},{title:'Минкультуры РФ',url:'https://culture.gov.ru/'},{title:'Красноярская епархия',url:'https://kerpc.ru/'},{title:'Пушкинская карта',url:'https://www.culture.ru/pushkinskaya-karta'}];
const channels=Array.isArray(s.channels)&&s.channels.length?s.channels:[{title:'Официальное сообщество ВКонтакте',url:s.officialCommunity||'https://vk.com/kicuspensky'}];
footer.innerHTML='<div class="wrap"><div><h2>Успенский</h2><p>'+e(s.address||'Красноярск, ул. Лесная, 55а, строение 3')+'</p>'+channels.map(x=>lk(x?.url,x?.title)).join('<br>')+'</div><div><h3>Посетителям</h3><ul class="footer-list">'+footerLinks.map(([k,n])=>'<li>'+lk(path(...k.split('/')),n)+'</li>').join('')+'</ul></div><div><h3>Партнёры и проекты</h3><div id="partners-row" class="partners-row"></div></div></div><div class="wrap bottom">Учебный проект по закупке № 32616691351. Неофициальный сайт. · '+(localCms?lk('/admin.html','Администрирование'):'В этой онлайн-версии CMS отключена')+' · <button class="ghost" id="change-cookie" type="button">Настройки cookie</button></div>';
let partnerStart=0;
function showPartners(){
 const row=footer.querySelector('#partners-row'), view=partners.slice(partnerStart,partnerStart+3);
 row.innerHTML=view.map(x=>{const link=safe(x?.url);return link?'<a href="'+e(link)+'">'+(safe(x.image)?img(x.image,x.title):e(x.title))+'</a>':''}).join('')+(partners.length>3?'<button type="button" aria-label="Следующие ссылки партнёров">Далее</button>':'');
 row.querySelector('button')?.addEventListener('click',()=>{partnerStart=(partnerStart+3)%partners.length;showPartners();row.querySelector('button')?.focus()});
}showPartners();
const nt=document.querySelector('#nav-toggle');
function mobileMenu(open){nt.setAttribute('aria-expanded',String(open));nav.dataset.open=open?'yes':'no';}
nt.onclick=()=>mobileMenu(nt.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&nt.getAttribute('aria-expanded')==='true'){mobileMenu(false);nt.focus()}});
const dt=(name,text)=>'<p class="notice"><strong>'+e(name)+'</strong> '+e(text)+'</p>';
const chevron=(side='right')=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="'+(side==='left'?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const icons={
 center:'M3 19h18M6 19V9h12v10M9 9V7l3-3 3 3v2m-5 10v-4h4v4',
 choir:'M5 18V8m4 12V4m4 14V7m4 12V5m4 13v-7',
 lab:'M12 3v18M3 12h18M6 6l12 12M18 6L6 18m6-7l2 2-2 2-2-2z',
 festival:'M6 19V7l12-3v12M6 19c-3 0-3-3 0-3h1m11 0c-3 0-3-3 0-3h1',
 events:'M5 6h14v14H5zM5 10h14M8 3v5m8-5v5M9 14h6m-6 3h4'
};
const departmentIcons=(key)=>'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="'+icons[key]+'" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const subtitles={center:'История, ремёсла и галереи',choir:'Коллектив, концерты и записи',lab:'Творчество, открытое для всех',festival:'Певческая традиция и архив',events:'Календарь и архив событий'};
const showCredit=(c,record)=>{c.replaceChildren();if(safe(record.source)){const a=document.createElement('a');a.textContent=record.caption||'Источник';a.href=web(record.source);c.append(a)}else c.append(record.caption||'Иллюстрация');};
function showHome(){
 const legacy=(Array.isArray(s.heroSlides)?s.heroSlides:[]).filter(x=>safe(x?.image));
 const defaultSlides=[
  {
    "image": "/assets/uspensky-detail.jpg",
    "alt": "Белый храм Свято-Успенского монастыря под синим небом",
    "caption": "Свято-Успенский монастырь · MBH, CC BY-SA 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Uspensky_monastery_(Krasnoyarsk)_01.jpg"
  },
  {
    "image": "/assets/uspensky-monastery.jpg",
    "alt": "Небольшое сооружение у белой стены монастыря",
    "caption": "Деталь монастырского ансамбля · MBH, CC BY-SA 4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Uspensky_monastery_(Krasnoyarsk)_02.jpg"
  },
  {
    "image": "/assets/content-lab.svg",
    "alt": "Цветовой орнамент",
    "caption": "Ремесло и творчество · учебная иллюстрация"
  }
];
 const slides=(legacy.length?legacy:defaultSlides).slice(0,15);
 const branding=[['Министерство культуры Красноярского края',s.ministryLogo],['Край высокой культуры',s.regionLogo],[s.yearLabel||String(new Date().getFullYear()),s.yearLogo],['ГЦНТ Красноярского края',s.gcntLogo]];
 main.classList.add('home-main');
 main.innerHTML='<div class="wrap"><section class="hero editorial-hero" aria-roledescription="слайдер" aria-label="Галерея центра">'+
  '<div class="hero-text"><div class="hero-location"><span aria-hidden="true"></span> Красноярск · На берегу Енисея</div><h1><span>Культурно-исторический центр</span><strong class="shimmer">Успенский</strong></h1><p class="hero-lede">'+e(s.heroDescription||s.homeIntro||'Здесь история Красноярского края звучит в песнях, видна в орнаментах и продолжается в руках мастеров.')+'</p><div class="hero-links">'+lk(path('center','history'),'История центра','button editorial-primary')+lk(path('center','contact'),'Как добраться','editorial-text-link')+'</div></div>'+
  '<figure class="hero-figure"><div class="hero-window"><img class="hero-photo" alt="" fetchpriority="high" decoding="async" width="1280" height="960"><span class="photo-plate">УСПЕНСКИЙ АНСАМБЛЬ</span></div>'+
  '<figcaption class="slider-bar"><div class="photo-caption"><span class="slide-count"></span><span class="caption" aria-live="polite"></span></div><div class="actions slide-actions"><button type="button" id="slide-prev" aria-label="Предыдущий кадр">'+chevron('left')+'</button><button type="button" id="slide-next" aria-label="Следующий кадр">'+chevron()+'</button></div></figcaption></figure>'+
  '</section><div class="brands editorial-brands" aria-label="Организации и проекты">'+branding.map(([n,v],i)=>{let inside=safe(v)?img(v,n,'width="66"'):'<span>'+e(n)+'</span>';return '<span class="brand-slot">'+(i===3?'<a href="https://krasfolk.ru/">'+inside+'</a>':inside)+'</span>'}).join('')+'</div>'+
  '<section class="department-section" aria-labelledby="department-title"><div class="department-head"><div><p class="eyebrow">Навигация по центру</p><h2 id="department-title">Откройте Успенский</h2></div><p>Пять разделов о месте, людях и живой традиции.</p></div><ul class="home-paths">'+deptNav().map(({key,title})=>'<li><a href="'+e(web(path(key)))+'">'+departmentIcons(key)+'<b>'+e(title)+'</b><small>'+e(subtitles[key])+'</small><span class="depart-chevron">'+chevron()+'</span></a></li>').join('')+'</ul></section></div>';
 let idx=0,wanted=0,seq=0;const photo=main.querySelector('.hero-photo'), cap=main.querySelector('.caption'), count=main.querySelector('.slide-count');
 const show=(position,animate=false)=>{idx=position;const x=slides[idx];photo.src=web(x.image);photo.alt=x.alt||'';count.textContent=String(idx+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');main.querySelector('.photo-plate').textContent=idx===0?'УСПЕНСКИЙ АНСАМБЛЬ':'ГАЛЕРЕЯ ЦЕНТРА';showCredit(cap,x);if(animate&&motion())photo.animate([{opacity:.55},{opacity:1}],{duration:280,easing:'ease-out'});};
 show(0);
 async function step(delta){wanted=(wanted+delta+slides.length)%slides.length;const next=wanted,ticket=++seq,picture=new Image();picture.src=web(slides[next].image);try{await picture.decode()}catch{}if(ticket===seq)show(next,true);}
 main.querySelector('#slide-prev').onclick=()=>step(-1);
 main.querySelector('#slide-next').onclick=()=>step(1);
 if(slides.length===1)main.querySelector('.slide-actions').hidden=true;
}
function walkFeature(key,chapters=true){
 const w=walks[key],photo=photoFor(w.cover),href='/'+walkPath(key);
 return '<section aria-labelledby="features-'+e(key)+'" class="walk-feature"><figure><a class="walk-feature-photo" href="'+e(web(href))+'" aria-label="'+e('Открыть фотопрогулку: '+w.title)+'">'+img('/'+imagePath(photo),photo.alt,'loading="lazy" decoding="async"')+'</a><figcaption>'+attribution(photo,true)+'</figcaption></figure>'+
 '<div class="walk-feature-copy"><p class="eyebrow">'+e(w.eyebrow)+'</p><h2 id="features-'+e(key)+'">'+e(w.title)+'</h2><p>'+e(w.brief)+'</p><p><strong>'+e(w.stops.length+' остановки')+'</strong> · фотографии, пояснения и ссылки на исходные публикации</p><div>'+lk(href,'Открыть фотопрогулку','button')+lk(w.main.url,w.main.label,'walk-quiet-link')+'</div></div></section>'+
 (chapters?'<ul class="walk-brief" aria-label="Остановки фотопрогулки">'+w.stops.map(x=>'<li><h3>'+lk(href+'#'+x.id,x.title)+'</h3><p>'+e(x.caption)+'</p></li>').join('')+'</ul>':'');
}
function sectionLanding(key){
 const r=routes[key], record=soup(key,['page'])[0];
 if(walks[key])return title(r.title,key==='festival'?'Хоровая культура':'КИЦ «Успенский»',r.intro)+subnav(key,'')+walkFeature(key)+(key!=='festival'&&record?'<div class="prose section-record">'+body(record.body)+(record.url?lk(record.url,'Источник сведений'):'')+'</div>':'');
 return title(r.title,key==='festival'?'Хоровая культура':'КИЦ «Успенский»',r.intro)+subnav(key,'')+
  '<div class="section-spread"><div class="prose">'+body(record?.body||r.intro)+(record?.url?lk(record.url,'Источник сведений'):'')+'</div>'+
  '<figure class="section-image">'+img(key==='center'?'/assets/uspensky-detail.jpg':art(key),key==='center'?'Свято-Успенский монастырь':'Авторская тематическая иллюстрация')+(key==='center'?'<figcaption>'+lk('https://commons.wikimedia.org/wiki/File:Uspensky_monastery_(Krasnoyarsk)_01.jpg','MBH · CC BY-SA 4.0')+'</figcaption>':'')+'</figure></div>'+
  (key==='center'?tourBlock(false):'')+(key==='festival'?'<p class="notice">Демонстрационный раздел. Полный перенос архива и форм возможен с исходной выгрузкой и доступами заказчика.</p>'+lk(official,'Официальный сайт фестиваля','button'):'');
}
function listSection(key,type){
 const map={news:['news'],media:['audio','video','album','gallery'],gallery:['album','gallery'],documents:['document','archive'],methods:['document','collection'],booklet:['document'],partners:['partner']};
 let xs=soup(key,map[type]);
 if(!xs.length&&type==='gallery'){
  let pics=key==='center'?
   [{image:'/assets/uspensky-detail.jpg',alt:'Белый храм Свято-Успенского монастыря',license:'MBH · CC BY-SA 4.0',source:'https://commons.wikimedia.org/wiki/File:Uspensky_monastery_(Krasnoyarsk)_01.jpg'},{image:'/assets/uspensky-monastery.jpg',alt:'Деталь ансамбля у белой стены монастыря',license:'MBH · CC BY-SA 4.0',source:'https://commons.wikimedia.org/wiki/File:Uspensky_monastery_(Krasnoyarsk)_02.jpg'}]:
   (walks[key]?.stops||[]).map(x=>photoFor(x.photo)).filter(Boolean).map(photo=>({image:'/'+imagePath(photo),alt:photo.alt,license:photo.by+' · '+photo.license,source:photo.source,photo}));
  return pics.length?'<p class="lead">'+(key==='center'?'Два вида на монастырский ансамбль, на территории которого находится центр.':'Фотографии мест и тематические примеры; подлинные репортажи доступны у источников.')+'</p>'+gallery(pics):empty('Галерея пока не опубликована.');
 }
 if(!xs.length&&type==='methods')return '<div class="panel"><h2>Методические материалы</h2><p>Открытые материалы центра и его лаборатории можно посмотреть в тематическом каталоге. В этой версии нет полной архивной выгрузки методических сборников.</p>'+lk(path('lab','documents'),'Документы творческой лаборатории','button')+' '+lk('https://uspensky.krasfolk.ru/','Официальный сайт центра')+'</div>';
 if(!xs.length&&key==='festival'&&type==='documents')return '<div class="panel"><h2>Документы фестиваля</h2><p>Положения, условия участия и обновления программы следует проверять у организаторов. На учебном сайте заявки не принимаются.</p>'+lk(official,'Официальный сайт фестиваля','button')+' '+lk('https://xn--80adbjhjdphkzazegjwj6aa3l.xn--p1ai/news','Новости и выпуски')+'</div>';
 if(!xs.length&&['documents','booklet'].includes(type))return empty('Самостоятельные документы для этого раздела не опубликованы. Проверьте перечень у организатора.');
 if(type==='partners')return xs.length?grid(xs):'<p>Официальный источник информации о партнёрах: '+lk(s.officialCommunity||'https://vk.com/kicuspensky','сообщество центра')+'. Материалы для публикации не передавались.</p>';
 return grid(xs);
}
function visit(){
 const phone=s.phone||'+7 (391) 299-10-02';
 return '<div class="contact-grid"><div class="panel"><h2>Связаться с центром</h2><dl class="meta">'+label(s.address||'Красноярск, ул. Лесная, 55а, строение 3','Адрес')+label('28 августа 2016 года','Дата открытия')+label(s.hours||'Уточняйте в официальном сообществе','Режим работы')+'<dt>Справки</dt><dd>'+lk('tel:'+phone.replace(/[^\d+]/g,''),phone)+'</dd><dt>ГЦНТ</dt><dd>'+lk('mailto:gcnt@krasfolk.ru','gcnt@krasfolk.ru')+'</dd></dl>'+lk(s.officialCommunity,'Официальное сообщество','button')+'</div><div class="panel"><h2>Как добраться</h2><p>Центр находится в посёлке Удачном, на территории Свято-Успенского монастыря.</p><iframe class="map-grid" loading="lazy" title="Интерактивная карта: улица Лесная, Красноярск" src="https://yandex.ru/map-widget/v1/?text=%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%8F%D1%80%D1%81%D0%BA%2C%20%D0%9B%D0%B5%D1%81%D0%BD%D0%B0%D1%8F%2055%D0%B0"></iframe><p>'+lk('https://yandex.ru/maps/?text='+encodeURIComponent('Красноярск, Лесная 55а, строение 3'),'Открыть карту отдельно')+'</p></div></div><h2>Структура учреждения</h2><p>КИЦ «Успенский» — подразделение ГЦНТ Красноярского края. Служебные контакты сотрудников публикуются после передачи учреждением.</p>';
}
function tourBlock(embed=true){
 const cards=[
  {kind:'Реальные фотографии',title:'Фотопрогулка',copy:'Шесть остановок, четыре снимка монастырского ансамбля и заметки об истории места.',art:'/assets/tour-grounds.webp',alt:'Келейный корпус монастыря на реальном осеннем фото',href:'/tour.html',cta:'Открыть фотомаршрут',credit:'Фотография: FelixSummer · CC BY-SA 4.0'},
  {kind:'Учебная реконструкция',title:'Прогулка 360°',copy:'Двор, притвор и зал. Три сгенерированные сцены; это не съёмка монастыря.',art:'/assets/sphere-court.webp',alt:'Сгенерированная сцена монастырского двора',href:'/360.html',cta:'Начать прогулку 360°',credit:'Сгенерированная панорама'}
 ];
 return '<section class="heritage-gateway" aria-labelledby="journey-title"><div class="heritage-gateway-title"><p class="eyebrow">Два маршрута</p><h2 id="journey-title">Прогулка по «Успенскому»</h2><p>Рассмотрите архитектуру места в реальных кадрах или пройдите учебный маршрут со свободным обзором.</p></div><div class="heritage-journeys">'+cards.map(x=>'<article class="heritage-journey">'+img(x.art,x.alt,'loading="lazy" decoding="async"')+'<div><p class="eyebrow">'+e(x.kind)+'</p><h3>'+e(x.title)+'</h3><p>'+e(x.copy)+'</p><p><small>'+e(x.credit)+'</small></p>'+lk(x.href,x.cta,'button')+'</div></article>').join('')+'</div>'+(embed?'<details class="heritage-tour-embed"><summary>Фотомаршрут на этой странице</summary><iframe class="media-frame tour" title="Фотопрогулка по «Успенскому»" src="'+e(web('/tour.html'))+'" loading="lazy"></iframe></details>':'')+'</section>';
}
const publicEvents=visibleItems.filter(x=>q.get('demo')==='1'||!String(x.id).startsWith('seed-demo-'));
const statusDate=key=>key==='archive'?archive(publicEvents):upcoming(publicEvents);
const eventGrid=(xs,view)=>{if(view!=='archive'||!xs.length)return grid(xs,true);const groups=Object.groupBy?Object.groupBy(xs,x=>(x.startDate||'').slice(0,4)):xs.reduce((a,x)=>((a[(x.startDate||'').slice(0,4)]??=[]).push(x),a),{});return Object.keys(groups).sort().reverse().map(y=>'<section class="archive-year"><h2>'+e(y||'Без даты')+'</h2>'+grid(groups[y])+'</section>').join('')};
function showEvents(view){
 const collection=statusDate(view);
 const a=view==='archive'?'Архив афиш':'Предстоящие мероприятия';
 return title(a,'Афиша КИЦ',view==='archive'?'Завершённые события сохраняются вместе со страницами и описаниями.':'Карточки из открытых источников; актуальность и условия участия уточняйте у организатора. Запись на этом учебном сайте не ведётся.')+
  subnav('events',view==='archive'?'archive':'upcoming')+walkFeature('events',false)+
  (collection.length?'':'<p class="notice">Сейчас нет подтверждённых предстоящих событий в опубликованной выборке. '+lk('https://uspensky.krasfolk.ru/','Уточнить актуальную афишу у центра')+'.</p>')+'<div class="filters"><label>Найти мероприятие<input type="search" id="event-find" placeholder="Название или место"></label><label>Категория<select id="event-category"><option value="">Все категории</option>'+[...new Set(collection.map(x=>x.category).filter(Boolean))].sort().map(v=>'<option>'+e(v)+'</option>').join('')+'</select></label></div><p id="event-count" role="status"></p><div id="event-results">'+eventGrid(collection,view)+'</div>';
}
function bindEvents(){
 const find=main.querySelector('#event-find'), cat=main.querySelector('#event-category'), out=main.querySelector('#event-results');
 if(!find)return;const base=statusDate(sub);
 const change=()=>{let got=base.filter(x=>(!cat.value||cat.value===x.category)&&norm([x.title,x.summary,x.venue].join(' ')).includes(norm(find.value.trim())));main.querySelector('#event-count').textContent='Найдено: '+got.length;out.innerHTML=eventGrid(got,sub)};
 find.oninput=change;cat.onchange=change;change();
}
function month(){
 let month=q.get('month')||dayInKrasnoyarsk().slice(0,7);if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))month=dayInKrasnoyarsk().slice(0,7);
 const rows=forMonth(publicEvents,month);
 return '<form method="get" class="filters"><input type="hidden" name="p" value="center"><input type="hidden" name="sub" value="month"><label>Месяц<input type="month" name="month" value="'+e(month)+'" required></label><button>Показать план</button></form>'+
  (rows.length?'<table class="events-table"><thead><tr><th>Дата и время</th><th>Мероприятие</th><th>Место</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+e(fmt(x.startDate))+(x.startTime?' '+e(x.startTime):'')+'</td><td>'+lk(itemLink(x),x.title)+'</td><td>'+e(x.venue||'Уточняется')+'</td></tr>').join('')+'</tbody></table>':empty('На выбранный месяц нет опубликованных мероприятий.'))+
  (safe(s.monthPdf)?lk(s.monthPdf,'Открыть пример PDF-плана','button')+' '+download(s.monthPdf,'Скачать пример PDF-плана'):'<p>Официальный PDF-план не предоставлен.</p>');
}
function gallery(pics){
 const list=pics.filter(x=>safe(x.image));
 photos=list;
 return '<div class="grid gallery-editorial">'+list.map((x,i)=>'<div class="card photo-card"><button class="photo-button" type="button" data-photo="'+i+'" aria-label="Увеличить изображение '+(i+1)+'">'+img(x.image,x.alt||'')+'</button><p>'+e(x.alt||'Иллюстрация')+(x.photo?'<small>'+attribution(x.photo,true)+'</small>':x.license?'<small>'+lk(x.source,x.license)+'</small>':'')+'</p></div>').join('')+'</div>';
}
const download=(v,n)=>safe(v)?'<a class="button ghost" href="'+e(web(v))+'" download="'+e(v.startsWith('/')?v.split('/').pop():'')+'">'+e(n)+'</a>':'';
function detail(x){
 const kind=x.type, content=safe(x.url), document=['document','collection','archive'].includes(kind), pdf=content&&/\.pdf(?:[?#]|$)/i.test(content);
 let header=title(x.title,routes[x.section]?.title,x.summary);
 let extra='';
 if(kind==='event'){
  extra='<dl class="meta">'+label(fmt(x.startDate)+(x.startTime?' · '+x.startTime:''),'Начало')+
   label(x.endDate||x.endTime?((fmt(x.endDate||x.startDate))+(x.endTime?' · '+x.endTime:'')):'','Окончание')+
   label(x.venue,'Место')+label(x.age,'Возраст')+label(x.price,'Стоимость')+label(x.terms,'Условия')+'</dl>'+
   (x.pushkin?'<p class="badge">Пушкинская карта</p>':'')+
   (content?lk(content,x.ticketUrl||x.registrationUrl?'Билеты и регистрация':'Источник или страница мероприятия','button'):'');
 }else if(document&&pdf){
  extra='<div class="actions">'+lk(content,'Открыть PDF','button')+download(content,'Скачать PDF')+'</div><p>Если предварительный просмотр недоступен, откройте PDF отдельно.</p><iframe loading="lazy" class="media-frame" title="Предварительный просмотр PDF" src="'+e(web(content))+'"></iframe>';
 }else if(kind==='audio'&&content){
  extra='<audio controls preload="metadata" src="'+e(web(content))+'">Прослушивание не поддерживается.</audio>'+lk(content,'Открыть аудиофайл');
 }else if(kind==='video'&&content){
  extra=/\.(?:mp4|webm)(?:[?#]|$)/i.test(content)?'<video controls preload="metadata" src="'+e(web(content))+'"></video>':lk(content,'Смотреть на сайте источника','button');
 }else if(['album','gallery'].includes(kind)){
  const pics=Array.isArray(x.files)?x.files.map(y=>typeof y==='string'?{image:y,alt:x.title}:{image:y.image||y.url,alt:y.alt||x.title}):[{image:x.image||art(x.section),alt:x.imageAlt||'Учебная иллюстрация'}];
  extra=gallery(pics)+lk(content,'Открыть исходную публикацию','button');
 }else extra=lk(content,'Источник материала','button');
 const eventAction=kind==='event'?safe(x.ticketUrl||x.registrationUrl):'',photo=contextualPhoto(x);
 return header+(!['album','gallery'].includes(kind)&&(x.image||photo)?(photo?'<figure class="detail-context-photo">'+picturedItem(x,photo)+'<figcaption>'+attribution(photo,true)+'</figcaption></figure>':img(x.image,x.imageAlt||'','class="cover"')):'')+
  '<div class="prose">'+body(x.body)+extra+(eventAction?lk(eventAction,'Билеты или регистрация','button'):'')+'</div>';
}
function siteMap(){return '<ul class="list">'+Object.entries(routes).map(([k,v])=>'<li>'+lk(path(k),v.title)+'<ul class="list">'+Object.entries(v.subs).map(([slug,name])=>'<li>'+lk(path(k,slug),name)+'</li>').join('')+'</ul></li>').join('')+footerLinks.filter(([k])=>!k.includes('/')&&k!=='map').map(([k,n])=>'<li>'+lk(path(k),n)+'</li>').join('')+'<li>'+lk('/tour.html','Фотомаршрут: реальные фотографии')+'</li><li>'+lk('/360.html','Прогулка 360°: учебная реконструкция')+'</li>'+Object.entries(walks).map(([k,w])=>'<li>'+lk('/'+walkPath(k),'Фотопрогулка: '+w.section)+'</li>').join('')+'</ul>'}
let photos=[];
function render(){
 if(p==='home'){showHome();return;}
 let html='', key=routes[p]?p:'', name='', narrow=false;
 if(p==='item'&&detailItem){name=detailItem.title;key=detailItem.section;narrow=true;html=detail(detailItem)}
 else if(p==='events'&&(!sub||routes.events.subs[sub])){name='Афиши';html=showEvents(sub)}
 else if(key&&!sub){name=routes[key].title;html=sectionLanding(key)}
 else if(key&&routes[key].subs[sub]){
  name=routes[key].subs[sub];
  let content='';
  if(key==='center'&&sub==='contact')content=visit();
  else if(key==='center'&&sub==='month')content=month();
  else if(key==='center'&&sub==='history'){let x=soup(key,['page'])[0];content='<div class="prose">'+body(x?.body||routes[key].intro)+(x?.url?lk(x.url,'История центра: источник'):'')+'</div>'+tourBlock()}
  else if((key==='choir'&&sub==='about')||(key==='lab'&&sub==='history')){let x=soup(key,['page'])[0];content=walkFeature(key,false)+'<div class="prose">'+body(x?.body||routes[key].intro)+lk(x?.url,'Источник сведений')+'<p>Сотрудничество и контакты: '+lk(s.officialCommunity,'официальное сообщество центра')+'.</p></div>'}
  else if(key==='lab'&&sub==='accessibility')content='<div class="panel"><h2>Доступная среда и оборудование</h2><p>В презентации лаборатории есть фотографии доступной среды и оборудования. Перед визитом уточните доступность нужного зала и условия сопровождения.</p>'+lk('https://pl9.ru/docs/RUMC/meropr/2026/2/2.pdf#page=9','Доступная среда: фото и описание','button')+' '+lk('https://pl9.ru/docs/RUMC/meropr/2026/2/2.pdf#page=10','Фотографии оборудования')+(safe(s.accessVideo)?'<p>'+lk(s.accessVideo,'Открыть видеопаспорт','button')+'</p>':'<p>Отдельный официальный видеопаспорт здесь не размещён.</p>')+'<p>'+lk(path('center','contact'),'Как связаться с центром')+'</p></div>';
  else if(key==='festival'&&sub==='archive')content=walkFeature('festival',false)+'<div class="festival-accent"><h2>Архив выпусков фестиваля</h2><ul class="list"><li>'+lk('https://kerpc.ru/news/sobytiya/120688','Первый фестиваль: публикация 2022 года')+'</li><li>'+lk('https://kerpc.ru/news/sobytiya/180255','Гала-концерты: публикация 2025 года')+'</li></ul>'+lk(official,'Официальный архив','button')+'</div>'+grid(soup('festival',['news','event','document','album']));
  else if(key==='lab'&&sub==='gallery')content=walkFeature('lab',false)+listSection('lab','gallery')+'<p>'+lk('https://pl9.ru/docs/RUMC/meropr/2026/2/2.pdf#page=12','Подлинные кадры участников и занятий в публичном отчёте')+'</p>';
  else if(key==='lab'&&sub==='documents')content='<div class="panel"><h2>Документы лаборатории</h2><p>В официальной презентации приведены реквизиты приказов об открытии лаборатории от 31 января 2022 года: ГЦНТ № 22 и министерство культуры края № 76пр.</p>'+lk('https://pl9.ru/docs/RUMC/meropr/2026/2/2.pdf#page=5','Сведения об открытии и реквизиты приказов','button')+'</div>'+listSection(key,sub);
  else if(key==='choir'&&sub==='booklet')content='<div class="panel"><h2>О коллективе и программе</h2><p>В открытом доступе есть карточка Сибирского мужского хора и архив концертных программ. Отдельный буклет об участниках сюда не загружен.</p>'+lk('https://zaryadyehall.ru/performer-4187/','Карточка артиста в Зале Зарядье','button')+' '+lk('https://www.culture.ru/live/movies/87743/sibirskii-muzhskoi-khor-geroyam-velikoi-pobedy','Запись концерта на «Культура.РФ»')+'</div>';
  else if((key==='choir'||key==='festival')&&sub==='media')content=walkFeature(key,false)+listSection(key,sub);
  else content=listSection(key,sub);
  html=title(name,routes[key].title)+subnav(key,sub)+content;
 }else if(p==='documents'){
  name='Документы';let list=soup('', ['document','collection','archive']);html=title(name,'Публичный архив','Сборники, публикации и материалы из открытых источников.')+grid(list);
 }else if(p==='map'){name='Карта сайта';html=title(name,'Навигация')+siteMap()}
 else if(p==='privacy'){name='Политика обработки данных';html=title(name,'Учебный проект')+'<div class="detail prose"><p>Сайт не принимает заявки, платежи и персональные данные посетителей. Выбранные настройки доступности и cookie хранятся на вашем устройстве. В версии с локальной CMS учебные материалы хранятся на вашем компьютере.</p><p>Статистика не подключена. Внешние ссылки, включая карту и медиаматериалы, открывают ресурсы с собственными правилами.</p><p>Этот текст описывает учебный стенд и не заменяет политику учреждения.</p></div>'}
 else{name='Страница не найдена';html=title(name,'404','Ссылка могла измениться либо материал снят с публикации.')+lk('/','Вернуться на главную','button');}
 document.title=name+' • КИЦ «Успенский»';document.querySelector('meta[property="og:title"]').content=document.title;
 main.dataset.section=key||'utility';main.innerHTML='<div class="wrap inner '+(narrow?'detail':'')+'">'+crumbs(key,name)+html+'</div>';
 bindEvents();
}
render();
const dlg=document.querySelector('#gallery-dialog');let photoIndex=0, opener=null;
const renderPhoto=()=>{const x=photos[photoIndex];if(!x)return;dlg.querySelector('img').src=web(x.image);dlg.querySelector('img').alt=x.alt||'';dlg.querySelector('p').textContent=(photoIndex+1)+' / '+photos.length+' · '+(x.alt||'');};
main.addEventListener('click',ev=>{let b=ev.target.closest('[data-photo]');if(!b)return;photoIndex=Number(b.dataset.photo);opener=b;renderPhoto();dlg.showModal()});
dlg.querySelector('[data-close]').onclick=()=>dlg.close();
const photoShift=step=>{if(!photos.length)return;photoIndex=(photoIndex+photos.length+step)%photos.length;renderPhoto()};
dlg.querySelector('[data-prev]').onclick=()=>photoShift(-1);dlg.querySelector('[data-next]').onclick=()=>photoShift(1);
dlg.onkeydown=ev=>{if(ev.key==='ArrowLeft')photoShift(-1);if(ev.key==='ArrowRight')photoShift(1)};
dlg.onclose=()=>opener?.focus();
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
const ax=document.querySelector('#a11y'), axButton=document.querySelector('#access');
axButton.onclick=()=>{ax.hidden=!ax.hidden;axButton.setAttribute('aria-expanded',!ax.hidden);if(!ax.hidden)document.querySelector('#type-size').focus()};
const preferences=read('kic-a11y',{}), opts={size:['large','huge'],theme:['dark','light','blue'],font:['sans','serif'],space:['wide']};
for(const [k,allowed] of Object.entries(opts)){
 const f=document.querySelector('#type-'+k);f.value=allowed.includes(preferences[k])?preferences[k]:'';
 f.onchange=()=>{preferences[k]=f.value;apply()};
}
const mx=document.querySelector('#type-motion');mx.checked=!!preferences.motion;mx.onchange=()=>{preferences.motion=mx.checked;apply()};
const ix=document.querySelector('#type-images');ix.checked=!!preferences.images;ix.onchange=()=>{preferences.images=ix.checked;apply()};
function apply(){for(const [k,vs] of Object.entries(opts))for(const v of vs)document.documentElement.classList.toggle(k+'-'+v,preferences[k]===v);document.documentElement.classList.toggle('no-images',!!preferences.images);document.documentElement.classList.toggle('no-motion',!!preferences.motion);save('kic-a11y',preferences)}apply();
document.querySelector('#reset-access').onclick=()=>{for(const k of Object.keys(opts)){preferences[k]='';document.querySelector('#type-'+k).value=''}preferences.images=false;ix.checked=false;preferences.motion=false;mx.checked=false;apply()};
const cookie=document.querySelector('#cookie');cookie.hidden=!!read('kic-consent',null);
function consent(v){save('kic-consent',v);const reopen=document.activeElement?.closest('#cookie');cookie.hidden=true;if(reopen)document.querySelector('#change-cookie').focus()}
document.querySelector('#cookie-no').onclick=()=>consent('necessary');document.querySelector('#cookie-yes').onclick=()=>consent('analytics');
document.querySelector('#change-cookie').onclick=()=>{cookie.hidden=false;document.querySelector('#cookie-no').focus()};
