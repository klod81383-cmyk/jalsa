import {createRoom} from '../../src/room.js';
const pack=async()=>{throw Error('x')},say=(n,x)=>console.log(x?'ok  ':'FAIL',n);let tv='',ph={};
for(const on of [true,false]){let asked=[];const r=createRoom({send:(k,v)=>{if(v.k)ph[k]=v},sendTv:v=>{if(v.html)tv=v},store(){},data:{screen:1},url:'https://x/1',pack,shop:{on,url:'',plans:[]},shopAsk:async(p,d)=>{asked.push(p);return p==='/redeem'?{ok:1,t:'six'}:{old:false}}});
const w=()=>new Promise(s=>setTimeout(s,5)),q=()=>r.peek();for(const k of 'abcd')r.msg(k,{join:k+k,dev:k.repeat(20)});await w();r.menu();await w();
if(on){r.msg('a',{k:q().cur.k,a:'pay'});await w();r.msg('b',{k:q().cur.k,a:'text',x:'SIXSIXSIXSIX'});await w()}
else{const i=q().cur.next.findIndex(n=>n[0]==='تحدي 6 ألعاب');q().cur.next[i][1]();await w()}
q().cur.next[1][1]();await w();q().cur.next[0][1]();await w();const S=q().S;say(on+' started',S.ch?.L.length===6&&!!S.ch.pay===on);
for(const i of [...S.ch.L].slice(0,5))S.ch.done.push(i);S.sides[0].score=300;r.menu();await w();say(on+' one left',tv.html.includes('باقي 1'));
S.ch.done.push(S.ch.L[5]);r.menu();await w();say(on+' crowned',!S.ch&&tv.html.includes('بطل الجلسة'));
q().cur.next[1][1]();await w();say(on+' after',on?tv.html.includes('أول لعبة علينا'):tv.html.includes('data-game="0"'));if(!on)say('off: no device calls',!asked.length)}
process.exit()
