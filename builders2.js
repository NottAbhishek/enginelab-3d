'use strict';
// ---------- Rotary (Wankel) ----------
function trochoid(R,e,N){const p=[];for(let i=0;i<N;i++){const f=i/N*TAU;p.push(new THREE.Vector2(e*Math.cos(3*f)+R*Math.cos(f),e*Math.sin(3*f)+R*Math.sin(f)));}return p;}
function circlePts(r,N){const p=[];for(let i=0;i<N;i++){const a=i/N*TAU;p.push(new THREE.Vector2(r*Math.cos(a),r*Math.sin(a)));}return p;}
function rotorPts(R){
 const pts=[],bulge=0.13*R;
 for(let k=0;k<3;k++){
  const a0=(k*120+90)*DEG,a1=((k+1)*120+90)*DEG,A=[R*Math.cos(a0),R*Math.sin(a0)],B=[R*Math.cos(a1),R*Math.sin(a1)],am=a0+60*DEG;
  for(let j=0;j<14;j++){const t=j/14,off=bulge*Math.sin(Math.PI*t);pts.push(new THREE.Vector2(A[0]+(B[0]-A[0])*t+Math.cos(am)*off,A[1]+(B[1]-A[1])*t+Math.sin(am)*off));}
 }
 return pts;
}
function buildRotary(e){
 const C=RCOL,E=newE(e,C);E.period=6*Math.PI;
 const R=2.0,ec=0.28,w=1.5,t=0.22,nR=e.rotors,Wg=new THREE.Group();Wg.rotation.y=Math.PI/2;E.root.add(Wg);
 const inner=trochoid(R,ec,160),outerPts=inner.map(p=>p.clone().multiplyScalar(1.17));
 const total=(nR+1)*t+nR*w,zs=[],plates=[];
 let z=-total/2;plates.push(z);z+=t;
 for(let i=0;i<nR;i++){zs.push(z+w/2);z+=w;plates.push(z);z+=t;}
 const mH=mat(E,'housing',C.housing,{glass:true,metal:0.4}),mP=mat(E,'endplate',C.endplate,{glass:true,metal:0.4});
 // housings
 const hi=inst(E,Wg,'housing',[0,2.8,0]);
 zs.forEach(zc=>{const sh=new THREE.Shape(outerPts);sh.holes.push(new THREE.Path(inner));const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false});edge(add(hi,g,mH,0,0,zc-w/2),0.25);});
 const pi=inst(E,Wg,'endplate',[0,-2.8,0]);
 plates.forEach(zp=>{const sh=new THREE.Shape(outerPts);sh.holes.push(new THREE.Path(circlePts(0.5,24)));const g=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false});edge(add(pi,g,mP,0,0,zp),0.25);});
 // shaft
 const si=inst(E,Wg,'shaft'),sg=new THREE.Group();si.add(sg);const mS=mat(E,'shaft',C.shaft,{metal:0.7,rough:0.3});
 add(sg,cylZ(0.3,total+1.6,20),mS);
 zs.forEach((zc,i)=>{const ph=i*Math.PI;add(sg,cylZ(0.62,w*0.98,28),mS,ec*Math.cos(ph),ec*Math.sin(ph),zc);add(sg,cylZ(0.8,0.18,24),mS,-0.35*Math.cos(ph),-0.35*Math.sin(ph),zc-w/2-0.05);});
 add(sg,cylZ(1.3,0.3,36),mat(E,'shaft',0xaab4c3,{metal:0.7}),0,0,total/2+0.5);
 // rotors, seals, gears, chambers
 const ri=inst(E,Wg,'rotor'),sl=inst(E,Wg,'seal'),gi=inst(E,Wg,'gear'),ci=inst(E,Wg,'chamber',[0,0,0]);
 const mR=mat(E,'rotor',C.rotor,{metal:0.6,rough:0.3}),mSeal=mat(E,'seal',C.seal,{metal:0.7}),mG=mat(E,'gear',C.gear,{metal:0.7});
 const rg=rotorPts(R);E.rot=[];
 zs.forEach((zc,i)=>{
  const g=new THREE.Group();ri.add(g);const sh=new THREE.Shape(rg);sh.holes.push(new THREE.Path(circlePts(0.68,28)));
  add(g,new THREE.ExtrudeGeometry(sh,{depth:w*0.92,bevelEnabled:false}),mR,0,0,-w*0.46);
  const g2=new THREE.Group();sl.add(g2);
  for(let k=0;k<3;k++){const a=(k*120+90)*DEG;const s=add(g2,box(0.16,0.16,w*0.92),mSeal,R*Math.cos(a),R*Math.sin(a),0);s.rotation.z=a;}
  const g3=new THREE.Group();gi.add(g3);add(g3,new THREE.TorusGeometry(0.8,0.05,6,32),mG,0,0,-w*0.46);
  // stationary gear
  const st=new THREE.Group();st.position.set(0,0,zc-w*0.5-0.02);gi.add(st);add(st,cylZ(0.5,0.08,24),mG);
  for(let k=0;k<14;k++){const a=k/14*TAU;const b=add(st,box(0.09,0.12,0.08),mG,0.52*Math.cos(a),0.52*Math.sin(a),0);b.rotation.z=a;}
  E.rot.push({g,g2,g3,zc,orbs:[0,1,2].map(()=>{const m=mat(E,'chamber',0xff9a3c,{emissive:0xff9a3c,metal:0,rough:1});m.transparent=true;m.opacity=0.8;m.emissiveIntensity=0.7;
   const o=add(ci,new THREE.SphereGeometry(1,16,12),m);return{o,m};})});
  E.rot[i].g.position.z=zc;E.rot[i].g2.position.z=zc;E.rot[i].g3.position.z=zc;
 });
 E.dyn.chamber=true;
 // plugs
 const pgI=inst(E,Wg,'plug',[0,4.2,0]),mPl=mat(E,'plug',0xf1f5f9,{metal:0.2}),mPm=mat(E,'plug',0x6b7280,{metal:0.8});E.spk=[];
 const topY=x=>{let b=null;inner.forEach(p=>{if(p.y>0&&(!b||Math.abs(p.x-x)<Math.abs(b.x-x)))b=p;});return b?b.y:R-ec;};
 zs.forEach(zc=>[-0.5,0.5].forEach(x=>{const y=topY(x),g=new THREE.Group();g.position.set(x,y,zc);pgI.add(g);add(g,cylY(0.09,1.4,12),mPl,0,0.7,0);add(g,cylY(0.13,0.3,12),mPm,0,1.45,0);
  const sp=add(g,new THREE.SphereGeometry(0.18,10,8),new THREE.MeshBasicMaterial({color:0xbfe6ff}),0,-0.15,0);sp.visible=false;E.spk.push({m:sp,x});}));
 // ports
 const mI=mat(E,'intake',RCOL.intake,{metal:0.3}),mX=mat(E,'exhaust',RCOL.exhaust,{metal:0.6,emissive:0x000000});
 const rh=a=>{const A=R+ec,B=R-ec;return A*B/Math.sqrt((B*Math.cos(a))**2+(A*Math.sin(a))**2);};
 const port=(part,ang,m)=>{const v=[Math.cos(ang)*1.8,Math.sin(ang)*1.8,0];const g=inst(E,Wg,part,v);
  zs.forEach(zc=>{const q=new THREE.Group();q.rotation.z=ang-Math.PI/2;q.position.z=zc;g.add(q);add(q,cylY(0.38,1.4,20),m,0,rh(ang)*1.17+0.55,0);add(q,cylY(0.5,0.12,20),m,0,rh(ang)*1.17+0.05,0);});};
 port('intake',-45*DEG,mI);port('exhaust',-135*DEG,mX);
 E.upd=(th,tm,rf)=>{
  sg.rotation.z=th;
  E.rot.forEach((o,i)=>{
   const ang=th+i*Math.PI,cx=ec*Math.cos(ang),cy=ec*Math.sin(ang),ph=ang/3;
   [o.g,o.g2,o.g3].forEach(g=>{g.position.x=cx;g.position.y=cy;g.rotation.z=ph;});
   o.orbs.forEach((ob,k)=>{
    const eta=ph+(k*120+60)*DEG,r=rh(eta)*0.78,vol=Math.abs(Math.cos(eta));
    ob.o.position.set(Math.cos(eta)*r,Math.sin(eta)*r,o.zc);const s=0.2+0.32*vol;ob.o.scale.set(s,s,w*0.28);
    const d=mod(eta/DEG,360),idx=Math.floor(d/90);const cols=[0xffcf48,0xff5a1f,0x7b8494,0x4cc9f0];
    ob.m.color.setHex(cols[idx]);ob.m.emissive.setHex(cols[idx]);ob.m.emissiveIntensity=0.6+(E.hlChamber||0);
    if(i===0&&k===0)E.cur=d;
   });
  });
  E.spk.forEach(s=>{let on=false;E.rot.forEach((o,i)=>{for(let k=0;k<3;k++){const d=mod(((th+i*Math.PI)/3+(k*120+60)*DEG)/DEG,360);if(d>82&&d<98)on=true;}});s.m.visible=on;});
  mX.userData.ember=0.04+0.4*rf;mX.emissive.setHex(0xff4a10);
 };
 E.stroke=()=>['Compression','Power','Exhaust','Intake'][Math.floor(E.cur/90)%4];
 E.strokeText=s=>strokeTextFor(e,s);
 finish(E);return E;
}
// ---------- Electric motor ----------
function gearMesh(E,part,r,th,teeth,color){
 const g=new THREE.Group(),m=mat(E,part,color,{metal:0.7,rough:0.35});
 add(g,cylZ(r,th,28),m);
 for(let i=0;i<teeth;i++){const a=i/teeth*TAU;const b=add(g,box(r*0.18,r*0.3,th),m,Math.cos(a)*r,Math.sin(a)*r,0);b.rotation.z=a;}
 return g;
}
function buildEV(e){
 const C=ECOL,E=newE(e,C);E.period=TAU;
 const Wg=new THREE.Group();Wg.rotation.y=Math.PI/2;E.root.add(Wg);
 const len=2.4,Ro=2.35;
 // housing
 const hi=inst(E,Wg,'housing',[0,0,-4.5]),mH=mat(E,'housing',C.housing,{glass:true,ds:true,metal:0.4});
 const hg=new THREE.CylinderGeometry(Ro,Ro,len+0.2,48,1,true);hg.rotateX(Math.PI/2);add(hi,hg,mH);
 for(let i=0;i<7;i++)add(hi,cylZ(Ro+0.08,0.07,48),mat(E,'housing',0x6e7a92,{metal:0.5}),0,0,-len/2+i*len/6);
 [-1,1].forEach(k=>edge(add(hi,cylZ(Ro,0.12,48),mat(E,'housing',C.housing,{glass:true,metal:0.4}),0,0,k*(len/2+0.15))));
 // stator
 const si=inst(E,Wg,'stator',[0,0,-2.6]);
 const sh=new THREE.Shape(circlePts(2.1,48));sh.holes.push(new THREE.Path(circlePts(1.45,40)));
 const sg=new THREE.ExtrudeGeometry(sh,{depth:len,bevelEnabled:false});add(si,sg,mat(E,'stator',C.stator,{metal:0.6,rough:0.4}),0,0,-len/2);
 // windings
 const wi=inst(E,Wg,'winding',[0,0,-2.6]);E.phase=[0,1,2].map(p=>mat(E,'winding',[0xef4444,0x22c55e,0x3b82f6][p],{emissive:[0xef4444,0x22c55e,0x3b82f6][p],metal:0.3,rough:0.5}));
 for(let j=0;j<12;j++){const g=new THREE.Group();g.rotation.z=j*30*DEG;wi.add(g);edge(add(g,box(0.36,0.5,len+0.7),E.phase[j%3],1.66,0,0),0.4);}
 // rotor + magnets
 const ro=inst(E,Wg,'rotor'),rg=new THREE.Group();ro.add(rg);add(rg,cylZ(1.2,len*0.95,40),mat(E,'rotor',C.rotor,{metal:0.6,rough:0.3}));
 const mg=inst(E,Wg,'magnet'),mgG=new THREE.Group();mg.add(mgG);
 for(let j=0;j<8;j++){const g=new THREE.Group();g.rotation.z=j*45*DEG;mgG.add(g);add(g,box(0.26,0.85,len*0.92),mat(E,'magnet',j%2?0x2563eb:0xe11d48,{metal:0.5}),1.28,0,0);}
 // shaft
 const hs=inst(E,Wg,'shaft'),shG=new THREE.Group();hs.add(shG);const mS=mat(E,'shaft',C.shaft,{metal:0.8,rough:0.25});
 add(shG,cylZ(0.4,len+3.4,24),mS,0,0,1.0);add(shG,box(0.12,0.12,0.5),mat(E,'shaft',0xffffff),0,0.4,-0.8);
 // gearbox
 const gb=inst(E,Wg,'gearbox',[0,0,3.4]),zg=len/2+1.2;
 const gh=add(gb,box(4.2,4.4,1.2),mat(E,'gearbox',C.gearbox,{glass:true,metal:0.4}),0.6,-0.9,zg);edge(gh);
 const gA=gearMesh(E,'gearbox',0.5,0.2,12,0xc7cdd8);gA.position.set(0,0,zg);gb.add(gA);
 const gB=gearMesh(E,'gearbox',1.1,0.2,26,0xaab4c3);gB.position.set(0,-1.6,zg);gb.add(gB);
 const gC=gearMesh(E,'gearbox',0.45,0.22,10,0xc7cdd8);gC.position.set(0,-1.6,zg+0.22);gb.add(gC);
 const gD=gearMesh(E,'gearbox',1.2,0.2,28,0xaab4c3);gD.position.set(1.65,-1.6,zg+0.22);gb.add(gD);
 // inverter
 const ii=inst(E,Wg,'inverter',[0,3,0]),mI=mat(E,'inverter',C.inverter,{metal:0.5});
 edge(add(ii,box(2.2,0.8,3.2),mI,0,Ro+0.75,0));
 for(let i=0;i<8;i++)add(ii,box(2.0,0.25,0.06),mat(E,'inverter',0x1e293b),0,Ro+1.28,-1.2+i*0.34);
 [-0.6,0,0.6].forEach((z,i)=>add(ii,cylY(0.09,0.8,10),E.phase[i].clone(),0,Ro-0.05,z));
 E.upd=(th,tm,rf)=>{
  rg.rotation.z=th;mgG.rotation.z=th;shG.rotation.z=th;
  gA.rotation.z=th;gB.rotation.z=-th*0.5/1.1;gC.rotation.z=gB.rotation.z;gD.rotation.z=th*(0.5/1.1)*(0.45/1.2);
  const te=th*4;E.phase.forEach((m,p)=>{m.emissiveIntensity=0.05+0.95*(0.5+0.5*Math.sin(te-p*TAU/3));});
  E.te=te;
 };
 E.stroke=()=>-1;
 finish(E);return E;
}
function buildEngine(e){return e.family==='rotary'?buildRotary(e):e.family==='ev'?buildEV(e):buildPiston(e);}
