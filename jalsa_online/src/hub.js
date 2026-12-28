// يربط اتصالات الجلسة بمحرك اللعبة
import {createRoom} from './room.js';

const MAX_SOCKETS=40,MAX_LEN=16000,DEAD_AFTER=16000;

export class Hub{
 constructor({data,store,url,pack,onEmpty,shop,shopAsk}){
  this.socks=new Set();this.timer=null;this.onEmpty=onEmpty;
  this.room=createRoom({data,store,url,pack,shop,shopAsk,tvs:()=>[...this.socks].filter(c=>c.role==='tv').length,
   send:(key,v)=>{for(const c of this.socks)if(c.role==='p'&&c.key===key)this.put(c,JSON.stringify(v))},
   sendTv:v=>{for(const c of this.socks)if(c.role==='tv')this.put(c,JSON.stringify({...v,ctl:c.ctl?1:0}))}});
 }
 put(c,m){try{c.ws.send(m)}catch{}}
 attach(ws,role,key){
  if(this.socks.size>=MAX_SOCKETS){ws.close(1013,'full');return}
  // نفس الجهاز فتح صفحة ثانية: القديمة توقف
  for(const c of [...this.socks])if(c.role===role&&c.key===key){this.put(c,'!bye');this.drop(c,true)}
  const c={ws,role,key,seen:Date.now(),win:0,n:0,ctl:role==='tv'&&this.room.claim(key)};
  this.socks.add(c);
  ws.addEventListener('message',e=>this.on(c,e.data));
  ws.addEventListener('close',()=>this.drop(c));
  ws.addEventListener('error',()=>this.drop(c));
  if(!this.timer)this.timer=setInterval(()=>this.tick(),200);
  role==='tv'?this.room.refresh():this.room.open(key);
 }
 on(c,m){
  if(!this.socks.has(c)||typeof m!=='string'||m.length>MAX_LEN)return;
  const now=Date.now();c.seen=now;
  if(now-c.win>1000){c.win=now;c.n=0}
  if(++c.n>30)return;
  if(m==='.')return this.put(c,'.');
  let d;try{d=JSON.parse(m)}catch{return}
  try{if(c.role==='p')this.room.msg(c.key,d);else if(c.ctl)this.room.tvMsg(d)}catch(e){console.error('game',e)}
 }
 drop(c,quiet){
  if(!this.socks.delete(c))return;
  try{c.ws.close(1000,'bye')}catch{}
  if(!quiet)c.role==='p'?this.room.close(c.key):this.room.refresh();
  if(!this.socks.size){clearInterval(this.timer);this.timer=null;this.onEmpty?.()}
 }
 tick(){
  const now=Date.now();for(const c of [...this.socks])if(now-c.seen>DEAD_AFTER)this.drop(c);
  try{this.room.beat()}catch(e){console.error('beat',e)}
 }
}
