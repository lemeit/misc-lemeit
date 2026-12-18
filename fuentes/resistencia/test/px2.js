const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:430,height:860}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/app/resistencia.html');await p.waitForTimeout(600);
await p.evaluate(()=>{window.RG.fresh();document.getElementById('goPlay').click();});
await p.waitForTimeout(1200);
await p.click('#gfont');await p.click('#gfont');
await p.screenshot({path:'px4.png'});
// stateful scene check via direct state mutation
const say=async c=>{await p.fill('#in',c);await p.press('#in','Enter');await p.waitForTimeout(700);await p.click('#log');};
const shot=async n=>{await p.waitForTimeout(500);await p.screenshot({path:'px_'+n+'.png',clip:{x:0,y:90,width:430,height:190}});};
await p.click('#log');
await say('o');await shot('escritorio');
await say('e');await say('e');await shot('pasillo');
await say('o');await say('s');await shot('cocina');
console.log('ERR',JSON.stringify(errs));await b.close();})();
