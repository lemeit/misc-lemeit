const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage();await p.goto('file:///home/claude/app/resistencia.html');
await p.waitForTimeout(800);
console.log(await p.evaluate(()=>typeof window.GAME+' '+Object.keys(window).filter(k=>/game|engine|run|start/i.test(k)).join(',')));
await b.close();})();
