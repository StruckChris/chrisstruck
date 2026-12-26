// Pixel palette, small-canvas drawing and life icons shared in style with the other arcade games.
const space=(()=>{
  const {tau,rotate,ellipse,position,clamp}=orbit;
  const ir=Math.round, ink='#070821';
  let ctx,seed=77;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  function dice(a,b){return ir(a+random()*(b-a));}
  function use(c){ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;return ctx;}
  function canvas(w,h){
    const c=document.createElement('canvas');
    c.width=w; c.height=h; ctx=c.getContext('2d');
    return c;
  }
  function box(x,y,w,h,col){
    ctx.fillStyle=col;
    ctx.fillRect(ir(x),ir(y),ir(w),ir(h));
  }
  function line(x,y,X,Y,col,s=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
    for(let j=0;j<=n;j++)box(x+(X-x)*j/n,y+(Y-y)*j/n,s,s,col);
  }
  function disc(x,y,w,h,col){
    h=Math.max(1,ir(h));
    for(let j=-h;j<=h;j++){
      const d=ir(w*Math.sqrt(1-(j/(h+.22))**2));
      box(x-d,y+j,2*d+1,1,col);
    }
  }
  function halo(x,y,r,color,opacity=1){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    ctx.save();ctx.globalAlpha=opacity;box(x-r,y-r,2*r,2*r,g);ctx.restore();
  }
  function star(x,y,n,c){
    box(x-n,y,n*2+1,1,c);box(x,y-n,1,2*n+1,c);
    if(n>2)box(x-1,y-1,3,3,c);
  }
  function pixels(x,y,rows,palette) {
    rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
      if(ch!=='.')box(x+i,y+j,1,1,palette[ch]);
    }));
  }
  function hearts(el,lives){
    ctx=el.getContext('2d');ctx.clearRect(0,0,49,13);
    for(let i=0;i<3;i++)pixels(i*17,0,[
      '..bbbb...bbbb..','.bppppb.bppppb.','bpwwpppbppwwppb','bpwppppppppwppb',
      'bpppppppppppppb','btppppppppppptb','.btppppppppptb.','..btppppppptb..',
      '...btppppptb...','....btppptb....','.....btptb.....','......btb......','.......b.......'
    ],i<lives?{b:ink,w:"#fff0e7",p:'#ff5676',t:'#b6215a'}:{b:ink,p:'#453659',w:'#714e78',t:'#302442'});
    el.setAttribute('aria-label',lives===1?'1 life left':lives+' lives left');
  }

  function poly(color,...v){
    const ys=v.filter((_,i)=>i%2);
    for(let y=ir(Math.min(...ys));y<Math.max(...ys);y++){
      const points=[];
      for(let i=0;i<v.length;i+=2){
        const j=(i+2)%v.length;
        if((v[i+1]>y)!==(v[j+1]>y))
          points.push(v[i]+(y-v[i+1])*(v[j]-v[i])/(v[j+1]-v[i+1]));
      }
      points.sort((a,b)=>a-b);
      for(let i=0;i<points.length;i+=2)box(points[i],y,ir(points[i+1])-ir(points[i])+1,1,color);
    }
  }

  function logo(el){
    use(el);
    const glyphs={
      A:[14,27,27,31,27,27,27],D:[30,27,27,27,27,27,30],
      E:[31,24,24,30,24,24,31],G:[15,24,24,23,27,27,15],
      H:[27,27,27,31,27,27,27],I:[31,14,14,14,14,14,31],
      L:[24,24,24,24,24,24,31],N:[19,27,31,31,31,27,25],
      O:[14,27,27,27,27,27,14],P:[30,27,27,30,24,24,24],
      R:[30,27,27,30,30,27,27],S:[15,24,24,14,3,3,30],
      T:[31,31,14,14,14,14,14],U:[27,27,27,27,27,27,14],
      W:[17,17,17,21,31,31,10]
    };
    function letters(word,x,y,w,h,dx,dy,col){
      [...word].forEach((ch,i)=>glyphs[ch].forEach((row,j)=>{
        for(let k=0;k<5;k++)if(row&(16>>k)){
          const fill=['#ffffeb','#fff7cc','#ffe8a4','#ffd47c','#ffbf5b','#ff9951','#f17b40'][j];
          box(x+i*(6*w+3)+k*w+dx,y+j*h+dy,w,h,col||fill);
        }
      }));
    }
    for(const [word,start] of [['GOLD',30],['RUSH',132]]){
      for(let i=-2;i<=2;i++)for(let j=-2;j<=5;j++)letters(word,start,3,3,3,i,j,ink);
      letters(word,start,3,3,3,0,3,'#9f3952');
      letters(word,start,3,3,3,0,0);
    }
    for(const side of [-1,1]){
      ctx.save();if(side===1){ctx.translate(246,0);ctx.scale(-1,1);}
      box(49,35,65,1,'#f9ae51');box(61,37,48,1,'#d67a48');
      star(20,16,4,'#ffe99c');box(20,16,1,1,'#fff');
      ctx.restore();
    }
    poly('#fb7524',123,31,127,36,123,42,119,36);
    poly('#ffed78',123,32,126,36,123,40,120,36);
    box(122,34,2,3,'#fffed3');
  }
  function magnet(el){
    use(el);
    pixels(1,1,[
      '..............bbbbbb......',
      '.............bwwwrrbb.....',
      '............bwwwrrrdb.....',
      '...........bwwwrrrdb......',
      '..........bwwwrrrdb.......',
      '.........bwwbrrrdb........',
      '........brrrbrrdb....bbb..',
      '.......brrrrrrdb....bwwbb.',
      '......brrrrrddb....bwwwcb.',
      '.....brrrrrddb....bwwwccb.',
      '....brrrrrddb....bwwwccb..',
      '...brrrrrddb....bwwwccb...',
      '..brrrrrddb....brrrccb....',
      '..brwrreddb...brrrrdb.....',
      '.brwwrreddbbbbrrrrdb......',
      '.brwrreerrrrrrrrrdb.......',
      '.brwrreerrrrrrrrdb........',
      '.brrrrreeeeerrrdb.........',
      '..brrrrrrrrrrddb..........',
      '..bdrrrrrrrrddb...........',
      '...bdddddddddb............',
      '....bbbbbbbbb.............'
    ],{b:ink,w:'#fff',r:'#ff5253',d:'#9e2840',c:'#7ba8d0',e:'#d23a45'});
    star(23,4,2,'#692147');
  }

  // Seeded value noise for the star clouds, rock faces and planetary terrain.
  function hash(x,y){
    let z=Math.imul(x,374761393)+Math.imul(y,668265263);
    z=Math.imul(z^(z>>>13),1274126177);
    return ((z^(z>>>16))>>>0)/4294967296;
  }
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y);
    let u=x-i,v=y-j;
    u=u*u*(3-2*u);v=v*v*(3-2*v);
    return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;
  }
  function fb(x,y){
    return noise(x,y)*.5+noise(x*2.3,y*2.3)*.28+noise(x*4.9,y*4.9)*.15+noise(x*10,y*10)*.07;
  }

  function backdrop(W,H){
    const c=canvas(W,H);
    const blue=['#0a0d27','#101338','#151940','#192353','#1f3067','#23467f','#2e6089','#4c86a6'];
    const pink=['#0a0d27','#141036','#1e1443','#321c59','#472467','#612976','#84427f','#ad668e'];
    const len=Math.min(W,H);
    seed=517;
    for(let y=0;y<H;y++){
      const v=y/H;
      for(let x=0;x<W;x++){
        const u=x/W;
        const n=fb(6*u+2,7*v+3);
        const path=v+.54*u-.79+.43*(n-.48);
        const strength=Math.max(0,1-2.95*Math.abs(path));
        const amount=clamp(Math.floor((strength*(.2+n*1.2)+n*.4+random()*.055)*6-1),0,7);
        const color=(u+.22*n>.53?blue:pink)[amount];
        box(x,y,1,1,color);
      }
    }
    for(let i=0;i<W*H/162;i++){
      const x=dice(0,W),y=dice(0,H),m=random();
      const c=m>.82?'#fff2db':m>.66?'#acc6f3':'#646d9a';
      if(m>.98){
        halo(x,y,6,'#accaff',.26);
        star(x,y,m>.993?2:1,c);box(x,y,1,1,'#ffffff');
      }else box(x,y,1,1,c);
    }
    for(let i=0;i<3;i++){
      const x=dice(0,W),y=dice(0,H*.6);
      for(let j=0;j<31;j++)box(x+j,y-j*.43,1,1,['#ffecec','#ddbfeb','#dcb7d1a1','#c5bfff63','#778cee40'][Math.min(4,Math.floor(j/6))]);
    }
    const shade=ctx.createLinearGradient(0,0,0,H);
    shade.addColorStop(0,'#06062060');shade.addColorStop(.25,'#07072800');
    shade.addColorStop(.72,'#05062100');shade.addColorStop(1,'#05071cfa');
    box(0,0,W,H,shade);
    // Fractured, backlit rock at the edge of the scene.
    for(const sign of [-1,1]){
      ctx.save();if(sign===1){ctx.translate(W,0);ctx.scale(-1,1);}
      const tones=sign<0?['#0a0a20','#161333','#34204c','#642a66','#b55081']:['#060d23','#0e1835','#202953','#305076','#517b9a'];
      const w=Math.min(len*.42,W*.27);
      for(let col=0;col<w;col++){
        const edge=H-(1-col/w)*len*.28+len*(noise(col/20,3+sign)*.103-.052)+dice(-2,2);
        for(let row=ir(edge);row<H;row++){
          const dep=(row-edge)/len;
          const v=noise((col+.66*row)/15,row/25)+.42*noise(col/6,row/8);
          const k=clamp(Math.floor(v*3.9-1.8-dep*17),0,3);
          box(col,row,1,1,tones[row-edge<1?4:k]);
        }
      }
      ctx.restore();
    }
    return c;
  }

  function planet(r){
    const n=r+4,c=canvas(n*2+1,n*2+1);
    const ocean=['#171237','#161e50','#152e72','#164992','#146fbb','#218fce','#21c1e6','#75faff'];
    const land=['#161433','#193050','#185470','#128080','#15a682','#31ca84','#84e59d','#cdffc0'];
    const vapor=['#262049','#3d4a78','#457caa','#84b2cb','#ace1e9','#dcf6ea','#fff9d3','#fffce1'];
    disc(n,n,r+2,r+2,'#214f91');
    disc(n,n,r+1,r+1,'#75ecff');
    for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
      const x=i/r,y=j/r,R=x*x+y*y;
      if(R>1)continue;
      const z=Math.sqrt(1-R),u=(x+.24*y)/(z+.98),v=(y-.24*x)/(z+.98);
      const sun=z*.57-x*.58-y*.56;
      const l=clamp(Math.floor(2.1+sun*4.9+hash(i,j)*.32),0,7);
      const terrain=fb(7*u+15,6*v+13)+.16*noise(32*u,29*v);
      const swirl=fb(4*u+2,10*v+noise(7*u,6*v)*1.95);
      let color=ocean[l];
      if(terrain>.612)color=land[l];
      if(terrain>.74)color=land[Math.max(0,l-1)];
      if(terrain>.59&&terrain<.614&&sun>.15)color='#4fe7d0';
      if(swirl>.645||Math.abs(v)>.69)color=vapor[l];
      if(swirl>.581&&swirl<.619&&noise(8*u,24*v)>.6)color=vapor[l];
      if(terrain>.64&&l<=1&&swirl<.57&&hash(j,i)>.921)color=hash(j+1,i)>.56?'#ffd276':'#ff8c55';
      if(R>.931)color=sun>-.06?'#72eafa':'#24559a';
      if(R>.962&&sun>.16)color='#c1ffff';
      box(n+i,n+j,1,1,color);
    }
    return c;
  }

  // Original little tug. The two magnetic prongs point along the negative x axis.
  function shipSprite(){
    const c=canvas(64,44);
    ctx.translate(32,22);
    const hull='#dde8ff',mid='#8294c0',low='#3b497b',red='#e94849',edge='#ff9353';
    for(const s of [1,-1]){
      ctx.save();ctx.scale(1,s);
      poly(ink,-12,6,6,20,23,20,16,10,23,4);
      poly(low,-8,7,7,18,19,18,13,9,18,6);
      poly(mid,-8,6,8,16,15,16,11,9);
      poly(red,0,12,6,17,20,17,22,19,6,19);
      box(11,14,3,4,hull);
      box(14,5,12,9,ink);box(17,6,8,7,low);
      box(22,7,4,5,'#49e2ff');box(24,8,2,3,'#fff');
      box(-17,5,39,7,ink);box(-16,7,35,3,s<0?hull:mid);
      box(-16,6,10,5,'#8d3754');box(-16,7,9,3,red);
      box(-14,7,2,3,'#fff2d1');box(5,7,4,4,'#ff9c4c');
      poly(ink,-30,5,-23,10,-13,8,-15,4,-23,6);
      box(-28,4,5,4,'#9bafde');box(-26,5,5,2,'#ff675c');
      box(-28,3,4,2,'#93fbff');
      ctx.restore();
    }
    poly(ink,-25,-3,-7,-10,9,-10,16,-5,24,-5,24,6,12,6,5,9,-8,8,-24,4);
    poly(low,-22,-3,-7,-9,7,-9,14,-4,18,-4,18,5,5,7,-6,7,-22,3);
    poly(hull,-22,-3,-7,-8,5,-8,12,-4,6,1,-14,2,-22,0);
    poly(ink,-15,-3,-7,-10,4,-10,8,-6,6,0,-12,0);
    poly('#155493',-12,-3,-6,-8,3,-8,5,-6,4,-2,-11,-2);
    poly('#30dce6',-11,-3,-6,-8,3,-8,-1,-4);
    line(-7,-6,-3,-8,'#e7ffff');line(0,-8,-4,-2,low);
    box(-18,1,27,3,'#972650');box(-17,1,27,2,red);box(-16,1,7,1,edge);
    box(-7,4,10,1,mid);box(-21,-1,4,2,'#fff09e');
    box(8,-5,7,10,ink);box(9,-5,5,8,red);box(10,-4,2,3,edge);
    box(16,-3,6,7,mid);box(17,-2,4,5,low);box(22,-2,3,5,'#66ecff');
    return c;
  }
  function asteroid(){
    const c=canvas(37,37);
    poly('#371430',1,14,6,5,13,3,21,1,30,6,35,15,33,25,24,34,13,35,5,28,1,23);
    poly('#ffbc25',2,14,7,6,19,2,29,6,34,16,32,24,23,33,13,33,5,26,2,23);
    poly('#da6615',3,18,10,9,23,6,30,11,33,17,31,24,22,32,13,32,7,27);
    poly('#fff2a8',3,15,8,6,18,3,14,10,8,12,3,21);
    poly('#ffdd41',4,20,9,13,16,16,13,25,8,24);
    poly('#ff991e',7,26,15,25,13,31);
    poly('#843418',13,31,17,19,27,21,30,24,22,31);
    poly('#ffef67',16,9,20,3,27,6,22,8);
    poly('#ffb919',11,13,20,9,26,14,19,19);
    poly('#9b3d0d',21,11,26,8,32,15,31,21,24,18);
    poly('#ffab14',26,11,28,12,31,16,27,16);
    poly('#ffcb26',17,20,23,17,27,20,24,23,18,26);
    poly('#fff461',17,20,24,18,20,22);
    line(27,23,22,28,'#dc711e',2);
    box(7,9,4,3,'#ffffce');box(9,7,4,2,'#fffcca');
    box(12,18,2,3,'#fff674');box(18,13,2,1,'#fff0a9');
    return c;
  }
  function stone(size){
    const c=canvas(2*size+1,2*size+1);
    for(let j=-size;j<size;j++)for(let i=-size;i<size;i++){
      const x=i/size,y=j/size;
      const a=Math.atan2(y,x);
      const radius=.78+.07*Math.cos(4*a)+.08*Math.sin(7*a);
      const d=Math.hypot(x,y);
      if(d>radius)continue;
      const value=noise(i/5,j/5)*.7-y*.33+x*.09;
      const col=['#09091e','#1c173b','#342754','#674376','#a95d88'][clamp(Math.floor(value*4),0,4)];
      box(i+size,j+size,1,1,d>radius-.1&&y<0?'#b66b93':col);
    }
    return c;
  }
  const ship=shipSprite(),nugget=asteroid();

  const rocks=[stone(11),stone(6),stone(4),stone(8)];
  let scene,bg,world,g,stars;

  // Project after evaluating the orbit. The foreshortening is only for display.
  function project(p){
    return {x:g.cx+g.a*(g.c*p.x-g.s*g.flat*p.y),y:g.cy+g.a*(g.s*p.x+g.c*g.flat*p.y)};
  }
  function bearing(x,y){
    const dx=x*scene.width/scene.clientWidth-g.cx,dy=y*scene.height/scene.clientHeight-g.cy;
    const u=dx*g.c+dy*g.s,v=(dy*g.c-dx*g.s)/g.flat;
    if(u<=0||Math.hypot(u,v)<.3*g.a)return null;
    return clamp(ir(Math.atan2(v,u)/orbit.rad),-orbit.limit,orbit.limit);
  }
  function prepare(el,m){
    scene=el;
    const aspect=el.clientWidth/el.clientHeight;
    const H=ir(Math.max(320,224/aspect)),W=ir(aspect*H),ratio=H/el.clientHeight;
    const vertical=aspect<.94;
    const theta=vertical?1.22:-.115;
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    const top=Math.max(rect('#logo').bottom,rect('#hud').bottom,rect('nav').bottom)*ratio+4;
    const low=Math.min(rect('.meter').top,rect('footer').top)*ratio-5;
    if(!bg||bg.width!==W||bg.height!==H){
      scene.width=W;scene.height=H;
      bg=backdrop(W,H);
      stars=Array.from({length:42},()=>[dice(0,W),dice(0,H),random()*tau]);
    }
    g={W,H,cx:0,cy:0,a:1,c:Math.cos(theta),s:Math.sin(theta),flat:vertical?.72:clamp(1.03/aspect,.54,.77)};
    // Fit the complete pass, both extreme bearings and the exhaust inside the HUD.
    let left=0,right=0,up=0,down=0;
    function include(p,pad){
      const pt=project(p);
      left=Math.min(left,pt.x-pad);right=Math.max(right,pt.x+pad);
      up=Math.min(up,pt.y-pad);down=Math.max(down,pt.y+pad);
    }
    for(let i=0;i<144;i++){
      include(ellipse(m,i*tau/144,0),.035);
      include(ellipse(m,i*tau/144,m.shift),.105);
      if(m.expedition)include(position(m,i*m.period/144),.18);
      if(m.value)for(const angle of [-40,40])include(ellipse(m,i*tau/144,angle),.11);
    }
    for(let j=-orbit.limit;j<=orbit.limit;j+=3){
      const rail=m.peri+(m.expedition?.15:0);
      include(rotate(rail+.58,0,j),.208);
      include(rotate(rail+.9,0,j),.052);
    }
    g.a=Math.max(1,Math.min(W*.95/(right-left),(low-top)/(down-up)));
    g.cx=ir((W-(right+left)*g.a)/2);
    g.cy=ir((top+low-(up+down)*g.a)/2);
    const radius=ir(.29*g.a);
    if(!world||world.width!==2*radius+9)world=planet(radius);
    use(scene);
  }
  function strokePath(at,n,col,dash=0){
    let prev=at(0),dist=0;
    for(let j=1;j<=n;j++){
      const p=at(j/n);
      if(!dash||dist%(1.65*dash)<dash)line(prev.x,prev.y,p.x,p.y,col);
      dist+=Math.hypot(p.x-prev.x,p.y-prev.y);
      prev=p;
    }
  }
  function sight(p,q,col,dash){
    strokePath(t=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t}),100,col,dash);
  }
  function diamond(p,r,col){
    const x=ir(p.x),y=ir(p.y);
    for(const i of [-1,1])for(const j of [-1,1])line(x+i*r,y,x,y+j*r,col);
  }
  function field(p,r,col){
    const k=ir(r*.46);
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=p.x+i*r,y=p.y+j*r;
      line(x,y,x-i*k,y,ink,2);line(x,y,x,y-j*k,ink,2);
      line(x,y,x-i*k,y,col);line(x,y,x,y-j*k,col);
    }
    star(p.x,p.y,2,col);
  }
  function drawShip(p,scale,heading,clock,burn){
    ctx.save();ctx.translate(ir(p.x),ir(p.y));ctx.rotate(heading);ctx.scale(scale,scale);
    const f=38+ir(2*Math.sin(clock*37))+burn*19;
    halo(30,0,30+burn*14,'#27c8ff',.55);
    for(const s of [-1,1]){
      poly('#317aff',24,s*6,24,s*12,f-2,s*10,f+5,s*9);
      poly('#96faff',24,s*7,24,s*11,f,s*9);
      box(25,s*9-1,7,2,'#fbffec');
    }
    poly('#3864df',24,-4,f+9,0,24,5);
    poly('#39f6fb',24,-3,f+3,0,24,4);
    poly('#fffac9',24,-2,f-3,0,24,3);
    ctx.drawImage(ship,-32,-22);
    ctx.restore();
  }
  function drawGold(p,size,clock){
    if(size<1)return;
    const x=ir(p.x),y=ir(p.y);
    halo(x,y,size*1.15,'#ff8616',.78);
    ctx.save();ctx.translate(x,y);ctx.rotate(.31*clock);
    ctx.drawImage(nugget,-size/2,-size/2,size,size);
    ctx.restore();
    for(let j=0;j<3;j++){
      const angle=j*2.36-.55*clock,twinkle=Math.cos(5*clock+j*2);
      const sx=x+Math.cos(angle)*size*.55,sy=y+Math.sin(angle)*size*.55;
      if(twinkle>-.6)star(sx,sy,ir(1.4+1.6*twinkle),'#fff4a2');
      box(sx,sy,1,1,'#ffffff');
    }
  }
  function trail(m,time,clock){
    const tail=i=>project(position(m,time-i*m.period));
    const colors=['#f7a34340','#e3843c9e','#f79229','#ffbc2d','#ffdf5e','#fffdb0'];
    let prev=tail(.26);
    for(let j=1;j<=152;j++){
      const t=j/152,p=tail(.26*(1-t));
      line(prev.x,prev.y,p.x,p.y,colors[Math.floor(5.999*t)],t>.8?2:1);
      prev=p;
    }
    for(let j=0;j<46;j++){
      const t=(j/46+clock*.35)%1,p=tail(t*.17);
      const scatter=(1-.5*t)*g.a*.072;
      const x=p.x+scatter*(hash(j,2)-.5),y=p.y+scatter*(hash(j,1)-.5);
      box(x,y,t<.22?2:1,1,colors[Math.floor(5.9*(1-t))]);
    }
  }
  function draw(run){
    use(scene);
    const {m,time,clock,aim,shot}=run,{W,H,cx,cy,a}=g;
    const age=shot?shot.age:0;
    const lock=shot||orbit.measure(m,aim,time);
    const aligned=lock.aligned&&(run.guide.alignment||!!shot);
    const live=aligned&&lock.inTime;
    const pull=shot?.success?clamp((age-.2)*1.65,0,1):0;
    const burn=shot?Math.max(0,1-age*1.8):0;
    const old=project(ellipse(m,0,0)),target=project(position(m,0));
    const at=(bearing,r=m.peri)=>project(rotate(r,0,bearing));
    const radius=m.radius??m.peri;
    const ret=at(aim,radius),tug=at(aim,radius+.58-burn*.075);
    const heading=Math.atan2(tug.y-cy,tug.x-cx);
    const nose={x:tug.x-a*.178*Math.cos(heading),y:tug.y-a*.178*Math.sin(heading)};
    const current=run.pass===m.passes?m:{...m,shift:m.shift*run.pass/m.passes};
    const rock=project(position(current,time));
    const center={x:cx,y:cy};
    const signal=shot&&!shot.success?'#ff765f':aligned?'#83ffe4':'#7cd5ff';
    ctx.drawImage(bg,0,0);
    for(const [x,y,s] of stars){
      if(Math.sin(clock*1.83+s)>.92)star(x,y,1,'#a9c7fa');
      else box(x,y,1,1,'#7988c5');
    }
    for(const [j,[x,y]] of [[.05,.31],[.102,.245],[.92,.64],[.966,.6]].entries()){
      ctx.drawImage(rocks[j],ir(x*W-9+2*Math.sin(clock*.5+j)),ir(y*H-7+3*Math.cos(clock*.52+j)));
    }
    if(m.expedition){
      strokePath(t=>project(position(m,t*m.period)),520,'#da8a38');
      for(let j=0;j<3;j++){
        const p=project(position(m,(j-1)*m.period*.133));
        diamond(p,j===m.slot?6:3,j===m.slot?'#85ffe2':'#ffbe50');
      }
      if(m.binary){
        const p=project(orbit.companion(m,time));
        halo(p.x,p.y,.18*a,'#fc78ba',.9);
        diamond(p,6,'#e8468e');diamond(p,4,'#ffb578');star(p.x,p.y,2,'#fff6b2');
      }
    }else if(shot)strokePath(t=>project(ellipse(m,t*tau,m.shift)),520,'#da8a38');
    strokePath(t=>project(ellipse(m,t*tau,0)),640,'#aaccee',5);
    sight(center,old,'#a2bbdc',3);
    diamond(old,4,'#f5f6ff');
    for(let j=1;j<run.pass;j++){
      const mark=at(m.shift*j/m.passes);
      sight(center,mark,'#b1805d',4);
      diamond(mark,2,'#ffd070');
    }
    const opacity=!shot&&m.eccentricity<.1?.30:1;
    if(!m.expedition&&m.shift&&(shot||run.guide.marker)){
      ctx.globalAlpha=opacity;
      sight(center,target,'#ffbd55',2);
      diamond(target,5,'#ffbd42');
      star(target.x,target.y,1,'#fff2b2');
      if(shot)strokePath(t=>at(t*m.shift,m.peri*.76),40,'#ffc049');
      ctx.globalAlpha=1;
    }
    strokePath(t=>at(-42+t*84,radius+.58),220,'#6494c7a0');
    for(let j=-42;j<=42;j+=6){
      const p=at(j,radius+.58);
      if(j%18===0||Math.abs(j)===42)star(p.x,p.y,1,'#aad8fe');
      else box(p.x,p.y,1,1,'#ffffff');
    }
    halo(cx,cy,.46*a,'#1bcdff',.61);
    ctx.drawImage(world,cx-(world.width-1)/2,cy-(world.height-1)/2);
    sight(nose,ret,signal,3);
    if(live)halo(ret.x,ret.y,a*.22,'#34ffe4',.52);
    if(run.other&&!shot){
      const other=project(position(run.other,run.otherTime));
      ctx.globalAlpha=.65;
      strokePath(t=>project(ellipse(run.other,t*tau,run.other.shift)),270,'#6592a6',5);
      drawGold(other,a*.128,clock);
      ctx.globalAlpha=1;
      diamond(rock,Math.max(8,ir(a*.14)),'#7effd5');
    }
    const delayed=m.echo&&!shot;
    trail(current,delayed?time-m.echo:time,clock);
    if(m.echo){
      const echo=project(position(current,time-m.echo));
      sight(center,echo,'#78edff',4);
      halo(echo.x,echo.y,a*.14,'#40afff',.9);
      diamond(echo,6,'#78edff');star(echo.x,echo.y,2,'#fff');
      if(shot)sight(echo,rock,'#78edff',3);
    }
    if(shot&&age<.95){
      const tip=shot.success?rock:ret;
      const reach=clamp(age*6,0,1)*(1-pull);
      const px=nose.x+(tip.x-nose.x)*reach,py=nose.y+(tip.y-nose.y)*reach;
      line(nose.x,nose.y,px,py,signal,3);
      line(nose.x+1,nose.y+1,px+1,py+1,'#faffff');
      halo(px,py,a*.18,signal,.95);
      if(age>.18)for(let j=0;j<27;j++){
        const d=(age-.18)*(.12+hash(j,33)*.26)*a;
        const sx=tip.x+d*Math.cos(j*2.4),sy=tip.y+d*Math.sin(j*2.4);
        if(age<.66+hash(j,76)*.26)star(sx,sy,age<.38?1:0,j%2?signal:'#fff5bf');
      }
    }
    if(!delayed)drawGold({x:rock.x+(nose.x-rock.x)*pull,y:rock.y+(nose.y-rock.y)*pull},a*.209*(1-pull*.98),clock);
    field(ret,ir(.112*a)+(live?1:0),signal);
    // Display the exact angular acceptance interval outside the asteroid sprite.
    const dial=radius+.185;
    strokePath(t=>at(aim+(2*t-1)*m.tolerance,dial),40,signal);
    for(const side of [-1,1]){
      const sideAngle=aim+side*m.tolerance;
      const p=at(sideAngle,dial-.028),q=at(sideAngle,dial+.028);
      line(p.x,p.y,q.x,q.y,signal);
    }
    if(shot||run.guide.marker){
      ctx.globalAlpha=opacity;
      const mark=at(m.bearing??m.shift,dial);
      diamond(mark,3,ink);diamond(mark,2,'#ffb623');star(mark.x,mark.y,1,'#ffef9c');
      ctx.globalAlpha=1;
    }
    drawShip(tug,a*.0066,heading,clock,run.turn?1:burn);
  }
  return {prepare,draw,bearing,logo,hearts,magnet};
})();
