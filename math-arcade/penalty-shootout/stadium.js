// Place Kick's bitmap lettering, ball and stands, seen from inside the goal.
const art = (() => {
  let ctx;
  const ink = '#081934';
  const round = Math.round;
  function rect(x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(x,y,X,Y,color,size=1) {
    const n = Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
    for (let i=0;i<=n;i++) rect(x+(X-x)*i/n,y+(Y-y)*i/n,size,size,color);
  }
  function oval(x,y,w,h,color) {
    for (let j=-h;j<=h;j++) {
      const d = round(w*Math.sqrt(1-(j/(h+.25))**2));
      rect(x-d,y+j,2*d+1,1,color);
    }
  }
  // Seven rows of five bits per letter.
  const type = {
    A:[14,27,27,31,27,27,27], B:[30,27,27,30,27,27,30], C:[15,24,24,24,24,24,15],
    D:[30,27,27,27,27,27,30], E:[31,24,24,30,24,24,31], F:[31,24,24,30,24,24,24],
    G:[15,24,24,27,27,27,15], H:[27,27,27,31,27,27,27], I:[15,6,6,6,6,6,15],
    J:[7,3,3,3,3,27,14], K:[27,27,30,28,30,27,27], L:[24,24,24,24,24,24,31],
    M:[17,27,31,31,27,27,27], N:[19,27,31,31,27,27,25], O:[14,27,27,27,27,27,14],
    P:[30,27,27,30,24,24,24], Q:[14,27,27,27,31,30,15], R:[30,27,27,30,30,27,27],
    S:[15,24,24,14,3,3,30], T:[31,14,14,14,14,14,14], U:[27,27,27,27,27,27,14],
    V:[27,27,27,27,27,14,4], W:[27,27,27,31,31,27,17], X:[27,27,14,4,14,27,27],
    Y:[27,27,27,14,4,4,4], Z:[31,3,6,12,24,24,31], '!':[14,14,14,14,4,0,4],
    ' ':[0,0,0,0,0,0,0]
  };
  function word(str,x,y,color,scale=1,slant=false) {
    for(let i=0;i<str.length;i++) {
      const glyph=type[str[i]];
      for(let j=0;j<7;j++) for(let k=0;k<5;k++) {
        if(glyph[j]&(16>>k)) {
          const xx=x+(6*i+k)*scale+(slant?Math.floor((6-j)*scale/4):0);
          const c=Array.isArray(color)?color[i]:color;
          rect(xx,y+j*scale,scale,scale,c);
        }
      }
    }
  }
  function title(canvas,str,win) {
    ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const logo = str==='KEEPER LAB';
    const x=logo?30:(canvas.width-12*str.length)/2;
    const colors=Array.from(str,(_,i)=>logo?i>=7:win).map(g=>g?'#ffde44':'#ffffff');
    for(let j=-2;j<=4;j++) for(let i=-2;i<=2;i++) word(str,x+i,3+j,ink,2,true);
    word(str,x,4,colors.map(c=>c==='#ffffff'?'#79b4ed':'#ef7915'),2,true);
    word(str,x,3,colors,2,true);
    if(logo){
      for(const [i,j,col] of [[5,5,'#ffdf38'],[0,10,'#fff'],[6,15,'#ffdf38']]){
        rect(i,j-1,19,4,ink);
        rect(i+1,j,17,2,col);
      }
      ctx.drawImage(ballFrames[0],9,1,21,21);
    }
  }

  // Classic black and white panel pattern, shaded independently of ball rotation.
  function ballFrame(frame) {
    const c=document.createElement('canvas');
    c.width=c.height=39;
    ctx=c.getContext('2d');
    const angle=frame*Math.PI/16;
    for(let j=-19;j<=19;j++)for(let i=-19;i<=19;i++){
      const r=Math.hypot(i,j);
      if(r>19.4)continue;
      const a=Math.atan2(j,i)+angle;
      const d=Math.PI/5;
      const f=Math.abs(((a+12*d)%(2*d))-d);
      const black=r*Math.cos(f)<6.1 || (r>12+f*8&&f<.34) ||
        (f<.035&&r>5) || (r*Math.cos(d-f)>14&&r*Math.cos(d-f)<14.8);
      const shade=r>18.4||j+i*.28>14?3:j+i*.4>8?2:r>15.5||j+i*.4>3?1:0;
      const col=black?['#182c4b','#112345','#0a1833','#08122c']:['#ffffff','#dbf5ff','#99c4df','#6089b2'];
      rect(i+19,j+19,1,1,r>18.2?ink:col[shade]);
    }
    return c;
  }
  const ballFrames=Array.from({length:16},(_,i)=>ballFrame(i));

  function stadium(width,height,headerEnd) {
    const layer=document.createElement('canvas');
    const W=layer.width=width,H=layer.height=height;
    const cx=round(W/2), gy=round(H*.933);
    const half=round(Math.min(H*1.02,W*.427));
    const bar=round(Math.max(H*.195,headerEnd+H*.043));
    const grass=round(Math.max(H*.433,bar+H*.199));
    ctx=layer.getContext('2d');
    let seed=941;
    function rnd() { seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
    const pick=(colors)=>colors[Math.floor(rnd()*colors.length)];

    // Afternoon sky and broad, stepped cloud banks.
    const sky=ctx.createLinearGradient(0,0,0,grass);
    sky.addColorStop(0,'#298eff');sky.addColorStop(.46,'#61c7fe');sky.addColorStop(.86,'#d3faff');
    rect(0,0,W,grass,sky);
    function cloud(x,y,size) {
      for(let i=0;i<8;i++){
        const xx=x+size*(i-3)*.52, h=size*(.23+rnd()*.21+Math.sin(i*.43)*.62);
        for(let j=0;j<h;j+=2) {
          const w=round(size*(.55+rnd()*.17)*Math.sqrt(1-(j/h)**2));
          rect(xx-w,y-j,2*w,2,j>h*.22?'#f3ffff':'#c9f3ff');
        }
        rect(xx-size*.7,y+3,size*(.7+rnd()*.65),1,'#ddfdff');
      }
    }
    cloud(W*.03,H*.219,15);cloud(W*.31,H*.194,6);cloud(W*.77,H*.229,14);
    cloud(W*.99,H*.155,14);cloud(W*.49,H*.293,9);cloud(W*.205,H*.255,9);
    const top=x=>round(grass-H*(.12+.058*((x-cx)/cx)**2));
    for(let i=0;i<2;i++){
      for(let x=0;x<W;x++){
        const h=H*(.31+i*.025+.012*Math.sin(.18*x)+.022*Math.sin(.068*x+3*i)+.008*rnd());
        rect(x,h,1,grass-h,i?'#457fba':'#77bcdc');
      }
    }
    // Two trussed light towers beyond the seating.
    const beam=round(half*.74);
    for(const side of [-1,1]){
      const tx=cx+beam*side;
      const s=W<320?2:3;
      const ty=bar+s*3+8;
      for(let i=-1;i<=1;i+=2){
        line(tx+2*i,ty,tx+6*i,top(tx)+4,'#1a4371',2);
        for(let j=0;j<4;j++) line(tx+3*i,ty+j*9,tx-3*i,ty+j*9+9,'#42648d');
      }
      const ww=s*6, hh=s*3;
      rect(tx-ww-2,ty-hh-2,ww*2+4,hh*2+5,'#102953');
      rect(tx-ww-1,ty-hh-2,ww*2+2,1,'#567aab');
      for(let j=0;j<3;j++)for(let i=0;i<6;i++){
        const x=tx-ww+i*s*2,y=ty-hh+j*s*2;
        rect(x,y,s*2-1,s*2-1,'#a7e8ff');
        rect(x,y,s*2-1,s*2-2,'#fffce0');
        rect(x+1,y+1,2,2,'#ffffff');
      }
    }
    const flagColors=['#ff4554','#ffe339','#fefaff','#28cbe5'];
    for(let i=-10;i<=10;i++) {
      const x=round(cx+i*Math.max(28,W/16)),y=top(x);
      if(Math.abs(Math.abs(x-cx)-beam)<21||Math.abs(x-cx)>W*.46)continue;
      rect(x,y-12,1,14,'#255381');
      rect(x+1,y-12,5,5,flagColors[(i+12)%4]);
      rect(x+6,y-11,4,5,flagColors[(i+12)%4]);
      rect(x+1,y-8,5,1,'#073c7430');
    }
    // Seating follows the curve of the stadium. Each spectator is a few pixels.
    const crowd=['#7eabe0','#fcf6d9','#e64264','#3f9bd4','#275497','#fee173','#27cfc9','#f2fbff','#ff9266'];
    for(let x=0;x<W;x++){
      const y=top(x),middle=round((y+grass-10)/2);
      rect(x,y,1,grass-y,'#14336b');
      for(const [base,c,h] of [[y-2,'#173461',7],[y-1,'#5c88bd',1],[y+1,'#2c5091',1],
        [middle,'#061d46',5],[middle+1,'#466399',2],[middle+4,'#0c2855',2]]){
        rect(x,base,1,h,c);
      }
    }
    for(let x=0;x<W;x+=3){
      const y=top(x),middle=round((y+grass-10)/2);
      if(rnd()>.04) {
        for(const [a,b] of [[y+5,middle-1],[middle+6,grass-11]]){
          if(x%54<5){rect(x,a,3,b-a,'#5278a4');continue;}
          for(let j=a;j<b-1;j+=4){
            const xx=x+Math.floor(rnd()*2),yy=j+Math.floor(rnd()*2);
            rect(xx,yy,2,1,pick(['#a9d8e7','#ffc390','#e3e6ef','#5a84ab']));
            rect(xx-1,yy+1,3,2,pick(crowd));
            if(rnd()>.82)rect(xx,yy-2,1,2,'#fff5cc');
          }
        }
      }
    }
    rect(0,grass-11,W,11,'#142852');rect(0,grass-11,W,1,'#7cc9e1');
    for(const sign of [-1,1]){
      for(let offset=22;offset<cx;offset+=128){
        const x=sign<0 ? cx-offset-128 : cx+offset;
        for(let j=0;j<13;j++){
          if(j>2&&j<10)continue;
          line(x+4+j*9,grass-3,x+9+j*9,grass-9,j%2?'#4a91d3':'#ffcb40',2);
        }
        word('KICK LAB',x+37,grass-9,'#91ddff');
      }
    }
    // Converging mowing stripes and the penalty area.
    const spot=round(grass+.235*(gy-grass));
    for(let y=grass;y<H;y++){
      const depth=(y-grass)/(gy-grass),w=half*(.13+.44*depth);
      rect(0,y,W,1,'#1ec173');
      for(let n=-10;n<10;n+=2)rect(cx+(n-.5)*w,y,round(w)+1,1,'#2cd578');
      if(y>=grass+4){
        const sideline=half*(.7+depth*3.6);
        for(const sign of [-1,1])rect(cx+sign*sideline,y,2,1,'#caffcb');
      }
      if(depth<.14)rect(0,y,W,1,'#126b7338');
      if(depth>.52)rect(0,y,W,1,'rgba(0,72,62,'+(depth-.52)*.6+')');
    }
    for(let i=0;i<3*W;i++){
      const x=rnd()*W,y=grass+(H-grass)*rnd();
      rect(x,y,rnd()*2+1,1,pick(['#13805f42','#b9ff7e57','#05934b40']));
    }
    const chalk='#e3ffdf', boxY=round(spot+(gy-spot)*.42);
    const boxW=half*.86, end=half*1.68;
    for(const s of [-1,1]){
      line(cx+s*boxW,boxY,cx+s*end,gy,chalk,2);
      line(cx+s*half*.63,spot-8,cx+s*half*1.5,gy,chalk,1);
    }
    rect(cx-boxW,boxY,2*boxW,2,chalk);
    rect(cx-half*.63,spot-8,half*1.26,1,chalk);
    for(let x=-half*.18;x<half*.18;x++)
      rect(cx+x,spot-8-5*(1-(x/(half*.18))**2),2,1,chalk);
    oval(cx,spot,7,1,'#f0ffdf');
    rect(0,gy-1,W,3,'#ffffff');
    rect(0,gy+2,W,2,'#148159');
    // The side netting never crosses the view of an incoming shot.
    const thick=Math.max(4,round(H*.023)),back=bar-14;
    const topHalf=half-round(Math.min(H*.07,half*.1));
    for(const sign of [-1,1]){
      ctx.save();ctx.translate(cx,0);ctx.scale(sign,1);
      for(let y=bar;y<gy;y++){
        const frac=(y-bar)/(gy-bar);
        const post=round(topHalf+frac*(half-topHalf));
        rect(post,y,cx-post+1,1,'#0f2c527a');
        for(let x=0;x<cx-post+10;x+=9){
          rect(post+x+round(Math.sin(frac*3)*x*.15),y,1,1,'#d5f4ffab');
        }
        if((y-bar)%10===0)line(post,y,cx,y+round((y-bar)*.06)-6,'#c7f7ffbd');
        rect(post-1,y,thick+3,1,'#123052');
        rect(post,y,thick+1,1,'#90b8d4');
        rect(post,y,thick-1,1,'#eaffff');
        rect(post+1,y,2,1,'#ffffff');
        if((y-bar)%30===4)rect(post,y,thick+1,1,'#a9d6e3');
      }
      rect(half-1,gy,thick+3,2,'#264b60');
      ctx.restore();
    }
    for(let y=bar-6;y>back;y-=5)rect(0,y,W,1,'#c6f8ff99');
    for(let x=-topHalf;x<=topHalf;x+=10)
      line(cx+x,bar,cx+x*1.07,back,'#e5ffff9e');
    rect(cx-topHalf-thick-2,bar-4,topHalf*2+thick*2+4,thick+3,'#143558');
    rect(cx-topHalf-thick-1,bar-3,topHalf*2+thick*2+2,thick+1,'#a2c9dc');
    rect(cx-topHalf-thick-1,bar-3,topHalf*2+thick*2+2,thick-1,'#fff');
    const keeperH=round(Math.min(H*.326,half*.97));
    const kickerH=round(Math.min(H*.181,keeperH*.66));
    return {layer,W,H,cx,gy,half,bar,spot,keeperH,kickerH};
  }

  function sprite(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;ctx=c.getContext('2d');ctx.translate(w/2,h);
    return c;
  }
  function glove(x,y){
    rect(x-5,y-3,10,7,ink);rect(x-4,y-5,8,10,ink);
    rect(x-4,y-2,8,5,'#90c6f8');rect(x-3,y-4,6,6,'#f8ffff');
    rect(x-2,y-3,5,1,'#fff');rect(x-2,y,3,2,'#449bec');
    rect(x-4,y,2,3,'#daf8ff');rect(x+2,y-3,1,3,'#afd4f0');
  }
  // The same #1 jersey for the live keeper and the three small poses.
  function keeperFrame(pose,bob){
    const c=sprite(64,64);
    const up=pose!=='idle',flying=pose==='dive';
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      const knee=flying?(side>0?3:6):up?5:10;
      const toe=flying?(side>0?0:10):up?7:13;
      line(0,-19,knee-4,-13,ink,8);line(knee-4,-13,toe-3,-6,ink,7);
      line(0,-18,knee-3,-13,'#233f77',6);line(knee-3,-12,toe-2,-6,'#e25126',5);
      line(knee-3,-12,toe-2,-7,'#ff9020',3);
      rect(knee-3,-12,5,2,'#ffcf4d');
      rect(toe-3,-6,8,6,ink);rect(toe,-4,7,4,ink);
      rect(toe-1,-5,4,2,'#4c638a');rect(toe+3,-3,3,1,'#eefaff');
      rect(toe-2,-1,2,2,ink);rect(toe+4,-1,2,2,ink);
      ctx.restore();
    }
    ctx.translate(0,bob);
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      const x=up?10:15,y=up?-45:-27;
      const hx=up?6:22,hy=up?-55:-31+bob;
      line(3,-36,x-4,y-4,ink,9);line(x-4,y-4,hx-4,hy-4,ink,8);
      line(4,-35,x-3,y-3,'#ee5521',7);line(x-3,y-3,hx-3,hy-3,'#fa7623',6);
      line(5,-35,x-2,y-3,'#ffb42b',3);line(x-2,y-3,hx-2,hy-3,'#ffb42b',2);
      rect(hx-3,hy+2,6,3,'#092657');glove(hx,hy);
      ctx.restore();
    }
    rect(-8,-22,17,9,ink);rect(-7,-19,15,5,'#294476');rect(-7,-18,15,1,'#5170a6');
    rect(-10,-35,21,14,ink);rect(-8,-37,17,18,ink);
    rect(-9,-34,19,11,'#db3725');rect(-7,-35,15,14,'#fe5d1b');
    rect(-7,-35,14,9,'#ff9024');rect(-5,-34,11,11,'#ff7b18');
    rect(-8,-35,17,2,'#ffcc47');rect(-8,-33,3,2,'#ffaa1b');
    rect(-7,-22,15,2,'#b73324');rect(-5,-23,5,1,'#f35616');
    rect(-2,-30,5,8,'#bd411e');rect(-2,-31,4,2,'#fffadd');
    rect(-1,-32,3,9,'#fffadd');rect(-3,-24,7,2,'#fffadd');
    rect(-5,-39,11,5,ink);rect(-3,-37,7,2,'#c9583b');
    // Head and cropped, windblown hair.
    rect(-7,-49,15,13,ink);rect(-9,-45,19,7,ink);
    rect(-8,-43,17,4,'#eb8554');rect(-5,-41,11,4,'#f9aa64');
    rect(-6,-40,2,3,'#b75738');rect(5,-41,2,3,'#b75738');
    rect(-8,-50,17,8,ink);rect(-6,-52,12,4,ink);rect(-6,-45,13,6,ink);
    rect(-4,-53,4,2,ink);rect(3,-51,5,3,ink);rect(-2,-41,7,3,ink);
    rect(-6,-49,12,5,'#162e5b');rect(-4,-51,8,3,'#223f76');
    rect(-6,-49,4,2,'#49639a');rect(0,-50,3,1,'#5a76a4');
    rect(4,-47,3,2,'#294880');rect(-5,-44,6,2,'#112a4a');
    return c;
  }
  const keepers=[keeperFrame('idle',0),keeperFrame('idle',1),keeperFrame('dive',0),keeperFrame('jump',0)];
  function keeperIcon(c,side){
    ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
    ctx.save();ctx.translate(31,24);ctx.rotate(side*1.07);
    ctx.drawImage(keepers[side?2:3],-21,-21,42,42);
    ctx.restore();
  }
  function kickerFrame(phase){
    const c=sprite(60,54);
    const stride=[0,1,-1,0,0,0][phase],kick=phase===4,follow=phase===5;
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      const lifted=(side<0&&(kick||follow));
      const knee=lifted?7:6+stride*side*3,foot=lifted?7:8+side*stride*3;
      const toe=lifted?(follow?-16:-8):stride*side<0?-8:-4;
      line(-1,-21,knee-3,-13,ink,7);line(knee-3,-14,foot-3,toe,ink,6);
      line(0,-20,knee-2,-13,'#ab5f43',5);line(knee-2,-13,foot-2,toe,'#de293f',4);
      rect(foot-2,toe-5,4,2,'#fff');
      rect(foot-3,toe-1,8,5,ink);rect(foot-2,toe,6,1,'#76ddec');
      line(0,-22,knee-3,-17,ink,8);line(1,-21,knee-2,-16,'#afc8e2',6);
      rect(knee-2,-18,5,4,'#fff');rect(knee+2,-19,1,3,'#f23454');
      const swing=phase>2?5:0;
      const hx=12+side*stride*3+swing,hy=-21-swing*2+side*stride*3;
      line(4,-34,hx-3,hy-2,ink,6);
      line(5,-33,hx-2,hy-2,'#de8651',4);
      line(4,-34,8+swing*.5,-30,ink,7);line(5,-33,9+swing*.5,-30,'#f22f50',5);
      rect(8+swing*.5,-27,5,2,'#fff');
      ctx.restore();
    }
    ctx.translate(phase>2?2:0,phase===1?1:0);
    rect(-7,-35,15,17,ink);rect(-6,-34,13,15,'#c61842');
    rect(-5,-33,11,11,'#ed2245');rect(-5,-34,11,4,'#ff5260');
    rect(-3,-35,7,3,ink);rect(-2,-34,5,2,'#ffbd77');
    rect(-4,-32,2,2,'#fff');rect(3,-32,2,2,'#fff');rect(-2,-31,5,2,'#fff');
    rect(3,-28,2,2,'#ffdc43');rect(-3,-26,2,1,'#ff9292');
    rect(-6,-46,13,13,ink);rect(-7,-43,15,7,ink);
    rect(-6,-41,13,4,'#be623c');rect(-4,-43,9,9,'#ec8e53');
    rect(-3,-42,7,7,'#ffbb77');rect(-3,-41,3,2,ink);rect(2,-41,2,2,ink);
    rect(-1,-37,3,1,'#923a34');
    rect(-7,-47,14,5,ink);rect(-5,-50,11,5,ink);rect(3,-51,3,2,ink);
    rect(-5,-47,8,3,'#4f2c44');rect(0,-49,4,2,'#824445');
    rect(-5,-46,4,1,'#aa6442');rect(-4,-44,4,3,ink);
    return c;
  }
  const kickers=Array.from({length:6},(_,i)=>kickerFrame(i));

  function draw(canvas,p,state){
    const {cx,half,gy,layer,spot,keeperH:k,kickerH:h}=p;
    const {shot,commit,time,clock,runUp,replay,result}=state;
    const {clamp,lateral,forecast,speed}=penalties;
    const u=clamp(time/shot.duration);
    const arrival=time>=shot.duration,age=Math.max(0,time-shot.duration);
    const saved=arrival&&result?.saved;
    const show=arrival||replay;
    const active=commit&&time>=commit.time;
    const ballStart=round(h*.27),ballEnd=round(k*.255);
    ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
    ctx.drawImage(layer,0,0);

    // Plant the kicker's supporting foot to the right of the spot.
    const step=runUp<.02?0:runUp<.78?1+Math.floor(runUp*6)%2:runUp<.95?3:time<.09?4:time<.35?5:0;
    const bx=cx+round((runUp*.15-(1-runUp)*.69)*h);
    const by=spot-round((1-runUp)*h*.13);
    oval(bx,by,round(h*.32),2,'#08555890');
    ctx.drawImage(kickers[step],round(bx-h*.6),by-h,round(h*1.2),h);

    const high=shot.end===0;
    const landY=high?gy-k*1.12:gy-k*.60;
    function ball(u,guess=false){
      const side=guess?forecast(shot)*u:lateral(shot,u);
      const x=cx+half*side*(.63+.37*u);
      const ground=spot+(gy-spot)*u*(.56+.44*u);
      const diameter=round(ballStart+(ballEnd-ballStart)*u);
      // Height cues for the matched kicks stay identical until they bend.
      const lift=k*.60*u + (!guess&&high?k*.52*clamp((u-.3)/.7)**2:0);
      const y=ground-ballStart*.5*(1-u)-lift-k*.38*Math.sin(Math.PI*u);
      return {x,y,ground,diameter};
    }
    function paths(){
      // At speed, show only what the player has seen. On review compare
      // the complete strike with the straight continuation of its opening.
      const n=100;
      let last=ball(0);
      for(let j=1;j<=n;j++){
        const t=j/n,pt=ball(t);
        if(t<=u&&((u-t)<.16||show)){
          line(last.x,last.y,pt.x,pt.y,'#077363',3);
          line(last.x,last.y,pt.x,pt.y,'#66ffdd',2);
        }
        last=pt;
      }
      if(show){
        for(let j=1;j<=26;j++){
          const t=j/26,v=ball(t,true);
          rect(v.x-1,v.y-1,4,4,'#936b23');rect(v.x-1,v.y-1,3,3,'#ffe053');
        }
      }
    }
    const live=ball(u);
    oval(live.x,live.ground,round(live.diameter*.6),round(live.diameter*.11),'#004b4288');
    if(!runUp){
      oval(cx,spot,round(ballStart*.76),2,'#d6ffcf');
      oval(cx,spot,round(ballStart*.57),1,'#0e805d');
    }
    const dir=active?commit.side:0;
    // Commit on input, then use any spare time for approach steps.
    // Freeze the pose at the line, including a late, unfinished dive.
    const elapsed=active?Math.min(time,shot.duration)-commit.time:0;
    const steps=active?Math.max(0,shot.duration-commit.time-(dir ? .60 : .33)):0;
    const airborne=Math.max(0,elapsed-steps);
    const phase=clamp(airborne/(dir ? .405 : .22));
    const reach=dir===Math.sign(shot.end)?Math.abs(shot.end):.83;
    const extension=Math.min(reach,(airborne+.1*Math.min(steps,elapsed))*speed);
    const angle=dir*phase*1.34;
    const stretch=.36*k;
    const idle=Math.sin(active?elapsed*18:clock*3.4);
    const shift=dir*(half*extension-stretch*Math.sin(Math.abs(angle)));
    const gx=cx+(active?shift:k*.038*idle);
    const gh=dir?k*.60-stretch*Math.cos(1.34):k*1.12-stretch;
    const pivot=gy-k*.5-phase*(gh-k*.5);
    oval(gx,gy,round(k*(.35+.18*Math.abs(dir)*phase)),round(k*.052),'#04624eb8');
    const sprite=phase>.19?keepers[dir?2:3]:keepers[idle>0?0:1];
    // During the kick the ball passes behind the keeper. A missed shot
    // then breaks into the foreground; a catch stays at glove height.
    function paintBall(x,y,size){
      ctx.drawImage(ballFrames[Math.floor(58*u)%16],round(x-size/2),round(y-size/2),size,size);
    }
    if(u>0)paths();
    if(!arrival)paintBall(live.x,live.y,live.diameter);
    ctx.save();ctx.translate(round(gx),round(pivot));ctx.rotate(angle);
    ctx.drawImage(sprite,-round(k/2),-round(k/2),k,k);
    ctx.restore();
    if(active&&airborne>0&&airborne<.24&&!arrival){
      for(let i=0;i<12;i++){
        const q=airborne/.24;
        const dx=((i*13)%21-10)*q;
        rect(cx+dir*steps*.1*speed*half+dx-dir*(k*.16+14*q),gy-2-(4+i%8)*Math.sin(q*Math.PI),2,2,i%2?'#b8fc8c':'#087753');
      }
    }
    if(arrival){
      const punch=Math.sin(clamp(age/.44)*Math.PI);
      const size=round(ballEnd*(1+(saved ? .22 : 1.04)*punch));
      paintBall(live.x+shot.end*punch*k*.16,landY+punch*(saved?0:k*.12),size);
      if(age<.43)for(let i=0;i<14;i++){
        const t=age/.43,r=size*.6+t*k*.32;
        const a=2*Math.PI*i/14;
        const x=live.x+Math.cos(a)*r,y=landY+Math.sin(a)*r;
        line(x,y,x+Math.cos(a)*5*(1-t),y+Math.sin(a)*5*(1-t),saved?'#ffef66':'#ff7372',2);
      }
      if(saved&&age<1.35)for(let i=0;i<72;i++){
        const dx=(i%2?1:-1)*(half+age*(((i*73)%103)-82));
        const y=gy-(70+(i*19)%112)*age+129*age*age;
        if(y<gy)rect(cx+dx,y,2,3,['#ffdf3c','#ff6179','#fff','#36f3e7'][i%4]);
      }
    }
    if(show&&active){
      const mark=ball(commit.time/shot.duration);
      for(let i=-5;i<=5;i++){
        const d=5-Math.abs(i);
        rect(mark.x-d,mark.y+i,2*d+1,1,d===0?ink:'#14183c');
        if(d>0)rect(mark.x-d+1,mark.y+i,2*d-1,1,'#ff739c');
      }
    }
  }
  return {stadium,draw,title,keeperIcon};
})();
