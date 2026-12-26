'use strict';
window.cartridge=(()=>{
 const guide=[
   'Tap tiles to trace the dotted gold circuit. On fork boards switch between A and B. Either loop works. Save energy by using the shorter perimeter. Each tap flips four wires. Two neighbors both switch their shared wire, so it goes dark. Pink means a stray wire.',
   'Build mode: light a loop through each pair of matching contacts. No extra loops or crossings. Red tiles are broken. A shorter perimeter earns Low power. Split your finished grid to find a smaller loop.',
   'Run the spark around the complete loop. Hints are unlimited. Using one marks this run assisted without changing the next circuit. You can also move with the arrow keys and flip a tile with Enter.',
   'Relabel swaps the runes on every cell, including the outside. A wire lights when the two sides disagree, so the circuit stays the same. Lit edges count 7.5 each in this electric loop model. After a win, Split grid halves the cost per wire and doubles the wires along each side. Tap the gold square to run a smaller loop inside the blue outline.'
 ];
 // Edge keys join ordered vertex IDs. Shared edges cancel by parity.
 function wires(s,cells){
   const edges=new Map(),stride=s.cols+1;
   for(const i of cells){
     const a=i+Math.floor(i/s.cols);
     const corners=[a,a+1,a+stride+1,a+stride];
     corners.forEach((v,j)=>{
       const w=corners[(j+1)%4],key=Math.min(v,w)*100+Math.max(v,w);
       if(edges.has(key))edges.delete(key);else edges.set(key,[v,w]);
     });
   }
   return edges;
 }
 function trace(s){
   s.target=wires(s,s.goal);
   const route=new Map(s.target.values());
   let v=route.keys().next().value;
   s.path=[v];for(let i=0;i<route.size;i++)s.path.push(v=route.get(v));
 }
 // Every vertex must have one way in and one way out. A shared corner is a junction.
 function circuits(edges){
   const next=new Map(edges.values()),paths=[];
   if(next.size!==edges.size)return [];
   while(next.size){
     let v=next.keys().next().value;
     const path=[v];
     while(next.has(v)){path.push(next.get(v));next.delete(v);v=path.at(-1);}
     if(v!==path[0])return [];
     paths.push(path);
   }
   return paths;
 }
 function build(s,dual){
   Object.assign(s,{cols:6,rows:3,size:44,x:-132,y:-66,design:true,dual,
     cells:new Set(),goal:new Set(),moves:[],cursor:6,blocked:new Set(),routes:null,hint:false});
   // Leave a known route for hints; any valid layout can win.
   const row=1+random(2),v=row*7;
   s.contacts=dual?[[v,v+2],[v+4,v+6]]:[[v,v+6]];
   for(const x of dual?[0,1,4,5]:[0,1,2,3,4,5])s.goal.add(6+x);
   for(const i of [0,3,12,15])s.blocked.add(i+random(3));
   s.cursor=6;buttons.replaceChildren();controls(s);
 }
 function refine(s){
      s.routes=null;
   const coarse=s.cols,tiles=new Set();
   s.cols*=2;s.rows*=2;s.size/=2;s.unit/=2;
   for(const cell of s.goal){
     const a=2*(cell%coarse+Math.floor(cell/coarse)*s.cols);
     for(const i of [a,a+1,a+s.cols,a+s.cols+1])tiles.add(i);
   }
   s.retained=tiles;s.reference=wires(s,tiles);
   s.cells=new Set(tiles);s.goal=new Set([[...tiles][random(tiles.size)]]);
   if(s.design){
     const a=[...s.goal][0];
     s.goal=new Set([a,a+(a%2?-1:1)]);
   }
   s.design=false;s.paths=null;s.blocked=null;
   s.moves=[];s.progress=0;s.win=false;s.hint=false;s.assisted=false;
   trace(s);buttons.replaceChildren();controls(s);
 }
 function begin(s){
   s.unit=7.5;
   s.cols=Math.min(6,4+Math.floor(s.level/4));s.rows=s.level<4?2:3;
   s.size=s.rows===2?60:44;s.x=-s.cols*s.size/2;s.y=-s.rows*s.size/2;
   s.cells=new Set();s.goal=new Set();s.cursor=0;s.moves=[];s.swap=false;
   // Grow a solid strip from a common baseline, with no holes or corner contacts.
   const length=Math.min(s.cols,1+s.level);
   const first=s.level===1?1:random(s.cols-length+1);
   for(let j=0;j<length;j++){
     const height=s.level===1?1:1+random(s.rows);
     for(let i=0;i<height;i++)s.goal.add(i*s.cols+j+first);
   }
      if(s.level>=3&&s.level%2){
     // Two connected, hole-free paths: keep the top rail and add a spur.
     const short=new Set(Array.from({length},(_,j)=>first+j));
     const long=new Set(short);long.add(first+s.cols+random(length));
     s.routes=random(2)?[short,long]:[long,short];s.branch=0;s.goal=s.routes[0];
   }
   if(s.level%4===0)return build(s,s.level%8===0);
   trace(s);
   if(s.level===1)s.cells.add(1);
   if(s.level>=5)for(let i=0;i<s.cols*s.rows;i++)if(random(5)===0)s.cells.add(i);
   if([...s.cells].every(i=>s.goal.has(i))&&s.cells.size===s.goal.size)s.cells.clear();
   controls(s);
 }
 function controls(s){
   button(buttons,'undo','Undo last flip','Undo',()=>{if(!s.running&&s.moves.length)flip(s,s.moves.pop(),true);});
   button(buttons,'swap','Change the rune labels','Relabel',()=>{
     s.swap=!s.swap;$('swap').setAttribute('aria-pressed',s.swap);tone(410);
     note('New runes / Same '+s.edges.size+' wires');
   });
      if(s.routes)button(buttons,'fork','Switch target circuit','Route A',()=>{
     s.branch=1-s.branch;s.goal=s.routes[s.branch];s.hint=false;
     $('fork').textContent='Route '+'AB'[s.branch];
     trace(s);sync(s);
   });
   if(!s.retained)button(buttons,'build','Switch board and clear tiles',s.design?(s.dual?'Single loop':'Twin loops'):'Build',()=>build(s,s.design&&!s.dual));
   button(buttons,'hint','Mark one tile to flip','Hint',hint);
   button(buttons,'go','Run the spark','Run',go);
   sync(s);
 }
 function sync(s){
   s.edges=wires(s,s.cells);
   if(s.design){
     s.paths=circuits(s.edges);
     const owners=s.contacts.map(pair=>s.paths.findIndex(path=>pair.every(v=>path.includes(v))));
     s.misses=Number(owners.includes(-1)||new Set(owners).size!==owners.length||s.paths.length!==owners.length);
     s.stray=0;$('undo').disabled=!s.moves.length;
     note((s.misses?(s.dual?'Separate gold and pink loops':'One loop through both stars'):'Ready!')+' / '+s.edges.size+' wires / '+s.edges.size*s.unit+' energy');
     return;
   }
   s.misses=[...s.target.keys()].filter(k=>!s.edges.has(k)).length;
   s.stray=s.edges.size+s.misses-s.target.size;
   $('undo').disabled=!s.moves.length;
   if(s.retained&&!s.moves.length){
     note('Same loop: '+s.edges.size+' × '+s.unit+' = '+s.unit*s.edges.size+' / Tap gold to shrink');
     return;
   }
   note(!s.misses&&!s.stray?'Circuit ready!   /   '+s.edges.size+' wires × '+s.unit+' = '+s.edges.size*s.unit:
     s.level===1&&!s.moves.length?'Tap the next tile to fill the gold loop':
           (s.routes?'Target '+s.target.size*s.unit+' / ':'')+'Gold gaps '+s.misses+'   /   Stray wires '+s.stray+'   /   Energy '+s.edges.size*s.unit);
 }
 function flip(s,i,undo=false){
   if(s.win||s.running)return;
   if(s.blocked?.has(i)){note('Broken tile / Go around');tone(140);return;}
   if(s.retained&&!s.moves.length&&!undo)s.cells.clear();
   if(!undo)s.moves.push(i);
   s.cursor=i;s.hint=false;
   if(s.cells.has(i))s.cells.delete(i);else s.cells.add(i);
   if(s.retained&&undo&&!s.moves.length)s.cells=new Set(s.retained);
   sync(s);tone(240+s.edges.size*14);
 }
 function hint(){
   const s=state;
   if(s.design&&!s.misses){note('Ready to run!');return;}
   if(s.retained&&!s.moves.length){
     s.assisted=true;s.cursor=[...s.goal][0];s.hint=true;note('Start a new loop on the gold tile');return;
   }
   for(let i=0;i<s.cols*s.rows;i++)if(s.cells.has(i)!==s.goal.has(i)){
     s.assisted=true;s.cursor=i;s.hint=true;note('Flip the flashing tile');return;
   }
   note('Ready to run!');
 }
 function run(s){
      if(s.routes&&s.routes[1-s.branch].size===s.cells.size&&[...s.cells].every(i=>s.routes[1-s.branch].has(i))){
     s.branch=1-s.branch;s.goal=s.routes[s.branch];trace(s);sync(s);
     $('fork').textContent='Route '+'AB'[s.branch];
   }
   if(s.misses||s.stray){tone(180);note(s.design?'Match the contacts / No extra loops or crossings':'Circuit open / Check the gold gaps or use Hint');return;}
   if(s.design){s.goal=new Set(s.cells);s.target=s.edges;}
   s.running=true;
   for(const b of buttons.children)b.disabled=true;
   note('Spark away!');tone(620,true);
 }
 function update(s,dt){
   if(!s.running)return;
   s.progress+=dt*7.5;
   if(s.progress>=(s.design?Math.max(...s.paths.map(p=>p.length-1)):s.target.size)){
     s.running=false;s.win=true;s.progress=0;buttons.replaceChildren();
     button(buttons,'go','Next circuit','Next circuit',go);
     if(!s.retained)button(buttons,'split','Subdivide this circuit','Split grid',()=>refine(s)).className='cyan';
     const summary=s.retained?'Old loop '+s.reference.size*s.unit+'   /   Inner loop '+s.edges.size*s.unit:
       'Loop complete   /   '+s.edges.size+' wires   /   Energy '+s.unit*s.edges.size;
     const efficient=s.design?s.target.size<=(s.dual?12:14):s.routes&&s.target.size===Math.min(...s.routes.map(r=>wires(s,r).size));
     note(summary+(efficient?' / Low power':'')+(s.assisted?' / Assisted':''));tone(860,true);
   }
 }
 function tap(s,e){
   const a=stage.getBoundingClientRect(),m=stage.getContext('2d').getTransform();
   const x=Math.floor(((e.clientX-a.left)*stage.width/a.width-m.e-s.x)/s.size);
   const y=Math.floor(((e.clientY-a.top)*stage.height/a.height-m.f-s.y)/s.size);
   if(x>=0&&x<s.cols&&y>=0&&y<s.rows)flip(s,x+y*s.cols);
 }
 function key(s,e){
   if(s.running||s.win)return;
   if(e.code==='Enter'&&e.target===stage){e.preventDefault();flip(s,s.cursor);}
   const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:s.cols,ArrowUp:-s.cols}[e.code];
   if(d){
     e.preventDefault();stage.focus({preventScroll:true});
     s.cursor=(s.cursor+d+s.cols*s.rows)%(s.cols*s.rows);s.hint=true;
     const row=Math.floor(s.cursor/s.cols)+1,col=s.cursor%s.cols+1;
     note('Row '+row+' / Column '+col+' / '+(s.cells.has(s.cursor)?'Lit':'Dark'));
   }
 }
 function draw(s,t,{sky,stars,mountain,word,box,line,dot,star,hash,W,bottom,top,ink,gold,mint,snow}){
   sky([[0,'#081735'],[.52,'#245481'],[1,'#671b50']]);stars(t);
   for(let i=-5;i<=5;i++){
     const x=i*44;
     box(x-13,top,26,-top-35-hash(i)*52,'#142447');
     for(let y=top+11;y<-85;y+=30)box(x-11,y,22,2,'#275780');
     box(x-8,103+hash(i+1)*25,16,bottom,'#101432');
     star(x,100+hash(i+1)*25,2,'#ff8096');
   }
   for(let j=0;j<2;j++)mountain(96+j*12,j?ink:'#232552',j);
   const n=s.size;
   const pos=v=>[s.x+v%(s.cols+1)*n,s.y+Math.floor(v/(s.cols+1))*n];
   for(const h of [-1,1]){
     const x=h*(-s.x+15);
     box(x-5,-61,11,122,ink);box(x-4,-59,9,117,'#426492');
     for(const y of [-54,0,54]){
       dot(x,y,10,ink);dot(x,y,8,'#3e568a');dot(x,y,6,'#151839');
       word(Number(s.swap),x,y-3,1,gold);
     }
   }
   box(s.x-6,s.y-6,-2*s.x+12,-2*s.y+13,ink);
   for(let i=0;i<s.rows*s.cols;i++){
     const x=s.x+i%s.cols*n,y=s.y+Math.floor(i/s.cols)*n;
     const lit=s.cells.has(i),rune=Number(lit!==s.swap);
     box(x+2,y+2,n-4,n-4,lit?'#248591':'#364370');
     box(x+4,y+5,n-8,n-10,lit?'#17455b':'#1a2249');
     for(const j of [-1,1])for(const k of [-1,1]){
       const a=x+n/2+j*(n/2-9),b=y+n/2+k*(n/2-9);
       box(a,b,2,2,'#7797bb');box(a-j*3,b,2,2,'#556899');
     }
     const h=s.cursor===i&&((s.hint&&Math.sin(t*8)>0)||document.activeElement===stage);
     if(s.blocked?.has(i)){
       line(x+14,y+14,x+28,y+28,'#ff6172',4);line(x+28,y+14,x+14,y+28,'#ff6172',4);continue;
     }
     if(n<40){
       dot(x+n/2,y+n/2,7,h?gold:lit?mint:'#51618d');
       word(rune,x+n/2,y+n/2-3,1,ink);continue;
     }
     dot(x+n/2,y+n/2,13,h?gold:lit?mint:'#51618d');dot(x+n/2,y+n/2,11,ink);
     word(rune,x+n/2,y+n/2-6,2,h?gold:lit?mint:'#9baed4');
   }
   if(s.reference)for(const [v,w] of s.reference.values()){
     const [x,y]=pos(v),[X,Y]=pos(w);
     line(x-3,y-3,X-3,Y-3,'#4691fa',7);
   }
   if(!s.design)for(const [k,[v,w]] of s.target){
     if(s.edges.has(k))continue;
     const [x,y]=pos(v),[X,Y]=pos(w);
     for(let a=0;a<1;a+=.2)line(x+(X-x)*a-1,y+(Y-y)*a-1,x+(X-x)*(a+.12)-1,y+(Y-y)*(a+.12)-1,gold,3);
   }
   for(const [k,[v,w]] of s.edges){
     const [x,y]=pos(v),[X,Y]=pos(w),col=s.retained&&!s.moves.length?'#4691fa':s.design||s.target.has(k)?mint:'#ff5382';
     line(x-2,y-2,X-2,Y-2,col,5);line(x,y,X,Y,snow);
   }
   if(s.design)s.contacts.forEach((pair,i)=>pair.forEach(v=>{
     const [x,y]=pos(v);dot(x,y,9,ink);star(x,y,7,i?'#ff81c1':gold);
   }));
   if(s.retained&&!s.moves.length){
     for(const tile of s.goal){
     const x=s.x+tile%s.cols*n,y=s.y+Math.floor(tile/s.cols)*n;
     box(x+1,y+1,n-2,n-2,ink);
     box(x+3,y+3,n-6,n-6,gold);
     star(x+n/2,y+n/2,5+Math.round(Math.sin(5*t)),ink);
     }
     return;
   }
   if(s.design&&!s.running&&!s.win)return;
   for(const path of s.design?s.paths:[s.path]){
     const u=(s.win?t*6:s.progress)%(path.length-1),j=Math.floor(u);
     const [x,y]=pos(path[j]),[X,Y]=pos(path[j+1]);
   const a=x+(u-j)*(X-x),b=y+(u-j)*(Y-y);
   dot(a,b,8,ink);dot(a,b,6,'#ff8140');star(a,b,5,gold);dot(a,b,2,snow);
   }
 }
 return {begin,guide,go:run,update,draw,tap,key};
})();
