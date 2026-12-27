// اتصال مشترك بين الجوال والشاشة: يرجع يتصل لحاله، وما يضيّع ضغطة وقت الانقطاع القصير
function Net({role,store='',onData,onUp,onDown,onStop}){
 const get=k=>{try{return localStorage.getItem(k)}catch{return null}},code=location.pathname.split('/').pop(),name=(role==='tv'?'tvid':'jid')+store;
 let key=get(name);
 if(!/^[0-9a-f]{24}$/.test(key||'')){key=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');try{localStorage.setItem(name,key)}catch{}}
 let ws,heard=0,stop=false,retry,wait=500,lost,q=[];
 const down=()=>{if(!lost&&!stop)lost=setTimeout(()=>onDown?.(),2500)};
 function link(){
  if(stop)return;clearTimeout(retry);const old=ws;heard=Date.now();
  const me=ws=new WebSocket(location.origin.replace('http','ws')+`/ws/${code}?role=${role}&key=${key}`);
  try{old?.close()}catch{}
  me.onmessage=e=>{if(me!==ws)return;heard=Date.now();wait=500;clearTimeout(lost);lost=null;onUp?.();
   if(e.data==='.')return;
   if(e.data==='!bye'||e.data==='!none'){stop=true;return onStop(e.data)}
   onData(JSON.parse(e.data))};
  me.onopen=()=>{if(me!==ws)return;const n=Date.now();q.splice(0).forEach(([t,m])=>n-t<4000&&me.send(m))};
  me.onclose=()=>{if(me!==ws||stop)return;down();retry=setTimeout(link,wait);wait=Math.min(5000,wait*1.7)};
 }
 link();
 setInterval(()=>{if(stop)return;if(ws.readyState===1)ws.send('.');if(Date.now()-heard>13000){down();link()}},4000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!stop&&(ws.readyState!==1||Date.now()-heard>6000))link()});
 // نخلي الشاشة ما تطفي وقت اللعب
 const awake=()=>{if(!document.hidden)navigator.wakeLock?.request('screen').catch(()=>{})};
 document.addEventListener('visibilitychange',awake);addEventListener('pointerdown',awake,{once:true});
 return{code,send:o=>{const m=JSON.stringify(o);ws.readyState===1?ws.send(m):q.push([Date.now(),m])}};
}
