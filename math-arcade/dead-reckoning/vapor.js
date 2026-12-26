'use strict';
// A single target, not three enemies. The detector reads the same hidden
// route each time. Steam is a separate moving foreground, not evidence.
const vapor=(()=>{
  const labels=['High','Mid','Low'];
  function init(d,rand){
    Object.assign(d,{stage:'track',hidden:Math.floor(3*rand()),weights:[1/3,1/3,1/3],
      age:0,world:0,next:.6,slow:false,charge:3,scans:0,clockwise:rand()<.5,
      duration:7,accuracy:d.level===5 ? .8 :[.68,.74,.84][Math.floor(rand()*3)],
      cold:d.level===5||rand()<.5,steam:0});
  }
  function ping(d){
    const a=d.accuracy,b=(1-a)/2;
    const i=Math.random()<a?d.hidden:(d.hidden+1+Math.floor(Math.random()*2))%3;
    const raw=d.weights.map((w,j)=>w*(i===j?a:b));
    const norm=raw.reduce((x,y)=>x+y);
    d.weights=raw.map(w=>w/norm);d.last=i;d.scans++;
    tone(510+i*140,820,.08);
  }
  function detect(d,choice){
    d.choice=choice;d.landed=d.hidden;d.stage='strike';d.slow=false;
    d.hits=choice===d.hidden?1:2;
    d.message=choice===d.hidden?'Tracked! One hit.':choice===null?'Detected. Two hits.':'Wrong trail. Two hits.';
    tone(320,900,.18);
  }
  function press(d,i){
    if(d.stage!=='track')return;
    if(i===3){if(d.charge>0)d.slow=!d.slow;}
    else detect(d,i);
  }
  function panel(d,{describe,row,option}){
    if(d.stage==='track'){
      describe('One ghost / Scan '+Math.round(d.accuracy*100)+'% accurate');
      const r=row();
      d.weights.forEach((w,i)=>{
        const value=Math.round(w*100);
        const pct=d.weights.every(v=>Math.abs(v-1/3)<1e-9)?'1/3':
          value===100?'&gt;99%':value===0?'&lt;1%':value+'%';
        const b=option(r,i,labels[i]+'<small>'+pct+'</small>');
        if(d.last===i)b.classList.add('picked');
      });
      const b=option(row(),3,d.slow?'Resume time':d.charge>0?'Slow time':'Time spent');
      b.disabled=d.charge<=0;
    }else if(d.stage==='strike'){
      describe(labels[d.hidden]+' path / Gun or sword');
    }else if(d.stage==='vent'){
      describe(d.cold?'Cold vapor / Heat, then charge':'Live vapor / Discharge, then heat');
      describe(d.first===undefined?'Two strikes to clear the gate':d.first?'Hot vapor / Fire lightning':'Discharged / Use flame');
    }else if(d.stage==='dash'){
      describe('Steam clearing / Move right');
    }else describe('Crossing clear');
    if(d.stage!=='done'){
      const meter=describe('','response');meter.id='mistClock';
      status(d);
    }
  }
  function status(d){
    const meter=$('mistClock');
    if(!meter)return;
    const msg=d.stage==='track'?'Pick a path / '+Math.ceil(d.duration-d.age)+' s':
      d.stage==='strike'?d.hits+' hit'+(d.hits===1?'':'s')+' left':
      d.stage==='dash'?'Safe window '+d.safe.toFixed(1)+' s':'';
    if(meter.textContent!==msg)meter.textContent=msg;
  }
  function pos(d){
    const t=Math.min(1,d.arrival||0);
    return {x:p.x+Math.round(59-18*t),y:Math.round((-85+33*d.hidden)*(1-t)-44*t)};
  }
  function fire(d,sword){
    if(d.stage!=='strike'&&d.stage!=='vent')return;
    p.face=1;
    const target=d.stage==='strike'?pos(d):{x:p.x+46,y:-44};
    if(sword){p.slash=.31;p.bladeWait=.36;}
    else{p.flash=.15;p.bolt=target;p.gunWait=.245;p.aim=Math.atan2(target.y+46,46);}
    tone(sword?330:1350,100,.17);
    if(d.stage==='strike'&&sword&&Math.abs(target.y+44)>31){
      d.message='Wait for sword range or fire.';return;
    }
    burst(target.x,target.y,sword?'#ff9849':'#79feff',11);
    if(d.stage==='strike'){
      if(--d.hits){d.message='One more hit!';return;}
      d.stage='vent';d.message='';d.first=undefined;
      if(d.choice===d.hidden)p.quips.push('ghost');
    }else if(d.first===undefined){
      if(sword!==d.cold){d.message=sword?'Steam flared! Discharge first.':'Spark fizzled. Heat first.';d.steam=1;}
      else{d.first=sword;d.message='';}
    }else if(sword===d.first){d.message=sword?'Already hot.':'Charge is gone.';}
    else{
      d.stage='dash';d.safe=3;d.message='';d.steam=0;
    }
  }
  function step(d,dt,move){
    let refresh=false;
    const pace=d.slow ? .3 :1;
    d.world+=dt*pace;
    d.steam=Math.max(0,d.steam-dt);
    if(d.stage==='track'){
      if(d.slow){
        d.charge=Math.max(0,d.charge-dt);
        if(!d.charge){d.slow=false;refresh=true;}
      }
      d.age+=dt*pace;d.next-=dt;
      if(d.next<=0){ping(d);d.next+=1.05;refresh=true;}
      if(d.age>=d.duration){detect(d,null);refresh=true;}
    }else if(d.stage==='strike')d.arrival=Math.min(1,(d.arrival||0)+dt*.66);
    else if(d.stage==='dash'){
      d.safe=Math.max(0,d.safe-dt);
      if(move>0&&p.x>=d.x-66){
        d.open=true;d.stage='done';refresh=true;
      }else if(!d.safe){
        d.stage='vent';d.first=undefined;d.message='Fog returned. Clear it again.';refresh=true;
      }
    }
    status(d);return refresh;
  }
  function draw(d){
    const t=d.world,ax=ir(p.x),dir=d.clockwise?1:-1;
    if(d.stage==='track'){
      const origin=ax+153-40*d.age/d.duration;
      for(let j=0;j<3;j++){
        ctx.globalAlpha=.28+.72*d.weights[j];
        for(let i=0;i<=65;i++){
          const u=i/65,x=origin+(ax+59-origin)*u;
          const y=-51+(j-1)*33*u+Math.sin(14*u-t*5)*4*(1-u);
          box(x,y,2,2,j===d.last?'#fff79e':'#75fff8');
        }
        halo(ax+59,-85+j*33,14,'#64fcff',.36);
        star(ax+59,-85+j*33,4,j===d.last?'#fff79e':'#7afaff');
      }
      ctx.globalAlpha=1;
      halo(origin,-51,22,'#69ccff',.6);star(origin,-51,6,'#f4ffff');
    }else if(d.stage==='strike'){
      const {x,y}=pos(d);
      halo(x,y,23,'#63ffe9',.56);
      ctx.drawImage(px.spirit,x-17,y-16,34,32);
    }
    // Equal counterflows have zero average drift. Each parcel spreads as
    // sqrt(age) while the local swirl grows, then dissipates.
    const phase=t%4,vortex=phase*Math.exp(1-phase),clear=d.stage==='dash';
    const tint=d.first===true?'#ffac69':d.first===false?'#6ddefe':'#b8d8ed';
    for(let j=0;j<54;j++){
      const a=(t*.43+j*.618)%1,side=j%2?1:-1;
      const angle=dir*(3*t+j)*1.4;
      const radius=Math.sqrt(a)*23;
      const x=ax+80+side*(a-.5)*115+radius*vortex*Math.cos(angle);
      const y=-50+Math.sin(j*4)*30+radius*vortex*Math.sin(angle);
      ctx.globalAlpha=(clear ? .035 :.27+.16*d.steam)*Math.sin(Math.PI*a);
      disc(x,y,3+ir(9*Math.sqrt(a)),3+ir(5*a),tint);
    }
    ctx.globalAlpha=1;
  }
  return {init,panel,press,step,fire,draw};
})();
