const {chromium}=require('playwright');
const B=['mirar ventana','abrir mueble','agarrar linterna','o','agarrar pinzas','agarrar cuaderno','leer cuaderno','abrir cajon','agarrar conector','agarrar handy','encender handy','e','e','encender linterna','e','abrir caja','agarrar llave','abrir auto','agarrar bateria','agarrar traje','agarrar botas','agarrar capas','agarrar respiradores','o','o','o','usar cables con bateria','encender radio','e','s','abrir cajon','agarrar cinta','abrir alacena','agarrar guantes','n','sellar ventana con cinta','sellar puerta con cinta','s','sellar puerta con cinta','apagar linterna','ponerse traje','ponerse botas','ponerse guantes','ponerse respirador','usar cinta con traje','s','u','conectar conector','d','n','n','o','encender radio','e','s','s','e','hablar con raul','dar capas a raul','dar respiradores a raul','vamos','o','n','n','n','n','o','esconderse','esperar','esperar','s'];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--autoplay-policy=no-user-gesture-required']});
const p=await (await b.newContext({viewport:{width:1000,height:700}})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file:///home/claude/app/resistencia.html');await p.waitForTimeout(1200);
await p.click('#stage');await p.waitForTimeout(500);await p.evaluate(()=>{window.RG.fresh();});
await p.evaluate(()=>{document.getElementById('goPlay').click();});await p.waitForTimeout(800);
await p.evaluate(()=>{window.__j=[];const o=TR.A.jingle.bind(TR.A);TR.A.jingle=function(k){window.__j.push(k);o(k);};});
const info=await p.evaluate(()=>({bufJ:!!TR.A.bufJ,bufK:!!TR.A.bufK,run:TR.A.ctx&&TR.A.ctx.state}));console.log(info);
for(const c of B){await p.fill('#in',c);await p.press('#in','Enter');await p.waitForTimeout(25);
  const j=await p.evaluate(()=>window.__j.length);if(j!==(global.l||0)){console.log('tras',JSON.stringify(c),'->',await p.evaluate(()=>window.__j.join(',')));global.l=j;}}
console.log(await p.evaluate(()=>window.__j.join(',')),er);await b.close();})();
