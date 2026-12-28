const {chromium}=require('playwright'),D=__dirname+'/ph',B='http://localhost:8799';
async function one(b,g){const out=[],cs=[];try{const c=await b.newContext({viewport:{width:960,height:540}});cs.push(c);const tv=await c.newPage();tv.setDefaultTimeout(8000);tv.on('pageerror',e=>out.push('ERR '+e.message));
await tv.goto(B);const code=await tv.evaluate(async()=>(await(await fetch('/new?screen=1',{method:'POST'})).json()).code);await tv.goto(B+'/tv/'+code);await tv.waitForTimeout(500);const P=[];
for(let i=0;i<6;i++){const x=await b.newContext({viewport:{width:360,height:640},hasTouch:true});cs.push(x);const p=await x.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>out.push('PERR '+e.message));await p.goto(B+'/'+code);await p.fill('#in',['نورة','خالد','سعد','ريم','فهد','لمى'][i]);await p.locator('button:visible',{hasText:'ادخل'}).click();P.push(p);await p.waitForTimeout(80)}
for(let z=0;z<9&&!await tv.locator('.tiles').count();z++){await tv.locator('#nav [data-nav="0"]').click({timeout:900}).catch(()=>{});await tv.waitForTimeout(250)}await tv.waitForSelector('[data-game]');await tv.waitForTimeout(200);await tv.click(`[data-game="${g}"]`);await tv.waitForTimeout(300);
await tv.click('[data-nav="0"]');await tv.waitForTimeout(600);
const snap=async t=>{for(let i=0;i<6;i++){const r=await P[i].evaluate(()=>{const B=[...document.querySelectorAll('main button,main input')].filter(e=>e.offsetParent),bt=document.getElementById('bt').getBoundingClientRect().top,tv=document.getElementById('tv');return{n:B.length,last:B.length?Math.round(B.at(-1).getBoundingClientRect().bottom):0,bt:Math.round(bt),tv:tv.hidden?0:tv.offsetHeight,sx:document.documentElement.scrollWidth-innerWidth,h:document.querySelector('main').innerText.replace(/\n/g,'|').slice(0,70)}});if(!r.tv||r.sx>0||r.last>r.bt)out.push(`${t} p${i} ${JSON.stringify(r)}`);await P[i].screenshot({path:`${D}/${g}-${t}-${i}.png`})}};
await snap('a');
// خطوة: كل واحد يضغط أول زر أو يكتب
for(let k=0;k<2;k++){for(const p of P){const bz=p.locator('#buzz');if(await bz.count()){await bz.dispatchEvent('pointerdown').catch(()=>{});await p.waitForTimeout(250);break}
 if(await p.locator('#in').count()){await p.fill('#in','كلمة',{timeout:900}).catch(()=>{});await p.locator('main form button').click({timeout:900}).catch(()=>{})}else await p.locator('main .g button').first().click({timeout:900}).catch(()=>{});await p.waitForTimeout(60)}
 await tv.waitForTimeout(350);await snap('bc'[k])}
}catch(e){out.push('FAIL '+e.message.split('\n')[0])}finally{for(const x of cs)await x.close()}return out}
(async()=>{const b=await chromium.launch();const [a,z]=process.argv.slice(2).map(Number);await Promise.all([...Array(z-a)].map((_,j)=>one(b,a+j).then(o=>console.log('g'+(a+j),o.join('\n  ')))));await b.close()})()
