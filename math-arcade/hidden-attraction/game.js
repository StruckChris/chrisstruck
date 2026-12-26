'use strict';

const get=id=>document.getElementById(id);
const night=get('night'), scare=get('scare'), rings=[get('left'),get('right')];
const book=get('book'), action=get('action'), timer=get('timer');
const question=get('question'), note=get('note');
const rounds=[
  {radius:1.34,k:1.1,seconds:8},
  {radius:.65,k:.85,seconds:7},
  {radius:1.29,k:.62,seconds:5.75},
  {radius:.73,k:.45,seconds:4.5},
  {radius:1.29,k:.76,seconds:7}
];
let scene, mode, wave, lives, score, haunted, elapsed, remaining, freeMiss;
const third=document.createElement('button');
third.id='third';third.innerHTML='<span>C</span>';third.setAttribute('aria-label','Choose ring C');
get('choices').append(third);rings.push(third);
let flip, lastFrame, clock=0, jump=false, revealTime=0;
let scares=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let variant,startRadius;
const timed=get('timed'),tuning=get('tuning');
timed.checked=scares;
timed.onchange=updateSettings;
get('haunt').onchange=()=>{
  question.textContent={base:'Which light gets pulled back?',bounce:'Which light crosses its ring?',echo:'Which light moves first?',wander:'Where does the ghost move?'}[get('haunt').value];
};
let audible=false, audio;

// Exact solution of dr/dt = k r (1-r^2), starting just after the pulse.
// The two lights share one angular clock. Only the radial response differs.
function radiusAt(r,k,t){
  if(k===0 || t===0)return r;
  return 1/Math.sqrt(1+(1/(r*r)-1)*Math.exp(-2*k*t));
}
function resize(){
  third.hidden=wave!==4;
  scene=nightArt.prepare(night,scare,wave===4);
  const {W,H,r,mid,centers}=scene;
  const choices=get('choices');
  choices.style.setProperty('--size',2.7*r*night.clientHeight/H+'px');
  choices.style.setProperty('--cy',100*mid/H+'%');
  rings.forEach((b,i)=>b.style.left=100*centers[i]/W+'%');
}
function effect(from,to,duration){
  if(!audible)return;
  audio.resume();
  const osc=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime;
  osc.type='triangle';
  osc.frequency.setValueAtTime(from,t);
  osc.frequency.exponentialRampToValueAtTime(to,t+duration);
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.linearRampToValueAtTime(.13,t+.015);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);osc.stop(t+duration);
}
function actionText(icon,label){
  action.querySelector('use').setAttribute('href','#'+icon);
  action.querySelector('span').textContent=label;
}
function ready(){
  get('bonus').hidden=true;
  mode='ready';
  jump=false;
  scare.hidden=true;
  elapsed=0;
  remaining=rounds[wave].seconds;
  flip=Math.random()<.5;
  haunted=Math.floor(Math.random()*(wave===4?3:2));
  resize();
  get('round').textContent=wave+1;
  nightArt.hearts(get('hearts'),lives);
  for(const b of rings){
    b.classList.remove('found');
    b.disabled=true;
  }
  question.className='';
  question.textContent='Which ring hides the ghost?';
  note.textContent=wave===3?'Both lights react. Compare a tiny pulse with a big one.':
    'Disturb both lights. Watch which one gets pulled back.';
  tuning.hidden=wave>=3;note.hidden=wave<3;
  if(wave<3)get('haunt').onchange();
  timer.hidden=true;
  action.hidden=false;
  if(wave===4){
    note.textContent='Find the light that returns from both sides of its ring.';
    actionText('pulse','Push inward');
  }else actionText('pulse','Send pulse');
}
function restart(){
  wave=0;lives=3;score=0;
  freeMiss=true;
  ready();
}
// Ring four shows peak pull, not a second orbit solution. A tiny probe
// barely separates sin(q)+0.16q from its tangent at zero.
function pull(q,mixed){return (mixed?Math.sin(q):q)+.16*q;}
function pulse(){
  tuning.hidden=true;note.hidden=false;
  variant=wave<3?get('haunt').value:'base';
  startRadius=1+(rounds[wave].radius-1)*Number(get('size').value);
  if(variant==='wander'&&mode==='ready'){
    mode='gentle';elapsed=0;question.textContent='Watch the first pull.';
    note.textContent='Pulse again to make it move.';actionText('pulse','Pulse again');effect(420,170,.3);return;
  }
  if(variant==='wander')haunted=1-haunted;
  if(wave===4&&mode==='ready'){
    mode='gentle';elapsed=0;
    question.textContent='Which two return from inside?';
    note.textContent='Remember both, then push outward.';
    actionText('pulse','Push outward');effect(425,185,.4);return;
  }
  if(wave===3&&mode==='ready'){
    mode='gentle';elapsed=0;
    question.textContent='Two pulls. Almost identical.';
    note.textContent='Watch how far each light jumps with a stronger pulse.';
    actionText('pulse','Bigger pulse');effect(480,310,.25);return;
  }
  mode='search';
  elapsed=0;
  question.textContent='Which light is returning?';
  note.textContent=freeMiss?'Choose A or B. First miss is free!':'Choose ring A or B.';
  if(variant==='wander')question.textContent='Which ring pulls back now?';
  if(variant==='bounce')question.textContent='Which light overshoots?';
  if(variant==='echo')question.textContent='Which light moved first?';
  if(variant==='echo'||variant==='bounce')actionText('pulse','Replay pulse');
  if(wave===3){
    question.textContent='Which light jumps less?';
    note.textContent='The ghost has the weaker pull at full strength.';
  }
  if(wave===4){
    remaining=7;question.textContent='Which light returns both times?';
    note.textContent='Now watch from outside. Choose A, B or C.';
  }
  action.hidden=!['echo','bounce'].includes(variant);
  timer.hidden=!timed.checked;
  timer.firstElementChild.style.transform='scaleX(1)';
  for(const b of rings)b.disabled=false;
  effect(740,110,.35);
}
function choose(i){
  if(mode!=='search'||i===2&&wave!==4)return;
  const caught=i===haunted;
  if(!caught && freeMiss){
    freeMiss=false;
    mode='retry';
  }else{
    if(caught)score++;else lives--;
    mode=lives===0 || wave===rounds.length-1 ? 'over' : 'result';
  }
  revealTime=elapsed;
  get('bonus').hidden=!caught||wave>=3;
  jump=!caught && scares;
  scare.hidden=!jump;
  for(const b of rings)b.disabled=true;
  rings[haunted].classList.add('found');
  nightArt.hearts(get('hearts'),lives);
  question.className=caught?'success':'miss';
  const result=mode==='retry'?'Free miss! No heart lost.':
    caught?'Ghost caught!':i<0?'Time ran out!':'It found you!';
  question.textContent=mode==='over' ? (lives?'You survived! ':'Game over! ')+score+' / 5 caught' : result;
  const {radius,k}=rounds[wave];
  note.textContent='AB'[haunted]+({base:' pulls back (k = '+k+'). The other stays at r = '+Number(startRadius.toFixed(3))+'.',
    wander:' pulled back on the second pulse.',bounce:' crossed the ring. The other settled steadily.',
    echo:' moved first. The other echoed it 0.8 s later.'}[variant]);
  if(wave===3)note.textContent='AB'[haunted]+' pulled '+pull(1.6,true).toFixed(2)+' vs '+pull(1.6,false).toFixed(2)+'. Tiny pulse: both near 0.116.';
  timer.hidden=true;
  action.hidden=false;
  if(wave===4)note.textContent='ABC'[haunted]+' returns from inside and outside. The other two return only once.';
  if(mode==='over')league.clear(score,20*score);
  if(mode==='over') actionText('restart','Play again');
  else if(mode==='retry') actionText('restart','Try again');
  else actionText('next','Next round');
  if(caught)effect(380,1320,.37);
  else effect(220,54,.55);
}
function advance(){
  if(jump)return;
  if(mode==='search'&&!action.hidden){elapsed=0;effect(740,110,.35);return;}
  if(mode==='ready'||mode==='gentle')pulse();
  else if(mode==='over')restart();
  else if(mode==='retry')ready();
  else if(mode==='result'){wave++;ready();}
}
function setting(button,active,title){
  button.setAttribute('aria-pressed',active);
  button.setAttribute('aria-label',title);
  button.title=title;
}
function updateSettings(){
  setting(get('scares'),scares,scares?'Turn scares off':'Turn scares on');
  setting(get('sound'),audible,audible?'Mute sound':'Enable sound');
  get('sound').querySelector('use').setAttribute('href',audible?'#volume':'#muted');
  timer.hidden=!timed.checked || mode!=='search';
  if(!scares){jump=false;scare.hidden=true;}
}
get('scares').onclick=()=>{scares=!scares;updateSettings();};
get('sound').onclick=()=>{
  audio??=new AudioContext();
  audible=!audible;
  updateSettings();
  effect(320,640,.14);
};
get('rules').onclick=()=>book.showModal();
get('close').onclick=()=>book.close();
get('reset').onclick=restart;
action.onclick=advance;
rings.forEach((b,i)=>b.onclick=()=>choose(i));
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.target.tagName==='SELECT')return;
  const key=e.key.toLowerCase();
  if(key==='a'||key==='1')choose(0);
  if(key==='b'||key==='2')choose(1);
  if(key==='c'||key==='3')choose(2);
  if(key===' ' && document.activeElement===document.body){
    e.preventDefault();
    advance();
  }
});
document.addEventListener('visibilitychange',()=>{lastFrame=undefined;});
function frame(now){
  const dt=lastFrame===undefined?0:Math.max(0,Math.min(.08,(now-lastFrame)/1000));
  lastFrame=now;
  if(!book.open&&!document.hidden){
    clock+=dt;
    elapsed+=dt;
    const {radius,k,seconds}=rounds[wave];
    if(mode==='search' && timed.checked){
      remaining=Math.max(0,remaining-dt);
      timer.firstElementChild.style.transform='scaleX('+remaining/seconds+')';
      if(remaining===0)choose(-1);
    }
    const revealed=mode==='result'||mode==='retry'||mode==='over';
    const radii=[1,1];
    if(wave===4){
      radii.push(1);
      const outside=mode!=='gentle',start=outside?radius:.71;
      if(mode!=='ready')for(let i=0;i<3;i++){
        const fixed=i===(haunted+(outside!==flip?2:1))%3;
        radii[i]=fixed?start:radiusAt(start,k,elapsed);
      }
    }else if(wave===3&&mode!=='ready'){
      const q=mode==='gentle' ? .1 : 1.6;
      const kick=.195*Math.min(1,elapsed*3);
      for(let i=0;i<2;i++)radii[i]+=kick*pull(q,i===haunted);
    }else if(mode!=='ready'){
      radii[haunted]=radiusAt(startRadius,k,elapsed);
      radii[1-haunted]=startRadius;
      if(variant==='bounce'){
        const d=(startRadius-1)*Math.exp(-.8*k*elapsed);
        radii[haunted]=1+d*(Math.cos(4*elapsed)+.2*k*Math.sin(4*elapsed));
        radii[1-haunted]=radiusAt(startRadius,k,elapsed);
      }
      if(variant==='echo')radii[1-haunted]=elapsed<.8?1:radiusAt(startRadius,k,elapsed-.8);
    }
    nightArt.draw(night,scene,clock,radii,revealed?haunted:-1,mode==='search'?elapsed:-1,
      wave===3&&(mode==='gentle'||mode==='search'));
    if(jump){
      const age=elapsed-revealTime;
      if(age<1)nightArt.boo(scare,scene,haunted,age);
      else{scare.hidden=true;jump=false;}
    }
  }
  requestAnimationFrame(frame);
}
nightArt.title(get('logo'));
restart();
updateSettings();
resize();
window.addEventListener('resize',resize);
requestAnimationFrame(frame);
