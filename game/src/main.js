// Second Look — browser shell: rendering, markers, magnifier lens, keyboard
// reticle, scene map, pause/win/lose overlays and local best-score atlas.
// All rules live in engine.js; this file only paints state and takes clicks,
// so a tap on either panel is judged by exactly the same hunt.
import { SCENES, paintScene, W, H } from './scenes.js';
import { Hunt, MODES, dailySeed } from './engine.js';

const $ = id => document.getElementById(id);
const els = {score:$('score'),streak:$('streak'),atlas:$('atlasScore'),chapter:$('chapter'),name:$('sceneName'),
 blurb:$('sceneBlurb'),found:$('foundCount'),remain:$('remainCount'),pips:$('pips'),progress:$('progressBar'),
 message:$('message'),timer:$('timer'),timeBar:$('timeBar'),hint:$('hintBtn'),hintCount:$('hintCount'),
 zoom:$('zoomBtn'),overlay:$('overlay'),card:$('overlayCard'),log:$('logList'),nav:$('sceneNav'),
 versus:$('versusCount'),lens:$('lens'),stage:$('stage')};
const panels=[{base:$('canvasA'),fx:$('fxA'),twin:false},{base:$('canvasB'),fx:$('fxB'),twin:true}];
const params=new URLSearchParams(location.search);
let sceneIdx=0, modeId='timed', hunt=null, paused=false, lensOn=false;
let reticle={panel:1,x:W/2,y:H/2,visible:false};
let particles=[], ripples=[], foundAt=new Map(), shakeUntil=0, lastTs=performance.now();
let best={}; try{best=JSON.parse(localStorage.getItem('second-look-best')||'{}');}catch(e){best={};}

function saveBest(){
 const key=hunt.scene.id+':'+hunt.mode.id;
 if(hunt.state==='won'&&hunt.score>(best[key]?.score||0)){
  best[key]={score:hunt.score,stars:hunt.stars()};
  try{localStorage.setItem('second-look-best',JSON.stringify(best));}catch(e){}
 }
}
function atlasTotal(){return Object.values(best).reduce((a,b)=>a+(b.score||0),0);}
function fmtTime(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function setMessage(t){els.message.textContent=t;}

function startScene(idx,seed){
 sceneIdx=((idx%SCENES.length)+SCENES.length)%SCENES.length;
 const scene=SCENES[sceneIdx];
 hunt=new Hunt(scene,modeId,seed??(Date.now()%100000000));
 paused=false;particles=[];ripples=[];foundAt=new Map();reticle.visible=false;
 els.overlay.hidden=true;
 els.chapter.textContent=scene.place;els.name.textContent=scene.name;els.blurb.textContent=scene.blurb;
 els.log.innerHTML='<li class="empty">Nothing ringed yet. Trust nothing: not the cat, not the clock.</li>';
 setMessage(`${hunt.total} differences are hiding in the Twin. Click either picture to ring one.`);
 paintPanels();buildNav();syncHud();
}
function paintPanels(){
 for(const p of panels)paintScene(p.base.getContext('2d'),hunt.scene,hunt.activeIds,p.twin);
 updateLensImage();
}
function buildNav(){
 els.nav.innerHTML='';
 SCENES.forEach((s,i)=>{
  const b=document.createElement('button');b.className='scene-btn'+(i===sceneIdx?' active':'');
  const done=Object.keys(best).some(k=>k.startsWith(s.id+':'));
  b.innerHTML=`${i+1}. ${s.name} ${done?'<span class="done">★</span>':''}<small>${s.place.split('·')[1]||''}</small>`;
  b.onclick=()=>startScene(i);els.nav.appendChild(b);
 });
 document.querySelectorAll('.mode[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===modeId));
}
function syncHud(){
 els.score.textContent=hunt.score.toLocaleString();
 els.streak.textContent='×'+hunt.multiplier().toFixed(2)+(hunt.streak>1?` (${hunt.streak} streak)`:'');
 els.atlas.textContent=atlasTotal().toLocaleString();
 els.found.textContent=hunt.found.size;els.remain.textContent=hunt.remaining;
 els.versus.innerHTML=hunt.remaining+'<br><small>hiding</small>';
 els.progress.style.width=(hunt.progress*100)+'%';
 els.timer.textContent=fmtTime(hunt.timeLeft);
 els.timer.classList.toggle('low',hunt.timeLeft<=30&&hunt.state==='playing');
 els.timeBar.style.width=Math.max(0,hunt.timeLeft/hunt.mode.seconds*100)+'%';
 els.timeBar.classList.toggle('low',hunt.timeLeft<=30);
 els.hintCount.textContent=hunt.hintsLeft;
 els.hint.disabled=hunt.hintsLeft<=0||hunt.state!=='playing';
 els.pips.innerHTML='';
 for(let i=0;i<hunt.total;i++){const p=document.createElement('span');p.className='pip'+(i<hunt.found.size?' found':'');els.pips.appendChild(p);}
}
function burst(x,y,col='#fbbf24'){
 for(let i=0;i<26;i++){const a=Math.random()*Math.PI*2,v=40+Math.random()*130;
  particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,life:0.9,col,size:2+Math.random()*3});}
}
function addLog(text){
 const empty=els.log.querySelector('.empty');if(empty)empty.remove();
 const li=document.createElement('li');li.textContent='◎ '+text;els.log.appendChild(li);
}
function handleTap(x,y){
 if(paused||hunt.state!=='playing')return;
 const ev=hunt.tap(x,y);
 if(ev.kind==='found'||ev.kind==='won'){
  foundAt.set(ev.diff.id,performance.now());burst(ev.diff.x,ev.diff.y);
  addLog(ev.diff.label);
  setMessage(ev.kind==='won'?'Every lie ringed. The Twin confesses!':
   `Found it! ${ev.diff.label}  +${ev.points}${ev.streak>1?`  · streak ×${ev.multiplier.toFixed(2)}`:''}  · ${hunt.remaining} still hiding.`);
  if(ev.kind==='won'){saveBest();setTimeout(showWin,650);}
 }else if(ev.kind==='miss'){
  ripples.push({x,y,t:performance.now()});shakeUntil=performance.now()+260;
  setMessage(hunt.mode.missSeconds?`Not there — a miss costs ${hunt.mode.missSeconds}s and ${hunt.mode.missPoints} points. ${hunt.remaining} still hiding.`:
   `Not there. Breathe, compare edges, colours, counts. ${hunt.remaining} still hiding.`);
  if(hunt.state==='lost')setTimeout(showLose,500);
 }
 syncHud();
}
function useHint(){
 const pick=hunt.hint();
 if(!pick){setMessage('No hints left — your eyes are the hint now.');return;}
 setMessage(`A hint glimmers on both panels (−${hunt.mode.hintCost} pts). ${hunt.hintsLeft} hints left.`);
 syncHud();
}
function showWin(){
 const s=hunt.summary(),ev=hunt.lastEvent;
 els.card.innerHTML=`<div class="stars">${'★'.repeat(s.stars)}${'☆'.repeat(3-s.stars)}</div>
  <h2>${hunt.scene.name} — solved!</h2><div class="big-score">${s.score.toLocaleString()}</div>
  <table><tr><td>Differences ringed</td><td>${s.found} / ${s.total}</td></tr>
  <tr><td>Time left bonus</td><td>+${ev.timeBonus||0}</td></tr>
  <tr><td>Clean hunt bonus</td><td>+${ev.cleanBonus||0}</td></tr>
  <tr><td>Unused hints</td><td>+${ev.hintBonus||0}</td></tr>
  <tr><td>Misses · best streak</td><td>${s.misses} · ${s.bestStreak}</td></tr></table>
  <div class="row"><button id="nextBtn">Next scene →</button><button class="ghost" id="againBtn">Replay this scene</button><button class="ghost" id="mapBtn2">Scene map</button></div>`;
 els.overlay.hidden=false;
 $('nextBtn').onclick=()=>startScene(sceneIdx+1);
 $('againBtn').onclick=()=>startScene(sceneIdx);
 $('mapBtn2').onclick=showMap;
}
function showLose(){
 const left=hunt.dealt.filter(d=>!hunt.found.has(d.id));
 els.card.innerHTML=`<h2>Time's up in ${hunt.scene.name}</h2>
  <p>You ringed ${hunt.found.size} of ${hunt.total}. The Twin keeps ${left.length} secret${left.length===1?'':'s'} — for now.</p>
  <p>${left.map(d=>'◎ '+d.label).join('<br>')}</p>
  <div class="row"><button id="retryBtn">Try again</button><button class="ghost" id="easierBtn">Casual mode</button><button class="ghost" id="mapBtn3">Scene map</button></div>`;
 els.overlay.hidden=false;
 $('retryBtn').onclick=()=>startScene(sceneIdx);
 $('easierBtn').onclick=()=>{modeId='casual';startScene(sceneIdx);};
 $('mapBtn3').onclick=showMap;
}
function showPause(){
 paused=true;
 els.card.innerHTML=`<h2>Paused</h2><p>The Twin waits, smugly. ${hunt.remaining} differences still hiding in ${hunt.scene.name}, ${fmtTime(hunt.timeLeft)} on the clock.</p>
  <div class="row"><button id="resumeBtn">Resume hunt</button><button class="ghost" id="restartBtn2">Restart scene</button><button class="ghost" id="mapBtn4">Scene map</button></div>`;
 els.overlay.hidden=false;
 $('resumeBtn').onclick=()=>{paused=false;els.overlay.hidden=true;};
 $('restartBtn2').onclick=()=>startScene(sceneIdx);
 $('mapBtn4').onclick=showMap;
}
function showMap(){
 paused=true;
 const cells=SCENES.map((s,i)=>{
  const entries=Object.entries(best).filter(([k])=>k.startsWith(s.id+':'));
  const top=entries.sort((a,b)=>b[1].score-a[1].score)[0];
  return `<button class="map-cell" data-scene="${i}"><b>${i+1}. ${s.name}</b><span>${s.blurb}</span><span class="best">${top?`★ best ${top[1].score.toLocaleString()} (${top[0].split(':')[1]})`:'not solved yet'}</span></button>`;
 }).join('');
 els.card.innerHTML=`<h2>The Atlas</h2><p>Six scenes, sixty authored lies. Atlas best total: <b>${atlasTotal().toLocaleString()}</b>. Mode: ${MODES[modeId].name} — ${MODES[modeId].blurb}.</p><div class="map-grid">${cells}</div>
  <div class="row"><button class="ghost" id="closeMap">Back to the hunt</button></div>`;
 els.overlay.hidden=false;
 els.card.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>startScene(+b.dataset.scene));
 $('closeMap').onclick=()=>{paused=false;els.overlay.hidden=true;};
}
function drawFx(now){
 for(const p of panels){
  const c=p.fx.getContext('2d');c.clearRect(0,0,W,H);
  const shake=now<shakeUntil?Math.sin(now/18)*3:0;
  c.save();c.translate(shake,0);
  for(const d of hunt.dealt){
   if(!hunt.found.has(d.id))continue;
   const age=Math.min(1,(now-(foundAt.get(d.id)||0))/380);
   const r=30*(0.4+0.6*age)+Math.sin(now/420+d.x)*1.6;
   c.strokeStyle='#fbbf24';c.lineWidth=4;c.shadowColor='#f59e0b';c.shadowBlur=12;
   c.beginPath();c.arc(d.x,d.y,r,0,7);c.stroke();
   c.shadowBlur=0;c.strokeStyle='#fff7ed';c.lineWidth=1.6;
   c.beginPath();c.arc(d.x,d.y,r-4,0,7);c.stroke();
   c.fillStyle='#fbbf24';c.beginPath();c.arc(d.x+r*0.72,d.y-r*0.72,9,0,7);c.fill();
   c.fillStyle='#451a03';c.font='bold 11px Georgia';c.textAlign='center';c.textBaseline='middle';
   c.fillText('✓',d.x+r*0.72,d.y-r*0.72+0.5);
  }
  if(hunt.hintId&&hunt.state==='playing'){
   const d=hunt.dealt.find(v=>v.id===hunt.hintId);
   if(d){const pulse=34+Math.sin(now/180)*9;
    c.strokeStyle='#2dd4bf';c.lineWidth=3;c.setLineDash([8,7]);c.lineDashOffset=-now/24;
    c.beginPath();c.arc(d.x,d.y,pulse,0,7);c.stroke();c.setLineDash([]);
    c.fillStyle='#2dd4bf';c.font='bold 17px Georgia';c.textAlign='center';c.fillText('✦',d.x,d.y-pulse-10);}
  }
  for(const r of ripples){
   const age=(now-r.t)/520;if(age>1)continue;
   c.strokeStyle=`rgba(251,113,133,${1-age})`;c.lineWidth=3.5;
   c.beginPath();c.arc(r.x,r.y,8+age*30,0,7);c.stroke();
   c.strokeStyle=`rgba(251,113,133,${(1-age)*0.9})`;c.lineWidth=3;
   c.beginPath();c.moveTo(r.x-9,r.y-9);c.lineTo(r.x+9,r.y+9);c.moveTo(r.x+9,r.y-9);c.lineTo(r.x-9,r.y+9);c.stroke();
  }
  for(const pt of particles){
   c.globalAlpha=Math.max(0,pt.life);c.fillStyle=pt.col;
   c.beginPath();c.arc(pt.x,pt.y,pt.size,0,7);c.fill();
  }
  c.globalAlpha=1;
  if(reticle.visible&&panels[reticle.panel]===p){
   c.strokeStyle='#fff';c.lineWidth=2.4;c.shadowColor='#000';c.shadowBlur=5;
   c.beginPath();c.arc(reticle.x,reticle.y,24,0,7);c.stroke();
   c.beginPath();c.moveTo(reticle.x-34,reticle.y);c.lineTo(reticle.x-12,reticle.y);
   c.moveTo(reticle.x+12,reticle.y);c.lineTo(reticle.x+34,reticle.y);
   c.moveTo(reticle.x,reticle.y-34);c.lineTo(reticle.x,reticle.y-12);
   c.moveTo(reticle.x,reticle.y+12);c.lineTo(reticle.x,reticle.y+34);c.stroke();c.shadowBlur=0;
  }
  c.restore();
 }
}
function updateLensImage(){
 if(!lensOn)return;
 els.lens.style.backgroundImage=`url(${panels[1].base.toDataURL()})`;
}
function moveLens(ev,panel){
 if(!lensOn){els.lens.hidden=true;return;}
 const rect=panel.fx.getBoundingClientRect(),stage=els.stage.getBoundingClientRect();
 const x=(ev.clientX-rect.left)/rect.width*W,y=(ev.clientY-rect.top)/rect.height*H;
 const zoom=2.1,size=170;
 els.lens.hidden=false;
 els.lens.style.left=(ev.clientX-stage.left-size/2)+'px';
 els.lens.style.top=(ev.clientY-stage.top-size/2)+'px';
 els.lens.style.backgroundImage=`url(${panel.base.toDataURL()})`;
 els.lens.style.backgroundSize=(rect.width*zoom)+'px '+(rect.height*zoom)+'px';
 els.lens.style.backgroundPosition=`${-(x/W*rect.width*zoom-size/2)}px ${-(y/H*rect.height*zoom-size/2)}px`;
}
function canvasPos(ev,panel){
 const rect=panel.fx.getBoundingClientRect();
 return{x:(ev.clientX-rect.left)/rect.width*W,y:(ev.clientY-rect.top)/rect.height*H};
}
panels.forEach((panel,pi)=>{
 panel.fx.addEventListener('pointerdown',ev=>{
  const pos=canvasPos(ev,panel);reticle={panel:pi,x:pos.x,y:pos.y,visible:false};handleTap(pos.x,pos.y);
 });
 panel.fx.addEventListener('pointermove',ev=>moveLens(ev,panel));
 panel.fx.addEventListener('pointerleave',()=>{els.lens.hidden=true;});
});
document.querySelectorAll('.mode[data-mode]').forEach(b=>b.onclick=()=>{modeId=b.dataset.mode;startScene(sceneIdx);});
$('dailyBtn').onclick=()=>{setTimeout(()=>setMessage('Daily deal: the same seeded shuffle for everyone today. '+hunt.total+' differences hiding.'),0);startScene(sceneIdx,dailySeed());};
$('hintBtn').onclick=useHint;
$('restartBtn').onclick=()=>startScene(sceneIdx);
$('pauseBtn').onclick=()=>{if(!paused)showPause();};
$('mapBtn').onclick=showMap;
els.zoom.onclick=()=>{lensOn=!lensOn;els.zoom.classList.toggle('on',lensOn);els.lens.hidden=!lensOn;setMessage(lensOn?'Magnifier lens on — hover either picture to inspect it up close.':'Lens off.');};
document.addEventListener('keydown',ev=>{
 const k=ev.key.toLowerCase();
 if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))ev.preventDefault();
 const step=ev.shiftKey?26:12;
 if(k==='arrowleft'){reticle.x=Math.max(8,reticle.x-step);reticle.visible=true;}
 else if(k==='arrowright'){reticle.x=Math.min(W-8,reticle.x+step);reticle.visible=true;}
 else if(k==='arrowup'){reticle.y=Math.max(8,reticle.y-step);reticle.visible=true;}
 else if(k==='arrowdown'){reticle.y=Math.min(H-8,reticle.y+step);reticle.visible=true;}
 else if(k==='tab'){ev.preventDefault();reticle.panel=1-reticle.panel;reticle.visible=true;setMessage(reticle.panel?'Reticle on the Twin.':'Reticle on the Original.');}
 else if(k==='enter'||k===' '){reticle.visible=true;handleTap(reticle.x,reticle.y);}
 else if(k==='h')useHint();
 else if(k==='z')els.zoom.click();
 else if(k==='p'){paused?($('resumeBtn')?.click()):showPause();}
 else if(k==='r')startScene(sceneIdx);
 else if(k==='m')showMap();
 else if(k>='1'&&k<='6')startScene(+k-1);
 else if(k==='escape'&&paused){paused=false;els.overlay.hidden=true;}
});
function frame(ts){
 const dt=Math.min(0.05,(ts-lastTs)/1000);lastTs=ts;
 if(hunt&&!paused&&hunt.state==='playing'){
  const ev=hunt.tick(dt);
  if(ev?.kind==='timeout'){setMessage("Time's up — the Twin keeps its secrets.");showLose();}
  if(Math.floor(ts/200)!==Math.floor((ts-dt*1000)/200))syncHud();
 }
 particles=particles.filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=190*dt;return p.life>0;});
 ripples=ripples.filter(r=>ts-r.t<560);
 if(hunt)drawFx(ts);
 requestAnimationFrame(frame);
}
// Staged screenshot poses (?shot=harbor|bakery|market|station): a real hunt
// mid-progress — markers ringed, several still hiding, counter showing.
function stageShot(name){
 const poses={harbor:{scene:0,mode:'timed',found:3,score:1240,streak:3,time:112,msg:'Three ringed, five still hiding — and that harbour sign looks smug.'},
  bakery:{scene:1,mode:'casual',found:2,score:760,streak:2,time:231,msg:'Two ringed, four still hiding. The clock looks far too innocent…'},
  market:{scene:3,mode:'timed',found:4,score:1985,streak:4,time:84,msg:'Four lanterns confessed. Four lies still glow in the dark.'},
  station:{scene:5,mode:'expert',found:3,score:1610,streak:3,time:67,msg:'Expert hunt: 3 ringed, 7 still hiding, one hint left. No pressure.'}};
 const pose=poses[name];if(!pose)return false;
 modeId=pose.mode;startScene(pose.scene,20261216);
 hunt.dealt.slice(0,pose.found).forEach(d=>{hunt.found.add(d.id);foundAt.set(d.id,performance.now()-900);addLog(d.label);});
 hunt.score=pose.score;hunt.comboTimer=14;hunt.streak=pose.streak;hunt.bestStreak=pose.streak;hunt.timeLeft=pose.time;
 if(name==='station')hunt.hintsLeft=1;
 reticle={panel:1,x:330,y:190,visible:true};
 setMessage(pose.msg);syncHud();drawFx(performance.now());
 return true;
}
if(!stageShot(params.get('shot')||''))startScene(0,20261216);
requestAnimationFrame(frame);
