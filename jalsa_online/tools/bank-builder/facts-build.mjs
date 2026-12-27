// يحوّل بيانات facts وwd إلى src/facts.js: node facts-build.mjs . كل جدول مرتب من الأشهر للأقل شهرة
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url)),rd=f=>fs.readFileSync(path.join(D,f),'utf8');
function csv(f){const t=rd(f),o=[];let c=[],b='',q=false;for(let i=0;i<t.length;i++){const h=t[i];if(q){if(h==='"'){if(t[i+1]==='"'){b+='"';i++}else q=false}else b+=h}else if(h==='"')q=true;else if(h===','){c.push(b);b=''}else if(h==='\n'){c.push(b.replace(/\r$/,''));b='';o.push(c);c=[]}else b+=h}return o.slice(1).filter(x=>x.length>=4)}
const id=u=>u.split('/').pop(),fix=l=>l.replace(/\s*\([^)]*\)\s*$/,'').replace(/"/g,'').trim();
export const norm=s=>s.replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N} ]/gu,' ').trim();
const src=rd('gen.cs'),Bad=new RegExp(src.match(/Bad=new Regex\("([^"]+)"/)[1]);
const CO=new Map(rd('co.txt').trim().split(/\r?\n/).map(l=>l.replace('\ufeff','').split('|'))),CAP=new Map(rd('countries.txt').trim().split(/\r?\n/).map(l=>l.replace('\ufeff','').split('|')).filter(x=>x[2]).map(x=>[x[0],x[2]]));
const co=x=>CO.get(x)||'';
const stem=w=>{w=norm(w).replace(/^ال/,'');return w.length>4?w.slice(0,4):w};
const leak=(l,a)=>{const n=' '+norm(l)+' ';return norm(a).split(' ').some(w=>{const s=stem(w);return w.length>=3&&s.length>=3&&new RegExp(' (ال|لل|ب|ل|و|بال|وال)?'+s).test(n)})};
// خريطة قيمة وحدة لكل شي من ملفات wd
const wd=(...f)=>{const m=new Map();for(const x of f)for(const r of csv('wd/'+x+'.csv')){const k=id(r[0]),e=m.get(k)||{l:fix(r[1]),v:new Set(),n:+r[4]};e.v.add(r[3]);m.set(k,e)}return m};
const fact=n=>new Map(csv('facts/'+n+'.csv').map(r=>[id(r[0]),{l:fix(r[1]),n:+r[2],v:r[3]}]));
const ok=l=>l.length>1&&l.length<=40&&/[\u0621-\u064A]/.test(l)&&!/[A-Za-z]{3,}/.test(l)&&!Bad.test(norm(l));
function table(base,cols,{min=1}={}){const seen=new Map(),o=[];for(const [k,e] of base){if(!ok(e.l))continue;const r=cols.map(f=>f(k,e)??'');if(r.filter(x=>x!=='').length<min)continue;if(r.some(x=>typeof x==='string'&&Bad.test(norm(x))))continue;o.push([e.n,e.l,...r]);seen.set(norm(e.l),(seen.get(norm(e.l))||0)+1)}
 return o.filter(x=>seen.get(norm(x[1]))===1).sort((a,b)=>b[0]-a[0]).map(x=>x.slice(1))}
const one=m=>k=>{const e=m.get(k);return e&&e.v.size===1?[...e.v][0]:''},land=m=>(k,e)=>{const c=co(one(m)(k));return c&&!leak(e.l,c)?c:''},year=(k,e)=>{const y=+e.v;return y>-3000&&y<2026?y:''};
const near=v=>{const a=v.split('|').map(Number).filter(x=>x>0);return a.length&&Math.max(...a)/Math.min(...a)<1.15?a[0]:0},R=(x,d=0)=>+(+x).toFixed(d);
const POL=wd('politician'),F={},born=(n,w)=>table(new Map([...fact(n)].filter(([k])=>!POL.has(k))),[year,land(wd(w))]);
{const p=fact('footballer_pos'),c=x=>/حارس/.test(x)?'حارس مرمى':/دفاع|ظهير|مدافع/.test(x)&&!/وسط/.test(x)?'مدافع':/^(مهاجم|رأس حربة|قلب هجوم|مهاجم ثاني)/.test(x)?'مهاجم':/وسط/.test(x)?'وسط':'؟';
 F.fb=table(new Map([...fact('footballer_born')].filter(([k])=>!POL.has(k))),[year,land(wd('footballer')),k=>{const e=p.get(k);if(!e)return'';const s=new Set(e.v.split('|').map(c));return s.size===1&&!s.has('؟')?[...s][0]:''}])}
F.bb=born('basketball_born','basketball');F.tn=born('tennis_born','tennis');
{const J=[['actor','ممثل'],['singer','مغني'],['writer','كاتب'],['scientist','عالم'],['painter','رسّام']],M=J.map(([f,n])=>[wd(f),n]),all=new Map();for(const [f] of J)for(const [k,e] of fact(f+'_born'))all.set(k,e);const land1=wd('actor','singer','writer','scientist','painter'),pol=wd('politician');
 F.ppl=table(all,[year,land(land1),(k,e)=>{const s=M.filter(([m])=>m.has(k));return s.length===1&&!pol.has(k)&&e.n>=60?s[0][1]:''}]).filter(x=>x[1]>0)}
const other=(m)=>(k,e)=>{const v=fix(one(m)(k));return v&&ok(v)&&!leak(e.l,v)?v:''};
F.film=table(fact('film_year'),[year,other(wd('filmdir')),land(wd('filmc'))]);F.tv=table(fact('tv_year'),[year,land(wd('tv'))]);
F.game=table(fact('game_year'),[year,other(wd('game'))]);F.book=table(fact('book_year'),[year,other(wd('book'))]);F.paint=table(fact('painting_year'),[year,other(wd('painting'))]);
F.comp=table(fact('company_year'),[year,land(wd('company'))]).map(x=>[x[0].replace(/^شركة /,''),...x.slice(1)]);F.uni=table(fact('university_year'),[year,land(wd('university'))]);
F.club=table(fact('club_year'),[year,land(wd('club')),other(wd('clubstadium'))]);F.stad=table(fact('stadium_cap'),[(k,e)=>+e.v>=10000&&+e.v<150000?+e.v:'',land(wd('stadium'))]).filter(x=>!/كولوسيوم/.test(x[0]));
F.air=table(fact('airport_code'),[(k,e)=>/^[A-Z]{3}$/.test(e.v)?e.v:'',land(wd('airport'))]);
{const g=fact('city_geo'),ll=k=>{const m=g.get(k)?.v.match(/Point\(([-\d.]+) ([-\d.]+)\)/);return m?[+m[2],+m[1]]:null};F.city=table(fact('city_pop'),[(k,e)=>+e.v>1000?Math.round(+e.v/1000):'',land(wd('city','townbig')),k=>ll(k)?R(ll(k)[0],1):'',k=>ll(k)?R(ll(k)[1],1):''])}
{const a=fact('mountain_h'),b=fact('volcano_h');F.mount=table(new Map([...a,...b]),[(k,e)=>+e.v>=300&&+e.v<8900?Math.round(+e.v):'',land(wd('mountain','volcano'))])}
F.river=table(fact('river_len'),[(k,e)=>{const v=near(e.v);return v>=50000&&v<7e6?Math.round(v/1000):''},land(wd('river'))]);
F.lake=table(fact('lake_area'),[(k,e)=>{const v=near(e.v);return v>=1e7?Math.round(v/1e6):''},land(wd('lake'))]);F.isl=table(fact('island_area'),[(k,e)=>{const v=near(e.v);return v>=1e7?Math.round(v/1e6):''},land(wd('island'))]);
F.tower=table(fact('tower_h'),[(k,e)=>+e.v>=80&&+e.v<830?Math.round(+e.v):'',(k,e)=>'']);
{const a=fact('country_area'),p=fact('country_pop'),g=fact('country_geo'),c=fact('country_cont'),m=fact('country_money'),d=fact('country_gdp'),o=[];
 for(const [k,e] of a){const n=co(e.l);if(!n||/المملكة الهولندية/.test(e.l))continue;const q=g.get(k)?.v.match(/Point\(([-\d.]+) ([-\d.]+)\)/),ct=(c.get(k)?.v||'').split('|'),mo=(m.get(k)?.v||'').split('|');
  o.push([e.n,n,Math.round(+e.v/1e6),R(+(p.get(k)?.v||0)/1e6,2),CAP.get(n)||'',ct.length===1?ct[0].replace('أوقيانوسيا','أوقيانوسيا'):'',mo.length===1&&!leak(mo[0],n)?mo[0]:'',R(+(d.get(k)?.v||0)/1e9,0),q?R(+q[2],1):'',q?R(+q[1],1):'',mo.length===1?mo[0]:''])}
 F.ctry=o.sort((x,y)=>y[0]-x[0]).map(x=>x.slice(1))}
{const s=new Map(csv('wd/element.csv').map(r=>[id(r[0]),r[3]]));F.elem=table(fact('element_num'),[(k,e)=>+e.v<=118?+e.v:'',k=>/^[A-Z][a-z]?$/.test(s.get(k)||'')?s.get(k):'']).filter(x=>x[1]&&x[2])}
F.moon=table(fact('moon_r'),[(k,e)=>+e.v>=20000?Math.round(+e.v*2/1000):'']);
{const g=fact('saudi_geo');F.sa=table(fact('saudi_pop'),[(k,e)=>+e.v>=5000?Math.round(+e.v/1000):'',k=>{const m=g.get(k)?.v.match(/Point\(([-\d.]+) ([-\d.]+)\)/);return m?R(+m[2],2):''},k=>{const m=g.get(k)?.v.match(/Point\(([-\d.]+) ([-\d.]+)\)/);return m?R(+m[1],2):''}]).filter(x=>!/^منطقة/.test(x[0]))}
// أماكن ومعالم للسؤال العكسي بس: الاسم وبلده
const place=(cap,...f)=>table(wd(...f),[land(wd(...f))]).slice(0,cap);F.sight=place(1500,'museum','castle','mosque');F.town=place(2500,'city','townbig');
F.fb2=table(new Map([...wd('footballer')].filter(([k])=>!POL.has(k))),[land(wd('footballer'))]).slice(0,3000);
let out='// مولّد من tools/bank-builder/facts-build.mjs، المصدر: ويكي بيانات. لا تعدّله باليد\nexport const F={\n';for(const k in F)out+=k+':'+JSON.stringify(F[k]).replace(/\],\[/g,'],\n[').replace(/""/g,"''")+',\n';fs.writeFileSync(path.join(D,'../../src/facts.js'),out+'};\n');
for(const k in F)console.log(k,F[k].length,JSON.stringify(F[k][0]),JSON.stringify(F[k].at(-1)));console.log('KB',(out.length/1024)|0,'sa',F.sa.map(x=>x[0]).join('،'));console.log(F.ctry.map(x=>x[0]+':'+x[5]).join(' '));
