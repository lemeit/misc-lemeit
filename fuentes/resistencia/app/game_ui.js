/* ===== interfaz del juego ===== */
var gLog=document.getElementById('log'),inp=document.getElementById('in'),form=document.getElementById('f'),quick=document.getElementById('quick');
var past=[],pi=0,started=false;
var tq=[],cur=null,timer=null,RM=false;
try{RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
var mk=function(b){
  var el=document.createElement(b.c==='room'?'h2':'p');
  el.className=b.c;gLog.appendChild(el);if(!blk)blk=el;return el;
};
var setFull=function(el,b){
  if(b.c==='big'&&b.t==='resistencIA'){el.textContent='';el.appendChild(document.createTextNode('resistenc'));var s=document.createElement('span');s.className='ia';s.textContent='IA';el.appendChild(s);}
  else el.textContent=b.t;
};
var blk=null;
var scrollEnd=function(){
  var end=gLog.scrollHeight-gLog.clientHeight,lim=end;
  if(blk){lim=blk.getBoundingClientRect().top-gLog.getBoundingClientRect().top+gLog.scrollTop-6;}
  gLog.scrollTop=Math.max(0,Math.min(end,lim));
};
var pump=function(){
  if(cur||!tq.length)return;
  var b=tq.shift(),el=mk(b);
  if(RM||b.c==='big'||b.t.length<2){setFull(el,b);scrollEnd();pump();return;}
  var i=0,len=b.t.length,step=Math.max(1,Math.ceil(len/170));
  cur={el:el,b:b};
  var tick=function(){
    i=Math.min(len,i+step);
    if(i>=len){setFull(el,b);cur=null;scrollEnd();pump();return;}
    el.textContent=b.t.slice(0,i)+'\u258C';scrollEnd();
    timer=setTimeout(tick,b.c==='room'?30:16);
  };
  tick();
};
var finishAll=function(){
  if(timer){clearTimeout(timer);timer=null;}
  if(cur){setFull(cur.el,cur.b);cur=null;}
  while(tq.length){var b=tq.shift(),el=mk(b);setFull(el,b);}
  scrollEnd();
};
var flush=function(){
  blk=null;try{updScene();}catch(e){}
  buf.forEach(function(b){tq.push(b);});
  buf=[];pump();
};
gLog.addEventListener('click',function(){if(cur||tq.length)finishAll();});
var submit=function(cmd){
  if(!cmd.trim())return;
  if(cur||tq.length)finishAll();
  if(/^\s*(reiniciar|reinicio|restart|recomenzar)\s*$/i.test(cmd)){
    if(timer){clearTimeout(timer);timer=null;}
    tq=[];cur=null;buf=[];gLog.innerHTML='';past=[];pi=0;started=false;
    try{localStorage.removeItem(KEY);}catch(e){}
    if(window.HOME)window.HOME();
    return;
  }
  past.push(cmd);pi=past.length;
  var r0=S&&S.room,f0=S&&S.fl?JSON.parse(JSON.stringify(S.fl)):{},e0=S&&S.ended,out=run(cmd);buf=out.slice();flush();
  try{if(window.SFX&&S&&S.fl){if(S.ended&&!e0)SFX('act');else if(['casaOk','tuned','followers','drone_gone'].some(function(g){return S.fl[g]&&!f0[g];}))SFX('goal');}}catch(e){}
  try{if(window.SFX){var tx=out.map(function(o){return o.t||'';}).join(' ').toLowerCase();
    if(S&&S.room!==r0)SFX('steps');
    else if(/cinta/.test(tx)&&/sell|cerr/.test(tx))SFX('tape');
    else if(/puerta/.test(tx)&&/cerr|abr|golpe|trab/.test(tx))SFX('door');
    else if(/dron/.test(tx)&&Math.random()<.6)SFX('drone');
    else if(/perro|ladr/.test(tx))SFX('dog');}}catch(e){}
};
form.addEventListener('submit',function(e){e.preventDefault();var v=inp.value;inp.value='';submit(v);inp.focus();});
inp.addEventListener('keydown',function(e){
  if(e.key==='ArrowUp'&&past.length){pi=Math.max(0,pi-1);inp.value=past[pi]||'';e.preventDefault();}
  else if(e.key==='ArrowDown'&&past.length){pi=Math.min(past.length,pi+1);inp.value=past[pi]||'';e.preventDefault();}
});
[['N','n'],['S','s'],['E','e'],['O','o'],['↑','arriba'],['↓','abajo'],['Mirar','mirar'],['Inventario','i'],['Esperar','esperar'],['Pista','pista'],['Ayuda','ayuda']].forEach(function(p){
  var b=document.createElement('button');b.type='button';b.textContent=p[0];
  b.addEventListener('click',function(){submit(p[1]);});quick.appendChild(b);
});
window.RG={
  start:function(){if(started)return;started=true;init();flush();},
  focus:function(){try{inp.focus({preventScroll:true});}catch(e){}},
  fresh:function(){
    scKey=null;scImg=null;scBox.style.display='none';
    if(timer){clearTimeout(timer);timer=null;}
    tq=[];cur=null;buf=[];gLog.innerHTML='';past=[];pi=0;started=false;
    try{localStorage.removeItem(KEY);}catch(e){}
  },
  hasSave:function(){try{return !!localStorage.getItem(KEY);}catch(e){return false;}}
};

/* ===== escenas pixel art + nieve animada ===== */
var SCN=/*@@SCENES@@*/{};
var scBox=document.getElementById('scene'),scCv=document.getElementById('sc'),scCx=scCv.getContext('2d'),scKey=null,scImg=null,scFl=[],scDark=false,scLast=0;
scCx.imageSmoothingEnabled=false;
var scImgs={};
function scLoad(k,cb){
  if(scImgs[k]){cb(scImgs[k]);return;}
  var im=new Image();im.onload=function(){scImgs[k]=im;cb(im);};im.src='data:image/png;base64,'+SCN[k].p;
}
function scFlakes(k){
  var out=[];(SCN[k].r||[]).forEach(function(r){
    var n=Math.max(4,Math.min(64,Math.round(r[2]*r[3]/90)));
    for(var i=0;i<n;i++)out.push({x:r[0]+Math.random()*r[2],y:r[1]+Math.random()*r[3],v:3+Math.random()*5,p:Math.random()*6.28,b:1,c:Math.random()<.65?'#eaf7f5':'#a9d8dc',r:r});
  });
  return out;
}
function scDraw(ts){
  if(!scImg)return;
  scCx.drawImage(scImg,0,0);
  if(scDark){scCx.fillStyle='rgba(2,6,9,.66)';scCx.fillRect(0,0,128,48);}
  var dt=Math.min(.1,(ts-scLast)/1000||.07);scLast=ts;
  for(var i=0;i<scFl.length;i++){
    var f=scFl[i],r=f.r;
    if(!scDark||RM){}
    f.y+=f.v*dt;f.p+=dt*1.6;f.x+=Math.sin(f.p)*dt*3;
    if(f.y>r[1]+r[3]){f.y=r[1];f.x=r[0]+Math.random()*r[2];}
    if(f.x<r[0])f.x=r[0]+r[2]-1;if(f.x>r[0]+r[2])f.x=r[0];
    scCx.fillStyle=f.c;scCx.fillRect(Math.floor(f.x),Math.floor(f.y),f.b,f.b);
  }
}
var scTimer=null;
function scLoop(){
  scTimer=null;
  if(!scImg||!scBox.offsetParent){return;}
  scDraw(performance.now());
  if(!RM)scTimer=setTimeout(scLoop,70);
}
function updScene(){
  if(typeof S==='undefined'||!S||!S.room)return;
  var k=S.ended&&SCN.escuela?'escuela':S.room;
  var dk=false;try{dk=!lit();}catch(e){}
  if(!SCN[k]){scBox.style.display='none';return;}
  scBox.style.display='block';
  if(k===scKey){if(dk!==scDark){scDark=dk;}return;}
  scKey=k;scDark=dk;
  scLoad(k,function(im){
    if(scKey!==k)return;
    scImg=im;scFl=scFlakes(k);
    if(scTimer)clearTimeout(scTimer);
    scLoop();
  });
}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&!scTimer)scLoop();});
setInterval(function(){if(scImg&&!scTimer&&scBox.offsetParent)scLoop();},1000);
var origFresh=null;

/* ===== fuente del texto del juego ===== */
var GF=[['VT323','terminal'],['Press Start 2P','arcade'],['Silkscreen','pixel'],['Máquina de escribir','Courier']],gfi=0;
var vj=document.getElementById('v-jugar'),gfb=document.getElementById('gfont');
function setGF(i){
  gfi=((i%GF.length)+GF.length)%GF.length;
  vj.className=vj.className.replace(/\bgf\d\b/g,'').trim();if(gfi)vj.classList.add('gf'+gfi);
  gfb.textContent='Aa · '+GF[gfi][0].split(' ')[0].replace('Máquina','Escribir');
  try{localStorage.setItem('res_gfont',gfi);}catch(e){}
}
try{gfi=parseInt(localStorage.getItem('res_gfont'),10)||0;}catch(e){}
setGF(gfi);
gfb.addEventListener('click',function(){setGF(gfi+1);scrollEnd();});
