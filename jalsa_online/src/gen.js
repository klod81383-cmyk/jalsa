// مولّد الأسئلة: يركّب أسئلة جديدة من جداول الحقائق (facts.js وfacts_hand.js)
// كل قالب يرجّع [السؤال, الصح, غلط, غلط, غلط]، و sel=1 يعني الخيارات جزء من السؤال وتطلع من البداية
import {F} from './facts.js';
import {SURA,CH,HOST,EV,CAR,MODEL,ANI,FOOD,CAL,PLANET,STAR,ODD,WORDS,HANDQ,CONF} from './facts_hand.js';
import {MOREQ} from './cats.js';
import {M} from './more.js';
// نشيل الأسماء اللي ما تناسب الجلسة من كل الجداول
const BANNED=/إسرائيل|تل أبيب|حيفا|كنيست|بيرة|جعة|خمر|نبيذ|ويسكي|فودكا|كازينو|إباح|بلاي بوي|عاري|عارية|العراة|مثلي|نازي|هتلر|القاعدة|داعش|جنس/;
for(const k in F)if(k!=='ctry')F[k]=F[k].filter(x=>!BANNED.test(x[0]));
F.ctry.forEach(x=>{if(/إسرائيل/.test(x[5]+x[9]))x[5]=''});
const R=n=>Math.floor(Math.random()*n),I=(a,b)=>a+R(b-a+1),rnd=a=>a[R(a.length)];
const some=(A,n)=>{const s=new Set();let g=0;while(s.size<n&&g++<60)s.add(rnd(A));return s.size===n?[...s]:null};
const S=a=>{if(a)a.sel=1;return a};
// الأشهر أول: السهل من أول القائمة، والصعب من القائمة كلها
const pc=new Map(),pool=(T,l,c=0)=>{let m=pc.get(T);if(!m)pc.set(T,m={});return m[l+'.'+c]??=(A=>A.slice(0,Math.max(24,Math.ceil(A.length*[.18,.5,1][l]))))(T.filter(x=>x[c]!==''&&x[c]!==undefined&&(c===0||x[c]!==0)))};
const far={r:(a,b,l)=>Math.max(a,b)/Math.max(1e-6,Math.min(a,b))>=[1.9,1.35,1.12][l],y:(a,b,l)=>Math.abs(a-b)>=[12,5,2][l],d:(a,b,l)=>Math.abs(a-b)>=[7,3,1][l],n:(a,b)=>a!==b};
// أي واحد الأكبر/الأقدم؟
const cmp=(T,c,hi,lo,k='r')=>l=>{const p=pool(T,l,c);for(let g=0;g<25;g++){const a=some(p,4);if(!a)return null;const up=lo?R(2):1;a.sort((x,y)=>up?y[c]-x[c]:x[c]-y[c]);if(far[k](a[0][c],a[1][c],l))return S([up?hi:lo,...a.map(x=>x[0])])}return null};
const old=(T,c,first,last)=>cmp(T,c,last,first,'y');
const yrs=(y,l)=>{const g=[9,4,2][l],s=new Set();let n=0;while(s.size<3&&n++<50){const v=y+(R(2)?1:-1)*g*I(1,3)+(l<2?R(3)-1:0);if(v!==y&&v<=2025&&v>0)s.add(''+v)}return[...s]};
const year=(T,c,q)=>l=>{const x=rnd(pool(T,l,c));return x[c]<1?null:[q(x[0]),''+x[c],...yrs(x[c],l)]};
const num=(T,c,q,st)=>l=>{const x=rnd(pool(T,l,c)),v=x[c],s=new Set();let n=0;while(s.size<3&&n++<50){const w=v+(R(2)?1:-1)*st*I(1,4);if(w>0&&w!==v)s.add(''+w)}return s.size<3?null:[q(x[0]),''+v,...s]};
const val=(T,c,q,max=30)=>l=>{const p=pool(T,l,c),x=rnd(p),s=new Set();if((''+x[c]).length>max)return null;let n=0;while(s.size<3&&n++<60){const v=rnd(p)[c];if(v!==x[c]&&(''+v).length<=max)s.add(v)}return s.size<3?null:[q(x[0]),x[c],...s]};
// العكس: أي واحد من هذي في اليابان؟
const rev=(T,c,q)=>l=>{const p=pool(T,l,c),x=rnd(p),s=new Set();let n=0;while(s.size<3&&n++<60){const y=rnd(p);if(y[c]!==x[c]&&y[0]!==x[0])s.add(y[0])}return s.size<3?null:S([q(x[c]),x[0],...s])};
// أي ترتيب صح؟
const seq=(T,c,q,k='y',max=24)=>l=>{const p=pool(T,l,c).filter(x=>x[0].length<=max);for(let g=0;g<30;g++){const a=some(p,3);if(!a)return null;a.sort((x,y)=>x[c]-y[c]);if(!far[k](a[0][c],a[1][c],l)||!far[k](a[1][c],a[2][c],l))continue;const n=a.map(x=>x[0]),j=(...i)=>i.map(z=>n[z]).join('، ثم '),o=[j(0,2,1),j(1,0,2),j(1,2,0),j(2,0,1),j(2,1,0)];return S([q,j(0,1,2),...some(o,3)])}return null};
const km=(a,b,i,j)=>{const r=Math.PI/180,x=Math.sin((b[i]-a[i])*r/2)**2+Math.cos(a[i]*r)*Math.cos(b[i]*r)*Math.sin((b[j]-a[j])*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const near=(T,i,j,q,show=x=>x[0])=>l=>{const p=pool(T,l,i);for(let g=0;g<25;g++){const a=some(p,5);if(!a)return null;const x=a.pop();a.sort((u,v)=>km(x,u,i,j)-km(x,v,i,j));if(km(x,a[0],i,j)>5&&far.r(km(x,a[0],i,j),km(x,a[1],i,j),l))return S([q(show(x)),...a.map(show)])}return null};
const odd=c=>l=>{if(l===2&&R(3)&&!['لغة وأمثال','جسم الإنسان','كورة سعودية'].includes(c))return null;const G=ODD[c],g=rnd(G),clash=x=>CONF.some(([a,b])=>a===g[0]&&b===x||b===g[0]&&a===x),H=G.filter(x=>x!==g&&!clash(x[0]));
 if(R(2)){const a=some(g[1],3),b=rnd(rnd(H)[1]);return!a||g[1].includes(b)?null:S([`أي واحد مو من «${g[0]}»؟`,b,...a])}
 const w=some(H,3);if(!w)return null;const o=w.map(x=>rnd(x[1])),r=rnd(g[1]);return new Set([r,...o]).size<4||o.some(x=>g[1].includes(x))?null:S([`أي واحد من «${g[0]}»؟`,r,...o])};
// وش يجمع بينهم؟ الجواب اسم المجموعة
const link=c=>()=>{const G=ODD[c],g=rnd(G),a=some(g[1],3),w=some(G.filter(x=>x!==g&&!CONF.some(([p,q])=>p===g[0]&&q===x[0]||q===g[0]&&p===x[0])),3);return a&&w?[`وش يجمع بين: ${a.join('، ')}؟`,g[0],...w.map(x=>x[0])]:null};
// مين/وش هو؟ بالتلميحات. ما ينسأل إلا إذا كانت التلميحات تنطبق على واحد بس
const clue=(T,C,q)=>l=>{const p=pool(T,l,C[0]),x=rnd(p);if(C.some(c=>!x[c])||T.some(y=>y!==x&&C.every(c=>y[c]===x[c])))return null;const s=new Set(),A=p.filter(y=>y!==x&&y[C[0]]===x[C[0]]);let n=0;while(s.size<3&&n++<40){const y=n<15&&A.length?rnd(A):rnd(p);if(y[0]!==x[0])s.add(y[0])}return s.size<3?null:[q(...C.map(c=>x[c])),x[0],...s]};
// في أي دولة؟ ونترك الأسماء اللي فيها اسم الدولة
const land=(T,c,q)=>{const f=val(T,c,q);return l=>{const r=f(l);return r&&!r[0].slice(0,-1).includes(r[1].replace(/^ال/,'').slice(0,4))?r:null}};
// بطولات
const who=(n,q)=>l=>{const A=CH[n]||HOST[n],x=rnd(A.slice(-Math.ceil(A.length*[.35,.65,1][l]))),s=new Set();let g=0;while(s.size<3&&g++<60){const v=rnd(A)[1];if(v!==x[1])s.add(v)}return s.size<3?null:[q(x[0]),x[1],...s]};
const when=(A,q)=>()=>{const x=rnd(A),s=new Set();let g=0;while(s.size<3&&g++<60){const y=rnd(A);if(y[1]!==x[1])s.add(''+y[0])}return s.size<3?null:S([q(x[1]),''+x[0],...s])};
const most=n=>()=>{const c={};CH[n].forEach(x=>c[x[1]]=(c[x[1]]||0)+1);const a=some(Object.keys(c),4);if(!a)return null;a.sort((x,y)=>c[y]-c[x]);return c[a[0]]>c[a[1]]?S([`مين فاز أكثر من الباقين بـ${n} بين ${CH[n][0][0]} و${CH[n].at(-1)[0]}؟`,...a]):null};

/* ---------- القرآن ---------- */
const sName=x=>'سورة '+x[0],SA=SURA.map(x=>x);
const sNb=d=>l=>{const i=l?I(1,112):rnd([1,2,3,17,18,35,54,55,66,77,86,90,92,93,95,96,98,104,107,108,109,110,111,112]),x=SURA[i],y=SURA[i+d],s=new Set();let g=0;while(s.size<3&&g++<50){const z=SURA[Math.max(0,Math.min(113,i+I(-[30,12,5][l],[30,12,5][l])))];if(z!==x&&z!==y)s.add(z[0])}return s.size<3?null:[`وش السورة اللي ${d>0?'بعد':'قبل'} ${sName(x)} في ترتيب المصحف؟`,y[0],...s]};
const sLong=l=>{const L=[25,9,3][l];for(let g=0;g<25;g++){const a=some(SA,4),up=R(2);a.sort((x,y)=>up?y[1]-x[1]:x[1]-y[1]);if(Math.abs(a[0][1]-a[1][1])>=L)return S([up?'أي سورة عدد آياتها أكثر؟':'أي سورة عدد آياتها أقل؟',...a.map(x=>x[0])])}return null};
const sFirst=l=>{for(let g=0;g<25;g++){const a=some(SA,4),up=R(2);a.sort((x,y)=>up?x[2]-y[2]:y[2]-x[2]);if(Math.abs(a[0][2]-a[1][2])>=[15,6,1][l])return S([up?'أي سورة تجي أول في ترتيب المصحف؟':'أي سورة تجي آخر وحدة في ترتيب المصحف؟',...a.map(x=>x[0])])}return null};

/* ---------- ألغاز وحساب ---------- */
const numQ=(q,v,d=[1,2,3,5,10])=>{const s=new Set();let g=0;while(s.size<3&&g++<50){const w=v+(R(2)?1:-1)*rnd(d);if(w>=0&&w!==v)s.add(''+w)}return s.size<3?null:[q,''+v,...s]};
const series=l=>{const a=I(1,9),d=I(2,9),k=l===0?0:l===1?I(0,2):I(1,5);let A,v;
 if(k===0){A=[0,1,2,3].map(i=>a+d*i);v=a+d*4}else if(k===1){const m=I(2,3);A=[0,1,2,3].map(i=>a*m**i);v=a*m**4}else if(k===2){const s=I(20,60);A=[0,1,2,3].map(i=>s+80-d*i);v=s+80-d*4}
 else if(k===3){A=[a,a+d];while(A.length<5)A.push(A.at(-1)+A.at(-2));v=A[3]+A[4]}else if(k===4){A=[0,1,2,3].map(i=>a+d*i+i*i);v=a+d*4+16}else{A=[a];for(let i=0;i<3;i++)A.push(A[i]*2+d);v=A[3]*2+d}
 return numQ(`وش الرقم الجاي؟ <b dir="ltr">${A.join(' , ')} , ?</b>`,v,[1,2,3,4,6,d])};
const shuf=w=>{const a=[...w];for(let i=a.length;i>1;){const j=R(i--);[a[i],a[j]]=[a[j],a[i]]}return a.join(' ')};
const WL=M.code.filter(w=>w.length>=4&&w.length<=7&&!/[\u064b-\u0652]/.test(w)),keyW=w=>[...w].sort().join('');
const jumble=l=>{const L=[4,5,6][l],A=WL.filter(w=>l===2?w.length>=6:w.length===L),w=rnd(A);if(WL.some(x=>x!==w&&keyW(x)===keyW(w)))return null;const c=[...w],o=x=>[...x].filter(z=>c.includes(z)).length,s=A.filter(x=>x!==w).sort((x,y)=>o(y)-o(x)).slice(0,9),t=shuf(w);return t.replace(/ /g,'')===w?null:[`رتّب الحروف وطلّع الكلمة: <b>${t}</b>`,w,...some(s,3)]};
const NM=['سعد','فهد','خالد','ماجد','نواف','تركي','سلطان','بدر','راكان','مشعل'];
const age=l=>{const [a,b]=some(NM,2),x=I(6,30),d=I(2,15),y=I(2,12);return l<2?numQ(`${a} عمره ${x+d}، و${b} أصغر منه بـ${d}. كم عمر ${b} بعد ${y} سنوات؟`,x+y):numQ(`مجموع عمر ${a} و${b} هو ${2*x+d}، و${a} أكبر بـ${d}. كم عمر ${a}؟`,x+d)};
const left=l=>{const a=rnd(NM),n=I(10,40),k=I(2,8),m=I(2,6);return l===0?numQ(`${a} معه ${n} تمرة، أكل ${k} ووزّع ${m}. كم بقى معه؟`,n-k-m):numQ(`${a} وزّع تمر على ${k} من ربعه، كل واحد ${m}، وبقى معه ${n-9}. كم كان معه؟`,k*m+n-9)};
const days=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],day=l=>{const i=R(7),n=l===0?I(2,6):l===1?I(8,20):I(21,99),r=days[(i+n)%7];return[`إذا اليوم ${days[i]}، وش بيكون بعد ${n} ${n>2&&n<11?'أيام':'يوم'}؟`,r,...some(days.filter(x=>x!==r),3)]};
const hands=()=>{const n=I(4,14);return numQ(`${n} أشخاص، وكل واحد سلّم على الباقين مرة وحدة. كم مصافحة صارت؟`,n*(n-1)/2)};
const clock=()=>{const h=I(1,12),m=I(0,11)*5,a=Math.abs(30*(h%12)-5.5*m),v=Math.min(a,360-a);if(v%1)return null;return numQ(`كم درجة الزاوية الأصغر بين عقارب الساعة ${h}:${String(m).padStart(2,'0')}؟`,v,[5,10,15,20,30])};
const sale=l=>{const p=I(2,30)*(l<2?20:10),d=l===0?rnd([10,50]):l===1?rnd([10,20,25,50]):rnd([15,30,35,40]),v=p*(100-d)/100,t=rnd(['ثوب','عطر','ساعة','سماعة','شنطة','جزمة','نظارة']);return v%1?null:numQ(`${t} سعرها ${p} ريال وعليها خصم ${d}%. كم تدفع؟`.replace('ثوب سعرها','ثوب سعره').replace('عطر سعرها','عطر سعره').replace(/(سعره .*?)عليها/,'$1عليه'),v,[5,10,15,20])};
const split=()=>{const n=I(3,9),v=I(12,75);return numQ(`فاتورة العشا ${n*v} ريال على ${n} أشخاص بالتساوي. كم على الواحد؟`,v,[1,2,3,5,8])};
const change=()=>{const a=I(7,60),b=I(7,60),p=a+b<100?100:200;return numQ(`شريت بـ${a} وبـ${b}، ودفعت ${p}. كم الباقي؟`,p-a-b,[1,2,5,10])};
const save=()=>{const m=I(2,20)*50,n=I(3,18);return numQ(`توفّر ${m} ريال كل شهر. كم يصير معك بعد ${n} ${n>10?'شهر':'أشهر'}؟`,m*n,[50,100,150,200])};

/* ---------- كلمات ومعاني ---------- */
const WP=l=>WORDS.filter(x=>x[0]===l+1);
const wM=l=>{const p=WP(l),x=rnd(p),s=some(p.filter(y=>y!==x),3);return[`وش معنى «${x[1]}»؟`,x[2],...s.map(y=>y[2])]};
const wR=l=>{const p=WP(l),x=rnd(p),s=some(p.filter(y=>y!==x),3);return S([`أي كلمة معناها «${x[2]}»؟`,x[1],...s.map(y=>y[1])])};
const PRV=[...MOREQ,...HANDQ].filter(x=>x[0]==='كمّل المثل').map(x=>[x[1],x[2].replace(/^كمّل:\s*/,'').replace(/\s*\.\.\.؟$/,''),x[3]]);
const prov=l=>{const p=PRV.filter(x=>x[0]===l+1),x=rnd(p),s=some(p.filter(y=>y[2]!==x[2]),3);return S([`أي مثل نهايته «${x[2]}»؟`,...[x,...s].map(y=>y[1]+' …')])};

/* ---------- جداول مشتقة ---------- */
const SAU=F.sa.filter(x=>/^(مكة|الرياض|جدة|المدينة|الدمام|الطائف|تبوك|أبها|بريدة|حائل|الظهران|نجران|محافظة القطيف|الجبيل|الهفوف|الدرعية|الخبر|جيزان|ينبع|خميس|سكاكا|عرعر|الباحة|خيبر|عنيزة|بقيق|حفر|ضباء|محافظة رابغ|الرس|محافظة القنفذة|محافظة عفيف|دومة|القريات|بيشة|محافظة الوجه|المجمعة|الخرج|الدوادمي|رفحاء|محافظة وادي|شقراء|محافظة شرورة|طريف|محافظة الزلفي|محافظة حقل|السليل|محافظة بلجرشي|محافظة الليث)/.test(x[0])).map(x=>[x[0].replace('محافظة ',''),...x.slice(1)]);
const CT=F.ctry,CAPS=CT.filter(x=>x[3]).map(x=>[x[3],x[0],x[7],x[8]]),DENS=CT.filter(x=>x[1]>0&&x[2]>0).map(x=>[x[0],x[2]*1e6/x[1]]);
const ELM=F.elem.map(x=>[x[0],x[1],x[2]]),EVA=k=>EV[k].filter(x=>x[1]>0),CARC=CAR.map(x=>[x[0],x[1],x[2]]);
const SPD=ANI.map(x=>[x[0],x[3]]),AGE=ANI.map(x=>[x[0],x[4]]),WGT=ANI.map(x=>[x[0],x[2]]),FD=FOOD.map(x=>[x[0],x[1]]);
const MOON=F.moon.filter(x=>!/\d/.test(x[0])),MAN=x=>`«${x}»`,FOLK=F.fb2;
const people=(T,s)=>[old(T,1,`مين ${s} انولد أول؟`,`مين ${s} انولد آخر واحد؟`),year(T,1,x=>`في أي سنة انولد ${x}؟`),rev(T,2,x=>`مين من هذولي من ${x}؟`)];
const works=(T,first,last,y,t)=>[old(T,1,first,last),year(T,1,y),seq(T,1,t)];

/* ---------- قوالب كل فئة ---------- */
const G={
'السعودية':[cmp(SAU,2,'أي وحدة أبعد شمالاً؟','أي وحدة أبعد جنوباً؟','n1'),near(SAU,2,3,x=>`أي وحدة أقرب لـ${x}؟`),near(SAU,2,3,x=>`أي وحدة أقرب لـ${x}؟`),seq(EVA('saudi'),1,'أي ترتيب صح من الأقدم للأحدث؟','y',26),old(EVA('saudi'),1,'وش صار أول؟','وش صار آخر شي؟'),year(EVA('saudi'),1,x=>`في أي سنة: ${x}؟`),odd('السعودية')],
'إسلاميات':[sNb(1),sNb(-1),sLong,sFirst,l=>{if(!l)return null;const x=rnd(SA);return numQ(`كم آية في ${sName(x)}؟`,x[1],[[10,20,30],[4,7,11],[1,2,3]][l])},l=>{if(!l)return null;const x=rnd(SA);return numQ(`${sName(x)} رقم كم في ترتيب المصحف؟`,x[2],[[10,20,25],[4,7,9],[1,2,3]][l])}],
'تاريخ':[old(EVA('history'),1,'وش صار أول؟','وش صار آخر شي؟'),old(EVA('history'),1,'وش صار أول؟','وش صار آخر شي؟'),seq(EVA('history'),1,'أي ترتيب صح من الأقدم للأحدث؟','y',26),year(EVA('history'),1,x=>`في أي سنة: ${x}؟`)],
'لغة وأمثال':[odd('لغة وأمثال')],'كمّل المثل':[prov],'وش يعني؟':[wM,wM,wR],
'ألغاز':[series,series,jumble,jumble,age,left,day,l=>l?hands():null,l=>l===2?clock():null],
'ثقافة عامة':[odd('ثقافة عامة'),odd('ثقافة عامة'),val(F.paint,2,x=>`مين رسم لوحة ${MAN(x)}؟`),old(EVA('inv'),1,'وش طلع أول؟','وش طلع آخر شي؟')],
'كتب ولوحات':[val(F.book,2,x=>`مين مؤلف ${MAN(x)}؟`),rev(F.book,2,x=>`أي كتاب من تأليف ${x}؟`),old(F.book,1,'أي كتاب نزل أول؟','أي كتاب نزل آخر واحد؟'),val(F.paint,2,x=>`مين رسم ${MAN(x)}؟`),rev(F.paint,2,x=>`أي لوحة رسمها ${x}؟`),old(F.paint,1,'أي لوحة أقدم؟','أي لوحة أحدث؟')],
'جغرافيا':[cmp(CT,1,'أي دولة أكبر مساحة؟','أي دولة أصغر مساحة؟'),cmp(CT,2,'أي دولة سكانها أكثر؟','أي دولة سكانها أقل؟'),cmp(DENS,1,'أي دولة أزحم بالسكان لكل كيلو مربع؟'),rev(CT,4,x=>`أي دولة في قارة ${x}؟`),near(CT,7,8,x=>`عاصمة أي دولة أقرب لعاصمة ${x}؟`)],
'عواصم':[val(CT,3,x=>`وش عاصمة ${x}؟`),l=>{const x=rnd(pool(CAPS,l)),s=some(pool(CAPS,l).filter(y=>y!==x),3);return[`${x[0]} عاصمة أي دولة؟`,x[1],...s.map(y=>y[1])]},near(CAPS,2,3,x=>`أي عاصمة أقرب لـ${x}؟`),cmp(CAPS,2,'أي عاصمة أبعد شمالاً؟','أي عاصمة أبعد جنوباً؟','d'),l=>{const a=some(pool(CAPS,l),4),b=[a[2],a[3],a[1]];return S(['أي زوج صح؟',`${a[0][0]}، ${a[0][1]}`,...a.slice(1).map((x,i)=>`${x[0]}، ${b[i][1]}`)])}],
'مدن العالم':[cmp(F.city,1,'أي مدينة سكانها أكثر؟','أي مدينة سكانها أقل؟'),rev(F.town,1,x=>`أي مدينة في ${x}؟`),near(F.city,3,4,x=>`أي مدينة أقرب لـ${x}؟`),cmp(F.city,3,'أي مدينة أبعد شمالاً؟','أي مدينة أبعد جنوباً؟','d')],
'معالم':[rev(F.sight,1,x=>`أي معلم موجود في ${x}؟`),val(F.sight,1,x=>`${MAN(x)} في أي دولة؟`),cmp(F.tower,1,'أي مبنى أطول؟','أي مبنى أقصر؟')],
'طبيعة':[cmp(F.mount,1,'أي قمة أعلى؟','أي قمة أقل ارتفاعاً؟'),cmp(F.river,1,'أي نهر أطول؟','أي نهر أقصر؟'),cmp(F.lake,1,'أي بحيرة أكبر مساحة؟','أي بحيرة أصغر مساحة؟'),cmp(F.isl,1,'أي جزيرة أكبر مساحة؟','أي جزيرة أصغر مساحة؟'),rev(F.isl,2,x=>`أي جزيرة تتبع ${x}؟`),rev(F.mount,2,x=>`أي جبل في ${x}؟`)],
'مشاهير العالم':[...people(F.ppl,'من هذولي'),rev(F.ppl,3,x=>`مين من هذولي مشهور إنه ${x}؟`)],
'شركات':[old(F.comp,1,'أي شركة تأسست أول؟','أي شركة أحدث؟'),rev(F.comp,2,x=>`أي شركة من ${x}؟`),val(F.comp,2,x=>`شركة ${MAN(x)} من أي دولة؟`),year(F.comp,1,x=>`في أي سنة تأسست شركة ${MAN(x)}؟`)],
'فلوس وعملات':[cmp(CT,6,'أي دولة اقتصادها أكبر بالناتج المحلي؟','أي دولة ناتجها المحلي أقل؟'),odd('فلوس وعملات'),sale,split,change,save,rev(CT,5,x=>`أي دولة عملتها «${x}»؟`)],
'مطارات وجامعات':[rev(F.air,1,x=>`الرمز <b dir="ltr">${x}</b> لأي مطار؟`),rev(F.air,2,x=>`أي مطار في ${x}؟`),old(F.uni,1,'أي جامعة أقدم؟','أي جامعة أحدث؟'),rev(F.uni,2,x=>`أي جامعة في ${x}؟`)],
'كورة':[who('كأس العالم',y=>`مين فاز بكأس العالم ${y}؟`),who('دوري أبطال أوروبا',y=>`مين بطل أوروبا للأندية سنة ${y}؟`),who('كأس أمم أوروبا',y=>`مين فاز بأمم أوروبا ${y}؟`),who('كأس آسيا',y=>`مين فاز بكأس آسيا ${y}؟`),who('الكرة الذهبية',y=>`مين أخذ الكرة الذهبية ${y}؟`),when(CH['دوري أبطال أوروبا'],x=>`في أي سنة فاز ${x} بأبطال أوروبا؟`),when(HOST['كأس العالم'],x=>`أي مونديال كان في ${x}؟`),most('دوري أبطال أوروبا'),odd('كورة'),odd('كورة'),odd('كورة')],
'كورة سعودية':[odd('كورة سعودية')],
'نجوم الكورة':[old(F.fb,1,'مين انولد أول؟','مين الأصغر سناً؟'),rev(FOLK,1,x=>`مين من هذولي من ${x}؟`),rev(F.fb,3,x=>`مين فيهم مركزه ${x}؟`),year(F.fb,1,x=>`في أي سنة انولد اللاعب ${x}؟`)],
'أندية وملاعب':[old(F.club,1,'أي نادي تأسس أول؟','أي نادي أحدث؟'),rev(F.club,2,x=>`أي نادي من ${x}؟`),val(F.club,3,x=>`وش ملعب ${x}؟`,34),cmp(F.stad,1,'أي ملعب يسع جمهور أكثر؟','أي ملعب يسع جمهور أقل؟'),rev(F.stad,2,x=>`أي ملعب في ${x}؟`)],
'رياضة':[odd('رياضة'),odd('رياضة'),who('الأولمبياد الصيفي',y=>`وين كان أولمبياد ${y} الصيفي؟`),who('بطولة العالم للفورمولا 1',y=>`مين بطل الفورمولا 1 سنة ${y}؟`),who('ويمبلدون للرجال',y=>`مين فاز بويمبلدون للرجال ${y}؟`),when(HOST['الأولمبياد الصيفي'],x=>`أي أولمبياد كان في ${x}؟`)],
'نجوم السلة':[...people(F.bb,'من نجوم السلة هذولي'),who('دوري السلة الأمريكي NBA',y=>`مين بطل NBA سنة ${y}؟`)],
'نجوم التنس':people(F.tn,'من نجوم التنس هذولي'),
'أفلام وأنمي':[...works(EVA('film'),'أي فيلم نزل أول؟','أي فيلم أحدث؟',x=>`متى نزل ${MAN(x)}؟`,'أي ترتيب صح للأفلام من الأقدم للأحدث؟'),...works(EVA('anime'),'أي أنمي انعرض أول؟','أي أنمي أحدث؟',x=>`متى بدأ عرض أنمي ${MAN(x)} في اليابان؟`,'أي ترتيب صح للأنمي من الأقدم للأحدث؟'),odd('أفلام وأنمي'),odd('أفلام وأنمي')],
'سينما ومسلسلات':[old(F.film,1,'أي فيلم نزل أول؟','أي فيلم أحدث؟'),year(F.film,1,x=>`متى نزل فيلم ${MAN(x)}؟`),val(F.film,2,x=>`مين مخرج فيلم ${MAN(x)}؟`),rev(F.film,2,x=>`أي فيلم من إخراج ${x}؟`),old(F.tv,1,'أي مسلسل بدأ أول؟','أي مسلسل أحدث؟')],
'ألعاب فيديو':[...works(EVA('game'),'وش نزل أول؟','وش نزل آخر شي؟',x=>`متى نزلت ${MAN(x)}؟`,'أي ترتيب صح من الأقدم للأحدث؟'),odd('ألعاب فيديو'),odd('ألعاب فيديو')],
'ألعاب وسيارات':[old(F.game,1,'أي لعبة نزلت أول؟','أي لعبة أحدث؟'),year(F.game,1,x=>`متى نزلت لعبة ${MAN(x)}؟`),val(F.game,2,x=>`مين مطوّر لعبة ${MAN(x)}؟`,24),val(MODEL,1,x=>`${MAN(x)} سيارة من أي شركة؟`),rev(MODEL,1,x=>`أي سيارة من ${x}؟`)],
'سيارات':[val(MODEL,1,x=>`${MAN(x)} من أي شركة؟`),rev(MODEL,1,x=>`أي سيارة من ${x}؟`),rev(CARC,1,x=>`أي شركة أصلها من ${x}؟`),val(CARC,1,x=>`${x} أصلها من أي دولة؟`),old(CARC,2,'أي شركة تأسست أول؟','أي شركة أحدث؟'),odd('سيارات')],
'تقنية':[...works(EVA('tech'),'وش طلع أول؟','وش طلع آخر شي؟',x=>`في أي سنة: ${x}؟`,'أي ترتيب صح من الأقدم للأحدث؟'),odd('تقنية'),odd('تقنية')],
'علوم':[val(ELM,2,x=>`وش رمز عنصر ${x}؟`),rev(ELM,2,x=>`الرمز <b dir="ltr">${x}</b> لأي عنصر؟`),cmp(ELM,1,'أي عنصر عدده الذري أكبر؟','أي عنصر عدده الذري أصغر؟'),l=>l?num(ELM,1,x=>`كم العدد الذري لعنصر ${x}؟`,2)(l):null,odd('علوم'),odd('علوم')],
'اختراعات وعلماء':[...works(EVA('inv'),'وش طلع أول؟','وش طلع آخر شي؟',x=>`في أي سنة: ${x}؟`,'أي ترتيب صح من الأقدم للأحدث؟'),old(F.ppl.filter(x=>x[3]==='عالم'),1,'مين من العلماء انولد أول؟','مين من العلماء انولد آخر واحد؟')],
'فضاء':[cmp(PLANET,1,'أي كوكب أكبر؟','أي كوكب أصغر؟'),cmp(PLANET,2,'أي كوكب أبعد عن الشمس؟','أي كوكب أقرب للشمس؟'),cmp(MOON,1,'أي قمر أكبر؟','أي قمر أصغر؟'),cmp(STAR,1,'وش الأبعد عن الأرض؟','وش الأقرب للأرض؟'),old(EVA('space'),1,'وش صار أول؟','وش صار آخر شي؟'),seq(EVA('space'),1,'أي ترتيب صح من الأقدم للأحدث؟','y',26),year(EVA('space'),1,x=>`في أي سنة: ${x}؟`),odd('فضاء'),odd('فضاء')],
'حيوانات':[cmp(WGT,1,'أي حيوان أثقل؟','أي حيوان أخف؟'),cmp(SPD,1,'أي حيوان أسرع؟','أي حيوان أبطأ؟'),cmp(AGE,1,'أي حيوان يعيش أطول في العادة؟','أي حيوان عمره أقصر في العادة؟'),odd('حيوانات')],
'جسم الإنسان':[odd('جسم الإنسان')],
'أكل':[cmp(CAL,1,'أي أكلة سعراتها أكثر في نفس الوزن؟','أي أكلة سعراتها أقل في نفس الوزن؟'),val(FD,1,x=>`${x} أصلها من أي دولة؟`),rev(FD,1,x=>`أي أكلة مشهورة من ${x}؟`),odd('أكل')]};
G['السعودية'][0]=cmp(SAU,2,'أي وحدة أبعد شمالاً؟','أي وحدة أبعد جنوباً؟','s');far.s=(a,b,l)=>Math.abs(a-b)>=[2,.9,.4][l];
const more=(c,...a)=>G[c].push(...a);
for(const c in ODD)if(G[c])more(c,link(c),link(c));
more('جغرافيا',l=>{const x=rnd(pool(CAPS,l)),s=some(pool(CAPS,l).filter(y=>y!==x),3);return[`أي دولة عاصمتها ${x[0]}؟`,x[1],...s.map(y=>y[1])]},val(CT,5,x=>`وش عملة ${x}؟`),l=>{const x=rnd(pool(CT,l,4));return[`${x[0]} في أي قارة؟`,x[4],...some([...new Set(CT.map(y=>y[4]).filter(Boolean))].filter(y=>y!==x[4]),3)]});
more('مدن العالم',land(F.town,1,x=>`${x} مدينة في أي دولة؟`),land(F.city,2,x=>`${x} مدينة في أي دولة؟`));
more('طبيعة',land(F.mount,2,x=>`${MAN(x)} في أي دولة؟`),land(F.isl,2,x=>`${MAN(x)} تتبع أي دولة؟`),land(F.river,2,x=>`${MAN(x)} يمر في أي دولة؟`));
more('مطارات وجامعات',land(F.air,2,x=>`${x} في أي دولة؟`),land(F.uni,2,x=>`${x} في أي دولة؟`));
more('حيوانات',val(ANI,1,x=>`${x} من أي نوع من الحيوانات؟`));
more('مشاهير العالم',clue(F.ppl.filter(x=>x[3]),[3,2,1],(j,c,y)=>`مين الشخصية المشهورة؟ المجال: ${j}، البلد: ${c}، المواليد: ${y}`));
more('نجوم الكورة',clue(F.fb,[2,3,1],(c,j,y)=>`مين اللاعب؟ البلد: ${c}، المركز: ${j}، المواليد: ${y}`));
more('نجوم السلة',clue(F.bb,[2,1],(c,y)=>`مين نجم السلة؟ البلد: ${c}، المواليد: ${y}`));
more('نجوم التنس',clue(F.tn,[2,1],(c,y)=>`مين نجم التنس؟ البلد: ${c}، المواليد: ${y}`));
more('سينما ومسلسلات',clue(F.film,[2,1],(d,y)=>`وش اسم فيلم ${d} اللي نزل ${y}؟`));
more('كتب ولوحات',clue(F.book,[2,1],(d,y)=>`وش اسم كتاب ${d} اللي نزل ${y}؟`));
more('ألعاب وسيارات',clue(F.game,[2,1],(d,y)=>`وش اسم اللعبة؟ من ${d}، ونزلت ${y}`));
more('أندية وملاعب',clue(F.club,[3],s=>`ملعبه ${MAN(s)}. وش اسم النادي؟`));
// نسبة المولّد في كل فئة، والباقي من الأسئلة المكتوبة والحزم
const SHARE={'كمّل المثل':.2,'لغة وأمثال':.55,'وش يعني؟':.7,'كورة سعودية':.4,'جسم الإنسان':.55};
export const GENCATS=Object.keys(G),genShare=c=>G[c]?SHARE[c]??.65:0;
const okQ=q=>q&&q.length===5&&q.every(x=>typeof x==='string'&&x)&&new Set(q.slice(1)).size===4;
export const genKey=q=>q.sel?q[0]+'|'+[...q.slice(1)].sort().join('|'):q[0]+'|'+q[1];
// seen: مفاتيح الأسئلة اللي انلعبت. ترجع null إذا ما لقت
// typed: نفضّل سؤال ينكتب جوابه بدون خيارات
export function gen(c,l,seen,typed){if(!G[c])return null;typed=typed&&Math.random()<.65;for(let i=0;i<40;i++){const q=rnd(G[c])(l);if(!okQ(q)||typed&&q.sel&&i<25)continue;q[0]=q[0].replace(/لـال/g,'لل').replace(/لـ(?=[\u0621-\u064A])/g,'لـ ');q.cat=c;q.gen=1;if(seen?.has(genKey(q)))continue;return q}return null}
