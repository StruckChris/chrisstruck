'use strict';
// Original low-resolution scenes. All game coordinates are relative to the play area centre.
const worlds=(()=>{
 const tau=Math.PI*2, ink='#0d1029',snow='#fff5d0',gold='#ffc654',mint='#74ffe1';
 const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191515131111',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f','0':'0e11131519110e','1':'040c040404040e',
 '2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202','5':'1f10101e01011e',
 '6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e',
 '.':'00000000000606','+':'0004041f040400','-':'0000001f000000','=':'00001f001f0000','?':'0e110102040004'};
 let c,W,H,top,bottom;
 const r=Math.round;
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(r(x),r(y),r(w),r(h));}
 function dot(x,y,radius,color,flat=1){
   for(let i=-Math.floor(radius*flat);i<=radius*flat;i++){
     const a=Math.floor(Math.sqrt(Math.max(0,radius*radius-(i/flat)**2)));
     box(x-a,y+i,2*a+1,1,color);
   }
 }
 function line(x,y,X,Y,color,w=1){
   const len=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)));
   for(let i=0;i<=len;i++)box(x+(X-x)*i/len,y+(Y-y)*i/len,w,w,color);
 }
 function star(x,y,s,color){box(x-s,y,2*s+1,1,color);box(x,y-s,1,2*s+1,color);box(x,y,1,1,snow);}
 function hash(i){const n=Math.sin(i*371.184+143)*3245;return n-Math.floor(n);}
 function word(txt,x,y,k,color){
   const letters=String(txt).toUpperCase();
   x-=Math.floor((letters.length*6-1)*k/2);
   for(const ch of letters){
     const bits=glyphs[ch];
     if(bits)for(let j=0;j<7;j++){
       const v=parseInt(bits.slice(2*j,2*j+2),16);
       for(let b=0;b<5;b++)if(v&(16>>b))box(x+k*b,y+j*k,k,k,typeof color==='string'?color:color[j]);
     }
     x+=6*k;
   }
 }
 function title(el,txt){
   const old=c;
   el.width=Math.max(220,txt.length*13+30);el.height=24;
   c=el.getContext('2d');
   const x=el.width/2;
   for(let i=-2;i<=2;i++)for(let j=0;j<=5;j++)word(txt,x+i,j+1,2,ink);
   word(txt,x,5,2,'#a33937');
   word(txt,x,2,2,[snow,snow,'#ffe495',gold,'#ff923c','#ff7636','#ff5860']);
   for(const d of [-1,1])for(let i=0;i<3;i++){
     const w=(el.width-txt.length*12)/2-6-i*3;
     box(d<0?3:el.width-w-3,6+i*4,w,3,ink);
     box(d<0?3:el.width-w-3,6+i*4,w,2,[snow,gold,'#ff7750'][i]);
   }
   c=old;
 }
 function sky(stops){
   const g=c.createLinearGradient(0,top,0,bottom);
   stops.forEach(([t,col])=>g.addColorStop(t,col));box(-W,top,W*2+2,H+2,g);
 }
 function stars(t){
   for(let i=0;i<W*.45;i++){
     const x=hash(i)*W-W/2,y=top+hash(i+124)*H;
     if(i%11===0)star(x,y,1+Number(Math.sin(i+t*3)>.8),'#ffd582');
     else box(x,y,1,1,i%3===1?'#98d6ff':snow);
   }
 }
 function mountain(y,color,shift){
   for(let x=-W/2-1;x<=W/2;x+=2){
     const v=Math.sin(x*.032+shift)*11+Math.sin(x*.092)*4+hash(x)*4;
     box(x,y+v,2,bottom-y+22,color);
   }
 }
 function gear(x,y,radius,t,face){
   for(let i=0;i<16;i++){
     const a=i*tau/16+t;
     const u=x+radius*Math.cos(a),v=y+radius*Math.sin(a),s=radius>20?9:4;
     box(u-s/2-1,v-s/2-1,s+2,s+3,ink);box(u-s/2,v-s/2,s,s,'#ac522d');box(u-s/2,v-s/2,s,2,gold);
   }
   dot(x,y,radius,ink);dot(x,y,radius-2,'#a34930');dot(x,y-1,radius-3,gold);
   dot(x,y,radius-6,'#763743');dot(x,y,radius-8,ink);
   if(!face)return;
   dot(x,y,radius-10,'#194054');dot(x,y+1,radius-13,'#132b42');
   for(let i=0;i<12;i++){
     const a=i*tau/12;
     box(x+(radius-12)*Math.cos(a)-1,y+(radius-12)*Math.sin(a)-1,2,2,i%3?mint:snow);
   }
   const arm=radius-18;
   const u=arm*Math.sin(t),v=-arm*Math.cos(t);
   line(x,y,x+u,y+v,ink,4);line(x-1,y-1,x+u-1,y+v-1,mint,3);
   star(x+u,y+v,3,snow);dot(x,y,5,ink);dot(x,y,3,gold);
 }
 function clock(s,t){
   sky([[0,'#352153'],[.40,'#da5364'],[.61,'#ffbc58'],[1,ink]]);
   stars(t);dot(0,-8,59,'#ffca6a');
   for(let i=0;i<6;i++)box(-59,1+i*7,119,1+i,'#ea8161');
   for(let i=0;i<22;i++){
     const x=((hash(i)*W+4*t)%(W+60))-W/2-30,y=-74+hash(i+46)*68;
     box(x,y,14+hash(i)*35,2,'#ffab77');box(x+5,y-3,10+hash(i)*20,3,'#ffa573');
   }
   mountain(13,'#ac495b',1);mountain(38,'#763959',3);
   for(let n=-Math.ceil(W/30);n<W/30;n++){
     const x=n*17,y=58-hash(n)*65;
     box(x,y,15,bottom-y,'#402747');box(x-1,y,17,3,'#241b38');
     box(x+4,y-10,5,10,'#402747');box(x+5,y-18,3,9,ink);
     for(let j=0;j<6;j++)box(x+3+(j%2)*6,y+8+Math.floor(j/2)*10,3,5,j%3?gold:'#a55c47');
   }
   for(const d of [-1,1]){
     const x=d*90;
     box(x-21,0,42,bottom,ink);box(x-15,0,30,bottom,'#814335');
     for(let i=1;i<=3;i++)box(x-19+i*8,0,4,bottom,'#bd6932');
     gear(x+d*55,39,23,-t*.25);gear(x+d*34,64,14,t*.4);
     for(let y of [-19,15]){
       box(d<0?-80:0,y,81,9,ink);box(d<0?-80:0,y+2,81,5,'#b4582f');
       box(d<0?-80:0,y+2,81,2,'#ffd86c');
     }
   }
   // In Drive the input to the right map is the left angle, not the clock.
   const left=s.rotation*s.a,right=(s.multiply?left:s.rotation)*signedWheel(s);
   const output=s.multiply?right:left+right;
   gear(0,0,34,output,true);
   if(s.linked){box(-113,-62,46,13,ink);word('LINK',-90,-59,1,mint);}
   gear(-90,0,40,left+(s.offset||0),true);gear(90,0,40,right,true);
   if(s.square){
     // Twin cable drums lift a crate only when the drums agree.
     const ratio=s.a===s.b?Math.max(0,count(s)/s.target):0;
     const lift=70-23*Math.min(1,ratio*s.progress);
     for(const k of [-1,1]){
       line(39*k,30,39*k,lift,ink,4);
       line(39*k,30,39*k,lift,gold,1);
       box(39*k-7,lift-6,15,13,ink);
       box(39*k-5,lift-4,11,9,s.win?mint:'#d67a36');
       line(39*k-4,lift-3,39*k+4,lift+3,snow);
     }
   }
   if(s.bridge){
     const half=s.progress>=.5,correctLeft=s.a%2===Number(s.down);
     const correctCenter=Math.abs(count(s)%2)===s.target%2,latched=half&&correctLeft&&correctCenter;
     for(const [x,down] of [[-90,s.down],[0,s.target%2]]){
       const y=(down?1:-1)*(x?27:21);
       dot(x,y,6,half?((x?correctLeft:correctCenter)?mint:'#ff5e57'):gold);
       dot(x,y,3,ink);if(half)star(x,y,2,snow);
     }
     const lift=latched&&count(s)===s.target?Math.max(0,2*s.progress-1):0;
     for(const k of [-1,1]){
       const end=42-41*lift;
       line(54*k,43,k*end,8+35*lift,ink,7);
       line(54*k,43,k*end,8+35*lift,latched?mint:gold,3);
       dot(k*54,44,5,ink);dot(k*54,44,2,gold);
     }
   }
   // Both outer readings feed the middle dial, not a left-to-right equation.
   for(const side of [-1,1]){
     const x=side*42;
     box(x-5,-7,11,15,ink);
     for(let j=-3;j<=3;j++)box(x+side*(Math.abs(j)-2),j,2,1,gold);
   }
   for(let x of [-90,90,0]){
     const y=x?48:-64;
     box(x-26,y,53,23,ink);box(x-24,y+2,49,19,'#643745');box(x-22,y+3,45,17,ink);
     word(x===0?s.target:x<0?s.a:signedWheel(s),x,y+5,2,x===0?gold:mint);
   }
   box(-25,44,51,25,ink);word(s.running||s.win?s.count:'?',0,50,2,s.win?mint:gold);
 }
 function ship(x,y,t){
   const cols={a:ink,b:'#495784',c:'#eeeaff',d:'#fd6247',e:'#a12d51',f:'#60eaff',g:'#2988c3',h:'#ffe88d'};
   const spr=['  aaaaaa','  adddeaa','   aecccbaa','   aabcccbaaaaa',' aabbbbbafgggaaaa',' ahcccccaffffgccaa',' ahcccccaaaaaaccddaaa',' abbbdddddcccccchhhha',' aabbeeeeebbbbbbaaaa','   aabcccbaaaaa','   aecccbaa','  adddeaa','  aaaaaa'];
   for(let k=-1;k<=1;k++){
     const len=12+4*Math.sin(t*18+k);
     box(x-19-len,y+4*k-2,len+5,4,'#147cf9');box(x-12-len,y+4*k-1,len,2,mint);
   }
   spr.forEach((row,j)=>[...row].forEach((v,i)=>{if(cols[v])box(x-20+i*2,y-13+j*2,2,2,cols[v]);}));
 }
 function drift(s,t){
   sky([[0,'#100e36'],[.58,'#352a73'],[.84,'#984f92'],[1,ink]]);stars(t);
   const tall=top<-160,x=-80,y=tall?Math.round(top*.48):-50;
   for(let i=0;i<3;i++){
     const phase=(t*.2+hash(i+8))%1;
     const sx=W*(hash(i+18)-.5)+120*phase,sy=top+H*phase*.53;
     line(sx-14,sy-8,sx,sy,'#8b78e3');star(sx,sy,1,mint);
   }
   dot(x,y,36,'#544aa2');dot(x,y,34,'#8ee8fd');dot(x+1,y+2,33,'#3475bd');dot(x+7,y+5,28,'#233d82');
   for(let j=-30;j<28;j+=2){
     const w=Math.sqrt(31**2-j*j);
     const col=['#4b74aa','#3762ad','#3277bc','#6683b7'][Math.floor(hash(j)*4)];
     box(x-w+3,y+j,Math.floor(w*(.5+hash(j-1)*.8)),2,col);
     box(x-w+4,y+j,Math.floor(w*.3),1,'#7fedfa');
   }
   for(let j=0;j<2;j++)for(let i=0;i<230;i++){
     const a=i/230*tau;
     if(a<Math.PI||Math.abs(Math.cos(a))>.62)box(x+Math.cos(a)*59,y+Math.sin(a)*11-Math.cos(a)*14,2,2+j*2,j?'#7e92dd':'#f3a2ea');
   }
   const base=tall?Math.round(bottom*.42):82;
   mountain(base,'#643970',4);mountain(base+17,'#30234b',1);
   for(let i=0;i<14;i++){
     const x=(hash(i+32)-.5)*W,y=base+8+hash(i+17)*35;
     box(x-10,y,20,bottom-y,ink);
     box(x-7,y-6,14,7,'#33264c');box(x-5,y-4,9,3,'#ff8d69');
     box(x,y-20,1,15,ink);star(x,y-20,1,'#ff626c');
     for(let j=0;j<7;j++)box(x-6,y+4+j*5,hash(i+j)*11,2,j%3?'#313e70':'#66d9ea');
   }
   if(tall){
     dot(73,y-15,12,'#feb365');dot(78,y-12,11,'#a54270');
     word('SCAN '+(s.view+1),0,82,2,mint);
   }
   for(let j=-150;j<151;j+=10)box(j,0,5,1,'#ffd878');
   for(let i=0;i<96;i++){
     const a=i*tau/96;
     box(124+Math.cos(a)*10,Math.sin(a)*26,4,4,ink);
     box(125+Math.cos(a)*10,1+Math.sin(a)*26,2,2,i%4?mint:snow);
   }
   for(let j=0;j<4;j++){
     const a=t*.85+j*tau/4;
     dot(126+16*Math.cos(a),30*Math.sin(a),4,ink);
     dot(126+16*Math.cos(a),30*Math.sin(a),2,mint);
   }
   for(let i=0;i<5;i++)star(126+Math.sin(i+t)*6,Math.cos(i*7+t)*18,1,mint);
   for(let i=0;i<s.rows.length;i++){
     const x=-118+240*(i+1)/s.rows.length;
     const known=!s.limited||s.known.includes(i);
     const color=i<s.passed?mint:s.view===i?gold:known?'#8fcaff':'#a293cd';
     for(const side of [-1,1]){
       box(x-5,side*23-11,11,23,ink);box(x-3,side*23-9,7,19,color);
       box(x-1,side*23-7,3,15,ink);star(x,side*14,3,snow);
     }
     box(x-8,-51,17,14,ink);word(known?i+1:'?',x,-47,1,color);
     if(s.flyby&&i===2){
       const z=s.progress<2/3?0:s.progress*3-2;
       const y=64-z*17;
       dot(x,y,10,ink);dot(x,y,8,gold);dot(x+3,y+2,5,'#d46a45');
     }
   }
   let yShip=0;
   for(let j=0;j<=240;j++){
     const q=j/240,off=s.track(q);
     const scan=Math.min(s.rows.length-1,Math.floor(q*s.rows.length));
     if(s.limited&&!s.running&&!s.win&&!s.known.includes(scan)){
       if(j%12===6)box(-118+j,off,2,2,'#938eae');
       continue;
     }
     if(j%5<3)box(-118+j,off,2,2,'#ff87ac');
     if(scan===s.view&&j%6===0)box(-118+j,off-2,2,5,snow);
     if(q<=s.progress){yShip=off;box(-118+j,off,2,2,mint);}
   }
   ship(-118+240*s.progress,yShip+Math.sin(t*3)*1.4,t);
 }
 function water(s,t){
   sky([[0,'#1d827d'],[.36,'#3eb8b5'],[.53,'#106991'],[1,'#092b58']]);
   for(let j=0;j<280;j++){
     const x=(hash(j)*(W+20)-((s.distance+t*11)% (W+20))+W+20)%(W+20)-W/2;
     box(x,top+hash(j+255)*H,hash(j+5)*9+1,1,j%4?'#379fb5':'#71d4ce');
   }
   for(const dir of [-1,1]){
     for(let j=0;j<W;j+=2){
       const u=j+s.distance;
       const y=dir*(78+4*Math.sin(.06*u+dir)+2*Math.sin(.16*u));
       const height=dir>0?bottom-y:top-y;
       box(j-W/2,y,2,height,'#cafbe3');
       box(j-W/2,y+dir*3,2,height,'#ffdc8b');
       box(j-W/2,y+dir*(9+r(4*Math.sin(u*.1))),2,height,'#d79656');
       box(j-W/2,y+dir*(18+r(6*Math.cos(u*.13))),2,height,'#156449');
     }
     for(let i=-2;i<=W/21+2;i++){
       const u=i+Math.floor(s.distance/21),x=i*21-W/2-s.distance%21,y=dir*(96+hash(u+dir)*15);
       dot(x,y,15,'#114b47');dot(x,y-3,13,'#348947');dot(x-2,y-6,8,'#7fbc44');
       if(u%3===0){
         const a=x-12,b=dir*88;
         line(a,b,x,b-18,ink,4);line(a,b,x,b-18,'#b96337',2);
         for(let j=-2;j<=2;j++){
           const h=j*8;
           line(x,b-18,x+h,b-27+Math.abs(h)*.28,'#135440',5);
           line(x+h,b-27+Math.abs(h)*.28,x+h*1.36,b-16,'#145640',4);
           line(x,b-19,x+h,b-27+Math.abs(h)*.28,'#95db52',3);
         }
         dot(x,b-16,3,'#8d442a');dot(x+5,b-17,2,gold);
       }
       if(u%4===1){
         dot(x,dir*82,5,'#604752',.72);dot(x-1,dir*82-2,4,'#aa8082',.6);
       }
     }
     if(top<-162){
       for(let i=0;i<W*.6;i++){
         const x=hash(i)*W-W/2,y=dir*(120+hash(i+3)*H/2);
         dot(x,y,7+hash(i+6)*12,'#104639');
         dot(x,y-4,5+hash(i+6)*11,i%3?'#1d7145':'#30854d');
         dot(x-2,y-7,5,i%3?'#398d47':'#68af48');
       }
     }
   }
   const dest=s.length-s.distance-93;
   if(dest<W/2){
     for(let y=-72;y<72;y+=8)for(let i=0;i<2;i++)box(dest+8*i,y,8,8,(i+y/8)%2?ink:snow);
   }
   for(const o of s.eddies){
     const x=o.x-s.distance-93,y=o.y;
     if(Math.abs(x)>W/2+34)continue;
     if(s.endless||s.level>1){
       const lane=o.home>0?-41:41;
       for(let j=1;j<4;j++){
         const a=x-18*j+4*Math.sin(t*4);
         line(a-3,lane-4,a+1,lane,mint,2);line(a-3,lane+4,a+1,lane,mint,2);
       }
     }
     if(o.spent){star(x,y,5,gold);continue;}
     const size=o.radius||26;
     dot(x,y,size+2,'#53dfd2',.78);dot(x,y,size,'#1a5e92',.78);
     for(let i=0;i<105;i++){
       const a=i*.18+4*t,rad=(28-i*.22)*size/26;
       box(x+rad*Math.cos(a),y+.78*rad*Math.sin(a),3,2,i%35<12?'#e5ffec':'#81e9ed');
     }
     dot(x,y,12,ink,.8);dot(x,y,6,'#070b29',.7);
   }
   for(const o of s.gems){
     if(o.taken)continue;
     const x=o.x-s.distance-93,y=o.y;
     if(o.value===2){dot(x-4,y,8,ink);dot(x-4,y,6,'#e87d18');dot(x-4,y,4,gold);}
     dot(x,y,7,ink);dot(x,y,6,'#ed8a30');dot(x,y-1,5,gold);
     if(o.value===2)word('2',x,y-4,1,ink);else star(x,y-1,3,snow);
   }
   if(Math.abs(s.tide)>4){
     for(let k=0;k<29;k++){
       const x=hash(k+243)*W-W/2,y=((hash(k)*144+s.y*1.7+200)%144)-72;
       box(x,y,1,Math.round(s.tide*.16),'#8df5fb');
     }
   }
   const y=s.y;
   for(let i=0;i<28;i++)box(-111-hash(i+t*.035)*42,y+Math.cos(i)*i*.27,3,2,i%3?mint:snow);
   for(const side of [-1,1])line(-97,y+side*8,-137,y+side*17,'#82ede7',2);
   dot(-93,y,22,ink,.47);dot(-93,y-1,20,'#e44532',.43);
   box(-111,y-9,20,16,snow);box(-109,y-7,15,12,'#234167');box(-105,y-5,9,9,'#6ac7df');
   box(-91,y-6,4,11,snow);box(-86,y-4,8,7,gold);box(-116,y-6,5,13,ink);
   box(-109,y-5,12,2,mint);box(-98,y-5,2,8,ink);box(-88,y-3,10,1,snow);
   for(let j=-1;j<=1;j++)box(-116,y-4+j*4,5,2,'#75889c');
 }
 function draw(el,s,t){
   const bounds=el.getBoundingClientRect(),panel=document.getElementById('panel');
   const high=document.getElementById('title').getBoundingClientRect().bottom+7;
   const low=panel.getBoundingClientRect().top-7;
   const k=Math.max(.65,Math.min(bounds.width/334,(low-high)/154,4));
   W=Math.ceil(bounds.width/k);H=Math.ceil(bounds.height/k);
   if(el.width!==W||el.height!==H){el.width=W;el.height=H;}
   c=el.getContext('2d');top=-r((high+low)/2/k);bottom=H+top;
   c.setTransform(1,0,0,1,r(W/2),-top);
   if(window.cartridge){
     window.cartridge.draw(s,t,{c,W,H,top,bottom,sky,stars,mountain,word,line,dot,box,star,hash,ship,gear,tau,ink,snow,gold,mint});
     return;
   }
   ({clockwork:clock,'star-drift':drift,'escape-the-vortex':water})[s.id](s,t);
 }
 return {title,draw};
})();
