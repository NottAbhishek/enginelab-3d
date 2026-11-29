'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const st={cur:null,run:false,slow:false,theta:0,rpm:1500,ex:0,xr:0.6,iso:false,sel:null,hov:null,tab:'part',step:0,build:false,t:0,over:null};
let lastStroke='',rebuildOver=null;
const hexs=h=>'#'+h.toString(16).padStart(6,'0');

// ---------- orbit controls ----------
const ptrs=new Map();let moved=0,pinchD=0,hoverQ=null;
function pdist(){const a=[...ptrs.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1;}
canvas.addEventListener('pointerdown',ev=>{try{canvas.setPointerCapture(ev.pointerId);}catch(x){}ptrs.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});moved=0;if(ptrs.size===2)pinchD=pdist();});
canvas.addEventListener('pointermove',ev=>{
 if(!ptrs.has(ev.pointerId)){hoverQ=ev;return;}
 const p=ptrs.get(ev.pointerId),dx=ev.clientX-p.x,dy=ev.clientY-p.y;p.x=ev.clientX;p.y=ev.clientY;moved+=Math.abs(dx)+Math.abs(dy);
 if(ptrs.size===1){orbit.az-=dx*0.006;orbit.pol=clamp(orbit.pol-dy*0.006,0.15,Math.PI-0.15);}
 else if(ptrs.size===2){const d=pdist();orbit.dist=clamp(orbit.dist*pinchD/d,orbit.min,orbit.max);pinchD=d;}
});
const endP=ev=>{if(ptrs.size===1&&moved<6&&ptrs.has(ev.pointerId))onClick(ev);ptrs.delete(ev.pointerId);};
canvas.addEventListener('pointerup',endP);canvas.addEventListener('pointercancel',ev=>ptrs.delete(ev.pointerId));
canvas.addEventListener('pointerleave',()=>{hoverQ=null;st.hov=null;$('#tip').hidden=true;});
canvas.addEventListener('wheel',ev=>{ev.preventDefault();orbit.dist=clamp(orbit.dist*Math.exp(ev.deltaY*0.001),orbit.min,orbit.max);},{passive:false});

// ---------- picking ----------
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function visDeep(o){while(o){if(!o.visible)return false;o=o.parent;}return true;}
function pickAt(cx,cy){
 if(!E)return null;
 const r=canvas.getBoundingClientRect();ndc.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);
 const hits=ray.intersectObjects(E.pick,false).filter(h=>visDeep(h.object));
 let g=null;
 for(const h of hits){const m=h.object.material;if(m.userData&&m.userData.glass&&m.opacity<0.7)continue;g=h;break;}
 if(!g)g=hits[0];
 return g?g.object.userData.part:null;
}
function onClick(ev){
 const p=pickAt(ev.clientX,ev.clientY);
 if(!p){if(!game.on)selectPart(null);return;}
 if(game.on){gameClick(p);return;}
 selectPart(p);
}
function showTip(p,ev){
 const tip=$('#tip');
 if(!p){tip.hidden=true;return;}
 const r=$('#wrap').getBoundingClientRect();tip.hidden=false;tip.textContent=game.on?'?':partsFor(st.cur)[p].name;
 tip.style.left=(ev.clientX-r.left+12)+'px';tip.style.top=(ev.clientY-r.top+12)+'px';
}

// ---------- highlight / visibility ----------
function applyEmissive(t){
 if(!E)return;
 const newSet=st.build?new Set(buildStepParts()):null;
 E.hlChamber=0;
 for(const id in E.mats){
  let col=0x000000,it=0;
  const base=E.mats[id].length&&E.mats[id][0].userData.ember;
  if(newSet&&newSet.has(id)){col=0x22d3ee;it=0.3+0.25*Math.sin(t*4);}
  if(st.sel===id&&!game.on){col=0xff7a1a;it=0.45+0.25*Math.sin(t*4);}
  else if(st.hov===id){col=0xffffff;it=0.28;}
  if(id==='chamber'&&E.dyn.chamber){E.hlChamber=it>0?it:0;continue;}
  E.mats[id].forEach(m=>{
   if(it>0){m.emissive.setHex(col);m.emissiveIntensity=it;}
   else if(m.userData.ember!==undefined){m.emissive.setHex(0xff4a10);m.emissiveIntensity=st.run?m.userData.ember:0.03;}
   else{m.emissive.setHex(0);m.emissiveIntensity=0;}
  });
 }
}
function buildStepParts(){const s=stepsFor(st.cur)[st.step];return s?s.parts:[];}
function refreshVis(){
 if(!E)return;
 const steps=stepsFor(st.cur),first={};
 steps.forEach((s,i)=>s.parts.forEach(p=>{if(first[p]===undefined)first[p]=i;}));
 E.insts.forEach(g=>{
  const p=g.userData.part;let v=true;
  if(st.build)v=first[p]!==undefined&&first[p]<=st.step;
  if(st.iso&&st.sel)v=v&&p===st.sel;
  g.visible=v;
 });
}
function applyExplode(){if(!E)return;E.insts.forEach(g=>g.position.copy(g.userData.ex).multiplyScalar(st.ex));}

// ---------- engine selection ----------
function disposeE(o){o.root.traverse(c=>{if(c.geometry)c.geometry.dispose();});sc.remove(o.root);}
function selectEngine(id,over){
 const e0=ENGINES.find(x=>x.id===id)||ENGINES[0];
 const e=over?{...e0,...over}:e0;
 if(over&&e.family==='piston')e.disp=Math.PI/4*e.bore*e.bore*e.stroke*e.n/1e6;
 if(E)disposeE(E);
 st.cur=e;st.sel=null;st.step=0;st.theta=0;
 E=buildEngine(e);sc.add(E.root);
 E.root.updateMatrixWorld(true);
 const bb=new THREE.Box3().setFromObject(E.root),c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3());
 orbit.target.copy(c);const m=Math.max(sz.x,sz.y,sz.z);orbit.dist=m*1.25/Math.tan(camera.fov*DEG/2)/2*1.6;orbit.min=m*0.4;orbit.max=m*6;grid.position.y=bb.min.y-0.4;
 setXray(st.xr);applyExplode();refreshVis();
 $('#hName').textContent=e.name;$('#hTag').textContent=e.tag;
 const red=e.redline;$('#sRpm').max=red;$('#sRpm').min=Math.round(red*0.1/100)*100||100;st.rpm=clamp(Math.round(red*0.25/100)*100,+$('#sRpm').min,red);$('#sRpm').value=st.rpm;
 $('#sAng').max=Math.round(E.period/DEG);$('#vRpm').textContent=st.rpm;
 $('#bIso').classList.remove('on');st.iso=false;
 if(!over)try{history.replaceState(null,'','#'+e.id);}catch(x){}
 $$('.card').forEach(c=>c.classList.toggle('on',c.dataset.id===e.id));
 renderAll();lastStroke='';
 if(game.on)gameStart();
}
// ---------- list & filters ----------
const FILTERS=['All','Petrol','Diesel','Turbo','Exotic','Electric','India'];let filt='All';
function glyph(e){
 const col='#ff7a1a';let s='<svg viewBox="0 0 60 36">';
 const rect=(x,y,a)=>`<rect x="${x-2.5}" y="${y-13}" width="5" height="13" rx="1.5" fill="${col}" opacity=".85" transform="rotate(${a} ${x} ${y})"/>`;
 if(e.family==='rotary')return s+'<polygon points="30,6 48,28 12,28" fill="none" stroke="'+col+'" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="21" r="3" fill="'+col+'"/></svg>';
 if(e.family==='ev')return s+'<path d="M34 4L18 21h10l-3 11 17-18H31z" fill="'+col+'"/></svg>';
 if(e.layout==='inline'){const g=44/e.n;for(let i=0;i<e.n;i++)s+=rect(8+g*(i+0.5),30,0);}
 else if(e.layout==='flat'){const sl=e.n/2;for(let i=0;i<sl;i++){const x=30+(i-(sl-1)/2)*8;s+=`<rect x="${x-4}" y="${18-13}" width="8" height="5" rx="1.5" fill="${col}" opacity=".85"/><rect x="${x-4}" y="19" width="8" height="5" rx="1.5" fill="${col}" opacity=".85" transform="translate(0 0)"/>`;}}
 else{const rows=e.layout==='v'?[-e.vAngle/2,e.vAngle/2]:e.rows,sl=e.n/rows.length;rows.forEach(b=>{for(let i=0;i<sl;i++){const x=30+(i-(sl-1)/2)*(e.layout==='v'?9:7);s+=rect(x,31,b*(e.layout==='v'?1:0.8));}});}
 return s+'</svg>';
}
function renderList(){
 $('#filters').innerHTML=FILTERS.map(f=>`<span class="chip ${f===filt?'on':''}" data-f="${f}">${f}</span>`).join('');
 $$('#filters .chip').forEach(c=>c.onclick=()=>{filt=c.dataset.f;renderList();});
 const L=ENGINES.filter(e=>filt==='All'||e.cats.includes(filt));
 $('#cards').innerHTML=L.map(e=>`<div class="card ${st.cur&&st.cur.id===e.id?'on':''}" data-id="${e.id}">${glyph(e)}<div><b>${e.name}</b><small>${e.family==='piston'?e.n+' cyl · '+e.disp.toFixed(1)+' L · ':''}${e.fuel}</small></div></div>`).join('');
 $$('.card').forEach(c=>c.onclick=()=>selectEngine(c.dataset.id));
}
// ---------- panels ----------
function selectPart(id){
 st.sel=id;
 const h=$('#hSel');
 if(id){const info=partsFor(st.cur)[id];h.hidden=false;h.textContent='● '+info.name+'  ✕';}else h.hidden=true;
 refreshVis();renderParts();
 if(id&&st.tab!=='part')setTab('part');
}
$('#hSel').onclick=()=>selectPart(null);
function renderParts(){
 const e=st.cur,info=partsFor(e),col=colFor(e),ids=E.parts;
 let h='';
 if(e.family==='ev')h+='<div class="box"><b>Three-phase currents</b><canvas id="wave" width="340" height="70" style="width:100%"></canvas><div class="sdesc">The inverter feeds three sine-wave currents 120° apart. They create a magnetic field that rotates; the magnets chase it. The coil colours in 3D pulse in step.</div></div>';
 else h+='<div class="box"><div class="strokes" id="strokes">'+['Intake','Compression','Power','Exhaust'].map(s=>`<div data-s="${s}">${s}</div>`).join('')+'</div><div class="sdesc" id="sdesc">Press ▶ Run, or drag the crank-angle slider, to see the four strokes (cylinder 1 / rotor face 1).</div></div>';
 if(st.sel){const p=info[st.sel];
  h+=`<div class="box"><h3><span class="dot" style="background:${hexs(col[st.sel])}"></span>${p.name}</h3><div>${p.role}</div><div class="lab">How it works</div><ul>${p.details.map(d=>'<li>'+d+'</li>').join('')}</ul><div class="lab">Material</div>${p.material}<div class="lab">How it’s designed</div>${p.design}<div class="lab">Fun fact</div>${p.fun}</div>`;
 }else h+='<div class="box"><h3>Click any part in the 3D view</h3>Tap a part to highlight it and read what it does, what it’s made of and how engineers design it. Or pick one below.</div>';
 h+='<div class="pchips">'+ids.map(i=>`<span class="chip ${i===st.sel?'on':''}" data-p="${i}"><span class="dot" style="background:${hexs(col[i])}"></span>${info[i].name}</span>`).join('')+'</div>';
 $('#tab-part').innerHTML=h;
 $$('#tab-part .chip').forEach(c=>c.onclick=()=>selectPart(c.dataset.p));
 lastStroke='';
}
function updateStroke(){
 const e=st.cur;if(!E)return;
 if(e.family==='ev'){const cv=$('#wave');if(!cv)return;const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);
  ['#ef4444','#22c55e','#3b82f6'].forEach((c,p)=>{g.strokeStyle=c;g.lineWidth=2;g.beginPath();for(let x=0;x<=cv.width;x++){const a=x/cv.width*TAU-p*TAU/3,y=35-28*Math.sin(a);x?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();});
  const cx=mod(E.te||0,TAU)/TAU*cv.width;g.strokeStyle='#fff';g.beginPath();g.moveTo(cx,0);g.lineTo(cx,70);g.stroke();return;}
 const s=E.stroke();if(s===lastStroke)return;lastStroke=s;
 $$('#strokes div').forEach(d=>d.classList.toggle('on',d.dataset.s===s));
 const el=$('#sdesc');if(el)el.textContent=E.strokeText(s);
}
// ---------- build tab ----------
function renderBuild(){
 const e=st.cur,steps=stepsFor(e),s=steps[st.step];
 let h='<div class="steps">'+steps.map((x,i)=>`<i class="${i<st.step?'dn':i===st.step?'on':''}" data-i="${i}" title="${x.t}"></i>`).join('')+'</div>';
 h+=`<div class="box"><div class="lab">Step ${st.step+1} of ${steps.length}</div><h3>${s.t}</h3><div>${s.why}</div><div class="lab">Procedure</div><ol>${s.how.map(x=>'<li>'+x+'</li>').join('')}</ol><div class="lab">Check</div>${s.check}${s.parts.length?'<div class="lab">Added in 3D (pulsing cyan)</div>'+s.parts.map(p=>partsFor(e)[p].name).join(', '):''}</div>`;
 h+='<div class="nav"><button class="btn" id="bPrev">← Back</button><button class="btn pri" id="bNext">'+(st.step<steps.length-1?'Next step →':'Restart')+'</button></div>';
 h+=calcHTML(e);
 $('#tab-build').innerHTML=h;
 $$('#tab-build .steps i').forEach(i=>i.onclick=()=>gotoStep(+i.dataset.i));
 $('#bPrev').onclick=()=>gotoStep(st.step-1);$('#bNext').onclick=()=>gotoStep(st.step<steps.length-1?st.step+1:0);
 calcInit(e);
}
function gotoStep(i){
 const steps=stepsFor(st.cur);st.step=clamp(i,0,steps.length-1);
 if(steps[st.step].run)setRun(true);
 refreshVis();renderBuild();
}
// ---------- specs tab ----------
function renderSpecs(){
 const e=st.cur;let sp=[];
 if(e.family==='piston')sp=[['Cylinders',e.n+' ('+e.layout+(e.vAngle?' '+e.vAngle+'°':'')+')'],['Displacement',e.disp.toFixed(2)+' L'],['Bore × stroke',e.bore+' × '+e.stroke+' mm'],['Compression','≈'+e.cr+':1'],['Typical power',e.hp],['Typical torque',e.tq],['Redline','≈'+e.redline+' rpm'],['Fuel / boost',e.fuel+(e.turbo?' · turbo':' · naturally aspirated')],['Firing order',e.fireTxt],['Balance',e.balance]];
 else if(e.family==='rotary')sp=[['Rotors',e.rotors],['Displacement',e.dispTxt],['Typical power',e.hp],['Typical torque',e.tq],['Redline','≈'+e.redline+' rpm'],['Power pulses',e.fireTxt],['Balance',e.balance],['Fuel','Petrol']];
 else sp=[['Type','Permanent-magnet synchronous'],['Poles / slots','8 / 12 (model)'],['Typical power',e.hp],['Typical torque',e.tq],['Max speed','≈'+e.redline+' rpm'],['Efficiency','90–97%'],['Balance',e.balance],['Fuel','Electricity']];
 let h=`<div class="box"><h3>${e.name}</h3>${e.about}</div><div class="spec">${sp.map(x=>`<div>${x[0]}<b>${x[1]}</b></div>`).join('')}</div>`;
 h+=`<div class="box" style="margin-top:10px"><h3>Sound</h3>${e.sound}<div class="lab">Best for</div>${e.best}</div>`;
 h+=`<div class="box"><h3>Cars you can find it in</h3><ul>${e.cars.map(c=>'<li>'+c[0]+(c[1]?' 🇮🇳':'')+'</li>').join('')}</ul><small style="color:var(--mu)">🇮🇳 = sold in India. Values are typical; the 3D model is simplified for learning.</small></div>`;
 h+=`<div class="box pro"><h3>Pros</h3><ul>${e.pros.map(x=>'<li>'+x+'</li>').join('')}</ul></div><div class="box con"><h3>Cons</h3><ul>${e.cons.map(x=>'<li>'+x+'</li>').join('')}</ul></div>`;
 $('#tab-specs').innerHTML=h;
}
function renderAll(){renderList();renderParts();renderBuild();renderSpecs();renderPlay();$('#hSel').hidden=true;}
// ---------- tabs ----------
function setTab(t){
 st.tab=t;st.build=(t==='build');
 $$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
 ['part','build','specs','play'].forEach(x=>$('#tab-'+x).hidden=x!==t);
 if(t!=='play'&&game.on)gameEnd(true);
 refreshVis();
}
$$('#tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.t));
// ---------- toolbar ----------
function setRun(v){st.run=v;$('#bRun').textContent=v?'⏸ Pause':'▶ Run';if(!v)soundOff();else if(snd.on)soundOn();}
$('#bRun').onclick=()=>setRun(!st.run);
$('#bSlow').onclick=()=>{st.slow=!st.slow;$('#bSlow').classList.toggle('on',st.slow);};
$('#sRpm').oninput=e=>{st.rpm=+e.target.value;$('#vRpm').textContent=st.rpm;};
$('#sAng').oninput=e=>{setRun(false);st.theta=+e.target.value*DEG;};
$('#sEx').oninput=e=>{st.ex=+e.target.value/100;$('#vEx').textContent=e.target.value+'%';applyExplode();};
$('#sXr').oninput=e=>{st.xr=+e.target.value/100;$('#vXr').textContent=e.target.value+'%';setXray(st.xr);};
$('#bAuto').onclick=()=>{orbit.auto=!orbit.auto;$('#bAuto').classList.toggle('on',orbit.auto);};
$('#bIso').onclick=()=>{st.iso=!st.iso;$('#bIso').classList.toggle('on',st.iso);refreshVis();};
$('#bReset').onclick=()=>{orbit.az=0.85;orbit.pol=1.15;if(E){E.root.updateMatrixWorld(true);}selectEngine(st.cur.id,rebuildOver);};
$('#btnCompare').onclick=()=>{
 $('#cmp').innerHTML='<table><tr><th>Engine</th><th>Cyl</th><th>Layout</th><th>Power</th><th>Fuel</th><th>Sound</th><th>Best for</th></tr>'+ENGINES.map(e=>`<tr class="r" data-id="${e.id}"><td><b>${e.name}</b></td><td>${e.n||'–'}</td><td>${e.layout||e.family}</td><td>${e.hp}</td><td>${e.fuel}</td><td>${e.sound}</td><td>${e.best}</td></tr>`).join('')+'</table>';
 $$('#cmp tr.r').forEach(r=>r.onclick=()=>{$('#modal').hidden=true;selectEngine(r.dataset.id);});
 $('#modal').hidden=false;
};
$('#mClose').onclick=()=>$('#modal').hidden=true;
$('#modal').onclick=e=>{if(e.target.id==='modal')$('#modal').hidden=true;};
$('#bAuto').classList.add('on');
