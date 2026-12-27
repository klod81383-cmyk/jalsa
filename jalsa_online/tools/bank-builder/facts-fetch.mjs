// يسحب الأرقام والسنين من ويكي بيانات لمحرك الأسئلة: node facts-fetch.mjs [names]
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.join(path.dirname(fileURLToPath(import.meta.url)),'facts');fs.mkdirSync(D,{recursive:true});
const only=process.argv[2]?.split(','),occ=q=>`?e wdt:P106 wd:${q}.`,is=(...q)=>`VALUES ?o {${q.map(x=>'wd:'+x).join(' ')}} ?e wdt:P31 ?o.`;
const born='?e wdt:P569 ?d. BIND(YEAR(?d) AS ?v)',made='?e wdt:P571 ?d. BIND(YEAR(?d) AS ?v)',out='?e wdt:P577 ?d. BIND(YEAR(?d) AS ?v)',norm=p=>`?e p:${p}/psn:${p}/wikibase:quantityAmount ?v.`,lab=p=>`?e wdt:${p} ?x. ?x rdfs:label ?v. FILTER(LANG(?v)='ar')`;
const geo='?e wdt:P625 ?v.';
// [الاسم، مين، أقل شهرة، المعلومة، التجميع]
const Q=[
['footballer_born',occ('Q937857'),45,born,'MIN'],['footballer_pos',occ('Q937857'),45,lab('P413'),'ALL'],
['basketball_born',occ('Q3665646'),25,born,'MIN'],['tennis_born',occ('Q10833314'),30,born,'MIN'],
['actor_born',occ('Q33999'),75,born,'MIN'],['singer_born',occ('Q177220'),70,born,'MIN'],['writer_born',occ('Q36180'),85,born,'MIN'],
['scientist_born','VALUES ?o {wd:Q169470 wd:Q593644 wd:Q170790 wd:Q864503 wd:Q11063} ?e wdt:P106 ?o.',65,born,'MIN'],['painter_born',occ('Q1028181'),60,born,'MIN'],
['film_year',is('Q11424'),45,out,'MIN'],['tv_year',is('Q5398426'),30,'?e wdt:P580 ?d. BIND(YEAR(?d) AS ?v)','MIN'],['game_year',is('Q7889'),25,out,'MIN'],
['book_year',is('Q7725634','Q571','Q8261','Q47461344'),28,out,'MIN'],['painting_year',is('Q3305213'),14,made,'MIN'],
['company_year',is('Q4830453','Q891723','Q6881511','Q783794'),35,made,'MIN'],['university_year',is('Q3918','Q875538'),35,made,'MIN'],['club_year',is('Q476028'),35,made,'MIN'],
['stadium_cap',is('Q483110','Q1154710'),18,'?e wdt:P1083 ?v.','MAX'],['airport_code',is('Q1248784','Q644371','Q94993988'),25,'?e wdt:P238 ?v.','ALL'],
['city_pop',is('Q515','Q1549591','Q1637706','Q200250'),85,'?e wdt:P1082 ?v.','MAX'],['city_geo',is('Q515','Q1549591','Q1637706','Q200250'),85,geo,'SAMPLE'],
['mountain_h',is('Q8502'),22,norm('P2044'),'MAX'],['volcano_h',is('Q8072'),25,norm('P2044'),'MAX'],['river_len',is('Q4022'),35,norm('P2043'),'ALL'],['lake_area',is('Q23397'),25,norm('P2046'),'ALL'],['island_area',is('Q23442'),35,norm('P2046'),'ALL'],
['tower_h',is('Q11303','Q12518','Q18142'),18,norm('P2048'),'MAX'],
['country_area',is('Q3624078'),120,norm('P2046'),'MAX'],['country_pop',is('Q3624078'),120,'?e wdt:P1082 ?v.','MAX'],['country_cap',is('Q3624078'),120,lab('P36'),'ALL'],['country_geo',is('Q3624078'),120,'?e wdt:P36 ?k. ?k wdt:P625 ?v.','SAMPLE'],['country_cont',is('Q3624078'),120,lab('P30'),'ALL'],['country_money',is('Q3624078'),120,lab('P38'),'ALL'],['country_gdp',is('Q3624078'),120,'?e wdt:P2131 ?v.','MAX'],['country_nb',is('Q3624078'),120,'?e wdt:P47 ?x. ?x wdt:P31 wd:Q3624078; rdfs:label ?v. FILTER(LANG(?v)=\'ar\')','ALL'],
['element_num',is('Q11344'),30,'?e wdt:P1086 ?v.','MIN'],
['saudi_pop','?e wdt:P17 wd:Q851; wdt:P1082 ?zz.',12,'?e wdt:P1082 ?v.','MAX'],['saudi_geo','?e wdt:P17 wd:Q851; wdt:P1082 ?zz.',12,geo,'SAMPLE'],
['moon_r',is('Q2537','Q1086783'),30,norm('P2120'),'MAX'],
];
const W=ms=>new Promise(r=>setTimeout(r,ms));
async function one([n,p,k,v,agg]){const f=path.join(D,n+'.csv');if(fs.existsSync(f))return;
 const sel=agg==='ALL'?'(GROUP_CONCAT(DISTINCT STR(?v);separator="|") AS ?val)':`(${agg}(?v) AS ?val)`;
 const q=`SELECT ?e ?l ?n ${sel} WHERE { hint:Query hint:optimizer "None". { SELECT DISTINCT ?e ?n WHERE { hint:SubQuery hint:optimizer "None". ${p} ?e wikibase:sitelinks ?n. FILTER(?n>=${k}) } } ?e rdfs:label ?l. FILTER(LANG(?l)='ar') ${v} } GROUP BY ?e ?l ?n`;
 for(let t=1;t<=3;t++){const s=Date.now();try{const r=await fetch('https://query.wikidata.org/sparql',{method:'POST',body:new URLSearchParams({query:q}),headers:{Accept:'text/csv','User-Agent':'party-quiz-builder/1.0'},signal:AbortSignal.timeout(70000)});
   const x=await r.text();if(!r.ok||/TimeoutException|java\.util/.test(x)){const a=+r.headers.get('retry-after');if(a>60)throw Error('blocked '+a);await W((a||4)*1000+500);throw Error('http '+r.status)}
   fs.writeFileSync(f,x);console.log(n,x.split('\n').length-2,'rows',((Date.now()-s)/1000).toFixed(0)+'s');return}catch(e){console.log(n,'try',t,String(e.message).slice(0,60));if(/blocked/.test(e.message))return;await W(2000)}}}
const L=Q.filter(x=>!only||only.includes(x[0]));await Promise.all([0,1,2,3].map(async()=>{while(L.length){await one(L.shift());await W(400)}}));console.log('finished');
