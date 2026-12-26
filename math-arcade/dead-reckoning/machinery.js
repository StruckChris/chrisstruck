'use strict';
// Each machine lives in world coordinates. Button and foot travel operate
// the same switches; the readout never gets its own copy of the answer.
const machinery=(()=>{
  function approach(type){
    if(type==='turret')return 61;
    if(['engine','flux','collatz'].includes(type))return 282;
    return encounters.names[type]?218:118;
  }
  function signal(first,prev){
    if(prev.type==='mist')return {name:'Vortex',sign:prev.clockwise?1:-1};
    if(first.type==='turret')return {name:'Sentry',sign:first.dir};
    const x=first.coords?first.coords[first.target][0]:3-first.dark-first.silent-1;
    return x?{name:'Beacon',sign:x}:null;
  }
  function connect(d,relay){
    d.relay=relay;
    d.bank=d.type==='engine'||d.extra||d.ports;
    if(d.bank)d.index=0;
    if(relay&&d.type==='mist')d.cold=relay.sign<0;
  }
  const live=d=>d?.bank&&!d.open&&!d.guard&&(!d.record||d.samples)&&(!d.ports||d.inspect);
  const station=(d,i)=>d.x-(d.ports&&!d.rest?154:218)+i*68;
  function point(d,x,y){
    if(!live(d)||y< -86||y> -4)return;
    for(let i=0;i<(d.ports?2:3);i++)if(Math.abs(station(d,i)-x)<=28){
      select(d,i);return;
    }
  }
  function select(d,i){
    d.goto=i;d.queued=undefined;d.message='';
  }
  function contact(d){
    if(d.goto!=null)return null;
    return station(d,d.index);
  }
  function reading(d){
    if(d.guard)return 'Guard / Gun or sword';
    if(d.ports&&!d.inspect)return 'Scan the switches';
    if(d.record&&!d.samples)return 'Select a recording';
    if(d.goto!=null)return 'Moving to '+'ABC'[d.goto];
    return 'ABC'[d.index]+' / Gun or sword';
  }
  function walk(d,move,dt){
    if(!d||d.open)return false;
    if(d.paths&&d.run){
      const end=d.paths[d.choice].length-1;
      p.x=d.x-282+220*Math.min(1,d.run/(end*.19));
      p.face=1;return true;
    }
    if(!d.bank)return false;
    if(d.guard)return true;
    if(move){d.goto=null;d.queued=undefined;}
    if(d.goto!=null){
      const delta=station(d,d.goto)-52-p.x;
      p.x+=clamp(delta,-dt*160,dt*160);
      if(Math.abs(delta)<=dt*160+.01)d.goto=null;
      p.face=delta<-2?-1:1;
    }else p.x=clamp(p.x+move*108*dt,46,d.x-61);
    const idx=clamp(ir((p.x+52-station(d,0))/68),0,d.ports?1:2);
    if(idx!==d.index){d.index=idx;d.message='';}
    return true;
  }

  const brass='#f5a14a',teal='#68fce5',steel='#726688',smoke='#312a4b',white='#fff5c8';
  function tag(x,y,txt,col){
    ctx.font='bold 10px monospace';ctx.textAlign='center';
    const w=ir(ctx.measureText(txt).width/2)+3;
    box(x-w,y-9,w*2+1,13,ink);ctx.fillStyle=col;ctx.fillText(txt,ir(x),y+1);
  }
  // Each side vault is a pair of switches on the bridge. The world and
  // the panel read the same samples; no reroll when the Captain walks away.
  function instrument(d,i){
    const t=clock-d.scannedAt, beat=Math.min(1,t*1.8);
    const col=i?brass:teal;
    if(d.rest){
      if(d.more){
        const delta=d.options[i];
        tag(0,3,(delta>0?'+':'')+delta,col);
      }else{
        const y=i?-10:10;
        line(0,-y,0,y,col,3);
        for(const side of [-1,1])line(0,y,side*8,0,col,3);
      }
    }else if(d.type==='coils'||d.type==='relay'){
      const first=i?(d.answer?2:-1):1,end=d.answer?(i?2:1):0;
      const turn=beat<.5?2*beat*first:first+(end-first)*(2*beat-1);
      const angle=(d.power?t*d.power[i]**2-1:turn-1)*tau/4;
      disc(0,0,14,14,ink);disc(0,0,12,12,smoke);
      for(let k=0;k<4;k++)box(11*Math.cos(k*tau/4)-1,11*Math.sin(k*tau/4)-1,3,3,steel);
      line(0,0,12*Math.cos(angle),12*Math.sin(angle),col,3);
      disc(0,0,3,3,white);
      if(!d.power&&beat===1)tag(0,17,['N','E','B'][end],col);
    }else if(d.type==='bits'){
      for(const [j,v] of d.tracks[i].entries()){
        const h=Math.ceil(beat*v*.38);box(j*4-16,14-h,3,h,col);
      }
    }else if(d.type==='rim'){
      for(let j=0;j<4;j++){
        const a=j*tau/4,v=d.rim[j]*(i&&j>=1&&j<=2?-1:1);
        const x=10*Math.cos(a),y=10*Math.sin(a);
        disc(x,y,5,5,v>0?teal:v<0?brass:steel);
        box(x-3,y,7,1,ink);if(v>0)box(x,y-3,1,7,ink);
      }
    }else if(d.type==='cross'){
      for(let j=0;j<2;j++){
        const h=(j?1:-1)*10;
        line(-15,h,15,-h,j?brass:teal,2);
        const f=t%1;star(-15+30*f,h*(1-2*f),3,white);
      }
      box(12,i?-13:7,6,6,white);
    }else if(d.type==='floor'){
      const rise=i?10:0;
      box(-15,13,30,3,steel);box(-15,-1-beat*rise,30,3,col);
      line(0,11,0,2-beat*rise,col,2);
    }else if(d.type==='pulse'){
      const value=Number(d.labels[i]);
      const y=-14+28*(t%1);
      box(-12,y,24,1,col);tag(0,4,value.toFixed(2),white);
    }else{
      let fill;
      if(d.type==='jar')fill=1+beat*(d.values[i]-1);
      else if(d.type==='heat')fill=.5+beat*(i?-.4:.4);
      else fill=i ? .12+.76*beat:.88-(d.answer?0:.76*beat);
      box(-10,-15,20,30,steel);box(-8,-13,16,26,ink);
      const h=ir(24*fill);
      box(-7,12-h,14,h,d.type==='heat'?(i?'#77caff':'#ff784e'):col);
      for(let j=0;j<4;j++)box(-8,-10+j*6,4,1,white);
    }
  }
  function ports(d){
    for(let i=0;i<2;i++){
      const selected=d===device&&!d.open&&!d.guard&&i===(d.goto??d.index);
      const lit=d.open&&d.struck===i;
      const light=lit?teal:selected?brass:steel;
      const x=station(d,i)-d.x;
      const bus=-5-i*5;
      box(x,bus,-x,3,ink);box(x,bus+1,-x,1,lit?teal:steel);
      ctx.save();ctx.translate(x,-44);
      box(-24,-25,48,54,ink);box(-21,-22,42,49,'#484772');
      box(-18,-19,36,38,ink);box(-16,-17,32,34,smoke);
      box(-24,-25,48,3,light);box(-20,22,40,3,light);
      for(const side of [-1,1]){
        box(22*side-1,-14,3,22,'#9f663c');box(22*side-2,10,5,4,brass);
      }
      if(d.inspect)instrument(d,i);
      else{
        for(let k=-10;k<=10;k+=5)box(-13,k,26,2,steel);
        box(-13,13*Math.sin(clock*3),26,2,teal);
      }
      tag(0,-30,'AB'[i],light);
      if(selected){star(0,-47+ir(2*Math.cos(clock*5)),4,brass);halo(0,0,26,brass,.26);}
      if(i===d.struck&&clock-d.struckAt<.6)halo(0,0,29,d.open?teal:'#ff4953',.65);
      ctx.restore();
      if(lit)star(x*(1-(clock-d.struckAt)*2%1),bus+1,4,teal);
    }
  }
  function rotor(d){
    const x=-150,y=-115,tx=station(d,d.rotor)-d.x;
    const a=Math.atan2(-78-y,tx-x);
    const col=d.open?steel:d.filter?teal:'#ff7859';
    box(-225,y-2,150,5,ink);box(-222,y,144,1,brass);
    if(!d.open){
      if(!d.filter)line(x,y,tx,-76,'#ff5539',2);
      const f=clock*1.7%1;
      star(x+(tx-x)*f,y+(-76-y)*f,3,col);
    }
    disc(x,y,14,14,ink);disc(x,y,12,12,steel);disc(x,y,10,10,ink);
    line(x,y,x+16*Math.cos(a),y+16*Math.sin(a),col,4);
    disc(x,y,6,6,col);disc(x,y,2,2,white);
  }
  function steam(d,f){
    if(!d.mixed||d.open)return;
    const density=f.lit||p.crossing===d ? .12:.82;
    for(const side of [-1,1]){
      box(side*36-5,-21,11,7,steel);box(side*36-4,-22,9,3,teal);
      for(let i=0;i<26;i++){
        const t=(clock*.56+i*.382)%1;
        ctx.globalAlpha=density*Math.sin(t*Math.PI)*.65;
        disc(side*(36-t*40)+Math.sin(i*11+t*4)*12,-20-106*t,6+10*t,5+11*t,'#b9dbed');
      }
    }
    ctx.globalAlpha=1;
  }
  function bank(d){
    const flux=!!d.cells;
    if(d.mixed)rotor(d);
    for(let i=0;i<3;i++){
      const x=station(d,i)-d.x;
      const selected=device===d&&!d.open&&i===(d.goto??d.index);
      const on=flux?d.cells[i]:d.open&&i===d.bad;
      const light=on?teal:selected?brass:steel;
      box(x-25,-15,50,15,ink);box(x-21,-12,42,6,steel);
      box(x-19,-72,38,58,ink);box(x-16,-68,32,50,smoke);
      for(const j of [-1,1]){
        box(x+j*14-2,-65,5,46,steel);
        for(let k=-60;k<-18;k+=15)box(x+j*14-2,k,5,3,brass);
      }
      disc(x,-43,15,15,ink);disc(x,-43,13,13,light);disc(x,-43,11,11,smoke);
      if(flux){
        // Shared wires switch off when both neighbors are lit.
        for(const y of [-78,-8])box(x-34,y,68,3,on?teal:steel);
        for(const j of [-1,1])box(x+j*34-1,-78,3,73,!!on!==!!d.cells[i+j]?teal:steel);
        star(x,-43,on?7:3,light);
      }else{
        for(let j=0;j<4;j++){
          const a=j*tau/4+clock*2;
          line(x,-43,x+9*Math.cos(a),-43+9*Math.sin(a),light,2);
        }
        disc(x,-43,4,4,ink);star(x,-43,2,white);
      }
      tag(x,-83,'ABC'[i],light);
      if(selected){star(x,-97+ir(2*Math.cos(clock*6)),3,white);halo(x,-42,24,brass,.25);}
      if(d.open)box(x,-8,i===2?82:68,2,teal);
    }
  }
  function track(d){
    const a=d.paths[d.choice??0],n=d.seen||0;
    const doors=d.choice===undefined?0:a.length-1;
    box(-282,-3,222,7,ink);
    if(d.mixed){
      box(-282,-9,222,8,ink);box(-282,-7,222,3,steel);
      if(doors)box(-282,-7,ir(220*n/doors),3,teal);
    }
    for(let i=1;i<=doors;i++){
      const x=-282+ir(i*220/doors);
      const charged=!d.mixed||a[i-1]%2===d.parity;
      box(x-5,-2,9,4,i<=n?(charged?teal:'#925448'):steel);
      if(d.mixed&&charged){
        const lit=i<=n;
        box(x-4,-17,9,13,ink);
        for(let k=0;k<3;k++)box(x-3,-15+k*4,7,2,lit?teal:brass);
        if(lit)halo(x,-10,14,teal,.5);
      }
      if(i%3===0||i===doors){
        box(x-1,-73,3,d.mixed?56:70,smoke);
        if(d.mixed&&i<=n)box(x,-73,1,56,teal);
        box(x-2,-78,5,9,i<=n?teal:steel);
      }
    }
    if(d.run){
      const x=ir(p.x-d.x);
      const value=locks.charge(d,a,n);
      box(x-17,-103,35,5,ink);box(x-16,-102,ir(33*Math.min(1,value/d.limit)),3,value>=d.limit?teal:brass);
      tag(x,-89,String(a[Math.min(n,doors)]),white);
      star(x,-4,4,teal);
    }
    if(!d.open)tag(0,-68,(d.mixed?(d.parity?'ODD ':'EVEN '):d.peak?'PK ':'N ')+d.limit,white);
    if(d.mixed&&(d.run||d.open)){
      const count=locks.charge(d,a,n);
      const pitch=Math.min(7,45/d.limit);
      for(let j=0;j<d.limit;j++)box((j-d.limit/2)*pitch,-52,Math.max(1,pitch-1),8,j<count?teal:steel);
      if(d.run&&n>0&&a[n-1]%2===d.parity){
        const f=d.run/.19%1;
        star((p.x-d.x)*(1-f),-10-38*f,4,teal);
      }
    }
  }
  function dial(d){
    disc(0,-43,27,27,ink);disc(0,-43,25,25,steel);disc(0,-43,23,23,smoke);
    for(let i=0;i<6;i++){
      const a=(i-1.5)*tau/6,x=ir(19*Math.cos(a)),y=ir(-43+19*Math.sin(a));
      disc(x,y,4,4,i===d.goal?brass:ink);
      if(i===d.face){line(0,-43,x,y,teal,3);star(x,y,3,white);}
    }
    disc(0,-43,8,8,ink);tag(0,-41,'TNESWB'[d.face],teal);
    if(d.mixed){
      const side=locks.spinAt(d)[1]===2?1:-1;
      const x=side*24,y=-87+ir(Math.sin(clock*4)*3);
      line(x,y,side*16,-62,teal,2);
      halo(x,y,20,teal,.5);
      ctx.drawImage(px.spirit,x-14,y-13,28,26);
      tag(-x,-83,side===1?'CW':'CCW',white);
    }
    // The bridge extends one tooth for each turn; a wrong face leaves it unlatched.
    for(let i=0;i<d.hand.length;i++){
      const w=ir(48/d.hand.length);
      box(-54+i*w,-4,w-1,6,i<d.cast.length?teal:ink);
    }
  }
  function draw(d){
    if(d.ports)ports(d);
    else if(d.bank)bank(d);
    if(d.paths)track(d);
    if(!d.open&&d.type==='rune')dial(d);
    if(!d.open&&d.type==='closing'){
      locks.gaps(d).forEach((gap,i)=>{
        const x=i?12:-12;
        box(x-9,-72,19,58,ink);
        const gapPx=gap?Math.max(1,ir(gap*.5)):0;
        box(x-7,-71,15,52-gapPx,steel);
        if(gap)box(x-7,-19-gapPx,15,gapPx,teal);
        if(gap&&d.tick>1)star(x,-19,2,white);
        if(d.beam&&gap){halo(x,-19,16,teal,.8);line(x,-19,x,-72,teal);}
        tag(x,-76,'AB'[i],brass);
      });
    }
  }
  return {approach,signal,connect,live,select,contact,reading,walk,draw,point,steam};
})();
