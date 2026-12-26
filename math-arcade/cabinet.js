'use strict';
const $=id=>document.getElementById(id);
const kind=document.body.dataset.game;
const clockwork=kind==='clockwork',drift=kind==='star-drift';
const title=document.title.split(' |')[0];
const sign=v=>v>0?'+'+v:String(v);
const clamp=(n,a,b)=>Math.min(Math.max(n,a),b);
const random=n=>Math.floor(Math.random()*n);
const buttons=$('controls'),notes=$('notes'),stage=$('stage');
let state,audio,sound=false,time=0,last=0,held=new Set();
document.body.insertAdjacentHTML('afterbegin','<svg hidden style="display:none" aria-hidden="true"><defs>'+
  "<path id=\"speaker\" d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/>\n    <g id=\"volume\"><use href=\"#speaker\"/><path d=\"M16 9a5 5 0 0 1 0 6M19.364 18.364a9 9 0 0 0 0-12.728\"/></g>\n    <g id=\"muted\"><use href=\"#speaker\"/><path d=\"m16 9 6 6m0-6-6 6\"/></g>\n    <path id=\"expand\" d=\"M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3\"/>\n    <path id=\"shrink\" d=\"M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3\"/>\n    <path id=\"restart\" d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5\"/>\n    <g id=\"help\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/></g>\n    <g id=\"cross\"><path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/></g>\n    <path id=\"prev\" d=\"m15 18-6-6 6-6\"/>\n    <path id=\"next\" d=\"m9 18 6-6-6-6\"/>\n    <g id=\"pause\"><rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/><rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/></g>\n    <path id=\"play\" d=\"m6 3 14 9-14 9z\"/>"+
  '<path id="homeIcon" d="m3 10 9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>'+
  '<path id="minus" d="M5 12h14"/><path id="plus" d="M5 12h14M12 5v14"/>'+
  '<path id="up" d="M12 19V5m-7 7 7-7 7 7"/><path id="down" d="M12 5v14m-7-7 7 7 7-7"/></defs></svg>');
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#'+name+'"/></svg>';
$('home').innerHTML=icon('homeIcon');
// Standalone cartridges use the same navigation, audio and pause lifecycle.
const cartridge=window.cartridge;
const guides=cartridge?cartridge.guide:clockwork?[
 'Make the number of turns on the gold clock. Set both wheels and wind them up. Try the same pair with a different link.',
 'The middle dial counts the output. Sum adds both angles. In Drive the right wheel makes its full count for each left turn: two left turns with a three-turn drive give six. Each whole turn ends back at the top. Use two equal factors to lift the crate on square locks. A negative target needs the right wheel in reverse. Every third lock inherits the size of your previous right gear on the left. Change the other wheel or the link.',
  'On bridge locks both pointers must line up halfway through the wind. One full turn ends at the top; half a turn points down. The brass latch carries its position to the next linked wheel. After opening the bridge, try a second gear layout for the same number of turns.'
]:drift?[
 'Fly through the ring. The gold line is the planned route. The pink trail shows the drift that your settings have not yet fixed.',
 'Set Wind and Pull to match the readings. Scan to see another stretch of space. Two readings that say the same thing twice can hide the answer. Compare the wind and pull arrows: multiplying both by the same number repeats a clue. A different ratio lets you split the forces. On limited flights choose one more region. If the scan repeats what you know, reset the scanner to try again.',
  'The signed difference between each reading and your two corrections bends the path. Balance every stretch, not just the final landing. Tap a station to inspect it. A moving beacon changes the local pull between gates. Its strength changes steadily, so each scan uses the average of the two endpoint strengths. Re-launch from the last good gate if your changes still balance those earlier stretches.',
 'Test fit compares tuning the dials separately or together at your current Echo setting. A zero on two windows can still miss the third. In later flights Echo is a third dial. Look for the setting that leaves no unexplained drift.'
]:[
 'Steer up or down through the swirls and collect gold. Tap the water to aim. Boost trades steering time for speed.',
 'Two gold pieces absorb a whirlpool hit. From level two, a tight pass next to a swirl can catch a double coin instead of a single. Calm time is a promise about the current, not the rocks or whirlpools. After the timer runs out the tide may push you around. You can still finish. From level two, try the longer channel with more room between whirlpools, or the tight shortcut.',
  'Choose Treasure for endless laps with shifting swirls. Take the upper or lower channel; close passes pay double. Follow the mint arrows for a lift. Stash banks your gold but leaves it unavailable for rescues. Dock to cash out after any lap.',
 'The timer borrows a finite-window bound from the flow study. The arcade tide is a toy model, not a fluid simulation.',
 'Power sets starting speed. In the scaling example stretching grows with the cube of power and loss with the square. Drive starts at power squared. Its square sets the budget rate, so the starting rate scales with the fourth power. This is separate from the stretch and loss factors. Crossing 100% ends the guarantee, not the game.'
];
$('rules').innerHTML=guides.map(s=>'<p>'+s+'</p>').join('');
// Start long guides at their heading, not the off-screen resume button.
const guideTitle=notes.querySelector('h2');
guideTitle.id='guideTitle';
guideTitle.tabIndex=-1;
guideTitle.autofocus=true;
notes.setAttribute('aria-labelledby',guideTitle.id);
worlds.title($('title'),title);
function button(parent,id,label,text,act){
 const b=document.createElement('button');b.id=id;b.innerHTML=text;b.title=label;
 b.setAttribute('aria-label',label);b.onclick=act;parent.append(b);return b;
}
function tone(f,high=false){
 if(!audio||!sound)return;
 const n=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
 o.type='triangle';o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f*(high?1.6:.78),n+.15);
 g.gain.setValueAtTime(.09,n);g.gain.exponentialRampToValueAtTime(.001,n+.19);
 o.connect(g).connect(audio.destination);o.start();o.stop(n+.2);
}
function pause(){
 held.clear();
 if(!notes.open){
   notes.showModal();
   notes.scrollTop=0;
 }
}
const nav=document.querySelector('nav');
button(nav,'guide','Pause and rules',icon('help'),pause);
button(nav,'sound','Enable sound',icon('muted'),()=>{
 if(!window.AudioContext)return;
 audio??=new AudioContext();audio.resume();sound=!sound;
 $('sound').innerHTML=icon(sound?'volume':'muted');
 $('sound').setAttribute('aria-label',$('sound').title=sound?'Mute sound':'Enable sound');tone(630,true);
});
button(nav,'reset','Start over',icon('restart'),()=>{state=null;begin(1);});
$('resume').onclick=()=>notes.close();
notes.onclose=()=>{last=0;};
function note(text){
 if($('signal').textContent!==text)$('signal').textContent=text;
 $('signal').classList.toggle('win',state.win);
}
function bank(key,name){
 const group=document.createElement('div');group.className='bank';buttons.append(group);
 button(group,key+'Down','Decrease '+name,icon('minus'),()=>change(key,-1)).className='step';
 group.insertAdjacentHTML('beforeend','<output><small>'+name+'</small><b id="'+key+'"></b></output>');
 button(group,key+'Up','Increase '+name,icon('plus'),()=>change(key,1)).className='step';
}
function change(key,dir){
 const s=state;
 if(s.running||s.win||key==='a'&&s.linked)return;
 s[key]=clamp(s[key]+dir,clockwork?1:0,s.cap);
 s.progress=0;s.rotation=0;
 tone(310+s[key]*36);readings();
}
// Optional experiments stay separate from the boat trip and the flight controls.
function station(s){
 const bar=document.createElement('div');
 bar.id='lab';
 $('panel').prepend(bar);
 if(drift){
   s.echo=s.level>=5?1:0;
   if(s.level<3){bar.remove();return;}
   if(s.limited){
     // A scan buys an equation. Re-reading a paid-for window is free.
     s.known=[0];
     const slots=random(2)?[1,2]:[2,1];
     for(const i of slots){
       const [x,y]=s.rows[i];
       const key='sector'+i,label=x+'W '+sign(y)+'P';
       button(bar,'sector'+i,'Scan: '+label,label,()=>survey(s,i));
     }
   }
   // On the three-window course this column is perpendicular to both real forces.
   if(s.level>=5){
     const echo=button(bar,'echo','Switch the extra force','Echo: 1',()=>{
       s.echo=1-s.echo;echo.textContent='Echo: '+s.echo;
       s.progress=0;readings();
     });
   }
   button(bar,'fit','Compare separate and joint tuning','Test fit',()=>{
     // Only use observed equations. Hold Echo fixed for both comparisons.
     const rows=(s.limited?s.known.map(i=>s.rows[i]):s.rows)
       .map(([x,y,z,c])=>[x,y,z-c*s.echo]);
     const dot=(i,j)=>rows.reduce((v,r)=>v+r[i]*r[j],0);
     const xx=dot(0,0),yy=dot(1,1),xy=dot(0,1),xz=dot(0,2),yz=dot(1,2);
     const det=xx*yy-xy*xy;
     if(!det){note('Same direction / Need a different reading');return;}
     const u=xz/xx,v=(yz-u*xy)/yy;
     const loss=(a,b)=>rows.reduce((sum,[x,y,z])=>sum+(z-a*x-b*y)**2,0);
     const joint=loss((xz*yy-yz*xy)/det,(yz*xx-xz*xy)/det);
     note(rows.length+' scans / Drift²: separate '+loss(u,v).toFixed(1)+' / joint '+joint.toFixed(1));
   });
   return;
 }
 const monitor=document.createElement('span');monitor.id='gauges';
 bar.append(monitor);
 const inspect=button(bar,'inspect','Inspect the crossing','Inspect',()=>{
   const dlg=document.createElement('dialog');
   dlg.innerHTML='<h2>Current inspector</h2><p>Same top speed, different waves. Pick a channel to test every speed up to 2. The limit is 1.</p>'+
     '<canvas width="300" height="94" style="width:100%"></canvas><p role="status">Which channel stays within budget?</p>';
   const c=dlg.querySelector('canvas').getContext('2d');
   const report=dlg.querySelector('[role]');
   function plot(mode){
     c.fillStyle='#090c25';c.fillRect(0,0,300,94);
     c.fillStyle='#eab761';c.fillRect(0,62,300,1);
     c.font='bold 12px monospace';c.fillText('1',4,58);
     for(const m of [1,2]){
       c.fillStyle=m===1?'#73fbef':'#ff8790';
       for(let x=0;x<=125;x++){
         const y=mode?80-18*shear(m,x/125):46-26*Math.sin(m*x*Math.PI*2/125);
         c.fillRect(10+148*(m-1)+x,y,2,3);
       }
       c.fillText('Wave '+m,50+148*(m-1),13);
     }
   }
   // A=2, viscosity=1, fraction of H=log(2)/4.
   function shear(m,f){return m*m*(1-2**(-m*m*f));}
   plot(false);
   for(const m of [1,2])button(dlg,'wave'+m,'Check wave '+m,'Wave '+m,()=>{
     plot(true);tone(m===1?720:230,m===1);
     report.textContent='Wave '+m+' reaches '+shear(m,1)+'. '+(m===1?'Every smaller amplitude passes too.':
       'At peak speed, even a quarter trip reaches '+shear(2,.25)+'. One case breaks the guarantee.');
   });
   button(dlg,'flat','Compare a planar swirl','Flat',()=>{
     plot(true);
     c.fillStyle='#ffce54';c.fillRect(10,80,280,2);
     report.textContent='Flat swirl: 0 on the two-component meter. Its spin points out of the plane, even while the water moves.';
   });
   button(dlg,'closeLab','Back to the boat','Back',()=>dlg.close());
   dlg.onclose=()=>{dlg.remove();last=0;};
   document.body.append(dlg);dlg.showModal();
 });
 const throttle=button(bar,'power','Change the starting throttle','Power ×1',()=>{
   s.power=s.power===1 ? 1.25 : s.power===1.25 ? .8 : 1;
   throttle.textContent='Power ×'+s.power;
   tune(s);
 });
 s.power=1;
 s.voyage=button(bar,'voyage','Cross once or sail endless treasure laps','Treasure',()=>{
    s.endless=!s.endless;
    s.voyage.textContent=s.endless?'Single trip':'Treasure';
    layoutBends(s);note(s.endless?'Endless laps / Stash gold or keep it for rescues':'One crossing / Dodge the swirls');
  });
  s.stash=button(bar,'stash','Bank coins instead of spending them on a rescue','Stash',()=>{
    if(!s.running||!s.coins)return;
    s.bank+=s.coins;s.coins=0;tone(940,true);
    league.record('vortex-stash',s.bank);
  });
  s.dock=button(bar,'dock','Finish the trip after at least one lap','Dock',()=>{
    if(s.running&&s.laps)finishTrip(s);
  });
  s.stash.hidden=s.dock.hidden=true;
 if(s.level>1){
   const short=s.length;
   const hazards=s.eddies.map(o=>o.x);
   s.route=button(bar,'route','Switch between tight and wide channels','Short / Tight',()=>{
     s.long=!s.long;
     s.route.textContent=s.long?'Long / Wide':'Short / Tight';
     // Keep the same bends, with more steering time between them.
     const k=s.long?1.48:1;
     s.length=short*k;
      hazards.forEach((x,i)=>{s.eddies[i].x=x*k;});
      layoutBends(s);
     tune(s);
   });
 }
 function tune(s){
   s.ratio=s.baseRatio*s.power**4;
   s.calm=s.ratio<=.75?Infinity:-Math.log1p(-.75/s.ratio)/(4*s.gamma);
   monitor.textContent='Stretch ×'+(s.power**3).toFixed(2)+' / Loss ×'+(s.power**2).toFixed(2)+' / Budget rate ×'+(s.power**4).toFixed(2);
   note('Calm: '+(isFinite(s.calm)?s.calm.toFixed(1)+' s':'all trip')+'   /   Cruise: '+(s.length/(60*s.power)).toFixed(1)+' s');
 }
 tune(s);
 s.meters=()=>{
   const f=Math.exp(-4*s.gamma*s.elapsed);
   const R=1-s.ratio*(1-f);
   // Display normalized comparison budget used, not a predicted crash.
   const pct=100*(1-R)/.75;
   monitor.textContent='Drive '+Math.round(100*s.power**2*Math.sqrt(f))+'% / Budget used '+Math.round(pct)+'%';
 };
 s.inspect=inspect;s.throttle=throttle;
}
function survey(s,i){
 if(s.running||s.win||!s.rows[i])return;
 if(s.limited&&!s.known.includes(i)){
   if(s.known.length>1){note('Rescan to change your second station');return;}
   s.known.push(i);
 }
 s.view=i;readings();tone(600,true);
}
function latch(s){
 return 'Halfway: left '+(s.down?'down':'up')+' / center '+(s.target%2?'down':'up');
}
function readings(){
 const s=state;
 for(const k of ['a','b']){
   $(k).textContent=s[k];
   $(k+'Down').disabled=k==='a'&&s.linked||s[k]===(clockwork?1:0);
   $(k+'Up').disabled=k==='a'&&s.linked||s[k]===s.cap;
 }
 if(clockwork){
   if(s.factor){
     $('switch').textContent=s.reverse?'Reverse':'Forward';
     $('switch').setAttribute('aria-pressed',!!s.reverse);
     note((s.bridge?latch(s)+' / ':s.square?'Twin lift: ':'Factors: ')+s.target+'   /   '+s.a+' × '+signedWheel(s)+' = ?');
     return;
   }
   $('switch').textContent=s.multiply?'Drive ×':'Sum +';
   $('switch').setAttribute('aria-pressed',s.multiply);
   note((s.linked?'Linked left / ':'')+'Target: '+s.target+' turns   /   '+s.a+(s.multiply?' × ':' + ')+s.b+' = ?');
 }else{
   if(s.limited){
     const spent=s.known.length>1;
     $('sector1').hidden=$('sector2').hidden=spent;
     $('fit').hidden=!spent;
     $('switch').textContent=spent?'Read':'1 scan left';
     $('switch').disabled=!spent;
     if(spent){
       if(!$('resetScan'))button($('lab'),'resetScan','Discard the second scan','Rescan',()=>{
         s.known=[0];s.view=0;$('resetScan').remove();readings();
       });
     }
   }
   const [a,b,total,c]=s.rows[s.view];
   const reading=(a===1?'':a+'×')+'Wind '+(b<0?'−':'+')+' '+(Math.abs(b)===1?'':Math.abs(b)+'×')+'Pull';
   note((s.flyby&&s.view===2?'Pull '+s.flyby.join(' to '):'Scan '+(s.view+1))+'   /   '+reading+(s.level>=5&&c?(c<0?' − Echo':' + '+c+'×Echo'):'')+' = '+total+'   /   Yours: '+(s.a*a+s.b*b+c*s.echo));
 }
}
function signedWheel(s){return s.reverse?-s.b:s.b;}
function layoutBends(s){
  s.gems=[];
  s.eddies.forEach((o,j)=>{
    o.spent=false;
    o.y=o.home=s.endless?(j%2?11:-11):o.origin;
    o.moving=s.endless||s.level%3===0;
    o.radius=26;
    const side=o.home>0?-1:1;
    const rich=-side*45;
    s.gems.push({x:o.x,y:side*41,bend:j,value:1});
    if(s.level>1||s.endless)s.gems.push({x:o.x,y:s.endless?rich:o.home?o.home+31*side:-31,bend:j,value:2});
  });
}
function finishTrip(s){
  league.record('vortex-stash',s.bank+s.coins);
  result(true,'Docked / '+s.laps+' laps / Gold '+(s.bank+s.coins)+' / Rescues '+s.rescues);
}
function count(s){return s.multiply?s.a*signedWheel(s):s.a+s.b;}
function result(ok,message){
 const s=state;s.running=false;s.win=ok;
 if($('lab')){
   for(const el of $('lab').querySelectorAll('button'))el.disabled=ok;
   if(!drift){
     $('lab').hidden=ok;
     s.inspect.hidden=s.throttle.hidden=s.voyage.hidden=false;
     s.stash.hidden=s.dock.hidden=true;
     if(s.route)s.route.hidden=false;
   }
 }
 for(const el of buttons.querySelectorAll('button'))el.disabled=ok&&el.id!=='go';
 $('go').textContent=ok?'Next level':clockwork?'Wind up':drift?'Launch':'Retry';
 if(!ok&&(clockwork||drift))readings();
 note(message);tone(ok?730:215,ok);
}
function begin(level){
 $('lab')?.remove();
 const carry=clockwork&&state?.win&&level===state.level+1&&level%3===0?state.b:0;
 const offset=carry&&state.bridge&&state.down?Math.PI:0;
 const s=state={level,id:kind,running:false,win:false,progress:0,rotation:0,count:0};
 held.clear();buttons.replaceChildren();$('level').textContent='Level '+String(level).padStart(2,'0');
 if(cartridge){cartridge.begin(s);return;}
 if(clockwork||drift){
   s.cap=clockwork?Math.min(8,4+Math.floor(level/3)):Math.min(6,3+Math.floor(level/4));
   s.a=clockwork?2:0;s.b=clockwork?3:0;
   if(carry){s.linked=true;s.a=carry;s.offset=offset;}
   bank('a',clockwork?carry?'Linked':'Left':'Wind');bank('b',clockwork?'Right':'Pull');
   if(clockwork){
     s.multiply=false;
     const a=2+random(s.cap-1),b=2+random(s.cap-1);
     s.target=[6,7,12,9,8][level-1]||(level%3?a*b:a+b);
     if(carry)s.target=random(2)?carry*b:carry+b;
     s.factor=level>=4&&level%3!==0;
     if(s.factor){
       s.square=level%3===1;s.multiply=true;
       s.target=(s.square?a*a:a*b)*(level%2?-1:1);
       s.reverse=false;
   }
   if(level>=5&&level%3===2){
     // Both 3 x 4 and 4 x 3 wind twelve turns, but only one input
     // pointer is below the axle at half time.
     s.bridge=true;s.reverse=false;
     const factors=level===5?[3,4]:[[3,4],[2,3],[2,5],[4,5],[3,5]][random(5)];
     s.target=factors[0]*factors[1];
     // Only ask for a halfway position one of the two gears can reach.
     s.down=level===5||factors[random(2)]%2===1;
     s.builds=new Set();
   }
     button(buttons,'switch',s.factor?'Reverse the right wheel':'Change the link','',()=>{
       if(s.factor){s.reverse=!s.reverse;s.rotation=0;tone(490,true);readings();return;}
       s.multiply=!s.multiply;s.rotation=0;tone(490,true);readings();
     }).className='drive';
   }else{
     const a=1+random(s.cap),b=1+random(s.cap);
     s.limited=level>=4&&level%3===1;
     const polarity=level>=4&&random(2)?-1:1;
     const scale=level>=5?2+random(2):2;
     // Echo is perpendicular to both real columns even after permutation.
     const frames=[[1,polarity,scale],[scale,scale*polarity,-1],[1,-polarity,0]];
     if(level<3)frames.splice(1,1);
     else if(level>=4){
       if(random(2))frames[2]=[2,polarity,0];
       if(random(2))[frames[1],frames[2]]=[frames[2],frames[1]];
     }
     // A passing source contributes the mean of its entry and exit
     // strengths. The extra window changes Pull without duplicating Wind.
     if(level>=5&&level%3===2){
       s.flyby=[-polarity,-3*polarity];
       frames[2]=[1,(s.flyby[0]+s.flyby[1])/2,0];
       // Keep the first two windows proportional for the Echo control.
       frames[1]=[scale,scale*polarity,-1];
     }
     s.rows=frames.map(([x,y,c])=>[x,y,x*a+y*b,c]);s.view=0;
     s.checkpoint=0;
     s.survey=i=>survey(s,i);
     station(s);
     // Each period contributes its signed, uncorrected displacement.
     s.errors=()=>s.rows.map(([x,y,v,c])=>v-x*s.a-y*s.b-c*s.echo);
     s.track=q=>{
       const errors=s.errors().map((v,i)=>s.limited&&!s.running&&!s.win&&!s.known.includes(i)?0:v);
       let sum=errors.reduce((d,e,j)=>d+e*clamp(q*errors.length-j,0,1),0);
       if(s.flyby){
         // Integrate the linear ramp up to this point. At either gate its
         // correction to the whole-window mean is exactly zero.
         const u=clamp(3*q-2,0,1);
         sum+=(b-s.b)*(s.flyby[1]-s.flyby[0])*u*(u-1)/2;
       }
       return -53*Math.tanh(sum/5);
     };
     button(buttons,'switch','Scan the next window','Scan',()=>{
       s.view=s.limited?s.known[(s.known.indexOf(s.view)+1)%s.known.length]:(s.view+1)%s.rows.length;tone(600,true);readings();
     }).className='drive';
   }
   readings();
 }else{
   const difficulty=Math.min(level-1,12);
   s.length=435+15*difficulty;s.y=0;s.distance=0;s.boost=false;s.coins=0;s.goal=null;
   s.eddies=[];s.gems=[];
   const step=112-difficulty*1.6;
   for(let x=139,j=0;x<s.length-45;x+=step,j++){
     const y=level===1?[0,36,-35][j%3]:random(3)*36-36;
     s.eddies.push({x,origin:y,phase:j*2.4});
   }
   layoutBends(s);
   // Dimensionless comparison R=1-ratio*(1-exp(-4 gamma t)).
   // Guarantee R >= 1/4, an explicit bound, not a predicted failure time.
   s.gamma=.04;s.baseRatio=1.06+difficulty*.007;
   for(const [key,dir] of [['up',-1],['down',1]]){
     const b=button(buttons,key,'Steer '+key,icon(key),e=>{if(e.detail===0)steer(dir);});
     b.className='helm';
     b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(key);steer(dir);};
     b.onlostpointercapture=()=>held.delete(key);
   }
   station(s);
   if(level===1)note('Dodge the swirls  /  Collect gold');
 }
 button(buttons,'go','',clockwork?'Wind up':drift?'Launch':'Set sail',go);
 $('go').removeAttribute('aria-label');$('go').removeAttribute('title');
}
function steer(dir){
 const s=state;
 if(s.win)return;
 if(!s.running)go();
 s.goal=clamp(s.y+dir*30,-60,60);
}
function go(){
 const s=state;
 if(cartridge){if(s.book)return;if(s.win)begin(s.level+1);else if(!s.running)cartridge.go?.(s);return;}
 if(s.win){begin(s.level+1);return;}
 if(s.running){
   if(!clockwork&&!drift){
     s.boost=!s.boost;$('go').textContent=s.boost?'Cruise':'Boost';tone(460,s.boost);
   }
   return;
 }
 if(drift&&s.limited&&s.known.length===1){note('One scan left: choose a region.');return;}
 if($('lab'))for(const el of $('lab').querySelectorAll('button'))el.disabled=true;
 s.running=true;s.elapsed=0;s.progress=0;s.count=0;tone(330,true);
 if(drift){
   const errors=s.errors();
   // A changed fit cannot skip an earlier gate that it now misses.
   const first=errors.findIndex(v=>v!==0);
   const from=Math.min(s.checkpoint,first<0?s.rows.length:first);
   s.elapsed=from*2.55/s.rows.length;s.progress=from/s.rows.length;
   s.passed=from;
 }
 if(clockwork||drift){
   for(const el of buttons.querySelectorAll('button'))el.disabled=true;
   note(clockwork?s.bridge?latch(s):'Winding...':s.passed?'Restarting at gate '+s.passed:'Engines on');
 }else{
   s.inspect.hidden=s.throttle.hidden=true;
   if(s.route)s.route.hidden=true;
   s.y=0;s.distance=0;s.boost=false;s.coins=0;s.goal=null;
   s.tide=0;s.rescues=0;s.bank=0;s.laps=0;s.stream=0;
   s.voyage.hidden=true;s.stash.hidden=false;s.stash.disabled=true;
   layoutBends(s);
   $('go').textContent='Boost';
 }
}
function sail(s,dt){
 s.meters();
 const speed=(s.boost?94:60)*s.power,dir=Number(held.has('down'))-Number(held.has('up'));
 const lane=s.eddies.find(o=>o.x>=s.distance-12&&o.x<=s.distance+75);
 s.stream=lane&&(s.endless||s.level>1)&&Math.abs(s.y-(lane.home>0?-41:41))<12?15:0;
 for(const o of s.eddies)if(o.moving){
   o.y=o.home+Math.sin(1.4*s.elapsed+o.phase)*5;
   o.radius=25+2*Math.sin(1.7*s.elapsed+o.phase);
 }
 s.distance+=dt*(speed+s.stream);
 if(dir)s.goal=clamp(s.y+dir*30,-60,60);
 if(s.goal!==null){
   s.y+=clamp(s.goal-s.y,-dt*110,dt*110);
   if(!dir&&s.goal===s.y)s.goal=null;
 }
 const left=s.calm-s.elapsed;
 // No discontinuity at the deadline. Drift grows smoothly, stays steerable.
 s.tide=left<0?Math.min(1,-left)*Math.sin(-left*2.15)*46:0;
 s.y+=dt*s.tide;
 s.y=clamp(s.y,-60,60);
 for(const o of s.gems)if(!o.taken&&Math.hypot(o.x-s.distance,o.y-s.y)<(o.value===2?9:20)){
   for(const coin of s.gems)if(coin.bend===o.bend)coin.taken=true;
   s.coins+=o.value;tone(o.value===2?1100:870,true);
 }
 s.stash.disabled=!s.coins;
 const hit=s.eddies.find(o=>!o.spent&&Math.hypot(o.x-s.distance,(o.y-s.y)*1.15)<o.radius);
 if(hit){
   if(s.coins<2){result(false,'Caught! / Banked '+s.bank+' / Lost '+s.coins);return;}
   s.coins-=2;s.rescues++;hit.spent=true;hit.usedAt=s.elapsed;s.stash.disabled=!s.coins;tone(380,true);
 }
 if(s.distance>=s.length){
   if(!s.endless){result(true,'Made it! / Gold '+(s.coins+s.bank)+' / Rescues '+s.rescues);return;}
   s.distance-=s.length;s.laps++;
   s.dock.hidden=s.dock.disabled=false;
   layoutBends(s);tone(980,true);
 }
 const rescue=s.eddies.some(o=>o.spent&&s.elapsed-o.usedAt<.9);
 const water=!isFinite(left)?'Calm':left>0?'Calm '+left.toFixed(1)+' s':'Tide '+(s.tide>0?'↓':'↑');
 note((rescue?'Saved! −2':s.stream?'Tailwind':water)+' / Gold '+s.coins+(s.coins>=2?' + shield':'')+
   (s.bank?' / Bank '+s.bank:'')+(s.endless?' / Lap '+(s.laps+1):' / '+Math.floor(100*s.distance/s.length)+'%'));
}
function update(dt){
 const s=state;
 if(cartridge){cartridge.update?.(s,dt);return;}
 if(!s.running)return;
 s.elapsed+=dt;
 if(!clockwork&&!drift){sail(s,dt);return;}
 const duration=clockwork?clamp(Math.abs(count(s))/6,2,3.6):2.55;
 s.progress=clamp(s.elapsed/duration,0,1);
 if(clockwork){
   if(s.bridge){
     // Hold the halfway pose so that the two pointers can be compared.
     const u=s.elapsed/2.8;
     s.progress=clamp(u<.5?u:u<.8?.5:u-.3,0,1);
   }
   s.rotation=s.progress*Math.PI*2;
   s.count=Math.trunc(count(s)*s.progress);
   note(s.bridge&&s.progress===.5?latch(s)+' / '+(s.a%2===Number(s.down)&&Math.abs(count(s)%2)===s.target%2?'Latched':'Miss'):
     (s.multiply?'Drive':'Sum')+' / Target '+s.target+' / Turns '+s.count);
   if(s.progress===1){
     const n=count(s);
     if(s.square&&s.a!==s.b){result(false,'Square lock: use two equal gears.');return;}
     const equation=s.a+(s.multiply?' × ':' + ')+signedWheel(s)+' = '+n;
     if(s.bridge&&n===s.target&&s.builds.has(s.a+':'+s.b)){
       result(false,'Already built / Swap the two gears to try another layout.');return;
     }
     if(s.bridge&&n===s.target&&s.a%2!==Number(s.down)){
       result(false,'Right total, wrong halfway position. Try swapping the gears.');return;
     }
     result(n===s.target,(n===s.target?s.square?'Lift ready!':'Unlocked!':'Target '+s.target)+' / '+equation);
     if(s.win&&s.bridge){
       s.builds.add(s.a+':'+s.b);
       note('Bridge raised / '+equation+' / Builds '+s.builds.size);
       if(s.builds.size>=2)return;
       const lab=document.createElement('div');lab.id='lab';$('panel').prepend(lab);
       button(lab,'another','Find a second gear arrangement',s.target%2?'Swap gears':'Other latch',()=>{
         if(s.target%2===0)s.down=!s.down;
         s.win=false;s.progress=0;s.rotation=0;s.count=0;
         lab.remove();for(const b of buttons.querySelectorAll('button'))b.disabled=false;
         $('go').textContent='Wind up';readings();
       });
     }
   }
 }else{
   const gate=Math.floor(s.progress*s.rows.length);
   if(gate>s.passed){
     const error=s.errors()[s.passed];
     if(error){
       s.checkpoint=s.passed;s.progress=gate/s.rows.length;s.view=s.limited&&!s.known.includes(s.passed)?s.known[0]:s.passed;
       result(false,'Gate '+gate+' missed / Drift '+sign(error)+(s.passed?' / Checkpoint '+s.passed:''));return;
     }
     s.passed=gate;tone(660,true);
     if(gate===s.rows.length)result(true,'Perfect flight! Every gate balanced.');
   }
 }
}
stage.onpointerdown=e=>{
 if(cartridge){if(!notes.open)cartridge.tap?.(state,e);return;}
 if(drift){
   const rect=stage.getBoundingClientRect(),m=stage.getContext('2d').getTransform();
   const x=(e.clientX-rect.left)*stage.width/rect.width-m.e;
   const i=Math.round((x+118)*state.rows.length/240)-1;
   if(Math.abs(x+118-240*(i+1)/state.rows.length)<28)survey(state,i);
   return;
 }
 if(clockwork||state.win)return;
 if(!state.running)go();
 stage.setPointerCapture(e.pointerId);aim(e);
};
function aim(e){
 const rect=stage.getBoundingClientRect();
 const centre=($('title').getBoundingClientRect().bottom+$('panel').getBoundingClientRect().top)/2;
 state.goal=clamp((e.clientY-centre)*stage.height/rect.height,-60,60);
}
stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))aim(e);};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat||document.querySelector("dialog[open]"))return;
 if(e.code==='Escape'||e.code==='KeyP'){pause();return;}
 if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();go();}
 if(cartridge){cartridge.key?.(state,e);return;}
 if(!clockwork&&!drift){
   if(['ArrowUp','KeyW','ArrowDown','KeyS'].includes(e.code)){
     e.preventDefault();
     const dir=['ArrowUp','KeyW'].includes(e.code)?-1:1;
     held.add(dir<0?'up':'down');steer(dir);
   }
 }else if(!state.running&&!state.win){
   if(e.code==='ArrowLeft')change('a',-1);
   if(e.code==='ArrowRight')change('a',1);
   if(e.code==='ArrowUp')change('b',1);
   if(e.code==='ArrowDown')change('b',-1);
 }
});
window.addEventListener('keyup',e=>{
 if(['ArrowUp','KeyW'].includes(e.code))held.delete('up');
 if(['ArrowDown','KeyS'].includes(e.code))held.delete('down');
});
window.addEventListener('blur',()=>{if(state.running)pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.running)pause();});
function frame(now){
 const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
 if(!notes.open){
   time+=dt;update(dt);worlds.draw(stage,state,time);
   if(state.win&&!state.recorded){
     state.recorded=true;
     const pct=state.queue?state.stars/state.queue.length:state.rings?state.count/state.rings.length:
       state.gems?.length ? .6+.4*state.coins/state.eddies.length:state.assisted ? .75:1;
     league.clear(state.level,100*pct);
   }
 }
 requestAnimationFrame(frame);
}
begin(1);requestAnimationFrame(frame);
