const {chromium}=require('playwright'),D=__dirname,B='http://localhost:8799';
const V=[[1920,1080],[1280,720],[1280,600],[960,540],[1024,768],[800,450],[844,390]];
async function one(b,g,N){const out=[];let c=await b.newContext({viewport:{width:1280,height:720}}),tv=await c.newPage(),cs=[c];tv.on('pageerror',e=>out.push('ERR '+e.message));
try{tv.setDefaultTimeout(8000);await tv.goto(B);const code=await tv.evaluate(async()=>(await(await fetch('/new?screen=1',{method:'POST'})).json()).code);await tv.goto(B+'/tv/'+code);await tv.waitForTimeout(600);
for(let i=0;i<N;i++){const x=await b.newContext({viewport:{width:390,height:800}});cs.push(x);const p=await x.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>out.push('PERR '+e.message));await p.goto(B+'/'+code);await p.fill('#in','لاعب رقم '+i);await p.locator('button:visible',{hasText:'ادخل'}).click();await p.waitForTimeout(100)}
let n=0;const m=async s=>{for(const [w,h] of V){await tv.setViewportSize({width:w,height:h});await tv.waitForTimeout(250);const r=await tv.evaluate(()=>{const q=i=>document.getElementById(i).getBoundingClientRect(),b=q('bar'),M=document.getElementById('m');return{ok:b.bottom<=innerHeight+1&&b.top>=0&&q('nav').bottom<=b.top+1,over:M.scrollHeight-M.clientHeight,z:+(M.style.zoom||1),sx:document.documentElement.scrollWidth-innerWidth,mh:M.clientHeight}});n++;if(process.env.SHOT&&w===844)await tv.screenshot({path:`${D}/s-${s}.png`});if(!r.ok||r.over>4||r.sx>0||r.z<.6)out.push(s+' '+w+'x'+h+' '+JSON.stringify(r))}
await tv.setViewportSize({width:1280,height:720});await tv.waitForTimeout(150);await tv.screenshot({path:`${D}/m${N}-${s}.png`})};
if(g===0)await m('lobby');for(let z=0;z<9&&!await tv.locator('.tiles').count();z++){await tv.locator('#nav [data-nav="0"]').click({timeout:900}).catch(()=>{});await tv.waitForTimeout(250)}await tv.waitForSelector('[data-game]');if(g===0){await m('menu');out.push('GAMES '+await tv.locator('[data-game]').count())}
const G=await tv.locator('[data-game]').evaluateAll(a=>a.map(e=>e.dataset.game));if(g>=G.length)return['none'];
await tv.click(`[data-game="${G[g]}"]`);await tv.waitForTimeout(400);await m('intro'+G[g]);
await tv.click('[data-nav="0"]');await tv.waitForTimeout(700);await m('play'+G[g]);
if(await tv.locator('#nav button').count()){await tv.locator('#nav button').first().click();await tv.waitForTimeout(700);await m('next'+G[g])}
out.push('checks '+n)}catch(e){out.push('FAIL '+e.message.split('\n')[0])}finally{for(const x of cs)await x.close()}return out}
(async()=>{const b=await chromium.launch(),[a,z,N]=process.argv.slice(2).map(Number);const L=[];for(let i=a;i<z;i++)L.push(one(b,i,N).then(r=>console.log('g'+i,r.join('\n   '))));await Promise.all(L);await b.close()})()
