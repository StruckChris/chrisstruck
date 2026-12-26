// Two successive ellipses in the orbital plane, with the planet at the
// origin. Angles on the flight display increase clockwise. See Paper 13, 7.1.
const orbit=(()=>{
  const tau=Math.PI*2, rad=Math.PI/180;
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const limit=42;
  function mission(level,random=Math.random){
    const base=[0,16,-21,28,-15];
    const passes=level>=8&&level%4===0?3:1;
    const shift=level<=base.length?base[level-1]:(random()<.5?-1:1)*
      (passes===3?3*(4+Math.floor(2*random())):12+Math.floor(23*random()));
    const difficulty=clamp((level-1)/14,0,1);
    const eccentricity=level>=10&&level%4===2?.09:[.39,.36,.41,.35][(level-1)%4];
    const peri=1-eccentricity;
    const tolerance=8-2*difficulty;
    return {
      level,shift,peri,eccentricity,tolerance,passes,
      // Only the radar observation is delayed. The rock and tether share a clock.
      echo:level%6===5 ? .95+.12*(level%5):0,
      period:9.6-difficulty*1.6,window:.64-difficulty*.18,
      // Chord joining two points on the circle of possible closest approaches.
      reach:2*peri*Math.sin(rad*tolerance/2)
    };
  }
  function rotate(x,y,degrees){
    const a=rad*degrees,c=Math.cos(a),s=Math.sin(a);
    return {x:x*c-y*s,y:x*s+y*c};
  }
  function ellipse(m,E,shift){
    const e=m.eccentricity;
    return rotate(Math.cos(E)-e,Math.sqrt(1-e*e)*Math.sin(E),shift);
  }
  function position(m,seconds){
    // Slow motion near closest approach. This reparametrizes the ellipse;
    // it is an arcade clock, not Kepler's time law.
    const phase=tau*seconds/m.period;
    const p=ellipse(m,phase-.78*Math.sin(phase),m.shift);
    if(!m.binary)return p;
    // A small periodic displacement toward the companion, not a two-body solver.
    const q=companion(m,seconds);
    return {x:p.x+q.x*.085,y:p.y+q.y*.085};
  }
  function companion(m,t){return rotate(.53,0,t*720/m.period+120);}
  function dock(m,index){
    const t=(index-1)*m.period*.133,p=position(m,t);
    m.intercept=t;m.radius=Math.hypot(p.x,p.y);
    m.bearing=Math.atan2(p.y,p.x)/rad;
    m.slot=index;
  }
  function wrap(t,period){
    return t-period*Math.floor(t/period+.5);
  }
  function measure(m,aim,time){
    if(m.expedition){
      const rock=position(m,time),tip=rotate(m.radius,0,aim);
      const miss=Math.hypot(rock.x-tip.x,rock.y-tip.y);
      const dt=wrap(time-m.intercept,m.period),inTime=Math.abs(dt)<=m.window;
      const aligned=miss<=m.reach;
      return {success:aligned&&inTime,inTime,aligned,angleMiss:Math.round(aim-m.bearing),time:dt,miss};
    }
    const center=rotate(m.peri,0,aim),nearest=position(m,0);
    const distance=Math.hypot(nearest.x-center.x,nearest.y-center.y);
    const aligned=distance<=m.reach+1e-10;
    const inTime=Math.abs(time)<=m.window+1e-10;
    return {aligned,inTime,success:inTime&&aligned,angleMiss:aim-m.shift,time};
  }
  return {mission,ellipse,position,rotate,measure,wrap,limit,clamp,rad,tau,dock,companion};
})();
