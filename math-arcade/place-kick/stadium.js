// All the art uses a small, integer pixel grid. The stands are cached on resize.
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
    const logo = str==='KICK LAB';
    const x=logo?30:(canvas.width-12*str.length)/2;
    const colors=Array.from(str,(_,i)=>logo?i>=5:win).map(g=>g?'#ffde44':'#ffffff');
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
    const cx=round(W/2), grass=round(H*.485), gy=round(H*.556);
    const half=round(Math.min(H*.417,W*.397)), gh=round(half*2/3);
    const left=cx-half, right=cx+half, bar=gy-gh;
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
    const top=x=>round(H*(.325-.092*((x-cx)/cx)**2));
    for(let i=0;i<2;i++){
      for(let x=0;x<W;x++){
        const h=H*(.31+i*.025+.012*Math.sin(.18*x)+.022*Math.sin(.068*x+3*i)+.008*rnd());
        rect(x,h,1,grass-h,i?'#457fba':'#77bcdc');
      }
    }
    // Two trussed light towers beyond the seating.
    const beam=round(Math.min(W*.345,half+27));
    for(const side of [-1,1]){
      const tx=cx+beam*side;
      const s=W<320?2:3;
      const ty=Math.min(top(tx)-s*3-4,Math.max(round(H*.15),headerEnd+s*3+6));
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
      for(let offset=7;offset<cx-half;offset+=128){
        const x=sign<0 ? left-offset-128 : right+offset;
        for(let j=0;j<13;j++){
          if(j>2&&j<10)continue;
          line(x+4+j*9,grass-3,x+9+j*9,grass-9,j%2?'#4a91d3':'#ffcb40',2);
        }
        word('KICK LAB',x+38,grass-9,'#91ddff');
      }
    }
    // Perspective turf bands, markings, and small blades of grass.
    const edge=gy+round(.073*H);
    for(let y=grass;y<=H;y++){
      const u=(y-grass)/(H-grass), w=half*(.36+u*.44);
      rect(0,y,W,1,u<.58?'#23bb68':'#1cb463');
      for(let i=-12;i<12;i+=2) rect(cx+i*w,y,w+1,1,u<.58?'#24ca70':'#26bf69');
      if(y<gy)rect(0,y,W,1,'#0b763542');
      if(y===gy||y===gy+1)rect(0,y,W,1,'#d7ffdf');
      const edgeX=round(half*(1.51+(y-gy)/H*2.6));
      if(y>=gy&&y<=edge){
        rect(cx-edgeX,y,3,1,'#e6fee0');rect(cx+edgeX-3,y,3,1,'#e6fee0');
        if(y>=edge-1)rect(cx-edgeX,y,edgeX*2,1,'#e6fee0');
      }
      if(y>H*.58)rect(0,y,W,1,'rgba(3,72,65,'+((y-H*.58)/H*.65)+')');
    }
    for(let i=0;i<W*2.5;i++){
      const x=rnd()*W,y=grass+(H-grass)*rnd();
      rect(x,y,rnd()*2+1,1,pick(['#00834950','#95f28e62','#00584430']));
    }
    // The net sits behind the white frame and the keeper.
    const back=gy-round(gh*.16);
    rect(left,bar,2*half,gh,'#0927447c');
    rect(left+3,bar+2,2*half-6,back-bar-1,'#0b2342af');
    for(let y=bar+1;y<back;y+=5) rect(left+1,y,half*2,1,'#ceecff76');
    for(let x=left+1;x<=right;x+=5){
      rect(x,bar,1,back-bar,'#dbfbff80');
      line(x,back,x+(x-cx)*.05,gy,'#e4ffff96');
    }
    rect(left+1,back,2*half,1,'#abcce4');
    for(let k=0;k<2;k++){
      const x=k?right:left-3;
      rect(x-1,bar-3,6,gh+4,'#213e57');rect(x,bar-3,4,gh+4,'#b5d5e1');
      rect(x,bar-3,3,gh+3,'#fffef0');
      rect(x,gy,5,1,'#a4c9ca');
    }
    rect(left-4,bar-4,half*2+9,1,'#293e65');
    rect(left-3,bar-3,half*2+7,4,'#b5d5e1');
    rect(left-3,bar-3,half*2+7,3,'#ffffff');
    return {layer,W,H,cx,gy,half,gh};
  }

  function keeperFrame(step,dive){
    const c=document.createElement('canvas');
    c.width=60;c.height=52;
    ctx=c.getContext('2d');
    // Local origin at the keeper's feet. Right-facing dive is mirrored in play.
    ctx.translate(30,51);
    const bob=step%2;
    const skin='#f09458', sky='#f8faff', navy='#152551';
    for (const side of [-1,1]){
      ctx.save();
      ctx.scale(side,1);
      const dx=(step-1)*side;
      const knee=9+dx,foot=11+dx;
      line(2,-18,knee-3,-11,ink,7);
      line(knee-3,-11,foot-2,-4,ink,6);
      line(knee-2,-10,foot-1,-4,'#e84c21',4);
      rect(knee-2,-11,5,2,'#ffbc32');
      rect(foot-3,-5,9,5,ink);
      rect(foot,-4,4,1,'#6d8cd0');
      rect(foot+3,-2,3,1,sky);
      rect(foot-2,-1,1,2,ink);rect(foot+3,-1,1,2,ink);
      line(0,-19,knee-3,-15,ink,7);
      line(2,-18,knee-2,-15,'#253b70',5);
      line(knee-1,-15,knee+2,-15,'#6b83b2',1);
      ctx.restore();
    }
    ctx.translate(0,bob);
    // Gloves cover a wider span during a dive.
    for(const side of [-1,1]){
      ctx.save(); ctx.scale(side,1);
      const hand=dive?22:16+step%2,hy=dive?-38:-22+step%2;
      line(4,-32,10,-25,ink,7);
      line(5,-31,11,-25,'#ff6425',5);
      line(7,-31,13,-25,'#ffb73c',2);
      line(11,-25,hand-3,hy-4,ink,7);
      line(12,-24,hand-2,hy-3,'#ff7924',5);
      rect(hand-4,hy-4,8,8,ink);rect(hand-3,hy-5,5,10,ink);
      rect(hand-3,hy-3,6,5,'#b0dff3');rect(hand-2,hy-4,4,5,sky);
      rect(hand-4,hy-2,2,3,sky);rect(hand+2,hy+1,2,2,'#72a9da');
      ctx.restore();
    }
    rect(-6,-34,13,18,ink);
    rect(-8,-32,17,8,ink);rect(-7,-26,15,9,ink);
    rect(-7,-31,15,7,'#ff8c28');rect(-6,-27,13,9,'#e94424');
    rect(-5,-32,10,12,'#ff7122');rect(-5,-31,2,7,'#ffbc3e');
    rect(-4,-20,4,1,'#c82f28');rect(3,-29,3,3,sky);rect(4,-28,1,2,'#e24724');
    rect(-4,-35,9,4,navy);rect(-2,-35,5,3,'#c76346');
    rect(-5,-46,11,13,ink);rect(-7,-43,15,7,ink);
    rect(-6,-41,13,4,skin);rect(-4,-42,9,7,skin);rect(-3,-41,7,7,'#ffb66c');
    rect(-4,-41,3,2,'#753537');rect(2,-41,3,2,'#753537');
    rect(-3,-40,2,3,ink);rect(2,-40,2,3,ink);rect(0,-37,1,1,skin);
    rect(-1,-36,3,1,'#ab4738');
    rect(-6,-46,13,5,ink);rect(-4,-48,9,4,ink);rect(-2,-49,3,2,ink);
    rect(4,-47,3,3,ink);rect(-4,-46,5,2,'#344875');rect(1,-47,3,1,'#536590');
    rect(-5,-44,3,2,'#25355a');rect(-5,-42,2,2,ink);
    return c;
  }
  const keepers=[keeperFrame(0,false),keeperFrame(1,false),keeperFrame(2,false),keeperFrame(1,true)];

  function draw(canvas,p,state) {
    const {layer,W,H,cx,gy,half,gh}=p;
    ctx=canvas.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(layer,0,0);
    const unit=half/3.66;
    const {goalie,aim,progress,distance,ready,clock,dive,result,power}=state;
    const spot=round(.81*H);
    const size=round(Math.min(.164*H,W*.22));
    const goalSize=Math.max(5,round(.058*gh*2));
    const travel=t=>t/(2.25-1.25*t);
    if(state.tint)rect(0,gy+2,W,H-gy,state.tint);
    if(state.target!==null){
      const x=cx+unit*state.target;
      rect(x-.42*unit,gy-gh,.84*unit,gh,'#68ffe67a');
      rect(x-.42*unit,gy-4,.84*unit,4,'#80ffce');
    }
    if(state.split){
      const seam=round(spot+(gy-goalSize*.55-spot)*travel(.5));
      rect(0,gy+2,W,seam-gy-2,'#14568565');
      for(let i=0;i<W;i+=10)rect(i,seam,6,1,'#ffde67');
    }
    const kx=cx+unit*goalie,ky=gy+2,kh=round(gh*.76);
    const dt=dive*1.12;
    oval(kx,ky,round(kh*(.34+Math.abs(dt)*.18)),2,'#063c4e8c');
    ctx.save();
    ctx.translate(round(kx),ky-round(kh*.5)+Math.abs(dt)*kh*.15);
    ctx.rotate(dt);
    const phase=[0,1,2,1][Math.floor(clock*6)%4];
    const sprite=keepers[Math.abs(dt)>.24?3:phase];
    const kw=round(kh*60/52);
    ctx.drawImage(sprite,-round(kw/2),-round(kh/2),kw,kh);
    ctx.restore();

    // A perspective interpolation keeps the aim guide on the grass.
    const tx=cx+unit*aim,ty=gy-goalSize*.55;
    if(ready) {
      const n=10;
      for(let i=1;i<n;i++){
        const f=i/n, r=round(2.55-1.58*f);
        if(f*Math.hypot(tx-cx,ty-spot)<size*.56)continue;
        oval(cx+(tx-cx)*f,spot+(ty-spot)*f+1,r,r,'#08754a7a');
        oval(cx+(tx-cx)*f,spot+(ty-spot)*f,r,r,f<power?'#ffdf33':'#f9fff4');
      }
      const rad=round(Math.max(7,gh*.15));
      for(let i=0;i<48;i++){
        const a=Math.PI*2*i/48;
        const xx=tx+rad*Math.cos(a),yy=ty+rad*Math.sin(a);
        rect(xx-1,yy-1,3,3,'#a3611299');
      }
      for(let i=0;i<60;i++){
        const a=Math.PI*2*i/60;
        rect(tx+rad*Math.cos(a)-1,ty+rad*Math.sin(a)-1,2,2,'#ffe24b');
      }
      for(const s of [-1,1]){
        rect(tx+rad*s-3,ty-1,7,2,'#ffec54');
        rect(tx-1,ty+rad*s-3,2,7,'#ffec54');
      }
      rect(tx-1,ty-1,3,3,'#fff');
    }
    if(state.wall!==null){
      const p=travel(.64),y=spot+(ty-spot)*p,x=cx+unit*state.wall*p,r=unit*1.34*p;
      for(const side of [-1,1]){
        const end=cx+side*unit*5*p,edge=x+side*r;
        rect(Math.min(end,edge),y-3,Math.abs(end-edge),7,'#a91f52');
        rect(edge-1,y-6,3,12,'#57ffb4');
        for(let i=0;i<3;i++){
          const a=edge+side*(6+i*13);
          if(Math.abs(a-cx)>unit*5*p)break;
          rect(a-5,y-17,10,18,ink);rect(a-4,y-16,8,10,'#fa5165');
          rect(a-3,y-23,6,7,'#ffba88');rect(a-4,y-24,8,3,ink);
          rect(a-1,y-5,2,6,'#308859');
        }
      }
    }
    const t=travel(Math.min(1,progress)),x=cx+(tx-cx)*t;
    const y=spot+(ty-spot)*t;
    const diameter=round(size+(goalSize-size)*t);
    const ground=round(y+diameter*.49);
    if(ready){
      oval(cx,ground+1,round(size*.69),3,'#deffda');
      oval(cx,ground+1,round(size*.56),2,'#8bd596');
    }
    oval(x+diameter*.08,ground,round(diameter*.61),Math.max(1,round(diameter*.13)),'#09373770');
    oval(x,ground,round(diameter*.44),Math.max(1,round(diameter*.07)),'#07353799');
    ctx.drawImage(ballFrames[Math.floor(distance*13)%16],round(x-diameter/2),round(y-diameter/2),diameter,diameter);
    if(result==='GOAL!'&&state.age<1.6){
      for(let j=0;j<64;j++){
        const dx=(j%2?1:-1)*(half+state.age*(((j*73)%95)-55));
        const height=gy-(62+(j*19)%90)*state.age+99*state.age*state.age;
        if(height>gy+4)continue;
        rect(cx+dx,height,2,3,['#ffdf3c','#ff6179','#fff','#36f3e7'][j%4]);
      }
    }
  }
  return {stadium,draw,title};
})();
