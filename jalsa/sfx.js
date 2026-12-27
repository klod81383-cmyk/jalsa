// أصوات جلّسة: كلها مولّدة بالكود، بدون ملفات صوت
const SFX=(()=>{
 let ac,out,muted=false,timer=null,kind=null,step=0,next=0,rate=1;
 const ctx=()=>{if(!ac){ac=new AudioContext();const c=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=.9;out.connect(c).connect(ac.destination)}if(ac.state==='suspended')ac.resume();return ac};
 const tone=(f,d,at=0,type='square',v=.12,to)=>{const a=ctx(),t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d)};
 let nb;const noise=(d,at=0,v=.2,f=1000,q=1,type='bandpass',rise=0)=>{const a=ctx(),t=a.currentTime+at;if(!nb){nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}const s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(rise?.001:v,t);if(rise)g.gain.exponentialRampToValueAtTime(v,t+rise);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(out);s.start(t);s.stop(t+d)};
 const kick=(at=0,v=.5)=>tone(150,.22,at,'sine',v,42),clap=(at=0,v=.25)=>noise(.13,at,v,1700,.8),hat=(at=0,v=.07)=>noise(.05,at,v,8000,1,'highpass');
 const crowd=(d=2.2,at=0,v=.28)=>{noise(d,at,v,900,.6,'bandpass',.3);noise(d,at,v*.6,2200,.8,'bandpass',.4);for(let i=0;i<9;i++)clap(at+.2+Math.random()*(d-.6),.12);for(let i=0;i<3;i++)tone(900+Math.random()*500,.4,at+.3+i*.35,'sine',.05,1900)};
 const fx={
  ok(){[523,659,784,1047].forEach((f,i)=>tone(f,.2,i*.08));clap(.32,.3);crowd(1.1,.2,.16)},
  bad(){[311,294,277].forEach((f,i)=>tone(f,.28,i*.28,'sawtooth',.14));tone(262,1,.84,'sawtooth',.16,190)},
  buzz(){[466,587,698].forEach(f=>tone(f,.6,0,'sawtooth',.1));kick(0,.6)},
  tick(){tone(1200,.05,0,'square',.09);kick(0,.25)},
  end(){tone(110,1.6,0,'triangle',.4,70);[220,331,467].forEach(f=>tone(f,1.4,0,'sine',.1))},
  win(){[[523,0],[523,.14],[523,.28],[698,.42],[880,.7],[784,.86],[1047,1]].forEach(([f,t])=>{tone(f,.34,t,'square',.11);tone(f/2,.34,t,'sawtooth',.07)});[0,.42,.7,1].forEach(t=>kick(t));crowd(2.8,.6,.32)},
  drum(){for(let i=0;i<34;i++)noise(.05,i*.065,.05+i*.006,350,1);kick(2.25,.7);noise(.7,2.25,.3,5000,.5,'highpass')},
  whoosh(){noise(.5,0,.3,1400,.6,'bandpass',.25)},
  night(){[330,392,330,247].forEach((f,i)=>tone(f,1,i*.5,'sine',.14));tone(82,3,0,'triangle',.25);tone(520,1.3,1.6,'sine',.06,820)},
  shot(){noise(.5,0,.8,500,.4,'lowpass');kick(0,.9);tone(196,1.6,.5,'triangle',.2);tone(233,1.6,.5,'triangle',.15)},
  cash(){tone(1319,.1,0,'square',.09);tone(1760,.5,.09,'square',.09);noise(.12,0,.15,6000,2)},
  laugh(){for(let i=0;i<7;i++)tone(420-i*22,.11,i*.15,'sawtooth',.11,300-i*14)}
 };
 const LOOPS={
  hype:{bpm:118,play(s,t){if(s%4===0)kick(t,.34);if(s%8===4)clap(t,.13);if(s%2)hat(t,.05);const b=[110,0,110,131,0,110,147,131][s%8];if(b)tone(b,.14,t,'sawtooth',.06)}},
  tense:{bpm:84,play(s,t){if(s%8===0)kick(t,.5);if(s%8===1)kick(t,.3);if(s%16===0)tone(73,1.7,t,'triangle',.14);if(s%16===8)tone(78,1.7,t,'triangle',.14);if(s%8===6)hat(t,.05)}}
 };
 const pump=()=>{if(!kind||!ac)return;if(next<ac.currentTime)next=ac.currentTime+.05;while(next<ac.currentTime+1.2){const l=LOOPS[kind];l.play(step++,next-ac.currentTime);next+=15/(l.bpm*rate)}};
 return{names:Object.keys(fx),
  play(n){if(!muted&&fx[n])try{fx[n]()}catch{}},
  loop(k){if(muted)k=null;if(k===kind)return;kind=k;clearInterval(timer);timer=null;if(!k)return;try{ctx()}catch{return}step=0;next=0;pump();timer=setInterval(pump,300)},
  rate(left){rate=left<.2?1.45:left<.45?1.2:1},
  mute(m){muted=m;if(m){this.loop(null);if(out)out.gain.value=0}else if(out)out.gain.value=.9},
  unlock(){try{ctx()}catch{}}}
})();
