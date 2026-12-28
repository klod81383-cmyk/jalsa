// مدخل الموقع على Cloudflare: يوزّع الصفحات، ويفتح لكل جلسة غرفة مستقلة
import {Hub} from './hub.js';
export {Shop} from './shop.js';

const DAY=24*60*60*1000;
const shop=(env,path,d)=>env.SHOP.get(env.SHOP.idFromName('shop')).fetch('https://shop'+path,d?{method:'POST',body:JSON.stringify(d)}:undefined);

export class Room{
 constructor(ctx,env){this.ctx=ctx;this.env=env;this.hub=null;ctx.blockConcurrencyWhile(async()=>{this.data=await ctx.storage.get('room')})}
 async fetch(req){
  const u=new URL(req.url);
  if(u.pathname==='/new'){
   if(this.data)return new Response('taken',{status:409});
   this.data={screen:u.searchParams.get('screen')==='1'};
   await this.ctx.storage.put('room',this.data);await this.ctx.storage.setAlarm(Date.now()+DAY);
   return new Response('ok');
  }
  const [client,server]=Object.values(new WebSocketPair());server.accept();
  if(!this.data){server.send('!none');server.close(1000,'none')}
  else{
   // إذا تعطّل المتجر تبقى الألعاب مفتوحة، ولا توقف الجلسة
   const cfg=this.hub?null:await shop(this.env,'/cfg').then(r=>r.json()).catch(()=>null),code=u.searchParams.get('url').split('/').pop();
   this.hub??=new Hub({data:this.data,shop:cfg,shopAsk:(path,d)=>shop(this.env,path,{...d,room:code}).then(r=>r.json()),url:u.searchParams.get('url'),
    pack:async n=>{const r=await this.env.ASSETS.fetch('https://assets/q/'+n+'.json');if(!r.ok)throw Error('pack '+n);return r.json()},
    store:d=>{this.data=d;this.ctx.storage.put('room',d)},
    // تنحذف الجلسة وأسماؤها بعد يوم من آخر واحد يطلع
    onEmpty:()=>this.ctx.storage.setAlarm(Date.now()+DAY)});
   this.hub.attach(server,u.searchParams.get('role'),u.searchParams.get('key'));
  }
  return new Response(null,{status:101,webSocket:client});
 }
 async alarm(){
  if(this.hub?.socks.size)return this.ctx.storage.setAlarm(Date.now()+DAY);
  this.hub=null;this.data=undefined;await this.ctx.storage.deleteAll();
 }
}

export default{
 async fetch(req,env){
  const u=new URL(req.url),room=code=>env.ROOMS.get(env.ROOMS.idFromName(code));
  if(u.pathname==='/new'){
   if(req.method!=='POST'||req.headers.get('Origin')!==u.origin)return new Response('no',{status:403});
   for(let i=0;i<5;i++){
    const code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
    const r=await room(code).fetch('https://room/new?screen='+(u.searchParams.get('screen')==='1'?1:0));
    if(r.ok)return Response.json({code});
   }
   return new Response('busy',{status:503});
  }
  if(u.pathname==='/api/owner'){
   if(req.method!=='POST'||req.headers.get('Origin')!==u.origin)return new Response('no',{status:403});
   let d;try{const t=await req.text();if(t.length>4000)throw 0;d=JSON.parse(t)}catch{return new Response('no',{status:400})}
   return shop(env,'/owner',d&&typeof d==='object'?d:{});
  }
  let m=u.pathname.match(/^\/ws\/(\d{6})$/);
  if(m){
   const role=u.searchParams.get('role'),key=u.searchParams.get('key')||'';
   if(req.headers.get('Upgrade')!=='websocket'||req.headers.get('Origin')!==u.origin||!['p','tv'].includes(role)||!/^[0-9a-f]{24}$/.test(key))return new Response('no',{status:400});
   const q=new URLSearchParams({role,key,url:u.origin+'/'+m[1]});
   return room(m[1]).fetch(new Request('https://room/ws?'+q,req));
  }
  if(/^\/\d{6}$/.test(u.pathname))return env.ASSETS.fetch(new URL('/play',u));
  if(/^\/tv\/\d{6}$/.test(u.pathname))return env.ASSETS.fetch(new URL('/tv',u));
  if(u.pathname.startsWith('/q/'))return new Response('no',{status:404}); // عشان ما أحد يشوف الأجوبة
  return env.ASSETS.fetch(req);
 }
};
