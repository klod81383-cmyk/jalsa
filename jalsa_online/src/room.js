// محرك جلّسة: كل قواعد اللعب هنا، ويشتغل داخل السيرفر. الشاشة والجوالات تعرض بس.
import {C} from './content.js';
import {BANK,PICS} from './bank.js';
import {PACKS} from './packs.js';
import {M} from './more.js';
import {COURT} from './court.js';
import {MOREQ} from './cats.js';
import {HANDQ} from './facts_hand.js';
import {gen,genKey,genShare} from './gen.js';
import {female} from '../public/names.js';

// send(key, obj) يرسل لجوال، sendTv(obj) يرسل لكل الشاشات، store(data) يحفظ
export function createRoom({send,sendTv,store,data,url,pack,tvs=()=>1,shop=null,shopAsk=null}){
const rnd=a=>a[Math.floor(Math.random()*a.length)],mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// مذكر ومؤنث: {مذكر|مؤنث}. العلامة أول القوس تقول عن مين: بدونها صاحب الجملة، # المدعي، ~ الفاعل، @ القاضي، ^ الأول، & الأخير
const GX=/\{([#~^&@]?)([^{}|<>]*)\|([^{}|<>]*)\}/g,gz=(x,o)=>String(x).replace(GX,(a,t,m,f)=>(t||'%') in o?o[t||'%']?f:m:a),gd=x=>typeof x==='string'?x.replace(GX,'$2'):x,g=(p,m,f)=>p?.f?f:m,gn=g;
// طقطقة ما ترجع نفس الجملة لين يخلص أكثر من نصها
const said={},T=(k,w)=>{const A=C.tease[k],L=said[k]??=[],x=rnd(A.filter(y=>!L.includes(y)));L.push(x);if(L.length>A.length*.6)L.shift();return w===undefined?gd(x):w===null?x:gz(x,{'%':w})};
let due=false;const push=()=>{if(due)return;due=true;queueMicrotask(()=>{due=false;emit()})};
let fxn=0,fxq=[];const fire=n=>{fxq=[...fxq.slice(-3),[++fxn,n]];push()};
const snd=Object.fromEntries(['ok','bad','buzz','tick','end','win','drum','whoosh','night','shot','cash','laugh'].map(n=>[n,()=>fire(n)])),confetti=()=>fire('confetti');
const COL=['#5fe0cf','#ffcb45','#ff8fa3','#a6e34d','#8fc7ff','#ffa04d','#e3b5ff','#fff27a','#7af0a5','#ffc9b0','#c9d6ff','#f5a3e0'];
const eyes=(x,y,sad)=>`<g transform="translate(${x} ${y})"><ellipse cx="-17" rx="8" ry="11" fill="#fff"/><ellipse cx="17" rx="8" ry="11" fill="#fff"/><circle cx="-15" cy="2" r="5" fill="#210a0c"/><circle cx="19" cy="2" r="5" fill="#210a0c"/><path d="${sad?'M-13 30q15-18 28 0':'M-13 18q15 18 28 0z'}" fill="${sad?'none':'#210a0c'}" stroke="#210a0c" stroke-width="${sad?5:0}" stroke-linecap="round"/>${sad?'<path d="M22 14q-9 14 0 17 9-3 0-17" fill="#6cc6ff"/>':''}</g>`;
const dallah=s=>`<g class="${s?'sad':'bob'}"><path d="M205 128c52-6 58 92-4 96" fill="none" stroke="#1d8d83" stroke-width="16"/><path d="M96 134C66 120 52 92 22 84c8 34 22 80 72 96z" fill="#3cc3b3"/><path d="M98 112h104c-8 34 26 62 26 106 0 34-24 50-78 50s-78-16-78-50c0-44 34-72 26-106z" fill="#5fe0cf"/><path d="M176 112h26c-8 34 26 62 26 106 0 34-24 50-78 50 60-14 52-90 26-156z" fill="#3cc3b3"/><path d="M92 112q58-62 116 0z" fill="#3cc3b3"/><path d="M150 82V54" stroke="#1d8d83" stroke-width="9"/><circle cx="150" cy="48" r="12" fill="#fff4e3"/><path d="M78 236h144" stroke="#fff4e3" stroke-width="7" stroke-dasharray="14 9"/>${eyes(146,172,s)}</g>`;
const finjan=s=>`<g class="${s?'sad':'bob two'}"><path d="M352 118q-14-18 0-34t0-34M392 118q-14-18 0-34t0-34" fill="none" stroke="#fff4e3" stroke-width="7" stroke-linecap="round"/><path d="M296 146h152c0 74-26 122-76 122s-76-48-76-122z" fill="#ffcb45"/><path d="M414 146h34c0 74-26 122-76 122 34-22 44-74 42-122z" fill="#eda41f"/><ellipse cx="372" cy="146" rx="76" ry="17" fill="#fff4e3"/><ellipse cx="372" cy="148" rx="62" ry="11" fill="#6b3a17"/><path d="M320 238h104" stroke="#a81c26" stroke-width="7" stroke-dasharray="14 9"/>${eyes(370,192,s)}</g>`;
const both=(c='')=>`<svg class="pic ${c}" viewBox="0 20 480 280" aria-hidden="true"><ellipse cx="240" cy="280" rx="226" ry="16" fill="#0003"/>${dallah()}${finjan()}</svg>`;
const loserPic=()=>`<svg class="pic s" viewBox="270 20 200 270" aria-hidden="true">${finjan(1)}</svg>`,winPic=()=>`<svg class="pic s" viewBox="10 20 250 270" aria-hidden="true">${dallah()}</svg>`;

/* ---------- الحالة ---------- */
const GAMES=[['quiz','أسرع يد','أول واحد يضغط يجاوب. 10 أسئلة سريعة وسهلة، والسرعة هي اللي تفرّق. الغلط يخصم نص النقاط، وآخر سؤال رهان.'],['act','ولا كلمة','مثّلوا المشهد بدون صوت. كل وحدة تنعرف عليها 100.'],['ban','ممنوع تقول','اشرحوا الكلمة بدون الممنوعات. والمراقب عينه عليكم: كل غلطة ناقص 50.'],['cnt','عدّ لي','واحد يعدّ أشياء بصوت عالي قبل ما يخلص الوقت، وخويه يحسب له. كل وحدة 20 لفريقهم، وتوصيل الهدف عليه 100 زيادة.']];
const ICON=[`<circle cx="50" cy="56" r="36" fill="#7a0d0d"/><circle cx="50" cy="48" r="36" fill="#ff3b30"/><ellipse cx="40" cy="34" rx="14" ry="7" fill="#ff8a80"/>`,`<path d="M14 16q36 14 72 0v36q0 34-36 40-36-6-36-40z" fill="#fff4e3"/><path d="M26 40q8-10 16 0M58 40q8-10 16 0" stroke="#210a0c" stroke-width="6" fill="none"/><path d="M30 58q20 28 40 0z" fill="#210a0c"/>`,`<circle cx="50" cy="50" r="38" fill="#fff4e3" stroke="#d3131f" stroke-width="12"/><path d="M24 24 76 76" stroke="#d3131f" stroke-width="12"/><path d="M32 52h36" stroke="#210a0c" stroke-width="9"/>`,`<rect x="42" y="4" width="16" height="14" fill="#c9ff5e"/><circle cx="50" cy="56" r="38" fill="#fff4e3"/><path d="M50 56V30M50 56l18 10" stroke="#210a0c" stroke-width="8" stroke-linecap="round"/>`].map(x=>`<svg viewBox="0 0 100 100" aria-hidden="true">${x}</svg>`);
// الشخصيات: الرسم في public/av.js، والعدد هنا لازم يطابقه
const ROOM_CHARS=12,ROOM_ACC=8,avOk=x=>typeof x==='string'&&/^\d{1,2}\.\d$/.test(x)&&parseInt(x)<ROOM_CHARS&&+x.split('.')[1]<ROOM_ACC;
const freeAv=()=>{const u=new Set([...P.values()].map(p=>parseInt(p.av))),A=[...Array(ROOM_CHARS).keys()];return rnd(A.filter(i=>!u.has(i)).concat(u.size>=ROOM_CHARS?A:[]))+'.0'};
// av صورة اللاعب، pn صورته مع اسمه، crew صور مجموعة
const av=(p,c='',x)=>`<a-v class="av ${c}" data-av="${x||p.av}" style="--c:${S.sides[p.s]?.c||'#fff4e3'}"></a-v>`,pn=p=>av(p)+esc(p.name)+crown(p),crew=(L,c='bob',acc)=>`<div class="crew">${L.map(p=>av(p,'xl '+c,acc===undefined?0:parseInt(p.av)+'.'+acc)).join('')}</div>`;
const TEAMS=['فريق الدلة','فريق الفنجال','فريق الجمر','فريق التمر'];
// p.id رقم عام يشوفه الكل، و p.key سر جهاز اللاعب وما ينرسل لأحد
const P=new Map();
let S=data.S||{mode:2,sides:[],seen:{},played:0,lead:null,screen:data.screen?1:0,pid:0,tv:null},G={},cur={},seq=Date.now()%1e9,left=0,paused=false,gg='';
(data.P||[]).forEach(p=>P.set(p.id,{...p,on:false}));P.forEach(p=>{if(!avOk(p.av))p.av=freeAv();p.f??=female(p.name)});
S.used??=[];S.packs??=[];
const save=()=>store({S,P:[...P.values()]});
const online=()=>[...P.values()].filter(p=>p.on),mem=i=>online().filter(p=>p.s===i),active=()=>S.sides.map((_,i)=>i).filter(i=>mem(i).length);
const newSide=(name,c)=>({name,c,score:0,gp:0,cards:2,fx:{},plays:0});
const leader=()=>{const l=P.get(S.lead);return l&&l.on?l:online()[0]};
const chat=new Map(),seenC=new Map();let cid=0;
// قائد الفريق: يختاره فريقه بالتصويت. إذا انتقل لفريق ثاني تروح القيادة
const capOf=i=>{if(S.mode===1)return null;const p=P.get(S.sides[i]?.cap);return p&&p.s===i?p:null},crown=p=>capOf(p.s)===p?' 👑':'';
const START={},MODES={1:'كل واحد لحاله',2:'فريقين',3:'3 فرق',4:'4 فرق'};
function seat(p){
 if(S.mode===1){S.sides.push(newSide(p.name,COL[S.sides.length%12]));p.s=S.sides.length-1;return}
 const n=S.sides.map((_,i)=>[...P.values()].filter(q=>q!==p&&q.s===i).length);p.s=n.indexOf(Math.min(...n));
}
function setMode(n){chat.clear();seenC.clear();P.forEach(p=>{if(!p.on)P.delete(p.id)});S.mode=n;S.played=0;S.best={};S.sides=n===1?[]:TEAMS.slice(0,n).map((t,i)=>newSide(t,COL[i]));P.forEach(p=>{delete p.to;p.s=-1;p.turns=p.ok=p.no=0});P.forEach(seat)}
if(!S.sides.length&&S.mode>1)setMode(S.mode);
const add=(i,n)=>{S.sides[i].score+=n;S.sides[i].gp+=n};
S.best??={};
// صح ورا صح: كل ثالث جواب عليه 50 زيادة. وإحصائيات اللاعب لجوائز الختام
// في «فردي» الطرف شخص واحد، فالكلام على حسبه
const sf=i=>S.mode===1?mem(i)[0]?.f||0:0;
const does=(i,all,m,f)=>S.mode>1?all:sf(i)?f:m;
const hit=p=>{const s=S.sides[p.s];p.ok=(p.ok||0)+1;s.st=(s.st||0)+1;if(s.st%3)return 0;add(p.s,50);return 50};
const miss=p=>{p.no=(p.no||0)+1;S.sides[p.s].st=0};
const fire3=i=>`<p class="pop">${sd(i)} مولّع! ${S.sides[i].st} ورا بعض <b dir="ltr">+50</b></p>`;
// رقم الليلة: أحسن دور في التمثيل والممنوع والعدّ
const best=(g,n,name)=>{const b=S.best[g];if(n<2||b&&n<=b.n)return'';S.best[g]={n,name};return b?`كسر رقم ${b.name}! الرقم الحين ${n}`:''};
// طقطقة على الترتيب
const gap=()=>{const r=active().sort((x,y)=>S.sides[y].score-S.sides[x].score);if(r.length<2)return'';const a=S.sides[r[0]],b=S.sides[r.at(-1)],d=a.score-b.score,L=d===0?C.gap.tie:d<=150?C.gap.near:d<=600?C.gap.mid:C.gap.far;return gz(rnd(L),{'^':sf(r[0]),'&':sf(r.at(-1))}).replace('%a',a.name).replace('%b',b.name).replace('%d',d)};
/* ---------- بنك الأسئلة: ما يتكرر سؤال بين كل الألعاب ---------- */
// الأسئلة المكتوبة باليد (q وp) موجودة دائماً، والبنك الكبير مقسّم حزم (a وb) تنفتح وحدة وحدة.
// S.used فيه كل سؤال انلعب، و x7 معناها إن الحزمة 7 انفتحت. الجوالات تحفظه وترجّعه، فما يتكرر حتى في جلسة ثانية
const freshOf=(ids)=>{const u=new Set(S.used);let f=ids.filter(x=>!u.has(x));if(!f.length){const s=new Set(ids);S.used=S.used.filter(x=>!s.has(x));f=ids}return f};
const spend=id=>{S.used.push(id);return id};
const takeFrom=(k,A)=>{const id=spend(rnd(freshOf(A.map((_,i)=>k+i))));return A[+id.slice(k.length)]},take=k=>takeFrom(k+'.',C[k]);
const packOn=new Map(),wurl=s=>!s?'':s[0]==='*'?'https://commons.wikimedia.org/wiki/Special:FilePath/'+s.slice(1)+'?width=500':s;
// الحزم الكبيرة (public/q) موقفة: أسئلتها كانت عن أشياء ما يعرفها أحد. المولّد والأسئلة المكتوبة تكفي
pack=null;S.packs=[];
let BIDS={},PIDS=[],CATN=[];
// أسئلة موقفة: مكررة أو صعبة زيادة. ما نحذفها من الملفات عشان أرقام الباقي ما تتغيّر
const OFF=new Set('q83 q89 q91 q92 q93 q94 q95 h97 h145 h146 h147 h148 h149 h151 h152 z30 z33 z50'.split(' '));
function index(){
 BIDS={};PIDS=[{},{},{}];
 const q=(x,id)=>OFF.has(id)||((BIDS[x[0]]??=[[],[],[]])[x[1]-1]).push(id),p=(x,id)=>(PIDS[x[1]-1][x[0]]??=[]).push(id);
 BANK.forEach((x,i)=>q(x,'q'+i));MOREQ.forEach((x,i)=>x[0]==='وش يعني؟'&&x[1]===1||q(x,'z'+i));HANDQ.forEach((x,i)=>q(x,'h'+i));PICS.forEach((x,i)=>p(x,'p'+i));
 for(const [n,d] of packOn){d.b.forEach((x,i)=>q(x,`a${n}.${i}`));d.p.forEach((x,i)=>p(x,`b${n}.${i}`))}
 CATN=Object.keys(BIDS)}
index();
const itemOf=id=>{const k=id[0];if(k==='q')return BANK[+id.slice(1)];if(k==='z')return MOREQ[+id.slice(1)];if(k==='h')return HANDQ[+id.slice(1)];if(k==='p')return PICS[+id.slice(1)];const [n,i]=id.slice(1).split('.').map(Number),d=packOn.get(n);return(k==='a'?d.b:d.p)[i]};
const inPack=(x,n)=>x.startsWith(`a${n}.`)||x.startsWith(`b${n}.`);
function dropPack(n){packOn.delete(n);S.packs=S.packs.filter(x=>x!==n);S.used=S.used.filter(x=>!inPack(x,n))}
let loading=false,tried=0;
function fill(){
 if(loading||!pack||!PACKS)return;
 const u=new Set(S.used),all=[...Array(PACKS).keys()].filter(i=>!packOn.has(i));let f=all.filter(i=>!u.has('x'+i));
 if(!f.length){S.used=S.used.filter(x=>x[0]!=='x'||packOn.has(+x.slice(1)));f=all}
 if(!f.length)return;const n=rnd(f);loading=true;
 pack(n).then(d=>{packOn.set(n,d);S.packs.push(n);S.used.push('x'+n);if(S.packs.length>3&&!G.g)dropPack(S.packs[0]);index();tried=0;save()})
  .catch(e=>{console.error('pack',e);tried++}).finally(()=>{loading=false;if(tried&&tried<3)fill()})}
// حزمة جديدة إذا انلعب ثلث الموجود
function topUp(){let all=0,u=0;for(const d of packOn.values())all+=d.b.length+d.p.length;for(const x of S.used)if(/^[ab]\d/.test(x))u++;if(!packOn.size||u>all/3)fill()}
// بعد ما يرجع السيرفر من النوم: نفتح نفس الحزم
if(pack&&S.packs.length){loading=true;Promise.all(S.packs.map(n=>pack(n).then(d=>packOn.set(n,d)).catch(()=>{}))).then(()=>{S.packs=S.packs.filter(n=>packOn.has(n));index();loading=false;topUp()})}
// الأسئلة المركّبة (gen.js): نحفظ بصمة آخر 1500 سؤال عشان ما تتكرر في الجلسة
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
function made(cat,l,typed){const u=new Set(S.gen??=[]),q=gen(cat,l,{has:k=>u.has(hash(k))},typed);if(q){S.gen.push(hash(genKey(q)));if(S.gen.length>1500)S.gen.splice(0,300)}return q}
// سؤال بمستوى معيّن (1 إلى 3)، ومن فئة معيّنة أو من أي فئة
// MIXC للألعاب اللي ما تختار فئة، وFASTC لـ«أسرع يد»: فئات يعرفها الكل
const FASTC=['السعودية','إسلاميات','ثقافة عامة','جغرافيا','عواصم','كورة','حيوانات','أكل','تقنية','سيارات','كمّل المثل','شركات','جسم الإنسان','ألعاب فيديو','فضاء','أفلام وأنمي','نجوم الكورة'],MIXC=[...FASTC,'تاريخ','لغة وأمثال','معالم','مدن العالم','علوم','رياضة','كورة سعودية','مشاهير العالم','فلوس وعملات'],lastC=[];
const anyCat=A=>{const c=rnd(A.filter(x=>!lastC.includes(x)));lastC.push(c);if(lastC.length>7)lastC.shift();return c};
function ask1(l,cat,typed){
 cat??=anyCat(MIXC);const H=BIDS[cat]?.[l-1]||[];
 if(!H.length||Math.random()<genShare(cat)){const g=made(cat,l-1,typed);if(g)return g}
 if(!H.length)return ask1(l,'ثقافة عامة',typed);
 const b=itemOf(spend(rnd(freshOf(H)))),q=b.slice(2,7);q.img=wurl(b[7]);q.cat=b[0];return q}
const img=(s,c='')=>s?`<img class="qi ${c}" src="${esc(s)}" alt="" referrerpolicy="no-referrer">`:'';
// رمز كل فئة: يطلع في اختيار الفئات، ومكان الصورة إذا السؤال ما له صورة
const MATH='حسبة سريعة',ACT='ولا كلمة',EMO={'السعودية':'🌴','إسلاميات':'🕌','تاريخ':'📜','لغة وأمثال':'✍️','كمّل المثل':'💬','وش يعني؟':'🗣️','ألغاز':'🧩','ثقافة عامة':'💡','كتب ولوحات':'📚','جغرافيا':'🌍','عواصم':'🏛️','مدن العالم':'🏙️','معالم':'🗼','طبيعة':'🏔️','مشاهير العالم':'🌟','شركات':'🏢','فلوس وعملات':'💰','مطارات وجامعات':'✈️','كورة':'⚽','كورة سعودية':'🏟️','نجوم الكورة':'👟','أندية وملاعب':'🏆','رياضة':'🥇','نجوم السلة':'🏀','نجوم التنس':'🎾','أفلام وأنمي':'🎬','سينما ومسلسلات':'📺','ألعاب فيديو':'🎮','ألعاب وسيارات':'🕹️','سيارات':'🚗','تقنية':'💻','علوم':'🔬','اختراعات وعلماء':'🧪','حسبة سريعة':'🔢','فضاء':'🚀','حيوانات':'🐾','جسم الإنسان':'🫀','أكل':'🍽️','ولا كلمة':'🤐','صور أعلام':'🏳️','صور معالم':'🗺️','صور حيوانات':'🦁','صور أكلات':'🍔','صور فواكه وخضار':'🍉','صور سيارات':'🏎️','صور أشياء':'📷'},emo=c=>EMO[c]?EMO[c]+' ':'';
const qh=(q,pop='',c='big')=>`<div class="qx">${q.img?img(q.img).replace('<img ',`<img data-e="${EMO[q.cat]||'💡'}" `):EMO[q.cat]?`<span class="qe">${EMO[q.cat]}</span>`:''}<p class="${c} ${pop}">${q[0]}</p></div>`;
const usedOk=t=>typeof t==='string'&&t.length<12000&&/^[\w.,]*$/.test(t);
function merge(t){if(!usedOk(t)||!t)return;const L=t.split(',').slice(0,3000).filter(x=>x.length<12&&!/^[ab]\d/.test(x)),u=new Set(S.used);
 // أحد لعب الحزمة المفتوحة في جلسة ثانية: نبدّلها قبل ما نبدأ
 if(!S.played&&!G.g)for(const n of [...S.packs])if(L.includes('x'+n)&&!S.used.some(x=>inPack(x,n))){dropPack(n);index()}
 L.forEach(x=>u.add(x));S.used=[...new Set([...S.used,...u])]}
// الحزمة ما تنحسب على الجوال إلا إذا انلعب منها
const usedOut=()=>{const s=usedAll();return s.length<11900?s:s.slice(s.indexOf(',',s.length-11900)+1)};
const usedAll=()=>{const o=new Set();for(const x of S.used)if(/^[ab]\d/.test(x))o.add('x'+x.slice(1).split('.')[0]);return S.used.filter(x=>x[0]==='x'?!packOn.has(+x.slice(1))||o.has(x):!/^[ab]\d/.test(x)).join(',')};
const sd=i=>`<span class="chip" style="--c:${S.sides[i].c}">${esc(S.sides[i].name)}</span>`;
const strip=()=>`<div class="sides">${S.sides.map((s,i)=>S.mode===1&&!mem(i).length&&!s.score?'':`<div class="side" style="--c:${s.c}">${esc(s.name)}<span class="num" dir="ltr">${s.score}</span></div>`).join('')}</div>`;

/* ---------- شات الفريق: كل فريق يشوف رسايله بس، وما يطلع على الشاشة ---------- */
// 0 مفتوح، 1 مقفل عشان الغش، 2 ما فيه فرق، 3 السباي ماستر
const shut=p=>S.mode===1?2:!G.g||G.end?0:G.knew?.has(p.id)||G.sp?.includes(p.id)?3:['out','maf','mind','taste','lie','judge'].includes(G.g)||cur.mute?.(p)?1:0;
function chatSync(p){let c=seenC.get(p.id);if(!c||c.s!==p.s)seenC.set(p.id,c={s:p.s,from:cid});const w=shut(p),L=chat.get(p.s)||[],sig=w+'.'+(L.at(-1)?.n||0);if(c.sig===sig)return;c.sig=sig;send(p.key,{chat:w?[]:L.filter(m=>m.n>c.from).map(m=>[m.n,m.by,m.x,m.id===p.id?1:0]),shut:w,team:S.sides[p.s]?.name||''})}
function chatSay(p,x){x=x.replace(/\s+/g,' ').trim().slice(0,120);const n=Date.now(),c=seenC.get(p.id);if(!x||!c||shut(p)||n-(c.at||0)<400)return;c.at=n;let L=chat.get(p.s);if(!L)chat.set(p.s,L=[]);L.push({n:++cid,id:p.id,by:p.name,x});if(L.length>40)L.shift();push()}
/* ---------- تحكم الليدر: يشتغل في أي مرحلة ---------- */
function ctl(x){
 if(x==='pause'){if(paused||G.g){paused=!paused;push()}return}
 if(!['again','menu','home'].includes(x)||!G.g)return;
 // لعبة ما كملت: نقاطها تنشال
 paused=false;S.sides.forEach(s=>{if(!G.end)s.score-=s.gp;s.gp=0;s.fx={}});
 if(x==='home')return lobby();if(x==='menu')return menu();if(lock(G.i))return menu();G={i:G.i,g:G.g};seats();intro();
}
/* ---------- تفاعلات الجوال: 5 كل 8 ثواني لكل لاعب ---------- */
const rxT=new Map();
function react(p,i){if(i<0||i>3)return;const n=Date.now(),L=(rxT.get(p.id)||[]).filter(t=>n-t<8000);if(L.length>=5||n-(L.at(-1)||0)<350)return;L.push(n);rxT.set(p.id,L);
 const v={rx:[i,p.av,S.sides[p.s].c,p.name]};sendTv(v);if(S.screen===0)P.forEach(q=>q.on&&send(q.key,v))}
/* ---------- كاشف الغش: اللي يطلع من الصفحة وقت اللعب ينفضح عند الكل ---------- */
function snitch(x){P.forEach(q=>q.on&&send(q.key,{note:x}));sendTv({note:x})}
const says=(k,p,s)=>T(k,p.f||0).replaceAll('%',()=>p.name).replaceAll('#',()=>s);
// فزع لكم فلان، ونكبكم فلان: واحد من اللي صحّوا وواحد من اللي غلطوا. النص بدون تنظيف، فلازم esc وقت العرض
const F=(W,L,k)=>{const one=(A,x)=>{const p=rnd(A);return says(S.mode===1?x+'S':x==='nk'&&capOf(p.s)===p&&Math.random()<.5?'nkCap':x,p,S.sides[p.s].name)};W=(W||[]).filter(Boolean);L=(L||[]).filter(Boolean);return[W.length&&one(W,'fz'),L.length&&one(L,'nk')].filter(Boolean).join(' ◆ ')||T(k)};
const PH=(q,p,ok)=>q===p?ok?S.mode===1?g(p,'كفو! جبتها','كفو! جبتيها'):'كفو! فزعت لهم':S.mode===1?'غلط!':'نكبت ربعك!':S.mode===1||q.s!==p.s?p.name+(ok?g(p,' جابها',' جابتها'):g(p,' غلط',' غلطت')):ok?p.name+g(p,' فزع لكم',' فزعت لكم'):g(p,'نكبكم ','نكبتكم ')+p.name;
function away(p){p.aw??=Date.now()}
function back(p){const s=Math.round((Date.now()-p.aw)/1000);delete p.aw;if(!p.awd)return;delete p.awd;if(G.g&&!G.end&&!paused)snitch(says('back',p,s<=2?'ثانيتين':s<=10?s+' ثواني':s<120?s+' ثانية':'غيبة طويلة'))}
// ثانية ونص سماح عشان اللي نزّل الإشعارات بالغلط، وما نكرر على نفس الشخص خلال 15 ثانية
function watch(n){if(paused||!G.g||G.end||!cur.time)return;P.forEach(p=>{if(!p.aw||p.awd||n-p.aw<1500||n-(p.awt||0)<15000)return;p.awd=1;p.awt=n;p.awn=(p.awn||0)+1;snitch(says(p.awn>1?'again':'cheat',p,p.awn))})}
/* ---------- الاتصال ---------- */
const byKey=key=>[...P.values()].find(p=>p.key===key);
function emit(){
 const L=leader(),html=cur.tv(),mir=cur.mir?cur.mir():html,clock={left:cur.time?Math.max(0,Math.round(left)):0,go:cur.time&&!paused?1:0,loop:loopOf(),fx:fxq};
 for(const p of P.values()){if(!p.on)continue;
  const v={...(cur.ph?.(p)||{t:'{تابع|تابعي} اللي فوق'})};
  v.k=cur.k;v.me=p.name;v.av=p.av;v.tn=S.mode>1?(crown(p)?g(p,'👑 قائد ','👑 قائدة '):'')+S.sides[p.s].name:'';v.pt=S.sides[p.s].score;v.c=S.sides[p.s].c;v.g=gg;if(cur.sync)v.used=usedOut();
  if(p===L){v.L=1;v.btns=[...(v.btns||[]),...(cur.next||[]).map((n,i)=>['L'+i,n[0],'lead'])]}
  // كلام الجوال على حسب صاحبه
  const z=x=>typeof x==='string'?gd(gz(one(x),{'%':p.f||0})):x;for(const k of['t','s','big','hint'])if(v[k])v[k]=z(v[k]);if(v.btns)v.btns=v.btns.map(b=>[b[0],z(b[1]),b[2]]);if(v.input)v.input={...v.input,ph:z(v.input.ph),go:z(v.input.go)};if(v.mini)v.mini=v.mini.map(b=>[b[0],z(b[1])]);v.f=p.f?1:0;
  if(!paid())v.lock=1;v.tv=mir;v.left=clock.left;v.go=clock.go;if(S.screen===0&&p===L){v.loop=clock.loop;v.fx=fxq}
  v.paused=paused?1:0;v.run=G.g?1:0;if(p===L)v.tm={s:S.mode>1?S.sides.map(s=>[s.name,s.c]):[],p:[...P.values()].map(q=>[q.id,q.name,q.s,q.on?1:0,q.to??-1,q===p?1:0,q.f?1:0])};chatSync(p);send(p.key,v)}
 sendTv({run:G.g?1:0,...clock,k:cur.k,g:gg,html,nav:(cur.next||[]).map(n=>gz(n[0],{'%':L?.f||0})),shake:cur.shake?1:0,full:(cur.time||0)*1000,quiet:cur.quiet?1:0,scr:S.screen,paused:paused?1:0});
}
// fs: اختارها بنفسه، فما نخمّن مرة ثانية إذا تغيّر الاسم
const sex=(f,name)=>f===0||f===1?{f,fs:1}:{f:female(name)};
const askName=key=>send(key,{join:1,k:-1,t:'حياك في جلّسة',s:'اسمك أول، والأسماء المستعارة على مسؤوليتك.',input:{ph:'اسمك',go:'ادخل الجلسة',max:14}});
function open(key){const p=byKey(key);if(p){p.on=true;if(p.aw)back(p);const c=seenC.get(p.id);if(c)c.sig='';refresh()}else askName(key)}
function close(key){const p=byKey(key);if(p){p.on=false;refresh()}}
function msg(key,d){
 if(!d||typeof d!=='object')return;
 let p=byKey(key);
 if(typeof d.join==='string'){
  if(!cur.sync&&!S.played&&!G.g)merge(d.used);if(!packOn.size)fill();const name=d.join.trim().slice(0,14);if(!name)return;
  if(!p){if(online().length>=12)return send(key,{k:-2,t:'الجلسة ممتلئة',s:'12 لاعب هو الحد. لازم يطلع أحد أول.'});
   p={id:'p'+(++S.pid),key,name,on:true,turns:0,s:-1,av:avOk(d.av)?d.av:freeAv(),...sex(d.f,name)};P.set(p.id,p);if(!P.has(S.lead))S.lead=p.id;seat(p);snd.whoosh();if(typeof d.dev==='string'&&/^[a-z0-9-]{16,40}$/i.test(d.dev)){p.dev=d.dev;known(p,typeof d.was==='string'?d.was.trim().slice(0,14):'')}}
  else{p.on=true;if(avOk(d.av))p.av=d.av;if(d.f===0||d.f===1)Object.assign(p,sex(d.f))}
  if(cur.sync)merge(d.used);refresh();save();return}
 if(!p)return;
 if(d.away!==undefined)return d.away?away(p):p.aw?back(p):undefined;
 if(typeof d.pay==='string')return pay(p,d.pay.slice(0,40),1);
 if(typeof d.av==='string'){if(avOk(d.av)&&d.av!==p.av){p.av=d.av;refresh();save()}return}
 if(Number.isInteger(d.rx))return react(p,d.rx);
 if(typeof d.chat==='string')return chatSay(p,d.chat);
 if(typeof d.ctl==='string')return p!==leader()?undefined:['move','ren','out','give','mix','sex'].includes(d.ctl)?teamCtl(d):ctl(d.ctl);
 if(paused||d.k!==cur.k||typeof d.a!=='string')return;
 if(d.a==='img')return cur.pic?.(0,d.x==='1');
 if(d.a[0]==='L'&&p===leader()&&cur.next?.[+d.a.slice(1)])return cur.next[+d.a.slice(1)][1]();
 cur.on?.(p,d.a,typeof d.x==='string'?d.x.slice(0,60):'');
}
// أول شاشة تتصل تقدر تتحكم، وأي شاشة بعدها للعرض فقط
function claim(key){if(!S.tv){S.tv=key;save()}return S.tv===key}
function tvMsg(d){
 if(d&&typeof d.ctl==='string')return ctl(d.ctl);
 if(!d||paused||d.k!==cur.k)return;const x=String(d.x??'');
 if(d.a==='img')cur.pic?.(1,x==='1');
 else if(d.a==='nav')cur.next?.[+x]?.[1]();
 else if(d.a==='tap')cur.tap?.(x);
 else if(d.a==='del')cur.del?.(+x);
 else if(d.a==='kick')kick(x);
 else if(gg===''){
  if(d.a==='game'&&GAMES[+x])pick(+x);
  else if(d.a==='scr')setScreen(+x?1:0);
  else if(d.a==='mode'&&MODES[+x]){setMode(+x);refresh();save()}}
}

/* ---------- محرك المراحل ---------- */
function go(ph){cur=ph;ph.k=++seq;left=(ph.time||0)*1000;gg=ph.g??G.g??'';push();save()}
const loopOf=()=>null; // موسيقى الخلفية موقفة، والمؤثرات باقية
const refresh=push;
// في الفردي ما فيه فريق، فالكلام اللي مكتوب للفريق ينقلب لشخص واحد
const SOLO=[['انقفل عليكم','انقفل عليك'],['متجمدين!','{متجمد|متجمدة}!'],['راح عليكم','راح عليك'],['نمتوا عليها','{نمت|نمتي} عليها'],['خسرتوا!','{خسرت|خسرتي}!'],['استعدوا للحكم','{استعد|استعدي} للحكم'],['كم رهانكم','كم رهانك'],['أول جواب معتمد','جوابك الأول معتمد'],['أول جواب من طرفكم هو المعتمد','وش جوابك؟'],['انحسب جوابكم','انحسب جوابك'],
 ['باقي معكم','باقي معك'],['بقى لكم','بقى لك'],['اللي ما تحطونها','اللي ما {تحطها|تحطينها}'],['كم تقدرون تعدّون','كم {تقدر تعدّ|تقدرين تعدّين}'],['اختاروا','{اختر|اختاري}'],['وسائلكم جاهزة','وسائلك جاهزة'],['ثبّتوها','{ثبّتها|ثبّتيها}'],['فعّلوها قبل ما تختارون','{فعّلها قبل ما تختار|فعّليها قبل ما تختارين}'],
 ['اكتبوا الجواب','{اكتب|اكتبي} الجواب'],['أول جواب ينرسل هو المعتمد','اللي {ترسله|ترسلينه} هو المعتمد'],['جوابكم','جوابك'],['اطلعوا الخيارات','{طلّع|طلّعي} الخيارات'],['جهّزوا جواب الخطف','{جهّز|جهّزي} جواب الخطف'],['إذا غلطوا، تطلع لكم','لو طلع الجواب غلط، تطلع لك'],['اخطفوها!','{اخطفها|اخطفيها}!'],['لكم محاولة','لك محاولة'],['راحت عليكم','راحت عليك'],['ادعوا إنهم يغلطون','{ادع|ادعي} إن محد يعرفها'],['ادعوا إنهم يختارون شي تعرفونه','{ادع يطلع شي تعرفه|ادعي يطلع شي تعرفينه}'],['مقفلة عليكم','مقفلة عليك'],['ما تقدرون تخطفون','ما {تقدر تخطف|تقدرين تخطفين}'],['لكم!','لك!'],['حطيتوا كل','{حطيت|حطيتي} كل'],['قلتوا ','توقعك: '],['توقعكم','توقعك'],['خلصت اعتراضاتكم','خلصت اعتراضاتك']],
 one=x=>S.mode===1&&!['judge','maf'].includes(G.g)?SOLO.reduce((y,[a,b])=>y.replaceAll(a,b),x):x;
let t0=Date.now();
// إذا طلع الكل يوقف الوقت لين يرجع أحد
function beat(){const n=Date.now(),dt=Math.max(0,Math.min(1000,n-t0));t0=n;watch(n);if(!cur.time||paused||left<=0||!online().length)return;left-=dt;if(cur.step){const n=cur.step();if(n!==cur.at){cur.at=n;snd.whoosh();push()}}if(left<=0){left=0;const c=cur;if(!c.quiet)snd.end();c.end()}}
const CLK='<div class="clock" id="clk" role="timer"></div>';

/* ---------- اللوبي والقائمة ---------- */
const tool={},TOOLS=[['tp','اللاعبين والفرق والأسماء']];
const sub=p=>p===leader()&&tool[p.id]?{t:tool[p.id]==='lead'?'مين الليدر الجديد؟':'مين تطلّع؟',btns:[...[...P.values()].filter(q=>q!==p&&(q.on||tool[p.id]==='kick')).map(q=>['P'+q.id,q.name,tool[p.id]==='kick'?'hot':'ok']),['back','رجوع','x']]}:null;
function subOn(p,a){if(p!==leader())return false;if(a==='lead'||a==='kick')tool[p.id]=a;else if(a==='back')delete tool[p.id];else if(a[0]==='P'&&tool[p.id]){const q=P.get(a.slice(1));if(q){if(tool[p.id]==='lead')S.lead=q.id;else kick(q.id)}delete tool[p.id]}else return false;refresh();save();return true}
function kick(id){const p=P.get(id);if(!p)return;p.on=false;P.delete(id);if(S.mode===1&&!S.played&&!G.g)setMode(1);askName(p.key);refresh();save()}
function setScreen(v){S.screen=v;refresh();save()}
const short=esc(url.replace(/^https?:\/\//,'')),host=url.replace(/^https?:\/\//,'').split('/')[0],code=url.split('/').pop();
const MODE=[[1,'فردي'],[2,'فريقين'],[3,'3 فرق'],[4,'4 فرق']],ML=()=>MODE[S.mode-1][1],
 MD=()=>[[1,'فردي','كل واحد يلعب لنفسه ويتحمل نفسه'],[S.mode>1?S.mode:2,S.mode>1?ML():'فريقين','تلعبون مع بعض، والنقاط للفريق']],VIEW=[[1,'تلفزيون وجوالات'],[0,'جوالات بس']];
// اللاعبين مجمّعين حسب الفريق: [اسم الفريق, اللون, اللاعبين]
const roster=()=>S.mode===1?[['اللاعبين',null,[...P.values()]]]:S.sides.map((s,i)=>[s.name,s.c,[...P.values()].filter(p=>p.s===i)]);
const seg=(name,attr,L,at)=>`<div class="set"><span>${name}</span><div class="seg">${L.map(([v,l])=>`<button data-${attr}="${v}" class="${v===at?'on':''}" aria-pressed="${v===at}">${l}</button>`).join('')}</div></div>`;
// الليدر ينقل لاعب أو يغيّر الأسماء، ويشتغل على طول. في «الشفرة» بس يتأجل النقل لين تخلص، عشان الخريطة ما تنكشف
function seats(){P.forEach(p=>{if(p.to!==undefined){if(S.mode>1&&S.sides[p.to])p.s=p.to;delete p.to}})}
function teamCtl(d){const q=P.get(d.p),x=typeof d.x==='string'?d.x.replace(/\s+/g,' ').trim().slice(0,14):'';
 if(d.ctl==='out'){if(q&&q!==leader())kick(q.id);return}
 if(d.ctl==='give'){if(!q?.on)return;S.lead=q.id;return refresh(),save()}
 if(d.ctl==='sex'){if(!q)return;q.f=q.f?0:1;q.fs=1;return refresh(),save()}
 if(d.ctl==='mix'){if(S.mode===1||G.g)return;const A=mix(online());P.forEach(p=>{delete p.to;p.s=-1});A.forEach((p,i)=>p.s=i%S.mode);P.forEach(p=>{if(p.s<0)seat(p)});snd.whoosh();return refresh(),save()}
 if(d.ctl==='move'){const s=d.s;if(!q||S.mode===1||!Number.isInteger(s)||!S.sides[s])return;if(G.g!=='code'||G.end){q.s=s;delete q.to}else if(s===q.s)delete q.to;else q.to=s}
 else if(!x)return;
 else if(q){q.name=x;if(!q.fs)q.f=female(x);if(S.mode===1&&S.sides[q.s])S.sides[q.s].name=x}
 else if(S.mode>1&&Number.isInteger(d.s)&&S.sides[d.s])S.sides[d.s].name=x;else return;
 refresh();save()}
function lobby(){G={};seats();go({g:'',sync:1,mir:()=>'',
 tv:()=>`<div class="lobby"><div class="lb"><div class="lb-h">${both()}<div><h1>جلّسة</h1><p>امسحوا الباركود وادخلوا من جوالاتكم</p></div></div>
  <div class="sets"><div class="md">${MD().map(([v,l,d])=>`<button data-mode="${v}" class="${v===S.mode?'on':''}" aria-pressed="${v===S.mode}"><b>${l}</b>${d}</button>`).join('')}</div>${S.mode>1?seg('عدد الفرق','mode',[[2,'2'],[3,'3'],[4,'4']],S.mode):''}${seg('العرض','scr',VIEW,S.screen)}</div>
  <div class="ros r${S.mode}">${roster().map(([n,c,L])=>`<section style="--c:${c||'#fff4e3'}"><h3>${esc(n)}<b>${L.length}</b></h3><div>${L.map(p=>`<span class="pl ${p.on?'':'off'}">${pn(p)}${p===leader()?'<i>الليدر</i>':''}<button data-kick="${p.id}" aria-label="إخراج ${esc(p.name)}">×</button></span>`).join('')||'<em>ننتظر أول لاعب…</em>'}</div></section>`).join('')}</div></div>
  <aside class="qr"><div data-qr="${esc(url)}"></div><span>أو ادخل ${esc(host)} واكتب الرمز</span><strong dir="ltr">${code}</strong></aside></div>`,
 ph:p=>{const L=p===leader(),x=sub(p);if(x)return x;
  return{lob:1,code,share:url,md:L?MD().map(([v,l,d])=>['m'+v,l,d,S.mode===v?1:0]):null,s:L?'':'الليدر '+leader().name+g(leader(),' يجهّز اللعب',' تجهّز اللعب')+(S.mode===1?'. اللعب فردي، كل واحد لنفسه.':'. اللعب '+ML()+'.'),hint:S.screen!==0&&!tvs()?`{افتح|افتحي} ${host} على التلفزيون أو اللابتوب، {اكتب الرمز، واضغط|اكتبي الرمز، واضغطي} «اعرضها هنا».`:'',
   ros:roster().map(([n,c,A])=>[n,c,A.map(q=>[q.name+crown(q),q.on?1:0,q===leader()?1:0,q===p?1:0,q.av,S.sides[q.s].c])]),
   seg:L?[...(S.mode>1?[['عدد الفرق',[2,3,4].map(v=>['m'+v,''+v,S.mode===v?1:0])]]:[]),['العرض',VIEW.map(([v,l])=>['s'+v,l,S.screen===v?1:0])]]:[],
   mini:[['av','{غيّر|غيّري} شخصيتي'],...(S.mode>1?[['team','{غيّر|غيّري} فريقي']]:[]),...(L&&P.size>1?TOOLS:[]),...(L&&S.sides.some((_,i)=>capOf(i))?[['cap','صوّتوا لقادة جدد']]:[])]}},
 on:(p,a)=>{if(subOn(p,a))return;if(a==='team'&&S.mode>1){p.s=(p.s+1)%S.mode;refresh();return save()}if(p!==leader())return;
  if(a==='cap'&&S.mode>1&&active().length>1){S.sides.forEach(s=>delete s.cap);return noCap()?capVote():refresh()}
  if(/^m[1-4]$/.test(a)&&S.mode!==+a[1]){setMode(+a[1]);refresh();save()}else if(/^s[01]$/.test(a))setScreen(+a[1])},
 next:[['يلا نبدأ',()=>{if(online().length<2)return say(g(leader(),'تبي تلعب لحالك؟ جيب أحد معك على الأقل!','تبين تلعبين لحالك؟ جيبي أحد معك على الأقل!'),lobby);if(active().length<2)return say('كلكم في فريق واحد؟ لازم خصم!',lobby);noCap()?capVote():menu()}]]})}
function say(x,back){snd.bad();go({g:'',shake:1,tv:()=>`<h2>${x}</h2>`,ph:()=>({t:x}),next:[['رجوع',back]]})}
/* ---------- البيع: إذا كان مطفي من صفحة المالك، كل الألعاب مفتوحة ----------
   الترتيب: أول لعبة تجربة مجانية (أي لعبة)، وبعدها تحدي 6 ألعاب أو باقة بمدة */
const paid=()=>!shop?.on||!!S.pay&&(!S.pay.until||S.pay.until>Date.now());
const inCh=i=>!!S.ch&&S.ch.L.includes(i)&&!S.ch.done.includes(i);
// التجربة تنفتح إذا نص الجوالات على الأقل ما سبق لها لعبت
const fresh=()=>{const A=online();return A.filter(p=>!p.old).length*2>=A.length};
const lock=i=>!paid()&&!(S.ch?.pay&&inCh(i))&&(S.try?!!S.try.done||S.try.i!==i:!fresh());
// أول ما تبدأ اللعبة فعلاً تنحسب التجربة، وتنحفظ الأجهزة
function begun(){if(!shop?.on||gg==='')return;if(!paid()&&!(S.ch?.pay&&inCh(G.i)))S.try??={i:G.i};mark();save()}
function mark(){const A=online().filter(p=>p.dev&&!p.old);A.forEach(p=>p.old=1);if(A.length)shopAsk?.('/mark',{devs:A.map(p=>p.dev)}).catch(()=>{})}
function ended(){S.played++;if(shop?.on)mark();if(inCh(G.i))S.ch.done.push(G.i);else if(!paid()&&S.try?.i===G.i)S.try.done=1}
// جوال سبق له لعب: ينقفط قدام الكل، إلا إذا الجلسة مدفوعة
function known(p,was){if(!shop?.on||!shopAsk||!p.dev)return;shopAsk('/seen',{dev:p.dev}).then(r=>{if(!r.old||!P.has(p.id))return;p.old=1;refresh();save();setTimeout(()=>{if(!paid()&&!S.ch&&!S.try&&P.has(p.id))snitch(was&&was!==p.name?says('seenAs',p,was):says('seen',p,''))},1500)}).catch(()=>{})}
const payT=new Map();
function pay(p,x,auto){const n=Date.now(),t=payT.get(p.id)||{n:0,at:0};if(!shopAsk||paid()||n-t.at<1000||t.n>=15)return;t.n++;t.at=n;payT.set(p.id,t);
 shopAsk('/redeem',{code:x}).catch(()=>({err:'ما قدرنا نتأكد من الرمز. نحاول مرة ثانية؟',net:1})).then(r=>{
  if(r.ok){if(r.t==='six')S.six=(S.six||0)+1;else{S.pay={until:r.until};send(p.key,{pay:x})}save();snd.win();snitch(r.t==='six'?'انفتح تحدي 6 ألعاب!':'انفتحت كل الألعاب!');cur.shop?menu():refresh()}
  else if(auto){if(!r.net)send(p.key,{pay:''})}
  else if(cur.shop){cur.shop.err=r.err;snd.bad();refresh()}})}
function sell(i){const e={err:''},old=online().filter(p=>p.old),no=!S.try&&!fresh()&&old.length?says('noTry',rnd(old),''):'',t=i===undefined?S.try?.done?'خلصت التجربة، والحماس توّه بدا':'باقات جلّسة':GAMES[i][1]+' تنفتح بباقة',
  head=()=>`<h2>${t}</h2>${no?`<p class="tease">${esc(no)}</p>`:''}`;
 go({g:'',shop:e,mir:()=>`${head()}<p>واحد يشتري، والكل يلعب.</p>`,
  tv:()=>`${head()}<div class="plans">${shop.plans.map(x=>`<div class="${x.k==='life'?'top':''}"><b>${x.n}</b><span>${x.s}</span><strong>${x.p} ريال</strong></div>`).join('')}</div><div class="buyr">${shop.url?`<div class="buyq" data-qr="${esc(shop.url)}"></div>`:''}<p>${e.err?`<span class="tease">${esc(e.err)}</span>`:'واحد يشتري، والكل يلعب. اكتبوا الرمز من أي جوال.'}</p></div>`,
  ph:()=>({t:'',plans:shop.plans.map(x=>[x.n,x.s,x.p+' ريال',x.url||shop.url]),s:e.err||(shop.url?'عندك رمز؟ أي واحد منكم يقدر يكتبه.':'{اطلب|اطلبي} الرمز من صاحب اللعبة، {واكتبه|واكتبيه} هنا.'),input:{ph:'رمز الشراء',go:'{افتح|افتحي} الألعاب',max:20}}),
  on:(p,a,x)=>{if(a==='text'&&x.trim())pay(p,x.trim())},next:[['رجوع للألعاب',menu]]})}
/* ---------- تحدي 6 ألعاب: يختارونها، وتمشي ورا بعض، وآخرها التتويج ---------- */
const CH=6,play=i=>`${ICON[i]}<b>${GAMES[i][1]}</b>`,need=i=>lack(i)?`تحتاج ${GAMES[i][4]} لاعبين`:few(i)?'تحتاج فريقين':'',cards=(f,s=need)=>CATS.map(([n,A])=>[n,A.map(i=>['g'+i,GAMES[i][1],s(i),i,f(i),ICON[i],GAMES[i][2],...KIND(i)])]);
// نوع اللعبة: فرق، أو كل واحد لحاله، أو تنفع للثنتين
const KIND=i=>[1,2,3,17].includes(i)?['t',GAMES[i][0]==='code'?'فرق':'أحلى بالفرق']:[7,8,15,16,18].includes(i)?['s','فردي']:['b','فردي أو فرق'],
 how=i=>S.mode===1?'اللعب فردي: كل واحد لنفسه، ويتحمل نفسه.':KIND(i)[0]==='s'?'كل واحد يلعب لحاله، ونقاطه تنضاف لفريقه.':`اللعب ${ML()}: تلعبون مع بعض، والنقاط للفريق.`;
const tile=(i,c,s,a='game')=>`<div class="tile"><button class="m${i} ${c}" data-${a}="${i}">${play(i)}${s?`<span>${s}</span>`:`<em class="kd ${KIND(i)[0]}">${KIND(i)[1]}</em>`}</button><button class="inf" data-inf="${esc(GAMES[i][2])}" data-t="${GAMES[i][1]}" aria-label="شرح ${GAMES[i][1]}">!</button></div>`;
function choose(){if(!enough())return;const done=S.ch?.done||[],sel=S.ch?[...S.ch.L]:[],no=i=>!sel.includes(i)&&few(i);
 const tap=x=>{const i=+x;if(!GAMES[i]||done.includes(i))return;const k=sel.indexOf(i);if(k>=0)sel.splice(k,1);else if(sel.length>=CH||few(i))return snd.bad();else sel.push(i);refresh()};
 const st=i=>done.includes(i)?'لعبتوها':sel.includes(i)?'رقم '+(sel.indexOf(i)+1):need(i),head=()=>`<div class="hd"><div><h2>اختاروا ${CH} ألعاب للتحدي</h2><p>اخترتوا <b class="num" dir="ltr">${sel.length}/${CH}</b></p></div></div>`;
 go({g:'',mir:head,tv:()=>`${head()}<div class="tiles">${CATS.flatMap(x=>x[1]).map(i=>tile(i,done.includes(i)?'few':sel.includes(i)?'sel':no(i)?'few':'',st(i),'tap')).join('')}</div>`,tap,
  ph:p=>p===leader()?{t:'',cards:cards(i=>done.includes(i)||no(i)?1:sel.includes(i)?3:0,st)}:{t:'',s:'القرار عند '+leader().name+'، قولوا وش تبون!',cards:cards(i=>sel.includes(i)?3:0,st),ro:1},
  on:(p,a)=>{if(p===leader()&&/^g\d+$/.test(a))tap(a.slice(1))},
  next:[['{ابدأ|ابدئي} التحدي',()=>{if(sel.length<CH){snd.bad();return snitch('باقي لكم '+(CH-sel.length===1?'لعبة وحدة':CH-sel.length===2?'لعبتين':CH-sel.length+' ألعاب'))}
    if(S.ch)S.ch.L=sel;else{const by=!paid();if(by){if(!S.six)return sell();S.six--}S.ch={L:sel,done:[],pay:by?1:0};S.sides.forEach(s=>{s.score=s.gp=0;s.cards=2;s.fx={}})}snd.win();confetti();menu()}],
   ['{كمّل|كمّلي} عشوائي',()=>{for(const i of mix(GAMES.map((_,i)=>i)))if(sel.length<CH&&!sel.includes(i)&&!few(i))sel.push(i);snd.whoosh();refresh()}],...(S.six&&!S.ch&&!paid()?[['الإعدادات',lobby]]:[['رجوع',menu]])]})}
function chMenu(){const c=S.ch,left=c.L.filter(i=>!c.done.includes(i)),nx=()=>left.find(i=>!few(i)),st=i=>c.done.includes(i)?'خلصت':i===nx()?'الجاية':need(i);
 const head=()=>`<div class="hd"><div><h2>${c.done.length?'باقي '+left.length+' من '+c.L.length:'بدأ التحدي!'}</h2></div>${strip()}</div>`;
 go({g:'',sync:1,mir:head,tv:()=>`${head()}<div class="tiles six">${c.L.map(i=>tile(i,c.done.includes(i)||few(i)?'few':i===nx()?'sel':'',st(i))).join('')}</div>`,
  ph:p=>{const x=[['التحدي',c.L.map(i=>['g'+i,GAMES[i][1],st(i),i,c.done.includes(i)||few(i)?1:i===nx()?3:0,ICON[i],GAMES[i][2],...KIND(i)])]];return sub(p)||(p===leader()?{t:'',cards:x,mini:TOOLS}:{t:'',cards:x,ro:1})},
  on:(p,a)=>{if(subOn(p,a)||p!==leader())return;if(/^g\d+$/.test(a)&&inCh(+a.slice(1)))pick(+a.slice(1))},
  next:[['اللعبة الجاية',()=>{const i=nx();i===undefined?chSwap():pick(i)}],['{بدّل|بدّلي} اللي باقي',choose],...(c.pay?[]:[c.done.length?['ختام التحدي',()=>{S.ch=null;save();final()}]:['إلغاء التحدي',()=>{S.ch=null;menu()}]]),['الإعدادات',lobby]]})}
// اللي باقي ما ينلعب بالعدد أو بالفرق الحالية: نبدّله بلعبة تنلعب، عشان ما يعلق التحدي
function chSwap(){const c=S.ch,bad=c.L.filter(i=>!c.done.includes(i)&&few(i)),nm=bad.map(i=>GAMES[i][1]).join('، ');
 go({g:'',tv:()=>`<h2>${nm}</h2><p>ما تنلعب بعددكم أو بترتيب فرقكم الحين. نبدّلها بلعبة ثانية؟</p>`,ph:p=>p===leader()?{}:{t:'القرار عند '+leader().name},
  next:[['{بدّلها|بدّليها} لنا',()=>{const A=mix(GAMES.map((_,i)=>i).filter(i=>!few(i)&&!c.L.includes(i)));c.L=c.L.map(i=>bad.includes(i)&&few(i)?A.pop()??-1:i).filter(i=>i>=0);snd.whoosh();save();menu()}],['رجوع',menu]]})}
const noCap=()=>S.mode>1&&S.sides.some((_,i)=>mem(i).length>1&&!capOf(i));
function capVote(){const N=active().filter(i=>!capOf(i)),v=new Map(),of=i=>mem(i).filter(p=>v.has(p.id)).length,busy=N.filter(i=>mem(i).length>1);
 const end=()=>{const L=N.filter(i=>mem(i).length).map(i=>{const A=mem(i),n=p=>A.filter(q=>v.get(q.id)===p.id).length,mx=Math.max(...A.map(n)),B=A.filter(p=>n(p)===mx),c=rnd(B);S.sides[i].cap=c.id;return[c,A.length<2?'capOne':!mx?'capNone':B.length>1?'capTie':'cap',mx]});save();snd.win();confetti();
   const X=L.map(([c,k,n])=>[c,n,esc(says(k,c,S.sides[c.s].name))]);
   go({g:'',time:9,quiet:1,end:menu,tv:()=>`<h2>وصلت النتائج!</h2><div class="caps">${X.map(([c,n,l])=>`<section style="--c:${S.sides[c.s].c}">${crew([c],'bob',4)}<h3>${pn(c)}</h3><p>${g(c,'قائد','قائدة')} ${esc(S.sides[c.s].name)}${n?`، ${n===1?'صوت واحد':n===2?'صوتين':n+' أصوات'}`:''}</p><p class="tease">${l}</p></section>`).join('')}</div>`,mir:()=>`<h2>وصلت النتائج!</h2><div class="row">${X.map(([c])=>`<span class="chip" style="--c:${S.sides[c.s].c}">${esc(S.sides[c.s].name)}: ${pn(c)}</span>`).join('')}</div>`,
    ph:p=>{const x=X.find(z=>z[0].s===p.s);return!x?{}:x[0]===p?{t:'أنت {القائد|القائدة}! 👑',s:'قرار التخريب بيدك، واللوم عليك.',vib:1}:{t:g(x[0],'قائدكم ','قائدتكم ')+x[0].name,s:'إذا خسرتوا، تعرفون مين تلومون.'}},next:[['يلا للألعاب',menu]]})};
 go({g:'',time:25,end,tv:()=>`<h2>مين تحطون قائد لكم؟</h2>${CLK}<p>كل فريق يصوّت من الجوال. القائد هو اللي يقرر التخريب، وهو أول من ينلام.</p><div class="sides">${busy.map(i=>`<div class="side" style="--c:${S.sides[i].c}">${esc(S.sides[i].name)}<span class="num" dir="ltr">${of(i)}/${mem(i).length}</span></div>`).join('')}</div>`,
  ph:p=>!busy.includes(p.s)?{t:'باقي الفرق تصوّت'}:v.has(p.id)?{t:'وصل صوتك',s:'والتصويت سري، لا {تفضح|تفضحين} نفسك.'}:{t:'مين قائدكم؟',vib:1,cols:2,btns:mem(p.s).map(q=>['v'+q.id,q===p?'أنا أولى':q.name,q===p?'hot':'ok'])},
  on:(p,a)=>{const q=P.get(a.slice(1));if(a[0]!=='v'||!q||q.s!==p.s||!busy.includes(p.s)||v.has(p.id))return;v.set(p.id,q.id);snd.tick();busy.every(i=>of(i)>=mem(i).length)?end():refresh()},next:[['خلّص التصويت',end]]})}
const enough=()=>{if(active().length>=2)return true;go({g:'',tv:()=>`<h2>ما بقى إلا طرف واحد!</h2><p>انتظروا الباقين يرجعون، أو رتّبوا الفرق من جديد.</p>`,next:[['رجوع للبداية',lobby],['رجعوا، نكمل',menu]]});return false};
const CATS=[['سؤال وجواب',[0,4,5,9]],['معلومات وأرقام',[10,11,12]],['حركة وكلام',[1,2,3,13]],['خداع وحظ',[18,7,8,15,6]],['تعرف ربعك؟',[17,14,16]]],lack=i=>online().length<(GAMES[i][4]||2),
 // «الشفرة» ما تنلعب إلا بفريقين، وكل فريق فيه لاعبين على الأقل
 few=i=>lack(i)||GAMES[i][0]==='code'&&(S.mode!==2||[0,1].some(s=>mem(s).length<2));
function menu(){G={};seats();S.sides.forEach(s=>s.gp=0);if(!enough())return;
 if(S.ch){if(S.ch.done.length<S.ch.L.length)return chMenu();S.ch=null;return final()}
 if(!paid()&&S.six)return choose();if(!paid()&&S.try?.done&&!S.try.sold){S.try.sold=1;return sell()}
 const gl=S.played?gap():'',tl=()=>paid()?`وش نلعب ${S.played?'بعدها':'أول'}؟`:S.try?S.try.done?'اختاروا باقة وكمّلوا':'كمّلوا التجربة: '+GAMES[S.try.i][1]:fresh()?'أول لعبة علينا، اختاروا أي وحدة':'اختاروا باقة وابدؤوا',
  head=()=>`<div class="hd"><div><h2>${tl()}</h2><p>تلعبون الحين: <b>${ML()}</b>${S.mode===1?'، كل واحد لنفسه':''}</p>${gl?`<p class="tease">${esc(gl)}</p>`:''}</div>${strip()}</div>`,st=i=>lock(i)?'بالباقات':need(i),off=i=>lock(i)?2:few(i)?1:0;
 go({g:'',sync:1,mir:head,
 tv:()=>`${head()}<div class="tiles">${CATS.flatMap(x=>x[1]).map(i=>tile(i,['','few','lk'][off(i)],st(i))).join('')}</div>`,
 ph:p=>sub(p)||(p===leader()?{t:'',cards:cards(off,st),mini:[...(paid()?[]:[['pay','الباقات والرموز']]),...TOOLS]}:{t:'',s:'القرار عند '+leader().name+'. {اضغط|اضغطي} أي لعبة {تقرا|تقرين} شرحها.',cards:cards(()=>0,st),ro:1}),
 on:(p,a)=>{if(subOn(p,a)||p!==leader())return;if(a==='pay'&&!paid())return sell();if(/^g\d+$/.test(a)&&GAMES[+a.slice(1)])pick(+a.slice(1))},
 next:[['{اختر|اختاري} لنا',lucky],['تحدي 6 ألعاب',()=>paid()?choose():sell()],...(S.played?[['ختام الجلسة',final]]:[]),['الإعدادات',lobby]]})}
// لعبة عشوائية تناسب العدد، وما تعيد آخر لعبة اختارها
function lucky(){const A=GAMES.map((_,i)=>i).filter(i=>!few(i)&&!lock(i)&&i!==S.luck);if(!A.length)return paid()||S.try&&!S.try.done?pick(S.try?.i??S.luck):sell();S.luck=rnd(A);pick(S.luck)}
const pick=i=>{if(lock(i))return sell(i);if(few(i))return say(lack(i)?`${GAMES[i][1]} تحتاج ${GAMES[i][4]} لاعبين على الأقل`:`${GAMES[i][1]} تحتاج فريقين، وكل فريق فيه لاعبين على الأقل. رتّبوها من الإعدادات.`,menu);snd.whoosh();if(i>3){G={i,g:GAMES[i][0]};return intro()}G={i,g:GAMES[i][0]};S.played&&S.sides.some((s,j)=>s.cards&&mem(j).length)?sab():intro()};
function intro(){const st=T('start');go({tv:()=>`<div class="st"><div class="pop">${ICON[G.i]}</div><div><h1>${GAMES[G.i][1]}</h1><p><b>${how(G.i)}</b></p><p class="tease">${st}</p></div></div>`,ph:p=>({s:p===leader()?'':'الليدر يبدأ اللعبة',info:[GAMES[G.i][1],GAMES[G.i][2]]}),next:[['{ابدأ|ابدئي}',()=>{(START[G.g]||turns)();begun()}]]})}

/* ---------- التخريب ---------- */
const CARD={steal:['خطف 100 نقطة','{خطف|خطفت} 100 نقطة من'],freeze:['تجميد','{جمّد|جمّدت}'],cut:['قص الوقت','{قص|قصّت} وقت']};
function sab(){
 const pick={},done={},can=i=>S.sides[i].cards>0,boss=p=>{const c=capOf(p.s);return!c||!c.on||c===p};
 const chk=()=>{if(active().filter(can).every(i=>done[i]))apply();else refresh()};
 const apply=()=>{const L=[];Object.entries(done).forEach(([i,d])=>{if(d==='keep')return;S.sides[i].cards--;if(d.c==='steal'){S.sides[i].score+=100;S.sides[d.to].score-=100}else S.sides[d.to].fx[d.c]=1;L.push(`${sd(+i)} ${gz(CARD[d.c][1],{'%':sf(+i)})} ${sd(d.to)}`)});
  L.length?snd.laugh():0;go({g:'court',shake:1,time:L.length?7:3,quiet:1,end:intro,tv:()=>L.length?`<h2>انكشف الغدر!</h2>${L.map(x=>`<p class="pop big" style="font-size:1.5em">${x}</p>`).join('')}`:'<h2>كلكم مسالمين؟ وش هالطيبة!</h2>',next:[['{كمّل|كمّلي}',intro]]})};
 go({g:'court',time:25,mood:'tense',end:apply,tv:()=>`<h2>وقت التخريب</h2>${CLK}<p>كل طرف عنده بطاقتين للجلسة كلها. اختاروا من جوالاتكم بالسر.</p><div class="sides">${active().filter(can).map(i=>`<div class="side" style="--c:${S.sides[i].c}">${esc(S.sides[i].name)}: ${done[i]?g({f:sf(i)},'جاهز','جاهزة'):g({f:sf(i)},'يخطط…','تخطط…')}</div>`).join('')}</div>`,
 ph:p=>{if(!can(p.s))return{t:'خلصت بطاقاتكم',s:'ادعوا إن محد يخرّب عليكم.'};if(done[p.s])return{t:'تم، وجهك بريء'};if(!boss(p))return{t:g(capOf(p.s),'القرار لقائدكم ','القرار لقائدتكم ')+capOf(p.s).name,s:`{وشوش|وشوشي} ${g(capOf(p.s),'له','لها')} على مين تخرّبون.`};
  if(pick[p.id])return{t:'على مين؟',btns:[...active().filter(i=>i!==p.s).map(i=>['t'+i,S.sides[i].name,'hot']),['no','رجوع','x']]};
  return{t:'باقي لكم '+S.sides[p.s].cards,s:'التجميد يوقف الخصم في بداية اللعبة، وقص الوقت ينقّص وقته.',btns:[...Object.entries(CARD).map(([k,v])=>[k,v[0],'hot']),['keep','نحتفظ فيها','x']]}},
 on:(p,a)=>{if(!can(p.s)||done[p.s]||!boss(p))return;if(a==='keep'){done[p.s]='keep';return chk()}if(a==='no')delete pick[p.id];else if(CARD[a])pick[p.id]=a;else if(a[0]==='t'&&pick[p.id]){const to=+a.slice(1);if(to===p.s||!active().includes(to))return;done[p.s]={c:pick[p.id],to};return chk()}refresh()}});
}
const fx=(i,k)=>{const f=S.sides[i].fx,v=f[k];delete f[k];return v};

START.quiz=()=>{G.n=0;qNext()};
/* ---------- أسرع يد ---------- */
const opts=q=>mix(q.slice(1)),grid=(o,y)=>`<div class="opts${o.some(x=>x.length>34)?' lng':''}">${o.map(x=>`<div class="${x===y?'yes':''}">${esc(x)}</div>`).join('')}</div>`;
function qNext(){if(!enough())return;if(G.n===10)return bet();G.n++;G.v=[100,100,100,150,150,150,200,200,200,300][G.n-1];G.q=ask1(1,anyCat(FASTC));G.o=opts(G.q);G.fresh=1;G.out=new Set();G.cold=[];active().forEach(i=>{if(fx(i,'freeze')){G.out.add(i);G.cold.push(i)}});if(active().every(i=>G.out.has(i))){G.out.clear();G.cold=[]}qRead()}
// السؤال يطلع أول 3 ثواني والزر مقفل، عشان محد يضغط قبل ما ينقرا
function qRead(){go({time:3,quiet:1,end:()=>qOpen(15),tv:()=>`${strip()}<p>سؤال ${G.n} من 10، بـ ${G.v} نقطة</p>${qh(G.q)}${grid(G.o)}${CLK}<p class="tease">اقروا السؤال، الزر ينفتح الحين</p>`,ph:p=>G.out.has(p.s)?{t:'متجمدين!',s:'هالسؤال راح عليكم.'}:{t:'{اقرا|اقري} السؤال…',s:'{جهّز|جهّزي} أصبعك.'}})}
function qOpen(t){if(active().every(i=>G.out.has(i)))return qShow(T('none'));go({time:t,end:()=>qShow(T('none')),
 tv:()=>`${strip()}<p>سؤال ${G.n} من 10، بـ ${G.v} نقطة</p>${qh(G.q)}${grid(G.o)}${CLK}${G.fresh?'<p>أول 5 ثواني عليها 50 زيادة!</p>':''}${G.cold.length?`<p class="tease">متجمدين هالسؤال: ${G.cold.map(sd).join(' ')}</p>`:''}`,
 ph:p=>G.out.has(p.s)?{t:G.cold.includes(p.s)?'متجمدين!':'انقفل عليكم',s:'{تفرّج وتعلّم|تفرّجي وتعلّمي}.'}:{buzz:1},
 on:(p,a)=>{if(a==='buzz'&&!G.out.has(p.s))qAns(p)}})}
function qAns(p){snd.buzz();const quick=G.fresh&&left>=10000?50:0;G.fresh=0;const fast=fx(p.s,'cut'),bad=x=>{snd.bad();miss(p);if(x)G.o=G.o.filter(y=>y!==x);add(p.s,-G.v/2);G.out.add(p.s);const l=esc(F([],[p]));go({shake:1,time:2,quiet:1,end:()=>qOpen(8),tv:()=>`${qh(G.q)}<h2>${pn(p)} ${g(p,'غلط','غلطت')}!</h2>${crew([p],'sad')}<p class="tease">${l}</p><p>${sd(p.s)} ناقص ${G.v/2}</p>`,ph:q=>({t:PH(q,p,0)})})};
 const bz=T('buzz',p.f||0);go({time:fast?3:5,mood:'tense',end:()=>bad(),tv:()=>`${qh(G.q)}${grid(G.o)}${CLK}<h2>${pn(p)} ${g(p,'ضغط','ضغطت')}! ${fast?g(p,'ووقته مقصوص','ووقتها مقصوص'):''}</h2><p class="tease">${bz}</p>`,
 ph:q=>q===p?{t:'{جاوب|جاوبي} بسرعة!',vib:1,btns:G.o.map((o,i)=>['o'+i,o,''])}:{t:p.name+g(p,' يجاوب',' تجاوب'),s:q.s===p.s?g(p,'{ساعده|ساعديه}، بس لا {تورّطه|تورّطينه}.','{ساعدها|ساعديها}، بس لا {تورّطها|تورّطينها}.'):g(p,'{ادع|ادعي} عليه بالغلط.','{ادع|ادعي} عليها بالغلط.')},
 on:(q,a)=>{if(q!==p||a[0]!=='o'||!G.o[+a[1]])return;if(G.o[+a[1]]===G.q[1]){snd.ok();add(p.s,G.v+quick);qShow(esc(F([p])),p,quick,hit(p))}else bad(G.o[+a[1]])}})}
function qShow(l,p,quick,hot){go({time:p?3.2:2.5,quiet:1,end:qNext,ph:q=>({t:!p?'محد جابها':PH(q,p,1)}),tv:()=>`${strip()}${qh(G.q,'','')}<p class="big pop">${esc(G.q[1])}</p>${p?`<h2 class="pop">${g(p,'جابها','جابتها')} ${pn(p)}${S.mode>1?' '+sd(p.s):''} <span dir="ltr">+${G.v+quick}</span>${quick?'، على الطاير!':''}</h2>${hot?fire3(p.s):''}`:''}<p class="tease">${l}</p>`,next:[['اللي بعده',qNext]]})}
function bet(){const b={},mx=i=>Math.max(100,S.sides[i].score);go({time:14,mood:'tense',end:()=>last(b),
 tv:()=>`<h2>سؤال الرهان</h2>${CLK}<p>كم تراهنون من نقاطكم؟ الصح يزيدها والغلط يحرقها.</p><div class="sides">${active().map(i=>`<div class="side" style="--c:${S.sides[i].c}">${esc(S.sides[i].name)}: ${b[i]?g({f:sf(i)},'راهن','راهنت'):g({f:sf(i)},'يفكر…','تفكر…')}</div>`).join('')}</div>`,
 ph:p=>b[p.s]?{t:'رهانكم '+b[p.s],s:'الله يستر.'}:{t:'كم رهانكم؟',btns:[...[50,100,200].filter(x=>x<mx(p.s)||x===50).map(x=>['b'+x,x+' نقطة','']),['b'+mx(p.s),'كل شي: '+mx(p.s),'hot']]},
 on:(p,a)=>{const v=+a.slice(1);if(b[p.s]||!([50,100,200].includes(v)&&v<=mx(p.s)||v===mx(p.s)))return;b[p.s]=v;active().every(i=>b[i])?last(b):refresh()}})}
function last(b){G.q=ask1(1,anyCat(FASTC));G.o=opts(G.q);const an={};const end=()=>{const L=active().map(i=>{const w=an[i],ok=w?.x===G.q[1],v=b[i]||50;add(i,ok?v:-v);return`<p class="pop">${sd(i)} ${w&&S.mode>1?esc(w.p.name)+g(w.p,' جاوب ',' جاوبت '):''}${ok?'صح':an[i]?'غلط':g({f:sf(i)},'ما جاوب','ما جاوبت')} <b dir="ltr">${ok?'+':'-'}${v}</b></p>`});const A=Object.values(an),l=esc(F(A.filter(w=>w.x===G.q[1]).map(w=>w.p),A.filter(w=>w.x!==G.q[1]).map(w=>w.p),'none'));snd.win();go({time:8,quiet:1,end:over,tv:()=>`${qh(G.q,'','')}<p class="big">${esc(G.q[1])}</p>${L.join('')}<p class="tease">${l}</p>`,next:[['النتيجة',over]]})};
 go({time:16,end,tv:()=>`${qh(G.q)}${grid(G.o)}${CLK}<p>أول جواب من كل طرف هو المعتمد.</p>`,ph:p=>an[p.s]?{t:'انحسب جوابكم',s:an[p.s].p.name+': '+an[p.s].x}:{t:'أول جواب معتمد',btns:G.o.map((o,i)=>['o'+i,o,''])},
 on:(p,a)=>{if(an[p.s]||a[0]!=='o'||!G.o[+a[1]])return;an[p.s]={x:G.o[+a[1]],p};active().every(i=>an[i])?end():refresh()}})}

/* ---------- ألعاب الأدوار: تمثيل، ممنوع، عدّ ---------- */
function turns(){let a=mix(active()).sort((x,y)=>S.sides[x].plays-S.sides[y].plays);if(a.length===2)a=[...a,...a];G.q=a.slice(0,4);tNext()}
function tNext(){
 if(!enough())return;let i;do{if(!G.q.length)return over();i=G.q.shift()}while(!mem(i).length);
 S.sides[i].plays++;const team=mix(mem(i)).sort((a,b)=>a.turns-b.turns),p=team[0];p.turns++;
 const others=online().filter(q=>q!==p),foes=online().filter(q=>q.s!==i),solo=team.length===1;
 let w=null;if(G.g==='cnt')w=solo?rnd(foes):team.slice(1).sort((a,b)=>(a.cn||0)-(b.cn||0))[0];else if(G.g==='ban'&&(!solo||others.length>2))w=rnd(foes);
 if(G.g==='cnt'&&!solo)w.cn=(w.cn||0)+1;
 const t={i,p,w,ob:G.g==='cnt'&&!solo?2:0,open:solo&&G.g!=='cnt',list:[],skips:3,n:0,who:others.filter(q=>q!==w)};
 go({tv:()=>`${strip()}<h2>الدور على</h2><p class="big pop">${esc(p.name)}</p>${crew([p])}${w?`<p>${G.g==='cnt'?solo?g(w,'العدّاد','العدّادة'):g(p,'خويه اللي يحسب له','خويها اللي يحسب لها'):g(w,'المراقب','المراقبة')}: ${pn(w)}</p>`:''}<p class="tease">${t.open?'الكل يخمّن! اللي يعرفها ياخذ 100، وصاحب الدور 50.':G.g==='cnt'?solo?g(p,'يعدّ لحاله، والنقاط له.','تعدّ لحالها، والنقاط لها.'):g(p,'هو يعدّ، وخويه يحسب، والنقاط لهم.','هي تعدّ، وخويها يحسب، والنقاط لهم.'):g(p,'فريقه بس اللي يخمّن.','فريقها بس اللي يخمّن.')}</p>${S.best[G.g]?`<p>رقم الليلة ${S.best[G.g].n}، عند ${esc(S.best[G.g].name)}. تكسره؟</p>`:''}`,
  ph:q=>q===p?{t:'دورك!',vib:1,s:G.g==='act'?'{قم|قومي} قدام الكل. المشهد بيطلع في جوالك.':G.g==='ban'?'الكلمة بتطلع في جوالك.':'التحدي بيطلع لك أول ما {تضغط|تضغطين}.',btns:[['go','{جاهز|جاهزة}','ok tall']]}:q===w?{t:G.g==='cnt'?solo?'أنت {العدّاد|العدّادة}':'{احسب|احسبي} لـ'+p.name:'أنت {المراقب|المراقبة}',vib:1,s:G.g==='cnt'?'{اضغط|اضغطي} +1 مع كل إجابة صحيحة، وبالحلال.':g(p,'إذا قال','إذا قالت')+' كلمة ممنوعة {اضغط|اضغطي} الزر.'}:{t:p.name+g(p,' يستعد',' تستعد'),s:'{خلّك جاهز|خلّك جاهزة}.'},
  on:(q,a)=>{if(q===p&&a==='go')run(t)},next:[['تخطّي الدور',tNext]]});
}
function run(t){
 snd.buzz();const cnt=G.g==='cnt',cut=fx(t.i,'cut'),w=()=>t.word=take(G.g);let ice=!!fx(t.i,'freeze');const g0=S.sides[t.i].gp;w();
 const time=(cnt?40:t.open?60:75)-(cut?(cnt?8:15):0);
 const add1=(ok,q)=>{t.list.push([cnt?'':G.g==='ban'?t.word[0]:t.word,ok,q?.name,q?.f]);if(ok){snd.ok();if(q){add(q.s,100);add(t.i,50)}else add(t.i,100)}w();refresh()};
 const end=()=>{if(cnt){const hit=t.n>=t.word[1];add(t.i,t.n*20+(hit?100:0));hit?snd.win():snd.bad()}
  const N=cnt?t.n:t.list.filter(x=>x[1]).length,rec=best(G.g,N,t.p.name);if(rec){add(t.i,50);snd.win();confetti()}
  const l=cnt?T(t.n>=t.word[1]?'right':'none'):esc(S.sides[t.i].gp>g0?F([t.p]):F([],[t.p])),got=S.sides[t.i].gp-g0;
  go({time:10,quiet:1,end:tNext,tv:()=>`${strip()}${cnt?`<h2>${t.word[0]}</h2><p class="big pop">${t.n} من ${t.word[1]}</p>`:`<h2>${pn(t.p)} ${g(t.p,'خلّص','خلّصت')}</h2><div class="words">${t.list.map(x=>`<span class="${x[1]?'':'n'}">${x[0]}${x[2]?g({f:x[3]},'، عرفها ','، عرفتها ')+esc(x[2]):''}</span>`).join('')||'<span>ولا كلمة</span>'}</div>`}<div class="row">${chipN(t.i,got,t.p)}</div>${rec?`<p class="pop"><b>${esc(rec)} <span dir="ltr">+50</span></b></p>`:''}<p class="tease">${l}</p>`,next:[['{كمّل|كمّلي}',tNext]]})};
 const me={time,end,mute:q=>q===t.p,tv:()=>`${strip()}${ice?`<p class="big">${g(t.p,'متجمّد!','متجمّدة!')}</p>`:cnt?`<h2>${pn(t.p)} ${g(t.p,'يعدّ','تعدّ')}</h2><p class="big">${t.word[1]} ${t.word[0]}</p>`:`<h2>${esc(t.p.name)} ${G.g==='act'?g(t.p,'يمثّل','تمثّل'):g(t.p,'يشرح','تشرح')}</h2>`}${CLK}${cnt?`<p class="big">${t.n}</p>`:`<p>انعرفت ${t.list.filter(x=>x[1]).length}</p>`}${cut?'<p class="tease">وقتهم مقصوص</p>':''}${cnt?'':crew([t.p])}`,
  ph:q=>{
   if(cnt)return q===t.p?{t:'{عدّ|عدّي} بصوت عالي!',big:t.word[0],s:t.w.name+g(t.w,' يحسب لك',' تحسب لك')}:q===t.w?{t:'{احسب|احسبي} لـ'+t.p.name,big:t.n+' من '+t.word[1],s:t.word[0],btns:ice?[]:[['plus','+1','ok tall'],['minus','تراجع','x']]}:q.s===t.i?{t:g(t.p,'{ساعده|ساعديه} يتذكر!','{ساعدها|ساعديها} تتذكر!'),s:t.word[0]}:{t:t.w.s===t.i?'{وتّرهم|وتّريهم} بالكلام':g(t.p,'{وتّره|وتّريه} بالكلام','{وتّرها|وتّريها} بالكلام'),s:t.w.s===t.i?t.ob?'إذا غشّوا بالعدّ، {اعترض|اعترضي}. باقي لكم '+(t.ob===2?'اعتراضين':'اعتراض واحد')+'.':'خلصت الاعتراضات.':'',btns:t.ob&&t.n&&!ice?[['foul','أعترض! ما تنحسب','hot']]:[]};
   const W=G.g==='ban'?{big:t.word[0],ban:t.word.slice(1)}:{big:t.word};
   if(q===t.p)return ice?{t:'{متجمّد|متجمّدة}!',s:'الخصم جمّدك 8 ثواني. {اصبر|اصبري}.'}:{...W,s:t.open?'مين عرفها؟ {اضغط|اضغطي} الاسم.':'',btns:[...(t.open?t.who.filter(x=>x.on).map(x=>['w'+x.id,x.name,'ok']):[['ok','عرفوها!','ok tall']]),...(t.skips?[['skip','{غيّرها|غيّريها}، باقي '+t.skips,'x']]:[])]};
   if(q===t.w)return ice?{t:g(t.p,'لحظة، متجمّد','لحظة، متجمّدة')}:{...W,s:g(t.p,'{راقبه|راقبيه} زين','{راقبها|راقبيها} زين'),btns:[['foul',g(t.p,'قالها! ناقص 50','قالتها! ناقص 50'),'hot tall']]};
   return t.open||q.s===t.i?{t:'{خمّن|خمّني} بصوت عالي!'}:{t:'{شتّت|شتّتي} انتباههم'}},
  on:(q,a)=>{if(ice)return;
   if(cnt){if(a==='foul'&&t.ob&&t.n&&q.s!==t.i){t.ob--;t.n--;snd.bad();snitch(q.name+g(q,' اعترض، وطارت وحدة!',' اعترضت، وطارت وحدة!'));return refresh()}if(q!==t.w)return;if(a==='plus'){t.n++;snd.tick()}if(a==='minus'&&t.n)t.n--;return refresh()}
   if(q===t.p){if(a==='ok'&&!t.open)add1(true);else if(a==='skip'&&t.skips){t.skips--;add1(false)}else if(t.open&&a[0]==='w'){const o=t.who.find(x=>x.id===a.slice(1));if(o)add1(true,o)}}
   else if(q===t.w&&a==='foul'){snd.bad();add(t.i,-50);add1(false)}},
  next:[['إنهاء الدور',()=>end()]]};
 go(me);if(ice)setTimeout(()=>{ice=false;if(cur===me)refresh()},8000);
}

/* ---------- نهاية اللعبة وحكم الخسران ---------- */
function over(){
 G.end=1;ended();const a=active(),r=[...a].sort((x,y)=>S.sides[y].gp-S.sides[x].gp),hi=S.sides[r[0]]?.gp??0,lo=S.sides[r.at(-1)]?.gp??0,l=hi===lo?-1:rnd(r.filter(i=>S.sides[i].gp===lo));
 snd.win();if(l>=0)confetti();const wl=T('win',sf(r[0])),ll=hi-lo<=50?does(Math.max(l,0),'خسرتوها على الشعرة، والشعرة ما ترحم','خسرها على الشعرة، والشعرة ما ترحم','خسرتها على الشعرة، والشعرة ما ترحم'):T('lose',sf(Math.max(l,0))),span=Math.max(1,hi-lo);
 go({tv:()=>`<h2>${l<0?'تعادل! محد يستاهل الحكم':'نتيجة '+GAMES[G.i][1]}</h2><div class="bars">${r.map(i=>`<div class="pop" style="--c:${S.sides[i].c};width:${40+60*(S.sides[i].gp-lo)/span}%"><span>${S.mode>1?mem(i).slice(0,6).map(p=>av(p)).join(''):mem(i).map(p=>av(p)).join('')}${esc(S.sides[i].name)}</span><span dir="ltr">${S.sides[i].gp>0?'+':''}${S.sides[i].gp}</span></div>`).join('')}</div>${l<0?'':`<p>${sd(r[0])} ${names(r[0])}<span class="tease">${wl}</span></p><p>${sd(l)} <span class="tease">${ll}</span></p>`}`,
  ph:p=>p.s===l?{t:'خسرتوا!',s:'استعدوا للحكم.',vib:1}:{t:l<0?'تعادل':'نجوت من الحكم'},next:l<0?[['{كمّل|كمّلي}',menu]]:[[g({f:sf(l)},'وش تبون تسوون بالخسران؟','وش تبون تسوون بالخسرانة؟'),()=>propose(sideL(l))],[g({f:sf(l)},'سامحناه','سامحناها'),menu]]});
}
const names=i=>S.mode>1?esc(mem(i).map(p=>p.name).join('، '))+' ':'';
const sideL=i=>({f:sf(i),name:S.sides[i].name,chip:sd(i),is:p=>p.s===i,pen:()=>S.sides[i].score-=100});
const manL=(ps,name)=>({f:ps.length===1&&ps[0].f?1:0,name:name||ps[0].name,chip:ps.map(p=>`<span class="chip" style="--c:${S.sides[p.s].c}">${pn(p)}</span>`).join(' '),is:p=>ps.includes(p),pen:()=>ps.forEach(p=>S.sides[p.s].score-=100)});
function finish(tv,l,ph){G.end=1;ended();snd.win();confetti();go({tv,ph,next:l&&online().some(p=>!l.is(p))?[[g(l,'وش تبون تسوون بالخسران؟','وش تبون تسوون بالخسرانة؟'),()=>propose(l)],[g(l,'سامحناه','سامحناها'),menu]]:[['{كمّل|كمّلي}',menu]]})}
function propose(l){const own=new Map(),ok=new Set(),J=()=>online().filter(p=>!l.is(p)),fin=()=>vote(l,[...own.values()]);
 go({g:'court',time:35,end:fin,tv:()=>`<h2>وش تبون تسوون ${g(l,'بالخسران','بالخسرانة')}؟</h2>${loserPic()}<p>${l.chip}</p>${CLK}<p>اكتبوا أحكامكم من الجوال. شي يضحّك، بدون خطر ولا إهانة.</p><p class="tease">وصلنا ${own.size} حكم</p>`,
 ph:p=>l.is(p)?{t:'أنت {المتهم|المتهمة}',s:'لك حق السكوت، {واستخدمه|واستخدميه}.'}:ok.has(p.id)?{t:'وصل حكمك'}:{t:'وش الحكم؟',input:{ph:'حكمك هنا',go:'إرسال',max:60},btns:[['ready','نختار من الجاهز','x']]},
 on:(p,a,x)=>{if(l.is(p)||ok.has(p.id))return;x=x.trim();if(a==='text'&&x)own.set(p.id,x);else if(a!=='ready')return;ok.add(p.id);J().every(q=>ok.has(q.id))?fin():refresh()},next:[['للتصويت',fin]]})}
function vote(l,own){let L=mix(own).slice(0,4);L=[...L,...mix(C.verdict).slice(0,Math.max(2,5-L.length)).map(x=>gz(x,{'%':l.f}))];const v=new Map();
 const fin=()=>{const c=L.map((x,i)=>x===null?-1:[...v.values()].filter(y=>y===i).length),m=Math.max(...c);verdict(l,L[rnd(c.map((_,i)=>i).filter(i=>c[i]===m))])};
 go({g:'court',time:20,mood:'tense',end:fin,tv:()=>`<h2>صوّتوا على الحكم</h2>${CLK}<div class="bars">${L.map((x,i)=>x===null?'':`<div class="pop" style="--c:#fff4e3;min-width:0"><span>${esc(x)}</span><button data-del="${i}" aria-label="حذف الحكم" style="min-height:36px;padding:0 .6em">×</button></div>`).join('')}</div>`,
 ph:p=>l.is(p)?{t:'يقررون مصيرك',s:'{ابتسم|ابتسمي} للكاميرا.'}:v.has(p.id)?{t:'انحسب صوتك'}:{t:'{اختر|اختاري} الحكم',btns:L.map((x,i)=>['v'+i,x,'']).filter(x=>x[1]!==null)},
 on:(p,a)=>{const i=+a.slice(1);if(l.is(p)||v.has(p.id)||a[0]!=='v'||L[i]==null)return;v.set(p.id,i);online().filter(q=>!l.is(q)).every(q=>v.has(q.id))?fin():refresh()},
 del:i=>{if(L.filter(x=>x!==null).length<2)return;L[i]=null;v.forEach((x,k)=>x===i&&v.delete(k));refresh()}});
}
function verdict(l,x){snd.drum();go({g:'court',shake:1,tv:()=>`<h2>حكمت الجلسة على ${esc(l.name)}</h2><p class="big pop">${esc(x)}</p>${online().some(p=>l.is(p))?crew(online().filter(p=>l.is(p)),'sad'):loserPic()}`,ph:p=>l.is(p)?{t:'حكمك',big:x,vib:1}:{t:'{صوّر ولا تنسى|صوّري ولا تنسين}'},
 next:[['تم تنفيذ الحكم',()=>{snd.win();confetti();menu()}],[g({f:l.f},'هرب! ناقص 100','هربت! ناقص 100'),()=>{l.pen();snd.laugh();menu()}]]})}
function final(){const r=active().sort((x,y)=>S.sides[y].score-S.sides[x].score),tie=S.sides[r[0]].score===S.sides[r[1]]?.score;snd.win();confetti();const a=T('win',sf(r[0])),b=T('lose',sf(r.at(-1))),top=k=>[...P.values()].filter(p=>p[k]>1).sort((x,y)=>y[k]-x[k])[0],A=top('ok'),B=top('no');
 const aw=[A&&`<span class="chip">مخ الجلسة: ${pn(A)}، ${A.ok} صح</span>`,B&&`<span class="chip">${g(B,'ملك','ملكة')} الغلط: ${pn(B)}، ${B.no} غلطات</span>`].filter(Boolean).join('');
 go({g:'',tv:()=>`<h1 class="pop">${tie?'تعادل!':esc(S.sides[r[0]].name)}</h1><p>${tie?'لازم سهرة ثانية تفصل بينكم.':g({f:sf(r[0])},'بطل الجلسة، ','بطلة الجلسة، ')+a}</p>${tie?winPic():crew(mem(r[0]),'bob',4)+(S.mode>1?`<p>${names(r[0])}</p>`:'')}<div class="bars">${r.map((i,n)=>`<div class="pop" style="--c:${S.sides[i].c};width:${Math.max(40,100-n*12)}%"><span>${esc(S.sides[i].name)}</span><span dir="ltr">${S.sides[i].score}</span></div>`).join('')}</div>${aw?`<div class="row">${aw}</div>`:''}${tie?'':`<p class="tease">${esc(S.sides[r.at(-1)].name)}: ${b}</p>`}`,
 ph:p=>({t:p.s===r[0]&&!tie?'أنت {البطل|البطلة}!':'انتهت الجلسة',s:p===B?'وأخذت لقب {ملك|ملكة} الغلط. مبروك؟':p===A?'وأخذت لقب مخ الجلسة.':''}),next:[['جلسة جديدة',()=>{setMode(S.mode);lobby()}],['لعبة زيادة',menu]]})}
// الألعاب الجديدة: لوحة التحدي، المليون، الشنطة، المافيا، برا السالفة
// كل مرحلة = go({time, tv, ph, on, end, next}) ونفس محرك tv.html
['مين أسرع؟','تمثيل بدون صوت','كلمات محظورة','سباق مع الوقت'].forEach((x,i)=>GAMES[i][3]=x);
GAMES.push(
 ['board','لوحة التحدي','كل طرف يختار فئاته و3 وسائل مساعدة. الأسئلة بـ200 و400 و600، واكتبوا الجواب من الجوال، أو اطلعوا الخيارات بنص النقاط. واللي ما تعرفونه يخطفه الخصم.','اختاروا فئاتكم وجاوبوا'],
 ['mil','المليون','7 أسئلة توصلكم للمليون، ومعها 3 مساعدات. غلطة وحدة ترجّعكم لآخر نقطة أمان.','مين يوصل للمليون؟'],
 ['bag','الشنطة','12 شنطة، وحدة منها لصاحب الدور. يفتح الباقي، والمصرفي يحاول يشتري شنطته.','بيع ولا مغامرة؟'],
 ['maf','المافيا','في الليل المافيا تختار ضحية، وفي النهار كل واحد يتكلم بدوره، وبعدها تصوّتون على المشتبه. كل واحد دوره في جواله، لا تورونه أحد.','مين الخاين؟',4],
 ['out','برا السالفة','كلكم تعرفون السالفة إلا واحد. اسألوا بعض بذكاء واكشفوه قبل ما يكشف السالفة.','مين مضيّع؟',3],
 ['pic','تحدي الصور','صورة مغبّشة توضح شوي شوي، ونقاطها تنقص كل 5 ثواني. الجواب بدري عليه دبل، بس الغلط يخصم.','وش اللي في الصورة؟']);
ICON.push(...[
 '<rect x="10" y="16" width="80" height="68" rx="8" fill="#fff4e3"/><path d="M37 16v68M63 16v68M10 39h80M10 61h80" stroke="#c2410c" stroke-width="5"/><rect x="40" y="42" width="21" height="17" fill="#ffcb45"/>',
 '<circle cx="50" cy="50" r="40" fill="#ffcb45"/><circle cx="50" cy="50" r="30" fill="none" stroke="#b97a10" stroke-width="5"/><path d="M50 28l6 14 15 1-12 10 4 15-13-8-13 8 4-15-12-10 15-1z" fill="#b97a10"/>',
 '<path d="M36 30V18h28v12" fill="none" stroke="#fff4e3" stroke-width="7"/><rect x="8" y="30" width="84" height="54" rx="8" fill="#c98a3a"/><path d="M8 54h84" stroke="#7a4a14" stroke-width="6"/><rect x="43" y="47" width="14" height="15" fill="#ffe14a"/>',
 '<path d="M24 44h52v14q0 28-26 32-26-4-26-32z" fill="#f0c9a0"/><path d="M6 44q44-14 88 0-8 9-44 9T6 44z" fill="#3a3a46"/><path d="M26 40q2-30 24-26 22-4 24 26-24-6-48 0z" fill="#4c4c5a"/><path d="M27 37q23-7 46 0" stroke="#d3131f" stroke-width="6" fill="none"/><path d="M34 60h12M54 60h12" stroke="#210a0c" stroke-width="6"/><path d="M42 77q8-5 16 0" stroke="#210a0c" stroke-width="4" fill="none"/>',
 '<path d="M8 20h50v34H30L18 66V54H8z" fill="#fff4e3"/><path d="M50 40h42v32H82v12L70 72H50z" fill="#ffcb45"/><path d="M65 50q6-7 11 0 2 5-5 7M71 65v1" stroke="#210a0c" stroke-width="5" fill="none" stroke-linecap="round"/>'
,'<rect x="10" y="18" width="80" height="64" rx="9" fill="#fff4e3"/><rect x="18" y="26" width="64" height="48" rx="4" fill="#5fe0cf"/><circle cx="66" cy="38" r="7" fill="#ffcb45"/><path d="M18 74l20-26 15 18 10-11 19 19z" fill="#210a0c"/>'].map(x=>`<svg viewBox="0 0 100 100" aria-hidden="true">${x}</svg>`));

// أصحاب الكرسي: ممثل عن كل طرف، والأقل لعباً أول
const chairs=n=>mix(active()).sort((a,b)=>S.sides[a].plays-S.sides[b].plays).slice(0,n).map(i=>{S.sides[i].plays++;const p=mix(mem(i)).sort((a,b)=>a.turns-b.turns)[0];p.turns++;return{p,i}});
const byId=id=>P.get(id),sv=(a,b)=>`<div class="two">${a}${b}</div>`;

/* ---------- لوحة التحدي: كل فريق يختار فئاته ووسائل مساعدته ---------- */
const BV=[200,400,600];
// أقسام الفئات: عدّل الترتيب والأسماء هنا. فئات الصور مربوطة بأنواع «تحدي الصور»
const PCAT={'صور أعلام':'علم أي دولة؟','صور معالم':'وش هالمعلم؟','صور حيوانات':'وش هالحيوان؟','صور أكلات':'وش هالأكلة؟','صور فواكه وخضار':'وش هالفاكهة أو الخضرة؟','صور سيارات':'وش هالسيارة؟','صور أشياء':'وش هالشي؟'};
const GRP=[['ثقافة',['السعودية','إسلاميات','تاريخ','لغة وأمثال','كمّل المثل','وش يعني؟','ألغاز','ثقافة عامة','كتب ولوحات']],['حول العالم',['جغرافيا','عواصم','مدن العالم','معالم','طبيعة','مشاهير العالم','شركات','فلوس وعملات','مطارات وجامعات']],['رياضة',['كورة','كورة سعودية','نجوم الكورة','أندية وملاعب','رياضة','نجوم السلة','نجوم التنس']],['ترفيه وتقنية',[ACT,'أفلام وأنمي','سينما ومسلسلات','ألعاب فيديو','ألعاب وسيارات','سيارات','تقنية']],['علوم وحياة',['علوم','اختراعات وعلماء',MATH,'فضاء','حيوانات','جسم الإنسان','أكل']],['صور',Object.keys(PCAT)]];
const AID={del:['حذف إجابتين','ينشال غلطين من الخيارات'],time:['وقت زيادة','30 ثانية فوق وقتكم'],swap:['غيّر السؤال','سؤال ثاني بنفس القيمة'],dbl:['دبل','الصح بضعف النقاط'],pit:['الحفرة','إذا جبتوها، تنقص قيمتها من أقوى خصم'],lock:['قفل الخطف','محد يخطف سؤالكم']},PRE=['dbl','pit','lock'];
const pool=(c,l)=>c===MATH||c===ACT||genShare(c)?Array(9).fill('-'):(PCAT[c]?PIDS[l][PCAT[c]]:BIDS[c]?.[l])||[];
// حسبة سريعة: مسألة جديدة كل مرة
function mathQ(l){const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));let t,v;
 if(l===0){const a=R(12,49),b=R(12,49);t=`${a} + ${b}`;v=a+b}else if(l===1){const a=R(3,9),b=R(3,9),c=R(5,30);t=`${a} × ${b} + ${c}`;v=a*b+c}else{const a=R(11,19),b=R(3,9),c=R(5,25);t=`${a} × ${b} - ${c}`;v=a*b-c}
 const w=mix([1,2,3,5,10,-1,-2,-3,-5,-10]).slice(0,3).map(d=>''+(v+d)),q=[`كم الناتج؟ <b dir="ltr">${t}</b>`,''+v,...w];q.cat=MATH;return q}
// ولا كلمة داخل اللوحة: كل ما زادت النقاط قل الوقت
function bAct(i,c,l){
 const key=c+'-'+l,v=BV[l],A=G.aid[i],arm=new Set(G.arm),w=v*(arm.has('dbl')?2:1);G.done[key]=(G.done[key]||0)+1;arm.forEach(k=>A.delete(k));G.arm=new Set();
 const team=mix(mem(i)).sort((a,b)=>a.turns-b.turns),p=team[0],solo=team.length===1;p.turns++;let word=take('act'),swap=1;
 const res=(ok,q)=>{let x='';if(ok){add(i,w);snd.ok();x=`${sd(i)} ${`<b dir="ltr">+${w}</b>`}`;if(q){add(q.s,v/2);x+=` ${tag(q,v/2)}`}
   if(arm.has('pit')){const t=active().filter(y=>y!==i).sort((a,b)=>S.sides[b].score-S.sides[a].score)[0];if(t!==undefined){add(t,-v);x+=` ${sd(t)} <b dir="ltr">-${v}</b>`}}}else snd.bad();const tl=esc(ok?F([q||p]):F([],[p]));
  go({time:7,quiet:1,end:bTurn,tv:()=>`${strip()}<p>${pn(p)} ${g(p,'مثّل','مثّلت')}</p><h2>${word}</h2>${x?`<p class="big pop">${x}</p>`:'<p>محد عرفها</p>'}<p class="tease">${tl}</p>`,next:[['{كمّل|كمّلي}',bTurn]]})};
 const play=()=>go({time:[75,55,40][l],mood:'tense',mute:q=>q===p,end:()=>res(false),tv:()=>`<p>${ACT}، ${v} نقطة</p><h2>${pn(p)} ${g(p,'يمثّل','تمثّل')}</h2>${CLK}<p>${solo?'الكل يخمّن. اللي يعرفها ياخذ نص النقاط.':g(p,'فريقه بس اللي يخمّن.','فريقها بس اللي يخمّن.')}</p>${crew([p])}`,
  ph:q=>q===p?{big:word,s:solo?'مين عرفها؟ {اضغط|اضغطي} الاسم.':'بدون ولا كلمة!',btns:[...(solo?online().filter(x=>x!==p).map(x=>['w'+x.id,x.name,'ok']):[['ok','عرفوها!','ok tall']]),...(swap?[['skip','{غيّرها|غيّريها}، مرة وحدة','x']]:[])]}:{t:solo||q.s===i?'{خمّن|خمّني} بصوت عالي!':'{شتّت|شتّتي} انتباههم'},
  on:(q,a)=>{if(q!==p)return;if(a==='ok'&&!solo)res(true);else if(a==='skip'&&swap){swap=0;word=take('act');refresh()}else if(solo&&a[0]==='w'){const o=byId(a.slice(1));if(o&&o!==p)res(true,o)}}});
 go({time:12,quiet:1,end:play,tv:()=>`<h2>${esc(p.name)}، ${g(p,'قم مثّل!','قومي مثّلي!')}</h2><p>المشهد بيطلع في ${g(p,'جواله، وعنده','جوالها، وعندها')} ${[75,55,40][l]} ثانية.</p>${crew([p])}`,ph:q=>q===p?{t:'دورك {تمثّل|تمثّلين}!',vib:1,btns:[['go','{جاهز|جاهزة}','ok tall']]}:{t:p.name+g(p,' يستعد',' تستعد')},on:(q,a)=>{if(q===p&&a==='go')play()}});
}
function bQ(l,c){
 if(c===MATH)return mathQ(l);
 // السؤال اللي جوابه جملة طويلة أو معتمد على الخيارات، تطلع خياراته من البداية
 if(!PCAT[c]){const q=ask1(l+1,c,1);if(q[1].split(' ').length>4||/من هذ|من التالي|من هالخيارات/.test(q[0]))q.sel=1;return q}
 const r=itemOf(spend(rnd(freshOf(pool(c,l)))));let w=r.slice(4);
 if(!w.length){const same=PICS.filter(x=>x[0]===r[0]&&x[2]!==r[2]);w=[...mix(same.filter(x=>x[1]===r[1])),...mix(same)].map(x=>x[2]).filter((x,j,a)=>a.indexOf(x)===j).slice(0,3)}
 const q=[r[0],r[2],...w];q.img=wurl(r[3]);q.pic=1;return q}
const bqv=(q,pop='')=>q.pic?`<div class="qx pq">${img(q.img)}<p class="big ${pop}">${q[0]}</p></div>`:qh(q,pop);
START.board=()=>{G.o=mix(active());go({tv:()=>`<h2>كم تبون طول اللعبة؟</h2><p>الكاملة 6 أسئلة في كل فئة، وتاخذ تقريباً نص ساعة أو أكثر. السريعة نصها.</p>${both('s')}`,ph:p=>p===leader()?{t:'كاملة ولا سريعة؟'}:{t:'الليدر يختار طول اللعبة'},next:[['كاملة',()=>bPlan(2)],['سريعة',()=>bPlan(1)]]})};
function bPlan(rep){
 const n=G.o.length,tot=n<4?6:Math.min(6,n),u=new Set(S.used),all=GRP.flatMap(x=>x[1]);
 G.rep=rep;G.cs=[];G.by={};G.done={};G.t=0;G.aid={};
 G.ok=new Set(all.filter(c=>[0,1,2].every(l=>pool(c,l).filter(x=>!u.has(x)).length>=rep)));
 if(G.ok.size<tot+2)all.filter(c=>[0,1,2].every(l=>pool(c,l).length>=rep)).forEach(c=>G.ok.add(c));
 G.pk=Array.from({length:tot},(_,j)=>{const r=Math.floor(j/n),k=j%n;return G.o[r%2?n-1-k:k]});bPick();
}
const bChosen=()=>`<div class="row">${G.cs.map(c=>`<span class="chip" style="--c:${S.sides[G.by[c]].c}">${c}</span>`).join('')}</div>`;
function bPick(){
 if(!G.pk.length)return bAids();if(!enough())return;
 const i=G.pk[0],free=c=>G.ok.has(c)&&!G.cs.includes(c),F=GRP.flatMap(x=>x[1]),sel={},more=G.pk.filter(x=>x===i).length;
 const take=c=>{if(!free(c))return;G.cs.push(c);G.by[c]=i;G.pk.shift();snd.whoosh();bPick()};
 if(!mem(i).length)return take(rnd(F.filter(free)));
 const head=()=>`<h2>${esc(S.sides[i].name)}: ${does(i,'اختاروا','اختر','اختاري')} فئة${more>1?does(i,'، باقي لكم ','، باقي لك ','، باقي لك ')+more:''}</h2>`;
 go({time:35,end:()=>take(rnd(F.filter(free))),tap:v=>F[+v]&&take(F[+v]),mir:()=>`${head()}${bChosen()}${CLK}`,
  tv:()=>`${head()}<div class="gr">${GRP.map(([g,A])=>`<section><h3>${g}</h3><div>${A.map(c=>`<button data-tap="${F.indexOf(c)}" class="${G.cs.includes(c)?'got':free(c)?'':'x'}"${G.cs.includes(c)?` style="--c:${S.sides[G.by[c]].c}"`:''}>${emo(c)}${c}</button>`).join('')}</div></section>`).join('')}</div>${CLK}`,
  ph:p=>{if(p.s!==i)return{t:S.sides[i].name+does(i,' يختارون',' يختار',' تختار'),s:'ادعوا إنهم يختارون شي تعرفونه.'};const g=sel[p.id];
   return g===undefined?{t:'اختاروا القسم',vib:1,cols:2,btns:GRP.map(([n,A],j)=>['g'+j,n,'']).filter((_,j)=>GRP[j][1].some(free))}:{t:GRP[g][0],cols:2,btns:[...GRP[g][1].filter(free).map(c=>['c'+F.indexOf(c),emo(c)+c,'']),['no','رجوع','x']]}},
  on:(p,a)=>{if(p.s!==i)return;const n=+a.slice(1);if(a==='no')delete sel[p.id];else if(a[0]==='g'&&GRP[n])sel[p.id]=n;else if(a[0]==='c'&&F[n])return take(F[n]);refresh()}});
}
function bAids(){
 const s={},ok=new Set(),K=Object.keys(AID);active().forEach(i=>s[i]=new Set());
 const end=()=>{S.sides.forEach((_,i)=>{const x=[...(s[i]||[])];for(const k of mix(K))if(x.length<3&&!x.includes(k))x.push(k);G.aid[i]=new Set(x)});snd.drum();bTurn()};
 go({time:45,end,tv:()=>`<h2>اختاروا 3 وسائل مساعدة</h2><div class="aid">${K.map(k=>`<div><b>${AID[k][0]}</b>${AID[k][1]}</div>`).join('')}</div>${CLK}<p>جاهزين ${ok.size} من ${active().length}. كل وسيلة تنفع مرة وحدة.</p>`,
  ph:p=>{const x=s[p.s]??=new Set();return ok.has(p.s)?{t:'وسائلكم جاهزة',s:[...x].map(k=>AID[k][0]).join('، ')}:{t:`اختاروا 3، باقي ${3-x.size}`,vib:1,cols:2,btns:[...K.map(k=>['a'+k,AID[k][0],x.has(k)?'sel':'']),...(x.size===3?[['ok','ثبّتوها','ok']]:[])]}},
  on:(p,a)=>{const x=s[p.s];if(!x||ok.has(p.s))return;const k=a.slice(1);if(a==='ok'&&x.size===3){ok.add(p.s);if(active().every(i=>ok.has(i)))return end()}else if(a[0]==='a'&&AID[k]){if(!x.delete(k)&&x.size<3)x.add(k)}refresh()}});
}
const bLeft=(c,l)=>G.rep-(G.done[c+'-'+l]||0);
const bTable=()=>`<div class="bt">${G.cs.map((c,i)=>`<section style="--c:${S.sides[G.by[c]].c}"><h3>${c}</h3><div class="r${G.rep}">${BV.map((v,l)=>Array.from({length:G.rep},(_,r)=>`<button data-tap="${i}-${l}" class="${r<G.rep-bLeft(i,l)?'x':''}">${v}</button>`).join('')).join('')}</div></section>`).join('')}</div>`;
const bMini=()=>`<div class="row">${G.cs.map((c,i)=>{const L=BV.filter((_,l)=>bLeft(i,l));return`<span class="chip ${L.length?'':'off'}" style="--c:${S.sides[G.by[c]].c}">${c}${L.length?': '+L.join(' '):''}</span>`}).join('')}</div>`;
function bTurn(same){
 const left=[];G.cs.forEach((_,c)=>BV.forEach((_,l)=>bLeft(c,l)&&left.push([c,l])));
 if(!left.length)return over();if(!enough())return;
 if(same!==1){let g=0;do{G.turn=G.o[G.t++%G.o.length]}while(!mem(G.turn).length&&g++<20);if(!mem(G.turn).length)return over();G.arm=new Set()}
 const i=G.turn,sel={},A=G.aid[i]??=new Set(),has=(c,l)=>left.some(x=>x[0]===c&&(l===undefined||x[1]===l)),n=left.reduce((s,[c,l])=>s+bLeft(c,l),0);
 const head=()=>`${strip()}<h2>الدور على ${esc(S.sides[i].name)}</h2>${G.arm.size?`<p class="tease">مفعّلين: ${[...G.arm].map(k=>AID[k][0]).join('، ')}</p>`:''}`;
 go({time:40,end:()=>bAsk(i,...rnd(left)),tap:v=>{const[c,l]=v.split('-').map(Number);if(has(c,l))bAsk(i,c,l)},tv:()=>`${head()}${bTable()}${CLK}`,mir:()=>`${head()}${bMini()}${CLK}`,
  ph:p=>{if(p.s!==i)return{t:S.sides[i].name+does(i,' يختارون',' يختار',' تختار'),s:`باقي ${n} سؤال.`};const c=sel[p.id];
   return c===undefined?{t:'اختاروا الفئة',vib:1,cols:2,s:PRE.some(k=>A.has(k))?'وسائل السؤال الجاي تحت، فعّلوها قبل ما تختارون.':'',btns:[...G.cs.map((x,j)=>['c'+j,x,'']).filter((_,j)=>has(j)),...PRE.filter(k=>A.has(k)).map(k=>['a'+k,AID[k][0],G.arm.has(k)?'sel':'x'])]}:{t:G.cs[c],s:'كم القيمة؟',btns:[...BV.map((v,l)=>['l'+l,''+v,'']).filter((_,l)=>has(c,l)),['no','رجوع','x']]}},
  on:(p,a)=>{if(p.s!==i)return;const k=a.slice(1),n=+k;if(a==='no')delete sel[p.id];else if(a[0]==='a'&&PRE.includes(k)&&A.has(k)){if(!G.arm.delete(k))G.arm.add(k)}else if(a[0]==='c'&&has(n))sel[p.id]=n;else if(a[0]==='l'&&has(sel[p.id],n))return bAsk(i,sel[p.id],n);refresh()},
  next:[['عدّل النقاط',bFix]]});
}
// الليدر يصحّح نقاط أي طرف
function bFix(){let t=null;go({tv:()=>`${strip()}<h2>تعديل النقاط</h2><p>الليدر يعدّلها من جواله.</p>`,ph:p=>p!==leader()?{t:'الليدر يعدّل النقاط'}:t===null?{t:'نقاط مين؟',btns:active().map(i=>['s'+i,`${S.sides[i].name}: ${S.sides[i].score}`,''])}:{t:S.sides[t].name,big:''+S.sides[t].score,cols:2,btns:[['p','زد 100','ok'],['m','نقّص 100','hot'],['no','طرف ثاني','x']]},
 on:(p,a)=>{if(p!==leader())return;if(a==='no')t=null;else if(a[0]==='s'&&active().includes(+a.slice(1)))t=+a.slice(1);else if(t!==null&&(a==='p'||a==='m'))add(t,a==='p'?100:-100);refresh();save()},next:[['تم',()=>bTurn(1)]]})}
// الجواب المكتوب: نتسامح في الهمزات و«ال» وغلطة إملائية، بس ما نقبل شي أقرب لجواب غلط
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]};
const latin=x=>x.replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776);
const isYear=q=>/^\d{3,4}$/.test(q[1])&&/سنة|عام|متى/.test(q[0]),YT=[1,3,5];
const PLAIN=new Set(['كوريا','جنوبيه','شماليه','ملعب','نادي','جامعه','مطار','جبل','نهر','بحيره','جزيره','سوره','شركه','مدينه','فريق','متحف','برج','مبني','دولي','محمد','عبدالله','بحر','غينيا','سان','جزر','ابن','ابو']);
function ansOk(x,q,l){
 const F=y=>norm(latin(y.replace(/\([^)]*\)/g,' '))),a=F(x),b=F(q[1]);if(!a||!b)return false;
 if(/^\d+$/.test(b)){const n=a.match(/\d+/);return !!n&&(isYear(q)?Math.abs(n[0]-b)<=YT[l]:+n[0]===+b)}
 const z=y=>y.replace(/ /g,''),A=z(a),B=z(b),W=q.slice(2).map(F),tol=/\d/.test(b)?0:B.length>=8?2:B.length>=4?1:0,d=lev(A,B);
 if(d===0)return true;if(d<=tol&&W.every(w=>lev(A,z(w))>d))return true;
 // آخر كلمتين من الاسم تكفي، مثل «فان جوخ»
 const tail=y=>y.split(' ').slice(-2).join(''),bt=tail(b);if(bt.length>=6&&bt!==B&&lev(A,bt)<=1&&W.every(w=>lev(A,tail(w))>1))return true;
 const wd=y=>y.split(' ').filter(t=>t.length>=4&&!PLAIN.has(t)&&!/^(سوفت|غيم|جيم|استودي|ستودي|انترتين|انتراكتيف)/.test(t)),bad=new Set(W.flatMap(wd));
 return wd(b).some(t=>!bad.has(t)&&wd(a).some(u=>u===t||t.length>=6&&lev(u,t)<=1))}
function bAsk(i,c,l){
 if(G.cs[c]===ACT)return bAct(i,c,l);
 const key=c+'-'+l,cat=G.cs[c],v=BV[l],A=G.aid[i],arm=new Set(G.arm),dbl=arm.has('dbl'),w=v*(dbl?2:1),oth=()=>active().filter(x=>x!==i),nm=i=>S.sides[i].name;
 G.done[key]=(G.done[key]||0)+1;arm.forEach(k=>A.delete(k));G.arm=new Set();dbl?snd.cash():snd.whoosh();
 // half: طلعوا الخيارات، فالنقاط نص. said: الجواب اللي كتبوه وما انحسب
 let q=bQ(l,cat),o=q.sel?opts(q):null,half=0,sel=-1,said='',sb=null;const out=new Set(),full=()=>half?w/2:w,part=()=>half?v/4:v/2;
 const head=()=>`<p>${cat}، ${half?`${w/2} بدل ${w}`:w} نقطة${arm.size?` <b class="tease">${[...arm].map(k=>AID[k][0]).join('، ')}</b>`:''}</p>${bqv(q,'pop')}`;
 const ops=()=>o?`<div class="opts${o.some(x=>x.length>34)?' lng':''}">${o.map((x,j)=>`<div class="${out.has(j)?'no':sel===j?'sel':''}">${esc(x)}</div>`).join('')}</div>`:'';
 // مين جابها: -1 محد. إذا كتبوا جواب قريب وما انحسب، الليدر يقدر يحسبه
 const res=(who,by)=>{let L='',n=0;if(who<0)snd.bad();else{n=who===i?full():part();add(who,n);snd.ok();L=`<p class="big pop">${sd(who)} <b dir="ltr">+${n}</b></p>${by&&S.mode>1?`<p>${who===i?'جابها':'خطفها'} ${pn(by)}</p>`:''}`;
   if(who===i&&arm.has('pit')){const t=oth().sort((x,y)=>S.sides[y].score-S.sides[x].score)[0];if(t!==undefined){add(t,-v);snd.laugh();L+=`<p class="pop">طاح في الحفرة: ${sd(t)} <b dir="ltr">-${v}</b></p>`}}}
  const tl=who<0?F([],said?[sb]:[],'none'):who===i?F([by],[],'right'):`${S.mode>1?'خطفوها':'انخطفت'} من ${nm(i)} ${does(i,'وهم يتفرجون','وهو يتفرج','وهي تتفرج')}. `+(by?F([by]):''),near=said&&who!==i;
  go({time:near?12:6,quiet:1,shake:who<0?1:0,end:bTurn,tv:()=>`${strip()}<p>الجواب</p><h2>${esc(q[1])}</h2>${near?`<p>${sd(i)}${sb&&S.mode>1?' '+pn(sb):''} ${does(i,'كتبوا','كتب','كتبت')}: ${esc(said)}</p>`:''}${L||'<p>محد جابها</p>'}<p class="tease">${esc(tl)}</p>`,ph:p=>({t:who<0?'محد جابها':p.s===who?by?PH(p,by,1):'لكم!':g({f:sf(who)},'أخذها ','أخذتها ')+nm(who),big:q[1]}),
   next:[['{كمّل|كمّلي}',bTurn],...(near?[['الجواب صح، احسبه',()=>{if(who>=0)add(who,-n);said='';res(i,sb)}]]:[])]})};
 const steal=()=>{
  if(arm.has('lock')||!oth().length)return res(-1);
  if(!o)o=opts(q);if(sel>=0)out.add(sel);sel=-1;const tried=new Set();
  go({time:25,mood:'tense',end:()=>res(-1),tv:()=>`<div class="tight two">${head()}${ops()}</div>${CLK}<h2>فرصة الخطف بـ ${part()}!</h2>${said?`<p>${sd(i)} ${does(i,'كتبوا','كتب','كتبت')} «${esc(said)}» وما انحسبت.</p>`:''}`,ph:p=>p.s===i?{t:'راحت عليكم',s:'ادعوا إنهم يغلطون.'}:tried.has(p.s)?{t:'غلط! خلصت محاولتكم'}:{t:'اخطفوها!',s:'لكم محاولة وحدة.',vib:1,btns:o.map((x,j)=>['o'+j,x,'']).filter((_,j)=>!out.has(j))},
   on:(p,a)=>{const j=+a.slice(1);if(p.s===i||tried.has(p.s)||a[0]!=='o'||!o[j]||out.has(j))return;if(o[j]===q[1])return res(p.s,p);snd.bad();tried.add(p.s);out.add(j);oth().every(x=>tried.has(x))?res(-1):refresh()}})};
 const fin=()=>o&&sel>=0&&o[sel]===q[1]?res(i,sb):steal();
 const start=()=>go({time:60,end:fin,tv:()=>`${o?`<div class="tight two">${head()}${ops()}</div>`:head()}${CLK}<p>${sd(i)} ${o?does(i,'يختارون من الجوال','يختار من الجوال','تختار من الجوال'):does(i,'يكتبون الجواب من الجوال','يكتب الجواب من الجوال','تكتب الجواب من الجوال')}${!o&&isYear(q)?`، والفرق المسموح ${YT[l]}`:''}</p>`,
  ph:p=>{if(p.s!==i)return{t:arm.has('lock')?'مقفلة عليكم':'جهّزوا جواب الخطف',s:arm.has('lock')?'ما تقدرون تخطفون هالسؤال.':'إذا غلطوا، تطلع لكم الخيارات.'};
   const H=['del','time','swap'].filter(k=>A.has(k)&&(k!=='del'||o&&!out.size)).map(k=>['h'+k,AID[k][0],'x']);
   return o?{t:sel<0?'اختاروا الجواب':'متأكدين؟',btns:[...o.map((x,j)=>['o'+j,x,sel===j?'sel':'']).filter((_,j)=>!out.has(j)),...(sel>=0?[['done','جواب نهائي','hot']]:[]),...H]}
    :{t:`اكتبوا الجواب بـ ${w}`,s:'أول جواب ينرسل هو المعتمد.',input:{ph:'جوابكم',go:'ثبّتوا الجواب',max:40,num:/^\d+$/.test(q[1])?1:0},btns:[['show',`اطلعوا الخيارات، والصح بـ ${w/2}`,'hot'],...H]}},
  on:(p,a,x)=>{if(p.s!==i)return;const k=a.slice(1);
   if(a==='text'){x=x.trim();if(o||!x)return;sb=p;if(ansOk(x,q,l))return res(i,p);said=x;snd.bad();return steal()}
   if(a==='done')return o&&sel>=0?fin():0;
   if(a==='show'){if(o)return;o=opts(q);half=1;snd.whoosh()}
   else if(a[0]==='o'&&o?.[+k]&&!out.has(+k)){sel=+k;sb=p}
   else if(a[0]==='h'&&A.has(k)){if(k==='del'&&o&&!out.size){mix(o.map((_,j)=>j).filter(j=>o[j]!==q[1])).slice(0,2).forEach(j=>out.add(j));if(out.has(sel))sel=-1}else if(k==='time')left+=30000;else if(k==='swap'){q=bQ(l,cat);sel=-1;out.clear();o=o&&half||q.sel?opts(q):null;if(q.sel)half=0}else return;A.delete(k);snd.whoosh()}
   else return;refresh()}}),load=n=>q.pic?loadPic(q.img,start,n<2?()=>{q=bQ(l,cat);load(n+1)}:null):start();
 load(0);
}
/* ---------- المليون ---------- */
const LAD=[['ألف',50],['5 آلاف',100],['20 ألف',150],['50 ألف',250],['100 ألف',350],['500 ألف',500],['مليون',800]];
START.mil=()=>{G.q=chairs(S.mode===1?3:4);mTurn()};
function mTurn(){
 let c;do{if(!G.q.length)return over();c=G.q.shift()}while(!c.p.on);if(!enough())return;
 const m={...c,step:0,half:1,crowd:1,more:1};
 go({tv:()=>`${strip()}<h2>على كرسي المليون</h2><p class="big pop">${esc(m.p.name)}</p>${crew([m.p])}`,ph:p=>p===m.p?{t:'الكرسي لك!',vib:1,s:'عندك حذف إجابتين، ورأي الجلسة، ووقت زيادة.',btns:[['go','{جاهز|جاهزة}','ok tall']]}:{t:m.p.name+' على الكرسي',s:p.s===m.i?g(m.p,'{ساعده|ساعديه} بصوت عالي.','{ساعدها|ساعديها} بصوت عالي.'):g(m.p,'{وتّره|وتّريه} شوي.','{وتّرها|وتّريها} شوي.')},on:(p,a)=>{if(p===m.p&&a==='go')mNew(m)},next:[['تخطّي',mTurn]]});
}
function mNew(m){m.q=ask1(m.step<2?1:m.step<5?2:3);m.o=mix(m.q.slice(1));m.hide=new Set();m.poll=null;m.sel=-1;m.left=40;m.bet={};snd.whoosh();mAsk(m)}
const mLad=m=>`<div class="lad">${LAD.map((l,i)=>`<span class="${i<m.step?'got':i===m.step?'at':''}">${l[0]}</span>`).join('')}</div>`;
const mOpts=(m,y)=>`<div class="opts">${m.o.map((x,i)=>`<div class="${m.hide.has(i)?'no':y===x?'yes':m.sel===i?'sel':''}">${esc(x)}${m.poll?` (${m.poll[i]}%)`:''}</div>`).join('')}</div>`;
const mSafe=m=>m.step>=4?LAD[3][1]:m.step>=2?LAD[1][1]:0;
function mAsk(m){
 const fin=()=>{snd.drum();go({time:2.6,quiet:1,end:()=>mRes(m),tv:()=>sv(`${qh(m.q)}${mOpts(m)}`,`<h2>جواب نهائي…</h2>`),ph:()=>({t:'لحظة الحقيقة…'})})};
 go({time:m.left,mood:'tense',end:()=>{m.sel=-1;mRes(m)},tv:()=>sv(`${mLad(m)}${qh(m.q)}${mOpts(m)}`,CLK),
  ph:p=>p!==m.p?p.s===m.i?{t:g(m.p,'{ساعده|ساعديه} بصوت عالي','{ساعدها|ساعديها} بصوت عالي')}:m.bet[p.s]?{t:m.bet[p.s]==='up'?g(m.p,'قلتوا بيجيبها','قلتوا بتجيبها'):g(m.p,'قلتوا بيطيح','قلتوا بتطيح'),s:g(m.p,'الحين وتّروه.','الحين وتّروها.')}:{t:m.p.name+g(m.p,' بيجيبها؟',' بتجيبها؟'),s:'توقعكم الصح عليه 30.',cols:2,btns:[['up',g(m.p,'بيجيبها','بتجيبها'),'ok tall'],['dn',g(m.p,'بيطيح','بتطيح'),'hot tall']]}:{t:m.sel<0?'{اختر|اختاري} الجواب':'{متأكد|متأكدة}؟',btns:[...m.o.map((x,i)=>['o'+i,m.poll?`${x} (${m.poll[i]}%)`:x,m.sel===i?'sel':'']).filter((_,i)=>!m.hide.has(i)),...(m.sel>=0?[['fin','جواب نهائي','hot']]:[]),...(m.half?[['half','حذف إجابتين','x']]:[]),...(m.crowd?[['crowd','رأي الجلسة','x']]:[]),...(m.more?[['more','25 ثانية زيادة','x']]:[]),...(m.step?[['quit','أنسحب بـ '+LAD[m.step-1][0],'x']]:[])]},
  on:(p,a)=>{if(p!==m.p){if(p.s!==m.i&&!m.bet[p.s]&&(a==='up'||a==='dn')){m.bet[p.s]=a;refresh()}return}
   if(a[0]==='o'&&m.o[+a[1]]!==undefined&&!m.hide.has(+a[1]))m.sel=+a[1];
   else if(a==='fin'&&m.sel>=0)return fin();
   else if(a==='half'&&m.half){m.half=0;mix([0,1,2,3].filter(i=>m.o[i]!==m.q[1])).slice(0,2).forEach(i=>m.hide.add(i));if(m.hide.has(m.sel))m.sel=-1;snd.whoosh()}
   else if(a==='more'&&m.more){m.more=0;left+=25000;snd.whoosh()}
   else if(a==='crowd'&&m.crowd){m.crowd=0;m.left=Math.max(15,Math.ceil(left/1000));return mCrowd(m)}
   else if(a==='quit'&&m.step){add(m.i,LAD[m.step-1][1]);m.w='';snd.cash();return mEnd(m,g(m.p,'انسحب بـ ','انسحبت بـ ')+LAD[m.step-1][0],LAD[m.step-1][1],g(m.p,'الشجاعة نص الفوز، وهو أخذ النص الثاني.','الشجاعة نص الفوز، وهي أخذت النص الثاني.'))}
   refresh()}});
}
function mCrowd(m){const v=new Map(),V=()=>online().filter(p=>p!==m.p),fin=()=>{const n=v.size||1;m.poll=m.o.map((_,i)=>Math.round([...v.values()].filter(x=>x===i).length/n*100));mAsk(m)};
 go({time:20,end:fin,tv:()=>sv(`${qh(m.q)}${mOpts(m)}`,`<h2>رأي الجلسة</h2>${CLK}<p>صوّت ${v.size} من ${V().length}. تبون ${g(m.p,'تساعدونه ولا تورطونه','تساعدونها ولا تورطونها')}؟</p>`),
 ph:p=>p===m.p?{t:'الجلسة تصوّت',s:'لا {تثق|تثقين} فيهم مرة.'}:v.has(p.id)?{t:'انحسب صوتك'}:{t:'وش الجواب؟',btns:m.o.map((x,i)=>['o'+i,x,'']).filter((_,i)=>!m.hide.has(i))},
 on:(p,a)=>{const i=+a[1];if(p===m.p||v.has(p.id)||a[0]!=='o'||!m.o[i]||m.hide.has(i))return;v.set(p.id,i);V().every(q=>v.has(q.id))?fin():refresh()}})}
function mRes(m){
 const good=m.o[m.sel]===m.q[1],W=Object.keys(m.bet).filter(i=>S.sides[i]&&(m.bet[i]==='up')===good);W.forEach(i=>add(+i,30));m.w=W.length&&W.length<5?`<p>توقعوها صح: ${W.map(i=>sd(+i)).join(' ')} <b dir="ltr">+30</b></p>`:W.length?`<p>${W.length} توقعوها صح، كل واحد <b dir="ltr">+30</b></p>`:'';good?hit(m.p):miss(m.p);
 if(m.o[m.sel]!==m.q[1]){const s=mSafe(m);if(s)add(m.i,s);snd.bad();return mEnd(m,m.sel<0?'خلص الوقت!':'غلط!',s,'الجواب: '+m.q[1]+'. '+F([],[m.p]))}
 m.step++;if(m.step===7){add(m.i,LAD[6][1]);snd.win();confetti();return mEnd(m,'مليووون!',LAD[6][1],g(m.p,'العشا عليه الليلة.','العشا عليها الليلة.'))}
 snd.ok();const l=esc(F([m.p]));go({time:4,quiet:1,end:()=>mNew(m),tv:()=>`<h2>${pn(m.p)} ${g(m.p,'جابها','جابتها')} صح!</h2><p class="big pop">${LAD[m.step-1][0]} ريال</p>${mLad(m)}<p class="tease">${l}</p>${m.step===2||m.step===4?'<p>هذي نقطة أمان.</p>':''}${m.w}`,ph:p=>({t:p===m.p?'صح! {كمّل|كمّلي}':PH(p,m.p,1)})});
}
const mEnd=(m,t,v,l)=>go({time:8,quiet:1,end:mTurn,tv:()=>`${strip()}<h2>${t}</h2><p class="big pop">${pn(m.p)} <span dir="ltr">+${v}</span></p>${S.mode>1?`<p>${sd(m.i)}</p>`:''}<p class="tease">${esc(l)}</p>${m.w||''}`,next:[['{كمّل|كمّلي}',mTurn]]});

/* ---------- الشنطة ---------- */
const BAGS=[-200,1,5,10,50,100,150,200,300,500,750,1000];
START.bag=()=>{G.q=chairs(S.mode===1?3:4);gTurn()};
const gTv=b=>`<div class="bags">${b.v.map((_,i)=>`<button data-tap="${i}" class="${i===b.own?'own':b.open.has(i)?'x':''}">${i+1}</button>`).join('')}</div><div class="vals">${BAGS.map(v=>`<span dir="ltr" class="${b.gone.includes(v)?'x':''}">${v}</span>`).join('')}</div>`;
function gTurn(){
 let c;do{if(!G.q.length)return over();c=G.q.shift()}while(!c.p.on);if(!enough())return;
 const b={...c,v:mix(BAGS),open:new Set(),gone:[],own:null,r:0,need:4,msg:''},own=i=>{if(i<0||i>11)return;b.own=i;snd.cash();gOpen(b)};
 go({time:30,end:()=>own(Math.floor(Math.random()*12)),tap:v=>own(+v),tv:()=>`<h2>${pn(b.p)}، ${g(b.p,'اختر','اختاري')} شنطتك</h2>${gTv(b)}${CLK}`,ph:p=>p===b.p?{t:'{اختر|اختاري} شنطتك',vib:1,cols:4,btns:b.v.map((_,i)=>['b'+i,''+(i+1),''])}:{t:b.p.name+g(b.p,' يختار شنطته',' تختار شنطتها'),s:'في وحدة منها مقلب: ناقص 200.'},on:(p,a)=>{if(p===b.p&&/^b\d+$/.test(a))own(+a.slice(1))}});
}
const gFree=b=>b.v.map((_,i)=>i).filter(i=>i!==b.own&&!b.open.has(i));
function gOpen(b){
 const op=i=>{if(!gFree(b).includes(i))return;const v=b.v[i];b.open.add(i);b.gone.push(v);b.need--;v>=300?snd.bad():snd.ok();
  b.msg=v>=300?`راحت الـ${v}! `+rnd([g(b.p,'وجهه يوجع القلب.','وجهها يوجع القلب.'),'كانت حلم جميل.','المصرفي يضحك الحين.']):v<0?g(b.p,'طار المقلب! نجا منه.','طار المقلب! نجت منه.'):`${v} بس، `+rnd(['ممتاز.',g(b.p,'ما خسر شي.','ما خسرت شي.'),'المصرفي متوتر.']);
  b.need?gOpen(b):gOffer(b)};
 go({time:25,mood:'tense',end:()=>op(rnd(gFree(b))),tap:v=>op(+v),tv:()=>`<h2>${b.msg||g(b.p,'افتح ','افتحي ')+b.need+' شنط'}</h2>${gTv(b)}<p>باقي ${b.need} قبل عرض المصرفي</p>${CLK}`,
  ph:p=>p===b.p?{t:'{افتح|افتحي} شنطة',s:b.msg||'شنطتك رقم '+(b.own+1),cols:4,btns:gFree(b).map(i=>['b'+i,''+(i+1),''])}:{t:'صارخوا برقم!',s:b.msg},on:(p,a)=>{if(p===b.p&&/^b\d+$/.test(a))op(+a.slice(1))}});
}
function gOffer(b){
 const rest=b.v.filter(v=>!b.gone.includes(v)),avg=rest.reduce((x,y)=>x+y,0)/rest.length,off=Math.max(10,Math.round(avg*[.4,.6,.8,.95][b.r]/10)*10),v=new Map();snd.drum();
 const deal=()=>{add(b.i,off);snd.cash();const mine=b.v[b.own];gEnd(b,'تمّت البيعة!',off,mine>off?g(b.p,'شنطته','شنطتها')+` كان فيها ${mine}. المصرفي يرقص.`:g(b.p,`شنطته كان فيها ${mine}. باعها صح!`,`شنطتها كان فيها ${mine}. باعتها صح!`))};
 const no=()=>{b.r++;b.msg=g(b.p,'رفض العرض!','رفضت العرض!');snd.whoosh();if(b.r<4){b.need=4-b.r;return gOpen(b)}const mine=b.v[b.own];add(b.i,mine);mine>=300?snd.win():snd.laugh();gEnd(b,g(b.p,'انفتحت شنطته!','انفتحت شنطتها!'),mine,mine>off?'المصرفي يبكي في الزاوية.':g(b.p,'كان بيده ','كان بيدها ')+off+'، بس الطمع.')};
 const n=x=>[...v.values()].filter(y=>y===x).length;
 go({time:35,mood:'tense',end:no,tv:()=>`<h2>المصرفي يعرض</h2><p class="big pop">${off} نقطة</p>${gTv(b)}<div class="row"><span class="chip">بيع: ${n('y')}</span><span class="chip">${g(b.p,'لا تبيع','لا تبيعين')}: ${n('n')}</span></div>${CLK}`,
  ph:p=>p===b.p?{t:'{تبيع|تبيعين} بـ '+off+'؟',vib:1,btns:[['deal','بعت!','ok tall'],['no','ما أبيع','hot tall']]}:v.has(p.id)?{t:'وصلت نصيحتك'}:{t:g(b.p,'وش {تنصحه|تنصحينه}؟','وش {تنصحها|تنصحينها}؟'),btns:[['y','بيع',''],['n',g(b.p,'لا تبيع','لا تبيعين'),'']]},
  on:(p,a)=>{if(p===b.p)return a==='deal'?deal():a==='no'?no():0;if((a==='y'||a==='n')&&!v.has(p.id)){v.set(p.id,a);refresh()}}});
}
const gEnd=(b,t,v,l)=>go({time:9,quiet:1,end:gTurn,tv:()=>`${strip()}<h2>${t}</h2><p class="big pop">${pn(b.p)} <span dir="ltr">${v>0?'+':''}${v}</span></p>${S.mode>1?`<p>${sd(b.i)}</p>`:''}<p class="tease">${l}</p>`,next:[['{كمّل|كمّلي}',gTurn]]});

/* ---------- المافيا ---------- */
const ROLE={maf:['مافيا','اتفقوا على ضحية كل ليلة، وفي النهار مثّلوا البراءة.'],doc:['{الطبيب|الطبيبة}','كل ليلة {تحمي|تحمين} واحد. ما {تقدر تحمي|تقدرين تحمين} نفس الشخص ليلتين ورا بعض.'],old:['{الشايب|العجوز}','كل ليلة {تكشف|تكشفين} واحد: مافيا ولا بريء.'],cit:['{مواطن|مواطنة}','ما عندك قدرات، بس عندك لسان وصوت.']};
const live=()=>G.ps.filter(p=>!G.dead.has(p)),mafs=()=>live().filter(p=>G.R.get(p)==='maf');
const people=()=>`<div class="row">${G.ps.map(p=>`<span class="chip ${G.dead.has(p)?'off':''}" style="--c:${S.sides[p.s].c}">${pn(p)}${G.dead.has(p)?'، برا':''}</span>`).join('')}</div>`;
const most=v=>{const c=new Map();v.forEach(x=>c.set(x,(c.get(x)||0)+1));const m=Math.max(0,...c.values());return[...c].filter(x=>x[1]===m).map(x=>x[0])};
const role=(p,x)=>!G.R.has(p)?{t:'أنت {متفرج|متفرجة} هالجولة'}:G.dead.has(p)?{t:'أنت برا اللعبة',s:'{تفرّج|تفرّجي} بصمت، والميت ما يتكلم.'}:x;
// خطوات الجولة فوق كل شاشة، واللاعبين مقسومين: باقين وبرا
const MS=['الليل','الصبح','الكلام','التصويت','الحكم'],step=(n,A=MS)=>`<div class="stp">${A.map((x,i)=>`<span class="${i===n?'on':i<n?'was':''}">${x}</span>`).join('')}</div>`,
 mBoard=at=>{const A=live(),D=[...G.dead];return`<div class="mb"><section><h3>باقين ${A.length}</h3><div class="row">${A.map(p=>`<span class="chip ${p===at?'at':''}" style="--c:${S.sides[p.s].c}">${pn(p)}</span>`).join('')}</div></section>${D.length?`<section class="gone"><h3>برا ${D.length}</h3><div class="row">${D.map(p=>`<span class="chip" style="--c:${S.sides[p.s].c}">${pn(p)}${G.open.has(p)?'، '+gz(ROLE[G.R.get(p)][0],{'%':p.f}):''}</span>`).join('')}</div></section>`:''}</div>`};
const infos=p=>G.info&&G.see===p&&!G.dead.has(p)?'كشوفاتك: '+G.infos.join('، '):'';
START.maf=()=>{
 G.ps=mix(online());const n=G.ps.length,k=n<7?1:n<10?2:3;G.R=new Map(G.ps.map((p,i)=>[p,i<k?'maf':i===k?'doc':i===k+1?'old':'cit']));G.ps=mix(G.ps);G.dead=new Set();G.open=new Set();G.infos=[];G.see=null;G.wrong=new Map();G.day=0;G.save=null;const ok=new Set();
 go({time:45,mood:'tense',end:night,tv:()=>`<h2>شوفوا أدواركم في الجوال</h2><p>المافيا: ${k}، ومعكم طبيب وشايب. الباقين مواطنين.</p><p>كل جولة: ليل، ثم كلام بالدور، ثم تصويت.</p>${mBoard()}${CLK}<p>جاهزين ${ok.size} من ${n}</p>`,
  ph:p=>{const r=G.R.get(p);if(!r)return role(p);if(ok.has(p))return{t:'تمام، لا {تبيّن|تبيّنين} شي'};const pals=G.ps.filter(q=>q!==p&&G.R.get(q)==='maf');return{t:'دورك السري',big:ROLE[r][0],s:ROLE[r][1]+(r==='maf'&&pals.length?' معك: '+pals.map(q=>q.name).join('، '):''),btns:[['ok','فهمت، إخفاء الدور','ok']]}},
  on:(p,a)=>{if(a==='ok'&&G.R.has(p)){ok.add(p);G.ps.filter(q=>q.on).every(q=>ok.has(q))?night():refresh()}},next:[['ابدأ الليل',night]]});
};
function night(){
 G.day++;G.info=null;snd.night();const pick=new Map(),line=rnd(C.night),alive=live();
 const can=p=>{const r=G.R.get(p);return alive.filter(q=>r==='maf'?G.R.get(q)!=='maf':r==='doc'?q!==G.save:q!==p)};
 const end=()=>{
  const of=r=>[...pick].filter(([p])=>G.R.get(p)===r).map(x=>x[1]),kill=of('maf').length?rnd(most(of('maf'))):null,save=of('doc')[0]||null,see=[...pick].find(([p])=>G.R.get(p)==='old');
  G.save=save;if(see){G.info={p:see[0],x:see[1].name+(G.R.get(see[1])==='maf'?' مافيا!':g(see[1],' بريء',' بريئة'))};G.see=see[0];G.infos.push(G.info.x)}
  const died=kill&&kill!==save?kill:null;if(died)G.dead.add(died);morning(died,!!kill)};
 go({time:45,mood:'tense',end,tv:()=>`${step(0)}<h2>الليلة ${G.day}</h2><p class="tease">${line}</p>${mBoard()}${CLK}<p>الكل يختار من جواله عشان ما ينكشف أحد. اختار ${pick.size} من ${alive.length}</p>`,
  ph:p=>{const x=role(p);if(x)return x;if(pick.has(p))return{t:'{تم، نم|تم، نامي}'};const r=G.R.get(p),pal=[...pick].filter(([q])=>r==='maf'&&G.R.get(q)==='maf').map(([q,v])=>q.name+g(q,' اختار ',' اختارت ')+v.name);
   return{t:r==='maf'?'مين الضحية؟':r==='doc'?'مين {تحمي|تحمين}؟':r==='old'?'مين {تكشف|تكشفين}؟':'مين {تشك فيه|تشكين فيه}؟',s:r==='cit'?'اختيارك تمويه وما يأثر.':pal.join('، '),cols:2,btns:can(p).map(q=>['q'+q.id,q.name,''])}},
  on:(p,a)=>{const q=byId(a.slice(1));if(!alive.includes(p)||pick.has(p)||a[0]!=='q'||!can(p).includes(q))return;pick.set(p,q);alive.filter(z=>z.on).every(z=>pick.has(z))?end():refresh()}});
}
const won=()=>!mafs().length?'cit':mafs().length>=live().length-mafs().length?'maf':null;
function morning(d,tried){
 d?snd.shot():snd.ok();const l=d?gz(rnd(C.dead),{'%':d.f}):tried?rnd(C.safe):'المافيا ما اتفقت على أحد. حتى الشر يبي له تنظيم.',nx=()=>won()?mafEnd():talk();
 go({time:12,quiet:1,end:nx,tv:()=>`${step(1)}<h2>طلع الصبح</h2><p class="big pop">${d?pn(d)+g(d,' راح ضحية',' راحت ضحية'):'محد مات!'}</p><p class="tease">${l}</p>${mBoard()}`,ph:p=>p===d?{t:'صادوك الليلة',vib:1,s:'لا {تعلّم|تعلّمين} أحد بشي!'}:G.info&&G.info.p===p&&!G.dead.has(p)?{t:'كشفك الليلة',big:G.info.x}:role(p,{t:d?d.name+g(d,' راح ضحية',' راحت ضحية'):'محد مات'}),next:[['{كمّل|كمّلي}',nx]]});
}
// الكلام بالدور: كل واحد له وقته، وبعدها نقاش مفتوح قصير
function talk(){const Q=mix(live().filter(p=>p.on)),sec=Q.length>7?15:20;let i=-1;
 const next=()=>{i++;while(Q[i]&&(!Q[i].on||G.dead.has(Q[i])))i++;const w=Q[i],n=Q.slice(i+1).find(p=>p.on);if(!w)return free();
  const l=gz(rnd(C.talk),{'%':w.f}).replace('%',()=>esc(w.name));snd.tick();
  go({time:sec,end:next,tv:()=>`${step(2)}<h2>الكلام عند ${pn(w)}</h2>${CLK}<p class="tease">${l}</p><p>${n?g(w,'بعده: ','بعدها: ')+pn(n):'وبعدها نقاش مفتوح للكل'}</p>${mBoard(w)}`,
   ph:p=>role(p,p===w?{t:'دورك، {تكلّم|تكلّمي}!',s:infos(p)||'{قل|قولي} مين {تشك فيه|تشكين فيه} وليش.',vib:1,btns:[['ok','خلّصت كلامي','ok']]}:{t:w.name+g(w,' يتكلم',' تتكلم'),s:p===n?'{استعد|استعدي}، دورك الجاي.':infos(p)||'لا {تقاطع|تقاطعين}، دورك محفوظ.'}),
   on:(p,a)=>{if(p===w&&a==='ok')next()},next:[['اللي بعده',next],['للتصويت',()=>trial()]]})};next()}
function free(){go({time:live().length<7?40:60,end:()=>trial(),tv:()=>`${step(2)}<h2>نقاش مفتوح، دافعوا عن أنفسكم</h2>${CLK}${mBoard()}`,ph:p=>role(p,{t:'مين المافيا؟',s:infos(p)||'لا {توري|تورين} أحد جوالك.'}),next:[['للتصويت',()=>trial()]]})}
// B: المتعادلين، نعيد التصويت بينهم مرة وحدة
function trial(B){
 const v=new Map(),al=live(),to=B||al,end=()=>{
  const m=most([...v.values()]),tie=m.filter(x=>x!=='no');if(!B&&m.length>1&&tie.length>1)return trial(tie);
  const out=m.length===1&&m[0]!=='no'?m[0]:null;v.forEach((x,p)=>{if(x!=='no'&&G.R.get(p)!=='maf'&&G.R.get(x)!=='maf')G.wrong.set(p,(G.wrong.get(p)||0)+1)});
  if(out){G.dead.add(out);G.open.add(out)}snd.drum();const bad=out&&G.R.get(out)==='maf',nx=()=>won()?mafEnd():night(),
   by=[...new Set(v.values())].map(x=>[x,[...v].filter(y=>y[1]===x).map(y=>esc(y[0].name))]).sort((a,b)=>b[1].length-a[1].length),l=out?bad?T('right'):T('wrong'):T('none');
  go({shake:1,time:14,quiet:1,end:nx,tv:()=>`${step(4)}<h2>${out?'حكم المجلس على '+pn(out):'ما اتفقتوا على أحد'}</h2><p class="big pop">${out?(bad?g(out,'كان مافيا!','كانت مافيا!'):g(out,'كان بريء! (','كانت بريئة! (')+gz(ROLE[G.R.get(out)][0],{'%':out.f})+')'):'المافيا مبسوطة'}</p><p class="tease">${l}</p><div class="vt">${by.map(([x,A])=>`<p><b>${x==='no'?'ولا أحد':pn(x)}</b> <span class="num">${A.length}</span> ${A.join('، ')}</p>`).join('')}</div>`,ph:p=>role(p,{t:out?out.name+(bad?g(out,' كان مافيا',' كانت مافيا'):g(out,' كان بريء',' كانت بريئة')):'محد طلع'}),next:[['{كمّل|كمّلي}',nx]]})};
 go({time:B?20:30,mood:'tense',end,tv:()=>`${step(3)}<h2>${B?'تعادل! صوّتوا مرة ثانية بينهم':'صوّتوا: مين يطلع؟'}</h2>${B?`<div class="row">${B.map(p=>`<span class="chip at" style="--c:${S.sides[p.s].c}">${pn(p)}</span>`).join('')}</div>`:mBoard()}${CLK}<p>صوّت ${v.size} من ${al.length}</p>`,ph:p=>role(p,v.has(p)?{t:'انحسب صوتك'}:{t:'مين يطلع؟',s:infos(p),cols:2,btns:[...to.filter(q=>q!==p).map(q=>['q'+q.id,q.name,'']),['no','ولا أحد','x']]}),
  on:(p,a)=>{const q=a==='no'?'no':a[0]==='q'?byId(a.slice(1)):null;if(!al.includes(p)||v.has(p)||!q||q===p||q!=='no'&&!to.includes(q))return;v.set(p,q);al.filter(z=>z.on).every(z=>v.has(z))?end():refresh()}});
}
function mafEnd(){
 const w=won(),M=G.ps.filter(p=>G.R.get(p)==='maf'),Z=G.ps.filter(p=>G.R.get(p)!=='maf');let l;
 if(w==='cit'){Z.forEach(p=>add(p.s,100));l=manL(M,M.length>1?'المافيا':M[0].name)}
 else{M.forEach(p=>add(p.s,300));const x=[...G.wrong].sort((a,b)=>b[1]-a[1])[0];l=manL([x?x[0]:rnd(Z)])}
 finish(()=>`<h1 class="pop">${w==='cit'?'فاز الشعب!':'فازت المافيا!'}</h1><div class="words">${G.ps.map(p=>`<span>${pn(p)}: ${gz(ROLE[G.R.get(p)][0],{'%':p.f})}</span>`).join('')}</div><p>${w==='cit'?'كل بريء +100':'كل مافيا +300'}</p><p>${l.f?'الخسرانة':'الخسران'}: ${l.chip} <span class="tease">${w==='cit'?'انكشفتوا يا فنانين.':l.f?'أكثر وحدة صوّتت غلط!':'أكثر واحد صوّت غلط!'}</span></p>`,l,p=>l.is(p)?{t:'أنت {الخسران|الخسرانة}!',vib:1}:{t:w==='cit'?'فاز الشعب':'فازت المافيا'});
}

/* ---------- برا السالفة ---------- */
START.out=()=>{
 const cat=rnd(Object.keys(C.out));G.cat=cat;G.w=takeFrom('o'+Object.keys(C.out).indexOf(cat)+'.',C.out[cat]);G.ps=mix(online());G.x=rnd(G.ps);const ok=new Set(),nx=()=>{G.pair=0;ask()};
 go({time:40,mood:'tense',end:nx,tv:()=>`<h2>السالفة عن: ${cat}</h2><p>شوفوا جوالاتكم. واحد منكم برا السالفة!</p>${CLK}<p>جاهزين ${ok.size} من ${G.ps.length}</p>${both('s')}`,
  ph:p=>!G.ps.includes(p)?{t:'أنت {متفرج|متفرجة} هالجولة'}:ok.has(p)?{t:'تمام، {مثّل إنك فاهم|مثّلي إنك فاهمة}'}:p===G.x?{t:'السالفة عن '+cat,big:'أنت برا السالفة!',s:'{مثّل إنك تعرف، وحاول تستنتج|مثّلي إنك تعرفين، وحاولي تستنتجين} الكلمة.',btns:[['ok','فهمت، إخفاء','ok']]}:{t:'السالفة عن '+cat,big:G.w,s:'فيه واحد ما يعرفها. لا {تفضحها له|تفضحينها له}.',btns:[['ok','فهمت، إخفاء','ok']]},
  on:(p,a)=>{if(a==='ok'&&G.ps.includes(p)){ok.add(p);G.ps.filter(q=>q.on).every(q=>ok.has(q))?nx():refresh()}},next:[['ابدأ الأسئلة',nx]]});
};
function ask(){
 const n=G.ps.length;while(G.pair<n&&!(G.ps[G.pair].on&&G.ps[(G.pair+1)%n].on))G.pair++;
 if(G.pair>=n)return go({tv:()=>`<h2>خلصت جولة الأسئلة</h2><p>تبون جولة زيادة، ولا عرفتوه؟</p>${both('s')}`,ph:()=>({t:'مين برا السالفة؟'}),next:[['للتصويت',accuse],['جولة أسئلة ثانية',()=>{G.ps=mix(G.ps);G.pair=0;ask()}]]});
 const a=G.ps[G.pair],b=G.ps[(G.pair+1)%n],nx=()=>{G.pair++;ask()};
 go({time:45,end:nx,tv:()=>`<p>السالفة عن: ${G.cat}</p><h2>${pn(a)} ${g(a,'يسأل','تسأل')} ${pn(b)}</h2>${CLK}<p class="tease">سؤال ذكي: يكشف اللي برا، وما يفضح الكلمة.</p>`,ph:p=>p===a?{t:'{اسأل|اسألي} '+b.name,vib:1,btns:[['nx','خلصنا، اللي بعده','ok']]}:p===b?{t:a.name+g(a,' يسألك',' تسألك'),vib:1,s:'{جاوب وأنت واثق|جاوبي وأنت واثقة}.'}:{t:'{ركّز|ركّزي} في الجواب'},on:(p,x)=>{if(x==='nx'&&p===a)nx()},next:[['التصويت الحين',accuse]]});
}
function accuse(){
 const v=new Map(),J=()=>G.ps.filter(p=>p.on),end=()=>{const m=most([...v.values()]);snd.drum();const hit=m.length===1&&m[0]===G.x;G.v=v;
  go({time:4,quiet:1,end:()=>hit&&G.x.on?guess():outEnd(hit,false),tv:()=>`<h2>اللي برا السالفة هو…</h2><p class="big pop">${esc(G.x.name)}</p>${crew([G.x])}<p>${hit?g(G.x,'صدتوه! بس عنده فرصة أخيرة.','صدتوها! بس عندها فرصة أخيرة.'):g(G.x,'وأفلت منكم!','وأفلتت منكم!')}</p>`,ph:()=>({t:G.x.name})})};
 go({time:35,mood:'tense',end,tv:()=>`<h2>مين برا السالفة؟</h2>${CLK}<p>صوّت ${v.size} من ${J().length}</p>${both('s')}`,ph:p=>!G.ps.includes(p)?{t:'أنت {متفرج|متفرجة} هالجولة'}:v.has(p)?{t:'انحسب صوتك'}:{t:'مين برا السالفة؟',cols:2,btns:J().filter(q=>q!==p).map(q=>['q'+q.id,q.name,''])},
  on:(p,a)=>{const q=a[0]==='q'&&byId(a.slice(1));if(!G.ps.includes(p)||v.has(p)||!q||q===p||!G.ps.includes(q))return;v.set(p,q);J().every(z=>v.has(z))?end():refresh()}});
}
function guess(){const o=mix([G.w,...mix(C.out[G.cat].filter(x=>x!==G.w)).slice(0,7)]);
 go({time:25,mood:'tense',end:()=>outEnd(true,false),tv:()=>`<h2>${pn(G.x)}، وش السالفة؟</h2><div class="opts">${o.map(x=>`<div>${x}</div>`).join('')}</div>${CLK}`,ph:p=>p===G.x?{t:'وش الكلمة؟',vib:1,cols:2,btns:o.map((x,i)=>['o'+i,x,''])}:{t:g(G.x,'لا تعطونه تلميح!','لا تعطونها تلميح!')},on:(p,a)=>{if(p===G.x&&a[0]==='o'&&o[+a[1]])outEnd(true,o[+a[1]]===G.w)}})}
function outEnd(hit,know){
 const right=[...G.v].filter(([p,q])=>q===G.x&&p!==G.x).map(x=>x[0]);right.forEach(p=>add(p.s,100));const n=hit?know?150:0:250;if(n)add(G.x.s,n);
 const bad=[...G.v.keys()].filter(p=>p!==G.x&&!right.includes(p)),l=n?bad.length?manL([rnd(bad)]):null:manL([G.x]),fl=right.length||bad.length?esc(F(right,bad)):'';
 finish(()=>`<h2>${hit?know?g(G.x,'انصاد، بس عرف السالفة!','انصادت، بس عرفت السالفة!'):g(G.x,'انصاد وما عرف السالفة!','انصادت وما عرفت السالفة!'):g(G.x,'خدعكم كلكم!','خدعتكم كلكم!')}</h2><p class="big pop">${G.w}</p><p>${pn(G.x)} <b dir="ltr">+${n}</b>، وكل من ${g(G.x,'كشفه','كشفها')} +100 (${right.length})</p>${fl?`<p class="tease">${fl}</p>`:''}${l?`<p>${l.f?'الخسرانة':'الخسران'}: ${l.chip} <span class="tease">${T('lose',l.f)}</span></p>`:''}`,l,p=>l&&l.is(p)?{t:'أنت {الخسران|الخسرانة}!',vib:1}:{t:'السالفة كانت',big:G.w});
}

/* ---------- تحدي الصور ---------- */
const PLV=[1,1,1,1,2,2,2,2];
// الوقت ما يبدأ إلا إذا فتحت الصورة. وإذا ما فتحت خلال 6 ثواني تنسحب غيرها
function loadPic(u,ok,again){let good=0;const re=again||ok,main=()=>S.screen&&tvs()>0;
 go({time:6,quiet:1,end:()=>good?ok():re(),pic:(tv,y)=>{if(tv||!main())y?ok():re();else if(y)good=1},tv:()=>`<h2>الصورة جاية…</h2><div class="pre">${img(u)}</div>`,ph:()=>({t:'{جهّز|جهّزي} عيونك!'})})}
START.pic=()=>{G.n=0;G.last='';pNext()};
function pNext(tr=0){
 if(!enough())return;if(G.n===PLV.length)return over();
 const l=PLV[G.n++],u=new Set(S.used),K=Object.keys(PIDS[l-1]);let T1=K.filter(t=>!(G.tp??=[]).includes(t)&&PIDS[l-1][t].some(x=>!u.has(x)));if(!T1.length)T1=K.filter(t=>t!==G.last);
 const t=rnd(T1),raw=itemOf(spend(rnd(freshOf(PIDS[l-1][t])))),p=[raw[0],raw[1],raw[2],wurl(raw[3])];let w=raw.slice(4);
 if(!w.length){const same=PICS.filter(x=>x[0]===t&&x[2]!==p[2]);w=[...mix(same.filter(x=>x[1]===l)),...mix(same)].map(x=>x[2]).filter((x,j,a)=>a.indexOf(x)===j).slice(0,3)}
 const o=mix([p[2],...w]);
 // النقاط تنقص كل 5 ثواني: دبل، مرة ونص، عادي، نص. والغلط يخصم نص القيمة
 const v=l*100,VAL=[v*2,v*1.5,v,v/2],an={};G.last=t;G.tp.push(t);let cut=0;
 const at=()=>Math.min(3,Math.floor((20000-left-cut)/5000)),few4=S.sides.length<=4;
 const end=()=>{let any=0,hot='',fast=null;const L=active().map(s=>{const a=an[s];if(!a)return`<span class="chip off">${esc(S.sides[s].name)}: ${g({f:sf(s)},'نايم','نايمة')}</span>`;
   const ok=a.x===p[2];a.n=ok?a.v:-v/2;add(s,a.n);
   if(ok){any=1;if(!fast||a.ms<fast.ms)fast=a;if(hit(a.p)&&!hot)hot=fire3(s)}else miss(a.p);
   return`<span class="chip" style="--c:${S.sides[s].c}">${esc(S.sides[s].name)}${S.mode>1?' ('+esc(a.p.name)+')':''} <b dir="ltr">${a.n>0?'+':''}${a.n}</b></span>`});
  any?snd.ok():snd.bad();const A=Object.values(an),tl=esc(F(A.filter(a=>a.x===p[2]).map(a=>a.p),A.filter(a=>a.x!==p[2]).map(a=>a.p),'none'));
  go({time:7,quiet:1,end:()=>pNext(),tv:()=>`${few4?strip():''}<div class="pg">${img(p[3],'pi')}<div><p>الجواب</p><p class="big pop">${p[2]}</p>${fast?`<p>${g(fast.p,'أسرع واحد','أسرع وحدة')}: <b>${pn(fast.p)}</b> في ${(fast.ms/1000).toFixed(1)} ثانية</p>`:''}<div class="row">${L.join('')}</div>${hot}<p class="tease">${tl}</p></div></div>`,
   ph:q=>{const a=an[q.s];return a?{t:PH(q,a.p,a.n>0),big:(a.n>0?'زاد ':'ناقص ')+Math.abs(a.n),s:'الجواب: '+p[2],vib:1}:{t:'نمتوا عليها',big:p[2]}},next:[['اللي بعدها',()=>pNext()]]})};
 loadPic(p[3],()=>go({time:20,end,step:at,at:0,tv:()=>`<div class="pg">${img(p[3],'pi rv')}<div><p>صورة ${G.n} من ${PLV.length}</p><h2>${t}</h2><div class="dec">${VAL.map((x,j)=>`<span class="${j<at()?'x':j===at()?'at':''}">${x}</span>`).join('')}</div><div class="opts">${o.map(x=>`<div>${x}</div>`).join('')}</div>${CLK}<p>${Object.keys(an).length?`جاوب ${Object.keys(an).length} من ${active().length}. `:''}${cut?'بسرعة، باقي لكم 6 ثواني!':'كل 5 ثواني تنقص، وأول جواب يستعجل الباقين.'} الغلط ناقص ${v/2}.</p></div></div>`,
  ph:q=>an[q.s]?{t:'انحسب جوابكم',big:an[q.s].x,s:an[q.s].p.name+g(an[q.s].p,' جاوب',' جاوبت')+` بـ ${an[q.s].v}. إذا غلط، تعرفون مين تلومون.`}:{t:t,s:`بدري {تاخذ|تاخذين} ${VAL[0]}، ومتأخر ${VAL[3]}. الغلط ناقص ${v/2}.`,cols:2,btns:o.map((x,j)=>['o'+j,x,''])},
  on:(q,a)=>{const x=a[0]==='o'&&o[+a[1]];if(an[q.s]||!x)return;an[q.s]={x,p:q,v:VAL[at()],ms:20000-left-cut};snd.tick();if(!cut&&left>6000){cut=left-6000;left=6000}active().every(s=>an[s])?end():refresh()}}),tr<2?()=>{G.n--;pNext(tr+1)}:null);
}
/* ---------- الألعاب السبع: صح ولا غلط، فوق ولا تحت، وزّع فلوسك، ورطة، قلب واحد، خرّاط الجلسة، اعرف خويك ---------- */
Object.assign(C,M);
// مع لاعبين كثير نخفي شريط النقاط عشان الشاشة تكفي
const st=()=>S.screen&&S.sides.length>6?'':strip();
GAMES.push(
 ['tf','صح ولا غلط','تطلع معلومة: صح ولا غلط؟ الكل يجاوب بنفس الوقت، وكل جواب صح عليه 100.','مين يصدّق كل شي؟'],
 ['num','فوق ولا تحت','يطلع رقم ممكن يكون مضبوط وممكن غلط. الصحيح أعلى ولا أقل؟ عليها 100، وإذا قلتوا مضبوط وطلع مضبوط 200.','الرقم أعلى ولا أقل؟'],
 ['coin','وزّع فلوسك','معكم 10 عملات لكل سؤال، وزّعوها على الأجوبة. كل عملة على الجواب الصح بـ20 نقطة، والباقي يطير.','كلها ولا نوزّع؟'],
 ['bid','ورطة','اثنين يتزايدون: كم تقدرون تعدّون؟ واللي يقول «روح أنت» يورّط الثاني. اللي ينجح ياخذ 200، وإذا فشل تروح لخصمه.','مزايدة وتوريط'],
 ['mind','قلب واحد','نفس السؤال للكل، وكل واحد يكتب جوابه بالسر. مرة لازم تتشابهون ومرة لازم تختلفون. والكلام ممنوع!','مخوخكم وحدة؟',3],
 ['lie','خرّاط الجلسة','سؤال غريب، وكل واحد يكتب كذبة تنبلع. اللي يلقى الصدق ياخذ 200، وكل من صدّق كذبة يعطي صاحبها 100.','مين كذبته تمشي؟',3],
 ['taste','اعرف خويك','واحد يختار جوابه بالسر والباقين يتوقعونه. كل ما عرفتوه أكثر زادت نقاطكم، وإذا محد عرفه ياخذ 150.','كم تعرفون بعض؟',3]);
ICON.push(...[
 '<circle cx="34" cy="50" r="28" fill="#5fe0cf"/><path d="M21 51l9 10 17-21" stroke="#210a0c" stroke-width="8" fill="none"/><circle cx="70" cy="50" r="26" fill="#ff5a45"/><path d="M60 40l20 20M80 40 60 60" stroke="#fff4e3" stroke-width="8"/>',
 '<path d="M30 10 54 42H40v44H20V42H6z" fill="#5fe0cf"/><path d="M70 90 46 58h14V14h20v44h14z" fill="#ffcb45"/>',
 '<g stroke="#b97a10" stroke-width="4" fill="#ffcb45"><ellipse cx="34" cy="80" rx="24" ry="10"/><ellipse cx="34" cy="68" rx="24" ry="10"/><ellipse cx="34" cy="56" rx="24" ry="10"/><ellipse cx="72" cy="80" rx="20" ry="9"/></g><circle cx="64" cy="28" r="17" fill="#ffe14a" stroke="#b97a10" stroke-width="4"/>',
 '<path d="M10 24h48v28H36L22 64V52H10z" fill="#fff4e3"/><path d="M42 58h48v24H78v12L64 82H42z" fill="#ff8fa3"/><path d="M24 38h20M34 28v20M56 70h20" stroke="#210a0c" stroke-width="6"/>',
 '<path d="M50 86C6 56 12 20 34 20q12 0 16 12 4-12 16-12c22 0 28 36-16 66z" fill="#ff5a6e"/><path d="M50 32v54" stroke="#fff4e3" stroke-width="5" stroke-dasharray="8 6"/>',
 '<circle cx="42" cy="50" r="34" fill="#ffcb45"/><path d="M48 48h46v9H48z" fill="#e08a3a"/><circle cx="32" cy="38" r="5" fill="#210a0c"/><circle cx="54" cy="36" r="5" fill="#210a0c"/><path d="M26 66q16 10 30 0" stroke="#210a0c" stroke-width="5" fill="none"/>',
 '<circle cx="34" cy="34" r="17" fill="#fff4e3"/><path d="M6 86q0-32 28-32t28 32z" fill="#fff4e3"/><circle cx="74" cy="32" r="20" fill="#ff8fa3"/><path d="M67 27q8-9 14 0 2 6-7 9v2M74 45v1" stroke="#210a0c" stroke-width="5" fill="none" stroke-linecap="round"/>'].map(x=>`<svg viewBox="0 0 100 100" aria-hidden="true">${x}</svg>`));

// اسم اللاعب وفريقه ونقاطه، عشان يبان مين جابها
const tag=(p,n)=>`<span class="chip" style="--c:${S.sides[p.s].c}">${pn(p)}${S.mode>1?'، '+esc(S.sides[p.s].name):''}${n===undefined?'':' '+pts(n)}</span>`;
const pts=n=>`<b dir="ltr">${n>0?'+':''}${n}</b>`,chipN=(s,n,p)=>`<span class="chip" style="--c:${S.sides[s].c}">${esc(S.sides[s].name)}${p&&S.mode>1?' ('+esc(p.name)+')':''} ${pts(n)}</span>`;
// جواب واحد لكل طرف، والكل بنفس الوقت
function each({n,of,time,head,btns,cols,right,val,show}){
 const an={},end=()=>{let any=0;const L=active().map(s=>{const a=an[s],v=a?val(a.x):0;if(v)add(s,v);if(a){if(v>0){any=1;a.p.ok=(a.p.ok||0)+1}else a.p.no=(a.p.no||0)+1;a.v=v}return a?chipN(s,v,a.p):`<span class="chip off">${esc(S.sides[s].name)}: ${g({f:sf(s)},'نايم','نايمة')}</span>`});
  any?snd.ok():snd.bad();const A=Object.values(an),l=esc(F(A.filter(a=>a.v>0).map(a=>a.p),A.filter(a=>!(a.v>0)).map(a=>a.p),'none'));
  go({time:8,quiet:1,shake:any?0:1,end:G.nx,tv:()=>`${st()}${show()}<div class="row">${L.join('')}</div><p class="tease">${l}</p>`,ph:p=>{const a=an[p.s];return a?{t:PH(p,a.p,a.v>0),big:a.v?`${a.v>0?'زاد':'ناقص'} ${Math.abs(a.v)}`:'صفر'}:{t:'نمتوا عليها'}},next:[['{كمّل|كمّلي}',G.nx]]})};
 go({time,end,tv:()=>`${st()}<p>${n} من ${of}</p>${head}${CLK}<p>جاوب ${Object.keys(an).length} من ${active().length}</p>`,
  ph:p=>an[p.s]?{t:'انحسب جوابكم',s:g(an[p.s].p,'جاوب ','جاوبت ')+an[p.s].p.name+g(an[p.s].p,'، والمسؤولية عليه.','، والمسؤولية عليها.')}:{t:'أول جواب من طرفكم هو المعتمد',cols,btns:btns()},
  on:(p,a)=>{if(an[p.s]||!btns().some(b=>b[0]===a))return;an[p.s]={x:a,p};snd.tick();active().every(s=>an[s])?end():refresh()}});
}
const rounds=(of,f)=>{G.n=0;G.nx=()=>{if(!enough())return;if(G.n===of)return over();G.n++;f(G.n,of)};G.nx()};

// بعض الجولات من مولّد الأسئلة عشان ما يخلص المحتوى
const NUMC=['السعودية','تاريخ','تقنية','اختراعات وعلماء','فضاء','أفلام وأنمي','ألعاب فيديو'],pickG=(cs,f)=>{for(let i=0;i<30;i++){const q=made(rnd(cs),rnd([0,1,2]));if(q&&!q.sel&&f(q))return q}return null};
const tfNew=()=>{const q=pickG(['عواصم','علوم','سيارات','أكل','كورة','رياضة','ثقافة عامة'],()=>1);if(!q)return take('tf');const y=rnd([0,1]);return[`${q[0]}<br>الجواب: ${esc(y?q[1]:q[2])}`,y,'الجواب '+esc(q[1])]};
START.tf=()=>rounds(8,(n,of)=>{const [t,y,why]=n%3?take('tf'):tfNew();each({n,of,time:20,cols:2,head:`<p class="big pop">${t}</p>`,btns:()=>[['y','صح','ok'],['n','غلط','hot']],
 val:a=>(a==='y')===!!y?100:0,show:()=>`<p>${t}</p><h2>${y?'المعلومة صح':'المعلومة غلط'}</h2><p class="big">${why}</p>`})});
START.num=()=>rounds(6,(n,of)=>{const g=n%2?null:pickG(NUMC,q=>/^\d+$/.test(q[1])),[t,v,st]=g?[g[0],+g[1],rnd([3,5,8])]:take('num'),r=Math.random();let x=v;if(r>.33){const d=st*(1+Math.floor(Math.random()*2));x=v+(r>.66?d:-d);if(x<=0||v>1500&&v<=2025&&x>2025)x=v+(x<=0?d:-Math.abs(d))}
 const k=x===v?'e':v>x?'u':'d';each({n,of,time:25,head:`<p class="big pop">${t}</p><h1 class="pop" dir="ltr">${x}</h1>`,btns:()=>[['u','الصحيح أعلى','ok'],['e','مضبوط','sel'],['d','الصحيح أقل','hot']],val:a=>a===k?k==='e'?200:100:0,show:()=>`<p>${t}</p><p>عرضنا ${x}</p><h1 class="pop" dir="ltr">${v}</h1>`})});

const coins=n=>n===1?'عملة وحدة':n===2?'عملتين':n+' عملات';
START.coin=()=>rounds(4,(n,of)=>{const q=ask1([1,1,2,2][n-1]),o=opts(q),c={},by={},ok=new Set(),N=10,my=s=>c[s]??=o.map(()=>0),sum=s=>my(s).reduce((a,b)=>a+b,0),ri=o.indexOf(q[1]);
 const end=()=>{const L=active().map(s=>{const v=my(s)[ri]*20;if(v)add(s,v);return chipN(s,v)}),any=active().some(s=>my(s)[ri]);any?snd.cash():snd.bad();const A=active().filter(s=>by[s]),l=esc(F(A.filter(s=>my(s)[ri]).map(s=>by[s]),A.filter(s=>!my(s)[ri]).map(s=>by[s]),any?'right':'wrong'));
  go({time:8,quiet:1,end:G.nx,tv:()=>`${st()}${qh(q,'','')}<p class="big pop">${esc(q[1])}</p><div class="row">${L.join('')}</div><p class="tease">${l}</p>`,ph:p=>({t:my(p.s)[ri]?`بقى لكم ${coins(my(p.s)[ri])}`:'طارت الفلوس!',big:q[1]}),next:[['{كمّل|كمّلي}',G.nx]]})};
 go({time:40,end,mir:()=>`${st()}<p>سؤال ${n} من ${of}</p>${qh(q)}${CLK}`,tv:()=>`${st()}<p>سؤال ${n} من ${of}</p>${qh(q,'pop')}${grid(o)}${CLK}<p>قفل ${ok.size} من ${active().length}</p>`,
  ph:p=>ok.has(p.s)?{t:'قفلتوا توزيعكم',s:o.map((x,i)=>my(p.s)[i]?x+': '+my(p.s)[i]:'').filter(Boolean).join('، ')}:{t:N-sum(p.s)?`باقي معكم ${coins(N-sum(p.s))}`:'حطيتوا كل العملات',s:'كل ضغطة تحط عملة. اللي ما تحطونها تضيع.',btns:[...o.map((x,i)=>['o'+i,my(p.s)[i]?`${x}: ${my(p.s)[i]}`:x,my(p.s)[i]?'sel':'']),['all','كل الباقي على آخر اختيار','x'],['clr','امسح','x'],...(sum(p.s)?[['ok','قفلنا','ok']]:[])]},
  on:(p,a)=>{const s=p.s,m=my(s),i=+a.slice(1);if(ok.has(s))return;if(a==='clr')m.fill(0);else if(a==='all'){if(m.last===undefined||!m[m.last])return;m[m.last]+=N-sum(s)}else if(a==='ok'&&sum(s)){ok.add(s);by[s]=p;if(active().every(x=>ok.has(x)))return end()}else if(a[0]==='o'&&o[i]!==undefined&&sum(s)<N){m[i]++;m.last=i}else return;refresh()}})});

START.bid=()=>rounds(3,(n,of)=>{const L=chairs(2);if(L.length<2)return over();const t=take('cnt')[0],[A,B]=mix(L),nm=x=>S.sides[x.i].name;let b=0,w=A;
 const other=()=>w===A?B:A,trap=()=>{const d=other(),mate=mix(mem(d.i).filter(p=>p!==d.p))[0]||mem(d.i)[0]||d.p,cn=w.p;let c=0;snd.laugh();
  const fin=()=>{const ok=c>=b;add(ok?d.i:w.i,200);ok?snd.win():snd.bad();const l=esc(ok?F([mate]):F([],[mate]));go({time:8,quiet:1,end:G.nx,tv:()=>`${st()}<h2>${ok?g(mate,'فلت منها!','فلتت منها!'):g(mate,'تورّط!','تورّطت!')}</h2><p class="big pop">${c} من ${b}</p><div class="row">${chipN(ok?d.i:w.i,200,ok?mate:w.p)}</div><p class="tease">${l}</p>`,next:[['{كمّل|كمّلي}',G.nx]]})};
  go({time:7,quiet:1,end:()=>go({time:35,mood:'tense',end:fin,tv:()=>`<h2>${pn(mate)}، ${g(mate,'عدّ','عدّي')} ${b}</h2><p class="big">${t}</p>${CLK}<p class="big">${c}</p>`,mir:()=>`<p class="big">${b} ${t}</p>${CLK}<p class="big">${c}</p>`,
    ph:p=>p===cn?{t:g(mate,'{عدّ|عدّي} له بالحلال','{عدّ|عدّي} لها بالحلال'),big:c+' من '+b,btns:[['plus','+1','ok tall'],['minus','تراجع','x']]}:p===mate?{t:'{عدّ|عدّي} بصوت عالي!',s:t}:{t:p.s===d.i?g(mate,'{شجّعه|شجّعيه}، بدون غش','{شجّعها|شجّعيها}، بدون غش'):g(mate,'{وتّره|وتّريه} بالكلام','{وتّرها|وتّريها} بالكلام')},
    on:(p,a)=>{if(p!==cn)return;if(a==='plus'){c++;snd.tick();if(c>=b)return fin()}else if(a==='minus'&&c)c--;refresh()},next:[['خلّص',()=>fin()]]}),
   tv:()=>`<h2>${g(mate,'روح أنت!','روحي أنت!')}</h2><p class="big pop">${pn(mate)} ${g(mate,'تورّط','تورّطت')} بـ ${b}</p><p>${t}</p>`,ph:p=>p===mate?{t:'أنت اللي {تعدّ|تعدّين}!',vib:1,big:b+' '+t}:{t:mate.name+g(mate,' تورّط',' تورّطت')}})};
 const say1=k=>{if(b+k>30)return;b+=k;w=other();snd.tick();turn()};
 function turn(){const me=w;go({time:20,mood:'tense',mute:q=>q===A.p||q===B.p,end:()=>b?trap():say1(3),tv:()=>`${st()}<p>ورطة ${n} من ${of}</p><h2>${pn(A.p)} ضد ${pn(B.p)}</h2><p>السؤال عندهم بس، والباقين ما يدرون</p><h1 class="pop">${b||'؟'}</h1>${CLK}<p>الدور على ${sd(me.i)}</p>`,
  ph:p=>p===me.p?{t:b?`وصلت ${b}، {ترفع|ترفعين}؟`:'كم تقدرون تعدّون؟',s:t,vib:1,cols:b?1:3,btns:b?[...(b+1<=30?[['r1','أرفعها إلى '+(b+1),'ok']]:[]),...(b+3<=30?[['r3','أرفعها إلى '+(b+3),'ok']]:[]),['go',g(other().p,'روح أنت!','روحي أنت!'),'hot']]:[['r3','3',''],['r5','5',''],['r7','7','']]}:p===other().p?{t:g(me.p,'خصمك يفكر','خصمتك تفكر'),s:t}:{t:'{جهّز نفسك، ممكن تتورط|جهّزي نفسك، ممكن تتورطين}'},
  on:(p,a)=>{if(p!==me.p)return;if(a==='go'&&b)return trap();if((b?['r1','r3']:['r3','r5','r7']).includes(a))say1(+a[1])}})}
 turn()});

// نفس الجواب حتى لو اختلفت الهمزات والتاء المربوطة و«ال»
const norm=x=>x.toLowerCase().replace(/[\u064b-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N} ]/gu,'').trim().replace(/(^| )ال(?=\S{2})/g,'$1').replace(/\s+/g,' ');
START.mind=()=>rounds(5,(n,of)=>{const same=n%2,q=take('mind'),an=new Map(),J=()=>online(),rule=same?'لازم تكتبون نفس الشي!':'لازم كل واحد يكتب شي مختلف!';
 const end=()=>{const pt={},hitP=new Set(),all=J();for(const s of active()){const team=mem(s),grp=team.length>1?team:all;let k=0;team.forEach(p=>{const a=norm(an.get(p.id)||'');if(!a)return;const m=grp.some(z=>z!==p&&norm(an.get(z.id)||'')===a);if(same?m:!m){k++;hitP.add(p.id)}});pt[s]=Math.round(100*k/team.length/10)*10;if(pt[s])add(s,pt[s])}
  hitP.size?snd.ok():snd.laugh();const l=esc(F(all.filter(p=>hitP.has(p.id)),all.filter(p=>!hitP.has(p.id)),'none'));
  go({time:12,quiet:1,end:G.nx,tv:()=>`${st()}<p>${q}. ${rule}</p><div class="row">${all.map(p=>`<span class="chip ${hitP.has(p.id)?'':'off'}" style="--c:${S.sides[p.s].c}">${pn(p)}: ${esc(an.get(p.id)||'ولا شي')}</span>`).join('')}</div><div class="row">${active().map(s=>chipN(s,pt[s]||0)).join('')}</div><p class="tease">${l}</p>`,ph:p=>({t:hitP.has(p.id)?'ضبطت معك!':'مخك في وادي ثاني'}),next:[['{كمّل|كمّلي}',G.nx]]})};
 go({time:35,end,tv:()=>`${st()}<p>جولة ${n} من ${of}</p><h2>${q}</h2><p class="big pop">${rule}</p>${CLK}<p>كتب ${an.size} من ${J().length}، والكلام ممنوع.</p>`,
  ph:p=>an.has(p.id)?{t:'وصل جوابك',s:'لا {تعلّم|تعلّمين} أحد!',big:an.get(p.id)}:{t:'{اكتب|اكتبي} جوابك',input:{ph:'أول شي يجي ببالك',go:'{أرسل|أرسلي}',max:24}},
  on:(p,a,x)=>{x=x.trim().slice(0,24);if(a!=='text'||!x||an.has(p.id))return;an.set(p.id,x);snd.tick();J().every(z=>an.has(z.id))?end():refresh()}})});

START.lie=()=>rounds(5,(n,of)=>{const [q,tr,...fk]=take('lie'),L=new Map(),bad={};
 const pickR=()=>{const o=[{x:tr,by:[],t:1}];for(const [id,x] of L){const e=o.find(z=>norm(z.x)===norm(x));if(e){if(!e.t)e.by.push(id)}else o.push({x,by:[id]})}for(const x of mix(fk))if(o.length<4&&!o.some(z=>norm(z.x)===norm(x)))o.push({x,by:[]});const O=mix(o),v=new Map(),J=()=>online();
  const end=()=>{const g=new Map(),pt=(p,k)=>{if(!p)return;add(p.s,k);g.set(p.id,(g.get(p.id)||0)+k)};let best=null;O.forEach((e,i)=>{e.v=[...v].filter(z=>z[1]===i).map(z=>byId(z[0])).filter(Boolean);if(e.t)e.v.forEach(p=>{pt(p,200);p.ok=(p.ok||0)+1});else{e.by.forEach(id=>{const w=byId(id),k=w?e.v.filter(p=>S.mode===1?p!==w:p.s!==w.s).length:0;if(k)pt(w,k*100)});if(e.by.length&&e.v.length&&(!best||e.v.length>best.v.length))best=e}});
   best?snd.laugh():snd.ok();const who=e=>e.t?'الصدق':e.by.length?'كذبة '+e.by.map(id=>esc(byId(id)?.name||'')).join(' و'):'من عندنا',A=O.find(e=>e.t).v,Z=O.filter(e=>!e.t).flatMap(e=>e.v),l=(best?`${byId(best.by[0])?.name||''} ${gn(byId(best.by[0]),'خرّاط','خرّاطة')} درجة أولى ◆ `:'')+F(A,best&&A.length?[]:Z,'none');
   go({time:14,quiet:1,end:G.nx,tv:()=>`${st()}<p>${q}</p><div class="opts">${O.map(e=>`<div class="${e.t?'yes':''}">${esc(e.x)}<br><small>${who(e)}${e.v.length?'، صدّقها '+e.v.map(p=>esc(p.name)).join(' و'):''}</small></div>`).join('')}</div><div class="row">${[...g].map(([id,k])=>byId(id)?tag(byId(id),k):'').join('')}</div><p class="tease">${esc(l)}</p>`,ph:p=>({t:g.has(p.id)?'زاد '+g.get(p.id):'صفر عليك',big:tr}),next:[['{كمّل|كمّلي}',G.nx]]})};
  const mine=p=>O.map((e,i)=>i).filter(i=>!O[i].by.includes(p.id));
  go({time:35,mood:'tense',end,mir:()=>`<p class="big">${q}</p>${CLK}`,tv:()=>`<p>${q}</p><h2>وين الصدق؟</h2><div class="opts">${O.map(e=>`<div>${esc(e.x)}</div>`).join('')}</div>${CLK}<p>اختار ${v.size} من ${J().length}</p>`,ph:p=>v.has(p.id)?{t:'انحسب اختيارك'}:{t:'وين الصدق؟',s:L.has(p.id)?'كذبتك مو موجودة عندك.':'',btns:mine(p).map(i=>['o'+i,O[i].x,''])},
   on:(p,a)=>{const i=+a.slice(1);if(v.has(p.id)||a[0]!=='o'||!mine(p).includes(i))return;v.set(p.id,i);J().every(z=>v.has(z.id))?end():refresh()}})};
 go({time:60,end:pickR,tv:()=>`${st()}<p>سؤال ${n} من ${of}</p><p class="big pop">${q}</p>${CLK}<p>اكتبوا كذبة تنبلع. وصلنا ${L.size} من ${online().length}</p>`,ph:p=>L.has(p.id)?{t:'وصلت كذبتك',big:L.get(p.id)}:{t:bad[p.id]?'هذا الجواب الصدق! {اكتب|اكتبي} كذبة.':'{اكتب|اكتبي} كذبة مقنعة',input:{ph:'كذبتك',go:'{أرسل|أرسلي}',max:30}},
  on:(p,a,x)=>{x=x.trim().slice(0,30);if(a!=='text'||!x||L.has(p.id))return;if(norm(x)===norm(tr)){bad[p.id]=1;return refresh()}L.set(p.id,x);snd.tick();online().every(z=>L.has(z.id))?pickR():refresh()}})});

START.taste=()=>{const who=mix(online()).slice(0,6);rounds(Math.max(4,who.length),(n,of)=>{let me=who[(n-1)%who.length];if(!me.on)me=rnd(online());const [q,...o]=take('taste').map(x=>gz(x,{'%':me.f||0})),v=new Map(),J=()=>online();
 const end=()=>{if(!v.has(me.id)){snd.bad();return go({time:5,quiet:1,end:G.nx,tv:()=>`<h2>${pn(me)} ${g(me,'ما اختار!','ما اختارت!')}</h2><p class="tease">${g(me,'حتى هو ما يعرف نفسه.','حتى هي ما تعرف نفسها.')}</p>`,next:[['{كمّل|كمّلي}',G.nx]]})}
  const c=v.get(me.id),good=p=>p!==me&&v.get(p.id)===c,L=[];let any=0;active().forEach(s=>{const A=mem(s).filter(p=>p!==me);if(!A.length)return;const k=A.filter(good).length;any+=k;const x=Math.round(100*k/A.length/10)*10;if(x)add(s,x);L.push(chipN(s,x))});if(!any){add(me.s,150);L.push(chipN(me.s,150))}
  any?snd.ok():snd.laugh();const l=any?F(J().filter(good),J().filter(p=>p!==me&&v.has(p.id)&&!good(p))):me.name+g(me,' طلع لغز، ومحد يعرفه',' طلعت لغز، ومحد يعرفها');
  go({time:10,quiet:1,end:G.nx,tv:()=>`${st()}<p>${pn(me)}: ${q}</p><p class="big pop">${o[c]}</p><p>${any?g(me,'عرفه: ','عرفها: ')+J().filter(good).map(p=>esc(p.name)).join('، '):g(me,'محد عرفه!','محد عرفها!')}</p><div class="row">${L.join('')}</div><p class="tease">${esc(l)}</p>`,ph:p=>({t:p===me?(any?'انكشفت':'أنت لغز!'):good(p)?g(me,'{تعرفه|تعرفينه} زين!','{تعرفها|تعرفينها} زين!'):g(me,'ما {تعرف خويك|تعرفين خويك}','ما {تعرف|تعرفين} خويتك'),big:o[c]}),next:[['{كمّل|كمّلي}',G.nx]]})};
 go({time:30,end,mir:()=>`${st()}<p>${n} من ${of}</p><h2>كم تعرفون ${pn(me)}؟</h2>${CLK}`,tv:()=>`${st()}<p>${n} من ${of}</p><h2>كم تعرفون ${pn(me)}؟</h2><p class="big pop">${q}</p><div class="opts">${o.map(x=>`<div>${x}</div>`).join('')}</div>${CLK}<p>اختار ${v.size} من ${J().length}</p>`,
  ph:p=>v.has(p.id)?{t:'انحسب اختيارك',s:q+' '+o[v.get(p.id)]}:{t:p===me?'{اختر|اختاري} بصدق، وبالسر':g(me,'وش بيختار ','وش بتختار ')+me.name+'؟',s:q,vib:p===me?1:0,btns:o.map((x,i)=>['o'+i,x,''])},
  on:(p,a)=>{const i=+a.slice(1);if(v.has(p.id)||a[0]!=='o'||!o[i])return;v.set(p.id,i);J().every(z=>v.has(z.id))?end():refresh()}})})};

/* ---------- الشفرة: على طريقة كود نيمز ---------- */
GAMES.push(['code','الشفرة','25 كلمة، والسباي ماستر بس يعرف بطاقات فريقه. يعطيكم كلمة ورقم، وأنتم تفتحون البطاقات. والبطاقة السوداء تخسّركم على طول.','على طريقة كود نيمز',4]);
ICON.push('<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#210a0c" stroke-width="3"><rect x="8" y="16" width="26" height="20" rx="4" fill="#5fe0cf"/><rect x="37" y="16" width="26" height="20" rx="4" fill="#fff4e3"/><rect x="66" y="16" width="26" height="20" rx="4" fill="#ffcb45"/><rect x="8" y="40" width="26" height="20" rx="4" fill="#ffcb45"/><rect x="37" y="40" width="26" height="20" rx="4" fill="#210a0c"/><rect x="66" y="40" width="26" height="20" rx="4" fill="#5fe0cf"/><rect x="8" y="64" width="26" height="20" rx="4" fill="#fff4e3"/><rect x="37" y="64" width="26" height="20" rx="4" fill="#5fe0cf"/><rect x="66" y="64" width="26" height="20" rx="4" fill="#ffcb45"/></g></svg>');
const cLeft=s=>G.k.filter((k,i)=>k===s&&!G.open.has(i)).length,cCol=k=>k<2?S.sides[k].c:k===2?'#cbb894':'#0c0c0f';
// اللي شاف الخريطة ما يخمّن ولا يشوف الشات لين تخلص اللعبة، حتى لو تغيّر السباي
const cOps=s=>mem(s).filter(p=>!G.knew.has(p.id));
// للجوال: [الرقم, الكلمة, الشكل, اللون]. الخريطة ما تنرسل إلا للي معه حق يشوفها
const cGrid=(key,sel=-1,can=0)=>G.w.map((w,i)=>{const o=G.open.has(i);return[can&&!o?'w'+i:'',(key&&G.k[i]===3?'☠ ':'')+w,o?'o':i===sel?'s':'',o||key?cCol(G.k[i]):'']});
const cBoard=(all,sel=-1)=>`<div class="cn">${G.w.map((w,i)=>{const o=G.open.has(i),k=G.k[i];return`<div class="${o||all?'k'+k:''} ${o?'o':''} ${i===sel?'s':''}"${o||all?` style="--c:${cCol(k)}"`:''}>${w}</div>`}).join('')}</div>`;
const cTop=()=>`<div class="sides">${[0,1].map(s=>`<div class="side" style="--c:${S.sides[s].c}">${esc(S.sides[s].name)} باقي <span class="num">${cLeft(s)}</span></div>`).join('')}</div>`;
START.code=()=>{
 if(S.mode!==2||[0,1].some(s=>mem(s).length<2))return say('الشفرة تبي فريقين، وكل فريق فيه لاعبين على الأقل. رتّبوها من الرئيسية.',menu);
 G.w=[];while(G.w.length<25){const w=take('code');if(!G.w.includes(w))G.w.push(w)}
 const f=rnd([0,1]);G.k=mix([...Array(9).fill(f),...Array(8).fill(1-f),...Array(7).fill(2),3]);G.turn=f;G.open=new Set();G.knew=new Set();G.note='';
 G.sp=[0,1].map(s=>mix(mem(s)).sort((a,b)=>a.turns-b.turns)[0].id);
 const nm=s=>{const p=byId(G.sp[s]);return p?pn(p):''};
 go({time:40,quiet:1,end:cGo,tv:()=>`<h2>مين السباي ماستر؟</h2><div class="row">${[0,1].map(s=>`<h2 class="pop">${sd(s)} ${nm(s)}</h2>`).join('')}</div><p>السباي يشوف الخريطة ويعطي التلميحات، وما يشوف شات فريقه.</p>${both('s')}`,
  ph:p=>G.sp[p.s]===p.id?{t:'أنت السباي ماستر!',vib:1,s:'بتطلع لك الخريطة. الشات مقفل عليك لين تخلص اللعبة.'}:{t:(byId(G.sp[p.s])?.name||'')+g(byId(G.sp[p.s]),' هو السباي',' هي السباي'),s:g(byId(G.sp[p.s]),'تشاوروا في شات الفريق، وهو ما يشوفه.','تشاوروا في شات الفريق، وهي ما تشوفه.'),btns:[['me','أنا أصير السباي','x']]},
  on:(p,a)=>{if(a==='me'){G.sp[p.s]=p.id;snd.whoosh();refresh()}},next:[['ابدأ الشفرة',cGo]]});
};
function cGo(){G.sp.forEach(id=>{const p=byId(id);if(p)p.turns++;G.knew.add(id)});cClue()}
const cSwap=x=>{G.turn=1-G.turn;G.note=x;cClue()};
function cClue(){
 const s=G.turn;let sp=byId(G.sp[s]);
 if(!sp||!sp.on){const m=cOps(s);if(m.length>1){sp=m[0];G.sp[s]=sp.id;G.knew.add(sp.id)}}
 if(!sp||!sp.on||!cOps(s).length)return go({tv:()=>`${cTop()}<h2>${sd(s)} ناقصين لاعبين</h2><p>انتظروهم يرجعون، أو الليدر يرجع للقائمة.</p>`,next:[['رجعوا، نكمل',cClue]]});
 let w='',err='';const head=()=>`${cTop()}${G.note?`<p class="tease">${G.note}</p>`:''}<h2>${pn(sp)} ${g(sp,'يجهّز','تجهّز')} التلميح</h2>`;
 go({time:120,end:()=>cSwap(`السباي ${esc(sp.name)} ${g(sp,'نام','نامت')}، وراح الدور`),tv:()=>`<div class="ch">${head()}${CLK}</div>${cBoard()}`,mir:()=>`${head()}${CLK}`,
  ph:p=>p===sp?w?{t:w,s:'كم بطاقة {تقصد|تقصدين}؟',cols:5,btns:[...[1,2,3,4,5,6,7,8,9].map(n=>['n'+n,''+n,'']),['no','رجوع','x']],grid:cGrid(1)}:{t:'{أعط|أعطي} فريقك تلميح',s:err||'كلمة وحدة، مو من كلمات اللوحة. بطاقاتكم بلون فريقكم، و☠ تخسّركم.',vib:1,input:{ph:'كلمة وحدة',go:'التالي',max:20},grid:cGrid(1)}:G.knew.has(p.id)?{t:'دور الفريق الثاني',s:'{جهّز|جهّزي} تلميحك الجاي.',grid:cGrid(1)}:{t:p.s===s?'انتظروا تلميح '+sp.name:'دور الفريق الثاني',grid:cGrid()},
  on:(p,a,x)=>{if(p!==sp)return;if(a==='no')w='';else if(a==='text'){x=x.trim().slice(0,20);const n=norm(x),hit=G.w.find((z,i)=>!G.open.has(i)&&(norm(z)===n||norm(z).length>2&&n.includes(norm(z))||n.length>2&&norm(z).includes(n)));
    if(!n)return;if(/\s/.test(x))err='كلمة وحدة بس، بدون مسافات.';else if(hit)err=`ما ينفع، «${hit}» موجودة في اللوحة.`;else{w=x;err=''}}
   else if(w&&/^n[1-9]$/.test(a)){G.note='';return cGuess(sp,w,+a[1])}refresh()}});
}
function cGuess(sp,w,n){
 const s=G.turn;let sel=-1,done=0;snd.drum();const head=()=>`${cTop()}<h2>${esc(w)} <span class="cnn">${n}</span></h2>${G.note?`<p class="tease">${G.note}</p>`:''}`;
 const open=(i,p)=>{G.open.add(i);sel=-1;done++;const k=G.k[i];if(k<2)add(k,20);
  if(k===3)return cEnd(1-s,`${esc(p.name)} ${g(p,'فتح','فتحت')} البطاقة السوداء: ${G.w[i]}. ${esc(F([],[p]))}`);
  if(k<2&&!cLeft(k))return cEnd(k,k===s?'فتحوا كل بطاقاتهم!':'الخصم فتح لهم آخر بطاقة!');
  if(k!==s){snd.bad();return cSwap(k===2?`${esc(p.name)} ${g(p,'فتح','فتحت')} «${G.w[i]}» وطلعت محايدة. ${esc(F([],[p]))}`:`${esc(p.name)} ${g(p,'فتح','فتحت')} «${G.w[i]}» وطلعت للخصم. ${esc(F([],[p]))}`)}
  snd.ok();G.note=`${esc(p.name)} ${g(p,'فتح','فتحت')} «${G.w[i]}» صح! ${pts(20)} ${esc(F([p]))}`;if(done>n)return cSwap('خلّصوا كل محاولاتهم');left=Math.min(120000,left+20000);refresh()};
 go({time:120,end:()=>cSwap('خلص الوقت، وراح الدور'),tv:()=>`<div class="ch">${head()}${CLK}</div>${cBoard(0,sel)}`,mir:()=>`${head()}${CLK}`,
  ph:p=>G.knew.has(p.id)?{t:p===sp?'لا {تتكلم ولا تغمز|تتكلمين ولا تغمزين}!':'دور الفريق الثاني',s:`التلميح: ${w} ${n}`,grid:cGrid(1)}:p.s!==s?{t:'فريق الخصم يخمّن',s:'وتّروهم بالكلام.',grid:cGrid()}:{t:`${w}: ${n}`,vib:done?0:1,s:sel<0?`اضغطوا بطاقة وبعدها أكّدوا. باقي لكم ${n+1-done}.`:'متفقين؟ التأكيد نهائي.',grid:cGrid(0,sel,1),btns:[...(sel>=0?[['y'+sel,'أكّد: '+G.w[sel],'ok']]:[]),...(done?[['stop','يكفي، عطوا الدور','x']]:[])]},
  on:(p,a)=>{if(p.s!==s||G.knew.has(p.id))return;const i=+a.slice(1);if(a==='stop'&&done)return cSwap('وقفوا على خير');if(a[0]==='w'&&G.w[i]&&!G.open.has(i)){sel=i;snd.tick();return refresh()}if(a[0]==='y'&&i===sel&&sel>=0)open(sel,p)}});
}
function cEnd(win,why){add(win,200);snd.win();confetti();go({tv:()=>`<div class="ch"><h2>${sd(win)} فكّوا الشفرة!</h2><p class="tease">${why}</p></div>${cBoard(1)}`,mir:()=>`<h2>${sd(win)} فكّوا الشفرة!</h2><p class="tease">${why}</p>`,ph:p=>({t:p.s===win?'فزتوا!':'خسرتوها',grid:cGrid(1)}),next:[['النتيجة',over]]})}

/* ---------- القاضي: محكمة فيها ادعاء ودفاع وأدلة مفاجئة. المحتوى في src/court.js ---------- */
GAMES.push(['judge','القاضي','الأدوار بالقرعة. الادعاء يتكلم، ثم الدفاع، ثم يسأل القاضي ويحكم. في دوركم ترمون أدلة مفاجئة، والخصم يعترض. وانتبهوا: القاضي ممكن ينرشي بكرتون تمر!','محكمة وأدلة مفاجئة',4]);
ICON.push('<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="14" y="78" width="54" height="12" rx="4" fill="#fff4e3"/><rect x="22" y="69" width="38" height="11" rx="3" fill="#c98a3a"/><g transform="rotate(-38 54 40)"><rect x="50" y="36" width="50" height="10" rx="5" fill="#c98a3a"/><rect x="26" y="20" width="28" height="42" rx="5" fill="#ffcb45"/><path d="M22 20h36M22 62h36" stroke="#fff4e3" stroke-width="8" stroke-linecap="round"/></g></svg>');
Object.assign(C,{case:COURT.case,evp:COURT.evp,evd:COURT.evd,twist:COURT.twist});
const JK=['J','D','P','L','K','W','V','H'],jd=k=>G.r?.[k]?.f||0,JN={get J(){return jd('J')?'القاضية':'القاضي'},get D(){return jd('D')?'المتهمة':'المتهم'},get P(){return jd('P')?'المدعية':'المدعي'},get L(){return(jd('L')?'محامية ':'محامي ')+JN.D},get K(){return(jd('K')?'محامية ':'محامي ')+JN.P},get W(){return jd('W')?'شاهدة':'شاهد'},get V(){return jd('V')?'شاهدة':'شاهد'},get H(){return jd('H')?'الحاجبة':'الحاجب'}},SN=['الدفاع','الادعاء'];
const jr=p=>JK.find(k=>G.r[k]===p),js=p=>({D:0,L:0,P:1,K:1})[jr(p)]??-1,jon=k=>G.r[k]?.on;
// أسماء المتهم والمدعي داخل النص. القضية اللي يكتبونها ما نبدّل فيها رموز
const jz=x=>gz(x,{'%':jd('D'),'#':jd('P'),'~':G.tr?.x?.f||0,'@':jd('J')});
const jt=x=>jz(x).replace(/[%#]/g,c=>G.r[c==='%'?'D':'P'].name),jh=x=>esc(jt(x));
const jClaim=()=>G.c.own?`${G.r.P.name} ${g(G.r.P,'يتهم','تتهم')} ${G.r.D.name}: ${jz(G.c.own)}`:jt(G.c[1]);
const jTeam=()=>`<div class="row">${JK.filter(k=>G.r[k]).map(k=>`<span class="chip ${G.r[k].on?'':'off'}" style="--c:${S.sides[G.r[k].s].c}">${pn(G.r[k])}، ${JN[k]}</span>`).join('')}</div>`;
// الميزان يميل للطرف اللي أدلته أقوى
const jBal=()=>{const a=Math.max(-16,Math.min(16,(G.sc[0]-G.sc[1])*5));return`<div class="jb"><span>${SN[1]} <b>${G.sc[1]}</b></span><svg viewBox="0 0 200 92" aria-hidden="true"><path d="M100 14v66M72 84h56" stroke="#fff4e3" stroke-width="7" stroke-linecap="round"/><g transform="rotate(${a} 100 18)"><path d="M30 18h140" stroke="#ffcb45" stroke-width="7" stroke-linecap="round"/><g transform="rotate(${-a} 30 18)"><path d="M30 18 12 52h36z" fill="none" stroke="#fff4e3" stroke-width="2"/><path d="M8 52h44q-4 17-22 17T8 52z" fill="#5fe0cf"/></g><g transform="rotate(${-a} 170 18)"><path d="M170 18l-18 34h36z" fill="none" stroke="#fff4e3" stroke-width="2"/><path d="M148 52h44q-4 17-22 17t-22-17z" fill="#ff8f6b"/></g></g><circle cx="100" cy="16" r="7" fill="#fff4e3"/></svg><span>${SN[0]} <b>${G.sc[0]}</b></span></div>`};
const jCard=(x,top,ok)=>`<div class="jv"><small>${top}</small><p>${x}</p>${ok===undefined?'':`<b class="js pop ${ok?'y':'n'}">${ok?'مقبول':'مرفوض'}</b>`}</div>`;
// خطوات المحاكمة فوق كل شاشة. G.stp = الخطوة الحالية
const JT=['التهمة','الادعاء','الدفاع','الأسئلة','الحكم','الحقيقة'],jGo=o=>{const n=G.stp;go({...o,tv:()=>(n>=0?step(n,JT):'')+o.tv()})};
START.judge=()=>{G.stp=-1;if(online().length<4)return say('المحكمة تبي 4 لاعبين على الأقل',menu);if(!enough())return;const n=(G.box||[]).length;
 jGo({tv:()=>`<h2>من وين تجي الدعوى؟</h2><p>كلكم تكتبون والقرعة تسحب وحدة، أو جريمة جاهزة ومعها أدلتها.</p>${n?`<p class="tease">باقي ${n} في الصندوق</p>`:''}${both('s')}`,ph:p=>p===leader()?{t:'وش نوع القضية؟'}:{t:'الليدر يختار نوع القضية'},next:[...(n?[['اسحب من الصندوق',jDraw]]:[]),['كلنا نكتب',jWrite],['جريمة عشوائية',()=>jRnd('case')]]})};
function jRnd(k){G.c=take(k);jCast()}
// الكل يكتب، والقرعة تسحب وحدة، والباقي يبقى في الصندوق للقضايا الجاية
function jWrite(){const v=new Map(),idea=mix(COURT.idea),fin=()=>{const L=[...v].map(([id,x])=>({x,by:byId(id)?.name||''}));if(!L.length)return jRnd('case');G.box=L;jDraw()};
 jGo({time:90,end:fin,tv:()=>`<h2>كل واحد يكتب جريمة!</h2>${CLK}<p>اكتبوا الجريمة بدون أسماء. القرعة تختار القضية والمتهم، ويمكن تطلع أنت!</p><p class="big">في الصندوق ${v.size} من ${online().length}</p>`,
  ph:p=>v.has(p.id)?{t:'دخلت الصندوق',s:v.get(p.id)}:{t:'وش الجريمة؟',input:{ph:'مثل: سرقة كفرات الجيران',go:'{ارمها|ارميها} في الصندوق',max:60},btns:[['no','ما عندي فكرة، اكتبوا عني','x']]},
  on:(p,a,x)=>{x=x.trim();if(v.has(p.id))return;if(a==='text'&&x)v.set(p.id,x);else if(a==='no')v.set(p.id,idea.pop()||rnd(COURT.idea));else return;snd.tick();online().every(q=>v.has(q.id))?fin():refresh()},next:[['خلاص، اسحبوا',fin]]})}
function jDraw(){const n=G.box.length,w=Math.floor(Math.random()*n),[c]=G.box.splice(w,1),fin=()=>{G.c=['دعوى من الجلسة','',[],[],[]];G.c.own=c.x;G.c.by=c.by;jCast()};snd.drum();
 jGo({time:5,quiet:1,end:fin,tv:()=>`<h2>القرعة تسحب القضية…</h2><div class="jx">${Array.from({length:n},(_,i)=>`<svg class="${i===w?'w':''}" style="--i:${i}" viewBox="0 0 100 70" aria-hidden="true"><rect x="3" y="3" width="94" height="64" rx="7" fill="#fff4e3"/><path d="M5 8l45 34L95 8" fill="none" stroke="#c98a3a" stroke-width="5"/><circle cx="50" cy="44" r="11" fill="#c5161f"/></svg>`).join('')}</div>`,ph:()=>({t:'يا رب مو أنا',s:'المتهم بعد بالقرعة.'}),next:[['افتحها',fin]]})}
// القاضي هو الأقل حكماً قبل، والباقي قرعة
function jCast(){if(online().length<4)return say('المحكمة تبي 4 لاعبين على الأقل',menu);
 const A=mix(online()).sort((a,b)=>(a.jg||0)-(b.jg||0)),R=[A[0],...mix(A.slice(1))];G.r={};JK.forEach((k,i)=>{if(R[i])G.r[k]=R[i]});const w=rnd([0,1]);G.ws={W:w,V:1-w};G.stp=0;G.nk=gz(rnd(COURT.nick),{'%':G.r.D.f||0});
 // الحقيقة: هل المتهم سواها؟ وإذا بريء فيه فاعل حقيقي بينكم. تطلع في الجوال السري بس
 const tg=rnd([0,1]),tx=tg?null:rnd(R.filter(p=>p!==G.r.J&&p!==G.r.D));G.tr={g:tg,x:tx,t:rnd(tg?COURT.trg:COURT.tri)};snd.whoosh();
 const J={J:'مهمتك: {اسمع الطرفين، واسأل، واحكم|اسمعي الطرفين، واسألي، واحكمي}.',D:`مهمتك: {أقنع|أقنعي} ${JN.J} إنك {بريء|بريئة}، حتى لو سويتها.`,P:`مهمتك: {أثبت|أثبتي} التهمة على ${G.r.D.name}.`,L:`مهمتك: {دافع|دافعي} عن ${G.r.D.name}.`,K:`مهمتك: {ساعد|ساعدي} ${G.r.P.name} {تثبت|تثبتين} التهمة.`,H:'عندك مفاجأة وحدة {ترميها متى ما تبي|ترمينها متى ما تبين}.'};
 jGo({tv:()=>`<p>${jz(G.c[0])}</p><h2>${esc(jClaim())}</h2>${jTeam()}<p>كل واحد يقرا مهمته في جواله، وما يوريه أحد.</p>`,ph:p=>{const k=jr(p);const z=p===G.r.D?(G.tr.g?' وبيننا: أنت سويتها فعلاً!':' وبيننا: أنت {بريء|بريئة}، والفاعل واحد منهم.'):p===G.tr.x?' وبيننا: أنت {الفاعل الحقيقي|الفاعلة الحقيقية}! {خلّ|خلّي} '+g(G.r.D,'المتهم ياخذها.','المتهمة تاخذها.'):'';return k?{t:'أنت '+JN[k],vib:1,s:(J[k]||`أنت بالسر مع ${SN[G.ws[k]]}. لا {تعلّم|تعلّمين} أحد، ويجيك كلامك وقت الشهادة.`)+z}:{t:'أنت من الجمهور',s:'صوتك في رأي القاعة، وعينك على '+JN.J+'.'+z}},
  next:[['{افتح|افتحي} الجلسة',jOpen],['{اخلط|اخلطي} الأدوار',jCast],['{غيّر|غيّري} الدعوى',START.judge]]})}
function jOpen(){const c=G.c;G.r.J.jg=(G.r.J.jg||0)+1;
 G.hand=[[...c[3]],[...c[2]]];[['evd',0],['evp',1]].forEach(([k,i])=>{while(G.hand[i].length<3)G.hand[i].push(take(k));G.hand[i]=mix(G.hand[i])});
 G.lim=[2,2];G.ob=[2,2];G.took=[];G.sc=[0,0];G.ex=0;G.tw=1;G.gv=0;G.ld=1;
 G.st=[{pl:1},{n:1,t:'الكلام للادعاء',w:['P','K'],i:1,time:45},{n:2,t:'الكلام للدفاع',w:['D','L'],i:0,time:45},{tw:1},{br:1},...(['W','V'].filter(k=>G.r[k]).map(k=>({n:3,t:gn(G.r[k],'الشاهد يتكلم','الشاهدة تتكلم'),w:[k],i:-1,time:25,wit:rnd(COURT.wit[G.ws[k]])}))),{n:3,t:g(G.r.J,'القاضي يسأل','القاضية تسأل'),w:['D','P'],i:-1,time:50,ask:mix([...c[4],g(G.r.D,'احلف إنك ما ضحكت وأنت تسويها','احلفي إنك ما ضحكتي وأنت تسوينها'),'لو رجع الزمن، وش كنت بتسوي؟',g(G.r.D,'اشرحها للمحكمة كأننا أطفال','اشرحيها للمحكمة كأننا أطفال')]).slice(0,3)}];
 snd.drum();jGo({time:14,quiet:1,end:jStep,tv:()=>`<div class="wp pop"><small>مطلوب للعدالة</small>${crew([G.r.D],'')}<b>${esc(G.r.D.name)}</b><i>${g(G.r.D,'الملقّب','الملقّبة')} بـ«${G.nk}»</i></div><h2>${jz(G.c[0])}</h2><p class="big">${esc(jClaim())}</p>`,ph:p=>({t:p===G.r.J?g(G.r.J,'المحكمة لك يا سيدي','المحكمة لك يا سيدتي'):g(G.r.J,'قيام! دخل القاضي','قيام! دخلت القاضية'),s:js(p)<0?'':'أدلتك السرية تطلع لك في دورك.'}),next:[['ابدؤوا',jStep]]})}
function jStep(){const s=G.st.shift();if(!s)return jVerd();if(s.tw)return jTwist(jStep);if(s.pl)return jPlea();if(s.br)return jBreak();if(!s.w.some(jon))return jStep();G.stp=s.n;s.tip=s.i>=0?gz(rnd(COURT[s.i?'tipp':'tipd']),{'@':jd('J'),'^':jd('D')}):'';jRun(s,s.time)}
function jPlea(){const D=G.r.D,L=mix(COURT.plea).slice(0,4).map(x=>gz(x,{'%':D.f||0}));if(!D.on)return jStep();const fin=x=>{snd.laugh();jGo({time:6,quiet:1,end:jStep,tv:()=>`<h2>${pn(D)} ${g(D,'يرد','ترد')} على التهمة</h2>${jCard(esc(x),'أقوال '+JN.D)}`,ph:p=>({t:p===D?'انكتبت في المحضر':'وش هالرد؟'}),next:[['{كمّل|كمّلي}',jStep]]})};
 jGo({time:25,end:()=>fin(rnd(L)),tv:()=>`<h2>${pn(D)}، وش ردك على التهمة؟</h2><p>${esc(jClaim())}</p>${crew([D],'sad')}${CLK}`,ph:p=>p===D?{t:'وش {تقول|تقولين} للمحكمة؟',vib:1,input:{ph:'أو {اكتب|اكتبي} ردك',go:'هذا ردي',max:60},btns:L.map((x,i)=>['v'+i,x,''])}:{t:g(D,'المتهم يفكر بعذر…','المتهمة تفكر بعذر…')},
  on:(p,a,x)=>{if(p!==D)return;x=x.trim();if(a==='text'&&x)fin(x);else if(a[0]==='v'&&L[+a.slice(1)])fin(L[+a.slice(1)])}})}
// جهاز كشف الكذب: يصدق ثلاث مرات من أربع
function jLie(b){const D=G.r.D,lie=Math.random()<.75?G.tr.g:1-G.tr.g,w=x=>`<svg class="jw ${x}" viewBox="0 0 300 70" aria-hidden="true"><path d="M0 35h40l8-22 12 46 10-34 8 10h34l8-30 14 58 12-40 8 12h36l8-24 12 46 10-32 8 10h72" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></svg>`;snd.drum();
 jGo({time:6,quiet:1,mood:'tense',end:()=>{lie?snd.buzz():snd.ok();jGo({shake:lie,time:7,quiet:1,end:()=>b(),tv:()=>`<h2>الجهاز يقول عن ${pn(D)}</h2>${w(lie?'l':'t')}<p class="big pop">${lie?g(D,'يكذب وهو مبتسم!','تكذب وهي مبتسمة!'):g(D,'صادق، والجهاز مصدوم!','صادقة، والجهاز مصدوم!')}</p><p>الجهاز مستعمل، ويغلط أحياناً.</p>`,ph:p=>({t:p===D?lie?'الجهاز ما يحبك':'الجهاز معك':'تصدقون الجهاز؟'}),next:[['{كمّل|كمّلي}',()=>b()]]})},
  tv:()=>`<h2>جهاز كشف الكذب!</h2>${crew([D],'sad')}${w('')}<p>${pn(D)}، سويتها ولا لا؟ ${g(D,'جاوب','جاوبي')} بصوت عالي</p>`,ph:p=>({t:p===D?'{جاوب ولا ترمش|جاوبي ولا ترمشين}':g(D,'ناظروا عيونه…','ناظروا عيونها…')})})}
// دور كلام: اللي عليه الدور يتكلم ويرمي أدلته، والباقين يسمعون
function jRun(s,time){
 const sp=p=>s.w.includes(jr(p)),cut=f=>{const left1=left/1000;f(()=>jRun(s,Math.max(8,left1)))};
 jGo({time,mood:'tense',end:jStep,tv:()=>`<h2>${s.t}</h2><div class="row">${s.w.filter(k=>G.r[k]).map(k=>`<span class="chip" style="--c:${S.sides[G.r[k].s].c}">${pn(G.r[k])}، ${JN[k]}</span>`).join('')}</div>${s.q?jCard(esc(jt(s.q)),'سؤال '+JN.J):''}${CLK}${s.ask?'':`<p>${esc(jClaim())}</p>${jBal()}`}`,
  ph:p=>{const k=jr(p),i=js(p);
   if(k==='J')return s.ask?{t:'{اختر سؤال واقراه|اختاري سؤال واقريه} عليهم',s:'',btns:[...s.ask.map((q,j)=>['q'+j,jt(q),s.q===q?'sel':'']),...(G.ld&&jon('D')?[['ld','جهاز كشف الكذب على '+JN.D,'ok']]:[]),['nx','اكتفيت، للحكم','x']]}:{t:'{اسمع|اسمعي} زين',s:'إذا اكتفيت، {اضغط|اضغطي} «كفاية».',btns:[['gv','{اطرق|اطرقي}: هدوء!','hot'],['nx','كفاية، اللي بعده','x']]};
   if(i>=0&&s.i===i)return{t:'دوركم، {تكلّم|تكلّمي}!',vib:1,s:G.lim[i]?`${s.tip}. باقي لكم ${G.lim[i]===2?'دليلين':'دليل واحد'}، {اضغط|اضغطي} عشان {ترميه|ترمينه}:`:s.tip,btns:G.lim[i]?G.hand[i].map((x,j)=>['e'+j,'دليل: '+jt(x),'']):[]};
   if(s.ask&&sp(p))return{t:s.q?'{جاوب|جاوبي}!':'{استعد|استعدي} للسؤال',s:s.q?jt(s.q):''};
   if(s.wit&&sp(p))return{t:'شهادتك!',vib:1,s:`{قلها|قوليها} بأسلوبك: ${jt(s.wit)}. وأنت بالسر مع ${SN[G.ws[k]]}.`};
   if(k==='H')return{t:'أنت {الحاجب|الحاجبة}',s:G.tw?'عندك مفاجأة وحدة، {فجّرها|فجّريها} في الوقت المناسب.':'خلصت مفاجأتك.',btns:G.tw?[['tw','{فجّر|فجّري} المفاجأة!','hot tall']]:[]};
   if(i>=0&&s.i>=0)return{t:'{اسمع|اسمعي} خصمك',s:G.ob[i]?'إذا رموا دليل، يطلع لك زر «أعترض!»':'خلصت اعتراضاتكم.'};
   return{t:'{اسمع|اسمعي} زين',s:G.ws[k]===undefined?'رأيك ينحسب قبل الحكم.':'لا {تبيّن|تبيّنين} مع مين أنت.'}},
  on:(p,a)=>{const k=jr(p),i=js(p),n=+a.slice(1);
   if(k==='J'){if(a==='nx')return jStep();
    if(a==='gv'){if(Date.now()-G.gv<6000)return;G.gv=Date.now();snd.drum();return snitch(`🔨 ${JN.J}: ${rnd(COURT.gavel)}`)}
    if(a==='ld'&&s.ask&&G.ld&&jon('D')){G.ld=0;return cut(jLie)}if(a[0]==='q'&&s.ask?.[n]){s.q=s.ask[n];snd.whoosh();refresh()}return}
   if(k==='H'&&a==='tw'&&G.tw){G.tw=0;return cut(b=>jTwist(()=>b(),p))}
   if(i>=0&&s.i===i&&a[0]==='e'&&G.lim[i]&&G.hand[i][n]){const x=G.hand[i].splice(n,1)[0];G.lim[i]--;return cut(b=>jEv(p,i,x,b))}},
  next:[['اللي بعده',jStep]]});
}
// الدليل ينقبل لحاله، إلا إذا الخصم اعترض. وقتها القاضي يقرر
function jEv(p,i,x,b){const n=++G.ex,o=1-i,can=q=>js(q)===o&&G.ob[o]>0,A=online().some(can);snd.shot();
 const card=ok=>jCard(jh(x),'دليل رقم '+n,ok),fin=(ok,q)=>{const w=ok?p:q;G.sc[ok?i:o]++;add(w.s,20);ok?snd.ok():snd.bad();
  jGo({time:3,quiet:1,shake:ok?0:1,end:()=>b(),tv:()=>`<h2>${ok?'انقبل الدليل':'طار الدليل'}، ${pn(w)} <span dir="ltr">+20</span></h2>${card(ok)}${jBal()}`,ph:z=>({t:ok?'الدليل مقبول':'الدليل مرفوض'}),next:[['{كمّل|كمّلي}',()=>b()]]})};
 jGo({shake:1,time:A?8:4,end:()=>fin(true),tv:()=>`<h2 class="pop">دليل مفاجئ من ${SN[i]}!</h2>${card()}${CLK}<p>${A?`${SN[o]}، تعترضون؟ إذا سكتّوا انقبل.`:'خلصت اعتراضات الخصم.'}</p>`,
  ph:q=>can(q)?{t:'تعترضون؟',vib:1,btns:[['ob','أعترض!','hot tall']]}:q===G.r.J?{t:'{انتظر|انتظري}',s:'إذا اعترضوا، القرار عندك.'}:{t:q===p?'وصل دليلك!':'أوووه!'},
  on:(q,a)=>{if(a==='ob'&&can(q)){G.ob[o]--;jObj(q,o,card,ok=>fin(ok,q))}},next:[['{كمّل|كمّلي}',()=>fin(true)]]})}
// القاضي يقرر، وإذا سكت ينقبل الدليل
function jObj(p,o,card,done){const J=G.r.J,l=gz(rnd(COURT.obj),{'%':jd(o?'D':'P'),'@':jd('J')});snd.buzz();
 jGo({shake:1,time:15,mood:'tense',end:()=>done(true),tv:()=>`<h2 class="pop">${pn(p)}: ${g(J,'أعترض يا سيدي القاضي!','أعترض يا سيدتي القاضية!')}</h2><p class="tease">${l}</p>${card()}${CLK}<p>${g(J,'القاضي يقرر، وإذا سكت انقبل الدليل.','القاضية تقرر، وإذا سكتت انقبل الدليل.')}</p>`,
  ph:q=>q===J?{t:'{تقبل|تقبلين} الدليل؟',vib:1,cols:2,btns:[['y','الدليل مقبول','ok tall'],['n','الدليل مرفوض','hot tall']]}:{t:js(q)>=0?g(J,'أقنعوا القاضي بسرعة!','أقنعوا القاضية بسرعة!'):'أوووه!'},
  on:(q,a)=>{if(q===J&&(a==='y'||a==='n'))done(a==='y')},next:[['{كمّل|كمّلي}',()=>done(true)]]})}
// استراحة: كل محامي يقرر بالسر يرسل تمر أو لا. وقتها ثابت عشان ما ينكشف أحد
function jBreak(){const J=G.r.J,Q=[],ans=new Set(),law=p=>jr(p)==='L'||jr(p)===(G.r.K?'K':'P');if(!J.on)return jStep();
 jGo({time:18,mood:'tense',end:jStep,tv:()=>`<h2>استراحة قصيرة</h2>${crew([J],'bob')}${CLK}<p>${g(J,'راقبوا وجه القاضي، يمكن أحد يرسل له كرتون تمر…','راقبوا وجه القاضية، يمكن أحد يرسل لها كرتون تمر…')}</p>`,
  ph:p=>{if(p===J){const x=Q[0];return x?{t:`وصلك تمر من ${x.p.name}!`,vib:1,s:'لا {توري|تورين} أحد جوالك.',btns:[['gt','{خذه|خذيه} بالسر، ولك 50','ok'],['gr',g(x.p,'{افضحه|افضحيه} قدام الكل','{افضحها|افضحيها} قدام الكل'),'hot']]}:{t:'{ارتاح|ارتاحي} شوي',s:'لو أحد أرسل لك شي، يطلع هنا.'}}
   return law(p)?ans.has(p.id)?{t:'تم، {خلّك طبيعي|خلّك طبيعية}'}:{t:g(J,'{ترسل|ترسلين} تمر للقاضي بالسر؟','{ترسل|ترسلين} تمر للقاضية بالسر؟'),s:g(J,'لو أخذه يكلفك 50 ويمكن يميل لك. ولو فضحك، ينقص 50 والميزان ضدك.','لو أخذته يكلفك 50 ويمكن تميل لك. ولو فضحتك، ينقص 50 والميزان ضدك.'),btns:[['gf','{أرسل|أرسلي} التمر','ok'],['no','لا، أنا {نظيف|نظيفة}','x']]}:{t:'استراحة',s:g(J,'عينك على القاضي.','عينك على القاضية.')}},
  on:(p,a)=>{if(p===J&&Q.length){const x=Q[0];if(a==='gt'){Q.shift();G.took.push(x);refresh()}else if(a==='gr')jSnitch(x,jStep);return}
   if(law(p)&&!ans.has(p.id)&&(a==='gf'||a==='no')){ans.add(p.id);if(a==='gf')Q.push({p,i:js(p)});refresh()}},next:[['{كمّل|كمّلي}',jStep]]})}
function jTwist(b,by){const [x,e]=take('twist');snd.laugh();if(e<2)G.sc[e]++;
 jGo({shake:1,time:20,end:()=>b(),tv:()=>`<h2 class="pop">مفاجأة في القاعة!</h2>${by?`<p>${g(by,'فجّرها','فجّرتها')} ${pn(by)}</p>`:''}${jCard(jh(x),'وصل الحين للمحكمة')}${jBal()}${CLK}<p class="tease">${e<2?`الميزان مال ${['للدفاع','للادعاء'][e]}. الطرف الثاني عنده رد؟`:'محد فاهم شي. كل طرف يفسّرها لصالحه!'}</p>`,ph:p=>p===G.r.J?{t:'{اسمع|اسمعي} ردّهم',s:'{وكمّل|وكمّلي} إذا اكتفيت.',btns:[['nx','يكفي، نكمل','ok']]}:{t:js(p)<0?'وش رأيك في هالكلام؟':js(p)===e?'استغلوها!':'عندكم رد؟'},on:(p,a)=>{if(p===G.r.J&&a==='nx')b()},next:[['{كمّل|كمّلي}',()=>b()]]})}
function jSnitch(g,b){add(g.p.s,-50);G.sc[g.i]--;snd.buzz();jGo({shake:1,time:7,quiet:1,end:()=>b(),tv:()=>`<h2 class="pop">محاولة رشوة!</h2>${crew([g.p],'sad')}<p class="big">${pn(g.p)} ${g.p.f?'أرسلت':'أرسل'} كرتون تمر ${jd('J')?'للقاضية':'للقاضي'}</p><p>ناقص 50، والميزان مال ضد ${SN[g.i]}.</p>`,ph:p=>({t:p===g.p?'انفضحت!':JN.J+(jd('J')?' فضحت':' فضح')+(g.p.f?'ها':'ه')}),next:[['{كمّل|كمّلي}',()=>b()]]})}
function jVerd(){const J=G.r.J,v=new Map(),n=x=>[...v.values()].filter(y=>y===x).length;G.stp=4;snd.drum();
 jGo({time:45,mood:'tense',end:()=>jSent(G.sc[1]===G.sc[0]?rnd([0,1]):G.sc[1]>G.sc[0]?1:0),tv:()=>`<h2>${pn(J)}، وش حكمك؟</h2><p>${esc(jClaim())}</p>${jBal()}${CLK}<div class="row"><span class="chip">القاعة تقول ${g(G.r.D,'مذنب','مذنبة')}: ${n('g')}</span><span class="chip">${g(G.r.D,'بريء','بريئة')}: ${n('i')}</span></div>`,
  ph:p=>p===J?{t:'الحكم لك',vib:1,cols:2,btns:[['g',g(G.r.D,'مذنب','مذنبة'),'hot tall'],['i',g(G.r.D,'بريء','بريئة'),'ok tall']]}:v.has(p.id)?{t:'وصل رأيك',s:g(J,'القرار للقاضي.','القرار للقاضية.')}:{t:g(G.r.D,'رأيك؟ مذنب ولا بريء؟','رأيك؟ مذنبة ولا بريئة؟'),cols:2,btns:[['g',g(G.r.D,'مذنب','مذنبة'),'hot'],['i',g(G.r.D,'بريء','بريئة'),'ok']]},
  on:(p,a)=>{if(a!=='g'&&a!=='i')return;if(p===J)return jSent(a==='g'?1:0);if(!v.has(p.id)){v.set(p.id,a);refresh()}}})}
function jSent(g){const J=G.r.J,T1=G.r[g?'D':'P'],L=mix(COURT.sent).slice(0,4).map(x=>gz(x,{'%':T1.f||0,'@':J.f||0}));snd.night();
 jGo({time:40,end:()=>jEnd(g,rnd(L)),tv:()=>`<h2 class="pop">${g?gn(G.r.D,'مذنب!','مذنبة!'):gn(G.r.D,'بريء!','بريئة!')}</h2><p class="big">${g?'':'والبلاغ كيدي. '}الحكم على ${pn(T1)}</p>${crew([T1],'sad')}<p>${gn(J,'القاضي يختار العقوبة أو يكتبها…','القاضية تختار العقوبة أو تكتبها…')}</p>${CLK}`,ph:p=>p===J?{t:'وش عقوبة '+T1.name+'؟',vib:1,input:{ph:'أو {اكتبها|اكتبيها} أنت',go:'هذا حكمي',max:60},btns:L.map((x,i)=>['v'+i,x,''])}:p===T1?{t:'{استعد|استعدي} للحكم',s:'شي يضحّك، بدون خطر ولا إهانة.'}:{t:gn(J,'القاضي يكتب الحكم','القاضية تكتب الحكم')},
  on:(p,a,x)=>{if(p!==J)return;x=x.trim();if(a==='text'&&x)jEnd(g,x);else if(a[0]==='v'&&L[+a.slice(1)])jEnd(g,L[+a.slice(1)])}})}
function jEnd(g,x){const J=G.r.J,T1=G.r[g?'D':'P'],W=(g?['P','K']:['D','L']).map(k=>G.r[k]).filter(Boolean),Z=['W','V'].filter(k=>G.r[k]&&G.ws[k]===g).map(k=>G.r[k]);
 W.forEach(p=>{add(p.s,100);p.ok=(p.ok||0)+1});Z.forEach(p=>add(p.s,50));snd.drum();confetti();const l=esc(F(W,[G.r[g?'L':'K']],g?'lose':'win'));
 jGo({shake:1,time:25,quiet:1,end:()=>jTruth(g),tv:()=>`<p>باسم محكمة جلّسة، حكمنا على ${pn(T1)}</p>${jCard(esc(x),'منطوق الحكم')}<h2>كسب ${SN[g]}!</h2><div class="row">${W.map(p=>tag(p,100)).join('')}${Z.map(p=>tag(p,50)).join('')}</div>${Z.length?`<p>${gn(Z[0],'الشاهد','الشاهدة')} ${Z.map(p=>esc(p.name)).join(' و')} ${gn(Z[0],'كان','كانت')} معهم بالسر!</p>`:''}<p class="tease">${l}</p>`,ph:p=>p===T1?{t:'حكمك',big:x,vib:1}:W.includes(p)?{t:'كسبتوا القضية!',s:'زاد 100'}:p===J?{t:'رفعت الجلسة',s:'والحين يقيّمونك…'}:{t:'{صوّر ولا تنسى|صوّري ولا تنسين}'},next:[['وش الحقيقة؟',()=>jTruth(g)]]})}
// الجريدة تكشف الحقيقة: القاضي ياخذ نقاط إذا حكمه صح، وإذا غلط ياخذها اللي أفلت
function jTruth(g){G.stp=5;const t=G.tr,right=g===t.g,J=G.r.J,E=right?J:t.g?G.r.D:t.x;add(E.s,50);right?snd.win():snd.laugh();const o=G.c.own;
 jGo({shake:1,time:25,quiet:1,end:jRate,tv:()=>`<div class="np pop"><small>جريدة جلّسة، عدد خاص</small><h2>${right?'العدالة انتصرت!':t.g?gn(G.r.D,'المجرم طلع براءة!','المجرمة طلعت براءة!'):gn(G.r.D,'سجنوا البريء!','سجنوا البريئة!')}</h2>${crew([t.g?G.r.D:t.x],'')}<p>${esc(jt(t.t).replace('~',()=>t.x?.name||''))}</p>${o&&G.c.by?`<small>الدعوى من تأليف ${esc(G.c.by)}</small>`:''}</div><div class="row">${tag(E,50)}</div><p>${right?gn(J,'القاضي حكم صح','القاضية حكمت صح'):gn(E,'أفلت منكم، وهذي مكافأته','أفلتت منكم، وهذي مكافأتها')}</p>`,
  ph:p=>p===t.x?{t:right?'انكشفت!':'أفلت منها!',vib:1}:p===G.r.D?{t:right?'العدالة قالت كلمتها':t.g?'أفلت منها!':'{مظلوم|مظلومة} رسمياً'}:{t:'صوّروا الجريدة'},next:[[gn(J,'قيّموا القاضي','قيّموا القاضية'),jRate]]})}
function jRate(){const J=G.r.J,v=new Map(),V=()=>online().filter(p=>p!==J),bad=G.took.length>0,nx=[['قضية ثانية',START.judge],['النتيجة',over]];
 const end=()=>{const vs=[...v].filter(([id])=>!G.took.some(x=>x.p.id===id)),R=vs.filter(([,x])=>x===(bad?'d':'c')).map(([id])=>byId(id)).filter(Boolean),got=bad&&R.length*2>=vs.length&&vs.length>0,n=bad?got?-100:0:100;// نقاط الرشوة ما تتحرك إلا هنا عشان ما تنكشف قبل التصويت
  G.took.forEach(x=>{add(x.p.s,-50);add(J.s,50)});R.forEach(p=>add(p.s,50));if(n)add(J.s,n);bad&&!got?snd.laugh():n>0?snd.win():snd.buzz();
  jGo({shake:bad?1:0,tv:()=>`<h2>${bad?g(J,'القاضي أخذ التمر!','القاضية أخذت التمر!'):g(J,'القاضي نظيف!','القاضية نظيفة!')}</h2>${crew([J],bad?'sad':'bob')}<p class="big pop">${tag(J,n+50*G.took.length)}</p><p>${bad?`المرسل: ${G.took.map(x=>esc(x.p.name)).join(' و')}، ودفع 50. ${got?g(J,'والقاعة كشفته!','والقاعة كشفتها!'):g(J,'وأفلت منكم والتمر في بيته!','وأفلتت منكم والتمر في بيتها!')}`:g(J,'ما أخذ شي، وحكم بضميره.','ما أخذت شي، وحكمت بضميرها.')}</p>${R.length?`<div class="row">${R.map(p=>tag(p,50)).join('')}</div><p>عرفوها صح</p>`:'<p>ومحد عرفها</p>'}`,ph:p=>({t:p===J?bad?got?'انكشفت يا {سيدي|سيدتي}!':'أفلت منها':'{قاضي يشرّف|قاضية تشرّف}':R.includes(p)?'عينك ما تخطي':'ما ضبطت معك'}),next:nx})};
 jGo({time:25,mood:'tense',end,tv:()=>`<h2>${JN.J} ${pn(J)}: ${g(J,'نظيف ولا أخذ التمر؟','نظيفة ولا أخذت التمر؟')}</h2>${CLK}<p>اللي يعرفها صح ياخذ 50. صوّت ${v.size} من ${V().length}</p>`,ph:p=>p===J?{t:'خلّك {طبيعي|طبيعية}',s:'لا {تضحك|تضحكين}.'}:v.has(p.id)?{t:'انحسب صوتك'}:{t:g(J,'القاضي نظيف؟','القاضية نظيفة؟'),s:G.took.some(x=>x.p===p)?'أنت {الراشي، صوّت|الراشية، صوّتي} تمويه وما ينحسب لك.':'',cols:2,btns:[['c',g(J,'نظيف','نظيفة'),'ok tall'],['d',g(J,'أخذ التمر','أخذت التمر'),'hot tall']]},
  on:(p,a)=>{if(p===J||v.has(p.id)||a!=='c'&&a!=='d')return;v.set(p.id,a);V().every(q=>v.has(q.id))?end():refresh()}})}

lobby();
return{open,close,msg,claim,tvMsg,beat,refresh,
 // للتجارب فقط
 peek:()=>({S,P,G,cur,GAMES,left}),pick,menu};
}
