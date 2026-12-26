'use strict';
window.cartridge=(()=>{
 const guide=[
   'Route the turbo to the right car. Count in fours: a prime one past a multiple of four goes to Blue, three past goes to Red. Gold marks the next prime. The cars race the real numbers, even on a miss.',
   'Collect enough stars to clear the heat. No timer. Each correct call also fuels your gold racer. Tap Turbo when the dot is in the mint band to travel twice as far. This side race never changes the red or blue counts. Missed stars can be won back in a replay.',
   'Divisions opens the other tracks. Cup runs one heat per division and banks all your stars. History replays eight actual scoring steps starting at a tie in the full race. Each prediction is a bonus, never a penalty.',
   'In a photo finish, call the lead change before the race. A tie alone does not count. A good prediction earns one extra star, but a miss costs nothing.',
   'Records runs three races to 3,000,000. Blue scores up, Red down. Liouville gives Blue the numbers with an even count of prime factors, counting repeats. Möbius skips numbers with repeated factors. Each graph fits its own range. Look how often the lead changes!'
 ];
 const primes=[];
 for(let n=3;n<1000;n+=2)if(!primes.some(p=>n%p===0))primes.push(n);
 const labels=['Primes','Liouville','Möbius'];
 function factors(n){
   const list=[];
   for(let i=2;i*i<=n;i++)while(n%i===0){list.push(i);n/=i;}
   if(n>1)list.push(n);
   return list;
 }
 const team=(n,d)=>d?factors(n).length%2:Number(n%4===3);
 const eligible=[primes,Array.from({length:240},(_,i)=>i+2)];
 eligible.push(eligible[1].filter(n=>{const a=factors(n);return new Set(a).size===a.length;}));
 let totals;
 // Common integer cutoff. Count eligible steps only; skip ties when testing reversals.
 function records(){
   const end=3000000,signs=new Int8Array(end+1).fill(1),marked=new Uint8Array(end+1);
   const rows=['Primes','Liouville','Mobius'].map(name=>({name,n:0,y:0,last:0,ties:0,changes:0,path:[0]}));
   for(const row of rows)row.history=[];
   function step(w,v,i){
     // Sample actual eight-event stretches starting at ties, not artificial score resets.
     if(!w.y&&i>40&&w.history.length<16&&!w.clip)w.clip=[];
     if(w.clip){
       w.clip.push(i);
       if(w.clip.length===8){w.history.push(w.clip);w.clip=null;}
     }
     w.n++;w.y+=v;
     if(!w.y){w.ties++;return;}
     const next=Math.sign(w.y);
     if(w.last&&w.last!==next)w.changes++;
     w.last=next;
   }
   for(let i=1;i<=end;i++){
     if(i>1&&!marked[i]){
       if(i>2)step(rows[0],i%4===1?1:-1,i);
       for(let power=i;power<=end;power*=i){
         for(let j=power;j<=end;j+=power){
           marked[j]=power===i?Math.max(marked[j],1):2;
           signs[j]*=-1;
         }
       }
     }
     step(rows[1],signs[i],i);
     if(marked[i]!==2)step(rows[2],signs[i],i);
     if(i%10000===0)for(const row of rows)row.path.push(row.y);
   }
   return rows;
 }
 // The cars start tied in each heat. A reversal needs two distinct leaders.
 function photo(p,d=0){
   let margin=0,leader=0,changes=0,first=0,step=0;
   for(const prime of p){
     margin+=team(prime,d)?-1:1;step++;
     if(!margin)continue;
     if(leader&&leader!==Math.sign(margin)){changes++;first||=step;}
     leader=Math.sign(margin);
   }
   return {margin,changes,first};
 }
 function begin(s){
   if(s.level%3===0){
     const choices=[[],[]];
     for(let j=0;j<=primes.length-8;j++){
       const q=primes.slice(j,j+8),race=photo(q);
       if(Math.abs(race.margin)<=2)choices[Number(race.changes>0)].push(q);
     }
     const pool=choices[random(2)];
     s.queue=pool[random(pool.length)];s.photo=photo(s.queue);
     s.need=6;reset(s);return;
   }
   const n=Math.min(9,5+Math.floor(s.level/3));
   const i=s.level===1?0:random(Math.min(primes.length-n+1,s.level*5));
   s.queue=primes.slice(i,i+n);s.need=Math.ceil(.65*n);reset(s);
 }
 function heat(s,d,cup=null,archive=false){
   s.division=d;s.cup=cup;s.archive=archive;s.menu=false;
   if(archive){
     totals??=records();
     const clips=totals[d].history;
     s.queue=clips[random(clips.length)];
   }else{
     const pool=eligible[d],j=random(pool.length-7);
     s.queue=pool.slice(j,j+8);
   }
   s.photo=photo(s.queue,d);s.need=5;
   s.prediction=cup?d:random(3);reset(s);
 }
 function prediction(s,p){
   return s.prediction===1?p.margin===0:s.prediction===2?!!p.first&&p.first<=5:p.changes>0;
 }
 function menu(s){
   buttons.replaceChildren();s.menu=true;
   note('Pick a fresh heat / Cup banks stars across all three tracks');
   for(const [d,name] of labels.entries())button(buttons,'division'+d,name,name,()=>heat(s,d));
   button(buttons,'cup','Three-heat championship','Cup',()=>heat(s,0,[]));
   button(buttons,'history','Race from a historical tie','History',()=>{
     buttons.replaceChildren();note('From a real tie / Pick a division');
     labels.forEach((name,d)=>button(buttons,'past'+d,name,name,()=>heat(s,d,null,true)));
     button(buttons,'back','Back to current race','Back',()=>controls(s));
   });
   button(buttons,'back','Back to current race','Back',()=>controls(s));
 }
 function reset(s){
   s.bonus=false;s.hint=false;s.recorded=false;
      s.pick=null;s.fuel=0;s.runway=0;s.runner=0;s.beat=0;
   s.stars=0;s.at=0;s.score=[0,0];s.win=false;s.progress=0;s.feedback='';s.lastTeam=null;
   controls(s);
 }
 function controls(s){
   buttons.replaceChildren();
   s.menu=false;
   const d=s.division||0;
   const badge=(s.cup?'Cup '+(d+1)+'/3 / ':s.archive?'History / ':'')+labels[d];
   if(s.book){
     totals??=records();
     const row=totals[s.record];
     for(const [i,r] of totals.entries()){
       const b=button(buttons,'record'+i,r.name,r.name,()=>{s.record=i;controls(s);});
       b.className=s.record===i?'cyan':'';
     }
     button(buttons,'back','Back to race','Race',()=>{s.book=false;controls(s);});
     note('To 3,000,000  /  Blue '+(50+50*row.y/row.n).toFixed(4)+'%  /  '+row.changes+' lead changes');
     return;
   }
   if(s.photo&&s.pick===null){
     note(badge+' / '+['Will the lead change hands?','Will it end tied?','Lead swap in the first five?'][s.prediction||0]);
     for(const [i,label] of ['No','Yes'].entries())
       button(buttons,'pick'+i,label,label,()=>{s.pick=!!i;controls(s);tone(480,true);});
   }else if(s.at===s.queue.length){
     s.win=s.stars>=s.need&&!s.cup;
     const tally=s.photo?s.photo.changes+' swaps / '+s.stars+' stars'+(s.bonus?' (+1)':''):s.stars+' of '+s.at+' stars';
     note(tally+'   /   '+(s.win?'Heat clear!':'Need '+s.need+' stars'));
     if(s.cup){
       const bank=s.cup.concat(s.stars).reduce((a,b)=>a+b,0);
       note((d===2?'Cup final':badge)+' / '+s.stars+' stars / Total '+bank+' of 27');
       button(buttons,'nextHeat','Continue championship',d===2?'New cup':'Next heat',()=>d===2?heat(s,0,[]):heat(s,d+1,s.cup.concat(s.stars)));
     }else if(s.division!==undefined){
       button(buttons,'go','Another heat',s.win?'Play again':'Retry',()=>s.win?heat(s,d,null,s.archive):reset(s));
     }else{
       const label=s.win?'Next heat':'Retry';
       button(buttons,'go',label,label,go);
     }
   }else{
     const p=s.queue[s.at],reveal=s.hint||s.level<=2;
     const clue=!reveal?'':d?' = '+factors(p).join(' × '):' = 4 × '+Math.floor(p/4)+' + '+p%4;
     note((d?labels[d]+' / ':s.feedback?s.feedback+' / ':'')+p+clue+' / '+s.stars+' of '+s.need+' stars');
     for(const [i,name] of (d?['Even','Odd']:['Blue +1','Red +3']).entries()){
       button(buttons,'team'+i,name,name,()=>boost(s,i)).className=i?'red':'cyan';
     }
     if(!clue)button(buttons,'hint','Reveal the split','Hint',()=>{s.hint=true;controls(s);});
   }
      if(s.fuel){
     button(buttons,'turbo','Fire your gold racer','Turbo '+s.fuel,()=>{
       const good=Math.abs(Math.sin(s.beat))<=.32;
       s.runway=Math.min(s.need*2,s.runway+(good?2:1));s.fuel--;
       controls(s);tone(good?940:425,true);
       if(s.runway===s.need*2)note('Gold racer across! / Blue '+s.score[0]+' / Red '+s.score[1]);
     });
   }
   button(buttons,'book','View records','Records',()=>{s.record=0;s.book=true;controls(s);});
   button(buttons,'divisions','Choose a division or cup','Divisions',()=>menu(s));
 }
 function boost(s,i){
   if(s.menu||s.running||s.book||s.at>=s.queue.length||(s.photo&&s.pick===null))return;
   s.lastTeam=team(s.queue[s.at],s.division);s.hit=i===s.lastTeam;
   if(s.hit){s.stars++;s.fuel++;}
   s.running=true;s.progress=0;s.hint=false;
   for(const b of buttons.children)b.disabled=true;
   s.feedback=s.queue[s.at]+' → '+(s.lastTeam?'Red':'Blue');
   note((s.hit?'Star!  ':'Miss  ')+s.feedback);tone(s.hit?740:160,s.hit);
 }
 function update(s,dt){
      if(!s.book){
     s.beat+=dt*2.5;
     s.runner=Math.min(s.runway,s.runner+dt*5);
   }
   if(!s.running)return;
   s.progress=Math.min(1,s.progress+dt*1.65);
   if(s.progress===1){
     s.score[s.lastTeam]++;s.at++;s.running=false;s.progress=0;
     if(s.photo&&s.at===s.queue.length){
       s.bonus=s.pick===prediction(s,s.photo);
       if(s.bonus)s.stars++;
        if(s.cup&&s.division===2){
          const total=s.cup[0]+s.cup[1]+s.stars;
          league.clear(total,100*total/27,'prime-cup');
        }
     }
     controls(s);
   }
 }
 function draw(s,t,{W,top,bottom,word,sky,stars,mountain,hash,box,dot,star,line,ink,snow,gold,mint}){
   sky([[0,'#110e3e'],[.45,'#7d3279'],[.57,'#ff9269'],[1,'#260e36']]);stars(t);
   const sun=top<-160?top*.43:-48;
   dot(87,sun,34,'#fc9877');dot(87,sun-4,29,'#ffe39c');
   for(let j=0;j<6;j++)box(51,sun+j*5,73,1+j*.5,'#ed716d');
   mountain(-26,'#943763',1);
   for(let j=0;j<W/11+3;j++){
     const x=j*11-W/2-10,h=9+33*hash(j);
     box(x,-h-13,10,h,'#261541');box(x,-h-14,8,1,'#ff6c98');
     for(let k=0;k<h-5;k+=5)box(x+2,-h-11+k,5,2,k%3?'#644281':mint);
   }
   box(-W,-16,W*2,bottom+17,ink);
   for(let i=0;i<2;i++){
     const yy=8+i*46;
     box(-W,yy-20,2*W,40,i?'#3c2445':'#1e345a');
     box(-W,yy-21,2*W,2,i?'#ff9573':'#7acbff');
     for(let j=0;j<W/32+2;j++)box(j*32-W/2-(t*25+s.progress*32)%32,yy,16,1,'#9074a6');
   }
   if(s.book){
     const row=totals[s.record],max=Math.max(...row.path.map(Math.abs));
     box(-158,-70,316,141,ink);word(row.name,0,-63,2,gold);
     line(-150,0,150,0,'#9a91bd');
     row.path.slice(1).forEach((v,i)=>line(i-150,-row.path[i]/max*40,i-149,-v/max*40,v>0?mint:'#ff8375'));
     word(row.ties+' TIES     END '+sign(row.y),0,51,1,snow);return;
   }
   for(let j=0;j<11;j++)for(let k=0;k<3;k++)box(118+k*7,-13+j*8,7,8,(j+k)%2?snow:ink);
   for(let j=0;j<2;j++){
     const team=j?'#fd544b':'#317fee',light=j?'#ffbd76':'#84f9ff',shade=j?'#8b274c':'#3146a7';
     const active=s.running&&s.lastTeam===j,score=s.score[j]+(active?s.progress:0);
     const gap=score-(s.at+s.progress)/2;
     const x=-99+(s.at+s.progress)*194/s.queue.length+17*Math.tanh(gap*.8),y=8+46*j;
     for(let k=-1;k<=1;k++){
       const length=10+4*Math.sin(t*24+k)+(active?28:0);
       box(x-29-length,y+4*k-1,length,4,team);box(x-29-length*.8,y+4*k,length,2,light);
     }
     dot(x,y+13,35,'#090a22',.15);
     box(x-32,y-10,54,19,ink);box(x-23,y-17,30,8,ink);
     box(x-29,y-9,50,15,team);box(x+15,y-5,17,12,ink);box(x+16,y-4,15,8,team);
     box(x-18,y-15,24,8,light);box(x-15,y-13,16,7,'#1c2450');box(x-8,y-13,7,6,'#5774a2');
     box(x-29,y-8,42,3,light);box(x-29,y+2,55,4,shade);box(x+22,y-3,9,3,snow);
     box(x-33,y-16,5,9,ink);box(x-37,y-17,15,4,team);box(x-36,y-17,12,1,light);
     for(const off of [-18,17]){
       dot(x+off,y+6,9,ink);dot(x+off,y+6,5,light);dot(x+off,y+6,3,shade);
       box(x+off+3*Math.cos(t*13),y+5+3*Math.sin(t*13),2,2,snow);
     }
     word(s.division?(j?'O':'E'):(j?'+3':'+1'),x,y-5,1,snow);
     word(s.score[j],150,y-6,2,light);
     if(active&&s.hit)star(x+40,y-8,5,gold);
   }
      const rider=-135+s.runner*252/(2*s.need);
   box(-153,-34,302,15,ink);box(-146,-24,273,1,'#766890');
   box(117,-33,3,13,snow);box(rider-9,-30,19,6,gold);box(rider-4,-33,9,4,mint);
   for(const d of [-1,1])dot(rider+d*6,-24,3,'#473667');
   if(s.fuel&&!s.running){
     box(-40,-34,80,15,ink);box(-11,-32,23,11,'#218e74');
     star(34*Math.sin(s.beat),-27,4,mint);
   }
   if(s.photo&&s.pick!==null){
     const swaps=photo(s.queue.slice(0,s.at),s.division).changes;
     const call=['SWAP','TIE','EARLY SWAP'][s.prediction||0];
     box(-103,-88,206,18,ink);word(call+' '+(s.pick?'YES':'NO')+'   SWAPS '+swaps,0,-83,1,gold);
   }
   const gap=Math.min(48,302/s.queue.length);
   s.queue.forEach((p,i)=>{
     const x=(i-(s.queue.length-1)/2)*gap;
     box(x-gap/2+1,-65,gap-2,29,ink);box(x-gap/2+3,-63,gap-6,25,i===s.at?gold:'#342859');
     word(p,x,p>99?-54:-57,p>99?1:2,i===s.at?ink:i<s.at?'#9883a6':snow);
   });
 }
 return {begin,guide,update,draw,records,go:s=>{if(!s.book&&!s.menu&&s.at===s.queue.length){if(s.cup)document.getElementById('nextHeat').click();else reset(s);}},
   key:(s,e)=>{if(e.code==='ArrowLeft'||e.code==='ArrowRight')boost(s,Number(e.code==='ArrowRight'));}};
})();
