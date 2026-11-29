'use strict';
// ---------- design calculators ----------
function rr(id,label,min,max,step,val,unit){return `<label>${label} <b id="${id}_v">${val}${unit}</b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" data-u="${unit}"></label>`;}
function calcHTML(e){
 let h='<div class="box calc"><h3>🧮 Design calculator</h3>';
 if(e.family==='piston'){
  h+=rr('k_bore','Bore',60,110,0.5,e.bore,' mm')+rr('k_str','Stroke',60,110,0.5,e.stroke,' mm')+rr('k_n','Cylinders',1,16,1,e.n,'')+rr('k_cr','Compression ratio',7,20,0.1,e.cr,':1')+rr('k_rpm','Redline',3000,10000,100,e.redline,' rpm')+rr('k_bm','BMEP (how hard each cycle works)',6,28,0.5,e.bmep,' bar');
  h+='<div class="out" id="k_out"></div><button class="btn" id="k_apply" style="margin-top:8px">Apply bore & stroke to the 3D model</button></div>';
 }else if(e.family==='rotary'){
  h+=rr('k_R','Rotor radius R',80,130,1,105,' mm')+rr('k_e','Eccentricity e',10,20,0.5,15,' mm')+rr('k_w','Rotor width',60,110,1,80,' mm')+rr('k_n','Rotors',1,4,1,e.rotors,'')+rr('k_rpm','Engine speed',2000,10000,100,7000,' rpm')+rr('k_bm','BMEP',6,16,0.5,10,' bar');
  h+='<div class="out" id="k_out"></div></div>';
 }else{
  h+=rr('k_t','Torque',100,1200,10,350,' Nm')+rr('k_rpm','Speed',500,18000,100,8000,' rpm')+rr('k_v','Battery voltage',200,900,10,400,' V')+rr('k_eta','Efficiency',85,98,0.5,94,' %');
  h+='<div class="out" id="k_out"></div></div>';
 }
 return h;
}
function calcInit(e){
 const upd=()=>{
  const g=id=>{const el=$('#'+id);return el?+el.value:0;};
  $$('#tab-build .calc input').forEach(i=>{$('#'+i.id+'_v').textContent=i.value+i.dataset.u;});
  let o='';
  if(e.family==='piston'){
   const b=g('k_bore'),s=g('k_str'),n=g('k_n'),cr=g('k_cr'),rpm=g('k_rpm'),bm=g('k_bm');
   const vd=Math.PI/4*b*b*s/1e6,V=vd*n,mps=2*s*rpm/60000,rp=rpm*0.9,kw=bm*100*(V/1000)*rp/120,hp=kw*1.341,tq=bm*1e5*(V/1000)/(4*Math.PI),vc=vd/(cr-1)*1000;
   o=`<div><b>${V.toFixed(2)} L</b>Displacement</div><div><b>${(b/s).toFixed(2)}</b>Bore/stroke ${b/s>1.05?'(over-square)':b/s<0.95?'(under-square)':'(square)'}</div><div class="${mps>25?'warn':''}"><b>${mps.toFixed(1)} m/s</b>Piston speed at redline ${mps>25?'⚠ too high':'✓'}</div><div><b>${vc.toFixed(1)} cc</b>Clearance volume / cyl</div><div><b>${hp.toFixed(0)} hp</b>Indicative peak power</div><div><b>${tq.toFixed(0)} Nm</b>Indicative torque</div><div><b>${(hp/V).toFixed(0)} hp/L</b>Specific output</div><div><b>${(vd*1000).toFixed(0)} cc</b>Per cylinder</div>`;
  }else if(e.family==='rotary'){
   const R=g('k_R'),ee=g('k_e'),w=g('k_w'),n=g('k_n'),rpm=g('k_rpm'),bm=g('k_bm');
   const vh=3*Math.sqrt(3)*R*ee*w/1e6,kw=bm*100*(vh*n/1000)*rpm/60,hp=kw*1.341;
   o=`<div><b>${(vh*1000).toFixed(0)} cc</b>Chamber volume / rotor</div><div><b>${(vh*n).toFixed(2)} L</b>Total</div><div><b>${(R/ee).toFixed(1)}</b>R/e ratio (≈7 is typical)</div><div><b>${hp.toFixed(0)} hp</b>Indicative power</div>`;
  }else{
   const t=g('k_t'),rpm=g('k_rpm'),v=g('k_v'),eta=g('k_eta')/100,kw=t*rpm/9549,cur=kw*1000/eta/v;
   o=`<div><b>${kw.toFixed(0)} kW</b>Mechanical power</div><div><b>${(kw*1.341).toFixed(0)} hp</b>Horsepower</div><div class="${cur>600?'warn':''}"><b>${cur.toFixed(0)} A</b>Battery current ${cur>600?'⚠ high':''}</div><div><b>${(kw/eta).toFixed(0)} kW</b>Electrical input</div>`;
  }
  $('#k_out').innerHTML=o;
 };
 $$('#tab-build .calc input').forEach(i=>i.oninput=upd);upd();
 const ap=$('#k_apply');if(ap)ap.onclick=()=>{rebuildOver={bore:+$('#k_bore').value,stroke:+$('#k_str').value};const keep=st.step,tab=st.tab;selectEngine(e.id,rebuildOver);st.step=keep;setTab(tab);gotoStep(keep);};
}
// ---------- sound ----------
const snd={on:false,ctx:null};
function soundOn(){
 try{
  if(!snd.ctx){const A=window.AudioContext||window.webkitAudioContext;snd.ctx=new A();}
  snd.ctx.resume();soundOff(true);
  const c=snd.ctx,g=c.createGain(),f=c.createBiquadFilter(),o1=c.createOscillator(),o2=c.createOscillator();
  g.gain.value=0.0001;f.type='lowpass';f.frequency.value=800;o1.type=st.cur.family==='ev'?'sine':'sawtooth';o2.type=st.cur.family==='ev'?'triangle':'square';
  o1.connect(f);o2.connect(f);f.connect(g);g.connect(c.destination);o1.start();o2.start();snd.n={g,f,o1,o2};
 }catch(x){snd.on=false;$('#bSnd').classList.remove('on');}
}
function soundOff(keep){if(snd.n){try{snd.n.o1.stop();snd.n.o2.stop();snd.n.g.disconnect();}catch(x){}snd.n=null;}}
function soundUpd(){
 if(!snd.n||!snd.ctx)return;const e=st.cur,rpm=st.run?st.rpm:0,t=snd.ctx.currentTime;
 let f=e.family==='ev'?250+rpm*0.12:e.family==='rotary'?rpm/60*e.rotors:rpm/60*e.n/2;f=clamp(f||30,30,1500);
 snd.n.o1.frequency.setTargetAtTime(f,t,0.05);snd.n.o2.frequency.setTargetAtTime(f/2,t,0.05);
 snd.n.f.frequency.setTargetAtTime(500+rpm*0.25,t,0.1);snd.n.g.gain.setTargetAtTime(st.run?0.05:0.0001,t,0.1);
}
$('#bSnd').onclick=()=>{snd.on=!snd.on;$('#bSnd').classList.toggle('on',snd.on);if(snd.on)soundOn();else soundOff();};
// ---------- play: find-the-part game + quiz ----------
const game={on:false,target:null,score:0,streak:0,round:0,max:8,msg:''};
const QG=[
 {q:'Which part opens the valves at exactly the right moment?',a:'Camshaft',o:['Camshaft','Flywheel','Oil pan','Piston ring']},
 {q:'Which stroke actually makes power?',a:'Power (expansion)',o:['Intake','Compression','Power (expansion)','Exhaust']},
 {q:'A turbocharger is spun by…',a:'Exhaust gas',o:['Exhaust gas','The fan belt','The oil pump','The starter']},
 {q:'A diesel engine ignites its fuel using…',a:'Heat of compression',o:['A spark plug','Heat of compression','Static electricity','The alternator']},
 {q:'The camshaft turns at what speed compared with the crankshaft?',a:'Half speed',o:['Half speed','Same speed','Double speed','Four times']},
 {q:'Which engine has no up-and-down pistons?',a:'Wankel rotary',o:['Wankel rotary','Boxer','W12','Inline-6']},
 {q:'What does the flywheel mainly do?',a:'Smooths out power pulses',o:['Smooths out power pulses','Cools the oil','Opens the valves','Filters air']},
 {q:'In an EV, the inverter…',a:'Turns battery DC into 3-phase AC',o:['Turns battery DC into 3-phase AC','Cools the battery','Stores energy','Changes gears']},
 {q:'Which layout gives a low centre of gravity?',a:'Flat / boxer',o:['Flat / boxer','Inline-6','V12','W16']}
];
let quiz=null;
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function makeQuiz(){
 const e=st.cur,qs=[];
 if(e.family==='piston'){
  qs.push({q:'How many cylinders does the '+e.name+' have?',a:String(e.n),o:shuffle([...new Set([String(e.n),'3','4','6','8','10','12'])]).slice(0,4)});
  if(!qs[0].o.includes(String(e.n)))qs[0].o[0]=String(e.n);
 }
 const others=ENGINES.filter(x=>x.id!==e.id).flatMap(x=>x.cars.map(c=>c[0]));
 qs.push({q:'Which of these cars uses a '+e.name+'?',a:e.cars[0][0],o:shuffle([e.cars[0][0],...shuffle(others).slice(0,3)])});
 qs.push({q:'Which fuel / energy does the '+e.name+' use?',a:e.fuel,o:['Petrol','Diesel','Electric','Hydrogen']});
 shuffle(QG).slice(0,4).forEach(q=>qs.push(q));
 return{qs:qs.slice(0,6).map(q=>({...q,o:shuffle(q.o)})),i:0,s:0,ans:null};
}
function renderPlay(){
 const e=st.cur;let h='<div class="box"><h3>🎯 Find the part</h3>';
 if(!game.on)h+=`<div>I name a part — you click it in the 3D view. ${game.round?'Last score: <b>'+game.score+'</b>':''}</div><button class="btn pri" id="gStart" style="margin-top:8px">Start (${game.max} rounds)</button>`;
 else h+=`<div class="big">Find: ${partsFor(e)[game.target].name}</div><div>Round ${game.round}/${game.max} · Score <b>${game.score}</b> · Streak <b>${game.streak}</b></div><div class="sdesc">${game.msg}</div><button class="btn" id="gStop">Stop</button>`;
 h+='</div><div class="box" id="quizBox"></div>';
 $('#tab-play').innerHTML=h;
 const s=$('#gStart');if(s)s.onclick=gameStart;const x=$('#gStop');if(x)x.onclick=()=>gameEnd(false);
 renderQuiz();
}
function gameStart(){game.on=true;game.score=0;game.streak=0;game.round=0;game.msg='';st.sel=null;$('#hSel').hidden=true;refreshVis();nextTarget();}
function nextTarget(){game.round++;if(game.round>game.max){gameEnd(false);return;}
 const ids=E.parts.filter(p=>p!==game.target);game.target=ids[Math.floor(Math.random()*ids.length)];renderPlay();}
function gameClick(p){
 if(p===game.target){game.streak++;game.score+=10+game.streak*2;game.msg='✅ Correct!';}
 else{game.streak=0;game.msg='❌ That was the '+partsFor(st.cur)[p].name+'. Try the next one!';}
 nextTarget();
}
function gameEnd(silent){game.on=false;game.msg='';if(!silent){renderPlay();}else renderPlay();}
function renderQuiz(){
 const b=$('#quizBox');if(!b)return;
 if(!quiz)quiz=makeQuiz();
 if(quiz.i>=quiz.qs.length){b.innerHTML=`<h3>🧠 Quiz</h3><div class="big">${quiz.s}/${quiz.qs.length}</div><div>${quiz.s>=5?'Engine master!':'Nice try — explore the parts and go again.'}</div><button class="btn pri" id="qAgain" style="margin-top:8px">New quiz</button>`;$('#qAgain').onclick=()=>{quiz=makeQuiz();renderQuiz();};return;}
 const q=quiz.qs[quiz.i];
 b.innerHTML=`<h3>🧠 Quiz ${quiz.i+1}/${quiz.qs.length}</h3><div>${q.q}</div>`+q.o.map((o,i)=>`<button class="btn opt" data-i="${i}">${o}</button>`).join('')+'<div id="qFb" class="sdesc"></div>';
 $$('#quizBox .opt').forEach(btn=>btn.onclick=()=>{
  if(quiz.ans!==null)return;quiz.ans=1;const ok=btn.textContent===q.a;if(ok)quiz.s++;
  $$('#quizBox .opt').forEach(x=>{if(x.textContent===q.a)x.classList.add('ok');});if(!ok)btn.classList.add('no');
  $('#qFb').innerHTML=(ok?'Correct! ':'Not quite. ')+'<button class="btn" id="qNext">Next →</button>';
  $('#qNext').onclick=()=>{quiz.i++;quiz.ans=null;renderQuiz();};
 });
}
// ---------- main loop ----------
let lastT=performance.now(),hovFrame=0;
function frame(now){
 const dt=Math.min(0.05,(now-lastT)/1000);lastT=now;st.t+=dt;
 if(E){
  const rf=clamp(st.rpm/st.cur.redline,0,1);
  if(st.run){const om=(1.2+rf*9)*(st.slow?0.25:1);st.theta=mod(st.theta+om*dt,E.period);$('#sAng').value=Math.round(st.theta/DEG);}
  $('#vAng').textContent=Math.round(st.theta/DEG)+'°';
  E.upd(st.theta,st.t,st.run?rf:0.05);
  if(hoverQ&&ptrs.size===0&&(hovFrame++%2===0)){const p=pickAt(hoverQ.clientX,hoverQ.clientY);st.hov=p;showTip(p,hoverQ);canvas.style.cursor=p?'pointer':'grab';}
  applyEmissive(st.t);updateStroke();soundUpd();
 }
 if(orbit.auto&&ptrs.size===0&&!st.hov)orbit.az+=dt*0.12;
 updateCam();renderer.render(sc,camera);
 requestAnimationFrame(frame);
}
// ---------- init ----------
resize();new ResizeObserver(resize).observe(canvas.parentElement);
const h0=(location.hash||'').replace('#','');
selectEngine(ENGINES.some(x=>x.id===h0)?h0:'v8');
window.addEventListener('hashchange',()=>{const h=(location.hash||'').replace('#','');if(ENGINES.some(x=>x.id===h)&&h!==st.cur.id)selectEngine(h);});
requestAnimationFrame(frame);
