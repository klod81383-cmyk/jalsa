// يلعب لعبة وحدة كاملة ويكتب كل اللي يطلع على الشاشة والجوالات، عشان تنقرا مثل السيناريو.
// node transcript.mjs <رقم اللعبة> <الوضع 1-4> <عدد اللاعبين>
import fs from 'fs';
const {createRoom}=await import('../../src/room.js'),[g,mode,n]=process.argv.slice(2).map(Number),R=Date.now;let off=0;Date.now=()=>R.call(Date)+off;
const Q=new URL('../../public/q/',import.meta.url),V={};let T;
const room=createRoom({data:{screen:true},store(){},url:'https://x/123456',tvs:()=>1,pack:async i=>JSON.parse(fs.readFileSync(new URL(i+'.json',Q))),send:(k,v)=>{if(v.k!==undefined)V[k]=v;else if(v.note)console.log('   🔔',v.note)},sendTv:v=>{if(v.html)T=v}});
const N=['نورة','خالد','ريم','سعد','فهد','هند','ماجد','لمى'].slice(0,n),K=N.map((_,i)=>'k'+i),fl=()=>new Promise(r=>setTimeout(r,2)),tx=h=>h.replace(/<svg.*?<\/svg>/gs,'').replace(/<img[^>]*data-e[^>]*>/g,'[صورة]').replace(/<img[^>]*>/g,'[صورة]').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
room.claim('t');for(const [i,k] of K.entries()){room.open(k);room.msg(k,{join:N[i]})}await fl();room.tvMsg({k:T.k,a:'mode',x:mode});await fl();const s0=room.peek().S.played;room.menu();await fl();room.pick(g);await fl();
let last=0,at=0,tot=0;const ph=v=>[v.t,v.big&&'«'+v.big+'»',v.s,v.ban&&'ممنوع:'+v.ban,v.buzz&&'(زر الضغط)',v.input&&'(كتابة: '+v.input.ph+')',v.grid&&'(شبكة '+v.grid.length+')',(v.btns||[]).filter(b=>b[2]!=='lead').map(b=>'['+b[1]+']').join('')].filter(Boolean).join(' | ');
const dump=()=>{const o=new Map();K.forEach((k,i)=>{const s=ph(V[k]);o.set(s,[...(o.get(s)||[]),N[i]])});for(const [s,L] of o)console.log('   '+L.join('،')+': '+s);const l=(V.k0.btns||[]).filter(b=>b[2]==='lead').map(b=>b[1]);if(l.length)console.log('   ليدر:',l.join(' / '))};
for(let t=0;t<9000&&room.peek().S.played<=s0;t++){
 if(T.k!==last){if(last)console.log(`   ⏱ ${at.toFixed(0)}ث`);tot+=at;at=0;last=T.k;console.log(`\n# (${Math.round(T.full/1000)}ث) ${tx(T.html)}`);dump()}
 for(const k of K){const v=V[k],s=o=>room.msg(k,{k:v.k,...o});if(at<1.5)continue;
  if(v.buzz&&Math.random()<.06)s({a:'buzz'});if(v.input&&v.k>0&&Math.random()<.04)s({a:'text',x:['قهوة','مدري','الرياض','سيارة','10'][Math.floor(Math.random()*5)]});
  const B=(v.btns||[]).filter(x=>!/رجوع|إنهاء|تخطّي|عدّل النقاط|للرئيسية|خلّص/.test(x[1])&&(x[2]!=='lead'||at>12||!T.full&&at>4));if(B.length&&Math.random()<(B[0][2]==='lead'?.3:.08))s({a:B[Math.floor(Math.random()*B.length)][0]});
  if(v.grid&&Math.random()<.08){const L=v.grid.filter(x=>x[0]);if(L.length)s({a:L[Math.floor(Math.random()*L.length)][0]})}}
 await fl();off+=500;at+=.5;room.beat();await fl();if(at>200){console.log('عالقة');break}}
console.log('\nالنهاية:',tx(T.html));dump();console.log(`المدة ${Math.round(tot/60*10)/10} دقيقة`);process.exit(0);
