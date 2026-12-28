const {chromium}=require('playwright'),D=__dirname+'/ph',B='http://localhost:8799';(async()=>{const b=await chromium.launch(),tv=await(await b.newContext({viewport:{width:1280,height:720}})).newPage();tv.setDefaultTimeout(8000);
await tv.goto(B);const code=await tv.evaluate(async()=>(await(await fetch('/new?screen=1',{method:'POST'})).json()).code);await tv.goto(B+'/tv/'+code);const P=[];const N=['نورة','خالد','سعد','ريم'];
for(const n of N){const p=await(await b.newContext({viewport:{width:360,height:640}})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(B+'/'+code);await p.fill('#in',n);await p.locator('button:visible',{hasText:'ادخل'}).click();P.push(p);await p.waitForTimeout(120)}
const L=P[0],who=async t=>console.log(t,await tv.evaluate(()=>[...document.querySelectorAll('.ros section')].map(s=>s.innerText.replace(/\s+/g,' ')).join(' / ')));
await who('start');await L.screenshot({path:D+'/x-lobby.png'});await L.locator('.ros>div').first().click();await L.waitForTimeout(200);await L.screenshot({path:D+'/x-sheet.png'});
await L.locator('#tl input[aria-label="اسم اللاعب"]').nth(1).fill('أبو خلود');await L.keyboard.press('Enter');await L.waitForTimeout(500);await L.locator('#tl input[aria-label="اسم الفريق"]').first().fill('الصقور');await L.keyboard.press('Enter');await L.waitForTimeout(500);await who('rename');
await L.locator('#tl select').nth(1).selectOption('0');await L.waitForTimeout(500);await who('move');
await L.locator('#tl button',{hasText:'اخلط'}).click();await L.waitForTimeout(500);await who('mix');
await L.locator('#tl button',{hasText:'إخراج'}).last().click();await L.locator('#tl button',{hasText:'متأكد'}).click();await L.waitForTimeout(400);await who('kick');
await P[3].fill('#in','ريم');await P[3].locator('button:visible',{hasText:'ادخل'}).click();await P[3].waitForTimeout(300);
await L.locator('#tp [data-close]').click();
// أسرع يد: نضغط ونجاوب كل مرة لين يطلع صح
await tv.click('[data-nav="0"]');await tv.waitForSelector('[data-game="0"]');await tv.click('[data-game="0"]');await tv.waitForTimeout(300);await tv.click('[data-nav="0"]');let ok=0,bad=0;
for(let i=0;i<14&&!(ok&&bad);i++){const p=P[1+i%3];if(!await p.locator('#buzz').count()){await tv.waitForTimeout(900);continue}await p.locator('#buzz').dispatchEvent('pointerdown');await p.waitForTimeout(400);if(i===0){await L.click('#lb');await L.click('#tb2');await L.locator('#tl select').first().selectOption('1');await L.waitForTimeout(200);await L.screenshot({path:D+'/x-mid.png'});await L.locator('#tp [data-close]').click()}
 const o=p.locator('main .g button');if(!await o.count())continue;await o.nth(i%4).click({timeout:1500}).catch(()=>{});await tv.waitForTimeout(500);const t=await tv.locator('main').innerText();const g=/جابها/.test(t);if(g?!ok:!bad){await tv.screenshot({path:`${D}/x-tv${g?'ok':'bad'}.png`});await P[2].screenshot({path:`${D}/x-${g?'ok':'bad'}.png`});g?ok=1:bad=1;console.log(t.replace(/\s+/g,' '))}await tv.waitForTimeout(2300)}
await L.click('#lb');await L.click('#tb2');await L.locator('#tl button',{hasText:'سلّمه'}).first().click();await L.waitForTimeout(300);console.log('give',await Promise.all(P.map(p=>p.locator('#sb').innerText())));
await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
