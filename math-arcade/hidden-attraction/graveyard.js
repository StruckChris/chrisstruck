// Pixel art is drawn on a small canvas, then scaled by the browser.
const nightArt = (() => {
  const tau = 2*Math.PI, ir = Math.round, ink = '#0d0922';
  let ctx;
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
  const happy=ghost(false), surprised=ghost(true);
  function hearts(el,lives){
    ctx=el.getContext('2d');ctx.clearRect(0,0,49,13);
    for(let i=0;i<3;i++)pixels(i*17,0,[
      '..bbbb...bbbb..','.bppppb.bppppb.','bpwwpppbppwwppb','bpwppppppppwppb',
      'bpppppppppppppb','btppppppppppptb','.btppppppppptb.','..btppppppptb..',
      '...btppppptb...','....btppptb....','.....btptb.....','......btb......','.......b.......'
    ],i<lives?{...shades,p:'#ff5676',t:'#b6215a'}:{b:ink,p:'#453659',w:'#714e78',t:'#302442'});
    el.setAttribute('aria-label',lives+' lives left');
  }
  function title(el){
    const letters={
      H:[27,27,27,31,27,27,27],I:[31,14,14,14,14,14,31],D:[30,27,27,27,27,27,30],
      E:[31,24,24,30,24,24,31],N:[19,27,31,31,31,27,25],A:[14,27,27,31,27,27,27],
      T:[31,31,14,14,14,14,14],R:[30,27,27,30,30,27,27],C:[15,27,24,24,24,27,15],
      O:[14,27,27,27,27,27,14]
    };
    ctx=el.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    const draw=(txt,x,dx,dy,col)=>{
      for(const [i,ch] of [...txt].entries()) {
        for(let y=0;y<7;y++)for(let j=0;j<5;j++){
          if(letters[ch][y]&(16>>j)){
            box(x+dx+i*14+2*j,3+dy+3*y,2,3,col||[ '#fffde4','#ffe39f','#ffbe63'][Math.floor(y/3)]);
          }
        }
      }
    };
    for(const [txt,x] of [['HIDDEN',3],['ATTRACTION',118]]){
      for(let i=-2;i<=2;i++)for(let j=-2;j<=4;j++)draw(txt,x,i,j,ink);
      draw(txt,x,0,2,'#934363');draw(txt,x,0,0);
    }
    ctx.drawImage(happy,86,2,29,27);
  }

  function backdrop(W,H,mid,centers,r){
    const c=canvas(W,H);
    const x0=ir(W/2);
    let seed=342;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const between=(a,b)=>ir(a+(b-a)*rand());
    const sky=ctx.createLinearGradient(0,0,0,H);
    for (const [stop,color] of [[0,'#0c0c29'],[.16,'#282052'],[.35,'#654788'],[.47,'#bd749c'],[.56,'#fdaf8b'],[.74,'#492e69'],[1,ink]])sky.addColorStop(stop,color);
    box(0,0,W,H,sky);
    for(let i=0;i<W*.69;i++){
      const x=rand()*W,y=rand()*H*.45;
      if(rand()<.07)star(x,y,rand()>.75?2:1,'#fdf9ee');
      else box(x,y,1,1,rand()<.5?'#d4bde8':'#8b7eae');
    }
    const compact=W/H<1.08;
    const moon=ir(Math.min(H*.086,W*.115)),my=ir(H*(compact ? .317 : .277));
    halo(x0,my,moon*2.5,'#fcae79',.6);
    disc(x0,my,moon+1,moon+1,'#ffcf8a');
    disc(x0,my,moon,moon,'#fff4bf');
    disc(x0-2,my-2,moon-2,moon-2,'#fffbd7');
    for(const [a,b,s] of [[-.6,-.25,.14],[.51,-.12,.18],[.62,-.36,.08],[.29,-.7,.12],[-.43,.27,.09]]){
      disc(x0+a*moon,my+b*moon,moon*s,moon*s,'#f7ce8f80');
    }
    for(let i=0;i<31;i++){
      let x=between(0,W),y=between(.16*H,.52*H);
      if(Math.abs(x-x0)<moon*1.4&&y<my)continue;
      for(let j=0;j<6;j++){
        const off=between(0,34),w=between(9,46);
        box(x+off-32,y+j,w,1,j===5?'#ffd0b33f':'#5743774d');
      }
    }
    // Pines and crooked hills behind the house.
    const pine=(x,y,h,col)=>{
      box(x-1,y-h,2,h,col);
      for(let j=0;j<5;j++){
        const height=ir(h*(.23+j*.04));
        for(let n=0;n<height;n++){
          const d=n*.39+rand()*1.8;
          box(x-d,y-h+j*h*.135+n,2*d,1,col);
        }
      }
    };
    for(let j=0;j<3;j++)for(let x=0;x<W;x++){
      const y=ir(H*(.51+.057*j+.02*Math.cos(x*.05)+.02*Math.sin(x*.034+2*j)));
      const col=['#705186','#4b386b','#302856'][j];
      box(x,y,1,H-y,col);
      if(rand()<.14)pine(x,y+3,between(8,34),col);
    }
    // The house stands between the rings. Scale it with the space between them.
    const sceneScale=Math.min(1.7,(centers[1]-centers[0]-r*2.34)/74,H/322);
    const hill=ir(mid+8), ground=ir(mid+1.5*r);
    const house='#16132e',purple='#312144',rim='#896093';
    for(let x=0;x<W;x++){
      const top=hill+Math.min(46,((x-x0)*.08)**2)+2*Math.cos(x*.3);
      box(x,top,1,H-top,'#201b3e');
    }
    ctx.save();ctx.translate(x0,hill);ctx.scale(sceneScale,sceneScale);
    function windowPane(x,y){
      halo(x,y,7,'#f1774e',.48);
      box(x-2,y-3,5,7,'#ff994c');box(x-1,y-4,3,2,'#ffcf56');
      box(x,y-4,1,9,house);box(x-2,y-1,5,1,house);
    }
    function tower(x,y,w,spire) {
      box(x-w,y,2*w,-y+4,house);box(x-w+1,y,3,-y,purple);
      box(x+w-1,y,1,-y,rim);
      for(let j=0;j<spire;j++){
        const d=ir((w+4)*(j/spire)**1.6);
        box(x-d,y-spire+j,2*d+1,1,house);
        box(x-d,y-spire+j,1,1,rim);
      }
      box(x,y-spire-6,1,10,house);
      box(x-w-2,y,2*w+5,2,purple);
      windowPane(x,y+9);
    }
    tower(-21,-32,8,23);tower(18,-46,8,24);
    box(-23,-27,47,32,house);
    tower(-4,-49,11,29);
    box(-7,-80,7,1,house);
    for(let i=0;i<14;i++)box(-30+i*.82,-24-i,61-1.6*i,1,purple);
    box(-29,-26,60,3,house);
    tower(0,-24,8,15);
    windowPane(-18,-14);windowPane(18,-14);
    disc(0,-8,3,4,'#fb874c');box(-3,-8,7,10,'#ffc266');box(0,-10,1,10,house);
    ctx.restore();

    // A winding stone path cuts through the graveyard.
    const base=ir(H*.79);
    const path=ctx.createLinearGradient(0,hill,0,H);
    path.addColorStop(0,'#725276');path.addColorStop(1,'#17142f');
    for(let y=hill;y<H;y++){
      const t=(y-hill)/(H-hill), width=3+t*t*H*.31;
      const x=x0+Math.sin(t*9)*12*t;
      box(x-width,y,2*width,2,path);
      for(let j=0;j<4;j++)box(x+between(-width,width),y,between(1,width*.4),1,'#19162e6b');
    }
    for(const side of [-1,1]){
      for(let j=0;j<cxCount(W);j++){
        const x=x0+side*(16+7*j),y=ir(hill+Math.min(43,((x-x0)*.08)**2)+8);
        box(x,y-20,2,24,ink);
        line(x+1,y-25,x-1,y-20,ink);line(x+1,y-25,x+3,y-20,ink);
        for(const d of [7,15])line(x,y-d,x+side*7,y-d+Math.min(5,j*.8),ink,2);
      }
    }
    function cxCount(w){return Math.ceil(w/14)}
    const mist=ctx.createLinearGradient(0,mid,0,base+20);
    mist.addColorStop(0,'#986cbe00');mist.addColorStop(.47,'#9371c846');mist.addColorStop(1,'#08052077');
    box(0,mid,W,base+20-mid,mist);
    function stone(x,y,h,side){
      const w=roundWidth(h*.32);
      ctx.save();ctx.translate(x,y);ctx.rotate(side*.14);
      disc(0,-h,w,w,'#433653');box(-w,-h,w*2+1,h,'#433653');
      disc(1,-h+2,w,w-1,'#18142e');box(1-w,-h+2,w*2+1,h,'#18142e');
      box(-1,-h,3,h*.52,'#473456');box(-w*.55,-h*.86,1.2*w,2,'#473456');
      ctx.restore();
    }
    function roundWidth(n){return Math.max(3,ir(n))}
    for(let i=0;i<W/11;i++){
      const x=rand()*W;
      if(Math.abs(x-x0)<22)continue;
      stone(x,between(ground-6,ground+15),between(8,23),rand()*2-1);
    }
    // Branches frame the scene without obscuring either orbit.
    function limb(x,y,len,angle,w,depth){
      let xx=x,yy=y;
      for(let q=0;q<4;q++){
        angle+=rand()*.45-.225;
        const X=xx+Math.cos(angle)*len/4,Y=yy+Math.sin(angle)*len/4;
        line(xx,yy,X,Y,'#110d29',w);
        xx=X;yy=Y;
      }
      if(depth>0)for(const d of [-1,1])limb(xx,yy,len*(.61+.19*rand()),angle+d*(.32+.53*rand()),Math.max(1,ir(w*.62)),depth-1);
    }
    for(const side of [0,1]){
      ctx.save();
      if(side){ctx.translate(W,0);ctx.scale(-1,1);}
      const tree=Math.min(W*.13,H*.24);
      limb(-10,mid+.5*r,tree*1.25,-1.45,13,4);
      limb(-8,mid-.32*r,tree*1.16,-1.04,8,4);
      limb(-11,mid-.62*r,tree*1.08,-.62,6,3);
      if(!compact)limb(-16,mid-.86*r,tree,-.8,5,4);
      ctx.restore();
    }
    for(let i=0;i<W*1.7;i++){
      const x=rand()*W,y=between(ground-12,H),d=between(1,7);
      if(Math.abs(x-x0)<H*.28*((y-mid)/(H-mid))**2)continue;
      line(x,y,x+between(-3,3),y-d,pickGrass());
    }
    function pickGrass(){return ['#281c43','#352449','#0b0a20','#170f2b'][between(0,3)]}
    const dusk=ctx.createLinearGradient(0,ground-6,0,H);
    dusk.addColorStop(0,'#0a081e00');dusk.addColorStop(.42,'#0c0a229e');dusk.addColorStop(1,'#08061bee');
    box(0,ground-6,W,H-ground+7,dusk);
    const candles=[];
    for(const x of centers){
      const w=ir(r*.96), y=ir(mid+1.26*r);
      for(let row=0;row<3;row++){
        const width=w+Math.abs(row-1)*5;
        box(x-width-1,y+row*6-1,width*2+3,9,ink);
        box(x-width,y+row*6,width*2,6,['#54456b','#302c4c','#282344'][row]);
        box(x-width,y+row*6,width*2,1,['#a48099','#56436b','#463961'][row]);
        for(let j=0;j<9;j++)box(x+between(-width,width),y+row*6,1,6,'#110e2566');
      }
      for(const d of [-1,1]){
        for(let i=0;i<3;i++){
          const xx=x+d*(w-i*5),h=[9,14,6][i];
          box(xx-2,y-h,4,h,'#be7654');box(xx-1,y-h,2,h,'#ffdfa2');
          candles.push([xx,y-h-3]);
        }
      }
    }
    return {c,candles,moon,my};
  }

  function orbit(x,y,r){
    halo(x,y,1.44*r,'#51edd3',.47);
    disc(x,y,1.115*r,1.115*r,'#110e32d9');
    const light=ctx.createRadialGradient(x,y,0,x,y,1.13*r);
    light.addColorStop(0,'#1b1a48bd');
    light.addColorStop(.7,'#143a55aa');
    light.addColorStop(.885,'#31eaceaf');
    light.addColorStop(1,'#10988933');
    disc(x,y,1.11*r,1.11*r,light);
    for(let i=0;i<720;i++){
      const a=tau*i/720;
      const point=(scale,col)=>box(x+r*scale*Math.cos(a),y+r*scale*Math.sin(a),1,1,col);
      point(1.12,'#133347');
      if(i%90<80)point(1.1,'#62daba');
      if(i%15===0)point(1.05,'#e0fff4');
      point(.97,'#54c5bd');
      point(1,'#bffff1');
      if(i%30<4)point(.82,'#469698');
    }
    for(let j=0;j<8;j++){
      const X=x+r*1.1*Math.cos(tau*j/8),Y=y+r*1.1*Math.sin(tau*j/8);
      star(X,Y,3,'#152637');
      star(X,Y,2,j%2?'#8affdc':'#ffd580');
      box(X,Y,1,1,'#fff8d6');
    }
    star(x,y,3,'#5195a1');box(x,y,1,1,'#caf9e4');
  }
  function prepare(screen,overlay,three){
    const aspect=screen.clientWidth/screen.clientHeight;
    const H=ir(Math.min(530,Math.max(304,225/aspect))),W=ir(H*aspect);
    overlay.width=screen.width=W;overlay.height=screen.height=H;
    const mid=ir(H*(aspect<.83 ? .49 : .452));
    const r=ir(Math.min(.15*H,(three?.105:.152)*W));
    const offset=ir(Math.min(.39*H,.246*W));
    const span=ir(Math.min(.32*W,.475*H));
    const centers=three?[ir(W/2)-span,ir(W/2),ir(W/2)+span]:[ir(W/2)-offset,ir(W/2)+offset];
    const bg=backdrop(W,H,mid,centers,r);
    for(const x of centers)orbit(x,mid,r);
    return {W,H,mid,r,centers,...bg};
  }
  function light(x,y,r,angle){
    const size=Math.max(2,ir(r/17));
    for(let j=23;j>=0;j--){
      const a=angle-.026*j,X=x+r*Math.cos(a),Y=y+r*Math.sin(a);
      if(j===0){
        halo(X,Y,16,'#ff8610',.85);
        halo(X,Y,9,'#ffff73',.95);
        star(X,Y,7,'#ffd433');
        disc(X,Y,size+1,size+1,'#ffae1d');
        disc(X,Y,size,size,'#ffffc1');
        star(X,Y,1,'#fff');
      }else{
        ctx.globalAlpha=1-j/25;
        disc(X,Y,j<8?2:1,1,'#ffb42d');
        if(!(j%3))box(X+3*Math.cos(j),Y+3*Math.sin(j),1,1,'#fff1b3');
        ctx.globalAlpha=1;
      }
    }
  }
  function draw(screen,scene,clock,radii,found,pulse,meter){
    const {W,H,c,moon,my,mid,r,centers,candles}=scene;
    ctx=screen.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(c,0,0);
    for(const [x,y] of candles){
      const a=Math.sin(7*clock+x);
      halo(x,y,10+a,'#ff8c38',.6);
      box(x-1,y-1,3,3,'#ffbd51');box(x,y-2+a,1,4-a,'#fff9bd');
    }
    for(let i=0;i<3;i++){
      const x=W/2+moon*[-1.15,1.06,.67][i]+Math.sin(clock*.6+i)*9;
      const y=my+moon*[-.2,-.45,.17][i]+Math.cos(clock+i)*2;
      box(x-1,y-1,3,3,ink);
      for(const d of [-1,1]){
        const dy=Math.sin(6*clock+i)>0 ? -2 : 1;
        line(x,y,x+d*4,y+dy,ink,2);
        box(x+d*5,y+dy-1,2,1,ink);
      }
    }
    for(const [i,x] of centers.entries()){
      if(pulse>=0&&pulse<.46){
        const radius=r*(.1+pulse*2.9);
        ctx.globalAlpha=1-pulse/.46;
        for(let j=0;j<240;j++){
          const a=tau*j/240;
          box(x+radius*Math.cos(a),mid+radius*Math.sin(a),1,1,'#feffbe');
        }
        ctx.globalAlpha=1;
      }
      if(meter){
        const half=ir(r*.56),w=ir(2*half*(radii[i]-1)/.39);
        box(x-half-2,mid-4,2*half+4,8,ink);
        box(x-half,mid-2,2*half,4,'#37486c');
        box(x-half,mid-2,w,4,'#6af3d0');
      }
      light(x,mid,r*radii[i],clock-1.55);
      if(i===found){
        const w=ir(r*1.26),h=ir(w*32/34);
        halo(x,mid,r,'#85fbec',.58);
        ctx.drawImage(happy,ir(x-w/2),ir(mid-h/2+Math.sin(clock*3)*3),w,h);
      }
    }
  }
  function boo(el,scene,found,t){
    const {W,H,centers,mid,r}=scene;
    ctx=el.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    ctx.clearRect(0,0,W,H);
    const p=Math.min(1,t/.29),fade=Math.min(1,(1-t)/.3);
    const size=ir(r+(Math.min(W*.94,H*.92)-r)*p*p);
    const x=ir(centers[found]*(1-p)+W/2*p+3*Math.sin(39*t)),y=ir(mid*(1-p)+H/2*p);
    ctx.globalAlpha=fade;
    box(0,0,W,H,'#1b0d3699');
    ctx.drawImage(surprised,x-ir(size/2),y-ir(size*16/34),size,ir(size*32/34));
    ctx.globalAlpha=1;
  }
  return {prepare,draw,boo,hearts,title};
})();
