// يلعب تحدي 6 ألعاب كامل لين التتويج، بكل الألعاب وبأعداد وفرق مختلفة. بدون سيرفر.
import {createRoom} from '../../src/room.js';
const R0=Date.now;let off=0,bad=0;Date.now=()=>R0.call(Date)+off;const fl=()=>new Promise(r=>setImmediate(r)),rn=A=>A[Math.floor(Math.random()*A.length)];
async function run(mode,n,L,leave){const V={};let tv;const r=createRoom({data:{screen:true},store(){},url:'https://x/1',tvs:()=>1,send:(k,v)=>{if(v.k!==undefined)V[k]=v},sendTv:v=>{if(v.html)tv=v}});
 const K=[...Array(n)].map((_,i)=>'k'+i);r.claim('t');for(const k of K){r.open(k);r.msg(k,{join:'لاعب'+k})}await fl();r.tvMsg({k:tv.k,a:'mode',x:mode});await fl();r.menu();await fl();
 const nx=()=>r.peek().cur.next;nx().find(x=>x[0]==='تحدي 6 ألعاب')[1]();await fl();if(L)for(const i of L)r.peek().cur.tap(i);else nx()[1][1]();await fl();nx()[0][1]();await fl();const S=r.peek().S,G=r.peek().GAMES,pl=S.ch?.L.map(i=>G[i][1]);if(!S.ch){bad++;return console.log('FAIL ما بدأ',mode,n,L)}
 let left=0,starts=0;for(let t=0;t<30000&&S.ch;t++){const c=r.peek().cur;if(leave&&!left&&S.ch.done.length===3){left=1;r.close?.(K.at(-1));r.msg(K[0],{ctl:'out',p:[...r.peek().P.values()].at(-1).id});K.pop();await fl()}
  const html=tv.html;{const q=c.next?.find(x=>x[0]==='سريعة');if(q){q[1]();await fl();continue}}
  if(/اللعبة الجاية|بدأ التحدي|باقي \d من|نبدّلها بلعبة/.test(html)||/سامحن|كمّل|ابدأ|ابدئي/.test(c.next?.map(x=>x[0]).join()||'')){const b=c.next.find(x=>/سامحن/.test(x[0]))||c.next[0];if(b[0]==='اللعبة الجاية')starts++;b[1]();await fl();continue}
  for(const k of K){const v=V[k];if(!v)continue;const s=o=>r.msg(k,{k:v.k,...o});if(v.buzz&&Math.random()<.3)s({a:'buzz'});if(v.input&&v.k>0&&Math.random()<.5)s({a:'text',x:'زقطط'+Math.floor(Math.random()*9)});const B=(v.btns||[]).filter(x=>!/رجوع|جولة أسئلة ثانية|إنهاء|تخطّي|عدّل النقاط|للرئيسية|ختام|إلغاء|قضية ثانية/.test(x[1]));if(B.length&&Math.random()<.6)s({a:rn(B)[0]});if(v.grid&&Math.random()<.5){const g=v.grid.filter(x=>x[0]);if(g.length)s({a:rn(g)[0]})}}
  await fl();off+=400;r.beat();await fl()}
 const ok=!S.ch&&starts<=(leave?7:6)&&/بطل|تعادل/.test(tv.html);if(!ok)bad++;console.log(ok?'ok  ':'FAIL',`فرق${mode} لاعبين${n}${leave?' وواحد طلع':''}`,pl.join('، '),ok?'':`| بدايات ${starts} | ${S.ch?.done.length} | `+tv.html.replace(/<[^>]+>/g,' ').slice(0,120))}
const part=+(process.argv[2]??0),J=[[2,6,[0,4,5,9,10,11]],[2,6,[12,1,2,3,13,18]],[2,6,[7,8,15,6,17,14]],[2,6,[16,17,18,0,1,2]],[1,6],[1,4],[1,2],[2,4],[2,2],[4,8],[2,4,[17,18,0,10,11,12],1],[1,4,[18,0,4,10,11,12],1]];
for(const j of J.filter((_,i)=>i%3===part))await run(...j);console.log('bad',bad);process.exit()
