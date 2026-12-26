'use strict';
window.cartridge=(()=>{
 const guide=[
   'Ride through gold rings. At a fork, either ring counts. The mint path sends the next ring to the opposite height. A tap on the left lifts the wave one notch. The right lowers it. You can also tap the water at the height you want. There is time to change your mind.',
   'Set up before the current arrives. A ring without a late correction earns a clean star. Link two clean rings for a board spin. Mint forks pay a bonus. In Combos, paired rings share a little momentum from the last crest. The same 60% clears either route.',
   'The first coast pairs steepening and smoothing. In the bay the side current alternates, pushing you one lane up or down. On the swell, a new wave rolls in for each ring. Adjust its strength before the two currents meet.',
   'Replay lists the pushes in each stretch. A zero change can mean no motion or equal pushes in opposite directions. On the third coast the two currents meet just before each ring. Choose wave strength before they meet. At 1 they cancel. A strong wave lifts the crest; a weak one lowers it. This is an arcade balance, not a fluid solver.'
 ];
 const routes=['1D COAST','2D BAY','3D SWELL'];
 function begin(s){
   s.zone=(s.level-1)%3;
   s.names=[['Steepen','Smooth'],['Inflow','Outflow'],['Stretch','Loss']][s.zone];
   s.speed=Math.min(74,48+2*(s.level-1));
   s.rings=[];s.combo=s.level%4===0;
   for(let j=0;j<5+Math.min(3,Math.floor(s.level/4));j++){
     const rail=s.level===1?[0,2,0,-2,1][j]:random(5)-2;
     const fork=s.level>=4&&j%3===1;
     const h=fork?24:rail*12;
     s.rings.push({base:h,fork});
   }
   s.need=Math.ceil(s.rings.length*.6);reset(s);
 }
 function reset(s){
   s.win=false;s.running=false;s.dist=0;s.height=0;s.display=0;s.count=0;s.at=0;s.left=0;s.right=0;s.log=[];
   s.points=s.streak=s.clean=s.carry=0;s.trick=-1;s.trimmed=false;
   let x=132;
   s.rings.forEach((ring,j)=>{
     ring.close=s.combo&&j%3===1;
     if(j)x+=ring.close?62:116;
     ring.h=ring.base;ring.x=x;
   });
   s.strength=1;s.pair=null;s.wave=0;s.tick=0;s.finished=false;s.replay=false;s.elapsed=0;
   buttons.replaceChildren();
   for(const [i,name] of s.names.entries()){
     button(buttons,'push'+i,name,icon(i?'down':'up')+name,()=>push(s,i)).className=i?'red':'cyan';
   }
   if(s.zone===2){
     const wave=button(buttons,'wave','Adjust wave strength','Wave ×1',()=>{
       s.strength=s.strength===1?1.5:s.strength===1.5 ? .65 : 1;
       wave.textContent='Wave ×'+s.strength;
       tone(360*s.strength,true);
     });
   }
   button(buttons,'combos','Switch ring spacing',s.combo?'Space out':'Combos',()=>{s.combo=!s.combo;reset(s);});
   button(buttons,'go','Start ride','Ride',go);
   note('Catch '+s.need+' rings   /   '+s.names[0]+' lifts   /   '+s.names[1]+' lowers');
 }
 function run(s){
   if(s.finished){reset(s);return;}
   $('combos').style.display='none';
   s.running=true;$('go').hidden=true;$('go').style.display='none';
 }
 function push(s,i){
   if(s.finished)return;
   if(!s.running)run(s);
   const v=clamp(s.height+(i?-12:12),-36,36);
   if(s.tick>s.at&&v!==s.height)s.trimmed=true;
   shift(s,v-s.height);tone(435+v*6,true);
 }
 function shift(s,v){
   if(v>0)s.left+=v;else s.right+=v;
   s.height+=v;
 }
 function tap(s,e){
   if(s.finished)return;
   const a=stage.getBoundingClientRect(),m=stage.getContext('2d').getTransform();
   const y=(e.clientY-a.top)*stage.height/a.height-m.f;
   if(!s.running)run(s);
   const to=clamp(Math.round((7-y)/12)*12,-36,36);
   if(s.tick>s.at&&to!==s.height)s.trimmed=true;
   shift(s,to-s.height);
 }
 function report(s){
   const row=s.log[s.review];
   const net=Number((row.up+row.down).toFixed(2));
   note('Ring '+(s.review+1)+' / '+s.names[0]+' '+sign(+row.up.toFixed(2))+' / '+s.names[1]+' '+Number(row.down.toFixed(2))+
     ' / '+(net?'Net '+sign(net):row.up?'Balanced':'Quiet'));
 }
 function finish(s){
   s.finished=true;s.running=false;s.win=s.count>=s.need;s.review=0;
   league.record('tidal-score',s.points);
   tone(s.win?770:185,s.win);buttons.replaceChildren();
   button(buttons,'replay','Show next ring balance','Replay',()=>{
     if(s.replay)s.review=(s.review+1)%s.log.length;
     s.replay=true;report(s);
   });
   const label=s.win?'Next coast':'Retry';
   button(buttons,'go',label,label,go);
   note(s.count+' / '+s.rings.length+(s.win?' clear!':' / Need '+s.need)+' / Clean '+s.clean+' / Score '+s.points);
 }
 // Preserve the original 60 Hz response over any fraction of a frame.
 function advanceTo(s,x){
   const seconds=(x-s.dist)/s.speed;
   s.display=s.height+(s.display-s.height)*Math.pow(1-16/60,60*seconds);
   s.dist=x;
 }
 function update(s,dt){
   if(!s.running)return;
   s.elapsed+=dt;
   const end=s.dist+dt*s.speed;
   // The signed ledger counts only accepted pushes, including the background tide.
   const ring=s.rings[s.at];
   if(!ring){s.dist=end;if(s.dist>s.rings.at(-1).x+22)finish(s);return;}
   // The current arrives before the gate. Split the frame at both events
   // so the impulse and the score don't move with the display refresh rate.
   const impulse=ring.x-(ring.close?46:91);
   if(s.tick===s.at&&end>=impulse){
     advanceTo(s,impulse);
     if(ring.close)shift(s,clamp(s.height+s.carry,-36,36)-s.height);
     if(s.zone===1){
       const flow=s.at%2?-12:12;
       shift(s,clamp(s.height+flow,-36,36)-s.height);
     }
     else if(s.zone===2){
       const a=s.strength;
       const rise=10*a**3,loss=10*a*a;
       s.pair={rise,loss,at:s.elapsed};
       // Each swell is an incoming condition. The player can trim the next
       // one as soon as this impulse lands, including while passing the ring.
       s.strength=[1,1.5,.65,1.5][(s.at+1)%4];
       $('wave').textContent='Wave ×'+s.strength;
       s.left+=rise;s.right-=loss;s.height+=rise-loss;
       shift(s,clamp(s.height,-36,36)-s.height);
     }
     s.tick++;
   }
   if(end>=ring.x){
     advanceTo(s,ring.x);
     const alternate=ring.fork&&Math.abs(s.display+ring.h)<10;
     const hit=alternate||Math.abs(s.display-ring.h)<10;
      if(alternate){
        ring.h*=-1;
        const next=s.rings[s.at+1];if(next)next.h*=-1;
      }
     const clean=hit&&!s.trimmed;
     s.streak=clean?s.streak+1:0;
     if(hit){
       s.count++;s.points+=10+(alternate?5:0)+(clean?5:0);
       if(clean)s.clean++;
       if(s.streak>=2){s.trick=s.elapsed;s.points+=10;}
     }
     tone(hit?(s.streak>1?1120:800):160,hit);
     // Carry only the net vertical change, not both opposing impulses.
     s.carry=clamp((s.left+s.right)*.28,-4,4);
     s.log.push({hit,clean,up:s.left,down:s.right,h:s.display});
     s.left=0;s.right=0;s.trimmed=false;s.at++;
   }
   advanceTo(s,end);
   note(s.count+' / '+s.need+' rings · '+s.points+' pts · '+(s.tick>s.at&&!s.trimmed?'Gliding':s.streak?'Clean ×'+s.streak:'Trim')+' · '+sign(+s.left.toFixed(1))+' / '+Number(s.right.toFixed(1)));
 }
 function draw(s,t,{W,top,bottom,word,sky,box,line,dot,hash,star,tau,snow,gold,mint,ink}){
   sky([[0,'#38488d'],[.39,['#ef7493','#64ccdc','#a482cf'][s.zone]],[.58,'#ffca80'],[1,'#153675']]);
   const sy=top<-160 ? .49*top:-46;
   dot(93,sy,32,'#ffbc70');dot(93,sy-2,28,'#fff4ae');
   for(let i=0;i<6;i++)box(59,sy+7+4*i,68,1+.32*i,'#ffa672');
   for(let i=0;i<13;i++){
     const x=(hash(i)*W+t*3)%W-W/2,y=top+hash(i+7)*(-top-18);
     dot(x,y,22,'#ffe0c6',.15);dot(x+8,y-2,12,'#fff3cc',.36);
   }
   for(let i=-3;i<=3;i++){
     const x=i*108-(s.dist*.12)%108,y=23-hash(i+11)*30;
     dot(x,y+17,60,'#475689',.42);dot(x+8,y+20,48,'#3a365f',.4);
     line(x,y+5,x+6,y-22,ink,3);
     for(let j=-1;j<=1;j+=2)for(let k=0;k<3;k++){
       for(let p=0;p<16;p++)box(x+6+j*p,y-22-(k+1)*Math.sin(p*.21)*3+k*2,3,3,'#155165');
     }
   }
   box(-W,29,W*2,bottom,'#1476a2');
   const y=7-s.display;
   for(let i=0;i<W+2;i+=2){
     const x=i-W/2;
     const wave=Math.exp(-(((x+89)/66)**2));
     const h=47+6*Math.sin(.06*x+2*t)+(y-31)*wave;
     box(x,h,2,bottom-h+1,'#10387a');box(x,h,2,15,'#1366a4');
     box(x,h,2,7,'#1dbcbf');box(x,h-1,2,3,mint);
     if(i%8===0)box(x,h+12+hash(i)*7,4,1,'#52d9e2');
   }
   for(let j=0;j<W*.42;j++){
     const x=W/2-(hash(j)*W+22*t+s.dist)%W;
     box(x,60+hash(j+831)*bottom,5+hash(j)*16,1,j%4?'#1d5294':'#2b7cba');
   }
   for(const [i,o] of s.rings.entries()){
     const x=-89+o.x-s.dist,h=7-o.h;
     if(Math.abs(x)>W/2+20)continue;
           if(o.fork&&!s.log[i]){
        const alt=7+o.h;
        for(let j=0;j<52;j++){
          const a=j*tau/52;
          dot(x+Math.cos(a)*10,alt+Math.sin(a)*15,3,mint);
        }
        star(x,alt,3,mint);
        if(s.rings[i+1]){
          const dst=s.rings[i+1];
          for(let k=1;k<14;k++){
            const dx=(dst.x-o.x)*k/14;
            line(x+dx,alt+(7+dst.h-alt)*k/14,x+dx+2,alt+(7+dst.h-alt)*k/14,mint);
          }
        }
      }
      if(s.log[i]?.hit){
       for(let k=0;k<8;k++)star(x+16*Math.cos(k*tau/8),h+16*Math.sin(k*tau/8),1,gold);
       continue;
     }
     for(let j=0;j<52;j++){
       const a=j*tau/52,u=x+Math.cos(a)*10,v=h+Math.sin(a)*15;
       dot(u,v,4,ink);
     }
     for(let j=0;j<52;j++){
       const a=j*tau/52;
       dot(x+Math.cos(a)*10,h+Math.sin(a)*15,2,s.log[i]?'#ff736b':j>26?snow:gold);
     }
     star(x,h,3+Math.round(Math.sin(t*8)),gold);
   }
   // Red scarf, mirrored goggles and a rocket board riding the crest.
   const x=-89;
   for(let i=0;i<22;i++)box(x-26-hash(i)*42,y+14+Math.sin(i+8*t)*i*.46,3,2,i%2?snow:mint);
   dot(x,y+15,28,ink,.18);dot(x,y+14,25,'#ff6149',.11);
   const spin=clamp((s.elapsed-s.trick)/.65,0,1),lift=Math.sin(Math.PI*spin);
   const ax=27*Math.cos(tau*spin),ay=12*Math.sin(tau*spin);
   line(x-ax,y+13-ay,x+ax,y+13+ay,ink,5);
   line(x-ax,y+12-ay,x+ax,y+12+ay,gold,3);
   if(lift>0&&!s.finished){
     for(let j=0;j<7;j++)star(x+34*Math.cos(spin*tau+j*.4),y-10+26*Math.sin(spin*tau+j*.4),2,mint);
     word('SPIN +10',x+3,y+28,1,gold);
   }
   for(const d of [-1,1])line(x-4,y,x+d*11,y+10,ink,5);
   box(x-8,y-7,17,12,ink);box(x-6,y-6,13,9,'#ffa533');
   for(let i=0;i<28;i++)box(x-2-i,y-7+3*Math.sin(t*6+i*.22),2,4,i%6?'#ee3648':'#ff7659');
   dot(x,y-16,12,ink);dot(x,y-17,10,snow);
   box(x-5,y-21,17,10,ink);box(x-3,y-19,13,6,'#219ec3');box(x-2,y-19,8,2,mint);
   box(x-10,y-18,4,6,'#e94242');
   if(s.zone===1&&!s.finished&&s.tick<s.rings.length){
     const rising=s.tick%2===0;
     box(-46,-75,194,21,ink);
     word(rising?'NEXT CURRENT   +12':'NEXT CURRENT   -12',48,-68,1,rising?mint:'#ff9383');
   }
   if(s.zone===2&&!s.finished){
     const live=s.pair&&s.elapsed-s.pair.at<.65;
     const up=live?s.pair.rise:10*s.strength**3,down=live?s.pair.loss:10*s.strength**2;
     box(-46,-75,194,21,ink);
     word((live?'NOW ':'NEXT ')+sign(+up.toFixed(1))+'   '+sign(-Number(down.toFixed(1))),48,-70,1,snow);
     box(48-up*2,-60,up*2,3,mint);box(48,-60,down*2,3,'#ff736b');
   }
   box(-148,-72,90,15,ink);word(routes[s.zone],-103,-68,1,snow);
   if(s.replay){
     const row=s.log[s.review];
     box(-106,-44,212,85,ink);word('RING '+(s.review+1)+(row.clean?' CLEAN':''),0,-34,2,gold);
     for(let i=0;i<2;i++){
       const v=i?row.down:row.up;
       word(s.names[i],-68,-8+i*24,1,snow);
       box(-33,-11+i*24,126,12,'#2c3758');
       box(-33,-11+i*24,126*Math.abs(v)/Math.max(36,row.up,-row.down),12,i?'#ff736b':mint);
     }
   }
 }
 function key(s,e){
   if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(e.code)){
     e.preventDefault();push(s,Number(e.code==='KeyS'||e.code==='ArrowDown'));
   }
 }
 return {begin,guide,go:run,update,draw,tap,key};
})();
