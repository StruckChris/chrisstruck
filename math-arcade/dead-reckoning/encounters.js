'use strict';
// The side vaults share controls with the generator banks.
const encounters=(()=>{
 const names={relay:'Rune relay',chambers:'Power transfer',heat:'Core regulator',bits:'Ghost tracks',
   flux:'Flux loop',jar:'Void canisters',rim:'Rim circuit',pulse:'Pulse trap',
   coils:'Twin rotors',cross:'Crossed signals',floor:'Gap lift'};
 // Deal every starter/finish pair before repeating one. The second deck
 // runs independently so the same pair can meet different machinery.
 let pairs=[],middles=[];
 function shuffle(xs,rand){
   for(let n=xs.length-1;n>0;n--){
     const i=Math.floor(rand()*(n+1));[xs[n],xs[i]]=[xs[i],xs[n]];
   }
   return xs;
 }
 // One overlap every third level, then every other. Keep each deck's
 // eight distinct pairs while reserving suitable rooms for these mechanics.
 function overlap(level){
   const offset=level-7;
   if(offset<0||offset<15&&offset%3||offset>=15&&(offset-15)%2)return;
   return ['turret','rune','engine','collatz'][(offset<15?offset/3:5+(offset-15)/2)%4];
 }
 function deck(gates,rand,level){
   const pool=shuffle(['blind','turret'].flatMap(a=>gates.map(b=>[a,b])),rand);
   const slots=Array.from({length:8},(_,i)=>overlap(level+i));
   const result=[];
   // Reserve the more constrained finishers before assigning the opener.
   for(const type of ['rune','engine','collatz','turret']){
     const slot=slots.indexOf(type);
     if(slot!==-1)result[slot]=pool.splice(pool.findIndex(pair=>pair.includes(type)),1)[0];
   }
   return slots.map((_,i)=>result[i]||pool.pop()).reverse();
 }
 function plan(level,rand){
   const intro=[['turret','rune'],['blind','ghost'],['turret','engine','collatz'],
     ['blind','closing','rune'],['turret','mist','engine']];
   if(level===1){pairs=[];middles=[];}
   if(level<=intro.length)return intro[level-1];
   const gates=['rune','engine','ghost','collatz'];
   if(!pairs.length)pairs=deck(gates,rand,level);
   const [first,last]=pairs.pop();
   if(!middles.length){
     // Interleave the smaller vaults with full corridor encounters.
     const side=shuffle(Object.keys(names),rand);
     const main=shuffle(['closing','mist','mist','link','link','link'],rand);
     middles=main.flatMap(k=>[...side.splice(0,2),k]);
   }
   let middle=middles.pop();
   if(middle==='link'){
     const options=gates.filter(g=>g!==last);
     middle=options[Math.floor(rand()*options.length)];
   }
   return [first,middle,last];
 }
 function init(type,rand){
   const d={extra:true,inspect:false,ports:type!=='flux',answer:Number(rand()<.5)};
   if(type==='bits'){
     // Each step chooses the left or right half of the remaining interval.
     // Keep only rounds with a clear contrast, not a statistical proof.
     d.tracks=[0,1].map(i=>{
       let bins,tries=0;
       do{
         bins=Array(8).fill(0);
         for(let j=0;j<128;j++){
           let x=0;
           for(let b=0;b<3;b++)x=2*x+Number(rand()<(i===d.answer ? .79 : .5));
           bins[x]++;
         }
       }while(++tries<10&&(i===d.answer?bins[7]<40:Math.max(...bins)>33));
       return bins;
     });
   }
   if(type==='flux'){d.cells=[0,1,0];d.answer=rand()<.5?0:2;}
   if(type==='rim')d.rim=d.answer?[2,-2,-2,2]:[0,0,0,0];
   if(type==='jar')d.values=d.answer?[1/169,1]:[1,1/169];
   if(type==='coils')d.power=d.answer?[2,1]:[1,2];
   if(type==='cross')d.label=d.answer?'Even':'Odd';
   return d;
 }
 function draw(d,{describe,row,option}){
   const seen=d.inspect;
   let q,choices,scan,clue,tip,good;
   switch(d.type){
     case 'relay':{
       // From North, a spin followed by its inverse returns North;
       // a tip to Base followed by a spin stays at Base.
       const pair=d.answer?'Spin + Tip':'Spin + Reverse';
       q=pair+' from North. Join matching ends, split different ends.';choices=['Join','Split'];
       scan='Cast both ways';clue=d.answer?'East then East / Base then Base':'East then North / West then North';
       tip='Compare the two final faces.';good=d.answer?'Different axes, different ends.':'Opposite turns undo each other.';break;
     }
     case 'chambers':
       q='Right cell charged. Isolate the source.';choices=['Left cell','Outside'];
       scan='Open both meters';clue=d.answer?'Left 4.29 → 4.29   Right 0.61 → 4.29':'Left 4.29 → 0.61   Right 0.61 → 4.29';
       good=d.answer?'An outside pulse raised the total.':'4.90 before and after. Pure transfer.';
       tip='Did the total rise?';break;
     case 'heat':
       q='Restore the core to 1. The signal looks redder.';choices=['Heat','Cool'];
       scan='Read onboard meter';clue=d.answer?'Core 1 → 1.10 / Received 1.99 → 0.54':'Core 1 → 0.88 / Received 1.99 → 0.43';
       tip='Use the core reading, not the distant one.';good='Receding shifts the received color.';break;
     case 'bits':
       q='Trap the ghost on the right-biased track.';choices=['Track A','Track B'];scan='Scatter 128 tracks';
       clue='Each landing takes three left or right turns.';
       tip='Look for a pileup on the right.';good='Biased turns pile up near one end.';break;
     case 'flux':{
       describe('Power '+(d.answer?'B + C':'A + B')+'. Shared wires go dark.');
       const r=row();
       d.cells.forEach((on,i)=>{
         const b=option(r,i,'<canvas width="50" height="32"></canvas>'+'ABC'[i]);
         const c=b.firstChild.getContext('2d');
         c.fillStyle=on?'#144956':'#16213a';c.fillRect(0,0,50,32);
         c.fillStyle='#73ffdb';
         if(on){c.fillRect(0,0,50,3);c.fillRect(0,29,50,3);}
         if(on&&!d.cells[i-1])c.fillRect(0,0,3,32);
         if(on&&!d.cells[i+1])c.fillRect(47,0,3,32);
       });
       const edges=d.cells.reduce((a,v,i)=>a+v*(4-2*(d.cells[i-1]||0)),0);
       describe(edges+' lit edges / '+edges*7.5+' units');return;
     }
     case 'jar':
       q='Vent the dust. Seal the vacuum tank.';choices=['Seal A','Seal B'];scan='Expand both ×169';
       clue=d.values.map((v,i)=>'AB'[i]+': '+(v===1?'1':'1/169')).join('   /   ');
       tip='Dust thins out as the tank grows.';good='The vacuum density stayed fixed.';break;
     case 'rim':
       q='Total 0. Bypass a dead rim, invert opposing flows.';choices=['Bypass','Invert'];scan='Scan four sides';
       clue=d.rim.map(v=>v>0?'+'+v:v).join('   /   ');tip='Check each side for a nonzero reading.';
       good=d.answer?'Opposite readings hid the signal.':'Every side is quiet.';break;
     case 'pulse':
       q='Average 1.22. Arm the trap at the first hit.';choices=d.answer?['1.22','9.75']:['9.75','1.22'];
       scan='Read pulse log';clue='88.2% misses / First hit level ≈ 9.75';
       tip='Misses bring the average down.';good='The average includes zeros and higher hits.';break;
     case 'coils':
       q='Brake the slower rotor. Speed = power × power.';choices=['Brake A','Brake B'];scan='Test rotors';
       clue=d.power.map((p,i)=>'AB'[i]+': power '+p+' / '+p*p+' turns').join('   ');
       tip='Double power means four times the speed.';good='Slip past the slower barrel.';break;
     case 'cross':
       q='Route '+d.label+' to its rail after the switch.';choices=['Low rail','High rail'];scan='Trace both signals';
       clue='25/32: Odd above Even. 26/32: Even above Odd.';
       tip='The signals traded places.';good='Same signal, different rank.';break;
     case 'floor':
       q='Match the level-to-vacuum gap. Extend if it grew.';choices=['Hold','Extend'];scan='Check the vacuum';
       clue='Level −0.00031 / Vacuum '+(d.answer?'−0.00096':'−0.00031');
       tip='Subtract the change of vacuum.';good=d.answer?'The floor fell farther. Gap +0.00065.':'The floor fell equally. No change.';break;
   }
   d.tip=tip;d.good=good;
   describe(q);
   if(!seen){option(row(),2,scan);return;}
   d.labels=choices;
   if(d.type!=='bits')describe(clue);
   // Show both readings simultaneously. The color of a signal follows its
   // identity through a crossing, rather than its current rank.
   const levels={
     chambers:[[.88,d.answer ? .88:.12],[.12,.88]],
     heat:[[.5,d.answer ? .55:.44],[.99,d.answer ? .27:.215]],
     cross:[[.85,.15],[.15,.85]],
     floor:[[.94,.68],[.32,d.answer?-.48:.06]],
     jar:d.values?.map(v=>[1,v]),
     coils:d.power?.map(p=>[p/4,p*p/4]),

   }[d.type];
   if(levels){
     const strip=document.createElement('canvas');
     strip.width=142;strip.height=30;strip.style.margin='4px auto 0';
     strip.setAttribute('aria-hidden','true');
     const c=strip.getContext('2d');
     c.fillStyle='#080e26';c.fillRect(0,0,142,30);
     for(const [i,[a,b]] of levels.entries()){
       const h=v=>Math.round(d.type==='floor'?18-14*v:25-20*v);
       c.fillStyle=i?'#ffba5f':'#73f9ec';
       for(let j=0;j<=112;j++)c.fillRect(j+14,h(a+(b-a)*j/112),2,2);
       c.font='bold 9px monospace';
       const label=({chambers:'LR',heat:'CR',cross:'OE',floor:'LV'})[d.type]||'AB';
       c.fillText(label[i],2,11+i*14);
       c.fillRect(12,h(a)-2,6,6);c.fillRect(124,h(b)-2,6,6);
     }
     document.getElementById('device').append(strip);
   }
   const r=row();
   choices.forEach((x,i)=>{
     const b=option(r,i,['bits','jar','coils'].includes(d.type)?x:'AB'[i]+' / '+x);
     if(d.type==='bits'){
       const c=document.createElement('canvas');c.width=80;c.height=34;b.append(c);
       const ctx=c.getContext('2d');ctx.fillStyle='#78fadd';
       d.tracks[i].forEach((v,j)=>{const h=Math.ceil(v*.38);ctx.fillRect(j*10,34-h,8,h);});
       b.append('Left '+d.tracks[i].slice(0,4).reduce((a,b)=>a+b)+' / Right '+d.tracks[i].slice(4).reduce((a,b)=>a+b));
     }
   });
 }
 function press(d,i){
   if(d.type==='flux'){
     d.cells[i]^=1;
     d.open=d.cells[1]&&d.cells[d.answer]&&!d.cells[2-d.answer];
     if(d.open)d.message='Six lit edges. The middle link cancels.';
   }else if(i===2){d.inspect=true;d.scannedAt=clock;}
   else{
     d.open=i===d.answer;d.error=!d.open;d.message=d.open?d.good:d.tip;
     d.struck=i;d.struckAt=clock;
   }
 }
 return {names,plan,overlap,init,draw,press};
})();
