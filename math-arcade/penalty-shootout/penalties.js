// A five-kick arcade model. x is in half-goal widths, u is elapsed flight
// time divided by duration. These side bends are not Place Kick's roll laws.
const penalties=(()=>{
  const clamp=x=>Math.min(1,Math.max(0,x));
  const readAt=.20;
  const speed=1.52; // goal half-widths per second of a full dive
  function makeRound(round,random=Math.random,style='classic'){
    const bias=style==='left'?.72:style==='right'?.28:.5;
    const sign=()=>random()<bias?-1:1;
    const corner=side=>side*(.67+.17*random());
    const challenge=style==='classic'?clamp((round-1)/10):.28;
    const duration=2.08-.24*challenge;
    const flight=()=>duration+(random()-.5)*.12*challenge;
    const side=sign(),pairSide=sign(),early=sign()*.10;
    const cut=.24+(.055+.055*random())*challenge;
    const straight=x=>({start:x,end:x,cut:0,duration:flight()});
    const bend=(start,end,seconds=flight())=>({start,end,cut,duration:seconds});
    // Both kicks have identical opening speed, height and heading. Only
    // the introductory pair and later feint pairs guarantee opposite corners.
    const shared=flight();
    const pair=[bend(early,corner(pairSide),shared),
      bend(early,corner(round===1?-pairSide:sign()),shared)];
    // These shots share the same misleading run-up AND the same dive deadline.
    if(style==='trick'||(style==='classic'&&round>=3&&round%2)){
      const aim=sign()*.36,size=.68+.06*random();
      pair.forEach((shot,i)=>Object.assign(shot,{feint:true,start:aim,
        // Leave roughly 0.23 s after the range first excludes midfield
        // on the fastest late bends, before a dive can no longer reach.
        end:size*pairSide*(i?-1:1),cut:.39+.16*challenge}));
    }
    for(const shot of pair){
      shot.pair=true;
      // Both shots fake the cut, but only one follows through.
      if(style==='trick')shot.bluff=true;
    }
    const high=random()<.5;
    const shots=[straight(corner(side)),straight(high?0:corner(round===1?-side:sign())),...pair,
      bend(sign()*.21,(round===1?high:random()<.65)?corner(sign()):0)];
    if(round>1){
      // Preserve a matched pair but vary their positions between rounds.
      for(let i=4;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [shots[i],shots[j]]=[shots[j],shots[i]];
      }
    }
    return shots;
  }
  function fake(shot,u){
    if(!shot.bluff||u<=readAt||u>=.68)return 0;
    return -Math.sign(shot.start)*.17*Math.sin(Math.PI*(u-readAt)/(.68-readAt))**2;
  }
  function lateral(shot,u){
    const curve=clamp((u-shot.cut)/(1-shot.cut));
    return shot.start*u+(shot.end-shot.start)*curve**1.5+fake(shot,u);
  }
  function forecast(shot){
    return lateral(shot,readAt)/readAt;
  }
  // Invert the visible displacement with a 0.025 half-width reading error.
  // The opening slope and bend schedule are known, not the landing point.
  function possible(shot,u){
    if(u<=Math.max(readAt,shot.cut))return [-.84,.84];
    const fraction=clamp((u-shot.cut)/(1-shot.cut))**1.5;
    const base=forecast(shot);
    const delta=lateral(shot,u)-fake(shot,u)-base*u;
    return [Math.max(-.84,base+(delta-.025)/fraction),
      Math.min(.84,base+(delta+.025)/fraction)];
  }
  function deadline(shot){
    return shot.duration-(shot.end===0 ? .22:Math.abs(shot.end)/speed);
  }
  function judge(shot,commit){
    const margin=commit?deadline(shot)-commit.time:null;
    const reason=!commit?'wait':commit.side!==Math.sign(shot.end)?'direction':
      margin< -1e-9?'late':'saved';
    return {reason,saved:reason==='saved',margin};
  }
  return {makeRound,clamp,lateral,forecast,possible,deadline,judge,readAt,speed};
})();
