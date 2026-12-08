/* ---------- sound: everything is synthesised, only the spoken lines are files ---------- */
let AC=null,master=null,sBus=null,mBus=null,vBus=null,noiseBuf=null;
function initAudio(){
  if(AC){if(AC.state!=='running')AC.resume().catch(()=>{});return;}
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)(ANDROID?{latencyHint:.08}:undefined);   // Android: a larger buffer against crackling
    const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.connect(AC.destination);
    master=AC.createGain();master.gain.value=.9;master.connect(comp);
    sBus=AC.createGain();sBus.gain.value=1;sBus.connect(master);
    mBus=AC.createGain();mBus.gain.value=.55;mBus.connect(master);
    vBus=AC.createGain();vBus.gain.value=1.5;vBus.connect(master);
    noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    if(AC.state!=='running')AC.resume().catch(()=>{});
  }catch(e){AC=null;}
}
function tone(f,d,type,vol,when,f2,bus){
  if(!AC)return;const t=AC.currentTime+(when||0),o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.2,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(bus||sBus);o.start(t);o.stop(t+d+.02);
}
function noise(d,vol,freq,q,when,type,f2,bus){
  if(!AC)return;const t=AC.currentTime+(when||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noiseBuf;s.loop=true;f.type=type||'bandpass';f.frequency.setValueAtTime(freq||1000,t);if(f2)f.frequency.exponentialRampToValueAtTime(f2,t+d);f.Q.value=q||1;
  g.gain.setValueAtTime(vol||.1,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(f);f.connect(g);g.connect(bus||sBus);s.start(t,Math.random()*.5);s.stop(t+d+.02);
}
const SFX={
  catch(n){const f=523*Math.pow(2,Math.min(n||0,14)/12);tone(f,.12,'triangle',.22);tone(f*1.5,.16,'triangle',.18,.06);},
  gold(){[784,988,1175,1568].forEach((f,i)=>tone(f,.2,'triangle',.16,i*.055));noise(.3,.05,7000,2,0,'highpass');},
  heart(){tone(523,.18,'sine',.25);tone(784,.3,'sine',.22,.12);},
  pow(){tone(260,.35,'sawtooth',.07,0,1300);[880,1109,1319,1760].forEach((f,i)=>tone(f,.25,'triangle',.14,.12+i*.05));},
  scr(){noise(.32,.3,260,1.2,0,'lowpass',90);tone(210,.26,'sine',.28,0,70);noise(.1,.1,1800,2,.02);},
  splat(){noise(.12,.1,380,1.5,0,'lowpass');},
  miss(){noise(.14,.05,1400,1);},
  squawk(){const o=(w,f,d)=>{tone(f,d,'sawtooth',.07,w,f*1.5);tone(f*2,d,'square',.025,w,f*2.6);};o(0,420,.07);o(.1,420,.07);o(.2,430,.07);o(.32,520,.2);},
  caw(){[[0,520,.1,560],[.12,640,.1,700],[.24,640,.09,700],[.35,820,.16,880],[.52,880,.42,500]].forEach(q=>{tone(q[1],q[2],'sawtooth',.08,q[0],q[3]);tone(q[1]*2,q[2],'square',.02,q[0],q[3]*2);});},
  boing(){tone(200,.3,'sine',.25,0,620);tone(620,.2,'sine',.12,.14,300);},
  win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.4,'triangle',.2,i*.1));[523,659,784].forEach(f=>tone(f*2,.9,'sine',.1,.55));noise(.6,.05,8000,1,.5,'highpass');},
  lose(){[392,330,262].forEach((f,i)=>tone(f,.38,'triangle',.2,i*.2,f*.94));},
  ui(){tone(880,.07,'triangle',.14);},
  fever(){for(let i=0;i<10;i++)tone(523*Math.pow(2,i*2/12),.12,'square',.07,i*.045);},
  whoosh(){noise(.5,.14,400,1.5,0,'bandpass',2600);},
  star(i){tone(880*Math.pow(2,(i||0)*4/12),.4,'triangle',.22);noise(.25,.05,9000,1,0,'highpass');},
  rip(){tone(120,.35,'sine',.35,0,45);noise(.5,.25,900,.7,0,'lowpass',200);[0,.12,.21,.33].forEach(w=>noise(.08,.12,2600,2,w));},
  bells(){for(let i=0;i<4;i++)tone(2500,.07,'sine',.12,i*.11,3300);},
  hoho(){[0,.24].forEach(w=>{tone(260,.16,'sine',.22,w,640);tone(640,.1,'triangle',.08,w+.1,420);});},
  thud(){tone(110,.2,'sine',.3,0,50);noise(.15,.1,300,1,0,'lowpass');},
  pop(){tone(700,.08,'sine',.2,0,1400);}
};
function sfx(n,a){if(!AC||!SAVE.sound||AC.state!=='running')return;try{SFX[n](a);}catch(e){}}

/* ---------- music: three public-domain tunes on a small step sequencer ---------- */
const NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=s=>{const m=s.match(/^([A-G])(#?)(\d)$/);return 12*(+m[3]+1)+NOTE[m[1]]+(m[2]?1:0);};
const mf=m=>440*Math.pow(2,(m-69)/12);
function track(e,bar,mel,roots,style,up){
  const ev=[];let st=0;for(const w of mel.split(/[\s|]+/).filter(Boolean)){const [n,l]=w.split(':');if(n!=='R')ev[st]=[midi(n)+(up||0),+l];st+=+l;}
  return {e,bar,ev,len:st,roots:roots.trim().split(/\s+/).map(r=>midi(r+'2')),style};
}
/* game: "Alle Vögel sind schon da" (one root per half bar); title: "Kuckuck, Kuckuck, ruft's aus dem Wald"; films: after Grieg's "Morning Mood" */
const AV_A='C4:3 E4:1 G4:2 C5:2 | A4:2 C5:1 A4:1 G4:4 | F4:3 G4:1 E4:2 C4:2 | D4:4 C4:4 | ';
const AV_B='G4:2 G4:2 F4:2 F4:2 | E4:2 G4:1 E4:1 D4:4 | ';
const KU_A='G4:1 E4:1 R:1 | G4:1 E4:1 R:1 | ';
const MM_A='G4:1 E4:1 D4:1 C4:1 D4:1 E4:1 | G4:1 E4:1 D4:1 C4:1 D4:1 E4:1 | G4:1 E4:1 G4:1 A4:1 E4:1 A4:1 | G4:1 E4:1 D4:1 C4:3 | ';
const TRACKS={
  game:track(.2,4,AV_A+AV_B+AV_B+AV_A,
    'C C F C F C G C  C G C G C G C G  C C F C F C G C','game',12),
  title:track(.36,3,
    KU_A+'D4:1 C4:1 D4:1 | C4:2 R:1 | D4:1 D4:1 E4:1 | F4:2 D4:1 | E4:1 E4:1 F4:1 | G4:2 E4:1 | '+KU_A+'F4:1 E4:1 D4:1 | C4:2 R:1',
    'C C G C G G C C C C G C','title',12),
  movie:track(.3,6,
    MM_A+MM_A+'E4:1 G4:1 E4:1 D4:1 C4:1 D4:1 | E4:3 G4:3 | A4:1 G4:1 E4:1 D4:1 C4:1 D4:1 | C4:6',
    'C C F C C C F C C C F C','movie',12)
};
const MUS={name:'',step:0,next:0,want:'title',fast:1,duck:1};
function bell(m,t,d,v){const f=mf(m),o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),dd=Math.max(.35,d*1.15);
  o.type='triangle';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*3;const g2=AC.createGain();g2.gain.value=.22;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dd);
  o.connect(g);o2.connect(g2);g2.connect(g);g.connect(mBus);o.start(t);o2.start(t);o.stop(t+dd+.02);o2.stop(t+dd+.02);}
function pad(root,t,d,v){for(const k of [12,16,19,24]){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=mf(root+12+k);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.12);g.gain.setValueAtTime(v,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(mBus);o.start(t);o.stop(t+d+.02);}}
function bassN(m,t,d,v){const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=mf(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(mBus);o.start(t);o.stop(t+d+.02);}
function music(){
  if(!AC||AC.state!=='running')return;
  const now=AC.currentTime;
  mBus.gain.setTargetAtTime((SAVE.music?.55:0)*MUS.duck,now,.15);
  if(MUS.want!==MUS.name){MUS.name=MUS.want;MUS.step=0;MUS.next=now+.15;}
  const tr=TRACKS[MUS.name];if(!tr)return;
  if(MUS.next<now)MUS.next=now+.05;
  while(MUS.next<now+.3){
    const s=MUS.step%tr.len,e=tr.e/MUS.fast,t=MUS.next,inBar=s%tr.bar,root=tr.roots[(s/tr.bar|0)%tr.roots.length];
    if(SAVE.music){
      const n=tr.ev[s];if(n)bell(n[0],t,n[1]*e,tr.style==='movie'?.15:.2);
      if(tr.style==='movie'){if(inBar===0){pad(root,t,tr.bar*e,.035);bassN(root,t,tr.bar*e*.9,.14);}}
      else{
        if(inBar===0)pad(root,t,tr.bar*e,.022);
        if(inBar%4===0)bassN(root+(inBar===4?7:0),t,e*1.8,.2);else if(inBar%4===2)bassN(root+12,t,e*.9,.09);
        if(tr.style==='game'){
          if(inBar%2===0)noise(.05,.035,7800,3,t-now,'highpass',0,mBus);
          if(inBar%4===0){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g);g.connect(mBus);o.start(t);o.stop(t+.16);}
          if(inBar%4===2)noise(.07,.05,2400,1,t-now,'bandpass',0,mBus);
        }else if(inBar%4===0)noise(.06,.03,7800,3,t-now,'highpass',0,mBus);
      }
    }
    MUS.next+=e;MUS.step++;
  }
}

/* ---------- voice: one small mp3 per line (voice/<lang>/<id>.mp3) ---------- */
const VO={cur:null,q:[],n:0,cache:{},kept:false,
  load(id){const c=VO.cache;if(!c[id])c[id]=fetch('voice/'+LANG+'/'+id+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject(0)).then(b=>new Promise((res,rej)=>AC.decodeAudioData(b,res,rej))).catch(()=>{delete c[id];return null;});return c[id];},
  duck(){MUS.duck=VO.n>0?.38:1;},
  /* how: 0 replaces what is being said, 1 waits its turn, 2 speaks on top (short shouts) */
  say(id,how){
    if(!SAVE.voice||!AC||!VT[id])return;
    if(how===1&&VO.cur){VO.q.push(id);return;}
    if(!how)VO.stop();
    const me={};if(how!==2)VO.cur=me;
    const next=()=>{if(VO.cur===me){VO.cur=null;if(VO.q.length)VO.say(VO.q.shift(),1);}};
    VO.load(id).then(buf=>{
      if(how!==2&&VO.cur!==me)return;
      if(!buf||!SAVE.voice){next();return;}
      const src=AC.createBufferSource();src.buffer=buf;src.connect(vBus);src.start();VO.n++;VO.duck();
      if(how!==2)me.src=src;
      src.onended=()=>{VO.n=Math.max(0,VO.n-1);VO.duck();next();};
    });
  },
  stop(){VO.q.length=0;const c=VO.cur;VO.cur=null;if(c&&c.src){try{c.src.onended=null;c.src.stop();}catch(e){}VO.n=Math.max(0,VO.n-1);}VO.duck();},
  pre(ids){if(SAVE.voice&&AC)for(const i of ids)VO.load(i);},
  /* saves every line of this language for offline play, one after the other in the background */
  keep(){if(!SAVE.voice||VO.kept||!window.caches||navigator.onLine===false||location.protocol==='file:')return;VO.kept=true;
    (async()=>{let c;try{c=await caches.open('bunnycatch-assets');}catch(e){VO.kept=false;return;}
      for(const id in VT){const u='voice/'+LANG+'/'+id+'.mp3';try{if(await c.match(u))continue;const r=await fetch(u);if(r.ok)await c.put(u,r);}catch(e){VO.kept=false;}}})();}
};
setTimeout(()=>VO.keep(),6000);window.addEventListener('online',()=>VO.keep());
