(() => {
'use strict';
const byId=id=>document.getElementById(id);
const view=byId('view'), mainCanvas=byId('pano'), cpuCanvas=byId('cpu'), overlay=byId('blend'), poster=byId('poster'), root=byId('route'), marks=byId('marks'), msg=byId('status'), detail=byId('detail');
const experience=view.closest('.experience'), fullButton=byId('full');
const R=Math.PI/180, TAU=2*Math.PI, clamp=(n,min,max)=>Math.min(max,Math.max(min,n)), wrap=n=>((n+Math.PI)%TAU+TAU)%TAU-Math.PI;
const infos=[
 {id:'court',title:'Монастырский двор',note:'Белый фасад и вход',body:'Во дворе обрати внимание на белые арки, деревянный портал и силуэт главы. Стрелка у дверей ведёт в притвор.',photo:'entrance', alt:'Сгенерированный вид монастырского двора и входа в храм', next:'Войти в храм', info:[-25,5], links:[[1,0,-13]]},
 {id:'entry',title:'Притвор',note:'Первая арка',body:'Притвор — пространство между входом и основным залом. За аркой впереди виден иконостас. Выйти обратно можно задней стрелкой или кнопкой «Назад».',photo:'temple',alt:'Сгенерированный притвор с аркой в основной зал',next:'В основной зал',info:[29,-2],links:[[2,0,-12],[0,-160,-12]]},
 {id:'nave',title:'Основной зал',note:'Иконостас и свод',body:'Подними обзор, чтобы рассмотреть свод, или приблизь иконостас. Цвета, свет и детали этого интерьера придуманы для учебной версии.',photo:'temple',alt:'Сгенерированный основной зал с иконостасом',info:[22,8],links:[[1,176,-12]]}
];
const imageCache=[];
const load=i=>imageCache[i] ||= new Promise((ok,fail)=>{
 const image=new Image();image.onload=()=>ok(image);image.onerror=()=>{imageCache[i]=null;fail(new Error('image'))};image.src='assets/sphere-'+infos[i].id+'.webp';
});
function gpu(){
 const gl=mainCanvas.getContext('webgl',{alpha:false, antialias:false,preserveDrawingBuffer:true});if(!gl) return null;
 const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('shader');return s};
 const p=gl.createProgram();
 gl.attachShader(p,shader(gl.VERTEX_SHADER,'attribute vec2 a; varying vec2 uv;void main(){uv=a;gl_Position=vec4(a,0.,1.);}'));
 gl.attachShader(p,shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 uv;uniform sampler2D image;uniform vec3 f,r,u;uniform vec2 k;void main(){vec3 v=normalize(f+r*uv.x*k.x+u*uv.y*k.y);float a=atan(v.x,v.z);float b=asin(clamp(v.y,-1.,1.));gl_FragColor=texture2D(image,vec2(fract(.5+a/6.28318530718),clamp(.5-b/3.14159265359,0.,1.)));}`));
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('shader-link');
 gl.useProgram(p);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
 for(const x of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,x,gl.CLAMP_TO_EDGE);
 for(const x of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,x,gl.LINEAR);
 const U={};for(const x of ['image','f','r','u','k'])U[x]=gl.getUniformLocation(p,x);
 gl.uniform1i(U.image,0);
 return {el:mainCanvas, image(im){gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)},
 draw(w,h,c,x,y){const scale=Math.min(1.6,devicePixelRatio||1);w=Math.max(1,Math.round(w*scale));h=Math.max(1,Math.round(h*scale));
 if(mainCanvas.width!==w||mainCanvas.height!==h){mainCanvas.width=w;mainCanvas.height=h}
 gl.viewport(0,0,w,h);for(const n of ['f','r','u'])gl.uniform3fv(U[n],c[n]);gl.uniform2f(U.k,x,y);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}};
}
function cpu(){
 const ctx=cpuCanvas.getContext('2d',{alpha:false});if(!ctx)return null;
 const src=document.createElement('canvas'),source=src.getContext('2d',{willReadFrequently:true});if(!source)return null;
 let pixels,sw,sh,frame;
 return {el:cpuCanvas,image(im){sw=im.naturalWidth;sh=im.naturalHeight;src.width=sw;src.height=sh;source.drawImage(im,0,0);pixels=source.getImageData(0,0,sw,sh).data},
 draw(w,h,c,tx,ty){
 const scale=Math.min(1,360/w,205/h);w=Math.max(1,Math.round(w*scale));h=Math.max(1,Math.round(h*scale));
 if(cpuCanvas.width!==w||cpuCanvas.height!==h||!frame){cpuCanvas.width=w;cpuCanvas.height=h;frame=ctx.createImageData(w,h)}
 const {f,r,u}=c,out=frame.data;
 for(let j=0;j<h;j++){const v=(1-2*(j+.5)/h)*ty, a=f[0]+u[0]*v,b=f[1]+u[1]*v,d=f[2]+u[2]*v;
 for(let i=0;i<w;i++){const k=(2*(i+.5)/w-1)*tx, x=a+r[0]*k,y=b+r[1]*k,z=d+r[2]*k;
 const ux=(Math.floor((.5+Math.atan2(x,z)/TAU)*sw)+sw)%sw, uy=clamp(Math.floor((.5-Math.atan2(y,Math.hypot(x,z))/Math.PI)*sh),0,sh-1);
 const si=(uy*sw+ux)*4,at=(j*w+i)*4;out[at]=pixels[si];out[at+1]=pixels[si+1];out[at+2]=pixels[si+2];out[at+3]=255}}
 ctx.putImageData(frame,0,0);
 }};
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function lessMotion(){if(reduced.matches)return true;try{return JSON.parse(localStorage.getItem('kic-a11y')||'null')?.motion===true}catch{return false}}
let render=null, active=-1, loaded=null, run=0, pending=-1, blendAnim=null, frame=0, busy=false, yaw=0,pitch=0,fov=68, tyaw=0,tpitch=0,tfov=68, markerList=[],point=null,oldMarker=null,visible=true;
try{render=gpu()}catch{}
if(!render)try{render=cpu()}catch{}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const vec=(h,v)=>[Math.sin(h)*Math.cos(v),Math.sin(v),Math.cos(h)*Math.cos(v)];
const camera=()=>({f:vec(yaw,pitch),r:[Math.cos(yaw),0,-Math.sin(yaw)],u:vec(yaw,pitch+Math.PI/2)});
function request(){if(!frame)frame=requestAnimationFrame(draw)}
function draw(){
 frame=0;if(!loaded||!render||!visible)return;
 let dy=wrap(tyaw-yaw),dp=tpitch-pitch,df=tfov-fov, ease=lessMotion()?1:0.31;
 const more=Math.abs(dy)+Math.abs(dp)+Math.abs(df)/30>.003;
 yaw=more?wrap(yaw+dy*ease):tyaw;pitch=more?pitch+dp*ease:tpitch;fov=more?fov+df*ease:tfov;
 const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;
 const ty=Math.tan(fov*R/2),tx=ty*w/h,c=camera();
 render.draw(w,h,c,tx,ty);
 byId('bearing').textContent=String(Math.round((yaw/R+360)%360)%360).padStart(3,'0')+'°';
 for(const item of markerList){const d=dot(item.d,c.f),x=d>0?dot(item.d,c.r)/(d*tx):2,y=d>0?dot(item.d,c.u)/(d*ty):2;
 item.el.hidden=Math.abs(x)>.8||Math.abs(y)>.76;
 if(!item.el.hidden){item.el.style.left=(50+x*50)+'%';item.el.style.top=(50-y*50)+'%';}}
 if(more&&ease<1)request();
}
function reset(){tyaw=0;tpitch=0;tfov=68;request()}
function pan(dx,dy){if(!render||busy)return;tyaw=wrap(tyaw+dx);tpitch=clamp(tpitch+dy,-1.38,1.38);request()}
function zoom(df){if(!render||busy)return;tfov=clamp(tfov+df,39,90);request()}
function status(text){msg.textContent=text;msg.hidden=!text}
function tag(label,glyph,bearing,tilt,action,showLabel=false){
 const el=document.createElement('button');el.type='button';el.className='mark'+(showLabel?'':' detail');el.setAttribute('aria-label',label);
 const i=document.createElement('span');i.textContent=glyph;i.setAttribute('aria-hidden','true');el.append(i);
 if(showLabel){const t=document.createElement('span');t.className='mt';t.textContent=label;el.append(t)}
 el.addEventListener('click',action);el.hidden=!render;marks.append(el);markerList.push({el,d:vec(bearing*R,tilt*R)});
}
function selectUI(i){
 const s=infos[i];
 byId('count').textContent='ТОЧКА 0'+(i+1)+' / 03';byId('place').textContent=s.title;
 byId('note-title').textContent=s.note;byId('note').textContent=s.body;byId('photo-link').href='tour.html?v=7#'+s.photo;
 for(const a of root.querySelectorAll('a')){a.hash==='#'+s.id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')}
 byId('prev').disabled=i===0;byId('next').disabled=i>=infos.length-1;
 for(const key of ['less','more','reset'])byId(key).disabled=!render;
 syncFullscreen();
 marks.replaceChildren();markerList=[];
 for(const [to,angle,tilt] of s.links){
 const label=to>i?s.next:'Вернуться: '+infos[to].title;tag(label,to>i?'↑':'↶',angle,tilt,()=>{view.focus({preventScroll:true});go(to,true,angle)},true);
 }
 tag('Об объекте: '+s.note,'i',...s.info,event=>{},false);
 const infoBtn=markerList.at(-1).el;
 infoBtn.addEventListener('click',()=>{oldMarker=infoBtn;detail.querySelector('h3').textContent=s.note;detail.querySelector('p').textContent=s.body;if(detail.showModal)detail.showModal();else byId('note-title').scrollIntoView();});
}
function capture(){
 const ctx=overlay.getContext('2d');if(!ctx) return false;
 overlay.width=render.el.width;overlay.height=render.el.height;
 ctx.drawImage(render.el,0,0);overlay.hidden=false;return true;
}
const fallbackText='Вращение недоступно: показан общий вид. Переходы работают.';
function clearBlend(){blendAnim?.cancel();blendAnim=null;overlay.hidden=true}
async function go(i,hash,angle=0){
 if(!infos[i]||i===pending)return;
 if(i===active){
  if(pending>=0){++run;pending=-1;busy=false;status(render?'':fallbackText)}
  if(hash&&location.hash!=='#'+infos[i].id)history.pushState(null,'','#'+infos[i].id);
  return;
 }
 const ticket=++run;pending=i;busy=true;clearBlend();status('Загрузка панорамы…');let im;
 try{im=await load(i)}catch{if(ticket===run){pending=-1;busy=false;status('Не удалось загрузить сцену. Попробуй другую точку или повтори переход.')}return}
 if(ticket!==run)return;
 let has=false;try{has=active>=0&&!!render&&!lessMotion()&&typeof overlay.animate==='function'&&capture()}catch{}
 const initial=i<active?173*R:0;
 if(active<0)yaw=tyaw=0;else yaw=tyaw=wrap(initial);
 pitch=tpitch=0;fov=has?58:68;tfov=68;
 try{render?.image(im)}catch{render=null;mainCanvas.hidden=true;cpuCanvas.hidden=true}
 loaded=im;poster.src=im.src;poster.alt=infos[i].alt;
 poster.hidden=!!render;if(render)render.el.hidden=false;
 active=i;selectUI(i);
 if(hash&&location.hash!=='#'+infos[i].id)history.pushState(null,'','#'+infos[i].id);
 pending=-1;busy=false;status(render?'':fallbackText);
 request();
 if(has){
 const move=angle>10?'2%':angle<-10?'-2%':'0%';
 const anim=blendAnim=overlay.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'translateX('+move+') scale(1.17)'}],{duration:420,easing:'cubic-bezier(.22,.75,.25,1)'});
 anim.onfinish=()=>{if(blendAnim===anim){overlay.hidden=true;blendAnim=null}};
 }else overlay.hidden=true;
 for(const n of [i-1,i+1])if(infos[n])load(n).catch(()=>{});
}
function fromURL(){const i=infos.findIndex(n=>'#'+n.id===location.hash);go(i<0?0:i,false)}
function syncFullscreen(){
 const open=document.fullscreenElement===experience;
 fullButton.disabled=!open&&(!experience.requestFullscreen||document.fullscreenEnabled===false);
 fullButton.textContent=open?'Выйти из полноэкранного':'На весь экран';
 fullButton.setAttribute('aria-pressed',String(open));
}
async function fullscreen(){try{if(document.fullscreenElement===experience)await document.exitFullscreen();else await experience.requestFullscreen()}catch{status('Полноэкранный режим недоступен.')}}
for(const [id,fn] of Object.entries({prev:()=>go(active-1,true,-50),next:()=>go(active+1,true,0),less:()=>zoom(9),more:()=>zoom(-9),reset,full:fullscreen}))byId(id).addEventListener('click',fn);
root.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;e.preventDefault();go(infos.findIndex(s=>a.hash==='#'+s.id),true);});
window.addEventListener('popstate',fromURL);window.addEventListener('hashchange',fromURL);
view.addEventListener('pointerdown',e=>{if(!render||!loaded||e.target.closest('button')||e.button!==0||point)return;view.setPointerCapture(e.pointerId);point={id:e.pointerId,x:e.clientX,y:e.clientY};view.focus({preventScroll:true});view.classList.add('dragging')});
view.addEventListener('pointermove',e=>{if(point?.id!==e.pointerId)return;const rate=.004*tfov/68;pan((point.x-e.clientX)*rate,(e.clientY-point.y)*rate);point.x=e.clientX;point.y=e.clientY});
for(const event of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(event,e=>{if(point?.id===e.pointerId){point=null;view.classList.remove('dragging')}});
view.addEventListener('wheel',e=>{if(!render||document.activeElement!==view)return;e.preventDefault();zoom(e.deltaY>0?6:-6)},{passive:false});
view.addEventListener('keydown',e=>{if(e.target!==view||!render)return;const run={ArrowLeft:()=>pan(-.15,0),ArrowRight:()=>pan(.15,0),ArrowUp:()=>pan(0,.12),ArrowDown:()=>pan(0,-.12),'+':()=>zoom(-7),'=':()=>zoom(-7),'-':()=>zoom(7),Home:reset}[e.key];if(run){e.preventDefault();run()}});
mainCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();mainCanvas.hidden=true;try{render=cpu();if(loaded&&render){render.image(loaded);cpuCanvas.hidden=false;request()}}catch{render=null}if(!render){poster.hidden=false;status('Вращение недоступно.')}});
detail.addEventListener('close',()=>oldMarker?.focus({preventScroll:true}));
if('ResizeObserver'in window)new ResizeObserver(request).observe(view);
if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)request()}).observe(view);
document.addEventListener('fullscreenchange',()=>{syncFullscreen();request()});
function motionChanged(){if(lessMotion())clearBlend();request()}
reduced.addEventListener?.('change',motionChanged);
window.addEventListener('storage',e=>{if(e.key==='kic-a11y'||e.key===null)motionChanged()});
fromURL();
})();
