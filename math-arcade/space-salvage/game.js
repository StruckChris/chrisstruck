'use strict';
window.cartridge=(()=>{
 const guide=[
   'Match the tug to the container. Set mass until the mint hook lines up with the gold marker. Turn the cargo and check again, then reel it in.',
   'A dot treats all the cargo as one lump at the center. Twins puts equal weights at the ends. A dot can fit one view exactly but miss after a quarter turn. Try the other model if the mass seems to change. A question mark hides one angle until the lift. If it slips, you get to inspect that angle too.',
   'Bent frames have a third pod at one side. Switch between Dot, Twins and Elbow. For three equal pods the balance point lies one third of the way along the side arm. Choose the hook that lines up with it, or the cargo tilts on the lift. The meter adds the projected pulls from the modeled weights. A weight twice as far away pulls one quarter as hard. This two-weight toy uses its own distances, not the measured biases of the five-block study.',
   'Diagonal salvage has two mirror layouts. The first two views agree. Use Test turn to compare them at 45 degrees. A sealed crate has twice the weight at one end; put the hook one third of the way toward it. A loose pod slides to the opposite end on the diagonal turn. Set the hook for the final lift.'
 ];
 const labels=['Broadside','End-on','Diagonal'];
 function pull(mass,pair,pose,d,side){
   if(!pair)return mass;
   const cos=[0,1,Math.SQRT1_2][pose];
   // Projection along the line to the center, in units of center distance.
   const endPull=[-d,d].reduce((f,x)=>f+(1+x*cos)/(1+2*x*cos+x*x)**1.5,0);
   if(pair!==2)return mass*endPull/2;
   // Third pod is perpendicular to the bar. Its component toward the tug
   // changes on rotation, independently of the center-of-mass hook test.
   const projection=-side*d*Math.sqrt(1-cos*cos);
   return mass*(endPull+(1+projection)/(1+2*projection+d*d)**1.5)/3;
 }
 function contractPull(s,mass,model,pose){
   if(!s.job)return pull(mass,model,pose,s.radius,s.side);
   const angle=[Math.PI/2,0,Math.PI/4][pose];
   const tilt=s.job==='Mirror'?model*Math.PI/4:0;
   const bias=s.job==='Mirror'?0:model*(s.job==='Slide'&&pose===2?-1:1)/3;
   return [-1,1].reduce((sum,k)=>{
     const projection=k*s.radius*Math.cos(angle+tilt);
     return sum+mass*(1+k*bias)/2*(1+projection)/(1+2*projection+s.radius**2)**1.5;
   },0);
 }
 function modelName(s){
   if(s.job==='Mirror')return s.model>0?'Tilt +45':'Tilt -45';
   if(s.job)return s.model>0?'Heavy +':'Heavy -';
   return s.model===2?'Elbow':s.model?'Twins':'Dot';
 }
 function begin(s){
   s.pair=s.level===1?false:s.level===2||random(4)!==0;
   s.job=levelJob(s.level);
   s.elbow=!s.job&&s.level>=5&&s.level%2===1;
   s.side=random(2)?1:-1;s.hook=0;
   s.balance=s.elbow||s.job==='Crate'||s.job==='Slide';
   s.balanceSide=s.job==='Slide'?-s.side:s.side;
   if(s.elbow)s.pair=2;
   if(s.job)s.pair=s.side;
   s.mass=s.level===1?4:3+random(Math.min(6,s.level+1));
   s.radius=[.24,.30,.26,.22][(s.level-1)%4];
   s.poses=s.level<4?2:3;
   s.blind=s.level>1;s.visible=s.poses-Number(s.blind);
   s.spin=Math.PI/2;s.view=0;s.model=s.job?1:false;s.lift=2;
   s.readings=labels.map((_,i)=>contractPull(s,s.mass,s.pair,i));
   // Begin with a point estimate from one pose. It may mimic a different mass.
   s.fit=s.readings[0];s.matches=0;s.checked=false;
   button(buttons,'minusMass','Decrease mass',icon('minus'),()=>change(s,-1));
   if(!s.job)button(buttons,'mass','Use the one-view fit','',()=>{s.model=false;s.lift=s.fit;sync(s);});
   button(buttons,'plusMass','Increase mass',icon('plus'),()=>change(s,1));
   button(buttons,'model','Change cargo layout','',()=>{
     s.model=s.job?-s.model:(Number(s.model)+1)%(s.elbow?3:2);sync(s);
   }).className='cyan';
   if(s.balance)button(buttons,'hook','Select the balance point','',()=>{
     s.hook=s.hook===1?-1:s.hook+1;sync(s);
   });
   if(s.poses===3)button(buttons,'testTurn','Check diagonal pull before lifting','Test turn',()=>{
     s.visible=3;s.blind=false;s.view=2;sync(s);
   });
   button(buttons,'rotate','Turn the cargo','Turn',()=>turn(s));
   button(buttons,'go','Reel in','Reel in',go);
   sync(s);
 }
 function levelJob(level){
   return level<6?null:({0:'Mirror',1:'Crate',2:'Slide'})[level%6];
 }
 function change(s,d){
   if(s.win||s.running)return;
   s.lift=clamp((d<0?Math.ceil(s.lift):Math.floor(s.lift))+d,1,10);
   sync(s);
 }
 function turn(s){
   if(s.running||s.win)return;
   s.view=(s.view+1)%s.visible;sync(s);
 }
 function error(s,i){return contractPull(s,s.lift,s.model,i)-s.readings[i];}
 function matches(s,i){return Math.abs(error(s,i))<.015;}
 function sync(s){
   s.matches=0;
   for(let i=0;i<s.visible;i++)if(matches(s,i))s.matches++;
   s.progress=0;s.failed=false;
   if($('mass'))$('mass').textContent='Fit · '+Number(s.lift.toFixed(2));
   $('model').textContent=modelName(s);
   if($('testTurn'))$('testTurn').hidden=!s.blind;
   if(s.balance)$('hook').textContent='Hook '+(s.hook===0?'0':s.hook>0?'+':'-');
   $('minusMass').disabled=s.lift<=1;$('plusMass').disabled=s.lift>=10;
   const v=s.view,miss=error(s,v);
   $('rotate').disabled=s.visible===1;
   const verdict=matches(s,v)?(s.matches===s.visible?(s.blind?'Test lift?':'Pull matched'):'Match! Try a turn'):miss<0?'Pull harder':'Ease off';
   const heading=s.job?s.job+' / '+labels[v]:labels[v];
   note(heading+'   /   Gold '+s.readings[v].toFixed(2)+'   /   Hook '+(s.readings[v]+miss).toFixed(2)+'   /   '+verdict);
   tone(270+s.lift*30,true);
 }
 function run(s){
   s.running=true;s.progress=0;s.failed=false;
   // A contract always lifts on the diagonal, including after a test.
   if(s.job&&!s.blind)s.view=2;
   for(const b of buttons.children)b.disabled=true;
   note('Checking the load...');tone(330,true);
 }
 function update(s,dt){
   if(s.running)s.progress=Math.min(1,s.progress+dt*.78);
   if(s.running&&s.blind&&s.progress>=.2&&s.matches===s.visible){
     s.blind=false;s.view=s.visible++;s.tested=true;
     if($('testTurn'))$('testTurn').hidden=true;
     if(matches(s,s.view))s.matches++;
     note(labels[s.view]+' / Gold '+s.readings[s.view].toFixed(2)+' / Hook '+(s.readings[s.view]+error(s,s.view)).toFixed(2));
   }
   const dest=[Math.PI/2,0,Math.PI/4][s.view];
   s.spin+=(dest-s.spin)*Math.min(1,dt*10);
   if(!s.running)return;
   if(s.progress>=.44&&s.matches<s.poses){
     const bad=labels.findIndex((_,i)=>i<s.visible&&!matches(s,i));
     const first=matches(s,0);
     s.view=bad;s.running=false;
     for(const b of buttons.children)b.disabled=false;
     sync(s);s.failed=true;tone(145);
     if(s.tested&&bad===s.poses-1)note(labels[bad]+' slipped / Gold '+s.readings[bad].toFixed(2)+' vs hook '+(s.readings[bad]+error(s,bad)).toFixed(2));
     else if(s.job)note('Check the '+labels[bad].toLowerCase()+' pull. Try the other layout.');
     else note(first?'It slipped on the turn! Try '+(s.model?'Dot':'Twins')+' and adjust the mass.':
       'Hook missed! Match the gold marker first.');
   }else if(s.progress>=.62&&s.balance&&s.hook!==s.balanceSide){
     s.running=false;
     for(const b of buttons.children)b.disabled=false;
     sync(s);s.failed=true;s.spin+=.45*(s.balanceSide-s.hook);
     note(s.elbow?'Load tipped! Move the hook toward the side pod.':
       s.job==='Slide'?'Load shifted! Hook opposite the original heavy end.':'Load tipped! Hook toward the heavy end.');tone(170);
   }else if(s.progress>=1){
     s.running=false;s.win=true;buttons.replaceChildren();
     button(buttons,'go','Next haul','Next haul',go);
     note((s.job?s.job+' delivered':'Cargo aboard!')+'   /   Mass '+s.mass+'   /   One-view dot fit '+s.fit.toFixed(2));
     tone(815,true);
   }
 }
 function draw(s,t,{W,top,bottom,c,sky,stars,dot,box,word,line,hash,star,ink,snow,gold,mint}){
   sky([[0,'#150e35'],[.62,'#522657'],[1,'#140e2b']]);stars(t);
   const by=top<-160?top*.52:-58;
   dot(-31,by,43,'#ffa261');dot(-29,by+2,42,'#db635d');dot(-21,by+8,36,'#913566');
   for(let j=0;j<16;j++){
     const y=hash(j)*66-33;
     box(-36+hash(j+2)*14,by+y,12+hash(j+4)*13,2,'#b94864');
   }
   for(let i=-100;i<101;i++){
     const y=by+12*Math.sqrt(1-(i/100)**2)-i*.25;
     box(-31+i,y,2,4,'#e57052');box(-31+i,y,2,1,'#ffdd83');
   }
   for(let i=0;i<W/20;i++){
     const x=((hash(i+6)*W+4*t)%W)-W/2,y=bottom*(.48+.5*hash(i)),a=3+hash(i+7)*13;
     dot(x,y,a,'#17132f');dot(x-1,y-1,a-1,'#644462');dot(x+1,y+1,a-2,'#372543');
     dot(x-3,y-2,a*.23,'#1e183a');
   }
   const pull=clamp((s.progress-.45)/.55,0,1),reach=clamp(s.progress/.45,0,1);
   const cy=-10+2*Math.sin(t*2),cx=87-126*pull;
   // Retro salvage tug and telescoping grapple.
   for(let i=-1;i<=1;i++){
     const len=20+4*Math.cos(15*t+i);
     box(-128-len,cy+i*9-4,len,7,'#369aff');box(-130-len*.68,cy+i*9-2,len,3,mint);
   }
   box(-132,cy-18,55,36,ink);box(-128,cy-16,51,30,'#b34334');
   box(-120,cy-24,32,41,ink);box(-118,cy-21,30,33,gold);
   box(-109,cy-18,23,18,ink);box(-106,cy-16,18,12,'#1689be');box(-106,cy-16,16,3,mint);
   box(-122,cy,53,13,ink);box(-120,cy+1,51,7,'#ff8b39');box(-116,cy+2,22,2,snow);
   for(let i=0;i<3;i++)box(-87+i*5,cy+1,3,5,ink);
   const offset=s.balance?s.hook*(s.elbow?10:26/3):0;
   const hx=offset*(s.elbow?-Math.sin(s.spin):Math.cos(s.spin));
   const hy=offset*(s.elbow?Math.cos(s.spin):Math.sin(s.spin));
   for(const k of [-1,1]){
     const end=-62+(cx+hx+62)*reach;
     const y=cy+k*18+hy*reach;
     line(-86,cy+k*10,-70,y,ink,6);line(-86,cy+k*10,-70,y,gold,3);
     line(-70,y,end,y,ink,6);line(-70,y,end,y,'#bec5d9',3);
     dot(end,y,5,ink);dot(end,y,3,mint);
     line(end,y,end+10,y-k*8,gold,3);
   }
   // A low-resolution truss built along the current cargo axis.
   const dx=Math.cos(s.spin),dy=Math.sin(s.spin),len=26;
   for(let i=-len;i<=len;i++){
     const x=cx+i*dx,y=cy+i*dy;
     dot(x,y,12,ink);dot(x,y,10,i%8===0?gold:'#ba6036');
   }
   for(const k of [-1,1]){
     const x=cx+len*dx*k,y=cy+len*dy*k;
     box(x-12,y-12,25,25,ink);box(x-10,y-10,21,21,'#ee8127');box(x-10,y-10,21,3,'#ffe794');
     box(x-8,y-6,17,13,'#974639');box(x-6,y-4,13,9,'#402142');
     if(s.job&&s.balance)word(k===1?'+':'-',x,y-3,1,snow);
     else if(s.model)star(x,y,4,mint);
   }
   if(s.elbow){
     const x=cx-30*dy*s.side,y=cy+30*dx*s.side;
     line(cx,cy,x,y,ink,10);line(cx,cy,x,y,gold,5);
     box(x-11,y-11,22,22,ink);box(x-9,y-9,18,18,'#b84f32');box(x-8,y-8,16,3,gold);
     word(s.side>0?'+':'-',x,y-3,1,snow);
   }
   dot(cx,cy,7,ink);dot(cx,cy,5,s.model?'#a95d32':mint);
   if(s.elbow){
     const x=cx-offset*dy,y=cy+offset*dx;
     dot(x,y,5,ink);dot(x,y,4,mint);dot(x,y,2,ink);
   }else if(s.job==='Mirror'){
     const a=s.spin+s.model*Math.PI/4;
     for(const k of [-18,18]){
       const x=cx+k*Math.cos(a),y=cy+k*Math.sin(a);
       line(cx,cy,x,y,mint,2);dot(x,y,5,ink);star(x,y,4,mint);
     }
   }else if(s.balance){
     const k=s.model*(s.job==='Slide'&&s.view===2?-1:1);
     const x=cx+26*dx*k,y=cy+26*dy*k;
     box(x-10,y-18,20,5,gold);box(x-10,y+14,20,5,gold);
     dot(cx+hx,cy+hy,6,ink);dot(cx+hx,cy+hy,4,mint);
   }
   box(-58,-48,106,22,ink);
   word(s.job?modelName(s)+' / M '+s.lift:s.model===2?'ELBOW':s.model?'TWIN CORES':'CENTER DOT',-5,-42,1,snow);
   for(let i=0;i<s.poses;i++){
     const x=(i-(s.poses-1)/2)*18;
     if(i>=s.visible){dot(x,13,7,ink);word('?',x,10,1,gold);continue;}
     dot(x,13,6,ink);dot(x,13,4,matches(s,i)?mint:'#794769');
     if(i===s.view)box(x-4,21,9,2,gold);
   }
   box(-140,39,280,30,ink);box(-130,52,260,4,'#495177');
   for(let i=0;i<=10;i++)box(-130+i*26,50,1,8,'#ad9fc9');
   const reading=s.readings[s.view],target=-130+260*reading/14;
   const actual=target+260*error(s,s.view)/14;
   dot(target,53,6,gold);dot(target,53,3,ink);
   box(actual-1,45,3,18,mint);box(actual-5,44,11,3,mint);
   if(s.win)for(let i=0;i<32;i++)star(hash(i)*300-150,((t*38+hash(i+2)*150)%145)-80,1,gold);
 }
 return {begin,guide,go:run,update,draw,key:(s,e)=>{
   if(e.code==='ArrowLeft'||e.code==='ArrowRight')change(s,e.code==='ArrowLeft'?-1:1);
   if(e.code==='ArrowUp')turn(s);
 }};
})();
