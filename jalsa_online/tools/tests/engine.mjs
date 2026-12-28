const {createRoom}=await import('../../src/room.js');
const R=Date.now;let off=0;Date.now=()=>R.call(Date)+off;const errs=new Map(),err=x=>errs.set(x,(errs.get(x)||0)+1);
const ce=console.error;process.on('unhandledRejection',e=>err('REJ '+e.stack.slice(0,300)));
const samples={};let phases=0;
async function game(mode,n,i,chaos){let V={},tvv;const room=createRoom({data:{screen:true},store(){},url:'https://x/123456',tvs:()=>1,
 send:(k,v)=>{if(v.k!==undefined){V[k]=v;if(v.k>0&&!v.lob&&!v.tv)err(`no mirror g${i}`);if(/undefined|NaN|\[object/.test(JSON.stringify(v)))err(`undef g${i} `+JSON.stringify(v).match(/.{60}(undefined|NaN|\[object).{40}/)?.[0])}},sendTv:v=>{if(v.html){tvv=v;if(/undefined|NaN|\[object/.test(v.html))err(`tv undef g${i}`)}}});
 const K=[...Array(n)].map((_,j)=>'k'+j);room.claim('t');for(const k of K){room.open(k);room.msg(k,{join:'لاعب'+k.slice(1)})}
 await null;const flush=()=>new Promise(r=>setImmediate(r));await flush();room.tvMsg({k:tvv.k,a:'mode',x:mode});await flush();
 const s0=room.peek().S.played;room.menu();await flush();room.pick(i);await flush();
 for(let t=0;t<6000;t++){const p=room.peek();if(p.S.played>s0)break;
  if(chaos&&t%9===4){const L=[...p.P.values()],q=L[Math.floor(Math.random()*L.length)];room.msg(K[0],{ctl:'move',p:q.id,s:Math.floor(Math.random()*mode)});room.msg(K[0],{ctl:'ren',p:q.id,x:'اسم'+t});room.msg(K[0],{ctl:'ren',s:0,x:'فريق'+t})}
  if(chaos&&t===60){const q=[...p.P.values()].at(-1);if(q.id!=='p1')room.msg(K[0],{ctl:'out',p:q.id})}
  for(const k of K){const v=V[k];if(!v)continue;const s=o=>{try{room.msg(k,{k:v.k,...o})}catch(e){err(`g${i} m${mode} `+e.stack.slice(0,260))}};
   if(v.buzz&&Math.random()<.3)s({a:'buzz'});if(v.input&&v.k>0&&Math.random()<.5)s({a:'text',x:'كلمة'+Math.floor(Math.random()*9)});
   const B=(v.btns||[]).filter(x=>!/رجوع|سامحناه|جولة أسئلة ثانية|إنهاء|تخطّي|عدّل النقاط|للرئيسية/.test(x[1]));if(B.length&&Math.random()<.6)s({a:B[Math.floor(Math.random()*B.length)][0]});
   if(v.grid&&Math.random()<.5){const g=v.grid.filter(x=>x[0]);if(g.length)s({a:g[Math.floor(Math.random()*g.length)][0]})}}
  await flush();off+=400;try{room.beat()}catch(e){err(`beat g${i} `+e.stack.slice(0,260))}await flush();
  const tx=tvv.html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');if(!chaos&&mode===2&&/جاب|\(لاعب|عرفها|خطف|مثّل|عليه الجواب/.test(tx))(samples[i]??=new Set()).add(tx.slice(0,190));phases++}
 if(room.peek().S.played<=s0)err(`STUCK g${i} mode${mode} n${n} chaos${chaos}: `+tvv.html.replace(/<[^>]+>/g,' ').slice(0,120))}
const J=[];for(let i=0;i<19;i++)for(const [m,n,c] of [[1,6,0],[2,6,0],[2,6,1],[4,9,0],[4,9,1],[2,4,0],[2,12,0],[1,4,0],[2,5,1],[2,8,1],[4,8,0]]){if(i===17+0&&0)continue;J.push([m,n,i,c])}
const {peek}=createRoom({data:{},store(){},url:'a/1',send(){},sendTv(){}}),G=peek().GAMES;
for(const j of J){if(G[j[2]][0]==='code'&&j[0]!==2)continue;await game(...j)}
console.log('games',J.length,'steps',phases);for(const [e,c] of errs)console.log(c,e);for(const k in samples){console.log(G[k][1]);[...samples[k]].slice(0,3).forEach(x=>console.log('   ',x))}
