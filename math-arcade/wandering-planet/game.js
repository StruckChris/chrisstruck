// The flight is temporary. Only the best gold total goes on the local board.
(()=>{
  const id=s=>document.getElementById(s);
  const scene=id('scene'),menu=id('menu'),action=id('action');
  const aim=id('aim'),timing=id('timing'),needle=id('needle'),state=id('state');
  const degrees=x=>(x>0?'+':'')+x+'\u00b0';
  const turnKeys={KeyA:-1,ArrowLeft:-1,ArrowUp:-1,KeyD:1,ArrowRight:1,ArrowDown:1};
  const held=new Map();
  let gold=0,run,drag=null,audio,sound=false,previous=performance.now();

  function tone(from,to,length,delay=0){
    if(!sound)return;
    const t=audio.currentTime+delay;
    const voice=audio.createOscillator(),gain=audio.createGain();
    voice.type='triangle';
    voice.frequency.setValueAtTime(from,t);
    voice.frequency.exponentialRampToValueAtTime(to,t+length);
    gain.gain.setValueAtTime(.001,t);
    gain.gain.linearRampToValueAtTime(.17,t+.01);
    gain.gain.exponentialRampToValueAtTime(.001,t+length);
    voice.connect(gain).connect(audio.destination);
    voice.start(t);voice.stop(t+length);
  }
  function icon(button,name,label){
    button.title=label;
    button.setAttribute('aria-label',label);
    button.querySelector('use').setAttribute('href','#'+name);
  }
  function button(label,symbol){
    action.disabled=false;
    action.title=label+' (Space)';
    action.querySelector('span').textContent=label;
    id('magnet').hidden=!!symbol;
    action.querySelector('svg').toggleAttribute('hidden',!symbol);
    if(symbol)action.querySelector('use').setAttribute('href','#'+symbol);
  }
  const probe=id('probe');
  function reading(){
    const {x,y}=orbit.position(run.m,run.time);
    const r=Math.hypot(x,y),A=62+run.m.level%7;
    const pull=A/r**2+run.m.shift/r**3;
    return {r,scaled:pull*r*r};
  }
  probe.onclick=()=>{
    if(run.shot||menu.open||run.solved)return;
    if(!run.m.expedition&&run.m.level===1){pause();return;}
    if(run.m.expedition){selectDock((run.m.slot+1)%3);tone(370,560,.13);hud();return;}
    if(run.other){
      [run.m,run.other]=[run.other,run.m];
      [run.time,run.otherTime]=[run.otherTime,run.time];
      run.guide.alignment=true;
      id('drift').textContent=degrees(run.m.shift);
      id('window').style.width=(200*run.m.window/run.m.period)+'%';
      id('window').style.left=(50-100*run.m.window/run.m.period)+'%';
      tone(380,720,.16);hud();return;
    }
    const a=run.sample,b=reading();
    if(!a){run.sample=b;tone(410,670,.1);}
    else if(Math.abs(1/b.r-1/a.r)>.32){
      const shift=Math.round((b.scaled-a.scaled)/(1/b.r-1/a.r));
      id('drift').textContent=degrees(shift);
      run.solved=true;run.guide.alignment=true;
      tone(660,1270,.22);
    }
    hud();
  };
  function hud(){
    const {time,m,shot,guide}=run;
    const info=shot||orbit.measure(m,run.aim,time);
    const ready=info.inTime&&info.aligned&&guide.alignment;
    probe.hidden=!!shot||run.solved||m.level%4!==3||!!m.echo;
    let scan='';
    if(m.expedition){
      probe.hidden=!!shot;probe.disabled=false;
      probe.textContent=['Early','Near','Late'][m.slot]+' ↻';
      probe.title='Switch capture dock';probe.setAttribute('aria-label',probe.textContent+' / switch dock');
    }else if(m.level===1&&!shot){
      probe.hidden=probe.disabled=false;
      probe.textContent='Runs';probe.title='Choose a prospecting run';
      probe.setAttribute('aria-label',probe.title);
    }else if(run.other&&!shot){
      probe.hidden=false;probe.disabled=false;
      probe.textContent='Swap: +'+run.other.value;
      probe.title='Track the other asteroid';probe.setAttribute('aria-label','Swap target for '+run.other.value+' gold');
    }else if(!probe.hidden){
      const a=run.sample,b=reading();
      probe.textContent='Scan '+b.r.toFixed(2);
      probe.disabled=!!a&&Math.abs(1/b.r-1/a.r)<=.32;
      scan=!a?'Sample twice':probe.disabled?
        a.scaled.toFixed(1)+' / Wait for '+(a.r>1?'near':'far'):'Sample again';
    }
    const caption=scan&&!info.inTime?scan:shot?(shot.success?'Captured':'Missed'):
      run.other?'Gold +'+m.value+' / '+(ready?'Fire now!':info.aligned?'Aligned':'Tracking'):
      m.echo?'Lead echo by '+m.echo.toFixed(2)+' s':
      run.pass<m.passes?'Pass '+run.pass+' of '+m.passes:
      m.passes>1&&!info.inTime?'Final pass':
      !guide.alignment?(info.inTime?'Capture window':time<0?'Approaching':'Next pass'):
      !guide.course?(ready?'In range':info.aligned?'Aligned':'Tracking'):
      ready?'Fire now!':!info.aligned?(info.angleMiss<0?'Turn clockwise':'Turn counterclockwise'):
      time<0?'Aligned \u00b7 Approaching':'Aligned \u00b7 Next pass';
    const message=m.expedition&&!shot?(ready?'Fire now!':run.lastCatch||'Aim for mint')+' / Gold '+gold:caption;
    if(state.textContent!==message)state.textContent=message;
    const aligned=info.aligned&&(guide.alignment||!!shot);
    state.style.color=shot&&!shot.success?'#ff958c':aligned?'var(--mint)':'var(--ice)';
    aim.textContent=degrees(run.aim);
    id('steer').classList.toggle('aligned',aligned);
    // The display follows the available observation, not the hidden rock.
    const seen=orbit.wrap(time-m.echo,m.period);
    timing.textContent=(seen<0?'T\u2212':'T+')+Math.abs(seen).toFixed(2)+' s';
    needle.style.left=100*(.5+seen/m.period)+'%';
    action.classList.toggle('hot',!shot&&ready);
  }
  function release(){
    held.clear();drag=null;
    run.turn=0;
    for(const b of [id('left'),id('right')])b.classList.remove('held');
  }
  function enter(m,hearts,angle=0,retry=false){
    const guide={course:m.level<=2,alignment:m.level<=4||retry,marker:m.level<=6||m.eccentricity<.1||retry};
    run={m,guide,hearts,aim:angle,clock:run?.clock||0,turn:0,time:retry?-3.1:-m.period*.48,shot:null};
    // A competing asteroid has its own orbital period, bearing and tighter
    // capture window. Switching tracks never resets either orbit.
    if(!m.expedition&&(m.level===4||m.level>5&&m.level%4===1&&!m.echo)){
      const normal=m.normal??m;
      normal.value=1;
      const tolerance=normal.tolerance*.64;
      const rich={...normal,normal,value:3,period:normal.period*.81,window:normal.window*.62,
        shift:-Math.sign(normal.shift)*Math.min(40,Math.abs(normal.shift)+5),
        tolerance,reach:2*normal.peri*Math.sin(orbit.rad*tolerance/2)};
      run.other=m.value===3?normal:rich;
      run.otherTime=-run.other.period*.29;
      guide.alignment=true;
    }
    probe.setAttribute('aria-label','Sample the asteroid pull');probe.title='Take two readings at different distances';
    run.pass=retry?m.passes:1;
    release();
    id('level').textContent=String(m.level).padStart(2,'0');
    space.hearts(id('hearts'),hearts);
    id('drift').textContent=guide.course||run.other?degrees(m.shift):'?';
    id('window').style.left=(50-100*(m.echo+m.window)/m.period)+'%';
    id('window').style.width=(200*m.window/m.period)+'%';
    id('outcome').hidden=true;
    id('left').disabled=id('right').disabled=false;
    button('Fire tether');
    action.disabled=run.pass<m.passes;
    resize();
    previous=performance.now();
  }
  function start(){gold=0;id('levelName').textContent='Level';enter(orbit.mission(1),3);}
  function selectDock(index){
    const m=run.m;
    orbit.dock(m,index);
    id('window').style.left=(50+100*(m.intercept-m.window)/m.period)+'%';
    id('window').style.width=(200*m.window/m.period)+'%';
    id('level').textContent=(7-run.left)+'/6';
  }
  function prospect(binary){
    gold=0;menu.close();
    const m={...orbit.mission(1),expedition:true,binary,shift:8,reach:.112,window:.48};
    orbit.dock(m,1);enter(m,3);
    run.left=6;run.chain=0;
    id('levelName').textContent='Shot';
    selectDock(1);hud();
  }
  function bankShot(){
    const hit=run.shot.success,m=run.m;
    run.chain=hit?run.chain+1:0;
    const reward=hit?run.chain+(m.slot===1?0:1):0;
    gold+=reward;run.left--;
    if(run.left){
      run.lastCatch=hit?'Chain '+run.chain+' +'+reward:'Missed';
      // Advance to the next rock on this same orbit with the ship still in place.
      run.time=orbit.wrap(run.time-m.period*.4,m.period);
      run.shot=null;selectDock(m.slot);
      id('left').disabled=id('right').disabled=action.disabled=false;hud();
    }else{
      id('verdict').textContent='Gold '+gold;
      id('error').textContent='Six shots / '+(m.binary?'Twin suns':'Prospect');
      id('outcome').classList.toggle('success',gold>0);id('outcome').hidden=false;
      // Six consecutive catches pay 1+...+6, plus up to six outer-dock bonuses.
      league.clear(gold,100*gold/27,'prospect');
      button('New run','restart');
    }
  }
  function resize(){
    space.prepare(scene,run.m);
    space.draw(run);
    hud();
  }
  function result(){
    const {shot,m}=run;
    if(m.expedition){bankShot();return;}
    if(!shot.success)run.hearts--;
    else{gold+=m.value||1;league.clear(gold,run.hearts===3?100:75);}
    const lost=run.hearts===0;
    space.hearts(id('hearts'),run.hearts);
    id('verdict').textContent=shot.success?'Gold +'+(m.value||1)+' / Total '+gold:lost?'Out of hearts':'Tether missed';
    const angle=shot.angleMiss;
    const error=shot.aligned?(angle===0?'Exact aim':'Aim in range'):
      'Turn '+Math.abs(angle)+'\u00b0 '+(angle<0?'clockwise':'counterclockwise');
    const when=!shot.success&&shot.inTime?'Timing good':
      Math.abs(shot.time)<.005?'On time':Math.abs(shot.time).toFixed(2)+' s '+(shot.time<0?'early':'late');
    id('error').textContent=lost?'Gold collected: '+gold+' \u00b7 Level '+m.level:
      error+' \u00b7 '+when;
    id('outcome').classList.toggle('success',shot.success);
    id('outcome').hidden=false;
    button(shot.success?'Next level':lost?'Play again':'Retry',shot.success?'next':'restart');
  }
  function fire(){
    if(menu.open||action.disabled)return;
    const {m,hearts,aim,shot,time}=run;
    if(shot){
      if(m.expedition){prospect(m.binary);return;}
      if(!hearts)start();
      else if(shot.success)enter(orbit.mission(m.level+1),hearts);
      else enter(m,hearts,aim,true);
      return;
    }
    release();
    run.shot={...orbit.measure(m,aim,time),age:0};
    id('drift').textContent=degrees(m.shift);
    id('left').disabled=id('right').disabled=action.disabled=true;
    tone(370,1350,.16);
    if(run.shot.success){
      tone(650,1040,.14,.22);tone(1040,1690,.22,.38);
    }else tone(280,65,.37,.21);
    hud();
  }
  function steer(){
    run.turn=[...held.values()].reduce((v,n)=>v+n,0);
    run.turn=Math.sign(run.turn);
    id('left').classList.toggle('held',run.turn<0);
    id('right').classList.toggle('held',run.turn>0);
  }
  let nextTurn=0;
  function move(d){
    run.aim=orbit.clamp(run.aim+d,-orbit.limit,orbit.limit);
  }
  function press(name,d){
    if(run.shot||menu.open||held.has(name))return;
    held.set(name,d);
    steer();
    move(run.turn);
    nextTurn=.12;
  }
  function lift(name){
    if(held.delete(name))steer();
  }
  for(const [b,d] of [[id('left'),-1],[id('right'),1]]){
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      b.setPointerCapture(e.pointerId);press(e.pointerId,d);
    };
    b.onlostpointercapture=e=>lift(e.pointerId);
    b.onclick=e=>{if(e.detail===0&&!run.shot)move(d);};
  }
  function point(e){
    if(drag!==e.pointerId||run.shot)return;
    const angle=space.bearing(e.clientX,e.clientY);
    if(angle!==null)run.aim=angle;
  }
  scene.onpointerdown=e=>{
    if(e.button!==0||run.shot)return;
    drag=e.pointerId;scene.setPointerCapture(drag);point(e);
  };
  scene.onpointermove=point;
  scene.onlostpointercapture=e=>{if(e.pointerId===drag)drag=null;};
  action.onclick=fire;
  function pause(notes=false){
    if(menu.open)return;
    release();
    id('notes').hidden=!notes;
    id('menuTitle').textContent=notes?'Flight notes':'Paused';
    id('stats').textContent='Level '+run.m.level+' \u00b7 Gold collected: '+gold;
    menu.showModal();
    id('resume').focus({preventScroll:true});
    menu.scrollTop=0;
  }
  id('guide').onclick=()=>pause(true);
  id('stop').onclick=()=>pause();
  id('close').onclick=id('resume').onclick=()=>menu.close();
  menu.onclose=()=>{previous=performance.now();};
  id('classic').onclick=()=>{menu.close();start();};
  id('prospect').onclick=()=>prospect(false);
  id('binary').onclick=()=>prospect(true);
  id('reset').onclick=()=>{menu.close();start();};
  id('sound').onclick=()=>{
    audio??=new AudioContext();
    sound=!sound;
    if(sound)audio.resume();
    icon(id('sound'),sound?'volume':'muted',sound?'Mute sound':'Enable sound');
    tone(560,940,.14);
  };
  id('full').hidden=!document.fullscreenEnabled;
  id('full').onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  };
  document.onfullscreenchange=()=>{
    const on=!!document.fullscreenElement;
    icon(id('full'),on?'shrink':'expand',on?'Exit full screen':'Full screen');
    resize();
  };
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.code==='Space'&&e.target.closest('button'))return;
    if(menu.open){
      if(e.code==='KeyP'&&!e.repeat)menu.close();
      return;
    }
    if(turnKeys[e.code]){
      e.preventDefault();
      if(!e.repeat)press(e.code,turnKeys[e.code]);
    }else if(e.code==='Space'||e.code==='KeyJ'){
      e.preventDefault();if(!e.repeat)fire();
    }else if(e.code==='KeyP'||e.code==='Escape'){
      e.preventDefault();if(!e.repeat)pause();
    }
  });
  window.addEventListener('keyup',e=>lift(e.code));
  window.addEventListener('blur',()=>pause());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('pageshow',e=>{if(e.persisted){menu.close();start();}});
  window.addEventListener('resize',resize);
  function frame(now){
    const dt=orbit.clamp((now-previous)/1000,0,.08);
    previous=now;
    if(!menu.open){
      run.clock+=dt;
      if(!run.shot){
        if(run.turn){
          nextTurn-=dt;
          while(nextTurn<=0){move(run.turn);nextTurn+=1/36;}
        }
        const {m}=run;
        if(run.other)run.otherTime=orbit.wrap(run.otherTime+dt,run.other.period);
        const past=run.time;
        // Two quick scouting orbits before the normal-speed catch.
        const scouting=run.pass<m.passes;
        run.time=orbit.wrap(past+dt*(scouting?4:1),m.period);
        if(scouting&&run.time<past){
          run.pass++;action.disabled=run.pass<m.passes;
        }
        if(!scouting&&past< (m.intercept||0)-m.window&&run.time>= (m.intercept||0)-m.window)tone(760,790,.13);
        hud();
      }else if(action.disabled){
        run.shot.age+=dt;
        if(run.shot.age>=.95)result();
      }
      space.draw(run);
    }
    requestAnimationFrame(frame);
  }
  space.logo(id('logo'));
  space.magnet(id('magnet'));
  start();
  requestAnimationFrame(frame);
})();
