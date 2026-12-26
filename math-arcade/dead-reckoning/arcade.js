'use strict';
const $=id=>document.getElementById(id);
const scene=$('scene'), menu=$('menu'), ctx=px.use(scene);
const {ir,ink,box,disc,star,line,halo}=px;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pad=v=>String(v).padStart(2,'0');
const tau=Math.PI*2;
const keys=new Set(), pointers=new Map(), motes=[];
let W,H,ground,layers,cam,level=1,best=1,hp=4,clock=0,last,over=false,active=false;
let p,rooms,bots,exitX,device,delay=0,sensor=false,linesSaid;
let speaking=0,blind=null,quietUntil=0;
let sound=false,audio;
best=league.best('dead-reckoning')||1;
const quote={
  near:'Not a scratch. On the hat.',
  lock:'And here I was going to shoot it.',
  blade:'Just drawing them in.',
  ghost:'Boo.',
  fast:'Always did like a shortcut.',
  long:'Scenic route. My favorite.',
  peak:'Now that was a climb.',
  sweep:'I lead. You spin.',
  surge:'Heard that one skip a beat.',
  eye:'Two decoys. One bolt.',
  radar:'Four blips. One mistake. Theirs.',
  cut:'Sharp eye. Sharper blade.',
  loop:'There. Back in the loop.',
  gap:'An opening is an opening.',
  link:'Same dance. Different partner.',
  clean:"I'll take my applause on the way out.",
  brim:'Even the hat made it.',
  quiet:'Too quiet. Much better.',
  steam:'Nice try. Next time, more fog.',
  haunt:'You turn. I lead.',
  coil:'Even I can count that high.',
  jam:'I liked it better on mute.'
};
const actionMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',
  Space:'gun',KeyJ:'gun',KeyK:'blade',KeyX:'blade',KeyE:'scan',ShiftLeft:'scan'};
const controls=['left','right','scan','blade','gun'];
function held(name){return keys.has(name)||[...pointers.values()].includes(name);}
function release(){
  pointers.clear();keys.clear();
  if(p){p.walkKey=null;p.stepTime=0;}
  for(const k of controls)$(k).classList.remove('held');
}
function tone(start,end,duration,wave='triangle',volume=.065){
  if(!sound||!audio)return;
  const osc=audio.createOscillator(),env=audio.createGain(),now=audio.currentTime;
  osc.type=wave;
  osc.frequency.setValueAtTime(start,now);
  osc.frequency.exponentialRampToValueAtTime(end,now+duration);
  env.gain.setValueAtTime(.0001,now);
  env.gain.linearRampToValueAtTime(volume,now+.01);
  env.gain.exponentialRampToValueAtTime(.0001,now+duration);
  osc.connect(env).connect(audio.destination);osc.start();osc.stop(now+duration);
}
function burst(x,y,color,n=15){
  for(let i=0;i<n;i++)motes.push({x,y,color,life:.12+Math.random()*.38,
    vx:(Math.random()-.5)*124,vy:Math.random()*112-78});
}
function caption(text,seconds=1.8){
  $('callout').hidden=false;
  $('callout').textContent=text;
  speaking=seconds;
}
function react(pose){
  p.pose=pose;p.poseAt=clock;
}
// Leave space for the whole Blind Spot array on portrait screens.
function cameraX(){return Math.max(0,p.x-Math.min(W*.23,105));}
function resize(){
  const aspect=scene.clientWidth/scene.clientHeight;
  // On a short landscape screen the gate controls occupy the right half.
  const split=matchMedia('(max-height:540px) and (min-aspect-ratio:4/3)').matches;
  const phone=matchMedia('(max-width:740px) and (min-height:541px), (max-aspect-ratio:4/5)').matches;
  const horizon=phone ? .635 : .727;
  // Keep all three generators and their overhead rotor inside the visible
  // bridge. Use a single scale throughout the level, even when the HUD opens.
  const h=scene.clientHeight;
  const panel=(phone ? .10 : .02)*h+(h<=730?216:245);
  const clearance=split||!rooms.some(d=>d.type==='engine')?0:134/Math.max(.18,horizon-panel/h);
  H=Math.ceil(Math.max((split?820:320)/aspect,300,clearance));W=ir(aspect*H);
  ground=ir(H*horizon);
  if(!layers||scene.width!==W||scene.height!==H||layers.level!==level||layers.ground!==ground){
    scene.width=W;scene.height=H;
    layers=ruins.build(W,H,ground,level);
    layers.level=level;layers.ground=ground;
  }
  cam=cameraX();
}
function setScan(on){
  sensor=on;
  $('scan').setAttribute('aria-pressed',String(on));
}
function setBest(){
  best=Math.max(level,best);
  league.record('dead-reckoning',best);
}
function startLevel(){
  setBest();
  motes.length=0;clock=0;active=false;over=false;delay=0;device=null;
  setScan(false);locks.close();
  blind=null;$('sights').hidden=true;
  p={x:88,face:1,aim:0,flash:0,slash:0,inv:0,gunWait:0,bladeWait:0,bolt:null,moving:false,
    clean:true,closeCall:false,quips:[],misses:0};
  rooms=[];bots=[];
  let seed=(Math.random()*4294967295)>>>0;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const add=(type,x,drive)=>rooms.push({...locks.init(type,level,rand,drive),x});
  const bot=x=>bots.push({x,life:2,wind:0,hurt:0});
  const turret=x=>{
    add('turret',x);
    Object.assign(rooms.at(-1),{dir:rand()<.5?1:-1,period:4.6});
  };
  const order=encounters.plan(level,rand);
  let x=235;
  bot(x);
  for(const [i,type] of order.entries()){
    x+=i===0?(type==='blind'?218:144):175+ir(rand()*42);
    const approach=machinery.approach(type);
    x+=Math.max(0,approach-118);
    if(type==='turret')turret(x);
    else if(type==='blind'){
      add(type,x);
      const target=Math.floor(rand()*3),side=rand()<.5?1:2;
      const room=rooms.at(-1);
      Object.assign(room,{dark:(target+side)%3,silent:(target+3-side)%3});
      if(level>=6&&level%8>=4){
        // Each axis narrows four distinct positions to two, never to one.
        room.coords=[[-1,-1],[-1,1],[1,-1],[1,1]];
        for(let i=3;i>0;i--){
          const j=Math.floor(rand()*(i+1));
          [room.coords[i],room.coords[j]]=[room.coords[j],room.coords[i]];
        }
        room.target=Math.floor(rand()*4);
      }
    }else{
      const first=rooms[0],prev=rooms.at(-1);
      // Once the starter is solved, its polarity drives the next machine.
      // Never expose the sign until the player has read the actual source.
      const relay=level>=6?machinery.signal(first,prev):null;
      add(type,x,relay?.sign);
      machinery.connect(rooms.at(-1),relay);
    }
    if(i===1&&i<order.length-1){
      x+=158;bot(x);
    }
  }
  exitX=x+14;
  $('markers').replaceChildren();
  for(const room of rooms){
    const marker=document.createElement('i');
    marker.style.left=100*(room.x-88)/(exitX-88)+'%';
    $('markers').append(marker);room.marker=marker;
  }
  $('level').textContent=pad(level);
  px.hearts($('hearts'),hp);resize();readout();
}
function restart(){
  release();level=1;hp=4;quietUntil=0;linesSaid=new Set();locks.reset();
  $('callout').hidden=true;speaking=0;startLevel();
}
function clearLevel(){
  league.clear(level,p.clean?100:75);
  delay=1.55;
  p.flash=p.slash=p.aim=0;p.flameTo=undefined;
  react('cool');
  if(p.closeCall)p.quips.push('near');
  if(p.clean)p.quips.push('clean','brim','quiet');
  const key=p.quips.find(q=>!linesSaid.has(q));
  if(key&&level>=quietUntil){
    quietUntil=level+2+ir(Math.random());
    p.nod=true;
    linesSaid.add(key);caption(quote[key],delay);
  }else caption('Level '+pad(level)+' clear',delay);
  tone(330,980,.36);
  p.moving=false;
}
function hurt(){
  if(p.inv>0||over||delay>0)return;
  p.clean=false;p.inv=1.45;
  burst(p.x,-39,'#ff997c');tone(160,45,.33,'sawtooth',.04);
  hp--;px.hearts($('hearts'),hp);
  if(!hp){over=true;pause('over');}
}
function unlock(room){
  room.open=true;
  room.marker.classList.add('done');
  burst(room.x,-48,'#5cffe0',32);tone(390,1200,.3);
}
function gateAction(d){
  if(d.open){
    unlock(d);
    if(d.mixed){
      if(d.type==='rune')p.quips.push('haunt');
      if(d.type==='collatz')p.quips.push('coil');
      if(d.type==='engine')p.quips.push('jam');
    }
    if(d.ports||d.type==='engine'||d.type==='flux')d.vent=true;
    if(d.type==='ghost'&&d.choice===d.landed)p.quips.push('ghost');
    if(d.type==='rune'&&d.moves===d.hand.length)p.quips.push(d.linked?'link':'lock');
    if(d.type==='flux')p.quips.push('loop');
    if(d.type==='closing')p.quips.push('gap');
    if(d.type==='engine'&&!d.wrong)p.quips.push('surge');
    if(d.type==='collatz'&&d.paths&&!d.mixed){
      const short=d.paths[d.choice].length<d.paths[1-d.choice].length;
      p.quips.push(short?'fast':d.peak?'peak':'long');
    }
    d.finish=d.extra?2:['ghost','collatz','closing'].includes(d.type)?2:1.1;
  }else if(d.type==='turret'){
    if(d.choice===undefined)useWeapon(d.sampleBlade);
    else{
      // Start on the horizontal flash that would swing UP for the chosen sense.
      d.launch=d.choice===0 ? .5 : 0;
      d.dash=0;
      p.crossing=d;
      hideGate();
    }
  }else if(d.error){
    if(d.guard)react('glitch');
    tone(400,255,.09);
  }
  else tone(380,560,.065);
}
function hideGate(){
  device=null;locks.close();
}
function trigger(d){
  if(device===d)return;
  device=d;locks.mount(d,gateAction);
  if(d.mixed&&d.type==='rune')react('glitch');
  $('callout').hidden=true;
}
function turretPhase(d){
  const crossing=d===p.crossing;
  const time=crossing?d.launch+d.dash/d.period:clock/d.period%1;
  const phase=locks.turn(d,time);
  // Both operands are in [0,1). JS remainder keeps the sign of its dividend.
  const since=(phase-(d.dir===1 ? .25 : .75)+1)%1*d.period;
  const blast=crossing&&since<.36;
  const exposure=device===d&&!!d.photo&&(p.flash>0||p.slash>0);
  const half=phase<.5?0:.5;
  const angle=d.dir*tau*(crossing||exposure?phase:half);
  // Steam covers the second horizontal flash, not the weapon exposure.
  const flash=time-half<.082&&(!d.mixed||half===0);
  return {angle,phase,half,lit:crossing||exposure||flash,
    warning:crossing&&since>d.period-.43,blast};
}
function blindX(d,i){return d.x+(d.coords?(i-1.5)*42:(i-1)*59);}
function cross(d,dt){
  d.dash+=dt;
  // A quarter-turn puts the Captain at the centre of the firing strip.
  const f=turretPhase(d);
  const progress=4*(f.phase-d.launch);
  if(f.blast&&!d.hit){
    d.hit=true;
    burst(d.x,-35,'#ff8460');
    p.closeCall=true;tone(280,65,.17);
  }
  p.face=d.hit?-1:1;
  p.x=d.x+(d.hit?-1:1)*61*(progress-1);
  if(!d.hit&&progress>=1.67){
    if(d.mixed)p.quips.push('steam');
    else if(d.moves===1)p.quips.push('sweep');
    unlock(d);p.crossing=null;
  }else if(d.hit&&progress>=2){
    p.x=d.x-61;
    d.hit=false;d.failed=d.launch;
    d.choice=d.dash=undefined;
    p.crossing=null;p.face=1;react('hat');
  }
}
function trackBlindSpot(){
  const next=rooms.find(d=>!d.open);
  blind=next?.type==='blind'&&next.x-p.x<174&&next.x+82<cam+W&&
    !bots.some(b=>b.life>0&&b.x<next.x)?next:null;
  $('scan').classList.toggle('waiting',!!blind&&!sensor);
  const radar=$('radar');
  radar.hidden=!blind?.coords;
  if(!radar.hidden){
    const axis=Number(sensor),c=radar.querySelector('canvas'),ctx=c.getContext('2d');
    const target=blind.coords[blind.target][axis];
    const sign=v=>v>0?'+1':'-1';
    const label=(sensor?'Y':'X')+' = '+sign(target);
    radar.querySelector('b').textContent=label;
    c.setAttribute('aria-label',label+'. '+blind.coords.map(([x,y],i)=>(i+1)+': '+sign(x)+', '+sign(y)).join('; '));
    ctx.clearRect(0,0,c.width,c.height);
    ctx.strokeStyle='#91acc9';ctx.beginPath();ctx.arc(50,50,38,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#526784';ctx.fillRect(50,4,1,92);ctx.fillRect(4,50,92,1);
    ctx.fillStyle='#74ecee';ctx.font='bold 14px monospace';ctx.textAlign='center';
    if(sensor)ctx.fillRect(4,49-target*27,92,3);else ctx.fillRect(49+target*27,4,3,92);
    blind.coords.forEach(([x,y],i)=>{
      ctx.fillStyle='#1a2343';ctx.fillRect(41+x*27,41-y*27,18,18);
      ctx.fillStyle='#ffdd87';ctx.fillText(i+1,50+x*27,55-y*27);
    });
  }
  $('sights').hidden=!blind||!sensor;
  if($('sights').hidden)return;
  for(const [i,button] of [...$('sights').children].entries()){
    button.hidden=i>=(blind.coords?.length??3);
    if(button.hidden)continue;
    button.style.left=(blindX(blind,i)-cam)*100/W+'%';
    button.disabled=blind.rejected.has(i);
    button.setAttribute('aria-pressed',String(blind.mark===i));
    button.classList.toggle('rejected',blind.rejected.has(i));
    button.style.top=(ground-44)*100/H+'%';
    button.style.width=(blind.coords?41:54)*100/W+'%';
    button.style.height=56*100/H+'%';
  }
}
function targetDrone(i){
  if(!blind||!sensor||i>=(blind.coords?.length??3)||blind.rejected.has(i))return;
  blind.mark=i;trackBlindSpot();readout();
}
function useWeapon(sword){
  if(over||delay>0||menu.open||p.crossing)return;
  if(device?.guard||device?.beam||device?.materialized||machinery.live(device)){
    const d=device;
    if(sword?p.bladeWait:p.gunWait){
      if(machinery.live(d))d.queued=sword;
      return;
    }
    d.queued=undefined;
    const x=d.guard?p.x+54:d.bank?machinery.contact(d):d.beam?d.x+(d.slow?12:-12):p.x+54;
    if(x===null){d.queued=sword;return;}
    p.face=x>=p.x?1:-1;
    if(sword){p.slash=.31;p.bladeWait=.36;p.flash=0;}
    else{p.flash=.15;p.gunWait=.245;p.bolt={x,y:-42};p.aim=.07;}
    if(d.beam){if(sword)p.flameTo=x;else p.bolt.y=-19;}
    burst(x,d.beam?-19:-42,sword?'#ff9855':'#85f7ff',16);tone(680,130,.19);
    if(d.guard)locks.disarm();
    else locks.strike(sword);
    if(sword&&!d.guard)react('cool');
    return;
  }
  if(device?.bank&&!device.open)return;
  const aimIndex=sensor?blind?.mark:undefined;
  if(blind&&aimIndex===undefined)return;
  if(device?.type==='mist'){
    if(!device.open&&!(sword?p.bladeWait:p.gunWait))locks.strike(sword);
    return;
  }
  const sentry=device?.type==='turret'?device:null;
  if(sentry){
    sentry.sampleBlade=sword;
    if(sword?p.bladeWait:p.gunWait){sentry.pending=true;return;}
    const {phase,half}=turretPhase(sentry);
    // Near a horizontal flash, wait for a distinct exposure, even on a tap.
    sentry.pending=phase-half<.07||phase-half>.43;
    if(sentry.pending)return;
    locks.sample(sentry,half,phase);
  }
  if(sword){
    if(p.bladeWait>0)return;
    p.bladeWait=.36;p.slash=.31;p.flash=0;
  }else{
    if(p.gunWait>0)return;
    p.gunWait=.245;p.flash=.15;
  }
  active=true;
  tone(sword?260:1450,sword?54:100,sword ? .23:.13,'sawtooth',.03);
  const range=sword?73:Math.min(240,W-70);
  const targets=[];
  if(sentry)targets.push({x:sentry.x,y:-88,sentry});
  if(!sentry&&!blind)for(const b of bots){
    if(b.life>0&&b.x-cam<W+5)targets.push({x:b.x,y:-40,b});
  }
  if(blind&&aimIndex!==undefined){
    targets.push({x:blindX(blind,aimIndex),y:-44,mask:blind});
  }
  const target=targets.filter(b=>b.mask||Math.abs(b.x-p.x)<=range).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
  if(target)p.face=Math.sign(target.x-p.x)||p.face;
  const tx=target?target.x:p.x+range*p.face,ty=target?target.y:-46;
  if(!sword){
    p.aim=Math.atan2(ty+46,Math.max(32,Math.abs(tx-p.x)));
    p.bolt={x:tx,y:ty};
  }
  if(!target){
    if(!sword&&!rooms.some(r=>r.type==='turret'&&!r.open&&r.x>=p.x&&r.x<=cam+W))p.misses++;
    return;
  }
  if(target.sentry){if(sword)burst(tx,ty,'#ffaa47');return;}
  burst(tx,ty,sword?'#ffa43c':'#69edff');
  if(target.mask){
    const d=target.mask;
    d.mark=undefined;
    if(sword)p.flameTo=tx;
    if(d.coords?aimIndex===d.target:aimIndex!==d.dark&&aimIndex!==d.silent){
      if(!d.rejected.size)p.quips.push(sword?'cut':d.coords?'radar':'eye');
      unlock(d);trackBlindSpot();
    }else{
      d.miss=clock;react('glitch');
      d.rejected.add(aimIndex);
      if(d.coords){
        const bad=d.coords[aimIndex].map((v,i)=>v!==d.coords[d.target][i]);
        d.hint=bad[0]&&bad[1]?'Wrong X and Y':bad[0]?'Wrong X':'Wrong Y';
      }else d.hint=aimIndex===d.dark?'Echo only':'Eye only';
    }
    return;
  }
  const b=target.b;
  b.hurt=.16;b.life-=sword?2:1;
  if(b.life<=0){
    burst(tx,ty,'#ffbf59',23);
    tone(135,33,.21,'square',.028);
    if(sword){react('cool');if(p.misses>=2)p.quips.push('blade');}
  }
}
function readout(){
  const next=rooms.find(r=>!r.open);
  const drone=bots.find(b=>b.life>0&&b.x-p.x<210&&(!next||b.x<next.x));
  let name='Industrial Ruins',msg='Sector '+pad(level);
  if(delay>0){name='Level clear';msg='Next  /  '+pad(level+1);}
  else if(device){name=locks.title(device);msg=device.type==='turret'?
    device.photo?'Sweep recorded':'Gun or sword':device.open?'Passage open':
    device.bank?machinery.reading(device):device.run?'Riding the relay':
    device.materialized?'One target / Gun or sword':
    device.type==='mist'?(device.stage==='track'?device.scans+' readings / '+(device.slow?'Slow time':'Normal time'):
      device.stage==='strike'?'One target':device.stage==='dash'?'Move right':'Clear the vapor'):'Vault sealed';}
  else if(drone){
    name='Industrial Ruins';msg=drone.wind>.7?'Incoming fire!':'Sentry drone';
  }else if(!next){name='Passage open';msg='Forward  >>';}
  else{
    name=locks.title(next);
    if(next.type==='turret'){
      const f=turretPhase(next);
      msg=f.blast?'Firing!':f.warning?'Stand clear!':p.crossing?'Crossing':'Intermittent signal';
    }else if(next.type==='blind'){
      msg=clock-next.miss<1?next.hint:!blind?'Signal ahead':
        sensor&&blind.mark!==undefined?'Target '+(blind.mark+1)+' / Gun or sword':
        blind.coords?(sensor?'Mark the X/Y match':'Scan for Y'):
        !sensor?'Two eyes / Sensor off':'Mark eye + echo';
    }else msg='Vault ahead';
  }
  if($('zone').textContent!==name)$('zone').textContent=name;
  if($('reading').textContent!==msg)$('reading').textContent=msg;
  $('travel').style.width=100*clamp((p.x-88)/(exitX-88),0,1)+'%';
}

function update(dt){
  if(speaking>0){
    speaking-=dt;
    if(speaking<=0)$('callout').hidden=true;
  }
  clock+=dt;
  if(delay>0){
    delay-=dt;
    if(delay<=0){
      level++;hp=Math.min(4,hp+1);startLevel();
    }
    return;
  }
  for(const m of motes){m.life-=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;m.vy+=160*dt;}
  for(let i=motes.length-1;i>=0;i--)if(motes[i].life<0)motes.splice(i,1);
  for(const k of ['gunWait','bladeWait','flash','slash','inv'])p[k]=Math.max(0,p[k]-dt);
  if(!p.flash)p.aim=0;
  if(!p.slash)p.flameTo=undefined;
  // A brief keyboard activation gets one visible step; a hold keeps walking.
  const step=p.walkKey||p.stepTime>0?p.stepDir:0;
  p.stepTime=Math.max(0,(p.stepTime||0)-dt);
  const move=Number(held('right'))-Number(held('left'))||step;
  if(move){
    active=true;
    if(!p.slash&&!p.flash)p.face=move;
  }
  let limit=exitX;
  for(const b of bots){
    if(b.life<=0)continue;
    b.hurt=Math.max(0,b.hurt-dt);
    // No drone can attack through a puzzle while the player is reading it.
    if(active&&!device&&b.x-p.x<183&&!rooms.some(r=>!r.open&&r.x<b.x)){
      b.x=Math.max(p.x+51,b.x-dt*32);
      b.wind+=dt/2.9;
      if(b.wind>=1){
        b.wind=0;b.ray=.18;
        if(!p.slash)hurt();
        else{burst(p.x+30,-37,'#fff08c');react('hat');p.closeCall=true;}
      }
    }
    b.ray=Math.max(0,(b.ray||0)-dt);
    limit=Math.min(limit,b.x-49);
  }
  if(over)return;
  for(const d of rooms){
    if(d.open){
      if(d.vent&&p.x>d.x-12){
        d.vent=false;burst(d.x-70,-38,'#ffc570',20);react('look');
      }
      continue;
    }
    limit=Math.min(limit,d.x-(d.type==='blind'?105:d.paths&&!d.run?machinery.approach(d.type):61));
  }
  const prev=p.x;
  if(p.crossing)cross(p.crossing,dt);
  else if(!machinery.walk(device,move,dt))p.x=clamp(p.x+move*dt*108,46,limit);
  if(over)return;
  p.moving=prev!==p.x;
  cam=cameraX();
  for(const d of rooms){
    const dist=d.x-p.x;
    if(!p.crossing&&!device&&!d.open&&d.type!=='blind'&&
      dist<=machinery.approach(d.type)&&!bots.some(b=>b.life>0&&b.x<d.x))trigger(d);
  }
  if(over)return;
  if(device){
    if(device.finish>0)device.finish-=dt;
    const leftPanel=device.x-p.x>machinery.approach(device.type)+(device.type==='turret'?0:19);
    if(leftPanel||device.open&&device.finish<=0)hideGate();
    else if(!device.open&&device.pending)useWeapon(device.sampleBlade);
    else if(!device.open&&device.queued!==undefined&&device.goto==null&&
        !(device.queued?p.bladeWait:p.gunWait)){
      const sword=device.queued;device.queued=undefined;useWeapon(sword);
    }
  }
  trackBlindSpot();
  locks.step(dt,move);
  if(device?.type!=='mist'&&!device?.guard&&!device?.beam&&!device?.bank&&!device?.materialized){
    if(held('blade')&&!device?.photo)useWeapon(true);
    if(held('gun')&&!device?.photo)useWeapon(false);
  }
  if(p.x>=exitX&&rooms.every(r=>r.open)&&!device)clearLevel();
  readout();
}
function arc(x,y,X,Y){
  const pieces=Math.max(3,ir(Math.abs(X-x)/9));
  for(let j=1;j<=pieces;j++){
    const q=j/pieces;
    const u=x+(X-x)/(pieces-j+1),v=j===pieces?Y:y+(Y-y)/(pieces-j+1)+Math.sin(j*23+clock*96)*6;
    line(x-1,y-1,u-1,v-1,'#178aff',4);line(x,y,u,v,'#79f8ff',2);line(x,y,u,v,'#fff');
    if(j%3===0){
      const h=Math.cos(q*31+clock*31)*15;
      line(x,y,x+6,v+h,'#62e6ff');line(x+6,v+h,x+13,v+h+2,'#62e6ff');
    }
    x=u;y=v;
  }
  halo(X,Y,21,'#299fff',.85);star(X,Y,6,'#cbffff');
}
function draw(){
  px.use(scene);
  ruins.draw(ctx,layers,cam,clock);
  ctx.save();ctx.translate(-ir(cam),ground);
  for(const d of rooms){
    if(d.x-cam>W+machinery.approach(d.type)||d.x-cam<-100)continue;
    ctx.save();ctx.translate(d.x,0);
    if(d.type==='turret'){
      const f=turretPhase(d);
      props.sentry(ctx,clock,f.angle,!d.open&&f.lit,!d.open&&f.blast,!d.open&&f.warning);
      machinery.steam(d,f);
    }else if(d.type==='blind'){
      if(!d.open)for(let i=0;i<(d.coords?.length??3);i++){
        ctx.save();ctx.translate(blindX(d,i)-d.x,-44+ir(2*Math.sin(3*clock+i)));
        props.drone(ctx,clock,!sensor&&(d.coords||i!==d.dark),d.coords||i!==d.silent,sensor);
        ctx.restore();
      }
    }else{
      props.door(ctx,d.open,d===rooms.at(-1),clock);
      machinery.draw(d);
    }
    ctx.restore();
  }
  for(const b of bots){
    if(b.life<=0||b.x-cam>W+36)continue;
    const x=ir(b.x),y=ir(-40+4*Math.sin(clock*3));
    ctx.save();ctx.translate(x,y);
    props.drone(ctx,clock,true,true,sensor,b.life,b.hurt,b.wind);
    ctx.restore();
    if(b.wind>.73){
      for(let k=x-26;k>p.x+16;k-=6)box(k,-40,3,1,'#ff515a');
    }
    if(b.ray>0){
      line(x,y,p.x+(p.slash?26:0),-40,'#ff461c',4);line(x,y+1,p.x+(p.slash?26:0),-39,'#ffdf9a',2);
    }
  }
  if(device?.guard){
    ctx.save();ctx.translate(p.x+54,-42+ir(3*Math.sin(clock*6)));
    props.drone(ctx,clock,true,true,false,1,0,.85);ctx.restore();
  }
  if(device?.materialized){
    halo(p.x+54,-42,26,'#72ffee',.63);
    ctx.drawImage(px.spirit,ir(p.x+37),ir(-58+3*Math.sin(clock*5)),34,32);
  }
  if(device?.type==='mist'&&!device.open)vapor.draw(device);
  // A scan advances the tracker, not the wall clock. It only jams the
  // detector at close range, so taking time to think never costs a heart.
  if(device?.signals&&!device.open&&Number.isFinite(device.scans)){
    const x=ir(p.x+30+device.scans*9),y=ir(-61+3*Math.sin(clock*4));
    ctx.save();ctx.translate(x,y);
    props.drone(ctx,clock,true,true,false);
    ctx.restore();
    for(let j=0;j<device.scans;j++)box(x-j*9-7,y+14,5,2,'#ff8b65');
  }
  const x=ir(p.x);
  disc(x,0,21,2,'#130d24b8');
  if(sensor){
    halo(x,-40,60,'#05eced',.14);
    for(let j=0;j<36;j++){
      const a=j*tau/36+clock;
      box(x+Math.cos(a)*42,-38+Math.sin(a)*42,1,1,'#67fff9');
    }
  }
  if(p.slash>0){
    if(p.flameTo!==undefined){
      for(let j=0;j<=36;j++){
        const u=j/36;
        const y=-42+Math.sin(u*Math.PI)*Math.sin(p.slash*12)*17;
        const x=p.x+(p.flameTo-p.x)*u;
        box(x,y-3,7,6,'#ff611c');box(x,y-1,7,2,'#ffec79');
      }
    }
    const phase=1-p.slash/.31;
    for(let j=0;j<44;j++){
      const a=phase*2.7-1.4-j*.023,co=Math.cos(a)*p.face,si=Math.sin(a);
      const r=54-8*j/44;
      line(x+co*(r-7),-40+si*(r-7),x+co*r,-40+si*r,'#fe571dcc',2);
      line(x+co*(r-3),-40+si*(r-3),x+co*r,-40+si*r,'#ffb725');
      box(x+co*r,-40+si*r,2,2,'#fffac0');
    }
  }
  const tip=drawCaptain(ctx,x,0,clock,p);
  if(p.flash>0)arc(tip.x,tip.y,p.bolt.x,p.bolt.y);
  for(const m of motes)box(m.x,m.y,2,2,m.color);
  ctx.restore();
}
function walkButton(id,code=null){
  if(menu.open||over||delay>0)return;
  p.stepDir=id==='right'?1:-1;p.stepTime=.14;p.walkKey=code;
}
function press(key){
  if(menu.open||delay>0||over)return;
  $(key).classList.add('held');
  if(key==='scan'){
    if(locks.sensor(device)){tone(240,960,.16);return;}
    if(device?.type==='mist')locks.press(3);
    else if(device?.type==='closing'||device?.paths)locks.press(2);
    else setScan(!sensor);
    tone(240,960,.16);
  }else if(key==='blade'||key==='gun')useWeapon(key==='blade');
}
function pause(mode='pause'){
  if(menu.open)return;
  release();
  $('menuTitle').textContent=over?'Game over':mode==='notes'?'Field notes':'Paused';
  $('notes').hidden=mode!=='notes';
  $('reset').hidden=over;$('close').hidden=over;
  $('resume').lastChild.textContent=over?'Play again':'Resume';
  $('record').textContent='Level '+pad(level)+'  /  Best '+pad(best);
  menu.showModal();menu.scrollTop=0;
}
function unpause(){
  if(over)restart();
  last=undefined;menu.close();
}
$('stop').onclick=()=>pause();
$('guide').onclick=()=>pause('notes');
$('resume').onclick=$('close').onclick=unpause;
$('reset').onclick=()=>{restart();unpause();};
menu.oncancel=e=>{e.preventDefault();if(!over)unpause();};
menu.onclose=()=>{
  // Repeated Escape can force a native dialog closed without a cancel event.
  if(over&&!menu.open)pause('over');
};
function tool(id,name,icon){
  $(id).title=name;$(id).setAttribute('aria-label',name);
  $(id).querySelector('use').setAttribute('href','#'+icon);
}
$('sound').onclick=()=>{
  audio??=new AudioContext();audio.resume();sound=!sound;
  tool('sound',sound?'Mute sound':'Enable sound',sound?'volume':'muted');
  tone(280,730,.16);
};
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.onfullscreenchange=()=>tool('full',document.fullscreenElement?'Exit full screen':'Full screen',document.fullscreenElement?'shrink':'expand');
for(const id of controls){
  const b=$(id);
  b.onpointerdown=e=>{
    if(e.button!==0)return;
    e.preventDefault();b.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,id);press(id);
  };
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
    pointers.delete(e.pointerId);
    if(!held(id))b.classList.remove('held');
  };
  const movement=id==='left'||id==='right';
  if(movement)b.onkeydown=e=>{
    if(e.code!=='Space'&&e.code!=='Enter')return;
    e.preventDefault();e.stopPropagation();
    if(!e.repeat)walkButton(id,e.code);
  };
  b.onclick=e=>{if(e.detail===0){if(movement)walkButton(id);else press(id);b.classList.remove('held');}};
}
for(const [i,b] of [...$('sights').children].entries())b.onclick=()=>targetDrone(i);
scene.onpointerdown=e=>{
  if(menu.open||over||delay>0)return;
  if(device?.ports&&!device.inspect&&!device.open){press('scan');$('scan').classList.remove('held');return;}
  const rect=scene.getBoundingClientRect();
  machinery.point(device,cam+(e.clientX-rect.left)*W/rect.width,(e.clientY-rect.top)*H/rect.height-ground);
  if(e.button===0)useWeapon(false);
  if(e.button===2)useWeapon(true);
};
scene.oncontextmenu=e=>e.preventDefault();
addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||menu.open)return;
  if(e.code==='Space'&&e.target.closest('button'))return;
  if(e.code==='Escape'||e.code==='KeyP'){pause();return;}
  if(/^Digit[1-4]$/.test(e.code)){
    const n=+e.code[5]-1;
    if(blind)targetDrone(n);
    else locks.press(n);
    return;
  }
  const id=actionMap[e.code];
  if(!id)return;
  e.preventDefault();keys.add(id);press(id);
});
addEventListener('keyup',e=>{
  if(p.walkKey===e.code)p.walkKey=null;
  const id=actionMap[e.code];
  if(id){keys.delete(id);if(!held(id))$(id).classList.remove('held');}
});
function away(){
  release();last=undefined;
  if(active&&!menu.open)pause();
}
addEventListener('blur',away);
document.addEventListener('visibilitychange',()=>{if(document.hidden)away();});
let resizing;
addEventListener('resize',()=>{
  cancelAnimationFrame(resizing);
  resizing=requestAnimationFrame(()=>{resize();draw();});
});
function frame(now){
  const dt=last===undefined?0:Math.min(.05,(now-last)/1000);
  last=now;
  if(!menu.open){
    update(dt);draw();
  }
  requestAnimationFrame(frame);
}
px.logo($('logo'));
for(const k of ['gun','scan','blade'])px.icon($(k).querySelector('canvas'),k);
restart();
requestAnimationFrame(frame);
