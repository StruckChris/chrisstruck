// The gate stays in the bridge scene. Its state belongs to the particular
// door, so stepping away never rerolls a puzzle.
const locks=(()=>{
  const panel=document.getElementById('device');
  const names={rune:'Rune lock',engine:'Haunted engine',ghost:'Quantum ghost',collatz:'Collatz dungeon',blind:'Blind spot',turret:'Rotary sentry'};
  names.mist='Quantum ghost / Steam';
  names.closing='Closing door';
  Object.assign(names,encounters.names);
  const sightings=[0,0];
  const faces=['Top','North','East','South','West','Base'];
  const turn=(d,t)=>t+(d.wobble||0)*Math.sin(2*Math.PI*t)/(2*Math.PI);
  const mixedNames={turret:'Steam sentry',rune:'Haunted rune lock',engine:'Sentry / Engine',collatz:'Collatz / Flux bridge'};
  const title=d=>d.mixed?mixedNames[d.type]:names[d.type];
  const signed=n=>(n>0?'+':'')+n;
  // Fixed room axes, not axes carried along with the stone.
  const tip=[1,5,2,0,4,3],spin=[0,2,3,4,1,5];
  const reverse=[0,4,1,2,3,5];
  // In each of these pairs the longer route peaks lower.
  const splits=[[22,21],[12,20],[24,13],[9,15],[18,23],[28,35],[36,29],[44,23],[56,45],[34,53]];
  const pairs=[[8,3],[5,7],[12,9],[18,20],[15,24],[16,11],[13,18]];
  function path(start){
    const seq=[start];
    while(start!==1){
      start=start%2?3*start+1:start/2;
      seq.push(start);
    }
    return seq;
  }
  // A turn advances the ghost by one socket. Rewind restores the same
  // sequence. The lock and the target generator use this same map.
  function spinAt(d,k=d.cast.length){
    return d.mixed&&k%2?(d.spin===spin?reverse:spin):d.spin;
  }
  function charge(d,a,n=a.length-1){
    if(d.mixed)return a.slice(0,n).filter(v=>v%2===d.parity).length;
    return d.peak?Math.max(...a.slice(0,n+1)):n;
  }
  function deal(d,rand){
    const previous=d.paths?.map(a=>a[0]);
    const candidates=d.mixed?splits.concat(pairs):d.level<=3||rand()<.7?splits:pairs;
    const pool=candidates.filter(([a,b])=>
      (!previous||!previous.includes(a)||!previous.includes(b))&&
      (!d.mixed||charge(d,path(a))!==charge(d,path(b))));
    const pair=!previous&&d.level<=3?splits[0]:pool[Math.floor(rand()*pool.length)];
    d.paths=(rand()<.5?pair:pair.slice().reverse()).map(path);
    d.stats=d.paths.map(a=>charge(d,a));
    d.answer=Number(d.stats[1]>d.stats[0]);
    // A threshold strictly between the two capacities makes exactly one route viable.
    d.limit=Math.floor((d.stats[0]+d.stats[1])/2)+1;
    d.choice=d.seen=undefined;d.preview=0;
  }
  function average(signal,n){
    const out=[];
    for(let i=0;i<signal.length;i+=n)out.push(signal.slice(i,i+n).reduce((a,b)=>a+b,0)/n);
    return out;
  }
  // Only pool observations from identical distributions during this run.
  const history=new Map();
  function init(type,level,rand,drive){
    const d={type,level,open:false,message:'',moves:0,mixed:encounters.overlap(level)===type};
    const pick=xs=>xs[Math.floor(rand()*xs.length)];
    if(type==='mist')vapor.init(d,rand);
    else if(encounters.names[type])Object.assign(d,encounters.init(type,rand));
    else if(type==='turret'){
      // E = 1 + b^2/2 < 9/8, even for the quickest uneven sweep.
      d.wobble=level>=8?pick([0,.25,.42]):0;
    }else if(type==='closing'){
      d.slow=pick([0,1]);d.tick=1;
    }else if(type==='blind'){
      d.rejected=new Set();
    }else if(type==='rune'){
      d.face=0;
      d.linked=!!drive;
      d.spin=drive===-1?reverse:spin;
      d.cast=[];
      d.hand=level<4?[0,1]:level<11?pick([[0,0,1],[0,1,1]]):pick([[0,0,1,1],[0,1,1,1]]);
      // A real permutation of this hand always reaches the target.
      const bag=d.hand.slice();
      d.goal=0;
      while(bag.length){
        const [spell]=bag.splice(Math.floor(rand()*bag.length),1);
        d.goal=(spell?spinAt(d,d.hand.length-bag.length-1):tip)[d.goal];
      }
    }else if(type==='engine'&&!d.mixed&&level>=9&&level%8<4){
      d.record=true;d.bad=pick([0,1,2]);d.amplitude=pick([3,5,7]);d.sign=drive||1;
    }else if(type==='engine'){
      d.sign=drive||1;
      d.windows=level<5?[8,1]:level<9?[8,2,1]:[8,4,2,1];
      d.zoom=0;
      d.width=pick(d.windows.slice(1));
      if(d.mixed){
        // The rotor advances with the recording, not the wall clock.
        d.rotor=pick([0,1,2]);d.bias=level<20?4:pick([4,-4]);d.filter=false;
      }
      d.bad=pick([0,1,2]);
      d.lines=[0,1,2].map(i=>{
        // The sustained fault survives averaging at width w, but cancels
        // inside a 2w block. Later, a briefer peak can be just as tall.
        const mirror=level>=10&&i===(d.bad+1)%3;
        const w=i===d.bad||mirror?d.width:1;
        const h=mirror?-8*d.sign:i===d.bad?8*d.sign:
          level>=9&&d.width>1&&i===(d.bad+2)%3?8*d.sign:pick([2,3,4]);
        const start=2*w*Math.floor(rand()*4/w);
        const signal=Array(8).fill(0);
        signal.fill(h,start,start+w).fill(-h,start+w,start+2*w);
        return signal;
      });
    }else if(type==='collatz'&&!d.mixed&&level>=7&&level%8>=4){
      d.j=1+Math.floor(rand()*5);d.rest=pick([1,3]);
      d.ports=d.inspect=true;d.scannedAt=0;
      d.delta=d.rest===1?-d.j:14*d.j+13;
      d.options=[d.delta,d.delta+(d.rest===1?-1:14)].sort((a,b)=>a-b);
      if(rand()<.5)d.options.reverse();
    }else if(type==='collatz'){
      d.peak=drive?drive>0:rand()<.5;
      if(d.mixed){d.parity=Number(d.peak);d.peak=false;}
      // Finite prechecked starts only; the game never assumes convergence in general.
      deal(d,rand);
    }else if(type==='ghost'&&level>=6&&level%8>=4){
      d.hidden=pick([0,1]);d.votes=0;d.signals=[];
      d.dud=level>=10&&level%16>=8;
      d.scans=level<10?Infinity:8;
    }else if(type==='ghost'){
      d.weights=pick([[55,30,15],[20,55,25],[30,15,55]]);
      const key=d.weights.join(',');
      if(!history.has(key))history.set(key,[0,0,0]);
      d.counts=history.get(key);
      if(level>=5&&d.counts.reduce((x,y)=>x+y,0)<12)observe(d,rand);
    }
    return d;
  }
  function sensor(d){
    if(!d||d.guard||d.open)return false;
    if(d.ports&&!d.inspect){press(2);return true;}
    if(d.mixed&&d.type==='turret'&&!d.photo){press(1);return true;}
    if(d.mixed&&d.type==='engine'){
      d.filter=!d.filter;d.message='';paint();return true;
    }
    return false;
  }
  // Each scan has likelihood ratio 3 or 1/3 for a fixed location.
  function confidence(d){return 1/(1+3**(-d.votes));}
  function gaps(d){
    return [0,1].map(i=>i===d.slow?10**(2-d.tick):Math.max(0,100-90*d.tick));
  }
  function roll(weights,z){
    let sum=0;
    return weights.findIndex(w=>(sum+=w)>z*100);
  }
  function observe(d,rand){
    for(let n=0;n<12;n++)d.counts[roll(d.weights,rand())]++;
  }
  function sample(d,half,phase){
    d.photo=[half,d.dir*phase];
    d.failed=undefined;
    paint();
  }
  function sweep(c,angles){
    const ctx=c.getContext('2d');
    angles.forEach((turn,i)=>{
      const x=18+52*i,y=18;
      ctx.fillStyle='#070c21';ctx.strokeStyle='#657399';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(x,y,16,0,2*Math.PI);ctx.fill();ctx.stroke();
      if(turn!=null){
        ctx.strokeStyle=i===0?'#ffbf60':'#73f9ec';ctx.lineWidth=5;
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.lineTo(x+14*Math.cos(turn*2*Math.PI),y+14*Math.sin(turn*2*Math.PI));ctx.stroke();
      }
      ctx.fillStyle='#fff1cf';ctx.fillRect(x-2,y-2,4,4);
      if(i){ctx.font='bold 16px monospace';ctx.fillText('>',x-31,y+5);}
    });
  }
  function close(){
    panel.hidden=true;
    panel.replaceChildren();
    document.querySelector('main').classList.remove('working');
  }
  let device,notify;
  function mount(d,onAction){
    device=d;notify=onAction;
    document.querySelector('main').classList.add('working');
    panel.hidden=false;
    paint();
  }
  function paint(){
    const d=device;
    const focus=panel.contains(document.activeElement)?document.activeElement.dataset.index:null;
    panel.innerHTML='<h2>'+title(d)+'</h2>';
    panel.classList.toggle('bank',d.bank);
    const describe=(txt,style='')=>{
      const p=document.createElement('p');p.className=style;p.textContent=txt;panel.append(p);return p;
    };
    const row=()=>{
      const r=document.createElement('div');r.className='row';panel.append(r);return r;
    };
    const option=(r,i,txt)=>{
      const b=document.createElement('button');
      b.dataset.index=i;b.innerHTML=txt;b.disabled=d.open||!!d.run;
      b.title=b.textContent+' ('+(i+1)+')';
      b.onclick=()=>press(i);r.append(b);return b;
    };
    if(d.guard){
      describe('Guard drone / Gun or sword');
    }else if(d.beam){
      describe('Relay '+'AB'[d.slow]+' still has a gap. Send a spark with either weapon.');
    }else if(d.materialized){
      describe('One ghost at '+'ABC'[d.landed]+' / Gun or sword');
    }else if(d.retryPair){
      describe(d.peak?'Highest energy':'Most doors');
      option(row(),2,'New pair');
    }else if(d.type==='mist')vapor.panel(d,{describe,row,option});
    else if(d.extra)encounters.draw(d,{describe,row,option});
    else if(d.type==='turret'){
      const missed=d.failed!==undefined;
      const poses=missed?[d.failed,d.failed+d.dir/8,d.failed+d.dir/4]:d.photo||(d.mixed?[0,0,0]:[0,.5,0]);
      const c=document.createElement('canvas');
      c.width=36+52*(poses.length-1);c.height=36;c.className='frames';
      c.setAttribute('aria-label',poses.map(t=>['Right','Down-right','Down','Down-left','Left','Up-left','Up','Up-right'][(Math.round(8*t)+8)%8]).join(' then '));
      panel.append(c);sweep(c,poses);
      describe(missed?'Replay: it fired at the midpoint. Try the other sweep.':
        d.photo?'Gold to blue: which way did it turn?':d.mixed?'Steam hides alternate flashes. Light the barrel or slow time.':
        d.wobble?'Uneven sweep / One turn per cycle':'Half-turn flashes. Which way does it turn?');
      const r=row();
      if(!d.photo){
        option(r,0,'Lightning gun');
        option(r,2,'Flame sword');
        if(d.level>=5)option(r,1,d.mixed?'Slow time':'3 flashes');
      }
      else{
        option(r,0,'Clockwise');
        option(r,1,'Counterclockwise');
      }
    }else if(d.type==='closing'){
      describe('Which door never shuts?  /  Tick '+d.tick);
      const r=row();
      gaps(d).forEach((gap,i)=>{
        const width=Number(gap.toFixed(3));
        option(r,i,'Door '+'AB'[i]+'<span class="gap"><i style="width:'+width+'%"></i></span><small>'+width+'% open</small>');
      });
      option(row(),2,d.tick===5?'Rewind':'Next tick');
    }else if(d.type==='rune'){
      describe('Target: '+faces[d.goal]+'  /  Use all '+d.hand.length+' turns');
      const track=row();track.className='runes';
      faces.forEach((name,i)=>{
        const s=document.createElement('span');
        s.classList.toggle('goal',i===d.goal);
        s.classList.toggle('stone',i===d.face);
        s.textContent=name;track.append(s);
      });
      const r=row();
      for(const i of [0,1]){
        const left=d.hand.filter(s=>s===i).length-d.cast.filter(s=>s===i).length;
        const forward=spinAt(d)===spin;
        const spell=i?'Spin '+(forward?'&#8635;':'&#8634;'):'Tip';
        const label=i?(forward?'N-E-S-W':'N-W-S-E'):'T-N-B-S';
        const button=option(r,i,spell+' &times;'+left+'<small>'+label+'</small>');
        button.disabled=!left||d.open;
      }
      option(r,2,'Reset');
      if(d.mixed&&!d.open)describe('Ghost flips Spin after every turn. '+d.hand.map((_,k)=>
          (k===d.cast.length?'[':'')+(spinAt(d,k)===spin?'CW':'CCW')+(k===d.cast.length?']':'')).join(' '),'stationNote');
      if(!d.message)describe(d.cast.length?d.cast.map((i,k)=>i?spinAt(d,k)===spin?'Spin CW':'Spin CCW':'Tip').join(' > '):
        d.linked?d.relay.name+' drives Spin.':'Order matters.','response');
    }else if(d.record){
      describe(d.samples?'Trace the first '+(d.sign>0?'rise':'dip'):'One cycle. How many readings?');
      const r=row();
      if(!d.samples){
        ['Whole','Halves','Quarters'].forEach((x,i)=>option(r,i,x));
      }else{
        d.samples.forEach((a,i)=>option(r,i,'ABC'[i]+'<small>'+a.map(signed).join(' ')+'</small>'));
        option(row(),3,'New recording');
      }
    }else if(d.type==='engine'){
      const width=d.windows[d.zoom];
      describe((d.mixed?'':d.relay?d.relay.name+' / ':'')+'Widest window starting at '+(d.sign<0?'-8':'+8')+'?');
      const r=row();
      d.lines.forEach((sig,i)=>{
        const b=option(r,i,'<canvas width="84" height="36"></canvas>'+'ABC'[i]);
        const ctx=px.use(b.querySelector('canvas'));
        ctx.fillStyle='#101329';ctx.fillRect(0,0,84,36);
        ctx.fillStyle='#938cac';ctx.fillRect(0,18,84,1);
        const interference=d.rotor===i&&!d.filter?d.bias:0;
        const values=average(sig,width).map(x=>x+interference);
        const peak=values.find(v=>v!==0)||0;
        const label=peak?signed(peak):'0';
        b.append('  '+label);
        const samples=document.createElement('small');
        samples.className='samples';
        samples.textContent=values.map(signed).join(' ').replace(/^((?:\S+ ){3}\S+) /,'$1\n');
        b.append(samples);
        b.title='ABC'[i]+' / First pulse '+label+' ('+(i+1)+')';
        const w=80/values.length;
        values.forEach((v,j)=>{
          ctx.fillStyle=v<0?'#ff9f57':'#65ffdc';ctx.fillRect(3+j*w,18,w-2,v===0?1:-(d.mixed?1.4:2)*v);
        });
        if(d.open&&i===d.bad)b.className='hit';
      });
      const next=d.windows[(d.zoom+1)%d.windows.length];
      const tools=row();
      option(tools,3,'Window: '+width+' &nbsp; &rarr; &nbsp; '+next);
      if(d.mixed){
        const b=option(tools,4,d.filter?'Raw signal':'Filter sentry');
        b.onclick=()=>sensor(d);b.title=b.textContent+' (E)';
        describe('Sentry '+signed(d.bias)+' on '+'ABC'[d.rotor]+(d.filter?' / Removed':' / Subtract it first'),'stationNote');
      }
    }else if(d.rest){
      const n=d.j*4+d.rest;
      describe(d.more?n+' = 4 x '+d.j+' + '+d.rest+' / Change after 3 doors?':
        'Odd start / Remainder '+d.rest+' after dividing by 4');
      const r=row();
      (d.more?d.options.map(signed):['Lower','Higher']).forEach((x,i)=>option(r,i,'AB'[i]+' / '+x));
      if(!d.message)describe(d.more?'Even: halve. Odd: triple and add 1.':'Where after 3 doors?','response');
    }else if(d.type==='collatz'){
      const countType=d.parity?'odd':'even';
      describe(d.mixed?'Charge '+d.limit+' coils. Count steps from '+countType+' numbers.':
        (d.relay?d.relay.name+' / ':'')+(d.peak?'Reach '+d.limit+' energy':'Power '+d.limit+' steps')+' before the route ends');
      if(d.run)describe('Door '+d.seen+' / '+(d.mixed?'Coils ':d.peak?'Peak ':'Steps ')+charge(d,d.paths[d.choice],d.seen));
      const r=row();
      d.paths.forEach((seq,i)=>{
        const count=Math.min(seq.length-1,d.seen??d.preview);
        const filled=charge(d,seq,count);
        const label=d.mixed?'At '+seq[count]+' / '+filled+(filled===1?' coil':' coils'):count?'Energy '+seq[count]:'Even / 2, odd x 3 + 1';
        const b=option(r,i,'Door '+seq[0]+'<small>'+label+'</small>');
        if(d.choice===i)b.className='picked';
        if(d.open&&i===d.answer)b.className='hit';
      });
      if(!d.run&&!d.open)option(row(),2,d.preview?'Next step / '+d.preview:'Preview a step');
    }else if(d.signals){
      describe('Sensor accuracy '+(d.dud?'50':'75')+'% / Found A '+sightings[0]+' : B '+sightings[1]);
      if(Number.isFinite(d.scans))describe(d.scans?'Drone closing / '+d.scans+' scans left':'Drone here! Pick a room.');
      const r=row(),prob=confidence(d);
      [1-prob,prob].forEach((v,i)=>{
        const pct=v>.999?'&gt;99.9':v<.001?'&lt;0.1':(100*v).toFixed(1);
        const b=option(r,i,'AB'[i]+'  '+pct+'%<canvas width="34" height="32"></canvas>');
        const ctx=px.use(b.querySelector('canvas'));
        ctx.globalAlpha=d.landed===i?1:.25+.65*v;ctx.drawImage(px.spirit,0,0);
        b.disabled=d.open||d.dud||!d.signals.length;
        if(i===d.landed)b.className='hit';
      });
      const tools=row();
      if(d.scans)option(tools,2,'Scan'+(d.signals.length?' / '+d.signals.slice(-9).join(' '):''));
      if(d.dud&&d.signals.length)option(tools,3,'Swap sensor');
    }else if(d.type==='ghost'){
      const odds=d.level<5||d.choice!==undefined;
      describe(odds?'Predict the next sighting':'Past sightings / Predict the next one');
      const r=row();
      d.weights.forEach((w,i)=>{
        const b=option(r,i,'ABC'[i]+(odds?' '+w+'%':'')+'<canvas width="34" height="32"></canvas><small>'+d.counts[i]+' seen</small>');
        const ctx=px.use(b.querySelector('canvas'));
        ctx.globalAlpha=d.landed===i?1:.38;
        ctx.drawImage(px.spirit,0,0);
        const bar=document.createElement('div');bar.className='hits';b.append(bar);
        const total=d.counts.reduce((a,b)=>a+b,0);
        bar.innerHTML='<div style="width:'+100*d.counts[i]/Math.max(1,total)+'%"></div>';
        if(i===d.choice)b.className='picked';
        if(i===d.landed)b.className='hit';
      });
      if(!odds)option(row(),3,'Sample 12 more');
    }
    if(machinery.live(d)){
      if(!d.mixed)describe(d.ports?'Move to a switch. Fire or slash.':'Pick a station, then use the gun or sword.','stationNote');
    }
    if(d.message)describe(d.message,'response').setAttribute('role','status');
    if(focus!=null)(panel.querySelector('[data-index="'+focus+'"]:enabled')||panel.querySelector('button:enabled'))?.focus({preventScroll:true});
  }
  function press(i,hit=false){
    if(panel.hidden||device.open||device.run||device.materialized)return;
    if(!panel.querySelector('[data-index="'+i+'"]:enabled'))return;
    const d=device;
    d.message='';
    d.error=false;
    if(machinery.live(d)&&i<(d.ports?2:3)&&!hit){
      machinery.select(d,i);paint();return;
    }
    if(d.retryPair){
      d.retryPair=false;deal(d,Math.random);
    }else if(d.type==='mist')vapor.press(d,i);
    else if(d.extra){
      encounters.press(d,i);
      if(d.error)d.guard=true;
    }
    else if(d.type==='turret'){
      if(!d.photo&&i===1){
        d.pending=false;d.photo=[0,1/3,2/3].map(t=>d.dir*turn(d,t));
        paint();return;
      }
      if(d.photo){d.choice=i;d.moves++;}
      else d.sampleBlade=i===2;
      notify(d);return;
    }else if(d.type==='closing'){
      if(i===2)d.tick=d.tick%5+1;
      else if(d.tick===1)d.message='Both gaps match. Watch one more tick.';
      else{
        d.beam=gaps(d)[i]>0;d.error=!d.beam;
        d.message=d.beam?'A tenth of the last gap remains.':'That door lost 90 units per tick.';
      }
    }else if(d.type==='rune'){
      d.moves++;
      if(i===2){d.face=0;d.cast=[];}
      else{
        d.face=(i?spinAt(d):tip)[d.face];
        d.cast.push(i);
        if(d.cast.length===d.hand.length){
          d.open=d.face===d.goal;
          d.message=d.cast.map(s=>s?'Spin':'Tip').join(' > ')+' = '+faces[d.face]+(d.open?'':' / Reset');
          d.error=!d.open;
        }
      }
    }else if(d.record){
      if(!d.samples){
        // Only the integrals at the chosen resolution survive this cycle.
        const b=d.amplitude*d.sign;
        d.samples=[0,1,2].map(n=>i!==2?Array(2**i).fill(0):
          n===d.bad?[b,-b,-b,b]:n===(d.bad+1)%3?[-b,b,b,-b]:[0,0,0,0]);
        if(i!==2)d.message='Totals cancel. Record a finer cycle.';
      }else if(i===3)d.samples=null;
      else if(d.samples[0].length<4)d.message='No signal left. Record again.';
      else{
        d.open=i===d.bad;d.error=!d.open;
        d.message=d.open?'Opposite pulses balanced.':'Check the sign of the first reading.';
      }
      if(d.error)d.wrong=true;
    }else if(d.type==='engine'){
      const w=d.windows[d.zoom];
      if(i===3){
        d.zoom=(d.zoom+1)%d.windows.length;
        if(d.mixed)d.rotor=(d.rotor+1)%3;
      }
      else if(w>d.width)d.message='Opposite pulses cancel. Try shorter windows.';
      else if(w<d.width)d.message='The pulse survives a wider window.';
      else{
        d.open=d.bad===i;
        d.message=d.open?'Generator '+'ABC'[i]+' discharged at width '+w+'.':'Check the sign of the first eight-unit change.';
      }
      d.error=i!==3&&!d.open;
      if(d.error)d.wrong=true;
    }else if(d.rest){
      d.struck=i;d.struckAt=clock;
      if(!d.more){
        d.more=i===Number(d.delta>0);
        d.error=!d.more;
        if(!d.more)d.message=d.rest===1?'Try 5, 16, 8, 4.':'Try 3, 10, 5, 16.';
      }else{
        d.open=d.options[i]===d.delta;d.error=!d.open;
        d.message=path(d.j*4+d.rest).slice(0,4).join(' > ');
      }
    }else if(d.type==='collatz'){
      if(i===2)d.preview=(d.preview+1)%(Math.max(...d.paths.map(a=>a.length)));
      else{d.choice=i;d.seen=0;d.run=.001;}
    }else if(d.signals){
      if(i===3){
        d.dud=false;d.signals=[];
      }else if(i===2){
        const reading=Math.random()<(d.dud ? .5 : .75)?d.hidden:1-d.hidden;
        d.signals.push('AB'[reading]);
        if(!d.dud){d.scans--;d.votes+=2*reading-1;}
        else d.message='Random echoes. Still 50/50.';
      }else{
        d.choice=i;d.landed=d.hidden;sightings[d.hidden]++;
        const best=d.votes===0||i===Number(d.votes>0);
        d.open=i===d.hidden||best;
        d.guard=d.error=!d.open;
        d.message=(i===d.hidden?'Found it!':best?'Good odds, unlucky!':'Miss!')+' Seen at '+'AB'[d.hidden];
      }
    }else if(d.type==='ghost'){
      if(i===3){observe(d,Math.random);paint();notify(d);return;}
      d.moves++;
      d.choice=i;d.landed=roll(d.weights,Math.random());d.counts[d.landed]++;
      const match=d.landed===i;
      const best=d.weights[i]===Math.max(...d.weights);
      d.open=match||best||d.moves>=3;
      d.message=(match?'Direct hit':best?'Best odds':d.open?'Record complete':'Try again')+' / Seen at '+'ABC'[d.landed];
    }
    if(d.type==='ghost'&&d.open){d.open=false;d.materialized=true;}
    paint();notify(d);
  }
  function disarm(){
    if(!device?.guard)return;
    const d=device;
    d.guard=d.error=false;
    if(d.signals){
      d.open=true;d.message='Guard cleared / Seen at '+'AB'[d.landed];
    }else d.message='Guard cleared. Try again.';
    paint();notify(d);
  }
  function strike(sword){
    if(device.beam){
      device.beam=false;device.open=true;device.message='Signal through. Passage raised.';
      paint();notify(device);return;
    }
    if(device.bank){press(device.index,true);return;}
    if(device.materialized){
      device.materialized=false;device.open=true;
      paint();notify(device);return;
    }
    vapor.fire(device,sword);
    paint();
  }
  function step(dt,move){
    const d=device;
    if(!panel.hidden&&d?.type==='mist'&&!d.open){
      if(vapor.step(d,dt,move)){paint();if(d.open)notify(d);}
      return;
    }
    if(panel.hidden||!d.run)return;
    d.run+=dt;
    const n=Math.floor(d.run/.19);
    if(d.seen===n)return;
    d.seen=n;
    if(n>=d.paths[d.choice].length-1){
      d.run=0;d.open=d.stats[d.choice]>=d.limit;
      d.error=!d.open;
      d.retryPair=!d.open;
      d.message=d.paths.map((a,i)=>a[0]+': '+(d.mixed?d.stats[i]+' coils':(a.length-1)+' steps, peak '+Math.max(...a))).join(' / ');
      notify(d);
    }
    paint();
  }
  return {init,close,mount,press,disarm,strike,step,sample,turn,names,title,sensor,charge,spinAt,gaps,reset:()=>{history.clear();sightings.fill(0);}};
})();
