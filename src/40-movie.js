/* ---------- the films: intro and ending, played in the engine ---------- */
const MOVIE=(()=>{
  const A={};let built=false,mg=null,name='',mt=0,shot=-1,done=null,D=null,skipT=0,subNow=-1,endT=0;
  const el={root:$('mv'),sub:$('mvSub'),title:$('mvTitle'),logo:$('mvLogo'),tsub:$('mvTSub'),skip:$('mvSkip'),fade:$('mvFade')};
  const look=new THREE.Vector3(),pos=new THREE.Vector3();
  function build(){
    built=true;mg=new THREE.Group();scene.add(mg);
    /* the rig: the egg cart, and the bunny pushing it from behind (both look along +x) */
    A.rig=new THREE.Group();mg.add(A.rig);
    A.cart=makeCart();A.cart.g.position.x=.9;A.rig.add(A.cart.g);
    A.bun=makeBunny({noSack:true});A.bun.g.position.set(-1.5,0,0);A.bun.g.rotation.y=PI/2;A.bun.g.scale.setScalar(.92);A.rig.add(A.bun.g);
    A.hens=[makeBird('chef'),makeBird('white'),makeBird('hen'),makeBird('roo')];A.hens[0].g.scale.setScalar(.75);   /* in the films Chef Cluck is a little smaller than as the boss */
    for(const b of A.hens){b.sy=.6*BIRD[b.type].s*b.g.scale.y;mg.add(b.g);}
    A.eggs=[];for(let i=0;i<18;i++){const g=makeEgg(i*4+1,i%6===5);mg.add(g);A.eggs.push({g,vx:rnd(-3,3),vy:rnd(3,8),vz:rnd(-2,2),r:rnd(-3,3),ph:rnd(6),x:rnd(-9,9),z:rnd(-5,1)});}
    A.choc=makeBigChoc();mg.add(A.choc);
  }
  const flap=(b,t,sp)=>{const f=Math.sin(t*(sp||10))*.8;b.wings[0].rotation.x=f;b.wings[1].rotation.x=-f;};
  /* roll 1 = the bunny hops along and the wheels turn */
  function rigAt(x,t,roll,shake){A.rig.visible=true;A.rig.position.set(x,0,0);A.bun.pose(.016,t,0,0);
    const h=roll?Math.abs(Math.sin(t*6)):0;A.bun.body.position.y+=h*.26;A.bun.legL.rotation.x=roll?Math.sin(t*6)*.6:0;A.bun.legR.rotation.x=-A.bun.legL.rotation.x;A.bun.hat.rotation.x=-.08-h*.3;
    for(const w of A.cart.wheels)w.rotation.z=-x/.45;
    A.cart.g.position.y=shake?Math.abs(Math.sin(t*40))*.05*shake:0;A.cart.g.rotation.z=shake?Math.sin(t*33)*.025*shake:0;}
  const hideAll=()=>{A.rig.visible=false;for(const b of A.hens){b.g.visible=false;b.pan.visible=true;}for(const q of A.eggs){q.g.visible=false;q.g.scale.setScalar(1);}A.choc.visible=false;bunny.g.visible=false;A.cart.top.visible=true;A.bun.g.rotation.y=PI/2;};
  function camSet(px,py,pz,lx,ly,lz){const k=Math.max(1,1.25/cam.aspect);look.set(lx,ly,lz);pos.set(px,py,pz).sub(look).multiplyScalar(k).add(look);cam.position.copy(pos);cam.lookAt(look);}
  const title=(a,b)=>{el.logo.innerHTML='';a.split('').forEach((ch,i)=>{const s=document.createElement('span');s.textContent=ch===' '?' ':ch;s.style.animationDelay=(i*.07)+'s';if(i>=6)s.className='g';el.logo.append(s);});el.tsub.textContent=b;el.title.style.opacity=1;};
  const rain=(u,t)=>{A.eggs.forEach((q,i)=>{q.g.visible=true;const y=((22+i*3.1-u*3.2)%22+22)%22;q.g.position.set(q.x,y+3,q.z-3);q.g.rotation.set(t*q.r*.5,t*q.r*.4,i);});};
  const stand=(b,x,z,hop,t,i)=>{b.g.visible=true;b.pan.visible=false;b.g.position.set(x,b.sy+(hop?Math.abs(Math.sin(t*8+i))*.5:0),z);};

  /* shots: [seconds, world, play(u,t,first)]; subs: [shot, from, to, line]. The German lines are longer, so those shots run longer. */
  const K=LANG==='de',t3=K?4.5:3.7,t6=K?7.3:5.2,d4=K?11.2:8.6,X1=-5+(K?9.2:7.4)*1.1,X2=X1+(K?7:6.4)*1.1;
  const DEF={
   intro:{shots:[
    [K?9.2:7.4,0,(u,t)=>{const x=-5+u*1.1;rigAt(x,t,1);camSet(x+3.2,2.7,11.5-u*.3,x+.4,1.7,0);}],
    [K?7:6.4,0,(u,t,f)=>{const x=X1+u*1.1;rigAt(x,t,1);if(f)sfx('squawk');
       A.hens.forEach((b,i)=>{const k=ss(0,5.4,u+i*.25);b.g.visible=true;b.g.position.set(lerp(x-13-i*2.5,x-2.6-i*1.5,k),lerp(13+i*1.4,4.1+(i%2)*.7+(i?0:.7),k)+Math.sin(t*3+i)*.25,lerp(-26+i*3,-.8+i*.5,k));b.g.rotation.set(0,0,0);flap(b,t+i,11);});
       camSet(x-6.5,3.8,12,x-1.5,3,0);}],
    [K?9.9:9.2,0,(u,t,f)=>{const x=X2,ang=ss(t3-.3,t3+.4,u);rigAt(x,t,0,u<t3-.3?.6:1.2);if(f)sfx('squawk');
       A.hens.forEach((b,i)=>{b.g.visible=true;const a=i*1.6+t*.5;b.g.position.set(x+.9+Math.cos(a)*2.3,4+Math.abs(Math.sin(t*7+i*1.3))*.45+(i?0:.7),Math.sin(a)*1.5);b.g.rotation.set(0,-a+PI,-.4);flap(b,t+i,14);});
       A.bun.g.rotation.y=PI/2-ang*1.1;A.bun.head.rotation.x=-.12-ang*.3;if(ang>.5)A.bun.body.position.y+=Math.abs(Math.sin(t*9))*.16;camSet(x+2.4,3.9,11.5,x+.3,3,0);}],
    [K?9:7,0,(u,t,f)=>{const x=X2;rigAt(x,t,0,u<.8?2:0);if(f){sfx('rip');VIEW.shake=.5;}A.cart.top.visible=false;A.cart.g.rotation.z=-ss(0,.35,u)*.42;A.bun.g.rotation.y=PI/2-1.1;A.bun.head.rotation.x=-.5;
       A.hens.forEach((b,i)=>{b.g.visible=true;b.g.position.set(x+.9+(i-1.5)*2.3+u*(i-1.5)*.6,4.2+u*(1.4+i*.3),(i-1.5)*1.2);b.g.rotation.set(0,i<2?PI:0,.3);flap(b,t+i,15);});
       const v=Math.max(0,u-.1),e=1-Math.exp(-v*1.4);A.eggs.forEach((q,i)=>{q.g.visible=u>.1;q.g.position.set(x+.9+q.vx*e*2.2+v*.3,1.7+q.vy*(.55*e+.42*v),q.vz*e*1.3);q.g.rotation.set(t*q.r,t*q.r*.7,i);});
       camSet(x+2.5-u*.3,3.4+u*.2,12.5,x+.2,2.8+u*.42,0);}],
    [d4,0,(u,t,f)=>{bunny.g.visible=true;bunny.g.position.set(0,0,0);bunny.g.rotation.y=.25;bunny.pose(.016,t,0,0);bunny.head.rotation.x=-.5+ss(t6-.5,t6+.1,u)*.4;
       if(u>t6&&!A.j){A.j=1;bunny.jump=1;sfx('hoho');}if(f)A.j=0;rain(u,t);
       camSet(2.6-u*.12,2.6,8.8,-.1,2.5+ss(0,6,u)*.5,0);}],
    [4.6,0,(u,t,f)=>{if(f){title('Bunny Catch',T.sub);sfx('win');}bunny.g.visible=true;bunny.pose(.016,t,0,0);rain(u+d4,t);
       const k=ss(0,3,u);camSet(lerp(1.7,0,k),lerp(2.6,VIEW.cy+1.7,k),lerp(8.8,VIEW.d,k),0,lerp(3,VIEW.cy,k),0);}]],
    subs:[[0,.6,K?8.8:6.9,'m0'],[1,.4,K?6.6:5.9,'m1'],[2,.3,t3-.3,'m2'],[2,t3,K?9.6:8.9,'m3'],[3,.5,K?8.6:6.6,'m4'],[4,.5,t6-.3,'m5'],[4,t6,d4-.3,'m6']]},
   ending:{shots:[
    [K?7:6.4,4,(u,t,f)=>{bunny.g.visible=true;bunny.g.position.set(-1,0,0);bunny.g.rotation.y=.2;bunny.pose(.016,t,0,0);if(f){bunny.jump=1;sfx('win');}if(u>2.6&&!A.j){A.j=1;bunny.jump=1;sfx('hoho');}if(f)A.j=0;
       if(Math.random()<.5)burst(-1+rnd(-3,3),rnd(2,6),rnd(-1,1),pick([0xffe26a,0xff7ad9,0x7ad9ff]),5,4,.5);camSet(1.6,3.1,10-u*.1,-.7,2.6,0);}],
    [5.6,4,(u,t)=>{bunny.g.visible=true;bunny.g.position.set(-1,0,0);bunny.g.rotation.y=.9;bunny.pose(.016,t,0,0);
       A.hens.forEach((b,i)=>{stand(b,3+i*1.35+(i?.5:0),i?-.8-i*.3:0);b.g.rotation.set(0,PI,-.28+Math.sin(t*2+i)*.04);b.wings[0].rotation.x=b.wings[1].rotation.x=0;});
       camSet(2.4+u*.1,2.5,8.4,3.3,1.5,0);}],
    [7,4,(u,t,f)=>{bunny.g.visible=true;bunny.g.position.set(-1,0,0);bunny.g.rotation.y=.9;bunny.pose(.016,t,0,0);if(f)A.j=0;
       const k=ss(2.6,4,u);A.choc.visible=u>2.4;A.choc.position.set(lerp(-.6,1.3,k),1.5+Math.sin(k*PI)*1.8-(k>=1?.75:0),.9);A.choc.rotation.z=Math.sin(t*5)*.12;A.choc.scale.setScalar(ss(2.4,2.8,u));
       if(k>=1&&!A.j){A.j=1;sfx('gold');burst(1.4,1.6,.9,0xffe26a,30,7,.6);}
       A.hens.forEach((b,i)=>{stand(b,3+i*1.35+(i?.5:0),i?-.8-i*.3:0,k>=1,t,i);b.g.rotation.set(0,PI,k>=1?.1:-.2);if(k>=1)flap(b,t+i,16);else b.wings[0].rotation.x=b.wings[1].rotation.x=0;});
       camSet(1.2,2.7,9.4-u*.12,1.4,1.9,0);}],
    [K?8.6:7,1,(u,t,f)=>{const x=-7+u*1.5;rigAt(x,t,1);if(f)sfx('squawk');
       A.hens.forEach((b,i)=>{b.g.visible=true;b.pan.visible=false;b.g.position.set(x+3.6+i*1.5,4.2+Math.sin(t*3+i)*.25+(i?0:1),i%2?1.3:-1.5);b.g.rotation.set(0,0,0);flap(b,t+i,11);});
       camSet(x+5.8,3.2,13.5,x+2.2,2.7,0);}],
    [7.2,0,(u,t)=>{const x=-15+u*4.2;
       A.hens.forEach((b,i)=>{b.g.visible=true;b.pan.visible=false;b.g.position.set(x+i*2.5,8.8+Math.sin(t*3+i)*.25+(i?0:.6),-5+(i%2?1.2:-1.2));b.g.rotation.set(0,0,0);flap(b,t+i,11);});
       A.eggs.forEach((q,i)=>{const s=(u*.9+i*.37)%3;q.g.visible=i<12&&s<2.25;q.g.position.set(x+(i%4)*2.5-s*1.3,7.8-s*s*1.5,-5+q.vz*.4);q.g.rotation.set(t*q.r,t,i);q.g.scale.setScalar(.9);
         if(q.g.visible&&Math.random()<.3){_c.set(0xffe26a);SPK.emit(q.g.position.x,q.g.position.y,q.g.position.z,0,.5,0,.6,.4,_c,0);}});
       camSet(0,3.4,17,x*.2,5.4,-5);}],
    [9,0,(u,t,f)=>{bunny.g.visible=true;bunny.g.position.set(0,0,0);bunny.g.rotation.y=.15;bunny.pose(.016,t,0,0);if(f)A.j=A.k=0;
       if(u>.6&&!A.j){A.j=1;bunny.jump=1;sfx('hoho');}if(u>4.6&&!A.k){A.k=1;bunny.jump=1;title(T.end,T.endSub);sfx('win');}
       [[4.2,-2.2],[-2.7,-1.2],[2.3,-1],[-4.3,-2]].forEach((q,i)=>{const b=A.hens[i];stand(b,q[0],q[1],true,t,i);b.g.rotation.set(0,-PI/2,0);flap(b,t+i,14);});
       if(Math.random()<.4)burst(rnd(-5,5),rnd(2,7),rnd(-2,1),pick([0xffe26a,0xff7ad9,0x7ad9ff,0x9aff9a]),5,4,.5);
       const c=ss(4,5.6,u);camSet(1.2-u*.05,2.8+c*1.4,9.6+c*2.9,.2,2.4+c*1.6,0);}]],
    subs:[[0,.5,K?6.4:5.6,'m7'],[1,.4,5.2,'m8'],[2,.4,5.8,'m9'],[3,.4,K?8.2:6.4,'m10'],[4,.5,6.5,'m11'],[5,.5,4.6,'m12']]}};
  function compile(k){const d=DEF[k];if(d.t0)return d;let t=0;d.t0=[];for(const s of d.shots){d.t0.push(t);t+=s[0];}d.dur=t;for(const s of d.subs){s[1]+=d.t0[s[0]];s[2]+=d.t0[s[0]];}return d;}
  const api={on:false,
    play(k,cb){
      if(!built)build();D=compile(k);name=k;mt=0;shot=-1;done=cb||null;subNow=-1;skipT=0;endT=0;api.on=true;
      G.on=false;clearLevel();$('hud').hidden=true;$('hint').hidden=true;$('banner').className='';hideAll();mg.visible=true;
      el.root.hidden=false;el.title.style.opacity=0;el.sub.style.opacity=0;el.skip.textContent=T.skip;el.skip.style.opacity=0;el.skip.style.pointerEvents='none';el.fade.style.opacity=1;
      MUS.want='movie';VO.stop();VO.pre(D.subs.map(s=>s[3]));
    },
    update(dt,t){
      if(endT>0){endT-=dt;el.fade.style.opacity=clamp(1-endT/.5,0,1);if(endT<=0)api.stop();return;}
      mt+=dt;if(mt>=D.dur){endT=.5;return;}
      let si=0;while(si<D.shots.length-1&&mt>=D.t0[si+1])si++;
      const first=si!==shot;if(first){shot=si;hideAll();setWorld(D.shots[si][1]);}
      const u=mt-D.t0[si],sh=D.shots[si];sh[2](u,t,first);
      const fa=Math.max(1-u/.45,si<D.shots.length-1?1-(sh[0]-u)/.3:0,0);el.fade.style.opacity=clamp(fa,0,1);
      let sb=-1;for(let i=0;i<D.subs.length;i++)if(mt>=D.subs[i][1]&&mt<D.subs[i][2]){sb=i;break;}
      if(sb!==subNow){subNow=sb;if(sb>=0){const id=D.subs[sb][3];el.sub.textContent=VT[id][0];el.sub.className=VT[id][1]==='bun'?'san':'';el.sub.style.opacity=1;VO.say(id,1);}else el.sub.style.opacity=0;}
      if(skipT>0){skipT-=dt;if(skipT<=0){el.skip.style.opacity=0;el.skip.style.pointerEvents='none';}}
    },
    seek(t){mt=t;},   /* for tests */
    tap(){if(!api.on)return;skipT=3;el.skip.style.opacity=1;el.skip.style.pointerEvents='auto';},
    stop(){if(!api.on)return;api.on=false;el.root.hidden=true;hideAll();mg.visible=false;bunny.g.visible=true;bunny.g.rotation.set(0,0,0);bunny.g.position.set(0,0,0);VO.stop();const cb=done;done=null;if(cb)cb();}
  };
  el.skip.addEventListener('click',e=>{e.stopPropagation();sfx('ui');api.stop();});
  return api;
})();
