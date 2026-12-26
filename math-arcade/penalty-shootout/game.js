'use strict';

const $=id=>document.getElementById(id);
const field=$('game'), map=$('map'), menu=$('menu'), start=$('begin'), replay=$('replay');
const choices=Array.from(document.querySelectorAll('[data-side]'));
const markers=Array.from($('history').children);
const names=['Left','Center','Right'];
const approach=.84;
let game,pitch,shots,round,index,results,sound=true,audio,last;
let division='classic',cupSaves=0,opponent;
const cup=()=>division==='cup'||division==='playoff';
const solo=soloMenu({classic:'Classic',left:'Left lean',right:'Right lean',trick:'Double bluff',cup:'Cup / 15',playoff:'Cup + OT'},value=>{division=value;reset();});
function partner(){
  if(shootout.active||!game.shot.pair)return null;
  return shots.slice(0,index).find(s=>s.pair);
}
function finalRound(){return cup()&&index===shots.length-1&&round>=3;}
function overtime(){return division==='playoff'&&round===3&&cupSaves===7;}

function activateAudio(){
  if(!sound||!window.AudioContext)return;
  if(!audio) audio=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
}
// Short percussive effects only. The crowd is filtered noise.
function effect(kind){
  if(!sound||!audio)return;
  const t=audio.currentTime,cheer=kind==='save',hit=kind==='kick';
  const length=cheer ? 1.15 : hit ? .15 : .28;
  const mix=audio.createGain();
  mix.connect(audio.destination);
  mix.gain.setValueAtTime(.001,t);
  mix.gain.exponentialRampToValueAtTime(cheer ? .45 : .25,t+(cheer ? .15 : .006));
  mix.gain.exponentialRampToValueAtTime(.001,t+length);
  if(cheer){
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

// Same shot viewed from directly above. No perspective or height here.
function drawMap(){
  const w=map.clientWidth,h=map.clientHeight;
  if(!w||!h)return;
  const scale=window.devicePixelRatio||1;
  if(map.width!==Math.round(w*scale)||map.height!==Math.round(h*scale)){
    map.width=Math.round(w*scale);map.height=Math.round(h*scale);
  }
  const c=map.getContext('2d');
  c.setTransform(scale,0,0,scale,0,0);
  const {shot,time,commit,replay,mode}=game;
  const u=penalties.clamp(time/shot.duration);
  const x=a=>w*(.5+.43*a),y=q=>7+(h-17)*q;
  const review=mode==='result'||replay||mode==='settle';
  const stroke=(color,width,pts,dash=[])=>{
    c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);
    for(const [xx,yy] of pts)c.lineTo(xx,yy);
    c.stroke();
  };
  const xy=(a,b)=>[x(a),y(b)];
  const dot=(a,b,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x(a),y(b),r,0,2*Math.PI);c.fill();};
  c.clearRect(0,0,w,h);c.fillStyle='#102d45';c.fillRect(0,0,w,h);
  for(let i=0;i<7;i+=2){
    c.fillStyle='#13364d';c.fillRect(i*w/7,0,w/7,h);
  }
  stroke('#395e77',1,[[0,y(1)],[w,y(1)]]);
  stroke('#447393',1,[xy(-1.08,1),xy(-1.08,.52),xy(1.08,.52),xy(1.08,1)]);
  stroke('#375a75',1,[xy(0,0),xy(0,1)],[3,5]);
  stroke('#79a3bf',2,[xy(-1,1),[x(-1),h-3],[x(1),h-3],xy(1,1)]);
  for(const side of [-1,1])dot(side,1,2.8,'#f2ffff');
  if(mode==='ready'||time<0){
    for(const lane of [-.8,0,.8]){
      stroke('#59879f',1.5,[xy(0,0),xy(lane,1)],[3,4]);
      dot(lane,1,2.5,'#99b7d2');
    }
  }else{
    // Freeze the remaining uncertainty at the keeper's commitment on replay.
    const seen=commit?Math.min(u,commit.time/shot.duration):u;
    const [lo,hi]=penalties.possible(shot,seen);
    stroke('#b9a3ff',5,[xy(lo,1),xy(hi,1)]);
    dot((lo+hi)/2,1,2.5,'#ffffff');
    const path=[xy(0,0)];
    for(let i=1;i<=54;i++){
      const v=u*i/54;
      path.push(xy(penalties.lateral(shot,v),v));
    }
    const other=review&&partner();
    if(other){
      const ghost=path.map((_,i)=>{const v=u*i/54;return xy(penalties.lateral(other,v),v);});
      stroke('#ff9980',2.5,ghost,[5,3]);dot(penalties.lateral(other,u),u,4,'#ff9980');
    }
    stroke('#51f6d6',3,path);
    if(u>=penalties.readAt||review){
      const f=penalties.forecast(shot);
      stroke('#ffda48',1.8,[xy(0,0),xy(f,1)],[5,4]);
    }
    if(commit&&time>=commit.time){
      const side=commit.side,q=commit.time/shot.duration;
      stroke('#ffa0bb',3,[xy(side*.76-.17,1),xy(side*.76+.17,1)]);
      c.save();c.translate(x(penalties.lateral(shot,q)),y(q));c.rotate(Math.PI/4);
      c.fillStyle='#14213c';c.fillRect(-5,-5,10,10);
      c.fillStyle='#ff739c';c.fillRect(-4,-4,8,8);c.restore();
    }
  }
  dot(penalties.lateral(shot,u),u,4,'#faffff');
  dot(penalties.lateral(shot,u),u,1.8,'#192842');
}

function updateControls(){
  const {mode,commit}=game;
  const ready=mode==='ready',done=mode==='result';
  const lastKick=index===shots.length-1;
  if(solo){
    solo.disabled=!ready&&!done;
    const rival={classic:'Keeper Lab',left:'Left lean',right:'Right lean',trick:'Bluff'}[opponent];
    document.querySelector('#match output').textContent=!cup()?rival:
      done&&finalRound()?(overtime()?'Save to win':(cupSaves>=8?'Cup won!':'Cup over')+' '+cupSaves+' saves'):
      (round>3?'OT':round+'/3 '+rival)+' / '+cupSaves+' of 8';
  }
  $('score').textContent=results.filter(v=>v.saved).length;
  $('number').textContent=cup()&&round===4?'OT':String(round).padStart(2,'0');
  $('shot').nextElementSibling.textContent='/'+shots.length;
  $('shot').textContent=index+1;
  markers.forEach((marker,i)=>{
    marker.hidden=i>=shots.length;
    marker.className=results[i]?(results[i].saved?'yes':'no'):i===index?'current':'';
  });
  start.disabled=!ready&&!done;
  start.classList.toggle('next',done);
  start.querySelector('use').setAttribute('href',done?'#next':'#play');
  const label=done&&shootout.active?(lastKick?'Play again':'Take kick'):done&&finalRound()?(overtime()?'Sudden death':'New cup'):done?(lastKick?'Next round':'Next shot'):ready?'Face kick':
    game.replay?'Replay':mode==='settle'?(game.result.saved?'Save!':'Goal!'):commit?'Locked in':
    game.time<0?'Run-up':'Dive now!';
  start.querySelector('span').textContent=label;
  start.title=label+(start.disabled?'':' (Space)');
  replay.disabled=!done&&!game.replay;
  replay.lastChild.textContent=game.replay?'Skip':done&&partner()?'Both paths':'Replay';
  replay.title=game.replay?'Skip replay (R)':'Replay at half speed (R)';
  for(const b of choices){
    b.disabled=mode!=='live'||!!commit||game.replay;
    b.classList.toggle('chosen',!!commit&&commit.side===Number(b.dataset.side)&&(!game.replay||game.time>=commit.time));
  }
  field.style.cursor=!choices[0].disabled?'pointer':'default';
  $('verdict').hidden=!done;
  if(done){
    const {reason,saved,margin}=game.result;
    const side=names[1+Math.sign(game.shot.end)].toLowerCase();
    const verdict=saved?'SAVED!':'GOAL!';
    art.title($('message'),verdict,saved);
    $('message').setAttribute('aria-label',verdict);
    $('detail').textContent=reason==='wait'?'No move. Shot went '+side+'.':
      reason==='direction'?names[commit.side+1]+' chosen. Shot went '+side+'.':
      reason==='late'?'Too late by '+Math.abs(margin).toFixed(2)+' s':
      names[commit.side+1]+' save with '+Math.max(0,margin).toFixed(2)+' s to spare';
    if(partner())$('detail').textContent+=' / Coral: earlier kick';
  }
  statusLine();
}
function statusLine(){
  const {mode,commit,time,shot}=game;
  const text=mode==='ready'?'Ready':
    mode==='result'&&round===4&&cup()?(game.result.saved?'OT save!':'OT goal'):
    mode==='result'&&results.length===5?results.filter(v=>v.saved).length+' / 5 saves':
    commit&&(!game.replay||time>=commit.time)?names[commit.side+1]+' '+commit.time.toFixed(2)+' s':
    mode!=='live'?'No move':time<0?(shot.feint?'Late bend':'Set'):
    shot.feint?(time>penalties.deadline(shot)?'Too late':'Dive: '+(penalties.deadline(shot)-time).toFixed(2)+' s'):Math.max(0,shot.duration-time).toFixed(2)+' s';
  if($('status').textContent!==text)$('status').textContent=text;
}
function roundStart(number){
  round=number;index=0;results=[];
  if(round===1)cupSaves=0;
  opponent=cup()?['left','right','trick','trick'][round-1]:division;
  shots=penalties.makeRound(round,Math.random,opponent);
  if(cup()&&round===4)shots=shots.filter(s=>s.pair).slice(0,1);
}
function reset(){
  roundStart(1);
  if(shootout.active){index=shootout.turn;results=shootout.past.slice();}
  game={mode:'ready',shot:shots[index],time:-approach,clock:0,runUp:0,commit:null,replay:false,result:null};
  updateControls();
}
function takeKick(review=false){
  if(menu.open||!(game.mode==='result'||game.mode==='ready'))return;
  activateAudio();
  if(!review&&game.mode==='result'){
    if(shootout.next())return;
    if(finalRound()&&!overtime()){reset();return;}
    if(index===shots.length-1)roundStart(round+1);else index++;
  }
  game={mode:'live',shot:shots[index],clock:game.clock,time:-approach,runUp:0,
    commit:review?game.commit:null,replay:review,result:review?game.result:null};
  last=performance.now();updateControls();
}
function commitTo(side){
  if(game.mode!=='live'||game.commit||game.replay||menu.open)return;
  game.commit={side,time:Math.max(0,game.time)};
  updateControls();
}
function showResult(){
  game.time=game.shot.duration+1.5;
  if(!game.replay){
    if(cup()&&game.result.saved)cupSaves++;
    shootout.finish(game.result.saved);
    if(!shootout.active){
      if(results.length===5){
        const n=results.filter(x=>x.saved).length;
        if(cup())league.record('penalty-shootout',n);
        else league.clear(n,n*20);
      }
      // Seven saves in playoff mode leave one deciding shot outstanding.
      if(finalRound()&&!overtime())league.clear(cupSaves,100*cupSaves/15,'keeper-cup');
    }
  }
  game.runUp=1;game.replay=false;game.mode='result';
  updateControls();
}
function review(){
  if(game.replay)showResult();
  else if(game.mode==='result')takeKick(true);
}
function play(dt){
  const g=game;
  g.clock+=dt;
  if(g.mode==='ready'||g.mode==='result')return;
  const before=g.time;
  g.time+=dt*(g.replay ? .5 : 1);
  g.runUp=penalties.clamp(1+g.time/approach);
  if(before<0&&g.time>=0){
    effect('kick');updateControls();
  }
  if(g.replay&&g.commit&&before<g.commit.time&&g.time>=g.commit.time)updateControls();
  if(g.mode==='live'&&g.time>=g.shot.duration){
    if(!g.replay){
      g.result=penalties.judge(g.shot,g.commit);
      results.push(g.result);
    }
    g.mode='settle';effect(g.result.saved?'save':'miss');updateControls();
  }
  if(g.time>=g.shot.duration+.53)showResult();
  statusLine();
}
function render(){
  art.draw(field,pitch,game);
  drawMap();
}
function resize(){
  const aspect=field.clientWidth/field.clientHeight;
  field.height=Math.round(Math.min(440,Math.max(256,225/aspect)));
  field.width=Math.round(aspect*field.height);
  const header=document.querySelector('header').getBoundingClientRect();
  const ratio=field.clientHeight/field.height;
  pitch=art.stadium(field.width,field.height,Math.ceil(header.bottom/ratio));
  const space=pitch.spot-pitch.kickerH*1.08-pitch.bar;
  const style=field.parentElement.style;
  style.setProperty('--banner',(pitch.bar+space*.55)*ratio+'px');
  style.setProperty('--verdict-size',Math.min(60,Math.max(23,space*ratio-38))+'px');
  render();
}

function pause(){
  if(menu.open)return;
  $('record').textContent='Round '+round+' / Shot '+(index+1)+' / Saves '+results.filter(x=>x.saved).length;
  menu.showModal();$('resume').focus({preventScroll:true});menu.scrollTop=0;
}
$('pauseGame').onclick=pause;
$('reset').onclick=()=>{menu.close();if(shootout.active)location.replace('../place-kick/index.html?match=');else reset();};
$('close').onclick=$('resume').onclick=()=>menu.close();
menu.onclose=()=>{last=performance.now();};
start.onclick=()=>takeKick();
replay.onclick=review;
choices.forEach(b=>{
  const side=Number(b.dataset.side);
  art.keeperIcon(b.querySelector('canvas'),side);
  b.onpointerdown=e=>{if(e.button===0)commitTo(side);};
  b.onclick=e=>{if(e.detail===0)commitTo(side);};
});
field.onpointerdown=e=>{
  if(e.button!==0)return;
  const delta=(e.offsetX/field.clientWidth-.5)*pitch.W/pitch.half;
  commitTo(Math.abs(delta)<.33?0:Math.sign(delta));
};
const keys={ArrowLeft:-1,KeyA:-1,ArrowUp:0,ArrowDown:0,KeyS:0,KeyW:0,ArrowRight:1,KeyD:1};
window.addEventListener('keydown',e=>{
  if(e.target.tagName==='SELECT'||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  if(e.code==='Space'&&e.target.closest('button'))return;
  if(menu.open){if(e.code==='KeyP')menu.close();return;}
  if(e.code in keys)commitTo(keys[e.code]);
  else if(e.code==='Space')takeKick();
  else if(e.code==='KeyR')review();
  else if(e.code==='Escape'||e.code==='KeyP')pause();
  else return;
  e.preventDefault();
});
function away(){
  if(game.mode==='live'||game.mode==='settle')pause();
}
window.addEventListener('blur',away);
document.addEventListener('visibilitychange',()=>{if(document.hidden)away();});
window.addEventListener('pageshow',e=>{if(e.persisted){menu.close();reset();}});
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


function frame(now){
  const dt=Math.min(.06,Math.max(0,(now-last)/1000));
  last=now;
  if(!menu.open){
    play(dt);
    render();
  }
  requestAnimationFrame(frame);
}
art.title($('logo'),'KEEPER LAB');
reset();
resize();
new ResizeObserver(resize).observe(field);
last=performance.now();
requestAnimationFrame(frame);
