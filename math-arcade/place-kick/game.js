'use strict';

const $ = id => document.getElementById(id);
const field = $('game'), graph = $('graph'), kick = $('kick');
const clamp = (n,a,b) => Math.min(b,Math.max(a,n));
const lineDistance = 6, halfGoal = 3.66, shots = 5;
let model = 'linear', mode = 'aim', total = 0, round = 1;
let direction = 2.2, clock = 0, idleTime = 0, elapsed = 0, age = 0;
let power = 0, ballTravel = 0, flight, result, pitch, keeper = 0, dive = 0;
let control = null, steering = null, sound = true, audio;
let axisEnd = 4, curveDirty = true;
let challenge='classic',previous=0,stars=0;
const solo=soloMenu({classic:'Classic',tour:'Pitch tour',wall:'Wall gap',target:'Post shot'},id=>{challenge=id;prepare(true);});
const fields=[['Wet',.88],['Mud',1.12],['Fast',.78],['Worn',1.06],['Wet',.88]];
const rivals=['Patrol','Hesitates','Anticipates','Early dive','Post guard'];
const gapAt=t=>2.5*Math.sin(1.9*t+.9*round);
const targetX=()=>round%2?3.1:-3.1;
function showPitch(){
  if(!solo)return;
  document.querySelector('#match output').textContent=challenge==='classic'?'Place Kick':
    challenge==='target'?'Stars '+stars+' / '+shots:challenge==='wall'?'Aim for mint':fields[round-1][0]+' / '+rivals[round-1];
}

// Closed forms for the two ground rolls in Paper 13, Section 8.3.
// v0 in m/s, a = 1 m/s^2, k = 1/2 per second. Never extrapolate a
// deceleration past rest. The exponential has no finite stopping time.
function roll(law,v0,range) {
  const linear = law === 'linear';
  const reach = linear ? v0*v0/2 : 2*v0;
  const speed = t => linear ? Math.max(0,v0-t) : v0*Math.exp(-t/2);
  const distance = t => linear ? (v0*v0-speed(t)**2)/2 : 2*(v0-speed(t));
  const crosses = reach > range;
  const end = crosses
    ? (linear ? v0-Math.sqrt(v0*v0-2*range) : -2*Math.log1p(-range/reach))
    : (linear ? v0 : 4);
  return {law,v0,range,speed,distance,crosses,end,reach};
}
// Match speed as well as position at the change of surface.
function splitRoll(law,v0,range){
  const half=range/2,first=roll(law,v0,half);
  if(!first.crosses)return {...first,range,split:true};
  const change=first.end;
  const second=roll(law==='linear'?'exponential':'linear',first.speed(change),half);
  return {law,v0,range,split:true,change,finishLaw:second.law,
    speed:t=>t<change?first.speed(t):second.speed(t-change),
    distance:t=>t<change?first.distance(t):half+second.distance(t-change),
    reach:half+second.reach,end:change+second.end,crosses:second.crosses};
}
// Only Solo Classic changes the roll law halfway across the pitch.
function mixedTurf(){return !shootout.active&&challenge==='classic'&&(round===3||round===5);}
function preview(){
  // Preview and launch use the same speed, rounded to 0.01 m/s at 10% power or more.
  const v=mode==='charging'?Math.max(.4,Math.round(power*400)/100):4;
  const range=Math.hypot(lineDistance,direction);
  if(mixedTurf())return splitRoll(model,v,range);
  // In Shootout, power controls how quickly an exponential kick travels.
  // k = v0 / (8 m) keeps the limit v0/k at 8 m, beyond even the widest aim.
  const drag=shootout.active&&model==='exponential'?v/4:
    challenge==='tour'?fields[round-1][1]:1;
  // Rescale time and range together so launch speed stays v.
  const f=roll(model,v,drag*range);
  return {...f,range,drag,end:f.end/drag,reach:f.reach/drag,
    speed:t=>f.speed(t*drag),distance:t=>f.distance(t*drag)/drag};
}
function keeperAt(t){
  // Alternating patrols: full sweep, near-post bias, and a keeper
  // who lingers at either post. The motion seen while aiming is continuous.
  const wave=Math.sin(t*(1.17+round*.124)+.58*round);
  if(challenge==='tour'&&round===3)return clamp(previous*.62-1.12*wave,-2.9,2.9);
  if(round===2||round===4)return (round===2?.9:-.9)-1.7*wave;
  if(round===5)return -2.6*Math.tanh(1.7*wave);
  return -(2.38+round*.06)*wave;
}

function drawChart(){
  const f=flight||preview();
  const w=graph.clientWidth,h=graph.clientHeight,scale=window.devicePixelRatio||1;
  if(!w||!h)return;
  if(graph.width!==Math.round(w*scale)||graph.height!==Math.round(h*scale)){
    graph.width=Math.round(w*scale);graph.height=Math.round(h*scale);
  }
  const c=graph.getContext('2d');
  c.setTransform(scale,0,0,scale,0,0);
  c.clearRect(0,0,w,h);
  const x=t=>22+(w-37)*t/axisEnd, y=v=>h-19-v*(h-27)/4;
  const small=h<85;
  c.font='bold '+(small?10:12)+'px Consolas,monospace';
  c.textBaseline='middle';
  c.lineWidth=1;
  c.fillStyle='#adc7dd';
  c.strokeStyle='#294160';
  c.textAlign='right';
  for(let i=0;i<=4;i+=2){
    c.fillText(i,12,y(i));c.beginPath();c.moveTo(x(0),y(i));c.lineTo(x(axisEnd),y(i));c.stroke();
  }
  c.textAlign='center';
  for(let i=0;i<=4;i++){
    const t=axisEnd*i/4;
    c.beginPath();c.moveTo(x(t),y(4));c.lineTo(x(t),y(0));c.stroke();
    c.fillText(t+'s',x(t),h-6);
  }
  function curve(to){
    c.beginPath();c.moveTo(x(0),y(f.v0));
    for(let i=1;i<=96;i++){
      const t=to*i/96;
      c.lineTo(x(t),y(f.speed(t)));
    }
  }
  curve(axisEnd);
  c.setLineDash([5,5]);c.lineWidth=2;c.strokeStyle=flight?'#58819b':'#52daca';c.stroke();
  c.setLineDash([]);
  if(f.change&&f.change<axisEnd){
    c.fillStyle='#ffdc56';c.fillRect(x(f.change)-1,y(4),2,y(0)-y(4));
  }
  const t=flight?elapsed:0;
  if(t>0){
    curve(t); c.strokeStyle='#51f6d6'; c.lineWidth=3; c.stroke();
    c.lineTo(x(t),y(0)); c.lineTo(x(0),y(0)); c.closePath();
    const fill=c.createLinearGradient(0,6,0,h-19);
    fill.addColorStop(0,'#36f8cd50');fill.addColorStop(1,'#36f8cd06');c.fillStyle=fill;c.fill();
  }
  c.beginPath();c.arc(x(t),y(f.speed(t)),4.5,0,Math.PI*2);
  c.fillStyle=flight?'#ffdb50':'#51f6d6';c.fill();
  const v=Number(f.v0.toFixed(2));
  $('formula').textContent=f.law==='linear'?'v(t) = max('+v+' - t, 0)':'v(t) = '+v+'e';
  if(f.split)$('formula').textContent=f.law==='linear'?'Halfway: Linear → Exp.':'Halfway: Exp. → Linear';
  else if(f.law!=='linear'){
    const k=Number((f.drag/2).toFixed(5));
    $('formula').appendChild(document.createElement('sup')).textContent=k===.5?'-t/2':'-'+k+'t';
  }else if(f.drag!==1)$('formula').textContent='max('+v+' - '+f.drag+'t, 0)';
  graph.setAttribute('aria-label',(flight?'Shot':'Preview')+': '+$('formula').textContent+
    '. '+f.speed(t).toFixed(2)+' metres per second at '+t.toFixed(2)+' seconds.');
  curveDirty=false;
}
function paintLaws(){
  for(const id of ['linear','exponential']){
    const b=$(id), ctx=b.firstElementChild.getContext('2d');
    b.setAttribute('aria-pressed',id===model);
    ctx.clearRect(0,0,34,22);
    ctx.strokeStyle=id===model?'#51f6d6':'#b9cde5';ctx.lineWidth=2.5;
    ctx.beginPath();
    const example=roll(id,4,6);
    for(let i=0;i<=30;i++){
      const v=example.speed(i*4/30);
      ctx.lineTo(i+2,19-4*v);
    }
    ctx.stroke();
  }
}
function changeModel(id){
  if(mode!=='aim')return;
  model=id;paintLaws();curveDirty=true;
}
function setPower(n){
  power=n;
  const value=Math.round(n*100)+'%';
  $('charge').style.clipPath='inset(0 '+(100-n*100)+'% 0 0)';
  $('percent').textContent=value;
}
function prepare(reset=false){
  if(reset){total=shootout.goals;round=shootout.turn+1;}else round++;
  if(reset){previous=0;stars=0;}
  if(solo)solo.disabled=false;
  showPitch();
  mode='aim';control=steering=null;
  idleTime=age=ballTravel=elapsed=dive=0;
  keeper=keeperAt(0);
  flight=result=null;axisEnd=4;
  direction=round%2?2.2:-2.2;
  setPower(0);curveDirty=true;
  $('score').textContent=total;
  $('shot').textContent=round;
  $('verdict').hidden=true;
  document.querySelector('.aim').hidden=false;
  kick.textContent='Hold to kick';kick.disabled=false;
  kick.removeAttribute('data-pressed');
  $('linear').disabled=$('exponential').disabled=false;
  field.style.cursor='crosshair';
}
function activateAudio(){
  if(!sound||!window.AudioContext)return;
  if(!audio) audio=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
}
// Short percussive effects only. The crowd is filtered noise.
function effect(kind){
  if(!sound||!audio)return;
  const t=audio.currentTime,goal=kind==='GOAL!',hit=kind==='kick';
  const length=goal ? 1.15 : hit ? .15 : .28;
  const mix=audio.createGain();
  mix.connect(audio.destination);
  mix.gain.setValueAtTime(.001,t);
  mix.gain.exponentialRampToValueAtTime(goal ? .45 : .25,t+(goal ? .15 : .006));
  mix.gain.exponentialRampToValueAtTime(.001,t+length);
  if(goal){
    const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*length),audio.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    const crowd=audio.createBufferSource();crowd.buffer=buffer;
    const band=audio.createBiquadFilter();band.type='bandpass';band.frequency.value=1150;
    crowd.connect(band);band.connect(mix);crowd.start();
  }else{
    const impact=audio.createOscillator();impact.type='triangle';
    impact.frequency.setValueAtTime(hit?240:150,t);impact.frequency.exponentialRampToValueAtTime(44,t+length);
    impact.connect(mix);impact.start();impact.stop(t+length);
  }
}
function press(key){
  if(mode==='result'){if(!shootout.next())prepare(round===shots);return}
  if(mode!=='aim')return;
  activateAudio();
  if(solo)solo.disabled=true;
  control=key;mode='charging';age=0;
  $('exponential').disabled=$('linear').disabled=true;
  kick.textContent='Release!';kick.setAttribute('data-pressed','');
}
function release(key,cancel=false){
  if(mode!=='charging'||control!==key)return;
  control=null;kick.removeAttribute('data-pressed');
  if(cancel){
    kick.textContent='Hold to kick';mode='aim';setPower(0);curveDirty=true;
    if(solo)solo.disabled=false;
    $('exponential').disabled=$('linear').disabled=false;
    return;
  }
  flight={...preview(),aim:direction};
  setPower(flight.v0/4);
  keys.clear();steering=null;
  if(challenge==='wall'&&flight.distance(flight.end)>=.64*flight.range){
    // Solve for the crossing instant, not the first frame after it.
    let lo=0,hi=flight.end;
    for(let i=0;i<32;i++){
      const mid=(lo+hi)/2;
      if(flight.distance(mid)<.64*flight.range)lo=mid;else hi=mid;
    }
    if(Math.abs(flight.aim-gapAt(idleTime+hi))>1.34){flight.blocked=true;flight.end=hi;}
  }
  axisEnd=Math.max(4,Math.ceil(flight.end/4)*4);
  mode='rolling';elapsed=age=0;
  document.querySelector('.aim').hidden=true;
  kick.disabled=true;kick.textContent='In play';
  field.style.cursor='default';effect('kick');
}
function finish(){
  mode='result';age=0;
  previous=flight.aim;
  if(solo)solo.disabled=false;
  if(flight.blocked)result='SAVED!';
  else if(!flight.crosses)result='SHORT!';
  else if(Math.abs(flight.aim)>halfGoal-.11)result='WIDE!';
  else if(Math.abs(flight.aim-keeper)<.96+round*.06)result='SAVED!';
  else result='GOAL!';
  if(result==='GOAL!')total++;
  effect(result);$('score').textContent=total;
  const final=round===shots;
  $('verdict').hidden=false;
  art.title($('message'),result,result==='GOAL!');
  $('message').setAttribute('aria-label',result);
  $('detail').textContent=result==='SHORT!'&&(flight.finishLaw||flight.law)==='exponential'?
    'At '+Number(flight.end.toFixed(2))+' s: '+flight.distance(flight.end).toFixed(2)+' m | Limit: '+flight.reach.toFixed(2)+' m':
    final?'Final score: '+total+' / '+shots:
    (result==='SHORT!'?'Range: '+flight.reach.toFixed(2)+' m':'Time: '+elapsed.toFixed(2)+' s')+
    '   |   '+flight.v0.toFixed(2)+' m/s start';
  if(flight.blocked)$('detail').textContent='Blocked at the wall / '+elapsed.toFixed(2)+' s'+(final?' / Goals '+total:'');
  if(challenge==='target'){
    const hit=result==='GOAL!'&&Math.abs(flight.aim-targetX())<=.42;
    if(hit)stars++;
    $('detail').textContent=(hit?'Post bonus! ':'')+'Stars '+stars+' / Goals '+total;
    showPitch();
  }
  shootout.finish(result==='GOAL!');
  if(!shootout.active&&final){
    if(challenge==='target')league.record('post-shot',stars);
    league.clear(total,20*total);
  }
  kick.disabled=false;kick.textContent=shootout.active?'Defend':final?'Play again':'Next shot';
}
function resize(){
  // Select the pixel-art resolution from the shape of the available pitch.
  const aspect=field.clientWidth/field.clientHeight;
  field.height=Math.round(clamp(208/aspect,252,412));
  field.width=Math.round(aspect*field.height);
  const hud=document.querySelector('header').getBoundingClientRect();
  pitch=art.stadium(field.width,field.height,Math.ceil(hud.bottom*field.height/field.clientHeight));
  curveDirty=true;
}
function point(x){
  if(mixedTurf())curveDirty=true;
  const bounds=field.getBoundingClientRect();
  direction=clamp((x-bounds.left-bounds.width/2)*pitch.W/bounds.width/pitch.half*halfGoal,-4.25,4.25);
}
function nudge(sign,step){
  if(mode!=='aim'&&mode!=='charging')return;
  if(mixedTurf())curveDirty=true;
  direction=clamp(direction+sign*step,-4.25,4.25);
}
const keys=new Set();
for(const target of [field,kick]){
  target.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||mode==='rolling'||(target===field&&mode==='result'))return;
    e.preventDefault();target.setPointerCapture(e.pointerId);
    // A tap sets direction. Holding on the ball charges the existing aim.
    if(target===field && e.offsetY<field.clientHeight*.71)point(e.clientX);
    press(e.pointerId);
  });
  target.addEventListener('pointerup',e=>release(e.pointerId,target===field&&age<.21));
  target.addEventListener('lostpointercapture',e=>release(e.pointerId,true));
  target.addEventListener('contextmenu',e=>e.preventDefault());
}
field.addEventListener('pointermove',e=>{
  if(mode==='charging'&&control===e.pointerId&&e.offsetY<field.clientHeight*.71)point(e.clientX);
});
for(const [id,sign] of [['aimL',-1],['aimR',1]]){
  $(id).onpointerdown=e=>{
    if(e.button!==0)return;
    e.preventDefault();$(id).setPointerCapture(e.pointerId);
    steering=sign;nudge(sign,.35);
  };
  $(id).onlostpointercapture=()=>steering=null;
  $(id).onclick=e=>{if(e.detail===0)nudge(sign,.35)};
}
window.addEventListener('keydown',e=>{
  if(e.target.closest('a,select')||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
    if(mode!=='aim'&&mode!=='charging')return;
    e.preventDefault();keys.add(e.code);
    if(!e.repeat)nudge(e.code==='ArrowLeft'?-1:1,.12);
  }
  if(e.code==='Space'&&(e.target===kick||e.target.tagName!=='BUTTON'||!e.target.matches(':focus-visible'))){
    e.preventDefault();if(!e.repeat)press('key');
  }
});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Space')release('key')});
window.addEventListener('blur',()=>{release(control,true);keys.clear();steering=null});
// A synthetic click (keyboard Enter or assistive switch) takes a full-power shot.
kick.onclick=e=>{
  if(e.detail!==0)return;
  press('access');
  if(control==='access'){setPower(1);release('access')}
};
$('linear').onclick=()=>changeModel('linear');
$('exponential').onclick=()=>changeModel('exponential');
$('reset').onclick=()=>shootout.active?location.replace('?match='):prepare(true);
function tool(id,label,icon){
  const b=$(id);b.title=label;b.setAttribute('aria-label',label);
  b.querySelector('use').setAttribute('href','#'+icon);
}
$('sound').onclick=()=>{
  sound=!sound;
  if(sound)activateAudio();else if(audio)audio.suspend().catch(()=>{});
  tool('sound',sound?'Mute sound':'Enable sound',sound?'volume':'muted');
};
$('screen').hidden=!document.fullscreenEnabled;
$('screen').onclick=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
};
document.addEventListener('fullscreenchange',()=>{
  const on=!!document.fullscreenElement;
  tool('screen',on?'Exit full screen':'Full screen',on?'shrink':'expand');
});

let last=0;
function frame(now){
  const dt=Math.min((now-last)/1000,.06);
  last=now;clock+=dt;age+=dt;
  const ready=mode==='aim'||mode==='charging';
  if(ready){
    idleTime+=dt;
    keeper=keeperAt(idleTime);
    const sign=steering||Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
    nudge(sign,dt*4);
    if(mode==='charging'&&power<1){setPower(Math.min(1,age/.87));curveDirty=true}
  }else if(mode==='rolling'){
    elapsed=Math.min(flight.end,elapsed+dt);
    ballTravel=flight.distance(elapsed);
    // Commit to a dive at the end of the run so a well-timed shot can pass.
    const motion=idleTime+elapsed;
    const early=challenge==='tour'&&round===4;
    const lead=flight.crosses?Math.min(challenge==='tour'&&round===2?.14:.34,flight.end):0;
    const phase=lead?clamp((elapsed+lead-(early?.62:flight.end))/lead,0,1):0;
    const base=keeperAt(early?Math.min(motion,idleTime+.28):motion-phase*lead);
    dive=phase*clamp(((early?Math.sign(keeperAt(idleTime+.28))*3.5:flight.aim)-base)*.9,-1,1);
    keeper=base+dive*.57;
    curveDirty=true;
    if(elapsed>=flight.end)finish();
  }
  art.draw(field,pitch,{split:mixedTurf(),goalie:keeper,aim:flight?.aim??direction,progress:flight?ballTravel/flight.range:0,
    wall:challenge==='wall'?gapAt(idleTime+elapsed):null,target:challenge==='target'?targetX():null,
    tint:challenge==='tour'?['#289fde35','#af573644','#e0ff4b29','#d0a25644','#289fde35'][round-1]:null,
    distance:ballTravel,ready,clock,dive,result,age,power});
  if(curveDirty)drawChart();
  requestAnimationFrame(frame);
}
art.title($('logo'),'KICK LAB');
paintLaws();prepare(true);resize();
new ResizeObserver(resize).observe(field);
requestAnimationFrame(frame);
