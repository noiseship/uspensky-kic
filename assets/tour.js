'use strict';
const byId=id=>document.getElementById(id);
const view=byId('viewer'), canvas=byId('pano'), img=byId('info-img'), map=byId('route');
const scenes=[
 {id:'entrance',name:'Входная зона',type:'entry',wall:'#c0a885',trim:'#836745',floor:'#5f5a4c',glow:'#ecc992',accent:'#496353',focus:'О начале маршрута',text:'Условная входная зона с выставочными витринами. Отсюда маршрут ведёт в выставочный зал. Панорама не воспроизводит архитектуру здания.'},
 {id:'exhibition',name:'Выставочный зал',type:'gallery',wall:'#8e6658',trim:'#4a3d38',floor:'#59484a',glow:'#f5cf9f',accent:'#71433d',focus:'Выставочная экспозиция',text:'Цветовые плоскости и рамки обозначают учебную экспозицию: посетитель может сменить ракурс и открыть описание. Объекты на изображении не являются реальными экспонатами.'},
 {id:'reading',name:'Читальный зал',type:'library',wall:'#7e8364',trim:'#504938',floor:'#555846',glow:'#dcd8a3',accent:'#355f58',focus:'Читальный зал и архив',text:'Условный зал со стеллажами показывает, где в туре можно рассказать об архивной коллекции. Для каталога используйте навигацию сайта.'},
 {id:'workshop',name:'Мастерская',type:'studio',wall:'#a66e54',trim:'#694934',floor:'#634c3f',glow:'#f0c08e',accent:'#466961',focus:'Мастерская творчества',text:'Условная мастерская декоративно-прикладного творчества. Силуэты инструментов и керамики созданы для учебной панорамы.'},
 {id:'river',name:'Набережная Енисея',type:'river',wall:'#789898',trim:'#37565c',floor:'#586f60',glow:'#f5d2a3',accent:'#365f65',focus:'Набережная',text:'Стилизованный берег завершает маршрут. Это вымышленный пейзаж, а не фотография Енисея или схема подходов.'}
];
const TAU=Math.PI*2, clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const W=2048,H=1024,T=W/8, horizon=522;
const surface=document.createElement('canvas'); surface.width=W; surface.height=H;
const pen=surface.getContext('2d',{alpha:false});
let current=0,yaw=0,pitch=0,fov=71,resizePending=false,drag=null,thumb='',renderer=null,gl=null;
let markers=[];
function rect(x,y,w,h,fill){pen.fillStyle=fill;pen.fillRect(x,y,w,h)}
function path(points,fill){pen.beginPath();points.forEach(([x,y],i)=>i?pen.lineTo(x,y):pen.moveTo(x,y));pen.closePath();pen.fillStyle=fill;pen.fill()}
function ellipse(x,y,rx,ry,fill){pen.beginPath();pen.ellipse(x,y,rx,ry,0,0,TAU);pen.fillStyle=fill;pen.fill()}
function line(x1,y1,x2,y2,stroke,w){pen.beginPath();pen.moveTo(x1,y1);pen.lineTo(x2,y2);pen.strokeStyle=stroke;pen.lineWidth=w;pen.stroke()}
function fade(x,y,w,h,a,b){const g=pen.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)}
function caption(value,x,y,color,size){pen.font='600 '+size+'px system-ui';pen.textAlign='center';pen.fillStyle=color;pen.fillText(value,x,y)}
function rnd(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}}
function indoor(scene,index){
 fade(0,0,W,333,'#292d29',scene.trim);fade(0,333,W,315,scene.wall,'#54493f');fade(0,648,W,H-648,scene.floor,'#242622');
 for(let y=670;y<H;y+=Math.floor((y-600)*.33)){line(0,y,W,y,'#ffffff14',1)}
 const noise=rnd(index+147);
 for(let i=0;i<5800;i++){const x=noise()*W,y=noise()*H;rect(x,y,1+noise()*3,1+noise()*2,i%2?'#ffffff10':'#160c0a15')}
 for(let s=0;s<8;s++){
  const x=T*s, m=x+T/2;
  path([[x,646],[x+T,646],[x+T+66,1024],[x-66,1024]],s%2?'#fff5ce08':'#34291526');
  line(x,647,x-55,1024,'#161b18a8',3);line(x,324,x+32,0,'#1c241f88',7);
  const a=pen.createRadialGradient(m,459,10,m,459,136);a.addColorStop(0,scene.glow+'c9');a.addColorStop(1,scene.glow+'00');rect(x,324,T,318,a);
  ellipse(m,330,68,9,'#292925');ellipse(m,331,59,5,'#fff0c7');
  rect(x+2,341,9,307,'#33292273');rect(x+13,348,2,295,'#fff9e451');
  if (s%4===0){
   rect(m-68,398,136,250,'#2d2925');rect(m-59,408,118,238,scene.trim);
   rect(m-53,413,106,210,'#211f1a94');rect(m-45,420,90,153,scene.accent);
   rect(m-36,430,72,133,'#fffae518');line(m,421,m,563,'#fffae560',2);
   line(m-44,478,m+44,478,'#fffae560',2);line(m-27,612,m+25,612,scene.glow+'77',3);
  }else if(scene.type==='library'){
   rect(x+29,382,198,263,'#2e2e25');rect(x+38,391,180,254,scene.trim);
   for(let q=0;q<4;q++){
    let by=404+q*59;rect(x+45,by,166,45,'#2d2b24');
    let bx=x+51;while(bx<x+195){const bw=5+noise()*10,bh=19+noise()*23;rect(bx,by+43-bh,bw,bh,['#ccab74','#a46851','#617568','#c9bb93','#545b44'][Math.floor(noise()*5)]);line(bx+2,by+41-bh,bx+2,by+40,'#ffffff44',1);bx+=bw+3}
    rect(x+43,by+44,170,7,'#a08052');
   }
  }else if(scene.type==='studio'){
   rect(x+27,405,201,131,'#4e4333');rect(x+35,412,185,115,'#be9d71');
   for(let i=0;i<10;i++){let bx=x+48+i*17;line(bx,433,bx+(i%3)*3,493-i%5*4,'#48433a',4);ellipse(bx,433,3,3,'#493a2e')}
   path([[x+29,560],[x+213,560],[x+228,582],[x+18,582]],'#d6a86e');rect(x+25,582,195,13,'#6e4636');
   rect(x+41,595,9,45,'#745340');rect(x+198,595,9,45,'#745340');
   ellipse(m-32,548,20,19,'#9b5541');ellipse(m-32,531,13,4,'#ce9272');ellipse(m+28,550,15,12,'#40665d');
  }else{
   const count=s%2===0?2:1, fw=count===2?78:133;
   for(let i=0;i<count;i++){
    const bx=m-(count*fw+(count-1)*11)/2+i*(fw+11);
    rect(bx-3,395,fw+6,150,'#57413659');rect(bx,392,fw,148,scene.trim);
    rect(bx+6,398,fw-12,136,'#e1d4b8');rect(bx+12,405,fw-24,121,scene.accent);
    for(let k=0;k<6;k++){const bx2=bx+fw/2+(noise()-.5)*(fw-24), by=425+noise()*70;ellipse(bx2,by,5+noise()*11,3+noise()*14,['#e7c084','#b26956','#ccad8e','#5b8172','#ead5ad'][k%5])}
    rect(bx+fw/2-20,551,40,9,'#e0cba6');
   }
   if(s%2===0){path([[x+43,605],[x+209,605],[x+219,616],[x+35,616]],'#b49d75');rect(x+43,616,169,8,'#6b5140');rect(x+60,624,7,24,'#5a4434');rect(x+191,624,7,24,'#5a4434')}
  }
 }
 line(0,646,W,646,'#42352a',6);line(0,642,W,642,'#efca9538',2);
 caption(scene.name,W/2+128,379,scene.glow,13);
}
function outdoors(){
 fade(0,0,W,560,'#172a43','#eab087');fade(0,560,W,465,'#506c69','#162e31');
 const random=rnd(927);
 for(let i=0;i<180;i++){const xx=random()*W,yy=140+random()*330;ellipse(xx,yy,7+random()*45,1+random()*4,'#f1bb9c39')}
 ellipse(W*.68,490,28,28,'#ffdb98');ellipse(W*.68,490,37,35,'#f6d29c50');
 for(let layer=0;layer<3;layer++){
  let points=[];for(let i=0;i<=128;i++){const x=W*i/128,theta=TAU*i/128;points.push([x,505+layer*18+24*Math.sin(theta*(2+layer)+layer)+14*Math.cos(theta*(7-layer))])}
  points.push([W,594],[0,594]);
  path(points,['#666b7d','#667778','#4f6664'][layer]);
 }
 fade(0,555,W,260,'#90a3a0','#617d77');
 for(let i=0;i<470;i++){
  const x=random()*W,y=557+random()*252, length=2+(y-550)/4*random();
  line(x,y,x+length,y,i%3?'#e4d7b23d':'#344e5d73',.6+(y-555)/180);
 }
 const edge=[];for(let i=0;i<=128;i++){const a=TAU*i/128;edge.push([W*i/128,702+40*Math.sin(a)+23*Math.sin(a*3)])}
 path([...edge,[W,H],[0,H]],'#435b4c');
 for(let i=0;i<2200;i++){let x=random()*W,y=740+random()*284;if(y<758&&random()>.3)continue;line(x,y,x+(random()-.5)*17,y-2-random()*15,i%3?'#668168a0':'#b1aa7180',1)}
 for(let i=0;i<24;i++){let x=i*W/24, y=712+40*Math.sin(TAU*i/24)+23*Math.sin(TAU*i/8);line(x,y-38,x,y+34,'#3b3c32',5);line(x,y-33,x+W/24,y-33+9,'#676351',4)}
}
function drawTexture(scene,index){
 if(!pen)return;
 if(scene.type==='river')outdoors();else indoor(scene,index);
 const preview=document.createElement('canvas');preview.width=480;preview.height=240;
 const p=preview.getContext('2d');p.drawImage(surface,W*.36,H*.22,W*.28,H*.42,0,0,480,240);
 thumb=preview.toDataURL('image/jpeg',.74);
}
function shader(type,source){
 const ref=gl.createShader(type);gl.shaderSource(ref,source);gl.compileShader(ref);
 if(!gl.getShaderParameter(ref,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(ref));return ref;
}
function makeRenderer(){
 gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl) return null;
 const vert=shader(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv; void main(){ uv=pos; gl_Position=vec4(pos,0.0,1.0); }');
 const frag=shader(gl.FRAGMENT_SHADER,`precision mediump float;
 varying vec2 uv; uniform sampler2D tex; uniform vec3 front; uniform vec3 right; uniform vec3 up; uniform vec2 angle;
 void main(){
   vec3 d=normalize(front+right*uv.x*angle.x+up*uv.y*angle.y);
   float longitude=atan(d.x,d.z);
   float latitude=asin(clamp(d.y,-1.0,1.0));
   gl_FragColor=texture2D(tex,vec2(fract(0.5+longitude/6.28318530718),clamp(0.5-latitude/3.14159265359,0.0,1.0)));
 }`);
 const program=gl.createProgram();gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const positions=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,positions);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const index=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,2,gl.FLOAT,false,0,0);
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.uniform1i(gl.getUniformLocation(program,'tex'),0);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const front=gl.getUniformLocation(program,'front'),right=gl.getUniformLocation(program,'right'),up=gl.getUniformLocation(program,'up'),angle=gl.getUniformLocation(program,'angle');
 return {
  update(){gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface)},
  draw(vx,vy,c){gl.viewport(0,0,canvas.width,canvas.height);gl.uniform3fv(front,c.front);gl.uniform3fv(right,c.right);gl.uniform3fv(up,c.up);gl.uniform2f(angle,vx,vy);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 };
}
// A CPU projection keeps the tour interactive on computers without WebGL.
const software=document.createElement('canvas');
software.setAttribute('aria-hidden','true');
software.hidden=true;
canvas.after(software);
function makeSoftware(){
 const context=software.getContext('2d',{alpha:false});
 if(!context||!pen)return null;
 let source, frame;
 return {
  update(){source=pen.getImageData(0,0,W,H).data},
  draw(tx,ty,c){
   if(!source)return;
   const h=Math.min(320,Math.max(1,Math.round(canvas.height))), w=Math.min(600,Math.max(1,Math.round(h*canvas.width/canvas.height)));
   if(software.width!==w||software.height!==h||!frame){software.width=w;software.height=h;frame=context.createImageData(w,h)}
   const out=frame.data, f=c.front,r=c.right,u=c.up;
   for(let j=0;j<h;j++){
    const py=(1-2*(j+.5)/h)*ty, a=f[0]+u[0]*py,b=f[1]+u[1]*py,d=f[2]+u[2]*py;
    for(let i=0;i<w;i++){
     const px=(2*(i+.5)/w-1)*tx, dx=a+r[0]*px,dy=b+r[1]*px,dz=d+r[2]*px;
     const sx=(Math.floor((.5+Math.atan2(dx,dz)/TAU)*W)+W)%W;
     const sy=clamp(Math.floor((.5-Math.atan2(dy,Math.hypot(dx,dz))/Math.PI)*H),0,H-1);
     const src=(sy*W+sx)*4, at=(j*w+i)*4;
     out[at]=source[src];out[at+1]=source[src+1];out[at+2]=source[src+2];out[at+3]=255;
    }
   }
   context.putImageData(frame,0,0);
  }
 };
}
let cpu=null;
function chooseRenderer(){
 try{renderer=makeRenderer()}catch{renderer=null}
 if(renderer===null){cpu??=makeSoftware();renderer=cpu}
 canvas.hidden=renderer===cpu&&!!cpu;software.hidden=renderer!==cpu||!cpu;
}
function degrees(v){return (v*180/Math.PI+360)%360}
function camera(){
 let cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 return {front:[sy*cp,sp,cy*cp],right:[cy,0,-sy],up:[-sy*sp,cp,-cy*sp]};
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function resize(){
 resizePending=false;
 const size=view.getBoundingClientRect(),width=Math.max(1,size.width),height=Math.max(1,size.height), scale=clamp(devicePixelRatio||1,1,2);
 const w=Math.round(width*scale),h=Math.round(height*scale);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const c=camera(), ty=Math.tan(fov*Math.PI/360), tx=ty*width/height;
 if(renderer)renderer.draw(tx,ty,c);
 else if(thumb){view.style.backgroundImage='url("'+thumb+'")';view.style.backgroundSize='cover';view.style.backgroundPosition='center'}
 byId('bearing').textContent=String(Math.round(degrees(yaw))%360).padStart(3,'0')+'°';
 for(const item of markers){
  const dir=[Math.sin(item.yaw)*Math.cos(item.pitch),Math.sin(item.pitch),Math.cos(item.yaw)*Math.cos(item.pitch)],z=dot(dir,c.front);
  const x=dot(dir,c.right)/(Math.max(.001,z)*tx),y=dot(dir,c.up)/(Math.max(.001,z)*ty);
  item.node.hidden=!renderer||z<=0||Math.abs(x)>.83||Math.abs(y)>.82;
  item.node.style.left=(50+x*50)+'%';item.node.style.top=(50-y*50)+'%';
 }
}
function refresh(){if(!resizePending){resizePending=true;requestAnimationFrame(resize)}}
function marker(label,y,p,action){
 const node=document.createElement('button');node.type='button';node.textContent=label;node.addEventListener('click',action);
 byId('hotspots').append(node);markers.push({node,yaw:y,pitch:p});
}
function showInfo(){
 const s=scenes[current];byId('info-title').textContent=s.focus;byId('info-text').textContent=s.text;
 img.hidden=!thumb;if(thumb)img.src=thumb;byId('info').showModal();
}
function reset(){yaw=0;pitch=0;fov=71;refresh()}
function setScene(value,setURL=true){
 const index=typeof value==='number'?value:scenes.findIndex(s=>s.id===value);
 current=typeof value==='number'?((index%scenes.length)+scenes.length)%scenes.length:Math.max(0,index);
 const scene=scenes[current];
 byId('counter').textContent='ТОЧКА '+String(current+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0');
 byId('scene-title').textContent=scene.name;byId('scene-text').textContent=scene.text;
 for(const n of map.querySelectorAll('a')){if(n.dataset.scene===scene.id)n.setAttribute('aria-current','location');else n.removeAttribute('aria-current')}
 drawTexture(scene,current);if(renderer)renderer.update();
 byId('hotspots').replaceChildren();markers=[];
 marker('Описание',.0,.13,showInfo);
 if(current<scenes.length-1)marker('Далее',.40,-.23,()=>{setScene(current+1);view.focus()});
 if(current>0)marker('Назад',-.40,-.23,()=>{setScene(current-1);view.focus()});
 reset();
 if(setURL)history.replaceState(null,'','#'+scene.id);
}
function zoom(d){fov=clamp(fov+d,33,96);refresh()}
function pan(dx,dy){yaw=((yaw+dx)%TAU+TAU)%TAU;pitch=clamp(pitch+dy,-1.47,1.47);refresh()}
byId('prev').onclick=()=>setScene(current-1);byId('next').onclick=()=>setScene(current+1);
byId('reset').onclick=reset;byId('zoom-in').onclick=()=>zoom(-8);byId('zoom-out').onclick=()=>zoom(8);byId('info-open').onclick=showInfo;
map.addEventListener('click',event=>{const a=event.target.closest('a[data-scene]');if(!a)return;event.preventDefault();setScene(a.dataset.scene)});
window.addEventListener('hashchange',()=>setScene(location.hash.slice(1),false));
view.addEventListener('pointerdown',e=>{
 if(e.target.closest('button')||e.button!==0||!renderer)return;
 view.setPointerCapture(e.pointerId);view.focus();drag={id:e.pointerId,x:e.clientX,y:e.clientY};view.classList.add('dragging');
});
view.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const rate=.003*fov/70;pan((drag.x-e.clientX)*rate,(e.clientY-drag.y)*rate);drag.x=e.clientX;drag.y=e.clientY;
});
function stopDrag(e){if(drag?.id===e.pointerId){drag=null;view.classList.remove('dragging')}}
for(const type of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,stopDrag);
view.addEventListener('wheel',e=>{if(document.activeElement!==view||!renderer)return;e.preventDefault();zoom(e.deltaY>0?5:-5)},{passive:false});
view.addEventListener('keydown',e=>{
 const action={ArrowLeft:()=>pan(-.12,0),ArrowRight:()=>pan(.12,0),ArrowUp:()=>pan(0,.1),ArrowDown:()=>pan(0,-.1),'+':()=>zoom(-8),'=':()=>zoom(-8),'-':()=>zoom(8),Home:reset}[e.key];
 if(action&&renderer){e.preventDefault();action()}
});
chooseRenderer();
function renderFallback(){
 byId('fallback').hidden=!!renderer;
 for(const id of ['reset','zoom-in','zoom-out'])byId(id).disabled=!renderer;
}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();cpu??=makeSoftware();renderer=cpu;canvas.hidden=!!cpu;software.hidden=!cpu;renderer?.update();renderFallback();refresh()});
canvas.addEventListener('webglcontextrestored',()=>{
 chooseRenderer();renderer?.update();
 renderFallback();refresh();
});
renderFallback();setScene(location.hash.slice(1),false);
if(window.ResizeObserver)new ResizeObserver(refresh).observe(view);
window.addEventListener('resize',refresh);

