'use strict';
window.cartridge=(()=>{
 const guide=[
   'Salvage the cargo on the right. Use − and + to move your mint pull marker onto the gold target. Reel in to grab it. A weak pull falls short. Too much pull sends the load spinning away.',
   'A fitting pull in one view can miss in another. Tap the load or use Turn to check another angle. Test turn reveals the hidden reading. Skip it and the winch checks it during the lift. Every angle must match. If the target sits between whole masses, try another layout.',
   'Dot places all the mass at the center. Twins splits it between the ends. Both use the same total mass. The tug measures the pull along its line of sight, so turning a long load can change the reading. These are model units, not the five-body study’s measured errors.',
   'Survey hauls: tap a height on the cargo or use the arrows to move a scan. The winch is set for 144 cm³. The two outlines show the lightest and heaviest cargo that fit the scans at a fixed density. Keep the whole range between the gold marks.',
   'The base measures 12 cm² exactly. Each scan reads 12 cm², with its stated uncertainty. Area can change by up to 0.5 cm² per cm. A scan covers the space above and below it. The base covers only the space above it.',
   'With three pods choose Elbow and move the hook toward the side pod. Mirror loads have two possible tilts. The diagonal view tells them apart. In Crate and Slide jobs, choose the heavy end and hook one third of the way toward it. Slide swaps ends on the diagonal. Balance for that final view.'
 ];
 const surveyEntry=new URLSearchParams(location.search).get('start')==='survey';
 const angles=[Math.PI/2,0,Math.PI/4];
 const number=v=>Number(v.toFixed(2));
 document.addEventListener('DOMContentLoaded',()=>{
   const first=document.querySelector('#rules .researchLink');
   if(!first)return;
   const geometry=first.cloneNode(false);
   geometry.hash='geometry';
   geometry.textContent='Interactive chart: Where to measure';
   geometry.setAttribute('aria-label',geometry.textContent+' (opens in a new tab)');
   first.after(geometry);
 });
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
   const angle=angles[pose];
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
   s.view=0;s.spin=angles[0];s.tries=0;s.hook=0;s.result='';
   s.survey=(s.level===1&&surveyEntry)||s.level%6===3;
   if(s.survey){
     // A chart visitor has already played the first survey before haul three.
     const variant=(Math.floor(s.level/6)+(surveyEntry&&s.level>1?1:0))%3;
     s.cuts=variant===2?[2,6]:[4];
     s.step=s.cuts.length===1?1:.2;
     s.allowance=variant===1?1.5:0;
     s.limit=[12.5,23,8][variant];
     s.selected=0;
     s.cuts.forEach((v,i)=>stepper(s,'cut'+i,'Scan '+(i?'B':'A'),i));
   }else{
     s.job=levelJob(s.level);
     s.elbow=!s.job&&s.level>=5&&s.level%2===1;
     s.side=random(2)?1:-1;
     s.balance=s.elbow||s.job==='Crate'||s.job==='Slide';
     s.balanceSide=s.job==='Slide'?-s.side:s.side;
     s.pair=s.job?s.side:s.elbow?2:s.level===1?0:s.level===2||random(4)!==0?1:0;
     s.mass=s.level===1?4:3+random(Math.min(6,s.level+1));
     s.radius=[.24,.30,.26,.22][(s.level-1)%4];
     s.poses=s.level===1?1:s.level<4?2:3;
     s.visible=Math.max(1,s.poses-1);
     s.model=s.job?1:0;
     s.readings=angles.map((_,i)=>contractPull(s,s.mass,s.pair,i));
     // The first view of haul two deliberately admits a false point fit.
     s.lift=s.level===2?s.readings[0]:2;
     stepper(s,'mass','Mass');
     if(s.poses>1){
       button(buttons,'model','Change cargo layout','',()=>{
         s.model=s.job?-s.model:(s.model+1)%(s.elbow?3:2);
         s.lift=Math.round(s.lift);sync(s);
       }).className='cyan';
       button(buttons,'rotate','Turn the cargo','',()=>turn(s));
     }
     if(s.balance)button(buttons,'hook','Move the hook','',()=>{
       s.hook=s.hook===1?-1:s.hook+1;sync(s);
     }).className='cyan';
   }
   button(buttons,'go','Reel in','Reel in',go);
   sync(s);
 }
 function levelJob(level){
   return level<6?null:({0:'Mirror',1:'Crate',2:'Slide'})[level%6];
 }
 function stepper(s,id,label,i){
   const group=document.createElement('div');
   group.className='bank';buttons.append(group);
   const down=s.survey?'down':'minus',up=s.survey?'up':'plus';
   button(group,'minus'+id,'Decrease '+label,icon(down),()=>change(s,-1,i)).className='step';
   group.insertAdjacentHTML('beforeend','<output><small>'+label+'</small><b id="'+id+'"></b></output>');
   button(group,'plus'+id,'Increase '+label,icon(up),()=>change(s,1,i)).className='step';
 }
 function setCut(s,i,value){
   s.selected=i;
   s.cuts[i]=number(clamp(Math.round(value/s.step)*s.step,0,12));
   sync(s);
 }
 function change(s,d,i=s.selected){
   if(s.win||s.running)return;
   if(s.survey)return setCut(s,i,s.cuts[i]+d*s.step);
   s.lift=clamp((d<0?Math.ceil(s.lift):Math.floor(s.lift))+d,1,10);
   sync(s);
 }
 function tap(s,e){
   if(s.win||s.running||!e.isPrimary)return;
   const rect=stage.getBoundingClientRect(),origin=stage.getContext('2d').getTransform();
   const x=(e.clientX-rect.left)*stage.width/rect.width-origin.e;
   const y=(e.clientY-rect.top)*stage.height/rect.height-origin.f-shipY(time);
   if(Math.abs(x-89)>43||Math.abs(y)>40)return;
   if(!s.survey){if(s.poses>1)turn(s);return;}
   const z=6-y/5;
   let i=s.selected;
   if(s.cuts.length===2&&Math.abs(s.cuts[1-i]-z)<Math.abs(s.cuts[i]-z))i=1-i;
   setCut(s,i,z);
 }
 function turn(s){
   if(s.running||s.win)return;
   if(s.survey){
     s.selected=(s.selected+1)%s.cuts.length;
   }else{
     s.view=(s.view+1)%s.poses;
     s.visible=Math.max(s.visible,s.view+1);
   }
   sync(s);
 }
 function error(s,i){return contractPull(s,s.lift,s.model,i)-s.readings[i];}
 function matches(s,i){return Math.abs(error(s,i))<.015;}
 function mismatch(s){return s.readings.findIndex((v,i)=>i<s.visible&&!matches(s,i))}
 function blind(s){return s.visible<s.poses}
 // At each height, the nearest useful measurement bounds the missing area.
 // The two possible profiles are 12 +/- this allowance (Paper 14, Section 4).
 function spread(s,z){
   return Math.min(.5*z,...s.cuts.map(h=>s.allowance+.5*Math.abs(z-h)));
 }
 function volumeError(s){
   // All bends are on the 0.1 cm grid: cuts are multiples of 0.2 cm
   // and the only noisy scan is at a whole height with a 1.5 cm² allowance.
   let sum=0;
   for(let j=0;j<120;j++)sum+=(spread(s,j/10)+spread(s,(j+1)/10))*.05;
   return Number(sum.toFixed(4));
 }
 function stepState(id,value,min,max){
   $(id).textContent=number(value);
   $('minus'+id).disabled=value<=min;
   $('plus'+id).disabled=value>=max;
 }
 function message(s,text){
   $('signal').dataset.status=s.result;
   stage.setAttribute('aria-label',s.survey?
     'Volume 144 plus or minus '+s.margin+' cubic centimeters. Allowed variation: '+s.limit+'.':
     labels[s.view]+'. Pull '+contractPull(s,s.lift,s.model,s.view).toFixed(2)+
     '. Target '+s.readings[s.view].toFixed(2)+'.');
   note(text);
 }
 function refreshControls(s){
   if(s.survey){
     s.cuts.forEach((v,i)=>{
       stepState('cut'+i,v,0,12);
       $('cut'+i).closest('.bank').classList.toggle('selected',i===s.selected);
     });
   }else{
     stepState('mass',s.lift,1,10);
     if($('model')){
       $('model').textContent='Layout: '+modelName(s);
       $('model').setAttribute('aria-label','Change layout: '+modelName(s));
       const test=blind(s)&&s.view+1===s.visible;
       $('rotate').textContent=test?'Test turn':'Turn';
       $('rotate').setAttribute('aria-label',test?'Test turn: reveal the hidden angle':'Turn the cargo');
     }
     if(s.balance){
       $('hook').textContent='Hook '+(s.hook===0?'0':s.hook>0?'+':'−');
       $('hook').setAttribute('aria-label','Move hook: '+(s.hook===0?'center':s.hook>0?'plus':'minus'));
     }
   }
 }
 function sync(s){
   s.result='';s.elapsed=0;s.testAt=0;s.issue='';
   refreshControls(s);
   if(s.survey){
     s.margin=volumeError(s);
     const precision=s.allowance?'Scan ±1.5 cm²':s.cuts.length===2?'Two scans':'Exact scan';
     message(s,precision+' · '+(s.margin<=s.limit?'Safe to reel in!':'Fit the bar between the gold marks.'));
   }else{
     const bad=mismatch(s);
     let cue;
     if(bad<0){
       cue=blind(s)?'Pull fits so far. Turn or risk a lift.':
         s.balance&&s.hook===0?'Pulls match. Move the hook off center.':'Pull matched. Reel in!';
     }else if(matches(s,s.view))cue=labels[bad]+' still misses. Check the layout.';
     else{
       const need=s.readings[s.view]/contractPull(s,1,s.model,s.view);
       const adjustable=Math.round(need)>=1&&Math.round(need)<=10&&
         Math.abs(contractPull(s,Math.round(need),s.model,s.view)-s.readings[s.view])<.015;
       cue=!adjustable?'No whole mass fits. Change the layout.':
         error(s,s.view)<0?'Too weak. Increase mass (+).':'Too strong. Decrease mass (−).';
     }
     message(s,cue);
   }
   tone(280+(s.survey?s.cuts[s.selected]:s.lift)*26,true);
 }
 function run(s){
   s.running=true;s.elapsed=0;s.tries++;s.result='';s.issue='';
   for(const b of buttons.querySelectorAll('button'))b.disabled=true;
   const bad=s.survey?-1:mismatch(s);
   s.reveal=!s.survey&&bad<0&&blind(s);
   if(bad>=0)s.view=bad;
   else if(!s.survey&&!s.reveal)s.view=s.poses-1;
   s.testAt=s.reveal?.98:.56;
   message(s,s.survey?'Checking both possible volumes…':s.reveal?'Turning the load…':'Grapple out!');tone(330,true);
 }
 function check(s){
   if(s.survey)return s.margin>s.limit?'unsafe':'';
   if(!matches(s,s.view))return error(s,s.view)<0?'short':'over';
   if(s.balance&&s.hook!==s.balanceSide)return 'tip';
   return '';
 }
 function failText(s){
   if(s.issue==='unsafe')return 'Lift blocked. Narrow the range to fit the gold band.';
   if(s.issue==='tip')return s.elbow?'Tipped! Hook toward the side pod.':
     s.job==='Slide'?'Pod shifted! Hook the opposite end.':'Tipped! Hook toward the heavy end.';
   const reason=s.issue==='short'?'Fell short!':'Overpulled!';
   if(s.poses===1)return reason+(s.issue==='short'?' Increase mass (+).':' Decrease mass (−).');
   const otherFits=s.readings.some((_,i)=>i<s.visible&&matches(s,i));
   return reason+' '+(otherFits?labels[s.view]+' misses. Change layout.':
     s.issue==='short'?'Increase mass or change layout.':'Reduce mass or change layout.');
 }
 function update(s,dt){
   if(!s.survey)s.spin+=(angles[s.view]-s.spin)*Math.min(1,dt*10);
   if(!s.running)return;
   s.elapsed+=dt;
   if(s.reveal&&s.elapsed>=.42){
     s.reveal=false;s.view=s.visible;s.visible++;tone(500,true);
     message(s,labels[s.view]+' · Checking the hidden angle…');
   }
   const t=s.elapsed-s.testAt;
   if(t<0)return;
   if(!s.result){
     s.issue=check(s);s.result=s.issue?'miss':'locked';
     tone(s.issue?150:610,!s.issue);
     message(s,s.issue?failText(s):'Locked! Towing cargo to the bay…');
   }
   if(s.issue){
     if(t<.8)return;
     s.running=false;
     for(const b of buttons.querySelectorAll('button'))b.disabled=false;
     refreshControls(s);
   }else if(t>=1.12){
     s.running=false;s.win=true;s.result='win';buttons.replaceChildren();
     button(buttons,'go','Next haul','Next haul',go);
     const report=s.survey?'Volume 144 ± '+number(s.margin)+' cm³':
       modelName(s)+' · Mass '+number(s.lift)+(s.poses>1?' · '+s.poses+' angles verified':'');
     message(s,'Cargo aboard! '+report);tone(840,true);
   }
 }
 function shipY(t){return -8+1.6*Math.sin(t*2);}
 function draw(s,t,{W,H,top,bottom,sky,stars,dot,box,word,line,hash,star,ink,snow,gold,mint}){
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
   const room=($('panel').getBoundingClientRect().top-$('title').getBoundingClientRect().bottom-14)*H/stage.clientHeight;
   const extra=clamp((room-154)/2,0,76);
   const red='#ff7181',ice='#8dd9ff';
   const taken=s.result==='locked'||s.win,miss=s.result==='miss';
   const elapsed=s.running?s.elapsed-s.testAt:s.result?1.2:-1;
   const reel=taken?clamp((elapsed-.11)/.91,0,1):0;
   const tow=reel*reel*(3-2*reel);
   const slip=miss?clamp(elapsed/.65,0,1):0;
   const bounce=Math.sin(Math.PI*slip);
   const high=s.issue==='over',low=s.issue==='short',tip=s.issue==='tip';
   const spin=s.spin+(high?slip*Math.PI*2:tip?(s.balanceSide-s.hook)*(.55*slip+.38*bounce):0);
   const cy=shipY(t),cx=89-106*tow+(high?24*slip+10*bounce:0);
   const cargoY=cy+(tip?8*slip+5*bounce:high?-7*bounce:0);
   const dx=Math.cos(spin),dy=Math.sin(spin),len=24;
   const offset=s.balance?s.hook*(s.elbow?9:len/3):0;
   const hx=offset*(s.elbow?-dy:dx),hy=offset*(s.elbow?dx:dy);
   const destX=cx+hx,destY=cargoY+hy;
   const weak=!s.survey&&!s.reveal&&error(s,s.view)<=-.015;
   const contact=destX-(weak?49:0);
   const reach=s.survey&&s.margin>s.limit?0:clamp(s.elapsed/.44,0,1)*(1-slip);
   const end=-61+(contact+61)*reach;
   const endY=cy+(destY-cy)*reach;
   const statusY=-68-extra*.75,meterY=39+extra*.75;
   const caption=s.win?'CARGO ABOARD':miss?({over:'OVERPULL',short:'FELL SHORT',tip:'LOAD TIPPED',unsafe:'UNSAFE LIFT'})[s.issue]:
     taken?'LOCKED':s.running?(s.survey?'SCANNING':'WINCH ACTIVE'):s.survey?'VOLUME SCAN':
     (s.job?s.job+'  ':'')+labels[s.view]+(s.poses>1?'  '+(s.view+1)+' OF '+s.poses:'');
   const size=caption.length>19?1:2,bw=caption.length*6*size+24;
   box(-bw/2,statusY-5,bw,24,ink);
   box(-bw/2,statusY-5,3,24,miss?red:taken?mint:gold);
   box(bw/2-3,statusY-5,3,24,miss?red:taken?mint:gold);
   word(caption,0,statusY+(size===1?3:0),size,miss?red:taken?mint:snow);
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
   // The claw travels to the selected hook, not necessarily the center.
   if(!s.running&&!s.win){
     for(let x=-55;x<destX-13;x+=7)box(x,cy+(destY-cy)*(x+55)/(destX+55),3,1,ice);
   }
   const opening=18-(taken?9:0);
   for(const k of [-1,1]){
     const y=endY+k*opening;
     line(-86,cy+k*10,-70,cy+k*14,ink,6);line(-86,cy+k*10,-70,cy+k*14,gold,3);
     line(-70,cy+k*14,end-6,y,ink,5);line(-70,cy+k*14,end-6,y,'#bec5d9',2);
     if(reach>.2)for(let j=0;j<5;j++){
       const q=(j/5+t*1.8)%1;
       box(-70+(end+64)*q,cy+k*14+(y-cy-k*14)*q,3,2,taken?mint:gold);
     }
   }
   if(s.survey){
     // The outside and inside profiles are the two extreme loads at
     // equal density. Their radii scale with the square root of area.
     for(let j=0;j<=60;j++){
       const d=spread(s,j/5);
       const wide=Math.round(19*Math.sqrt(1+d/12)),thin=Math.round(19*Math.sqrt(1-d/12));
       const y=cargoY+30-j;
       box(cx-wide-2,y,2*wide+5,1,ink);box(cx-wide,y,2*wide+1,1,'#b1a4fd');
       box(cx-thin,y,2*thin+1,1,j%5?'#246eae':'#1c447d');
       box(cx-thin+3,y,3,1,ice);
     }
     for(const k of [-1,1]){
       box(cx-22,cargoY+30*k-2,45,5,ink);box(cx-19,cargoY+30*k-1,39,3,ice);
     }
     const close=s.cuts.length===2&&Math.abs(s.cuts[0]-s.cuts[1])<2.8;
     const topCut=s.cuts[0]>=s.cuts[1]?0:1;
     s.cuts.forEach((z,i)=>{
       const y=cargoY+30-5*z;
       box(cx-32,y-2,65,5,ink);box(cx-30,y-1,61,3,gold);box(cx-28,y-1,57,1,snow);
       if(!taken){
         const labelY=close?cargoY+30-2.5*(s.cuts[0]+s.cuts[1])+(i===topCut?-7:7):y;
         box(cx+33,labelY-6,31,13,ink);
         word((i?'B':'A')+number(z),cx+48,labelY-3,1,s.selected===i?gold:ice);
       }
     });
     if(!taken){
       word('CM',cx-65,cy-33,1,ice);
       for(let k=0;k<=12;k+=3)word(k,cx-47,cy+27-5*k,1,snow);
     }
   }else{
     // The cases look alike externally. Mint marks show the assumed cores.
     for(let i=-len;i<=len;i++){
       const x=cx+i*dx,y=cargoY+i*dy;
       dot(x,y,10,ink);dot(x,y,8,i%7===0?gold:'#ba6036');
     }
     for(const k of [-1,1]){
       const x=cx+len*dx*k,y=cargoY+len*dy*k;
       box(x-12,y-12,25,25,ink);box(x-10,y-10,21,21,'#ee8127');box(x-10,y-10,21,3,'#ffe794');
       box(x-8,y-6,17,13,'#974639');box(x-6,y-4,13,9,'#402142');
       if(s.job&&s.balance)word(k===1?'+':'-',x,y-3,1,snow);
       else if(s.model&&!s.job)star(x,y,4,mint);
     }
     if(s.elbow){
       const x=cx-27*dy*s.side,y=cargoY+27*dx*s.side;
       line(cx,cargoY,x,y,ink,9);line(cx,cargoY,x,y,gold,4);
       box(x-11,y-11,22,22,ink);box(x-9,y-9,18,18,'#b84f32');box(x-8,y-8,16,3,gold);
       word(s.side>0?'+':'-',x,y-3,1,s.model===2?mint:snow);
     }else if(s.job==='Mirror'){
       const a=spin+s.model*Math.PI/4;
       for(const k of [-18,18]){
         const x=cx+k*Math.cos(a),y=cargoY+k*Math.sin(a);
         line(cx,cargoY,x,y,mint,2);dot(x,y,5,ink);star(x,y,4,mint);
       }
     }else if(s.balance){
       const k=s.model*(s.job==='Slide'&&s.view===2?-1:1);
       const x=cx+len*dx*k,y=cargoY+len*dy*k;
       box(x-10,y-15,20,3,gold);box(x-10,y+12,20,3,gold);
     }
   }
   dot(destX,destY,6,ink);dot(destX,destY,4,taken?mint:gold);dot(destX,destY,2,ink);
   for(const k of [-1,1]){
     const y=endY+k*opening;
     dot(end-6,y,5,ink);dot(end-6,y,3,miss?red:mint);
     line(end-5,y,end+4,y-k*3,ink,5);line(end-5,y,end+4,y-k*3,taken?mint:gold,3);
   }
   if(miss&&elapsed<.65){
     for(let i=0;i<15;i++){
       const r=8+hash(i)*32*slip;
       star((low?contact:destX)+r*Math.cos(6.28*i/15),cy+r*Math.sin(6.28*i/15),1,i%2?red:gold);
     }
   }
   if(s.win){
     for(let i=0;i<25;i++)star(hash(i)*290-145,((t*34+hash(i+2)*140)%140)-70,1,gold);
     box(38,cy-13,97,27,ink);word('HAUL '+String(s.level).padStart(2,'0'),86,cy-8,1,snow);
     word(s.tries===1?'FIRST TRY':s.tries+' TRIES',86,cy+3,1,mint);
   }else if(!s.survey&&s.poses>1&&!s.running){
     for(let i=0;i<s.poses;i++){
       const x=(i-(s.poses-1)/2)*24;
       box(x-10,cy+15,21,16,ink);
       word(i>=s.visible?'?':matches(s,i)?'OK':'--',x,cy+19,1,i>=s.visible?gold:matches(s,i)?mint:red);
       if(i===s.view)box(x-9,cy+30,18,2,gold);
     }
   }
   // Each meter shows the two values being compared, in the same units.
   const y=meterY;
   box(-149,y,298,33,ink);box(-148,y+1,296,1,'#5d527c');
   if(s.survey){
     const safe=s.margin<=s.limit;
     word('RANGE +-'+number(s.margin),-83,y+6,1,safe?mint:red);
     word('SAFE +-'+s.limit+' CM3',81,y+6,1,gold);
     box(-134,y+20,269,5,'#543b63');
     const edge=s.limit*3.7,band=s.margin*3.7;
     box(-edge,y+17,edge*2+1,11,'#715329');
     box(-band,y+20,band*2+1,5,safe?mint:red);
     for(const x of [-edge,edge])box(x-1,y+16,3,13,gold);
     box(-1,y+18,3,9,snow);
   }else{
     const actual=contractPull(s,s.lift,s.model,s.view),target=s.readings[s.view];
     const delta=actual-target,ok=matches(s,s.view);
     word('PULL '+actual.toFixed(2),-95,y+6,1,mint);
     word(ok?'MATCH':delta<0?'WEAK':'STRONG',0,y+6,1,ok?mint:red);
     word('TARGET '+target.toFixed(2),95,y+6,1,gold);
     box(-132,y+21,265,4,'#55567e');
     for(let j=-6;j<=6;j++)box(j*22,y+19,1,8,'#ad9fc9');
     const x=ok?0:Math.sign(delta)*Math.min(131,9+Math.sqrt(Math.abs(delta))*37);
     box(Math.min(0,x),y+21,Math.abs(x),4,ok?mint:'#e77670');
     dot(0,y+22,7,gold);dot(0,y+22,4,ink);
     box(x-1,y+16,3,14,mint);box(x-4,y+15,9,3,mint);
   }
 }
 return {begin,guide,go:run,update,draw,tap,key:(s,e)=>{
   if(s.running||s.win||!e.code.startsWith('Arrow'))return;
   e.preventDefault();
   if(s.survey){
     if(e.code==='ArrowLeft'||e.code==='ArrowRight')turn(s);
     else change(s,e.code==='ArrowUp'?1:-1);
   }else if(e.code==='ArrowLeft'||e.code==='ArrowRight')change(s,e.code==='ArrowLeft'?-1:1);
   else if(e.code==='ArrowUp')turn(s);
 }};
})();
