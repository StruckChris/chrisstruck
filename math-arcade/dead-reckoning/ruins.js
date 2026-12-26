// Pre-render the slower layers once per view. Only the near layers follow the Captain.
const ruins=(()=>{
  const {canvas,use,box,poly,line,disc,star,halo,ink,ir}=px;
  const metal='#282440',steel='#56527a',brass='#a7593c',snow='#b4d8f6';
  let seed;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const pick=(a,b)=>ir(a+rand()*(b-a));
  function fade(ctx,y,end,stops){
    const g=ctx.createLinearGradient(0,y,0,end);
    for(const [p,c] of stops)g.addColorStop(p,c);
    return g;
  }
  function planet(x,y,r){
    halo(x,y,2.4*r,'#ff9d80',.42);
    const band=(back)=>{
      for(let i=0;i<=720;i++){
        const a=i*Math.PI/720+(back?Math.PI:0);
        const X=Math.cos(a),Y=.195*Math.sin(a)-.29*X;
        for(const [off,h,col] of [[2.18,1,'#ffcdc37f'],[2.04,2,'#ffce9c'],[1.96,2,'#ffd9a9'],[1.89,1,'#fff0ae'],[1.58,1,'#ffebcbac']]){
          box(x+r*off*X,y+r*off*Y,1,h,col);
        }
      }
    };
    band(true);
    disc(x,y,r+1,r+1,'#ffb872');
    disc(x,y,r,r,'#ffdf99');
    disc(x-1,y-1,r-1,r-1,'#ffedbd');
    const colors=['#fffbd0','#ffe1a6','#ffca87','#fcaa79','#e48377','#b15576'];
    for(let j=-r;j<=r;j++){
      const w=Math.floor(Math.sqrt(r*r-j*j));
      for(let k=-w;k<=w;k++){
        const q=(j+.21*k)/r+Math.sin((j+.21*k)*.65)*.034;
        const n=q<-.44?0:q<-.03?1:q<.18?2:q<.47?3:q<.72?4:5;
        if(k*k+j*j<(r-1)**2)box(x+k,y+j,1,1,colors[n]);
      }
    }
    band(false);
  }
  function sky(W,H,floor,level){
    const c=canvas(W,H),ctx=use(c);
    const twilight=['#764077','#3b5287','#604193'][(level-1)%3];
    box(0,0,W,H,fade(ctx,0,floor,[[0,'#0a0e2e'],[.18,'#291e57'],[.45,twilight],[.66,'#e07484'],[.88,'#ffc081'],[1,'#e499a1']]));
    for(let i=0;i<W*.6;i++){
      const x=pick(0,W),y=pick(0,floor*.68);
      if(rand()>.94)star(x,y,rand()<.28?2:1,'#fff4d0');
      else box(x,y,1,1,rand()<.5?'#a6a7db':'#ffeedb');
    }
    const r=ir(Math.min(H*.107,W*.123)),cx=ir(W*(level%2?.35:.65)),cy=ir(floor*.445);
    planet(cx,cy,r);
    for(let i=0;i<3;i++){
      const x=pick(W*.3,W*.8),y=pick(.19*floor,.45*floor);
      if(Math.abs(x-cx)>r){
        line(x,y,x+32,y-9,'#ffddd377');line(x,y,x+10,y-3,'#ffead5');box(x,y,2,2,'#fffbe4');
      }
    }
    // Wind-sheared clouds and mountain ridges.
    for(let i=0;i<W*.14;i++){
      const x=pick(-20,W),y=pick(floor*.37,floor*.85);
      if(y<cy+r*.87&&Math.abs(x-cx)<1.6*r)continue;
      for(let n=0;n<7;n++)box(x+pick(-23,10),y+n,pick(10,57),1,n===6?'#ffccac80':'#55396548');
    }
    for(let layer=0;layer<2;layer++){
      for(let i=-60;i<W+60;i+=pick(28,83)){
        const y=pick(floor*.57,floor*.8)+layer*26, color=layer?'#483767':'#855079';
        poly(color,i-93,floor,i-20,y+14,i-16,y+15,i-3,y+2,i+1,y,i+24,y+25,i+31,y+28,i+90,floor);
        poly(layer?'#735582':'#cc839c',i-45,y+39,i-20,y+14,i-16,y+15,i-3,y+2,i+1,y,i-6,y+13,i-20,y+26,i-16,y+18);
      }
    }
    return c;
  }
  function skyline(W,H,floor){
    const c=canvas(W,H);
    for(let row=0;row<2;row++){
      const col=row?'#282246':'#51355d',edge=row?'#714162':'#8c4967';
      for(let x=-10;x<W+10;){
        const w=pick(8,24),y=floor-pick(16,65)+row*15;
        box(x,y,w,floor-y,col);box(x,y,w,2,edge);
        if(rand()<.52){
          const q=x+ir(w/2),h=pick(8,36);
          box(q-3,y-h,6,h,col);box(q-4,y-h,8,2,edge);
          line(q,y-h-8,q,y-h,col);
          if(rand()<.7)box(q,y-h-9,1,2,'#ff7976');
        }
        for(let j=y+3;j<floor;j+=5)for(let k=x+2;k<x+w-2;k+=4)
          if(rand()<.6)box(k,j,2,pick(1,3),rand()<.5?'#ed965a':'#b65f52');
        x+=w+pick(0,6);
      }
    }
    for(const x of [ir(W*.05),ir(W*.61),ir(W*.92)]){
      const y=floor-pick(56,84);
      for(let i=-1;i<=1;i++){
        const X=x+i*16,Y=y+(i===0?-23:1);
        box(X-7,Y,15,floor-Y,'#211d41');
        box(X-9,Y,19,3,metal);box(X+6,Y,2,floor-Y,'#955477');
        poly('#272141',X-8,Y,X-3,Y-6,X,Y-27,X+3,Y-6,X+7,Y);
        line(X,Y-24,X+4,Y-4,'#99526b');
        star(X,Y-26,1,'#ffb674');
        for(let j=Y+6;j<floor-10;j+=15){
          for(let k=-4;k<=4;k+=4)box(X+k,j,2,7,'#ff9d53');
          box(X-8,j+9,18,2,'#382952');
        }
        halo(X,Y+11,14,'#ff9944',.28);
      }
    }
    // Steam and sawtooth industrial roofline.
    for(let x=0;x<W;x+=pick(30,61)){
      const y=floor-pick(18,52);
      box(x,y,8,floor-y,'#241b36');box(x-1,y,10,2,'#ff9959');box(x+6,y+3,1,34,'#724260');
      for(let j=0;j<13;j++)disc(x+4+j*1.5+pick(-2,2),y-2-j*2.7,2+j*.8,2+j*.45,'#241e4617');
    }
    return c;
  }
  function structure(W,H,floor){
    const c=canvas(W,H);
    for(let x=0;x<W;x+=106){
      box(x,floor-36,7,40,ink);
      box(x-2,floor-37,11,3,'#3a304a');box(x-2,floor-38,11,1,snow);
      for(let j=0;j<106;j++){
        const y=floor-34+Math.sin(j/106*Math.PI)*12;
        box(x+j,y,1,2,ink);
        if(j%6===0)box(x+j,y,1,1,'#8f5771');
      }
      for(let j=0;j<4;j++){
        line(x+4+26*j,floor-13,x+30+26*j,floor-1,ink,2);
        line(x+4+26*j,floor-1,x+30+26*j,floor-13,ink,2);
      }
      box(x,floor-14,106,3,ink);box(x,floor-14,106,1,steel);
      box(x,floor-47,7,10,'#562e35');box(x+1,floor-46,5,8,'#ff9733');box(x+2,floor-45,3,6,'#ffeda2');
      box(x-1,floor-48,9,2,ink);box(x+2,floor-50,3,2,ink);halo(x+3,floor-42,18,'#ff7823',.48);
    }
    return c;
  }
  function bridge(W,H,floor){
    const c=canvas(W,H), ctx=use(c);
    box(0,floor,W,H-floor,'#0d1127');
    for(let x=0;x<W;x+=40){
      box(x,floor,39,10,'#393453');box(x,floor,39,2,'#8c8abe');
      box(x+1,floor+3,36,2,steel);box(x+3,floor+6,31,2,'#201c36');
      for(let j=0;j<3;j++){
        const h=pick(1,3);
        box(x+pick(0,20),floor-h,pick(5,17),h+1,snow);
      }
      for(const q of [x+3,x+34]){
        box(q,floor+5,3,3,ink);box(q,floor+5,2,1,'#d58f5b');
      }
      box(x,floor+12,40,4,'#793d39');box(x,floor+12,40,1,'#c67448');
      for(let j=0;j<4;j++)line(x+j*10,floor+26,x+6+j*10,floor+19,metal,3);
      if(x%80===0){
        box(x,floor+6,10,56,metal);box(x-1,floor+7,11,4,'#635370');
        line(x+2,floor+30,x+27,floor+53,metal,4);
        box(x+14,floor+10,13,3,'#ffae53');halo(x+20,floor+11,12,'#ff6239',.42);
      }
      if(rand()<.35)for(let k=0;k<6;k++)box(x+k*2,floor+1,1,pick(1,8),'#97d6eb');
    }
    box(0,floor+10,W,H,fade(ctx,floor+10,H,[[0,'#0a0d2200'],[.4,'#0c0d24c4'],[1,'#070a1c']]));
    return c;
  }
  function build(W,H,floor,level){
    seed=600+level%19;
    return [sky(W,H,floor,level),skyline(W+317,H,floor),structure(106*Math.ceil(W/106+1),H,floor),bridge(80*Math.ceil(W/80+1),H,floor)];
  }
  function draw(ctx,scene,cam,time){
    const [bg,city,rail,deck]=scene;
    ctx.drawImage(bg,0,0);
    ctx.drawImage(city,-ir(cam*.085),0);
    ctx.drawImage(rail,-ir(cam*.48)%106,0);
    ctx.drawImage(deck,-ir(cam)%80,0);
    for(let i=1;i<bg.width*.19;i++){
      const a=i%3+1;
      const x=((i*521.43-cam*a*.38-time*(5+a))%bg.width+bg.width)%bg.width;
      const y=(i*107.1+time*(a*6+6))%bg.height;
      if(y<bg.height*.73)box(x,y,a===3?2:1,1,a===3?'#d9eeffd9':'#fff7de88');
    }
  }
  return {build,draw};
})();

// Environmental hazards and enemies are drawn in world coordinates.
const props=(()=>{
  const {box,line,poly,disc,halo,star,ink,ir}=px;
  const plate='#37405e',light='#97889a',gold='#efae50',copper='#a65f3b';
  function sentry(ctx,time,angle,lit,blast,warning){
    const y=-88;
    // The strip stays visible even during the dark part of the rotation.
    box(-36,-3,73,4,warning?'#ff7447':'#693544');
    for(let x=-35;x<34;x+=9)line(x,-1,x+3,-4,warning?'#fff19b':'#ff9b4e',2);
    for(const x of [-36,34]){
      box(x-2,-14,5,12,ink);box(x-1,-11,3,7,copper);
      box(x-1,-15,3,3,'#ff8251');
      if(warning)halo(x,-12,16,'#ff2323',.95);
    }
    for(const x of [-4,3]){
      box(x,y,3,-y-6,'#261f39');box(x,y,1,-y-6,'#563d52');
    }
    for(let j=y+24;j<-10;j+=12)box(-5,j,13,2,'#221934');
    disc(0,y,27,27,ink);disc(0,y,25,25,copper);disc(0,y,24,24,plate);
    disc(0,y,21,21,ink);disc(0,y,19,19,'#251831');
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10,x=22*Math.cos(a),v=y+22*Math.sin(a);
      box(x-1,v-1,3,3,ink);box(x-1,v-1,2,2,i%5===0?'#ffc356':light);
    }
    for(const d of [-1,1]){
      box(d*26-4,y-10,8,19,ink);box(d*26-3,y-8,6,14,copper);
      for(let k=-6;k<=4;k+=4)box(d*26-2,y+k,4,2,'#512b34');
    }
    if(lit){
      ctx.save();ctx.translate(0,y);ctx.rotate(angle);
      box(0,-6,31,13,ink);box(8,-4,21,9,plate);box(10,-3,19,2,light);
      box(11,1,19,2,'#bc5954');box(25,-7,8,15,ink);box(26,-5,6,11,'#9d5139');
      box(30,-4,3,9,'#ffcd78');box(33,-2,2,5,'#ff5024');
      halo(33,0,15,'#ff531b',.78);ctx.restore();
    }
    disc(0,y,12,12,ink);disc(0,y,10,10,copper);disc(0,y,8,8,'#541932');
    disc(0,y,6,6,lit?'#ff4536':'#943042');
    if(lit){star(0,y,4,'#fffbdc');halo(0,y,18,'#fc321f',.44);}
    if(warning){
      const j=Math.floor(time*5)%2;
      box(-2,-55,5,9,'#fffabb');box(-2,-44,5,4,'#fffabb');
      box(-36,-36,73,32,j?'#ff422833':'#ff813022');
      for(const d of [-1,1])line(0,y+21,d*34,-4,'#ff5c49a0');
    }
    if(blast){
      box(-36,-49,73,48,'#ff521556');box(-7,y+23,15,-y-22,'#ff3e24');box(-3,y+23,7,-y-22,'#fff8ce');
      halo(0,-18,46,'#ff9133',.8);
      for(let j=-30;j<34;j+=5)line(j,-2,j*1.13,-6-12*Math.abs(Math.sin(j*50+time*27)),'#ffeda4',2);
    }
  }
  function drone(ctx,t,eye=true,echo=false,scan=false,hp=0,hurt=0,charge=0){
    const lamp=eye?'#ff5428':'#495276';
    for(let i=-1;i<=1;i++){
      const l=6+ir(Math.cos(14*t+i)*3);
      box(i*7-2,9,5,l,'#008aff');box(i*7-1,9,3,l-2,'#9afaff');
    }
    disc(0,0,17,14,ink);disc(0,-2,15,11,plate);
    box(-8,-15,17,3,ink);box(-6,-14,13,2,light);
    for(const d of [-1,1]){
      ctx.save();ctx.scale(d,1);
      poly(ink,10,-6,24,-15,23,2,17,11,9,8);
      poly(copper,13,-5,22,-11,21,2,17,8,10,6);
      line(14,-5,21,-10,gold,2);line(15,4,20,0,'#65324a',2);
      line(3,-12,10,-10,light,2);
      ctx.restore();
    }
    box(-11,7,23,5,ink);box(-8,8,17,2,copper);
    disc(0,-2,10,9,ink);disc(0,-2,8,7,hurt>0?'#fff':eye?'#992345':'#242b4a');
    disc(0,-2,6,5,lamp);
    if(eye){
      halo(0,-2,16,'#ff521d',.65);disc(0,-2,3,3,'#ffe588');box(-2,-4,3,2,'#fff');
    }
    if(hp)for(let j=0;j<hp;j++)box(j*7-hp*3,-21,5,2,'#fe936b');
    if(charge>.4){
      const w=ir(18*charge);
      halo(0,-2,16+w,'#ff3030',charge*.75);star(0,-2,w/2,'#ffefa0');
      box(-17,-27,w*2,2,'#ff7e4e');
    }
    if(scan){
      const c=echo?'#72fff0':'#687d9d';
      for(const i of [-1,1])for(const j of [-1,1]){
        box(i*25-1,j*19,2,-j*6,c);box(i*25,j*19,-i*6,2,c);
      }
      if(echo)box(-7,-25,15,3,c);
    }
  }
  function door(ctx,isOpen,end,t){
    const accent=isOpen?'#6affdf':'#ffb453';
    box(-30,-96,61,96,ink);
    box(-26,-95,53,94,isOpen?'#154454':'#2a2137');
    if(!isOpen){
      for(let i=-21;i<23;i+=7){
        box(i,-77,4,74,ink);box(i,-77,1,74,plate);
      }
      for(let i=0;i<4;i++)line(-20,-64+i*16,18,-53+i*16,'#473442',3);
    }
    for(const d of [-1,1]){
      const x=d*26;
      box(x-6,-88,13,87,ink);box(x-4,-86,9,81,plate);
      box(x-2,-85,2,81,'#6c626c');
      for(let j=-77;j<0;j+=24){
        box(x-6,j,13,8,ink);box(x-5,j+1,11,5,copper);box(x-5,j+1,11,1,gold);
      }
      box(x-6,-90,13,10,ink);box(x-5,-89,11,7,'#5c3445');
      box(x-4,-88,9,5,accent);halo(x,-84,12,accent,.5);
      if(isOpen)box(x-d*6,-76,1,76,accent);
    }
    box(-33,-103,67,15,ink);box(-31,-101,63,8,plate);box(-32,-104,65,3,'#cce0ed');
    for(let x=-24;x<=24;x+=8)box(x,-99,3,4,light);
    if(isOpen){
      halo(0,-40,41,accent,.28);
      for(let i=0;i<2;i++){
        const x=i*11-10+ir(2*Math.sin(t*4));
        line(x,-45,x+6,-39,accent,3);line(x+6,-39,x,-33,accent,3);
      }
    }else{
      disc(0,-43,13,13,ink);disc(0,-43,11,11,copper);disc(0,-43,9,9,ink);
      box(-5,-44,11,8,accent);box(-3,-50,7,7,accent);box(-1,-48,3,4,ink);
      box(0,-41,1,3,ink);halo(0,-42,24,accent,.22);
    }
  }
  return {sentry,drone,door};
})();
