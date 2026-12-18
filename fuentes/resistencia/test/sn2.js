const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const p=await (await b.newContext({viewport:{width:1000,height:700}})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file:///home/claude/app/resistencia.html');await p.waitForTimeout(1000);
await p.click('#stage');await p.waitForTimeout(300);
await p.evaluate(()=>{window.RG.fresh();document.getElementById('goPlay').click();});await p.waitForTimeout(2500);
await p.waitForTimeout(1500);const nz=await p.evaluate(()=>{const c=document.getElementById('snow'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=40)if(d[i])n++;return n;});console.log('pixeles de nieve dibujados:',nz,er);await b.close();})();
