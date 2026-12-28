// البيع: رموز الشراء وإعدادات المتجر. كل شي ينحفظ في Cloudflare، وما فيه رمز مكتوب هنا.
// الألعاب المجانية لما يشتغل البيع (بأرقامها في GAMES): أسرع يد، ولا كلمة، صح ولا خرط
export const FREE=[0,1,10];
// بصمة مفتاح المالك وبصمة رمز اللعب حقه. البصمة ما ينعرف منها الرمز
const OWNER='f767e4c3e17b6e36a6eeb0c5001ef52d8a7a4e67f2bd288ca6cb442219114a3c',MINE='ef6c6a657e32adfb88ec1f3adf124cebe091a12b8abca23f88d50f5752761ae4';
const DAY=864e5,ABC='23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const norm=x=>String(x??'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,40);
const sha=async x=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x)))].map(b=>b.toString(16).padStart(2,'0')).join('');
// يتجاهل الأرقام الزايدة عشان كل حرف له نفس الفرصة
const make=()=>{let s='';while(s.length<12)for(const b of crypto.getRandomValues(new Uint8Array(16)))if(b<248&&s.length<12)s+=ABC[b%31];return s};
const link=x=>{try{const u=new URL(x);return u.protocol==='https:'?u.href.slice(0,300):''}catch{return''}};

export class Shop{
 constructor(ctx){this.st=ctx.storage}
 async cfg(){return{on:false,price:'',url:'',...await this.st.get('cfg')}}
 async fetch(req){
  const u=new URL(req.url),d=req.method==='POST'?await req.json():{};
  if(u.pathname==='/cfg')return Response.json(await this.cfg());
  if(u.pathname==='/redeem')return Response.json(await this.redeem(norm(d.code),d.room));
  return this.owner(d);
 }
 // باقة اليوم تبدأ من أول استخدام. وكل رمز له حد جلسات عشان ما ينتشر
 async redeem(code,room){
  if(code.length<12)return{err:'الرمز ناقص، تأكد منه.'};
  if(await sha(code)===MINE)return{ok:1,until:0};
  const c=await this.st.get('c:'+code),n=Date.now();
  if(!c||c.off)return{err:'الرمز غلط أو موقوف.'};
  if(c.end&&c.end<=n)return{err:'انتهت مدة هالرمز.'};
  if(c.t==='day'&&!c.end){c.start=n;c.end=n+DAY}
  c.r=(c.r||[]).filter(x=>n-x[1]<DAY);
  if(!c.r.some(x=>x[0]===room)){if(c.r.length>=5)return{err:'الرمز انفتح في 5 جلسات اليوم، وهذا حده.'};c.r.push([room,n])}
  c.start??=n;await this.st.put('c:'+code,c);return{ok:1,until:c.end||0};
 }
 async owner(d){
  if(await sha(norm(d.key))!==OWNER)return Response.json({err:'مفتاح المالك غلط'},{status:403});
  if(d.op==='set')await this.st.put('cfg',{on:!!d.on,price:String(d.price??'').trim().slice(0,30),url:link(d.url)});
  let made=[];
  if(d.op==='make'){const t=d.t==='life'?'life':'day',k=Math.max(1,Math.min(100,d.n|0)),at=Date.now(),o={};
   for(let i=0;i<k;i++){const c=make();made.push(c);o['c:'+c]={t,at,note:String(d.note??'').trim().slice(0,40)}}await this.st.put(o)}
  if(d.op==='off'){const k='c:'+norm(d.code),c=await this.st.get(k);if(c){c.off=!c.off;await this.st.put(k,c)}}
  const L=[...await this.st.list({prefix:'c:'})].map(([k,c])=>({code:k.slice(2),t:c.t,at:c.at,note:c.note,start:c.start||0,end:c.end||0,off:!!c.off})).sort((a,b)=>b.at-a.at);
  return Response.json({cfg:await this.cfg(),made,total:L.length,used:L.filter(c=>c.start).length,list:L.slice(0,300)});
 }
}
