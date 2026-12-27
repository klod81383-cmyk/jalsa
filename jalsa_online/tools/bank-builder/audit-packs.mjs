// ينظّف حزم public/q: يشيل السؤال اللي جوابه مكشوف فيه، والمجهولين، والمكرر، ويرتّب الصعوبة من جديد حسب الشهرة
// node audit-packs.mjs [write] [trim]
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const TRIM=process.argv[3]==='trim'; // شيل المجهولين (مرة وحدة بعد بناء الحزم من جديد)
const D=path.dirname(fileURLToPath(import.meta.url)),Q=path.join(D,'../../public/q'),write=process.argv[2]==='write';
const nm=s=>s.replace(/<[^>]+>/g,' ').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();
const fame=new Map();for(const f of fs.readdirSync(path.join(D,'wd'))){for(const l of fs.readFileSync(path.join(D,'wd',f),'utf8').split('\n').slice(1)){const m=l.match(/^[^,]*,("(?:[^"]|"")*"|[^,]*),[^,]*,(?:"(?:[^"]|"")*"|[^,]*),(\d+)/);if(!m)continue;const k=nm(m[1].replace(/\([^)]*\)/g,''));if(k&&(fame.get(k)||0)<+m[2])fame.set(k,+m[2])}}
const ANS=new Map();
const find=q=>{const w=nm(q).split(' ');for(let n=Math.min(w.length,9);n;n--)for(let i=0;i+n<=w.length;i++){const s=w.slice(i,i+n).map((x,j)=>x);const a=s.join(' ');if(a.length<3)continue;const v=fame.get(a);if(v)return v}return 0};
const gen=new Set(['دوله','مدينه','نادي','ملعب','شركه','فيلم','كتاب','لعبه','جبل','نهر','بحيره','جزيره','مطار','جامعه','دي','ال','the','of']);
const leak=(q,a)=>{const n=' '+nm(q)+' ';return nm(a).split(' ').some(x=>{const s=x.replace(/^ال/,'');return s.length>=3&&!gen.has(x)&&!gen.has(s)&&new RegExp(' (ال|لل|ب|ل|و|بال)?'+(s.length>4?s.slice(0,4):s)).test(n)})};
const files=fs.readdirSync(Q).filter(f=>f.endsWith('.json')),packs=files.map(f=>JSON.parse(fs.readFileSync(path.join(Q,f),'utf8'))),by={},why={leak:0,dup:0,opt:0,obscure:0};let total=0;const seen=new Set();
for(const p of packs)for(const x of p.b){total++;const k=nm(x[2]);if(/تل أبيب|حيفا|إسرائيل/.test(x[2]+x[3])){why.other=(why.other||0)+1;x.bad=1}else if(leak(x[2],x[3])){why.leak++;x.bad=1}else if(seen.has(k)){why.dup++;x.bad=1}else if(new Set(x.slice(3,7)).size<4){why.opt++;x.bad=1}else{seen.add(k);x.n=find(x[2]);(by[x[0]]??=[]).push(x)}}
for(const c in by){const A=by[c].sort((a,b)=>b.n-a.n),keep=TRIM?Math.ceil(A.length*(A.length>2500?.6:.75)):A.length;A.forEach((x,i)=>{if(i>=keep){x.bad=1;why.obscure++}else x[1]=i<keep*.2?1:i<keep*.55?2:3})}
const left={};let n=0,small=1e9;packs.forEach((p,i)=>{p.b=p.b.filter(x=>!x.bad).map(x=>x.slice(0));n+=p.b.length;small=Math.min(small,p.b.length);for(const x of p.b){const l=left[x[0]]??=[0,0,0];l[x[1]-1]++}if(write)fs.writeFileSync(path.join(Q,files[i]),JSON.stringify(p).replace(/\],\[/g,'],\n['))});
console.log({total,kept:n,why,small,unmatched:Object.values(by).flat().filter(x=>!x.n).length});console.log(JSON.stringify(left));for(const c in by)console.log(c,by[c].slice(0,2).map(x=>x[2]+' '+x.n).join(' | '),'...',by[c].filter(x=>!x.bad).at(-1)[2]);
