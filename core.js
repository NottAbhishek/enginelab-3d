'use strict';
const DEG=Math.PI/180,TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mod=(a,n)=>((a%n)+n)%n;
let E=null;                 // current built engine
const sc=new THREE.Scene();
const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
const camera=new THREE.PerspectiveCamera(38,1,0.1,600);
sc.add(new THREE.HemisphereLight(0xdfe9ff,0x1a1f2b,0.95));
const kl=new THREE.DirectionalLight(0xffffff,1.1);kl.position.set(6,10,8);sc.add(kl);
const rl=new THREE.DirectionalLight(0x5ac8ff,0.6);rl.position.set(-8,3,-6);sc.add(rl);
const wl=new THREE.PointLight(0xff8a3a,0.7,80);wl.position.set(0,-6,8);sc.add(wl);
const grid=new THREE.GridHelper(80,80,0x2a3550,0x182034);sc.add(grid);
const orbit={az:0.85,pol:1.15,dist:22,target:new THREE.Vector3(),auto:true,min:5,max:80};
function updateCam(){
 const sp=Math.sin(orbit.pol),cp=Math.cos(orbit.pol);
 camera.position.set(orbit.target.x+orbit.dist*sp*Math.sin(orbit.az),orbit.target.y+orbit.dist*cp,orbit.target.z+orbit.dist*sp*Math.cos(orbit.az));
 camera.lookAt(orbit.target);
}
function resize(){
 const w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight;
 if(!w||!h)return;
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
}
window.addEventListener('resize',resize);

// ---------- helpers ----------
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const cylX=(r,l,s=28)=>{const g=new THREE.CylinderGeometry(r,r,l,s);g.rotateZ(Math.PI/2);return g;};
const cylY=(r,l,s=28)=>new THREE.CylinderGeometry(r,r,l,s);
const cylZ=(r,l,s=28)=>{const g=new THREE.CylinderGeometry(r,r,l,s);g.rotateX(Math.PI/2);return g;};
function newE(e,colors){return{e,colors,root:new THREE.Group(),insts:[],mats:{},glass:[],pick:[],period:4*Math.PI,parts:partIds(e),upd:()=>{},stroke:()=>-1,dyn:{}};}
function mat(E,part,color,o={}){
 const m=new THREE.MeshStandardMaterial({color,metalness:o.metal!==undefined?o.metal:0.5,roughness:o.rough!==undefined?o.rough:0.42,side:o.ds?THREE.DoubleSide:THREE.FrontSide});
 if(o.glass){m.transparent=true;m.userData.glass=true;E.glass.push(m);}
 if(o.emissive!==undefined){m.emissive=new THREE.Color(o.emissive);}
 (E.mats[part]=E.mats[part]||[]).push(m);return m;
}
function add(p,geo,m,x=0,y=0,z=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o;}
function edge(m,op=0.35){const l=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,30),new THREE.LineBasicMaterial({color:0x000000,transparent:true,opacity:op}));l.raycast=()=>{};m.add(l);return l;}
function inst(E,parent,part,ex){const g=new THREE.Group();g.userData={part,ex:new THREE.Vector3(...(ex||[0,0,0]))};parent.add(g);E.insts.push(g);return g;}
function finish(E){E.insts.forEach(g=>g.traverse(o=>{if(o.isMesh){o.userData.part=g.userData.part;E.pick.push(o);}}));}
function setXray(x){
 if(!E)return;
 E.glass.forEach(m=>{m.opacity=1-0.88*x;m.transparent=x>0.01;m.depthWrite=x<0.15;m.needsUpdate=true;});
}
function helixGeo(rad,h,turns,tube){
 const pts=[],N=turns*10;
 for(let i=0;i<=N;i++){const t=i/N,a=t*turns*TAU;pts.push(new THREE.Vector3(Math.cos(a)*rad,t*h,Math.sin(a)*rad));}
 return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),N*2,tube,6,false);
}
function tube(pts,r){return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]))),20,r,10,false);}
const lerpArr=(a,b,t)=>a+(b-a)*t;
function lobeGeo(){
 const pts=[];
 for(let i=0;i<48;i++){const a=i/48*TAU;let d=a-Math.PI/2;d=((d+Math.PI)%TAU+TAU)%TAU-Math.PI;const r=0.2+0.15*Math.exp(-d*d/0.3);pts.push(new THREE.Vector2(r*Math.cos(a),r*Math.sin(a)));}
 const sh=new THREE.Shape(pts);
 const g=new THREE.ExtrudeGeometry(sh,{depth:0.15,bevelEnabled:false});
 g.translate(0,0,-0.075);g.rotateY(Math.PI/2);return g;
}

// ---------- layout for piston engines ----------
function fireAngles(order){const n=order.length,F=[];order.forEach((c,i)=>{F[c-1]=i*720/n;});return F;}
function layoutFor(e){
 const cyls=[],pins=[];let rows;
 if(e.layout==='inline'){
  rows=[{beta:0,xo:0}];const F=fireAngles(e.fire);
  for(let i=0;i<e.n;i++){const x=i*1.25;pins.push({x,phi:mod(-F[i],360),w:0.5});cyls.push({row:0,slot:i,x,F:F[i],phi:mod(-F[i],360),num:i+1});}
 }else if(e.layout==='flat'){
  rows=[{beta:90,xo:0},{beta:-90,xo:0}];const F=fireAngles(e.fire);
  for(let k=0;k<e.n;k++){
   const ci=e.slotCyl[k]-1,row=k%2,x=k*1.3,phi=mod(rows[row].beta-F[ci],360);
   pins.push({x,phi,w:0.5});cyls.push({row,slot:k,x,F:F[ci],phi,num:ci+1});
  }
 }else{
  rows=e.layout==='v'?[{beta:-e.vAngle/2,xo:-0.3},{beta:e.vAngle/2,xo:0.3}]:e.rows.map((b,i)=>({beta:b,xo:(i-1.5)*0.6}));
  const slots=e.n/rows.length,pitch=e.layout==='v'?1.55:2.4;
  const span=Math.max(...rows.map(r=>r.xo))-Math.min(...rows.map(r=>r.xo));
  for(let s=0;s<slots;s++)pins.push({x:s*pitch,phi:e.pins[s],w:span+0.55});
  rows.forEach((rw,ri)=>{for(let s=0;s<slots;s++)cyls.push({row:ri,slot:s,x:s*pitch+rw.xo,phi:e.pins[s],th0:mod(rw.beta-e.pins[s],360)});});
  const sorted=cyls.map((c,i)=>({c,i})).sort((a,b)=>a.c.th0-b.c.th0||a.i-b.i);
  sorted.forEach((o,k)=>{o.c.F=o.c.th0+360*(k%2);});
  cyls.forEach((c,i)=>{c.num=i+1;});
 }
 let mn=1e9,mx=-1e9;
 cyls.forEach(c=>{mn=Math.min(mn,c.x-0.7);mx=Math.max(mx,c.x+0.7);});pins.forEach(p=>{mn=Math.min(mn,p.x-p.w/2-0.2);mx=Math.max(mx,p.x+p.w/2+0.2);});
 const sh=(mn+mx)/2;cyls.forEach(c=>{c.x-=sh;c.beta=rows[c.row].beta*DEG;c.phi*=DEG;c.F*=DEG;});pins.forEach(p=>{p.x-=sh;p.phi*=DEG;});
 rows.forEach((r,i)=>{const cs=cyls.filter(c=>c.row===i);r.xmin=Math.min(...cs.map(c=>c.x))-0.7;r.xmax=Math.max(...cs.map(c=>c.x))+0.7;});
 return{cyls,pins,rows,xmin:mn-sh,xmax:mx-sh};
}
const gasC={hot:new THREE.Color(0xffd36b),fire:new THREE.Color(0xff5a1f),dark:new THREE.Color(0x8a2a14),grey:new THREE.Color(0x7b8494),blue:new THREE.Color(0x4cc9f0),yel:new THREE.Color(0xffcf48)};
const tmpC=new THREE.Color();
function gasState(psi,out){ // psi degrees 0..720 ; returns opacity, fills out color
 if(psi<90){out.lerpColors(gasC.hot,gasC.fire,psi/90);return 0.9;}
 if(psi<180){out.lerpColors(gasC.fire,gasC.dark,(psi-90)/90);return 0.9-0.5*(psi-90)/90;}
 if(psi<360){out.copy(gasC.grey);return 0.3;}
 if(psi<540){out.copy(gasC.blue);return 0.3+0.15*(psi-360)/180;}
 out.lerpColors(gasC.blue,gasC.yel,(psi-540)/180);return 0.45+0.25*(psi-540)/180;
}
function valveLift(psi,center,half){let d=(psi-center+TAU)%(2*TAU)-TAU;d=Math.abs(d);if(d>=half)return 0;return 0.5*(1+Math.cos(Math.PI*d/half));}
const STROKE_NAMES=['Power','Exhaust','Intake','Compression'];

// ---------- piston-engine builder ----------
function buildPiston(e){
 const C=PCOL,E=newE(e,C),lay=layoutFor(e),root=E.root;
 const S=e.stroke/e.bore,r=S/2,L=Math.max(1.75*S,r*3.1+0.2),chH=0.55,gap=0.15,D=r+L+chH+gap,Rc=r+0.95,headH=0.75,camY=D+1.05;
 const diesel=e.fuel==='Diesel';
 E.cyls=lay.cyls;
 const banks=lay.rows.map(rw=>{const g=new THREE.Group();g.rotation.x=rw.beta*DEG;root.add(g);return g;});
 const sg=ri=>lay.rows[ri].beta<0?-1:1;
 const mBlock=mat(E,'block',C.block,{glass:true,metal:0.35,rough:0.55}),mBlockDS=mat(E,'block',C.block,{glass:true,ds:true,metal:0.35,rough:0.55}),mLiner=mat(E,'block',0x5b667a,{glass:true,ds:true});
 // block
 const bi=inst(E,root,'block');
 const ccLen=lay.xmax-lay.xmin+1.4;
 const cg=new THREE.CylinderGeometry(Rc,Rc,ccLen,40,1,true);cg.rotateZ(Math.PI/2);add(bi,cg,mBlockDS,(lay.xmin+lay.xmax)/2,0,0);
 const yb=Math.max(0.2,Rc*0.5),ll=2*r+1.1;
 lay.rows.forEach((rw,ri)=>{
  const bg=inst(E,banks[ri],'block'),len=rw.xmax-rw.xmin;
  const b=add(bg,box(len,D-yb,1.5),mBlock,(rw.xmin+rw.xmax)/2,(yb+D)/2,0);edge(b);
  lay.cyls.filter(c=>c.row===ri).forEach(c=>add(bg,new THREE.CylinderGeometry(0.5,0.5,ll,24,1,true),mLiner,c.x,D-ll/2,0));
 });
 // crank
 const ci=inst(E,root,'crank'),crankG=new THREE.Group();ci.add(crankG);
 const mCrank=mat(E,'crank',C.crank,{metal:0.7,rough:0.3});
 add(crankG,cylX(0.26,lay.xmax-lay.xmin+1.8,20),mCrank,(lay.xmin+lay.xmax)/2-0.1,0,0);
 lay.pins.forEach(p=>{
  const pg=new THREE.Group();pg.position.x=p.x;pg.rotation.x=p.phi;crankG.add(pg);
  add(pg,cylX(0.19,p.w,20),mCrank,0,r,0);
  [-1,1].forEach(k=>{
   add(pg,box(0.14,r+0.9,0.8),mCrank,k*(p.w/2+0.08),(r-0.3)/2,0);
   add(pg,box(0.14,0.5,1.0),mCrank,k*(p.w/2+0.08),-0.6,0);
  });
 });
 const px=lay.xmin-0.2;
 const pul=add(crankG,cylX(0.6,0.35,28),mCrank,px,0,0);add(pul,box(0.4,0.1,0.1),mat(E,'crank',0xffffff),0,0.6,0);
 // flywheel
 const fi=inst(E,root,'flywheel',[2.6,0,0]),fw=new THREE.Group();fw.position.x=lay.xmax+0.6;fi.add(fw);
 add(fw,cylX(Rc*0.92,0.3,40),mat(E,'flywheel',C.flywheel,{metal:0.7}));
 add(fw,cylX(Rc*0.97,0.2,48),mat(E,'flywheel',0x4a5260,{metal:0.5}),0.05,0,0);
 for(let i=0;i<8;i++){const a=i/8*TAU;add(fw,cylX(0.2,0.34,12),mat(E,'flywheel',0x1b2030),0,Math.cos(a)*Rc*0.55,Math.sin(a)*Rc*0.55);}
 // oil pan
 const oi=inst(E,root,'oilpan',[0,-1.9,0]);
 const pan=add(oi,box(ccLen*0.95,0.95,Rc*1.7),mat(E,'oilpan',C.oilpan,{glass:true,metal:0.4}),(lay.xmin+lay.xmax)/2,-Rc-0.3,0);edge(pan);
 add(oi,cylY(0.12,0.12,12),mat(E,'oilpan',0xd1d5db),(lay.xmin+lay.xmax)/2,-Rc-0.82,0);
 // per-bank parts
 const mHead=mat(E,'head',C.head,{glass:true,metal:0.35,rough:0.5}),mCover=mat(E,'head',0x8895ad,{glass:true,metal:0.35});
 const mCam=mat(E,'cam',C.cam,{metal:0.6,rough:0.35}),mShaft=mat(E,'cam',0xb0b6c2);
 const mInt=mat(E,'valve',0x45c8f5),mExh=mat(E,'valve',0xff7a3d),mStem=mat(E,'valve',0xdfe3ea,{metal:0.8}),mSpr=mat(E,'valve',0xe5e7eb,{metal:0.8,rough:0.3});
 const mIntake=mat(E,'intake',C.intake,{metal:0.3,rough:0.5}),mExhaust=mat(E,'exhaust',C.exhaust,{metal:0.6,rough:0.5,emissive:0x000000});
 const mTim=mat(E,'timing',C.timing,{glass:true}),mChain=mat(E,'timing',0x2b3140,{metal:0.8}),mSpk=mat(E,'timing',0xcbd5e1,{metal:0.7});
 const mPlug=mat(E,'ignition',0xf1f5f9,{metal:0.2,rough:0.5}),mPlugM=mat(E,'ignition',0x6b7280,{metal:0.8}),mPlugC=mat(E,'ignition',0x222831);
 const mPist=mat(E,'piston',C.piston,{metal:0.7,rough:0.28}),mRing=mat(E,'piston',0x333a46),mPin=mat(E,'piston',0x9ca3af);
 const mRod=mat(E,'rod',C.rod,{metal:0.75,rough:0.3});
 const mTurbo=mat(E,'turbo',C.turbo,{metal:0.5}),mTurboD=mat(E,'turbo',0x3b3f4a,{metal:0.8});
 const mGas=new THREE.MeshStandardMaterial({color:0xff9a3c,emissive:0xff9a3c,emissiveIntensity:0.6,transparent:true,opacity:0.5,depthWrite:false});
 E.mats.chamber=[];E.dyn.chamber=true;
 const lg=lobeGeo(),spg=helixGeo(0.1,0.45,6,0.022);
 E.pist=[];E.rods=[];E.gas=[];E.valves=[];E.lobes=[];E.spk=[];E.sprk=[];E.turbos=[];
 lay.rows.forEach((rw,ri)=>{
  const s=sg(ri),cs=lay.cyls.filter(c=>c.row===ri),len=rw.xmax-rw.xmin,xc=(rw.xmin+rw.xmax)/2,B=banks[ri];
  // head
  const hi=inst(E,B,'head',[0,1.0,0]);
  edge(add(hi,box(len,headH,1.5),mHead,xc,D+headH/2,0));
  edge(add(hi,box(len-0.2,0.75,1.12),mCover,xc,D+headH+0.375,0));
  // cams
  const cm=inst(E,B,'cam',[0,2.4,0]);
  [-1,1].forEach(k=>{const z=k*s*0.3;add(cm,cylX(0.1,len+0.3,12),mShaft,xc,camY,z);
   cs.forEach(c=>[-0.2,0.2].forEach(dx=>{const pv=new THREE.Group();pv.position.set(c.x+dx,camY,z);cm.add(pv);add(pv,lg,mCam);E.lobes.push({g:pv,c,center:(k<0?450:270)*DEG});}));});
  // valves
  const vi=inst(E,B,'valve',[0,1.7,0]);
  cs.forEach(c=>[-1,1].forEach(k=>[-0.2,0.2].forEach(dx=>{
   const z=k*s*0.3,vg=new THREE.Group();vg.position.set(c.x+dx,0,z);vi.add(vg);
   add(vg,cylY(0.04,0.82,10),mStem,0,D+0.44,0);
   add(vg,new THREE.CylinderGeometry(0.06,0.18,0.07,18),k<0?mInt:mExh,0,D+0.03,0);
   add(vg,cylY(0.09,0.05,12),mStem,0,D+0.82,0);
   const sgp=new THREE.Group();sgp.position.set(c.x+dx,D+0.3,z);vi.add(sgp);add(sgp,spg,mSpr);
   E.valves.push({g:vg,sp:sgp,c,center:(k<0?450:270)*DEG});
  })));
  // ignition
  const ii=inst(E,B,'ignition',[0,3.3,0]);
  cs.forEach(c=>{
   const pg=new THREE.Group();pg.position.set(c.x,0,0);ii.add(pg);
   if(diesel){
    add(pg,cylY(0.08,1.4,12),mPlugM,0,D+0.9,0);add(pg,cylY(0.14,0.4,14),mPlugC,0,D+1.75,0);
    const cone=add(pg,new THREE.ConeGeometry(0.3,0.55,14,1,true).rotateX(Math.PI),new THREE.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:0.8,side:THREE.DoubleSide}),0,D-0.25,0);cone.visible=false;E.spk.push({m:cone,c,diesel:true});
   }else{
    add(pg,cylY(0.07,1.55,12),mPlug,0,D+0.95,0);add(pg,cylY(0.1,0.12,6),mPlugM,0,D+0.6,0);add(pg,cylY(0.1,0.3,12),mPlugC,0,D+1.85,0);add(pg,cylY(0.03,0.2,8),mPlugM,0,D+0.1,0);
    const sp=add(pg,new THREE.SphereGeometry(0.16,10,8),new THREE.MeshBasicMaterial({color:0xbfe6ff}),0,D+0.05,0);sp.visible=false;E.spk.push({m:sp,c,diesel:false});
   }
  });
  // intake
  const ni=inst(E,B,'intake',[0,0.8,-s*1.5]);
  cs.forEach(c=>add(ni,tube([[c.x,D+0.4,-s*0.7],[c.x,D+0.5,-s*1.0],[c.x,D+0.95,-s*1.25],[c.x,D+1.3,-s*1.3]],0.14),mIntake));
  add(ni,cylX(0.34,len,20),mIntake,xc,D+1.3,-s*1.3);
  add(ni,cylX(0.28,1.0,20),mIntake,rw.xmax+0.3,D+1.3,-s*1.3);
  // exhaust
  const xe=rw.xmax+0.5,xi=inst(E,B,'exhaust',[0,-0.5,s*1.5]);
  cs.forEach(c=>add(xi,tube([[c.x,D+0.35,s*0.7],[c.x,D+0.35,s*1.0],[c.x,D+0.1,s*1.28],[c.x,D-0.3,s*1.4]],0.14),mExhaust));
  add(xi,cylX(0.2,xe-rw.xmin+0.3,16),mExhaust,(rw.xmin+xe)/2,D-0.3,s*1.4);
  if(!e.turbo)add(xi,cylX(0.22,1.4,16),mExhaust,xe+0.9,D-0.3,s*1.4);
  // turbo
  if(e.turbo){
   const ti=inst(E,B,'turbo',[2.4,0.3,0]),tg=new THREE.Group();tg.position.set(xe+0.6,D-0.3,s*1.4);ti.add(tg);
   add(tg,new THREE.SphereGeometry(0.55,18,14),mTurbo,-0.35,0,0);
   add(tg,cylX(0.2,1.0,14),mTurboD,0.1,0,0);
   const cg2=new THREE.CylinderGeometry(0.55,0.3,0.7,22);cg2.rotateZ(Math.PI/2);add(tg,cg2,mTurbo,0.65,0,0);
   const wh=new THREE.Group();wh.position.x=0.7;tg.add(wh);for(let i=0;i<6;i++){const b=add(wh,box(0.08,0.4,0.05),mTurboD);b.rotation.x=i/6*Math.PI;}
   E.turbos.push(wh);
   add(ti,tube([[xe+1.25,D-0.2,s*1.4],[xe+1.25,D+1.7,s*0.8],[rw.xmax+0.6,D+2.0,-s*0.6],[rw.xmax+0.7,D+1.5,-s*1.3]],0.17),mTurbo);
  }
  // timing
  const tm=inst(E,B,'timing',[-2.4,0,0]),xF=lay.xmin-0.9;
  add(tm,box(0.3,camY+0.8,1.5),mTim,xF-0.1,(camY+0.2)/2,0);
  const csp=add(tm,cylX(0.4,0.14,24),mSpk,xF+0.15,0,0);add(csp,box(0.16,0.12,0.12),mChain,0,0.4,0);E.sprk.push({m:csp,k:1});
  [-1,1].forEach(k=>{const z=k*s*0.3;const sp=add(tm,cylX(0.46,0.14,24),mSpk,xF+0.15,camY,z);add(sp,box(0.16,0.12,0.12),mChain,0,0.46,0);E.sprk.push({m:sp,k:0.5});
   const dy=camY,dz=z,len2=Math.hypot(dy,dz),sgm=add(tm,box(0.1,len2,0.04),mChain,xF+0.15,dy/2,dz/2);sgm.rotation.x=Math.atan2(dz,dy);});
  const dz2=0.6*s*-1,s3=add(tm,box(0.1,0.04,0.6),mChain,xF+0.15,camY+0.46,0);
  // pistons, rods, chambers
  const pi=inst(E,B,'piston'),ri2=inst(E,B,'rod'),gi=inst(E,B,'chamber',[0,0.6,0]);
  cs.forEach(c=>{
   const pg=new THREE.Group();pi.add(pg);
   add(pg,cylY(0.48,0.9,28),mPist,0,0.1,0);
   [0.38,0.3].forEach(y=>add(pg,cylY(0.49,0.04,28),mRing,0,y,0));
   add(pg,cylX(0.1,0.7,12),mPin,0,0,0);
   if(diesel)add(pg,cylY(0.26,0.02,20),mat(E,'piston',0x2d3340),0,0.56,0);
   E.pist.push({g:pg,c});
   const rg=new THREE.Group();ri2.add(rg);
   const bigG=cylX(0.3,0.2,20);add(rg,bigG,mRod);add(rg,cylX(0.15,0.2,14),mRod,0,L,0);add(rg,box(0.12,L-0.6,0.22),mRod,0,L/2,0);
   E.rods.push({g:rg,c});
   const gmat=mGas.clone();E.mats.chamber.push(gmat);const gm=new THREE.Mesh(new THREE.CylinderGeometry(0.46,0.46,1,20),gmat);gi.add(gm);E.gas.push({m:gm,c,mat:gmat});
  });
 });
 // update
 const col=new THREE.Color();
 E.upd=(th,t,rf)=>{
  E.pist.forEach((o,i)=>{
   const c=o.c,a=th+c.phi-c.beta,d=r*Math.cos(a),es=r*Math.sin(a),s=d+Math.sqrt(L*L-es*es);
   o.g.position.set(c.x,s,0);
   const rd=E.rods[i];rd.g.position.set(c.x,d,es);rd.g.rotation.x=Math.atan2(-es,s-d);
   const crown=s+chH,h=Math.max(0.05,D-crown),gm=E.gas[i].m;gm.scale.set(1,h,1);gm.position.set(c.x,crown+h/2,0);
  });
  E.gas.forEach(o=>{const psi=mod(th-o.c.F,2*TAU)/DEG;const op=gasState(psi,col);o.mat.color.copy(col);o.mat.emissive.copy(col);o.mat.opacity=Math.min(1,op+(E.hlChamber||0)*0.3);o.mat.emissiveIntensity=0.6+(E.hlChamber||0);});
  E.cur=mod(th-E.cyls[0].F,2*TAU)/DEG;
  E.valves.forEach(v=>{const psi=mod(th-v.c.F,2*TAU);const l=valveLift(psi,v.center,115*DEG);v.g.position.y=-l*0.15;v.sp.scale.y=1-0.25*l;});
  E.lobes.forEach(l=>{l.g.rotation.x=Math.PI+(th-l.c.F-l.center)/2;});
  E.spk.forEach(o=>{const psi=mod(th-o.c.F,2*TAU)/DEG;o.m.visible=o.diesel?(psi>708||psi<25):(psi>704||psi<8);});
  E.sprk.forEach(o=>{o.m.rotation.x=th*o.k;});
  crankG.rotation.x=th;fw.rotation.x=th;
  E.turbos.forEach(w=>{w.rotation.x+=0.05+rf*0.8;});
  mExhaust.emissive.setHex(0xff4a10);mExhaust.userData.ember=0.04+0.4*rf;
 };
 E.stroke=()=>STROKE_NAMES[Math.floor(E.cur/180)%4];
 E.strokeText=s=>strokeTextFor(e,s);
 finish(E);return E;
}
function strokeTextFor(e,s){
 const d=e.fuel==='Diesel',R=e.family==='rotary';
 const T={Intake:R?'The rotor face uncovers the intake port; the chamber grows and fills with air and fuel.':'Piston goes down, intake valves open, air'+(d?'':' and fuel')+' rushes in.',
 Compression:R?'The chamber shrinks as the rotor turns, squeezing the charge.':'Valves close and the piston rises, squeezing the charge'+(d?' until it is hot enough to ignite diesel.':'.'),
 Power:d?'Fuel is injected into hot air, ignites, and the expanding gas shoves the piston down. This is the only stroke that makes work.':'The spark ignites the mix and the expanding gas shoves the piston down. This is the only stroke that makes work.',
 Exhaust:R?'The rotor face uncovers the exhaust port and pushes burnt gas out.':'The exhaust valves open and the piston rises, pushing burnt gas out.'};
 return T[s]||'';
}
