/* ---------- 3D: renderer, materials, models, the five worlds ---------- */
const DEG=Math.PI/180,PI=Math.PI;
const cv=$('cv');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.outputEncoding=THREE.sRGBEncoding;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.5,500);
const C=h=>new THREE.Color(h).convertSRGBToLinear();
const mats={};
function M(c,o){const k=c+'|'+(o?JSON.stringify(o):'');if(mats[k])return mats[k];const p=Object.assign({color:C(c),roughness:.8,metalness:0},o||{});if(p.emissive!==undefined)p.emissive=C(p.emissive);return mats[k]=new THREE.MeshStandardMaterial(p);}
const GEO={sph:new THREE.SphereGeometry(1,24,16),sphL:new THREE.SphereGeometry(1,10,7),box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,18),
  cone:new THREE.ConeGeometry(1,1,20),cone4:new THREE.ConeGeometry(1,1,4),cone7:new THREE.ConeGeometry(1,1,7),cone9:new THREE.ConeGeometry(1,1,9)};
function P(geo,mat,x,y,z,sx,sy,sz,par){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(sx!==undefined)m.scale.set(sx,sy===undefined?sx:sy,sz===undefined?sx:sz);if(par)par.add(m);return m;}
const UP=new THREE.Vector3(0,1,0),_a=new THREE.Vector3(),_b=new THREE.Vector3();
function setLimb(m,ax,ay,az,bx,by,bz,r){_a.set(ax,ay,az);_b.set(bx,by,bz);const l=_a.distanceTo(_b);m.position.copy(_a).add(_b).multiplyScalar(.5);m.scale.set(r,l,r);m.quaternion.setFromUnitVectors(UP,_b.sub(_a).normalize());}
const limb=(mat,ax,ay,az,bx,by,bz,r,par)=>{const m=new THREE.Mesh(GEO.cyl,mat);setLimb(m,ax,ay,az,bx,by,bz,r);if(par)par.add(m);return m;};
const cast=g=>{g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;};

/* textures made on a canvas */
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
const glowTex=canvasTex(128,128,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w);});
/* painted eggs: seven colours times three patterns (bands, dots, zigzag) */
const EGG_COL=[[0xff5d7a,0xffffff,0xffe26a],[0x4cc46a,0xffffff,0xffe26a],[0x3d9be0,0xffffff,0xff9ec4],[0xa66ad6,0xffe26a,0xffffff],[0xff9a3d,0xffffff,0x7a4ad0],[0x23c4bd,0xffe26a,0xffffff],[0xffd84a,0xff6fa5,0xffffff]];
function eggTex(i){return canvasTex(128,128,(x,w,h)=>{const [b,d,e]=EGG_COL[i%7].map(v=>'#'+v.toString(16).padStart(6,'0')),pat=(i/7|0)%3;x.fillStyle=b;x.fillRect(0,0,w,h);
  if(pat===0){x.fillStyle=d;x.fillRect(0,34,w,14);x.fillRect(0,80,w,14);x.fillStyle=e;x.fillRect(0,60,w,8);}
  else if(pat===1){for(let r=0;r<5;r++)for(let k=0;k<4;k++){x.fillStyle=(r+k)%2?d:e;x.beginPath();x.arc(k*32+(r%2?16:0)+8,18+r*23,7,0,7);x.fill();}}
  else{x.lineWidth=8;x.lineJoin='round';for(const q of [[44,d],[84,e]]){x.strokeStyle=q[1];x.beginPath();for(let k=0;k<=8;k++)x[k?'lineTo':'moveTo'](k*16,q[0]+(k%2?-12:12));x.stroke();}x.fillStyle=d;x.fillRect(0,61,w,6);}});}
const eggMats=[];
const eggM=i=>eggMats[i%21]||(eggMats[i%21]=new THREE.MeshStandardMaterial({map:eggTex(i%21),roughness:.45}));
const weaveTex=canvasTex(64,64,(x,w)=>{x.fillStyle='#c8924e';x.fillRect(0,0,w,w);for(let r=0;r<4;r++)for(let k=0;k<4;k++){x.fillStyle=(r+k)%2?'#b07a3a':'#dcaa66';x.fillRect(k*16+1,r*16+1,14,14);}});weaveTex.wrapS=weaveTex.wrapT=THREE.RepeatWrapping;weaveTex.repeat.set(6,2);
const iconCache={};
function iconTex(k){if(iconCache[k])return iconCache[k];return iconCache[k]=canvasTex(160,160,(x,w)=>{x.textAlign='center';x.textBaseline='middle';
  if(k==='x2'){x.font='900 96px "Lilita One","Nunito",sans-serif';x.lineWidth=14;x.strokeStyle='#8a4b00';x.strokeText('×2',w/2,w/2+6);x.fillStyle='#ffe26a';x.fillText('×2',w/2,w/2+6);}
  else{x.font='104px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';x.fillText(PW[k].e,w/2,w/2+8);}});}
function glow(color,size,op){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:new THREE.Color(color),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op===undefined?1:op,fog:false}));s.scale.set(size,size,1);return s;}

/* ---------- lights, sky, petals ---------- */
const hemi=new THREE.HemisphereLight(0xffffff,0x8899bb,.9);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1);sun.position.set(-5,24,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
{const s=sun.shadow.camera;s.left=-15;s.right=15;s.top=16;s.bottom=-8;s.near=1;s.far=60;sun.shadow.bias=-.0015;sun.shadow.radius=3;}
scene.add(sun);scene.add(sun.target);
scene.fog=new THREE.Fog(0xffffff,30,110);
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 p;uniform vec3 a,b,c;void main(){float h=normalize(p).y;vec3 k=mix(b,a,smoothstep(.02,.6,h));k=mix(c,k,smoothstep(-.12,.1,h));gl_FragColor=vec4(k,1.);}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(300,24,16),skyMat);sky.renderOrder=-10;scene.add(sky);
const stars=(()=>{const n=420,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd(PI*2),h=rnd(.03,1),r=280;p[i*3]=Math.cos(a)*Math.sqrt(1-h*h)*r;p[i*3+1]=h*r;p[i*3+2]=-Math.abs(Math.sin(a)*Math.sqrt(1-h*h)*r);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,map:glowTex,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));m.renderOrder=-9;scene.add(m);return m;})();
/* particles: one shader for sparkles (additive) and for puffs (normal) */
function makeParts(n,additive){
  const g=new THREE.BufferGeometry(),pos=new Float32Array(n*3),col=new Float32Array(n*3),sa=new Float32Array(n*2);
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('sa',new THREE.BufferAttribute(sa,2));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{k:{value:600}},
    vertexShader:'attribute vec3 color;attribute vec2 sa;varying vec3 vc;varying float va;uniform float k;void main(){vc=color;va=sa.y;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=sa.x*k/-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying vec3 vc;varying float va;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,'+(additive?'.05':'.3')+',d)*va;if(a<.01)discard;gl_FragColor=vec4(vc,a);}'});
  const pts=new THREE.Points(g,mat);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);
  const v=new Float32Array(n*3),life=new Float32Array(n),max=new Float32Array(n),grav=new Float32Array(n),size=new Float32Array(n);let head=0;
  return {mat,emit(x,y,z,vx,vy,vz,l,s,c,gr){const i=head;head=(head+1)%n;pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;v[i*3]=vx;v[i*3+1]=vy;v[i*3+2]=vz;life[i]=max[i]=l;size[i]=s;grav[i]=gr||0;col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;},
    update(dt){for(let i=0;i<n;i++){if(life[i]<=0){sa[i*2+1]=0;continue;}life[i]-=dt;const j=i*3;v[j+1]-=grav[i]*dt;pos[j]+=v[j]*dt;pos[j+1]+=v[j+1]*dt;pos[j+2]+=v[j+2]*dt;const f=Math.max(0,life[i]/max[i]);sa[i*2]=size[i]*(additive?(.4+.6*f):(1.6-.6*f));sa[i*2+1]=additive?f:f*.85;}
      g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=g.attributes.sa.needsUpdate=true;}};
}
const SPK=makeParts(500,true),PUF=makeParts(260,false);
const _c=new THREE.Color();
function burst(x,y,z,hex,n,sp,size){_c.set(hex);for(let i=0;i<n;i++){const a=rnd(PI*2),s=rnd(.3,1)*(sp||5);SPK.emit(x,y,z,Math.cos(a)*s,Math.sin(a)*s+1.5,rnd(-1,1)*s*.4,rnd(.35,.8),(size||.5)*rnd(.6,1.2),_c,7);}}
function puff(x,y,z,hex,n,sp,size){_c.set(hex);for(let i=0;i<n;i++){const a=rnd(PI),s=rnd(.3,1)*(sp||2.5);PUF.emit(x+rnd(-.2,.2),y,z+rnd(-.2,.2),Math.cos(a)*s,Math.sin(a)*s*.9+.4,rnd(-1,1)*s*.5,rnd(.4,.8),(size||.6)*rnd(.7,1.3),_c,3);}}
/* things in the air: blossom petals by day, fireflies at night */
const SNOW=(()=>{const n=520,p=new Float32Array(n*3),sp=new Float32Array(n),ph=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=rnd(-26,26);p[i*3+1]=rnd(0,24);p[i*3+2]=rnd(-22,8);sp[i]=rnd(.8,2.2);ph[i]=rnd(6.3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.24,map:glowTex,transparent:true,opacity:.9,depthWrite:false}));m.frustumCulled=false;m.renderOrder=4;scene.add(m);
  return {m,g,n,sp:1,wind:0,update(dt,t){for(let i=0;i<n;i++){const j=i*3;p[j+1]-=sp[i]*dt*1.1*this.sp;p[j]+=(Math.sin(t*.9+ph[i])*.7+this.wind*3)*dt;if(p[j+1]<0){p[j+1]=24;p[j]=rnd(-26,26);}if(p[j]>26)p[j]-=52;else if(p[j]<-26)p[j]+=52;}g.attributes.position.needsUpdate=true;}};})();

/* ---------- the Easter Bunny: cream fur, long ears, a blue jacket and a wicker basket held in both paws ---------- */
function makeBunny(o){
  o=o||{};const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const fur=M(0xfff4e6,{roughness:.95}),white=M(0xffffff,{roughness:.95}),pink=M(0xff9dba),blue=M(0x4a9be8,{roughness:.7}),dblue=M(0x2f6fb8),yellow=M(0xffd84a),black=M(0x1c1c22,{roughness:.3});
  const mkLeg=s=>{const p=new THREE.Group();p.position.set(.22*s,.5,0);P(GEO.cyl,fur,0,-.18,0,.1,.36,.1,p);P(GEO.sph,fur,0,-.4,.12,.17,.11,.3,p);body.add(p);return p;};
  const legL=mkLeg(-1),legR=mkLeg(1);
  P(GEO.sph,fur,0,.68,0,.57,.34,.5,body);P(GEO.sph,white,0,.74,-.5,.2,.2,.2,body);
  const coat=new THREE.Mesh(new THREE.CylinderGeometry(.36,.6,.86,24),blue);coat.position.y=1.05;body.add(coat);
  const hem=P(new THREE.TorusGeometry(.6,.06,10,28),dblue,0,.62,0,1,1,1,body);hem.rotation.x=PI/2;
  [[.82,.545],[1.06,.48],[1.3,.41]].forEach(b=>P(GEO.sph,yellow,0,b[0],b[1]+.015,.06,.06,.04,body));
  for(const s of [-1,1])P(GEO.sph,pink,.12*s,1.5,.34,.12,.085,.05,body).rotation.z=.35*s;
  P(GEO.sph,M(0xe0568a),0,1.5,.37,.055,.055,.05,body);
  const head=new THREE.Group();head.position.set(0,1.86,0);body.add(head);
  P(GEO.sph,fur,0,0,0,.47,.41,.42,head);
  for(const s of [-1,1]){P(GEO.sph,white,.1*s,-.13,.32,.15,.12,.13,head);P(GEO.sph,black,.18*s,.07,.375,.06,.07,.04,head);P(GEO.sph,white,.195*s,.1,.41,.02,.02,.012,head);P(GEO.sph,M(0xffb9c9),.31*s,-.07,.27,.08,.05,.03,head);}
  P(GEO.sph,pink,0,-.05,.44,.065,.045,.04,head);P(GEO.box,white,0,-.235,.4,.09,.08,.03,head);
  /* the ears; with the chick helper a little chick rides between them */
  const hat=new THREE.Group();hat.position.set(0,.3,0);head.add(hat);
  const ears=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(.17*s,0,-.02);P(GEO.sph,fur,0,.45,0,.115,.47,.07,p);P(GEO.sph,pink,0,.43,.04,.065,.34,.04,p);hat.add(p);return p;});
  const ant=new THREE.Group();ant.position.set(0,.08,.1);hat.add(ant);ant.visible=false;const cy=M(0xffd84a,{emissive:0xffb000,emissiveIntensity:.35}),or=M(0xff8a2a);
  P(GEO.sph,cy,0,.1,0,.14,.13,.14,ant);P(GEO.sph,cy,0,.27,.05,.1,.1,.1,ant);P(GEO.cone,or,0,.26,.16,.035,.08,.035,ant).rotation.x=PI/2;
  for(const s of [-1,1]){P(GEO.sph,black,.045*s,.3,.135,.018,.018,.012,ant);P(GEO.sph,cy,.13*s,.1,0,.04,.08,.09,ant);}
  const splat=new THREE.Group();splat.position.set(-.03,.1,.12);hat.add(splat);splat.visible=false;const sy=M(0xffd23a,{roughness:.5});
  P(GEO.sph,sy,0,0,0,.34,.1,.27,splat);P(GEO.sphL,M(0xffe36e),.12,.06,.05,.13,.09,.12,splat);P(GEO.sphL,sy,-.14,.05,-.03,.12,.08,.11,splat);P(GEO.sph,sy,.22,-.12,.2,.05,.12,.05,splat);
  /* arms; with the basket the paws hold its rim */
  const armL=new THREE.Mesh(GEO.cyl,blue),armR=new THREE.Mesh(GEO.cyl,blue),handL=P(GEO.sph,fur,0,0,0,.1),handR=P(GEO.sph,fur,0,0,0,.1);body.add(armL,armR,handL,handR);
  const cuffL=P(GEO.sph,dblue,0,0,0,.11,.06,.11),cuffR=P(GEO.sph,dblue,0,0,0,.11,.06,.11);body.add(cuffL,cuffR);
  let basket=null;
  if(!o.noSack){
    basket=new THREE.Group();basket.position.set(0,.45,.62);body.add(basket);
    basket.add(new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.4,.03],[.52,.3],[.58,.75],[.6,.95]].map(p=>new THREE.Vector2(p[0],p[1])),24),new THREE.MeshStandardMaterial({map:weaveTex,side:THREE.DoubleSide,roughness:.9})));
    const straw=P(new THREE.CircleGeometry(.57,24),M(0x8fcf5a,{roughness:1}),0,.78,0,1,1,1,basket);straw.rotation.x=-PI/2;
    const rim=P(new THREE.TorusGeometry(.6,.055,8,24),M(0xe2b272),0,.95,0,1,1,1,basket);rim.rotation.x=PI/2;
    [[-.24,.84,.02,3],[.22,.83,-.08,9],[0,.85,.24,19]].forEach(q=>{const e=P(EGG_GEO,eggM(q[3]),q[0],q[1],q[2],.62,.62,.62,basket);e.rotation.set(.5,q[3],.4);});
    for(const s of [-1,1])P(GEO.sph,pink,.1*s,.62,.6,.1,.07,.04,basket).rotation.z=.4*s;
  }
  /* umbrella (the shield) */
  const umb=new THREE.Group();umb.position.set(0,3.45,.2);g.add(umb);umb.visible=false;
  const can=new THREE.Mesh(new THREE.SphereGeometry(1.7,10,6,0,PI*2,0,PI*.36),M(0xb98cff,{side:THREE.DoubleSide,roughness:.5,flatShading:true}));can.position.y=-1.0;umb.add(can);
  P(GEO.cyl,M(0x6a4a2b),0,-.08,0,.035,1.0,.035,umb);P(GEO.sph,M(0xffe26a),0,.72,0,.09,.09,.09,umb);
  const ring=P(new THREE.TorusGeometry(1,.035,6,32),new THREE.MeshBasicMaterial({color:0xff7a8a,transparent:true,opacity:.7,fog:false}),0,1.2,.62,1,1,1,g);ring.rotation.x=PI/2;ring.visible=false;
  cast(g);umb.traverse(m=>{m.castShadow=false;});
  const S={g,body,head,hat,ears,legL,legR,basket,umb,ant,splat,ring,ph:0,bS:1,pulse:0,jump:0,
    /* vx sideways speed, big 0..1 grown basket */
    pose(dt,t,vx,big){
      const sp=Math.abs(vx),amp=Math.min(1,sp/6);S.ph+=sp*dt*1.3+dt*.5*amp;
      const hop=Math.abs(Math.sin(S.ph))*amp,sw=Math.sin(S.ph)*.6*amp;legL.rotation.x=sw;legR.rotation.x=-sw;
      body.rotation.z=clamp(-vx*.018,-.3,.3);body.rotation.y=clamp(vx*.05,-.6,.6);
      S.jump=Math.max(0,S.jump-dt*1.6);const j=S.jump>0?Math.sin(clamp(1-S.jump,0,1)*PI)*1.2:0;
      body.position.y=hop*.2+Math.sin(t*2.2)*.012+j;
      head.rotation.x=-.12+Math.sin(t*1.7)*.03;head.rotation.z=Math.sin(t*1.3)*.04-body.rotation.z*.6;
      const fl=clamp(vx*.028,-.4,.4);ears[0].rotation.z=.16+fl+Math.sin(t*2.1)*.05;ears[1].rotation.z=-.16+fl+Math.sin(t*2.1+1)*.05;hat.rotation.x=-.08-hop*.3-(j>0?.3:0);
      ant.position.y=.08+Math.abs(Math.sin(t*7))*.05;
      S.pulse=Math.max(0,S.pulse-dt*4);
      let rx=.6,ry=1.4,rz=.62;
      if(basket){S.bS=lerp(S.bS,1+big*.42,Math.min(1,dt*8));const q=1+Math.sin(S.pulse*PI)*.18;basket.scale.set(S.bS*q,(1+(S.bS-1)*.2)/q,S.bS*q);rx=.6*S.bS*q;ry=.45+.95*basket.scale.y;}
      else{rx=.42;ry=1.05;rz=.5;}
      setLimb(armL,-.36,1.36,.05,-rx,ry,rz,.085);setLimb(armR,.36,1.36,.05,rx,ry,rz,.085);
      handL.position.set(-rx,ry,rz);handR.position.set(rx,ry,rz);cuffL.position.set(-rx*.93,ry-.02,rz-.08);cuffR.position.set(rx*.93,ry-.02,rz-.08);
    }};
  return S;
}

/* ---------- things that fall ---------- */
const EGG_GEO=(()=>{const p=[];for(let i=0;i<=18;i++){const th=i/18*PI;p.push(new THREE.Vector2(Math.max(.0001,Math.sin(th)*.34*(1+.2*Math.cos(th))),-Math.cos(th)*.45));}return new THREE.LatheGeometry(p,20);})();
function makeEgg(i,gold){
  const g=new THREE.Group();
  g.add(new THREE.Mesh(EGG_GEO,gold?M(0xffc93a,{metalness:.25,roughness:.3,emissive:0xb07800,emissiveIntensity:.7}):eggM(i)));
  if(gold)g.add(glow(0xffd24a,1.9,.55));
  return cast(g);
}
function makeChoc(){const g=new THREE.Group(),b=M(0x7a4a2a,{roughness:.35}),gd=M(0xffc93a,{metalness:.6,roughness:.3});
  P(GEO.sph,b,0,-.14,0,.24,.28,.2,g);P(GEO.sph,b,0,.2,.02,.17,.16,.16,g);for(const s of [-1,1])P(GEO.sph,b,.07*s,.47,0,.05,.19,.04,g).rotation.z=-.12*s;
  const r=P(new THREE.TorusGeometry(.15,.035,6,14),M(0xe03434),0,.07,.01,1,1,1,g);r.rotation.x=PI/2;P(GEO.sph,gd,0,.02,.17,.05,.05,.05,g);
  P(GEO.sph,M(0x2e1a0e),.06,.23,.165,.022,.022,.015,g);P(GEO.sph,M(0x2e1a0e),-.06,.23,.165,.022,.022,.015,g);return cast(g);}
function makeHeart(){const s=new THREE.Shape();s.moveTo(0,-.42);s.bezierCurveTo(-.62,.02,-.5,.5,-.2,.5);s.bezierCurveTo(-.06,.5,0,.4,0,.3);s.bezierCurveTo(0,.4,.06,.5,.2,.5);s.bezierCurveTo(.5,.5,.62,.02,0,-.42);
  const geo=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:3});geo.translate(0,0,-.08);
  const g=new THREE.Group();g.add(new THREE.Mesh(geo,M(0xff3358,{emissive:0x7a0018,emissiveIntensity:.7,roughness:.3})));g.add(glow(0xff4466,2,.5));return cast(g);}
/* the thing not to catch: a blob of scrambled egg */
function makeScr(){const g=new THREE.Group(),y1=M(0xffd23a,{roughness:.6}),y2=M(0xffe36e,{roughness:.6}),y3=M(0xf2b418,{roughness:.6}),w=M(0xffffff),k=M(0x1c1c22);
  [[0,0,0,.3,.2,.28,y1],[-.22,.03,.06,.2,.16,.2,y2],[.22,.02,-.04,.21,.17,.2,y3],[.05,.17,-.05,.2,.15,.19,y2],[-.1,.15,.1,.15,.12,.14,y3],[.14,-.06,.14,.16,.12,.15,y2],[-.08,-.08,-.12,.18,.12,.16,y1]].forEach(q=>P(GEO.sphL,q[6],q[0],q[1],q[2],q[3],q[4],q[5],g));
  for(const s of [-1,1]){P(GEO.sph,w,.1*s,.06,.27,.07,.08,.04,g);P(GEO.sph,k,.1*s,.05,.305,.033,.038,.02,g);}
  return cast(g);}
function makePow(k){const g=new THREE.Group(),c=PW[k].c;g.add(glow(c,2.6,.6));
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:iconTex(k),transparent:true,depthWrite:false,fog:false}));sp.scale.set(.8,.8,1);g.add(sp);
  const b=P(GEO.sph,new THREE.MeshStandardMaterial({color:C(c),transparent:true,opacity:.3,roughness:.08,metalness:.1,depthWrite:false}),0,0,0,.56,.56,.56,g);b.castShadow=true;
  P(GEO.sph,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}),-.2,.24,.42,.09,.06,.03,g);
  return g;}
/* ---------- the hens: each carries a frying pan; chef is Chef Cluck ---------- */
const BIRD={hen:{b:0xb86f3a,w:0x8f5226,h:0xc98045,k:0xf2a43a,s:1},white:{b:0xffffff,w:0xdde3ee,h:0xffffff,k:0xffb02e,s:1.15},roo:{b:0x2f6a55,w:0x24467a,h:0xd9772b,k:0xf2c53a,s:1.05},chef:{b:0xffffff,w:0xcfd6e2,h:0xffffff,k:0xff9a1e,s:2.3}};
function makeBird(type){
  const c=BIRD[type],g=new THREE.Group(),n=new THREE.Group();g.add(n);n.scale.setScalar(c.s);
  const bm=M(c.b),wm=M(c.w),hm=M(c.h),km=M(c.k),w=M(0xffffff),k=M(0x1c1c22),red=M(0xe03434),big=type==='roo'||type==='chef';
  P(GEO.sph,bm,0,0,0,.5,.4,.38,n);P(GEO.sph,hm,.4,.3,0,.23,.23,.22,n);
  P(GEO.cone,km,.68,.27,0,.07,.2,.07,n).rotation.z=-PI/2;P(GEO.sph,red,.57,.13,0,.05,.09,.045,n);
  for(const s of [-1,1]){P(GEO.sph,w,.5,.37,.16*s,.065,.065,.05,n);P(GEO.sph,k,.53,.37,.19*s,.034,.034,.03,n);P(GEO.cyl,km,.05,-.47,.1*s,.02,.26,.02,n);}
  if(type!=='chef')for(let i=0;i<3;i++)P(GEO.sph,red,.3+i*.09,.53-Math.abs(i-1)*.03,0,.065,big?.13:.085,.04,n);
  const tc=type==='roo'?[0x2f9a6a,0x3d6be0,0xff8a3d]:[c.w,c.w,c.w];
  for(let i=0;i<3;i++){const f=P(GEO.sph,M(tc[i]),-.52-(big?.08:0),.22+i*.06,(i-1)*.1,big?.34:.24,.07,.07,n);f.rotation.z=-.7-i*.25;f.rotation.y=(i-1)*.25;}
  const wings=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(-.02,.12,.3*s);P(GEO.sph,wm,0,0,.3*s,.27,.05,.36,p);n.add(p);return p;});
  const pan=new THREE.Group();pan.position.set(.08,-.63,0);n.add(pan);const pm=M(0x33363f,{roughness:.35,metalness:.5});
  P(GEO.cyl,pm,0,0,0,.3,.06,.3,pan);const rr=P(new THREE.TorusGeometry(.3,.03,6,18),pm,0,.04,0,1,1,1,pan);rr.rotation.x=PI/2;P(GEO.box,M(0x7a4a2a),-.5,.03,0,.42,.05,.07,pan);
  P(GEO.sphL,M(0xffd23a),.03,.06,.02,.2,.08,.19,pan);P(GEO.sphL,M(0xffe36e),-.08,.09,-.05,.1,.07,.1,pan);
  if(type==='chef'){P(GEO.cyl,w,.38,.56,0,.19,.16,.19,n);for(const q of [[.38,.72,0,.2],[.27,.69,.08,.14],[.49,.69,-.08,.14],[.42,.7,.12,.13],[.33,.7,-.12,.13]])P(GEO.sphL,w,q[0],q[1],q[2],q[3],q[3]*.8,q[3],n);
    const sc=P(new THREE.TorusGeometry(.21,.05,6,14),red,.28,.08,0,1,1,1,n);sc.rotation.y=PI/2;sc.rotation.x=.3;}
  cast(g);return {g,wings,type,pan};
}
/* ---------- the egg cart and the giant chocolate egg (films) ---------- */
function makeCart(){
  const g=new THREE.Group(),wood=M(0xc8924e,{roughness:.9}),dk=M(0x7d5230),pk=M(0xe0568a),yl=M(0xffd84a);
  P(GEO.box,wood,0,.98,0,2.3,.62,1.3,g);P(GEO.box,dk,0,1.3,0,2.42,.08,1.42,g);for(const s of [-1,1])P(GEO.box,pk,0,.98,.66*s,2.3,.16,.03,g);
  const wheels=[];for(const sx of [-.72,.72])for(const sz of [-1,1]){const w=new THREE.Group();w.position.set(sx,.45,.76*sz);const c=P(GEO.cyl,dk,0,0,0,.45,.12,.45,w);c.rotation.x=PI/2;
    P(GEO.box,wood,0,0,.07*sz,.78,.09,.03,w);P(GEO.box,wood,0,0,.07*sz,.09,.78,.03,w);P(GEO.sph,yl,0,0,.08*sz,.09,.09,.05,w);g.add(w);wheels.push(w);}
  limb(dk,-1.15,.9,0,-1.94,.97,0,.045,g);limb(dk,-1.94,.97,-.42,-1.94,.97,.42,.045,g);
  const top=new THREE.Group();top.position.y=1.36;g.add(top);
  for(let i=0;i<14;i++){const e=new THREE.Mesh(EGG_GEO,eggM(i*5+2));e.position.set(-.85+(i%5)*.42+(i>9?.2:0),i>9?.42:i>4?.2:.08,i>9?0:(i>4?-.25:.28)+(i%2)*.1);e.rotation.set(rnd(-.5,.5),rnd(6),rnd(-.5,.5));e.scale.setScalar(.85);top.add(e);}
  cast(g);return {g,top,wheels};
}
function makeBigChoc(){const g=new THREE.Group();P(EGG_GEO,M(0x7a4a2a,{roughness:.3}),0,0,0,1.5,1.5,1.5,g);
  const r=P(new THREE.TorusGeometry(.5,.05,6,24),M(0xff9dba),0,-.05,0,1,1,1,g);r.rotation.x=PI/2;for(const s of [-1,1])P(GEO.sph,M(0xff9dba),.13*s,0,.5,.13,.09,.05,g).rotation.z=.4*s;
  return cast(g);}

/* ---------- scenery pieces ---------- */
GEO.tap=new THREE.CylinderGeometry(.55,1,1,10);
function tree(h,par,x,z,col){const g=new THREE.Group(),m=M(col||0x4fae5a,{flatShading:true});P(GEO.cyl,M(0x7a5232),0,h*.22,0,h*.055,h*.44,h*.055,g);
  [[0,.62,0,.3],[-.17,.5,.06,.22],[.18,.52,-.05,.23],[.02,.82,.03,.2]].forEach(q=>P(GEO.sphL,m,q[0]*h,q[1]*h,q[2]*h,q[3]*h,q[3]*h*.9,q[3]*h,g));
  g.position.set(x,0,z);g.rotation.y=rnd(6);par.add(g);return g;}
function pine(h,par,x,z,col){const g=new THREE.Group(),gm=M(col||0x2f8d55,{flatShading:true});P(GEO.cyl,M(0x6b4a2b),0,h*.12,0,h*.05,h*.24,h*.05,g);
  for(let k=0;k<3;k++){const r=h*.3*(1-k*.24),y=h*(.36+k*.2),hh=h*.36;P(GEO.cone9,gm,0,y,0,r,hh,r,g);}
  g.position.set(x,0,z);g.rotation.y=rnd(6);par.add(g);return g;}
function flower(par,x,z,col,s){s=s||1;const g=new THREE.Group();P(GEO.cyl,M(0x3f9a4a),0,.25*s,0,.03*s,.5*s,.03*s,g);P(GEO.sphL,M(col),0,.56*s,0,.14*s,.16*s,.14*s,g);
  if(s>1.5){P(GEO.sphL,M(0x6b4a2b),0,.56*s,.06*s,.08*s,.09*s,.1*s,g);}g.position.set(x,0,z);par.add(g);return g;}
const FCOL=[0xff5d7a,0xffd84a,0xffffff,0xa66ad6,0xff9a3d,0xff9ec4];
function flowers(par,n,x0,x1,z0,z1,cols,s){for(let i=0;i<n;i++)flower(par,rnd(x0,x1),rnd(z0,z1),pick(cols||FCOL),(s||1)*rnd(.8,1.25));}
function bigEgg(par,x,z,i,s){const e=P(EGG_GEO,eggM(i),x,s*.3,z,s,s,s,par);e.rotation.set(rnd(-.4,.4),rnd(6),rnd(-.5,.5));return e;}
function house(par,x,z,w,h,col,lit,rot){const g=new THREE.Group();P(GEO.box,M(col),0,h/2,0,w,h,w*.9,g);
  const rf=P(GEO.cone4,M(0xb5583f),0,h+w*.3,0,w*.82,w*.6,w*.76,g);rf.rotation.y=PI/4;
  const wm=M(0xffd97a,{emissive:0xffb347,emissiveIntensity:lit?1.5:.3});for(const s of [-1,1])P(GEO.box,wm,w*.24*s,h*.6,w*.455,w*.2,h*.22,.04,g);
  P(GEO.box,M(0x6b3f24),0,h*.2,w*.455,w*.2,h*.4,.04,g);P(GEO.box,M(0x9a5a48),w*.25,h+w*.5,-.1,w*.13,w*.4,w*.13,g);
  if(lit){const s=glow(0xffc060,w*2.2,.35);s.position.set(0,h*.6,w*.6);g.add(s);}
  g.position.set(x,0,z);g.rotation.y=rot||0;par.add(g);return g;}
function barn(par,x,z,s,rot){const g=new THREE.Group(),r=M(0xc8453a),w=M(0xffffff);P(GEO.box,r,0,1.5*s,0,4.4*s,3*s,4*s,g);
  const rf=P(GEO.cone4,M(0x6e3b34),0,3.9*s,0,3.5*s,1.9*s,3.3*s,g);rf.rotation.y=PI/4;
  P(GEO.box,w,0,1.1*s,2.01*s,1.9*s,2.2*s,.05,g);P(GEO.box,M(0x9c3028),0,1.05*s,2.03*s,1.6*s,2*s,.05,g);P(GEO.box,w,0,2.5*s,2.02*s,.7*s,.5*s,.05,g);
  for(const q of [-1,1])P(GEO.box,w,2.2*s*q,1.5*s,2.01*s,.12*s,3*s,.06,g);
  g.position.set(x,0,z);g.rotation.y=rot||0;par.add(g);return g;}
function fence(par,x0,x1,z){const wm=M(0xf4ead8);for(let x=x0;x<=x1+.01;x+=1.5)P(GEO.box,wm,x,.45,z,.13,.9,.13,par);
  for(const y of [.35,.7])P(GEO.box,wm,(x0+x1)/2,y,z,x1-x0,.09,.06,par);}
function hay(par,x,z,rot){const m=P(GEO.cyl,M(0xe8c45a,{roughness:1}),x,.6,z,.6,.9,.6,par);m.rotation.x=PI/2;m.rotation.z=rot||0;return m;}
function windmill(par,x,z,s){const g=new THREE.Group(),w=M(0xfff6e6);P(GEO.tap,w,0,2.5*s,0,s,5*s,s,g);P(GEO.cone,M(0xd9534a),0,5.45*s,0,.72*s,.9*s,.72*s,g);
  P(GEO.box,M(0x6b3f24),0,.6*s,.93*s,.5*s,1.2*s,.1,g);
  const b=new THREE.Group();b.position.set(0,4.75*s,.78*s);g.add(b);P(GEO.sph,M(0x6b3f24),0,0,0,.16*s,.16*s,.16*s,b);
  for(let k=0;k<4;k++){const a=new THREE.Group();a.rotation.z=k*PI/2;P(GEO.box,M(0x8a5a35),0,1.5*s,0,.08*s,3*s,.06,a);P(GEO.box,w,.24*s,1.9*s,0,.42*s,2*s,.04,a);b.add(a);}
  g.position.set(x,0,z);par.add(g);return b;}
function rainbow(par,x,z,R){[0xff5d6c,0xff9a3d,0xffe26a,0x5fd07a,0x4aa8ff,0xa66ad6].forEach((c,i)=>{
  const m=new THREE.Mesh(new THREE.TorusGeometry(R-i*R*.035,R*.018,4,48,PI),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.5,fog:false,depthWrite:false}));m.position.set(x,-2,z);m.scale.z=.01;par.add(m);});}
function hill(par,x,z,r,h,col){return P(GEO.sph,M(col,{roughness:1}),x,-.5,z,r,h,r*.7,par);}
function mushroom(par,x,z,s){const g=new THREE.Group();P(GEO.cyl,M(0xfff3e0),0,.25*s,0,.1*s,.5*s,.1*s,g);P(GEO.sph,M(0xff5d7a,{emissive:0xff3060,emissiveIntensity:.9}),0,.52*s,0,.36*s,.22*s,.36*s,g);
  const gl=glow(0xff7a9a,1.5*s,.5);gl.position.y=.85*s;g.add(gl);g.position.set(x,0,z);par.add(g);return g;}
function lamp(par,x,z){const g=new THREE.Group();P(GEO.cyl,M(0x2b2b36),0,1.5,0,.06,3,.06,g);P(GEO.sph,M(0xffe9a8,{emissive:0xffc860,emissiveIntensity:2}),0,3.1,0,.22,.22,.22,g);const s=glow(0xffc860,3.2,.6);s.position.y=3.1;g.add(s);g.position.set(x,0,z);par.add(g);return g;}
function cloud(par,x,y,z,s,col){const g=new THREE.Group(),m=M(col||0xffffff,{roughness:1,emissive:col||0xffffff,emissiveIntensity:.18});const n=4+(Math.random()*3|0);
  for(let i=0;i<n;i++)P(GEO.sphL,m,(i-n/2+.5)*.9+rnd(-.2,.2),rnd(-.15,.3),rnd(-.4,.4),rnd(.7,1.15),rnd(.5,.8),rnd(.6,.9),g);g.position.set(x,y,z);g.scale.setScalar(s);par.add(g);return g;}
function ground(par,col,bumps){const geo=new THREE.PlaneGeometry(140,70,56,28);geo.rotateX(-PI/2);const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-24;const k=ss(-3.5,-12,z);p.setY(i,k*bumps*(Math.sin(x*.21+1.3)*Math.cos(z*.17)*1.1+Math.sin(x*.07+z*.11)*1.6+.6));}
  geo.computeVertexNormals();const m=new THREE.Mesh(geo,M(col,{roughness:.95}));m.position.z=-24;m.receiveShadow=true;par.add(m);return m;}
function moon(par,x,y,z,r){const m=new THREE.Mesh(GEO.sph,new THREE.MeshBasicMaterial({color:0xfff6d8,fog:false}));m.position.set(x,y,z);m.scale.setScalar(r);par.add(m);const s=glow(0xcfe0ff,r*7,.5);s.position.set(x,y,z+1);par.add(s);return m;}

/* ---------- the five worlds; air = [how much is in the air 0..1, its colour, how fast it sinks] ---------- */
const WORLDS=[
 {sky:[0x3f97e3,0xa9d9f5,0xeafce0],fog:0xdff5e6,hemi:[0xffffff,0xa8d8a0,.78],sun:[0xfff4e0,.72],air:[.3,0xffffff,.6],stars:0,ico:'🌷',col:'#3fae5c',
  build(g){ground(g,0x86d466,1);
    house(g,-9,-10,4.2,3,0xffd9a0,false,.25);house(g,6.5,-11,4,3,0xa8d8f0,false,-.3);house(g,-18,-13,4.4,3.2,0xf5b8d0,false,.2);
    for(let i=0;i<24;i++)tree(rnd(3.5,6.5),g,rnd(-34,34),rnd(-34,-15),pick([0x4fae5a,0x64bd5a,0x3f9e58]));
    for(const x of [-13.5,-4,1.8,11,19,-23])tree(rnd(3,4.2),g,x+rnd(-.6,.6),rnd(-8.5,-6.5),0x5cb85c);
    flowers(g,70,-22,22,-6.2,-2.2);
    [[-7.5,-3.4,2,1.3],[5.2,-4.2,10,1.5],[12.5,-3,18,1.1],[-14,-4.6,6,1.4],[.5,-5,15,1.2]].forEach(q=>bigEgg(g,q[0],q[1],q[2],q[3]));
    for(let i=0;i<6;i++)hill(g,-55+i*22+rnd(-4,4),rnd(-58,-48),rnd(14,20),rnd(7,12),pick([0x9bdc7a,0x86cf6e]));
    for(let i=0;i<6;i++)cloud(g,rnd(-40,40),rnd(15,24),rnd(-50,-35),rnd(1.6,3));}},
 {sky:[0x6a8fe0,0xffc4d0,0xffeede],fog:0xffdcd8,hemi:[0xffeef0,0xb0c8a0,.76],sun:[0xffd2b0,.72],air:[1,0xffc2d6,1],stars:0,ico:'🌸',col:'#e0709f',
  build(g){ground(g,0xa5db84,1.2);
    for(let i=0;i<52;i++)tree(rnd(4,9),g,rnd(-40,40),rnd(-44,-9),pick([0xffb7cf,0xffd9e6,0xff9fbe,0xfff0f4]));
    for(const x of [-15,-10.5,-6.5,6.8,11,16,21,-21])tree(rnd(4.5,7),g,x+rnd(-.8,.8),rnd(-7.5,-5.4),pick([0xffb7cf,0xff9fbe]));
    for(let i=0;i<4;i++){const l=P(GEO.cyl,M(0x7a5232),rnd(-12,12),.3,rnd(-5,-3.4),.3,rnd(1.6,2.6),.3,g);l.rotation.z=PI/2;l.rotation.y=rnd(-.5,.5);}
    flowers(g,36,-20,20,-5.6,-2.2,[0xff9ec4,0xffffff,0xff5d7a]);bigEgg(g,-9,-3.2,4,1.3);bigEgg(g,8.5,-3.8,12,1.4);
    for(let i=0;i<5;i++)hill(g,-48+i*24+rnd(-5,5),rnd(-62,-54),rnd(16,22),rnd(9,14),0xd9a6c8);
    const s=glow(0xffd0a0,60,.55);s.position.set(14,10,-70);g.add(s);
    for(let i=0;i<5;i++)cloud(g,rnd(-40,40),rnd(16,25),rnd(-52,-38),rnd(1.6,3),0xffd9e0);}},
 {sky:[0x4aa0e8,0xffe2a0,0xfff3c8],fog:0xffeec0,hemi:[0xfff6da,0xb8c880,.78],sun:[0xffe0a0,.76],air:[.25,0xfff2a0,.5],stars:0,ico:'🐔',col:'#e89a2f',
  build(g){ground(g,0xb4d468,.5);
    barn(g,-9.5,-11.5,1.3,.2);barn(g,13,-14,1.05,-.25);house(g,2.5,-15,4.4,3.2,0xfff0d0,false,0);
    fence(g,-25,-3.5,-5.4);fence(g,3.5,25,-5.4);
    [[-3,-8.5,0],[-1.6,-8.2,.5],[7.5,-7.5,.2],[18.5,-7,0],[-17,-7.4,.3],[-16,-8.6,0]].forEach(q=>hay(g,q[0],q[1],q[2]));
    flowers(g,22,-24,24,-7.2,-6.2,[0xffd23a],2.3);flowers(g,24,-20,20,-4.6,-2.2,[0xffffff,0xff5d7a,0xffd84a]);
    for(let i=0;i<16;i++)tree(rnd(3.5,6),g,rnd(-36,36),rnd(-34,-19),pick([0x6fb84f,0x86c452]));
    for(let i=0;i<5;i++)hill(g,-48+i*24+rnd(-5,5),rnd(-60,-52),rnd(16,22),rnd(6,10),0xcfd97a);
    const s=glow(0xffe9a0,70,.6);s.position.set(-18,16,-75);g.add(s);
    for(let i=0;i<5;i++)cloud(g,rnd(-40,40),rnd(16,25),rnd(-52,-38),rnd(1.6,3),0xfff0d0);}},
 {sky:[0x2f86d8,0x9fdcf0,0xe6fbff],fog:0xcdeef5,hemi:[0xffffff,0x90c8a8,.78],sun:[0xffffff,.72],air:[.6,0xffffff,1.2],stars:0,ico:'🌈',col:'#2b9db0',
  build(g,w){ground(g,0x73c86c,1.6);
    for(let i=0;i<7;i++)hill(g,-54+i*18+rnd(-4,4),rnd(-36,-27),rnd(11,15),rnd(5,9),pick([0x8fd67a,0x7fcc72]));
    for(let i=0;i<6;i++)hill(g,-50+i*20+rnd(-4,4),rnd(-62,-50),rnd(18,24),rnd(11,17),0x6fbf8a);
    w.mills=[windmill(g,-12.5,-11,1.25),windmill(g,7,-15,1.6),windmill(g,19,-10.5,1.05)];
    rainbow(g,4,-100,62);
    for(let i=0;i<10;i++)tree(rnd(2.6,4.4),g,rnd(-30,30),rnd(-17,-7.5),0x4fae5a);
    flowers(g,40,-22,22,-6,-2.2);bigEgg(g,-4.5,-3.6,8,1.3);bigEgg(g,13.5,-4.4,20,1.3);
    w.cl=[];for(let i=0;i<8;i++)w.cl.push(cloud(g,rnd(-45,45),rnd(15,25),rnd(-55,-36),rnd(1.6,3.2)));},
  tick(w,t){if(w.mills)for(let i=0;i<w.mills.length;i++)w.mills[i].rotation.z=-t*(.9+i*.25);if(w.cl)for(const c of w.cl){c.position.x+=.012;if(c.position.x>50)c.position.x=-50;}}},
 {sky:[0x0a1238,0x2a3c8a,0x5a6ab8],fog:0x2c3c80,hemi:[0xb4c4ff,0x3e6a5a,.9],sun:[0xc4d3ff,.55],air:[.45,0xd8ff7a,.22],stars:1,ico:'🌙',col:'#5a55b8',
  build(g,w){ground(g,0x79bf8a,.8);
    for(let i=0;i<30;i++)tree(rnd(3.5,7),g,rnd(-36,36),rnd(-36,-10),pick([0x3f8f6a,0x357f66,0x4a9a72]));
    for(const x of [-16,-9,9.5,17,23,-23])pine(rnd(3,4.6),g,x+rnd(-.6,.6),rnd(-8,-6.4),0x2f7f5a);
    for(const x of [-12,-4,4,12,20,-20])lamp(g,x,-5.4);
    for(let i=0;i<14;i++)mushroom(g,rnd(-21,21),rnd(-4.8,-2.4),rnd(.7,1.3));
    flowers(g,26,-22,22,-6,-2.2,[0xcfd8ff,0xffffff,0xb9a0ff]);bigEgg(g,-7,-3.4,5,1.3);bigEgg(g,6.5,-4,16,1.4);
    moon(g,-16,24,-90,7);
    for(let i=0;i<5;i++)hill(g,-48+i*24+rnd(-5,5),rnd(-60,-50),rnd(16,22),rnd(8,13),0x3f5f9a);
    for(let i=0;i<5;i++)cloud(g,rnd(-45,45),rnd(18,28),rnd(-70,-50),rnd(2,3.4),0x5d6bb0);
    w.shoot=glow(0xffffff,1.6,1);g.add(w.shoot);},
  tick(w,t){if(w.shoot){const k=(t*.25)%1;w.shoot.position.set(-60+k*150,34-k*16,-100);w.shoot.material.opacity=k<.25?Math.sin(k*4*PI):0;}}}
];
let worldNow=-1;const worldG=[];
function setWorld(i){
  if(i===worldNow)return;const w=WORLDS[i];
  if(worldNow>=0&&worldG[worldNow])scene.remove(worldG[worldNow]);
  if(!worldG[i]){const g=new THREE.Group();w.build(g,w);worldG[i]=g;}
  scene.add(worldG[i]);worldNow=i;
  skyMat.uniforms.a.value.set(w.sky[0]);skyMat.uniforms.b.value.set(w.sky[1]);skyMat.uniforms.c.value.set(w.sky[2]);
  scene.fog.color.copy(C(w.fog));hemi.color.copy(C(w.hemi[0]));hemi.groundColor.copy(C(w.hemi[1]));hemi.intensity=w.hemi[2];sun.color.copy(C(w.sun[0]));sun.intensity=w.sun[1];
  SNOW.g.setDrawRange(0,Math.round(SNOW.n*w.air[0]));SNOW.m.material.color.set(w.air[1]);SNOW.sp=w.air[2];SNOW.m.material.blending=w.stars?THREE.AdditiveBlending:THREE.NormalBlending;stars.visible=!!w.stars;
}

/* ---------- camera and screen ---------- */
const VIEW={w:20,h:12,hw:8,top:11,bot:-1.5,d:16,cy:4.5,shake:0,cx:0};
let W=1,H=1,PRX=1;
function resize(){
  W=innerWidth;H=innerHeight;PRX=Math.min(devicePixelRatio||1,QUAL.dpr);renderer.setPixelRatio(PRX);renderer.setSize(W,H,false);cam.aspect=W/H;
  const t=Math.tan(cam.fov/2*DEG),needH=11.2,needW=9;VIEW.d=Math.max(needH,needW/cam.aspect)/(2*t);VIEW.h=2*t*VIEW.d;VIEW.w=VIEW.h*cam.aspect;
  VIEW.hw=Math.min(9.5,VIEW.w/2-1.05);VIEW.bot=-VIEW.h*.115;VIEW.top=VIEW.bot+VIEW.h;VIEW.cy=VIEW.bot+VIEW.h/2;
  cam.updateProjectionMatrix();scene.fog.near=VIEW.d+12;scene.fog.far=VIEW.d+95;
  const k=H*PRX/(2*t);SPK.mat.uniforms.k.value=k;PUF.mat.uniforms.k.value=k;
}
/* graphics quality: steps down by itself when frames run long, and remembers it */
const QUAL={dpr:2,lv:0,acc:0,n:0,
  set(lv){QUAL.lv=lv;QUAL.dpr=[2,1.5,1.15,1][lv];renderer.shadowMap.enabled=lv<3;sun.castShadow=lv<3;resize();try{localStorage.setItem('bunnyQ',lv);}catch(e){}},
  feed(dt){if(document.hidden)return;QUAL.acc+=dt;QUAL.n++;if(QUAL.n>=90){const ft=QUAL.acc/QUAL.n;QUAL.acc=QUAL.n=0;if(ft>.024&&QUAL.lv<3)QUAL.set(QUAL.lv+(ft>.036?2:1)>3?3:QUAL.lv+(ft>.036?2:1));}}};
const _v=new THREE.Vector3();
function toScreen(x,y,z){_v.set(x,y,z).project(cam);return [(_v.x*.5+.5)*W,(.5-_v.y*.5)*H];}
/* floating words (+1, Eww!) */
const FT=(()=>{const pool=[];for(let i=0;i<14;i++){const d=document.createElement('div');d.className='ft';$('float').append(d);pool.push({d,t:0,x:0,y:0,z:0});}let k=0;
  return {add(tx,x,y,z,cls){const f=pool[k++%pool.length];f.d.textContent=tx;f.d.className='ft '+(cls||'');f.t=1;f.x=x;f.y=y;f.z=z||0;},
    update(dt){for(const f of pool){if(f.t<=0)continue;f.t-=dt*1.1;f.y+=dt*1.6;const [sx,sy]=toScreen(f.x,f.y,f.z),a=clamp(f.t*2.5,0,1);f.d.style.opacity=f.t<=0?0:a;f.d.style.transform='translate('+sx.toFixed(1)+'px,'+sy.toFixed(1)+'px) translate(-50%,-50%) scale('+(.6+back(1-f.t)*.5).toFixed(3)+')';}},
    clear(){for(const f of pool){f.t=0;f.d.style.opacity=0;}}};})();
