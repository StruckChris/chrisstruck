// Optional, untimed challenges. Nothing here changes a shot, score or life.
(()=>{
  const by=id=>document.getElementById(id);
  const ball=!!by('kick'),open=by('bonus'),box=document.createElement('dialog');
  box.id='challenge';box.setAttribute('aria-labelledby','challengeTitle');
  box.innerHTML='<h2 id="challengeTitle"></h2><p id="clue"></p><canvas width="300" height="92"></canvas>'+
    '<div id="answers"></div><p role="status" id="feedback"></p><button id="back">Back to game</button>';
  document.body.append(box);
  const c=box.querySelector('canvas'),ctx=c.getContext('2d');
  const gold='#ffcf57',mint='#51efce',white='#fff9e5';
  function chart(label,rows){
    ctx.fillStyle='#08152f';ctx.fillRect(0,0,300,92);
    ctx.font='bold 13px monospace';ctx.fillStyle=white;ctx.fillText(label,10,18);
    rows.forEach(([name,value,text],i)=>{
      const y=28+32*i;
      ctx.fillStyle='#233751';ctx.fillRect(83,y,140,18);
      ctx.fillStyle=i?gold:mint;ctx.fillRect(83,y,Math.round(140*value),18);
      ctx.fillText(name,8,y+14);ctx.fillText(text,230,y+14);
    });
    c.setAttribute('role','img');c.setAttribute('aria-label',label+' '+rows.map(a=>a[0]+' '+a[2]).join(', '));
  }
  function options(items){
    const row=by('answers');row.replaceChildren();
    for(const [label,act] of items){
      const b=document.createElement('button');b.textContent=label;b.onclick=act;row.append(b);
    }
  }
  function result(correct,message){
    by('feedback').textContent=(correct?'Nice catch! ':'So close! ')+message;
    options(ball?[['Another go',start]]:[['Again',start],['Twin pull',twins]]);
  }
  function mystery(){
    const linear=Math.random()<.5;
    const speeds=['linear','exponential'].map(law=>roll(law,4,6).speed(4));
    // This bonus follows a free roll, without a net or keeper.
    const measured=Math.max(0,speeds[Number(!linear)]+(Math.random()*2-1)*.20);
    by('clue').textContent='Both kicks start at 4 m/s and travel 8 m in total. Which ball did the meter see?';
    chart('At 4 seconds: '+measured.toFixed(2)+' m/s (+/- 0.21)',[
      ['Linear',0,'0 m/s'],['Exp.',speeds[1]/.6,'0.54 m/s']]);
    function guess(value){
      result(value===linear,linear?'Linear stopped. Against the exponential rate, the first two seconds add +1 m/s and the next two give -1.':'Exponential is still rolling. It gets closer and closer to 8 m.');
      if(linear){
        const v=roll('linear',4,6);
        const diff=t=>v.speed(t+2)-v.speed(t)+.5*(v.distance(t+2)-v.distance(t));
        chart('Speed change vs. drag law',[['0 to 2 s',.8,'+'+diff(0)+' m/s'],['2 to 4 s',.8,diff(2)+' m/s']]);
      }
    }
    options([['Linear',()=>guess(true)],['Exponential',()=>guess(false)]]);
  }
  function pull(){
    const strong=Math.random()<.5,k=Math.log(2)*(strong?1:.5);
    function test(r){
      const next=radiusAt(r,k,1);
      const u=x=>1/(x*x)-1;
      const small=r>.99;
      const a=small?u(Number(r.toFixed(2))):u(r);
      const b=small?u(Number(next.toFixed(2))):u(next);
      chart('Pull meter  /  u = 1/r² - 1',[['Start',a,a.toFixed(2)],['1 s',b,b.toFixed(2)]]);
      by('clue').textContent=small?'Both radii read 1.00. That tap was too gentle to tell the ghosts apart.':
        'A gentle ghost leaves half the meter lit. A strong one leaves a quarter. Which is it?';
      const guess=answer=>result(answer===strong,(strong?'Strong':'Gentle')+' pull. k = '+(.5*Math.log(a/b)).toFixed(3)+' per second. A bigger k pulls the light back faster.');
      options(small?[['Stronger pulse',()=>test(1/Math.sqrt(2))]]:
        [['Gentle',()=>guess(false)],['Strong',()=>guess(true)]]);
    }
    test(.998);
  }
  function twins(){
    // Two force laws with the same small-angle slope, sampled to two decimals.
    const mixed=Math.random()<.5;
    by('challengeTitle').textContent='Twin pull';
    by('feedback').textContent='';
    function test(q){
      const a=1.16*q,b=Math.sin(q)+.16*q;
      const reading=mixed?b:a;
      chart('Pulse '+q+'  /  Measured '+reading.toFixed(2),[
        ['Spring',a/2,a.toFixed(2)],['Mixed',b/2,b.toFixed(2)]]);
      by('clue').textContent=q<1?'Both look like one spring. Try a bigger swing.':'A second pull can bend the response. Which force matches the reading?';
      const guess=v=>result(v===mixed,mixed?'Mixed: sine plus a weak spring.':'One straight spring all the way.');
      options(q<1?[['Bigger swing',()=>test(1.6)]]:[['Spring',()=>guess(false)],['Mixed',()=>guess(true)]]);
    }
    test(.1);
  }
  function start(){
    by('challengeTitle').textContent=open.textContent;
    by('feedback').textContent='';
    if(ball)mystery();else pull();
  }
  open.onclick=()=>{start();box.showModal();};
  by('back').onclick=()=>box.close();
})();
