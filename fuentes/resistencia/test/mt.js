const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:1000,height:600}});const p=await ctx.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file:///home/claude/app/resistencia.html');await p.waitForTimeout(1500);
await p.click('#stage');await p.waitForTimeout(1500);
const info=()=>p.evaluate(()=>{const A=TR.A;const f=k=>A['s'+k]?+(A.ctx.currentTime-A['s'+k].t0).toFixed(1):null;return{state:A.ctx.state,bufA:A.bufA&&A.bufA.duration.toFixed(1),bufD:A.bufD&&A.bufD.duration.toFixed(1),posA:f('A'),posD:f('D'),cl:+A.cl.gain.value.toFixed(2),clf:Math.round(A.clf.frequency.value)};});
console.log('dec',await info());
for(const t of [10,25,36,39.5,41,60,70,84]){await p.evaluate(t=>TR.setT(t),t);await p.waitForTimeout(900);console.log('Tr',t,JSON.stringify(await info()));}
console.log(er);await b.close();})();
