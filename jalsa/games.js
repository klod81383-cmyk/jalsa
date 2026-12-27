// الألعاب الجديدة: لوحة التحدي، المليون، الشنطة، المافيا، برا السالفة
// كل مرحلة = go({time, tv, ph, on, end, next}) ونفس محرك tv.html
['مين أسرع؟','تمثيل بدون صوت','كلمات محظورة','سباق مع الوقت'].forEach((x,i)=>GAMES[i][3]=x);
GAMES.push(
 ['board','لوحة التحدي','اختاروا فئة وقيمة، وجاوبوا بصوت عالي. إذا غلطتوا، غيركم يخطف نص النقاط.','سؤال وجواب ولوحة'],
 ['mil','المليون','7 أسئلة توصلك للمليون، ومعك 3 مساعدات. غلطة وحدة ترجّعك لآخر نقطة أمان.','مين يوصل للمليون؟'],
 ['bag','الشنطة','12 شنطة، وحدة منها لك. افتح الباقي، والمصرفي يحاول يشتري شنطتك.','تبيع ولا تكمّل؟'],
 ['maf','المافيا','في الليل المافيا تختار ضحية، وفي النهار تصوّتون على المشتبه. كل واحد دوره في جواله، لا توريه أحد.','مين الخاين؟',4],
 ['out','برا السالفة','كلكم تعرفون السالفة إلا واحد. اسألوا بعض بذكاء واكشفوه قبل ما يكشف السالفة.','مين مضيّع؟',3]);
ICON.push(...[
 '<rect x="10" y="16" width="80" height="68" rx="8" fill="#fff4e3"/><path d="M37 16v68M63 16v68M10 39h80M10 61h80" stroke="#c2410c" stroke-width="5"/><rect x="40" y="42" width="21" height="17" fill="#ffcb45"/>',
 '<circle cx="50" cy="50" r="40" fill="#ffcb45"/><circle cx="50" cy="50" r="30" fill="none" stroke="#b97a10" stroke-width="5"/><path d="M50 28l6 14 15 1-12 10 4 15-13-8-13 8 4-15-12-10 15-1z" fill="#b97a10"/>',
 '<path d="M36 30V18h28v12" fill="none" stroke="#fff4e3" stroke-width="7"/><rect x="8" y="30" width="84" height="54" rx="8" fill="#c98a3a"/><path d="M8 54h84" stroke="#7a4a14" stroke-width="6"/><rect x="43" y="47" width="14" height="15" fill="#ffe14a"/>',
 '<path d="M24 44h52v14q0 28-26 32-26-4-26-32z" fill="#f0c9a0"/><path d="M6 44q44-14 88 0-8 9-44 9T6 44z" fill="#3a3a46"/><path d="M26 40q2-30 24-26 22-4 24 26-24-6-48 0z" fill="#4c4c5a"/><path d="M27 37q23-7 46 0" stroke="#d3131f" stroke-width="6" fill="none"/><path d="M34 60h12M54 60h12" stroke="#210a0c" stroke-width="6"/><path d="M42 77q8-5 16 0" stroke="#210a0c" stroke-width="4" fill="none"/>',
 '<path d="M8 20h50v34H30L18 66V54H8z" fill="#fff4e3"/><path d="M50 40h42v32H82v12L70 72H50z" fill="#ffcb45"/><path d="M65 50q6-7 11 0 2 5-5 7M71 65v1" stroke="#210a0c" stroke-width="5" fill="none" stroke-linecap="round"/>'
].map(x=>`<svg viewBox="0 0 100 100" aria-hidden="true">${x}</svg>`));

// أصحاب الكرسي: ممثل عن كل طرف، والأقل لعباً أول
const chairs=n=>mix(active()).sort((a,b)=>S.sides[a].plays-S.sides[b].plays).slice(0,n).map(i=>{S.sides[i].plays++;const p=mix(mem(i)).sort((a,b)=>a.turns-b.turns)[0];p.turns++;return{p,i}});
const byId=id=>P.get(id),sv=(a,b)=>`<div class="two">${a}${b}</div>`;

/* ---------- لوحة التحدي ---------- */
const BV=[200,400,600];
START.board=()=>{G.cs=mix(Object.keys(C.board)).slice(0,4);G.done={};G.o=mix(active());G.t=0;bTurn()};
const bTable=()=>`<div class="tbl">${G.cs.map(c=>`<b>${c}</b>`).join('')}${BV.map((v,l)=>G.cs.map((c,i)=>`<button data-tap="${i}-${l}" class="${G.done[i+'-'+l]?'x':''}">${v}</button>`).join('')).join('')}</div>`;
function bTurn(){
 if(Object.keys(G.done).length===12)return over();if(!enough())return;
 let i,g=0;do{i=G.o[G.t++%G.o.length]}while(!mem(i).length&&g++<20);if(!mem(i).length)return over();
 const left=[];G.cs.forEach((_,c)=>BV.forEach((_,l)=>G.done[c+'-'+l]||left.push([c,l])));const sel={};
 go({time:30,tv:()=>`${strip()}<h2>الدور على ${esc(S.sides[i].name)}</h2>${bTable()}${CLK}`,
  ph:p=>p.s!==i?{t:S.sides[i].name+' يختارون'}:sel[p.id]===undefined?{t:'اختاروا الفئة',btns:G.cs.map((c,n)=>['c'+n,c,'']).filter((_,n)=>left.some(x=>x[0]===n))}:{t:G.cs[sel[p.id]],s:'كم القيمة؟',btns:[...left.filter(x=>x[0]===sel[p.id]).map(x=>['l'+x[1],''+BV[x[1]],'']),['no','رجوع','x']]},
  on:(p,a)=>{if(p.s!==i)return;const n=+a.slice(1);if(a==='no')delete sel[p.id];else if(a[0]==='c'&&left.some(x=>x[0]===n))sel[p.id]=n;else if(a[0]==='l'&&left.some(x=>x[0]===sel[p.id]&&x[1]===n))return bAsk(i,sel[p.id],n);refresh()},
  tap:v=>{const[c,l]=v.split('-').map(Number);if(left.some(x=>x[0]===c&&x[1]===l))bAsk(i,c,l)},end:()=>bAsk(i,...rnd(left))});
}
function bAsk(i,c,l){
 G.done[c+'-'+l]=1;snd.reveal?.();snd.whoosh();const q=takeFrom('b'+G.cs[c]+l,C.board[G.cs[c]][l]),v=BV[l],oth=active().filter(x=>x!==i);
 const head=`<p>${G.cs[c]}، ${v} نقطة</p><p class="big pop">${q[0]}</p>`;
 const steal=()=>go({time:20,mood:'tense',end:rev,tv:()=>`${head}${CLK}<h2>فرصة الخطف!</h2><p>الباقين يقولون جوابهم الحين، ونص النقاط لأول جواب صح.</p>`,ph:p=>p.s===i?{t:'قلتوا جوابكم',s:'ادعوا إنه صح.'}:{t:'قولوا جوابكم!',vib:1},next:[['اكشف الجواب',rev]]});
 const rev=()=>{snd.drum();const give=(w,n)=>()=>{if(w<0)snd.bad();else{add(w,n);snd.ok()}bTurn()};
  go({tv:()=>`<p>${q[0]}</p><p class="big pop">${q[1]}</p><h2>مين جابها؟</h2><p>الليدر يحكم.</p>`,ph:p=>({t:p===leader()?'مين جابها؟':'الجواب',big:q[1]}),next:[[S.sides[i].name+' +'+v,give(i,v)],...oth.map(o=>[S.sides[o].name+' خطفوها +'+v/2,give(o,v/2)]),['محد جابها',give(-1)]]})};
 go({time:50,end:steal,tv:()=>`${head}${CLK}<p>الجواب عند ${sd(i)}</p>`,ph:p=>p.s===i?{t:'قولوا الجواب بصوت عالي',btns:[['done','قلنا جوابنا','ok tall']]}:{t:'جهّزوا جواب الخطف'},on:(p,a)=>{if(p.s===i&&a==='done')steal()}});
}

/* ---------- المليون ---------- */
const LAD=[['ألف',50],['5 آلاف',100],['20 ألف',150],['50 ألف',250],['100 ألف',350],['500 ألف',500],['مليون',800]];
START.mil=()=>{G.q=chairs(S.mode===1?3:4);mTurn()};
function mTurn(){
 let c;do{if(!G.q.length)return over();c=G.q.shift()}while(!c.p.on);if(!enough())return;
 const m={...c,step:0,half:1,crowd:1,more:1};
 go({tv:()=>`${strip()}<h2>على كرسي المليون</h2><p class="big pop">${esc(m.p.name)}</p>${both('s')}`,ph:p=>p===m.p?{t:'الكرسي لك!',vib:1,s:'عندك حذف إجابتين، ورأي الجلسة، ووقت زيادة.',btns:[['go','جاهز','ok tall']]}:{t:m.p.name+' على الكرسي',s:p.s===m.i?'ساعده بصوت عالي.':'وتّره شوي.'},on:(p,a)=>{if(p===m.p&&a==='go')mNew(m)},next:[['تخطّي',mTurn]]});
}
function mNew(m){m.q=takeFrom('mil'+(m.lv=m.step<2?0:m.step<5?1:2),C.mil[m.lv]);m.o=mix(m.q.slice(1));m.hide=new Set();m.poll=null;m.sel=-1;m.left=40;snd.whoosh();mAsk(m)}
const mLad=m=>`<div class="lad">${LAD.map((l,i)=>`<span class="${i<m.step?'got':i===m.step?'at':''}">${l[0]}</span>`).join('')}</div>`;
const mOpts=(m,y)=>`<div class="opts">${m.o.map((x,i)=>`<div class="${m.hide.has(i)?'no':y===x?'yes':m.sel===i?'sel':''}">${esc(x)}${m.poll?` (${m.poll[i]}%)`:''}</div>`).join('')}</div>`;
const mSafe=m=>m.step>=4?LAD[3][1]:m.step>=2?LAD[1][1]:0;
function mAsk(m){
 const fin=()=>{snd.drum();go({time:2.6,quiet:1,end:()=>mRes(m),tv:()=>sv(`<p class="big">${m.q[0]}</p>${mOpts(m)}`,`<h2>جواب نهائي…</h2>`),ph:()=>({t:'لحظة الحقيقة…'})})};
 go({time:m.left,mood:'tense',end:()=>{m.sel=-1;mRes(m)},tv:()=>sv(`${mLad(m)}<p class="big">${m.q[0]}</p>${mOpts(m)}`,CLK),
  ph:p=>p!==m.p?{t:p.s===m.i?'ساعده بصوت عالي':'شككه في نفسه'}:{t:m.sel<0?'اختر الجواب':'متأكد؟',btns:[...m.o.map((x,i)=>['o'+i,x,m.sel===i?'sel':'']).filter((_,i)=>!m.hide.has(i)),...(m.sel>=0?[['fin','جواب نهائي','hot']]:[]),...(m.half?[['half','حذف إجابتين','x']]:[]),...(m.crowd?[['crowd','رأي الجلسة','x']]:[]),...(m.more?[['more','25 ثانية زيادة','x']]:[]),...(m.step?[['quit','أنسحب بـ '+LAD[m.step-1][0],'x']]:[])]},
  on:(p,a)=>{if(p!==m.p)return;
   if(a[0]==='o'&&m.o[+a[1]]!==undefined&&!m.hide.has(+a[1]))m.sel=+a[1];
   else if(a==='fin'&&m.sel>=0)return fin();
   else if(a==='half'&&m.half){m.half=0;mix([0,1,2,3].filter(i=>m.o[i]!==m.q[1])).slice(0,2).forEach(i=>m.hide.add(i));if(m.hide.has(m.sel))m.sel=-1;snd.whoosh()}
   else if(a==='more'&&m.more){m.more=0;left+=25000;snd.whoosh()}
   else if(a==='crowd'&&m.crowd){m.crowd=0;m.left=Math.max(15,Math.ceil(left/1000));return mCrowd(m)}
   else if(a==='quit'&&m.step){add(m.i,LAD[m.step-1][1]);snd.cash();return mEnd(m,'انسحب بـ '+LAD[m.step-1][0],LAD[m.step-1][1],'الشجاعة نص الفوز، وهو أخذ النص الثاني.')}
   refresh()}});
}
function mCrowd(m){const v=new Map(),V=()=>online().filter(p=>p!==m.p),fin=()=>{const n=v.size||1;m.poll=m.o.map((_,i)=>Math.round([...v.values()].filter(x=>x===i).length/n*100));mAsk(m)};
 go({time:20,end:fin,tv:()=>sv(`<p class="big">${m.q[0]}</p>${mOpts(m)}`,`<h2>رأي الجلسة</h2>${CLK}<p>صوّت ${v.size} من ${V().length}. تبون تساعدونه ولا تورطونه؟</p>`),
 ph:p=>p===m.p?{t:'الجلسة تصوّت',s:'لا تثق فيهم مرة.'}:v.has(p.id)?{t:'انحسب صوتك'}:{t:'وش الجواب؟',btns:m.o.map((x,i)=>['o'+i,x,'']).filter((_,i)=>!m.hide.has(i))},
 on:(p,a)=>{const i=+a[1];if(p===m.p||v.has(p.id)||a[0]!=='o'||!m.o[i]||m.hide.has(i))return;v.set(p.id,i);V().every(q=>v.has(q.id))?fin():refresh()}})}
function mRes(m){
 if(m.o[m.sel]!==m.q[1]){const s=mSafe(m);if(s)add(m.i,s);snd.bad();return mEnd(m,m.sel<0?'خلص الوقت!':'غلط!',s,'الجواب: '+m.q[1]+'. '+T('wrong'))}
 m.step++;if(m.step===7){add(m.i,LAD[6][1]);snd.win();confetti();return mEnd(m,'مليووون!',LAD[6][1],'العشا عليه الليلة.')}
 snd.ok();const l=T('right');go({time:4,quiet:1,end:()=>mNew(m),tv:()=>`<h2>صح!</h2><p class="big pop">${LAD[m.step-1][0]} ريال</p>${mLad(m)}<p class="tease">${l}</p>${m.step===2||m.step===4?'<p>وصل نقطة أمان.</p>':''}`,ph:p=>({t:p===m.p?'صح! كمّل':'جابها صح'})});
}
const mEnd=(m,t,v,l)=>go({time:8,quiet:1,end:mTurn,tv:()=>`${strip()}<h2>${t}</h2><p class="big pop">${esc(m.p.name)} <span dir="ltr">+${v}</span></p><p class="tease">${esc(l)}</p>`,next:[['كمّل',mTurn]]});

/* ---------- الشنطة ---------- */
const BAGS=[-200,1,5,10,50,100,150,200,300,500,750,1000];
START.bag=()=>{G.q=chairs(S.mode===1?3:4);gTurn()};
const gTv=b=>`<div class="bags">${b.v.map((_,i)=>`<button data-tap="${i}" class="${i===b.own?'own':b.open.has(i)?'x':''}">${i+1}</button>`).join('')}</div><div class="vals">${BAGS.map(v=>`<span dir="ltr" class="${b.gone.includes(v)?'x':''}">${v}</span>`).join('')}</div>`;
function gTurn(){
 let c;do{if(!G.q.length)return over();c=G.q.shift()}while(!c.p.on);if(!enough())return;
 const b={...c,v:mix(BAGS),open:new Set(),gone:[],own:null,r:0,need:4,msg:''},own=i=>{if(i<0||i>11)return;b.own=i;snd.cash();gOpen(b)};
 go({time:30,end:()=>own(Math.floor(Math.random()*12)),tap:v=>own(+v),tv:()=>`<h2>${esc(b.p.name)}، اختر شنطتك</h2>${gTv(b)}${CLK}`,ph:p=>p===b.p?{t:'اختر شنطتك',vib:1,cols:4,btns:b.v.map((_,i)=>['b'+i,''+(i+1),''])}:{t:b.p.name+' يختار شنطته',s:'في وحدة منها مقلب: ناقص 200.'},on:(p,a)=>{if(p===b.p&&/^b\d+$/.test(a))own(+a.slice(1))}});
}
const gFree=b=>b.v.map((_,i)=>i).filter(i=>i!==b.own&&!b.open.has(i));
function gOpen(b){
 const op=i=>{if(!gFree(b).includes(i))return;const v=b.v[i];b.open.add(i);b.gone.push(v);b.need--;v>=300?snd.bad():snd.ok();
  b.msg=v>=300?`راحت الـ${v}! `+rnd(['وجهه يوجع القلب.','كانت حلم جميل.','المصرفي يضحك الحين.']):v<0?'طار المقلب! نجا منه.':`${v} بس، `+rnd(['ممتاز.','ما خسر شي.','المصرفي متوتر.']);
  b.need?gOpen(b):gOffer(b)};
 go({time:25,mood:'tense',end:()=>op(rnd(gFree(b))),tap:v=>op(+v),tv:()=>`<h2>${b.msg||'افتح '+b.need+' شنط'}</h2>${gTv(b)}<p>باقي يفتح ${b.need} قبل عرض المصرفي</p>${CLK}`,
  ph:p=>p===b.p?{t:'افتح شنطة',s:b.msg||'شنطتك رقم '+(b.own+1),cols:4,btns:gFree(b).map(i=>['b'+i,''+(i+1),''])}:{t:'صارخوا برقم!',s:b.msg},on:(p,a)=>{if(p===b.p&&/^b\d+$/.test(a))op(+a.slice(1))}});
}
function gOffer(b){
 const rest=b.v.filter(v=>!b.gone.includes(v)),avg=rest.reduce((x,y)=>x+y,0)/rest.length,off=Math.max(10,Math.round(avg*[.4,.6,.8,.95][b.r]/10)*10),v=new Map();snd.drum();
 const deal=()=>{add(b.i,off);snd.cash();const mine=b.v[b.own];gEnd(b,'تمّت البيعة!',off,mine>off?`شنطته كان فيها ${mine}. المصرفي يرقص.`:`شنطته كان فيها ${mine}. باعها صح!`)};
 const no=()=>{b.r++;b.msg='رفض العرض!';snd.whoosh();if(b.r<4){b.need=4-b.r;return gOpen(b)}const mine=b.v[b.own];add(b.i,mine);mine>=300?snd.win():snd.laugh();gEnd(b,'انفتحت شنطته!',mine,mine>off?'المصرفي يبكي في الزاوية.':`كان بيده ${off}، بس الطمع.`)};
 const n=x=>[...v.values()].filter(y=>y===x).length;
 go({time:35,mood:'tense',end:no,tv:()=>`<h2>المصرفي يعرض</h2><p class="big pop">${off} نقطة</p>${gTv(b)}<div class="row"><span class="chip">بيع: ${n('y')}</span><span class="chip">لا تبيع: ${n('n')}</span></div>${CLK}`,
  ph:p=>p===b.p?{t:'تبيع بـ '+off+'؟',vib:1,btns:[['deal','بعت!','ok tall'],['no','ما أبيع','hot tall']]}:v.has(p.id)?{t:'وصلت نصيحتك'}:{t:'وش تنصحه؟',btns:[['y','بيع',''],['n','لا تبيع','']]},
  on:(p,a)=>{if(p===b.p)return a==='deal'?deal():a==='no'?no():0;if((a==='y'||a==='n')&&!v.has(p.id)){v.set(p.id,a);refresh()}}});
}
const gEnd=(b,t,v,l)=>go({time:9,quiet:1,end:gTurn,tv:()=>`${strip()}<h2>${t}</h2><p class="big pop">${esc(b.p.name)} <span dir="ltr">${v>0?'+':''}${v}</span></p><p class="tease">${l}</p>`,next:[['كمّل',gTurn]]});

/* ---------- المافيا ---------- */
const ROLE={maf:['مافيا','اتفقوا على ضحية كل ليلة، وفي النهار مثّلوا البراءة.'],doc:['الطبيب','كل ليلة تحمي واحد. ما تقدر تحمي نفس الشخص ليلتين ورا بعض.'],old:['الشايب','كل ليلة تكشف واحد: مافيا ولا بريء.'],cit:['مواطن','ما عندك قدرات، بس عندك لسان وصوت.']};
const live=()=>G.ps.filter(p=>!G.dead.has(p)),mafs=()=>live().filter(p=>G.R.get(p)==='maf');
const people=()=>`<div class="row">${G.ps.map(p=>`<span class="chip ${G.dead.has(p)?'off':''}" style="--c:${S.sides[p.s].c}">${esc(p.name)}${G.dead.has(p)?'، برا':''}</span>`).join('')}</div>`;
const most=v=>{const c=new Map();v.forEach(x=>c.set(x,(c.get(x)||0)+1));const m=Math.max(0,...c.values());return[...c].filter(x=>x[1]===m).map(x=>x[0])};
const role=(p,x)=>!G.R.has(p)?{t:'أنت متفرج هالجولة'}:G.dead.has(p)?{t:'أنت برا اللعبة',s:'تفرّج بصمت، والميت ما يتكلم.'}:x;
START.maf=()=>{
 G.ps=mix(online());const n=G.ps.length,k=n<7?1:n<10?2:3;G.R=new Map(G.ps.map((p,i)=>[p,i<k?'maf':i===k?'doc':i===k+1?'old':'cit']));G.ps=mix(G.ps);G.dead=new Set();G.wrong=new Map();G.day=0;G.save=null;const ok=new Set();
 go({time:45,mood:'tense',end:night,tv:()=>`<h2>شوفوا أدواركم في الجوال</h2>${people()}<p>المافيا: ${k}، ومعكم طبيب وشايب.</p>${CLK}<p>جاهزين ${ok.size} من ${n}</p>`,
  ph:p=>{const r=G.R.get(p);if(!r)return role(p);if(ok.has(p))return{t:'تمام، لا تبيّن شي'};const pals=G.ps.filter(q=>q!==p&&G.R.get(q)==='maf');return{t:'دورك السري',big:ROLE[r][0],s:ROLE[r][1]+(r==='maf'&&pals.length?' معك: '+pals.map(q=>q.name).join('، '):''),btns:[['ok','فهمت، خبّي الدور','ok']]}},
  on:(p,a)=>{if(a==='ok'&&G.R.has(p)){ok.add(p);G.ps.filter(q=>q.on).every(q=>ok.has(q))?night():refresh()}},next:[['ابدأ الليل',night]]});
};
function night(){
 G.day++;G.info=null;snd.night();const pick=new Map(),line=rnd(C.night),alive=live();
 const can=p=>{const r=G.R.get(p);return alive.filter(q=>r==='maf'?G.R.get(q)!=='maf':r==='doc'?q!==G.save:q!==p)};
 const end=()=>{
  const of=r=>[...pick].filter(([p])=>G.R.get(p)===r).map(x=>x[1]),kill=of('maf').length?rnd(most(of('maf'))):null,save=of('doc')[0]||null,see=[...pick].find(([p])=>G.R.get(p)==='old');
  G.save=save;if(see)G.info={p:see[0],x:see[1].name+(G.R.get(see[1])==='maf'?' مافيا!':' بريء')};
  const died=kill&&kill!==save?kill:null;if(died)G.dead.add(died);morning(died,!!kill)};
 go({time:45,mood:'tense',end,tv:()=>`<h2>الليلة ${G.day}</h2><p class="tease">${line}</p>${people()}${CLK}<p>الكل يختار من جواله عشان ما ينكشف أحد. اختار ${pick.size} من ${alive.length}</p>`,
  ph:p=>{const x=role(p);if(x)return x;if(pick.has(p))return{t:'تم، نم'};const r=G.R.get(p),pal=[...pick].filter(([q])=>r==='maf'&&G.R.get(q)==='maf').map(([q,v])=>q.name+' اختار '+v.name);
   return{t:r==='maf'?'مين الضحية؟':r==='doc'?'مين تحمي؟':r==='old'?'مين تكشف؟':'مين تشك فيه؟',s:r==='cit'?'اختيارك تمويه وما يأثر.':pal.join('، '),cols:2,btns:can(p).map(q=>['q'+q.id,q.name,''])}},
  on:(p,a)=>{const q=byId(a.slice(1));if(!alive.includes(p)||pick.has(p)||a[0]!=='q'||!can(p).includes(q))return;pick.set(p,q);alive.filter(z=>z.on).every(z=>pick.has(z))?end():refresh()}});
}
const won=()=>!mafs().length?'cit':mafs().length>=live().length-mafs().length?'maf':null;
function morning(d,tried){
 d?snd.shot():snd.ok();const l=d?rnd(C.dead):tried?rnd(C.safe):'المافيا ما اتفقت على أحد. حتى الشر يبي له تنظيم.',nx=()=>won()?mafEnd():talk();
 go({tv:()=>`<h2>طلع الصبح</h2><p class="big pop">${d?esc(d.name)+' راح ضحية':'محد مات!'}</p><p class="tease">${l}</p>${people()}`,ph:p=>p===d?{t:'صادوك الليلة',vib:1,s:'لا تعلّم أحد بشي!'}:G.info&&G.info.p===p&&!G.dead.has(p)?{t:'كشفك الليلة',big:G.info.x}:role(p,{t:d?d.name+' راح ضحية':'محد مات'}),next:[['كمّل',nx]]});
}
function talk(){go({time:live().length<6?100:150,end:trial,tv:()=>`<h2>النقاش مفتوح</h2>${people()}${CLK}<p>اتهموا، دافعوا، واكذبوا بثقة.</p>`,ph:p=>role(p,{t:'مين المافيا؟',s:G.info&&G.info.p===p?'تذكر: '+G.info.x:'لا توري أحد جوالك.'}),next:[['للتصويت',trial]]})}
function trial(){
 const v=new Map(),al=live(),end=()=>{
  const m=most([...v.values()]),out=m.length===1&&m[0]!=='no'?m[0]:null;v.forEach((x,p)=>{if(x!=='no'&&G.R.get(p)!=='maf'&&G.R.get(x)!=='maf')G.wrong.set(p,(G.wrong.get(p)||0)+1)});
  if(out)G.dead.add(out);snd.drum();const bad=out&&G.R.get(out)==='maf';
  go({shake:1,tv:()=>`<h2>${out?'حكم المجلس على '+esc(out.name):'ما اتفقتوا على أحد'}</h2><p class="big pop">${out?(bad?'كان مافيا!':'كان بريء! ('+ROLE[G.R.get(out)][0]+')'):'المافيا مبسوطة'}</p><p class="tease">${out?bad?T('right'):T('wrong'):T('none')}</p>${people()}`,ph:p=>role(p,{t:out?out.name+(bad?' كان مافيا':' كان بريء'):'محد طلع'}),next:[['كمّل',()=>won()?mafEnd():night()]]})};
 go({time:40,mood:'tense',end,tv:()=>`<h2>صوّتوا: مين يطلع؟</h2>${people()}${CLK}<p>صوّت ${v.size} من ${al.length}</p>`,ph:p=>role(p,v.has(p)?{t:'انحسب صوتك'}:{t:'مين يطلع؟',cols:2,btns:[...al.filter(q=>q!==p).map(q=>['q'+q.id,q.name,'']),['no','ولا أحد','x']]}),
  on:(p,a)=>{const q=a==='no'?'no':a[0]==='q'?byId(a.slice(1)):null;if(!al.includes(p)||v.has(p)||!q||q===p||q!=='no'&&!al.includes(q))return;v.set(p,q);al.filter(z=>z.on).every(z=>v.has(z))?end():refresh()}});
}
function mafEnd(){
 const w=won(),M=G.ps.filter(p=>G.R.get(p)==='maf'),Z=G.ps.filter(p=>G.R.get(p)!=='maf');let l;
 if(w==='cit'){Z.forEach(p=>add(p.s,100));l=manL(M,M.length>1?'المافيا':M[0].name)}
 else{M.forEach(p=>add(p.s,300));const x=[...G.wrong].sort((a,b)=>b[1]-a[1])[0];l=manL([x?x[0]:rnd(Z)])}
 finish(()=>`<h1 class="pop">${w==='cit'?'فاز الشعب!':'فازت المافيا!'}</h1><div class="words">${G.ps.map(p=>`<span>${esc(p.name)}: ${ROLE[G.R.get(p)][0]}</span>`).join('')}</div><p>${w==='cit'?'كل بريء +100':'كل مافيا +300'}</p><p>الخسران: ${l.chip} <span class="tease">${w==='cit'?'انكشفتوا يا فنانين.':'أكثر واحد صوّت غلط!'}</span></p>`,l,p=>l.is(p)?{t:'أنت الخسران!',vib:1}:{t:w==='cit'?'فاز الشعب':'فازت المافيا'});
}

/* ---------- برا السالفة ---------- */
START.out=()=>{
 const cat=rnd(Object.keys(C.out));G.cat=cat;G.w=takeFrom('out'+cat,C.out[cat]);G.ps=mix(online());G.x=rnd(G.ps);const ok=new Set(),nx=()=>{G.pair=0;ask()};
 go({time:40,mood:'tense',end:nx,tv:()=>`<h2>السالفة عن: ${cat}</h2><p>شوفوا جوالاتكم. واحد منكم برا السالفة!</p>${CLK}<p>جاهزين ${ok.size} من ${G.ps.length}</p>${both('s')}`,
  ph:p=>!G.ps.includes(p)?{t:'أنت متفرج هالجولة'}:ok.has(p)?{t:'تمام، مثّل إنك فاهم'}:p===G.x?{t:'السالفة عن '+cat,big:'أنت برا السالفة!',s:'مثّل إنك تعرف، وحاول تستنتج الكلمة.',btns:[['ok','فهمت، خبّيها','ok']]}:{t:'السالفة عن '+cat,big:G.w,s:'فيه واحد ما يعرفها. لا تفضحها له.',btns:[['ok','فهمت، خبّيها','ok']]},
  on:(p,a)=>{if(a==='ok'&&G.ps.includes(p)){ok.add(p);G.ps.filter(q=>q.on).every(q=>ok.has(q))?nx():refresh()}},next:[['ابدأ الأسئلة',nx]]});
};
function ask(){
 const n=G.ps.length;while(G.pair<n&&!(G.ps[G.pair].on&&G.ps[(G.pair+1)%n].on))G.pair++;
 if(G.pair>=n)return go({tv:()=>`<h2>خلصت جولة الأسئلة</h2><p>تبون جولة زيادة، ولا عرفتوه؟</p>${both('s')}`,ph:()=>({t:'مين برا السالفة؟'}),next:[['للتصويت',accuse],['جولة أسئلة ثانية',()=>{G.ps=mix(G.ps);G.pair=0;ask()}]]});
 const a=G.ps[G.pair],b=G.ps[(G.pair+1)%n],nx=()=>{G.pair++;ask()};
 go({time:45,end:nx,tv:()=>`<p>السالفة عن: ${G.cat}</p><h2>${esc(a.name)} يسأل ${esc(b.name)}</h2>${CLK}<p class="tease">سؤال ذكي: يكشف اللي برا، وما يفضح الكلمة.</p>`,ph:p=>p===a?{t:'اسأل '+b.name,vib:1,btns:[['nx','خلصنا، اللي بعده','ok']]}:p===b?{t:a.name+' يسألك',vib:1,s:'جاوب وأنت واثق.'}:{t:'ركّز في الجواب'},on:(p,x)=>{if(x==='nx'&&p===a)nx()},next:[['التصويت الحين',accuse]]});
}
function accuse(){
 const v=new Map(),J=()=>G.ps.filter(p=>p.on),end=()=>{const m=most([...v.values()]);snd.drum();const hit=m.length===1&&m[0]===G.x;G.v=v;
  go({time:4,quiet:1,end:()=>hit&&G.x.on?guess():outEnd(hit,false),tv:()=>`<h2>اللي برا السالفة هو…</h2><p class="big pop">${esc(G.x.name)}</p><p>${hit?'صدتوه! بس عنده فرصة أخيرة.':'وأفلت منكم!'}</p>`,ph:()=>({t:G.x.name})})};
 go({time:35,mood:'tense',end,tv:()=>`<h2>مين برا السالفة؟</h2>${CLK}<p>صوّت ${v.size} من ${J().length}</p>${both('s')}`,ph:p=>!G.ps.includes(p)?{t:'أنت متفرج هالجولة'}:v.has(p)?{t:'انحسب صوتك'}:{t:'مين برا السالفة؟',cols:2,btns:J().filter(q=>q!==p).map(q=>['q'+q.id,q.name,''])},
  on:(p,a)=>{const q=a[0]==='q'&&byId(a.slice(1));if(!G.ps.includes(p)||v.has(p)||!q||q===p||!G.ps.includes(q))return;v.set(p,q);J().every(z=>v.has(z))?end():refresh()}});
}
function guess(){const o=mix([G.w,...mix(C.out[G.cat].filter(x=>x!==G.w)).slice(0,7)]);
 go({time:25,mood:'tense',end:()=>outEnd(true,false),tv:()=>`<h2>${esc(G.x.name)}، وش السالفة؟</h2><div class="opts">${o.map(x=>`<div>${x}</div>`).join('')}</div>${CLK}`,ph:p=>p===G.x?{t:'وش الكلمة؟',vib:1,cols:2,btns:o.map((x,i)=>['o'+i,x,''])}:{t:'لا تعطونه تلميح!'},on:(p,a)=>{if(p===G.x&&a[0]==='o'&&o[+a[1]])outEnd(true,o[+a[1]]===G.w)}})}
function outEnd(hit,know){
 const right=[...G.v].filter(([p,q])=>q===G.x&&p!==G.x).map(x=>x[0]);right.forEach(p=>add(p.s,100));const n=hit?know?150:0:250;if(n)add(G.x.s,n);
 const bad=[...G.v.keys()].filter(p=>p!==G.x&&!right.includes(p)),l=n?bad.length?manL([rnd(bad)]):null:manL([G.x]);
 finish(()=>`<h2>${hit?know?'انصاد، بس عرف السالفة!':'انصاد وما عرف السالفة!':'خدعكم كلكم!'}</h2><p class="big pop">${G.w}</p><p>${esc(G.x.name)} <b dir="ltr">+${n}</b>، وكل واحد كشفه +100 (${right.length})</p>${l?`<p>الخسران: ${l.chip} <span class="tease">${T('lose')}</span></p>`:''}`,l,p=>l&&l.is(p)?{t:'أنت الخسران!',vib:1}:{t:'السالفة كانت',big:G.w});
}
boot();
