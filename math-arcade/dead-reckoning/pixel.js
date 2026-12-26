// Integer-pixel drawing primitives, hearts and ghost shared in style with Hidden Attraction.
const px = (() => {
  const ir=Math.round, ink='#080d22';
  let ctx;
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
  const shades={b:ink,c:'#86b2ed',s:'#bedfee',w:'#fffdee',p:'#fb7f99',t:'#962852',g:'#7affd5'};
  function ghost(boo){
    const c=canvas(34,32);
    pixels(0,0,[
      '.............bbbbbbbb.............',
      '...........bbwwwwwwwwbb...........',
      '.........bbwwwwwwwwwwwwbb.........',
      '........bwwwwwwwwwwwwwwwwb........',
      '.......bwwwwwwwwwwwwwwwwwsb.......',
      '......bwwwwwwwwwwwwwwwwwwwsb......',
      '......bwwwwwwwwwwwwwwwwwwwsb......',
      '.....bwwwwwwwwwwwwwwwwwwwwwsb.....',
      '.....bwwwwwwwwwwwwwwwwwwwwwsb.....',
      '.bbb.bwwwwwwwwwwwwwwwwwwwwwsb.bbb.',
      'bwwwbwwwwwwwwwwwwwwwwwwwwwwwsbwwwb',
      'bwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwb',
      'bwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwsb',
      '.bwwwwwwwwwwwwwwwwwwwwwwwwwwwwwsb.',
      '.bswwwwwwwwwwwwwwwwwwwwwwwwwwwssb.',
      '..bswwwwwwwwwwwwwwwwwwwwwwwwwscb..',
      '...bsswwwwwwwwwwwwwwwwwwwwwwscb...',
      '....bbwwwwwwwwwwwwwwwwwwwwwsbb....',
      '.....bwwwwwwwwwwwwwwwwwwwwssb.....',
      '.....bwwwwwwwwwwwwwwwwwwwwssb.....',
      '.....bwwwwwwwwwwwwwwwwwwwwwscb....',
      '....bswwwwwwwwwwwwwwwwwwwwwscb....',
      '....bswwwwwwwwwwwwwwwwwwwwsscb....',
      '....bswwwwwwwwwwwwwwwwwwwwwsscb...',
      '...bswwwwwwwwwwwwwwwwwwwwwwsscb...',
      '...bswwwwwwwsswwwwwwwwssswwssscb..',
      '...bsswwwwwsscsswwwwwsscsswssscb..',
      '...bcsswwsscbccsswwsscbccsssscb...',
      '....bccccccb.bccccsscb.bcccccb....',
      '.....bbbbbb...bbccccb...bbbbb.....',
      '................bbbb..............'
    ],shades);
    for(const x of [10,22]){
      disc(x,11,boo?3:2,boo?4:3,ink);
      box(x-1,9,2,2,'#fff');
      box(x-2,15,4,2,shades.p);
    }
    if(boo){
      disc(16,18,4,4,ink);box(13,16,1,2,'#fff');box(19,16,1,2,'#fff');
      disc(16,20,2,1,shades.t);box(15,20,3,2,shades.p);
    }else{
      box(13,14,7,2,ink);box(14,16,5,2,ink);box(15,17,3,2,shades.p);
    }
    return c;
  }
  const spirit=ghost(false);
  function hearts(el,lives){
    ctx=el.getContext('2d');ctx.clearRect(0,0,66,13);
    for(let i=0;i<4;i++)pixels(i*17,0,[
      '..bbbb...bbbb..','.bppppb.bppppb.','bpwwpppbppwwppb','bpwppppppppwppb',
      'bpppppppppppppb','btppppppppppptb','.btppppppppptb.','..btppppppptb..',
      '...btppppptb...','....btppptb....','.....btptb.....','......btb......','.......b.......'
    ],i<lives?{...shades,p:'#ff5676',t:'#b6215a'}:{b:ink,p:'#453659',w:'#714e78',t:'#302442'});
    el.setAttribute('aria-label',lives+' lives left');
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
  function logo(c){
    use(c);
    const type={
      A:[14,27,27,31,27,27,27],C:[15,27,24,24,24,27,15],
      D:[30,27,27,27,27,27,30],E:[31,24,24,30,24,24,31],
      G:[15,27,24,23,19,19,15],I:[31,14,14,14,14,14,31],
      K:[27,27,30,28,30,27,27],N:[19,27,31,31,31,27,25],
      O:[14,27,27,27,27,27,14],R:[30,27,27,30,30,27,27]
    };
    function print(dx,dy,col){
      for(const [name,start] of [['DEAD',32],['RECKONING',103]]){
        [...name].forEach((ch,i)=>type[ch].forEach((row,j)=>{
          for(let k=0;k<5;k++)if(row & (16>>k)){
            box(start+i*15+dx+2*k,5+dy+j*3,2,3,col||['#fffdeb','#ffebb7','#ffcd78','#ffa153'][Math.floor(j/2)]);
          }
        }));
      }
    }
    for(let i=-2;i<=2;i++)for(let j=-2;j<=5;j++)print(i,j,ink);
    print(0,3,'#81374a');print(0,0);
    for(const d of [-1,1]){
      ctx.save();ctx.translate(d<0?0:264,0);ctx.scale(-d,1);
      for(let j=0;j<3;j++){
        const x=2+j*6, y=8+j*6;
        box(x-1,y-1,30-x,6,ink);
        box(x,y,28-x,3,'#b55246');box(x,y,28-x,2,'#ffc967');
      }
      ctx.restore();
    }
    for(const [s,col] of [[7,ink],[5,'#eb872c'],[3,'#fff9b6']])
      poly(col,94,16-s*1.75,94+s,16,94,16+s*1.75,94-s,16);
  }
  function icon(el,which){
    use(el);
    if(which==='scan'){
      halo(16,16,16,'#1bfdfa',.32);
      for(const [d,col] of [[0,ink],[2,'#a0fff0'],[4,'#15435a']]){
        poly(col,1+d,16,8+d,7+d,23-d,7+d,30-d,16,23-d,25-d,8+d,25-d);
      }
      disc(16,16,6,6,'#67ffe2');disc(16,16,3,4,ink);
      box(14,12,3,3,'#fff');return;
    }
    if(which==='blade'){
      halo(21,10,16,'#ff6f1f',.4);
      poly('#ff6324',6,21,11,7,11,13,18,4,18,8,30,1,26,12,29,10,22,18,24,18,13,23);
      line(3,26,15,14,ink,4);line(4,26,16,14,'#d68a46',2);
      poly('#ffb432',8,19,15,11,15,15,28,3,23,14,26,13,13,23);
      poly('#fffbc4',9,19,26,5,13,23);
      line(5,15,15,25,ink,4);line(6,16,16,26,'#ffd56a',2);
      box(9,19,4,4,'#983345');box(10,20,2,2,'#fff');star(3,28,2,'#ffc957');
    }else{
      ctx.translate(15,16);ctx.rotate(-.55);
      halo(7,-3,14,'#01dfff',.7);
      box(-12,-8,25,11,ink);box(2,-6,11,7,'#2683b5');
      box(3,-5,10,2,'#bcffff');box(10,-7,2,9,'#e4b473');
      box(-13,0,8,11,ink);box(-12,0,5,10,'#894749');
      box(-11,-6,13,8,'#bb7c39');box(-10,-6,12,2,'#ffe992');
      box(-7,-5,7,6,'#11426c');box(-5,-4,2,4,'#77faff');box(-2,-4,1,4,'#66faff');
      box(-12,8,5,2,'#ffc555');
      star(15,-3,4,'#85fdff');star(15,-3,2,'#fff');
    }
  }
  return {use,canvas,box,line,disc,halo,star,poly,logo,icon,hearts,spirit,ink,ir};
})();

// A single illustrated sprite, anchored at the soles. Draw the contours at
// three times the game resolution, then sample them on the ruins' pixel grid.
const drawCaptain=(()=>{
  const sheet=document.createElement('canvas');
  const scale=3;
  sheet.width=124*scale;sheet.height=112*scale;
  const c=sheet.getContext('2d');
  c.lineJoin='round';c.lineCap='round';
  const ink='#100e21', seam='#321824', hide='#743524', wood='#a0512c', edge='#eb9252';
  const shade='#784023', bronze='#bf6927', gold='#f4ae41', light='#ffe48a';
  const navy='#1b203a', blue='#344365', ice='#a3dafa', snow='#f0ffff';
  function paint(color,d,outline=null,width=1.4){
    const p=new Path2D(d);
    if(color){c.fillStyle=color;c.fill(p);}
    if(outline){c.lineWidth=width;c.strokeStyle=outline;c.stroke(p);}
  }
  const shape=(color,d)=>paint(color,d,ink);
  const mark=(color,d,w=1)=>paint(null,d,color,w);
  function oval(x,y,rx,ry,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  }
  function between(x,y,X,Y,len,draw){
    c.save();
    c.translate(x,y);c.rotate(-Math.atan2(X-x,Y-y));
    c.scale(1,Math.hypot(X-x,Y-y)/len);
    draw();c.restore();
  }

  // The planted boot travels backwards at the ground speed. The returning
  // heel tucks up, leading into a bent knee rather than a sliding foot.
  function leg(front,moving,phase,bob){
    const f=(phase+(front?0:.5))%1;
    const swing=Math.max(0,2*f-1);
    const lift=moving?Math.sin(swing*Math.PI)*10:0;
    const hip=front?3.6:-3.4, top=43+bob;
    const stride=swing?-13*Math.cos(Math.PI*swing):13-52*f;
    const ankle=moving?stride:(front?11:-11.5);
    const foot=71-lift;
    const knee=moving?hip*.39+ankle*.61+3.1+.57*lift:(front?11.8:-8.8);
    const bend=top+(foot-top)*.51-lift*.17;

    between(hip,top,knee,bend,15,()=>{
      shape(front?'#28314d':'#17192e','M-5 -3 Q-7 4 -4.3 10 L-4 14 Q-2 17 3.6 16 L5 12 Q6 3 4 -2 Z');
      paint(front?'#455579':'#2a324f','M0 -1 Q5 1 4.6 10 L2.8 13 L3 9 L.5 10 L2 7 Z');
      paint('#131528','M-5 1 L-1 8 L-2 7 L1 12 L-3.5 11 Z');
      mark(front?'#647797':blue,'M3 2 Q5 6 4 9',.85);
      mark(navy,'M-3 9 L0 12 L-3 11');
    });
    between(knee,bend,ankle,foot,14,()=>{
      // Flared leather cuff, curved calf and narrow ankle.
      shape('#552334','M-4.4 -1 Q-5 3 -3.1 8.4 L-2.8 14 L2.4 14 Q2 11 3.6 6 L4.1 -.5 Z');
      paint(front?wood:hide,'M-3.6 2 L3 3 Q.2 7 .7 12 L-2 12 Q-1 9 -3.6 2');
      paint('#371c2a','M1.6 6 L3.1 4 L2.1 13 L.5 12 Z');
      mark(front?edge:'#b7582d','M-3 4 Q-1.4 7 -2 10',.95);
      paint(hide,'M-5 -1 L4 -1 L4 3 Q-.5 5 -5 2 Z',seam,1);
      mark('#d57139','M-4 1 Q-3 2 -1 2');
      mark(seam,'M-2 11 L1 10 M-2 12 L2 13',1);
    });
    c.save();c.translate(ankle,foot);
    if(!front&&!moving)c.scale(-.9,1);
    if(lift)c.rotate(.78*Math.sin(Math.PI*swing)*(1.3-swing));
    shape('#552530','M-3 -2 Q-.7 -.3 2 -2 Q3 1.2 7 1.5 Q10 2.6 9 4.5 L-3.7 4.5 Q-4 1 -3 -2Z');
    paint(front?wood:hide,'M-2 -1 L2 -1 L3.7 1 L7.5 2.4 L4.2 2.7 L-2 1 Z');
    mark('#df8442','M4 1.8 L7 2.3',.9);
    mark(ink,'M-3 4.3 L-1 4.3 L0 3.6 L3 4.2 L9 4.2',1.4);
    c.restore();

    // Articulated knee cups sit at the seam between the cloth and boot.
    c.save();c.translate(knee,bend);
    if(!front&&!moving)c.scale(-.88,.92);
    c.rotate(-.1+.025*lift);
    shape(shade,'M-2.9 -2 Q.6 -4.6 4.2 -3 L4.8 .5 Q3.6 3 1.3 3.8 Q-2 2.7 -2.9 -2 Z');
    paint(front?gold:bronze,'M-2 -2 Q1 -3.5 3.7 -2.5 L3.1 0 L1.2 2.2 L-1.1 1 Z');
    paint(front?bronze:'#995022','M0 -.7 L3.5 -2 L3 0 L1 2.4 Z');
    mark(front?light:gold,'M-1.5 -1.7 Q0 -2.9 2 -2.7');
    c.restore();
  }
  function duster(t,moving){
    const wind=moving?1:0;
    const wave=Math.sin(4.4*t)*1.6;
    c.save();c.translate(-5,39);
    c.transform(1,-.05*wind,-.28*wind,1-.18*wind,0,0);
    shape('#17172f',`M0 -6 Q10 -4 15 5 Q25 19 23 27 Q18 21 11 22 L15 29 Q5 28 -7 26 L-6 29 L-17 22 Q-24 ${19+wave} -27 ${27+wave} Q-30 17 -17 9 Q-5 4 0 -6 Z`);
    paint('#343055','M-19 15 Q-9 13 1 2 L8 13 L12 26 L3 22 L4 26 Q-13 23 -19 15');
    paint('#4e466a','M-9 11 L-3 7 L-12 19 L-8 21 L-16 18 Z');
    shape(hide,`M-1 -9 L6 -2 Q3 9 -14 14 Q-25 ${18+wave} -27 ${27+wave} Q-31 ${12+wave} -18 8 Q-5 3 -1 -9 Z`);
    paint(wood,`M-1 -5 Q-2 4 -16 9 Q-25 11 -27 ${21+wave} Q-20 12 -13 12 Q-1 8 -1 -5 Z`);
    mark(edge,`M-26 ${16+wave} Q-24 11 -15 9 Q-4 5 -3 1`,1.1);
    mark('#b65636','M-25 20 Q-22 16 -14.5 14.3');
    c.restore();
    shape(hide,'M6 34 Q9 37 16 46 Q24 55 20 62 Q18 55 13 52 Q6 46 6 34');
    mark(edge,'M10 40 Q22 52 20 58');
  }

  function torso(){
    // The vest continues under the breastplate, belt, and the open lapels.
    shape(navy,'M-12 26 Q-7 22 -5 19 L6 20 Q14 23 13 31 L9 42 L11 46 L1 44 L-10 46 L-8 38 Z');
    paint(blue,'M-5 33 L9 32 L7 38 L-5 39 L0 36 Z');
    mark('#11142b','M3 32 L3.5 38 M-5 36 L7 36',1.2);
    shape(bronze,'M-7 24 L3 25 L10 23 Q13 28 10 35 Q6 32 3 33 L-6 36 Z');
    paint(gold,'M-5 25 Q3 27 10 24 L10 29 L6 31 L3 30 L-4 33 Z');
    paint('#d6832b','M-2 25 L5 26 L4 29 L-.5 33 L-4 32 Z');
    mark(light,'M7 26 L7.5 30 M-4 33 L1 31 M5 25 L8 25',1);
    oval(3,28,2.5,2.7,shade);oval(3,28,1.8,1.9,light);
    oval(3,28,1.3,1.4,'#117b9c');oval(3,27.5,.8,.65,'#c4ffff');
    shape(hide,'M-11 21 L-5 17 Q-6 23 -2 26 Q-1 34 -5 40 Q-10 46 -19 48 L-11 38 L-9 29 Z');
    paint(wood,'M-9 21 L-6 20 L-5 23 L-4 28 L-8 25 Z M-4 30 L-3 34 Q-4 40 -12 44 L-7 37 Z');
    mark(edge,'M-5.5 23 Q1 37 -13 44',1);
    for(const y of [31,35,38])oval(-5-(y-31)*.3,y,.7,.7,gold);
    shape('#9a4d2c','M8 23 L10.3 19 L13 24 L10.7 34 L10 30 Z');
    shape(hide,'M-6 38 Q3 40 10 38 L10 42 Q3 44 -6 42 Z');
    mark('#e39052','M-5 39 Q2 40 8 39',.9);
    paint(shade,'M1 38 L7 38 L7 42 L1 42 Z',gold,1);
    mark(seam,'M2 40 L5 40',1.5);
    shape('#562728','M-4 40 L1 41 Q-5 45 -11 49 L-12 46 Z');
    mark(wood,'M-8 45 L-2 42',1.4);
    oval(-7.5,45,1.5,1.6,'#07739b');oval(-7.5,44,1,1,'#78feff');
    // High folded neck of the suit.
    shape('#243052','M-6 19 L8 20 L8 24 Q2 28 -4 24 Z');
    mark('#596483','M-4.6 22 Q-2 24 .5 24');
  }

  function hair(t,moving){
    const wave=Math.sin(t*4.2);
    c.save();c.translate(-1,15);c.transform(1,moving ? .18 : .045*wave,0,1,0,0);
    // Three long locks share a root under the hat but lift at different rates.
    shape('#7490bd',`M-3 -6 C-14 -2 -10 7 -28 ${5+wave} Q-25 ${10+wave} -17 8 Q-22 11 -30 ${15+wave} Q-26 ${18+wave} -19 15 L-22 19 Q-12 18 -3 8 L5 4 L5 -3 Z`);
    paint(ice,`M0 -4 Q-12 1 -11 5 Q-19 9 -26 ${6+wave} Q-22 ${10+wave} -15 7 Q-18 11 -28 ${15+wave} Q-20 ${17+wave} -12 11 L-18 17 Q-6 13 -2 4 Z`);
    paint(snow,`M-4 -3 C-11 3 -10 11 -26 ${15+wave} C-18 ${16+wave} -9 10 -4 -3 Z M-5 -3 Q-10 8 -22 7 Q-14 8 -9 5 Z`);
    mark('#d1f9ff',`M-8 7 Q-13 15 -19 17`);
    mark('#6686b0','M-5 -1 Q-8 8 -14 10');
    c.restore();
  }
  function head(t,nod){
    // Profile, visible cheek, blue eye and the hair curling past his collar.
    shape('#bc604c','M-3 10 L9 10 Q10.5 12 10.2 16 L12.6 18.8 L10.6 19.2 L10 23 L7.2 24.4 Q2 23 1 21 L-3 19 Z');
    paint('#f3ad7b','M2 13 L9.8 14 L9.6 16.2 L11.6 18.6 L9.4 19.2 L9.5 22.2 L7.5 23.3 L2.2 21 Z');
    paint('#ffdbab','M4 16 L8.6 15 L10 18.6 L8.7 19.6 L9.2 21.9 L7 22.8 L4.2 20.4 Z');
    mark('#934746','M7.1 20.4 L10.3 20.2',1);
    mark(ink,'M4.3 15 L8.6 16 L9.1 15.2',1.35);
    if(t%4.4>4.25)mark(ink,'M5 17 L9 17',1);
    else {
      paint(snow,'M4.6 16.1 L9.2 16.5 L8 18.2 L6.1 18 Z');
      oval(8,17.1,1.12,1.52,'#124e70');
      oval(7.5,17.6,.69,.7,'#33ccff');
      oval(8.5,16.6,.42,.42,'#ffffff');
    }
    paint('#7494b9','M-7 11 L5 11 L3 16 Q.4 21 4 24 Q-.5 24 -1 19 Q-5 23 -8 22 L-5 17 L-9 19 Z',ink,1);
    paint(snow,'M-6 11 L4.6 12 L2 15 Q0 18.6 2.7 22.6 Q-.3 20.8 .2 16 Q-3 21 -6.9 21.6 Q-4 19 -3 15.5 L-7.6 18 Z');
    mark(ice,'M-4 14 Q-4 17 -8 20');
    paint(ice,'M5.3 12.7 L7 13 L4.8 17 L4.5 14 Z');
    // A quick tip of the hat on a spoken clear.
    c.save();c.translate(0,11);c.rotate(.23*nod);c.translate(0,-11);
    // Swept brim and a soft dent in the crown.
    shape('#492334','M-12 10 Q-11 5 -9 1 Q-7 -1 -1 2 Q3 0 7 2 L12 10 L20 8 Q17 14 10 14 L-6 13 Q-16 16 -22 5 Q-16 8 -12 10 Z');
    paint(hide,'M-11 9 L-8 1.5 L-.5 3 Q3.6 1.5 6.5 3 L9 9 Q-1 6 -11 9');
    paint('#a34e29','M-8 2.1 L-4 3.3 L-7 5 L-8 8 L-10 8 Z');
    mark(wood,'M-4 3.6 L3 4.8 L5 3.8',1.15);
    mark('#ffbc64','M-9 3 L-8 1.6 L-4 2.6',.9);
    paint('#101828','M-11 7.5 Q1 6 10 8 L11 11 L-12 10 Z');
    paint('#28213b','M-20 7 Q-14 9 -7 11 Q-16 16 -20 7');
    paint('#984927','M-20 6.7 Q-11 10 -4 9 Q10 10 18.5 9 Q15 13 7.5 12.8 L-8 11 L-14 10 Z');
    mark('#e38e43','M-18 8 Q-12 11 0 10 Q10 11 17.3 10',1);
    mark('#331926','M-9 11 Q3 11 8 13');
    for(const x of [3,9]){
      oval(x,9,3.5,3.8,ink);oval(x,9,2.7,2.95,bronze);
      oval(x+.3,9,2,2.3,'#103456');
      mark(light,`M${x-2} 8 l1 -1.5 l2 -.1`);
      oval(x+.5,9.2,1.25,1.7,'#238eac');
      oval(x,8.4,.79,.79,snow);
    }
    c.restore();
  }

  function pauldron(x,y,far){
    c.save();c.translate(x,y);
    if(far)c.scale(-.78,.78);
    shape(shade,'M-7 0 Q-5 -6 1 -6 Q7 -5 7.5 .5 Q4 5 -3 5 Z');
    paint(bronze,'M-6 -.6 Q-3.5 -6.5 2 -5 Q6 -4 6.5 .3 Q3 2.8 -3 3 Z');
    paint(gold,'M-5 -1 Q-1 -6 2 -4.6 Q5 -4 4.5 -1 Q1 -2 -4 .8 Z');
    mark(light,'M-5 -1.4 Q-2.6 -4 0 -4.6',1.1);
    mark('#ffbe50','M-5 1.8 L-3 4 Q3 3.8 6 1.6',1.3);
    oval(4,1,1.1,1.1,shade);oval(4,.6,.62,.62,light);
    c.restore();
  }
  function sleeve(x,y,ex,ey,hx,hy){
    between(x,y,ex,ey,10,()=>{
      shape(hide,'M-3 -1 Q-5 2 -3.6 4 Q-5 6 -3.4 8.8 L-3 11 L3 11 L4 7 L3.5 0 Z');
      mark(wood,'M-2.8 1 L-2 5 L-3 7');
      mark(seam,'M-4 4 L-.5 6 M4 5 L.5 7 M-3 9 L2 8',1.1);
    });
    between(ex,ey,hx,hy,10,()=>{
      shape('#522430','M-4 -1 Q0 -2 4 -.3 L3 8 L1 10 L-3 9 Z');
      paint(wood,'M-3 0 L1 0 L-1 8 L-2 8 Z');
      mark('#f8983c','M-3 0 Q0 1.5 3 0',1.4);
      mark('#bb6f32','M-3 7 Q0 8 3 7');
    });
  }
  function glove(x,y){
    c.save();c.translate(x,y);
    shape('#65302a','M-3 -2 L.5 -3.5 L3 -2 L3 1 L1 3 L-2 3 L-3.5 .6 Z');
    mark('#d47a38','M-2 -1 L0 -2 L2 -.8');
    mark(seam,'M0 1 L2 .5');
    c.restore();
  }
  function gun(p,step){
    const kick=p.flash>0?1:0;
    c.save();c.translate(8,30);
    c.rotate(p.aim||step*.055);
    const hand=15-kick;
    sleeve(0,-1,7,4,hand,5);
    c.translate(hand,0);
    shape('#754531','M-3 0 L3 1 L0 8 L-5 9 L-3 4 Z');
    mark(gold,'M-4 8 L-1 7');
    shape('#173651','M-2 -3 L1 -4 L6 -4 L8 -3 L16 -3 L16 2 L6 2 L5 4 L-1 3 Z');
    paint('#1c81b9','M4 -2 L16 -2 L16 1 L3 1 Z');
    mark('#82ffff','M7 -1.4 L16 -1.4',1.4);
    mark(bronze,'M13 -3 L13 2 M-1 -3 L-1 2',1.8);
    mark('#824321','M-1 -3 Q1 -6 -2 -6 L-3 -5',1.6);
    mark(gold,'M13 -2.5 L13 1.4 M-2 -6 L-3 -5');
    mark('#ce872f','M3 2 Q5 7 0 6',1.3);
    shape(bronze,'M-1 -2 Q1 -5 6 -4 L8 -2 L7 2 L5 3 L0 3 Z');
    oval(4,-.5,3.2,2.7,'#194575');
    mark('#73faff','M2.5 -1.9 L2.5 1 M5.5 -1.9 L5.5 1',1.35);
    mark(light,'M1 -3 L6 -3 M14 -3 L15 -3');
    glove(-1,4.5);
    mark('#77faff','M16 -2 L16 1',1.9);
    // Use the same transform for the barrel, muzzle flare and first bolt pixel.
    const tip=c.getTransform().transformPoint({x:16,y:-.5});
    c.restore();
    return {x:Math.round(tip.x/scale)-56,y:Math.round(tip.y/scale)-100};
  }
  function blade(t,p,step,cool,check){
    const striking=p.slash>0;
    const phase=striking?1-p.slash/.31:0;
    const angle=striking?-1.4+phase*2.7:2.39-step*.13;
    const x=striking?7+Math.cos(angle)*7:-16-step*1.8+check*24;
    const y=striking?36+Math.sin(angle)*6:45+step-check*15;
    if(striking||check)sleeve(-9,28,x*.45-6,y+1,x,y);
    else sleeve(-9,28,-14+step,36,x,y);
    pauldron(-10,28,false);
    c.save();c.translate(x,y);c.rotate(angle);
    const len=striking?40:29;
    mark(ink,'M-8 0 L5 0',3.6);mark(bronze,'M-8 0 L5 0',1.5);
    c.save();c.globalAlpha=1-cool;
    c.scale(1-.94*cool,1-.45*cool);
    const aura=c.createRadialGradient(19,0,1,19,0,25);
    aura.addColorStop(0,'#ff6700cd');aura.addColorStop(1,'#ff380000');
    c.fillStyle=aura;c.fillRect(-6,-25,50,50);
    const flick=Math.sin(t*18);
    paint('#ff4817',`M3 -2 Q9 -6 13 -4 L${18+flick} -6 L17 -3 L${len-4} -3 L${len+5} 0 L17 3 L10 4 L4 2 Z`);
    paint('#ffab27',`M4 -1.5 L11 -3.2 L10 -1.8 L${len-6} -2 L${len+4} 0 L11 2.5 L4 2 Z`);
    paint('#fffee2',`M5 -1 L11 -1.5 L${len+2} 0 L10 1.5 L5 1 Z`);
    for(let i=0;i<4;i++){
      const u=(i*.25+t*1.6)%1;
      oval(6+u*(len-6),3+Math.sin(u*2.5+i)*2+u*4,.89,.72,i%2?gold:'#ff5b1c');
    }
    c.restore();
    mark(ink,'M2 -5 Q6 -4 4 0 Q6 4 2 5',3.4);
    mark(gold,'M2 -5 Q6 -4 4 0 Q6 4 2 5',1.7);
    c.restore();glove(x,y);
    if(check>.35){
      const blink=Math.floor(t*14)%2;
      mark(blink?'#ff8953':'#8fffff','M-3 31 L2 34 M-1 30 L4 32',1.8);
      mark(blink?'#ffbc52':'#7edfff','M3 26 l3 -3 l1 2 l2 -3',1);
    }
  }
  return function draw(ctx,x,y,t,p){
    // Reactions share the walk cycle. Any attack immediately takes priority.
    const age=t-p.poseAt;
    const gesture=!p.flash&&!p.slash&&age<1.14?Math.sin(Math.PI*age/1.14):0;
    const check=p.pose==='glitch'?Math.min(1,gesture*1.65):0;
    const look=p.pose==='look'&&gesture>.38;
    const cool=p.pose==='cool'?Math.min(1,gesture*1.4):check;
    const tipHat=p.pose==='hat'?gesture:p.nod?Math.sin(Math.PI*Math.min(1,(1.55-delay)/.62)):0;
    const phase=(t*108/52)%1;
    const step=p.moving?Math.sin(phase*Math.PI*2):0;
    const bob=p.moving?Math.round(-1+1.4*Math.cos(phase*Math.PI*4)):Math.round(.56*Math.sin(t*3));
    c.setTransform(scale,0,0,scale,scale*56,scale*24);
    c.clearRect(-56,-24,124,112);
    c.save();c.translate(0,bob);duster(t,p.moving);c.restore();
    leg(false,p.moving,phase,bob);leg(true,p.moving,phase,bob);
    c.save();c.translate(0,bob);
    if(p.moving)c.transform(1,0,-.08,1,3.4,0);
    if(p.slash>0&&!p.flash)c.rotate(.055*Math.sin(p.slash*10));
    const tip=gun(p,step);
    pauldron(9,27,true);
    c.save();if(look)c.scale(-1,1);hair(t,p.moving);c.restore();
    torso();
    c.save();c.translate(0,21);
    if(look)c.scale(-1,1);
    c.rotate(.27*check-.07*tipHat);c.translate(0,-21);
    head(t,tipHat);c.restore();
    blade(t,p,step,cool,check);
    c.restore();
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(p.face,1);
    if(p.inv>0&&Math.floor(t*12)%2)ctx.globalAlpha=.6;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sheet,-56,-100,124,112);
    px.halo(tip.x,tip.y,p.flash>0?14:7,'#00bbff',.65);
    px.star(tip.x,tip.y,p.flash>0?5:1,'#acffff');
    ctx.restore();
    return {x:x+tip.x*p.face,y:y+tip.y};
  };
})();
