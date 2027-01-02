'use strict';
(() => {
  const all = sel => [...document.querySelectorAll(sel)];
  const experiments = all('.experiment');
  const tabs = all('.chart-nav a');
  const blue='#075f94', forest='var(--forest)', rust='#ad431a', ink='#172a3b', muted='#536879', grid='#d6e2e8';
  const tau=Math.PI*2, fixed=(x,n=2)=>Number(x.toFixed(n)).toString();
  const signed=x=>(x>0?'+':'')+fixed(x);
  const button=(id,name,cls='')=>'<button type="button" class="'+cls+'" data-key="'+id+'">'+name+'</button>';
  const group=(name,...buttons)=>'<div class="switches" role="group" aria-label="'+name+'">'+buttons.join('')+'</div>';
  const range=(id,title,min,max,step,value)=>'<div><label for="'+id+'">'+title+'<output id="'+id+'-value" for="'+id+'"></output></label>'+
    '<input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></div>';
  const stats=rows=>rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('');

  // Draw in CSS pixels, so labels stay legible when the page becomes one column.
  function drawing(svg) {
    const w=svg.clientWidth,h=svg.clientHeight,small=w<475;
    const marks=[];
    const line=(x,y,u,v,col=grid,width=1,dash='')=>marks.push(
      '<path d="M'+x+' '+y+' L'+u+' '+v+'" fill="none" stroke="'+col+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>');
    const label=(x,y,text,col=ink,anchor='middle',minor=false)=>marks.push(
      '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+col+'" class="'+(minor?'minor':'')+'">'+text+'</text>');
    const circle=(x,y,r,fill,col='white',width=1.6)=>marks.push(
      '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+col+'" stroke-width="'+width+'"/>');
    const rect=(x,y,width,height,fill,stroke='none',sw=0)=>marks.push(
      '<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>');
    function trace(point,color,width=2,dash='',steps=120) {
      const pts=[];
      for(let j=0;j<=steps;j++)pts.push(point(j/steps).map(x=>x.toFixed(2)).join(','));
      marks.push('<polyline fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'" points="'+pts.join(' ')+'"/>');
    }
    function finish(description) {
      svg.innerHTML=marks.join('');
      svg.setAttribute('aria-label',description);
    }
    return {w,h,small,line,label,circle,rect,trace,finish};
  }

  // Only this local staging folder keeps the arcade sources outside the website.
  const separate = location.protocol==='file:' && location.pathname.endsWith('/m/github/upload/interactive-charts.html');
  const arcadeURL=path=>separate?path.replace(/^math-arcade\//,'../../../../2026-07-07/mat/projects/next-projects/math-arcade/'):path;
  all('a[data-arcade]').forEach(a=>a.setAttribute('href',arcadeURL(a.getAttribute('href'))));

  let active;
  const views=new Map();
  function mount(section,setup){
    const lab=section.querySelector('.lab');
    lab.innerHTML='<div class="plot"><svg role="img"></svg></div><div class="instruments"><div class="params"></div><dl class="reading-list"></dl><div class="outcome" role="status"></div></div>';
    const find=q=>lab.querySelector(q),svg=find('svg');
    const status=find('.outcome'),list=find('dl'),controls=find('.params');
    const key=id=>find('[data-key="'+id+'"]');
    function press(id,value){key(id).setAttribute('aria-pressed',String(value))}
    function report(rows,text){
      const values=stats(rows);
      if(list.innerHTML!==values)list.innerHTML=values;
      if(status.textContent!==text)status.textContent=text;
    }
    const paint=()=>{if(!section.hidden&&svg.clientWidth)draw(drawing(svg))};
    function slider(id,format,change){
      const el=find('#'+id);
      const apply=()=>{
        const v=el.valueAsNumber;
        find('#'+id+'-value').textContent=format(v);
        el.setAttribute('aria-valuetext',format(v));
        change(v);
      };
      el.oninput=()=>{apply();paint()};
      apply();
      return el;
    }
    const draw=setup({controls,key,press,report,find,paint,slider});
    lab.hidden=false;
    return paint;
  }

  function mercury({controls,press,key,slider,report,paint}){
    let turns,advancing=true;
    controls.innerHTML=group('Orbit model',button('closed','Fixed ellipse'),button('shift','Precession'))+
      range('passages','Completed orbits',1,8,1,4);
    slider('passages',String,v=>turns=v);
    for(const mode of ['closed','shift'])key(mode).onclick=()=>{advancing=mode==='shift';paint()};
    return ({w,h,line,label,circle,trace,finish})=>{
      press('closed',!advancing);press('shift',advancing);
      const e=.21,delta=advancing?Math.PI/18:0,angle=turns*delta;
      const R=Math.min((h-76)/2,(w-80)/2),cx=w/2+.10*R,cy=h/2-11;
      const pos=(v,theta)=>{const r=R*(1-e*e)/(1+e*Math.cos(v));return [cx+r*Math.cos(v+theta),cy-r*Math.sin(v+theta)]};
      const first=pos(0,0),last=pos(0,angle);
      line(cx-R*1.29,cy,cx+R*1.17,cy,grid,1);
      trace(t=>pos(t*tau,0),muted,2,'5 5');
      trace(t=>pos(t*tau,angle),blue,2.7);
      line(cx,cy,...first,muted,1.8,'4 4');
      line(cx,cy,...last,rust,2.2);
      trace(t=>[cx+.39*R*Math.cos(t*angle),cy-.39*R*Math.sin(t*angle)],rust,2);
      for(let n=1;n<turns&&advancing;n++)circle(...pos(0,n*delta),3.3,'#e3a581','white',1);
      circle(...first,7,'white',muted);circle(...last,6.5,rust);
      circle(cx,cy,10,'#fac653','#80480f');label(cx,cy+30,'Sun');
      if(advancing)label(last[0]+31*Math.cos(angle),last[1]-31*Math.sin(angle)-6,'Now',rust);
      else label(first[0],cy-22,'Same point',rust);
      if(advancing)label(first[0]+13,cy+22,'Start',muted,'start');
      label(w/2,h-6,'Illustration: '+(advancing?'10°':'0°')+' per orbit',muted,'middle',true);
      report([['Illustrated advance',advancing?turns*10+'°':'0°'],['Simulation, rescaled','43.07″ / century'],['Established value','42.98″ / century']],
        'The angle is exaggerated. Weighted integrals separated the two force terms. A separate simulation amplified the relativistic correction and checked its scaling before extrapolating back.');
      finish('The nearest point moves by '+(advancing?turns*10:0)+' degrees in the illustration. The dashed ellipse is the initial orbit.');
    };
  }

  function detection({controls,key,report,paint}){
    const counts=[0,0,0,0],sites='ABCD';
    let total=0,hit=-1;
    controls.innerHTML=group('Detection',button('detect','Detect once','act'),button('many','32 trials'),button('reset','Reset'));
    function measure(n){
      for(let j=0;j<n;j++){hit=Math.floor(Math.random()*4);counts[hit]++;total++}
      paint();
    }
    key('detect').onclick=()=>measure(1);
    key('many').onclick=()=>measure(32);
    key('reset').onclick=()=>{counts.fill(0);total=0;hit=-1;paint()};
    return ({w,h,small,line,label,circle,trace,rect,finish})=>{
      const x0=18,mid=h/2,split=w*.24,wall=w*.56,bar=wall+43,end=w-46;
      label(x0,22,'One object',ink,'start');
      label(wall,22,'Site',muted);
      label(w-14,22,'Count',muted,'end');
      trace(t=>[x0+(split-x0)*t,mid-13*Math.sin(4*Math.PI*t)],blue,2.4);
      line(wall,34,wall,h-28,muted,1.5);
      counts.forEach((n,i)=>{
        const y=mid+(i-1.5)*(h-98)/3;
        if(hit<0||hit===i){
          trace(t=>[split+t*(wall-split),mid+(y-mid)*t*t*(3-2*t)],hit<0?blue:rust,hit<0?1.8:3,hit<0?'4 4':'');
        }
        circle(wall,y,i===hit?8:4,i===hit?rust:'white',i===hit?'white':muted);
        label(wall+16,y+5,sites[i],ink,'start');
        rect(bar,y-5,end-bar,10,'#edf2f6');
        rect(bar,y-5,total?(end-bar)*n/total:0,10,i===hit?rust:blue);
        label(w-12,y+5,n,ink,'end',total>999);
      });
      label(x0,h-6,hit<0?'Four possibilities':'One recorded site',muted,'start',true);
      label(w-12,h-6,small?'Trials: '+total:'Total trials: '+total,ink,'end',true);
      report([['Chance per site','25%'],['Latest detection',hit<0?'None':sites[hit]],['Trials',total]],
        'A four-site probability model. The curves are possible outcomes, not a record of a particle’s route.');
      finish('Latest site: '+(sites[hit]||'none')+'. Counts: '+counts.map((n,i)=>sites[i]+' '+n).join(', '));
    };
  }

  function attraction({controls,key,report,slider,paint}){
    let radius,k,t;
    controls.innerHTML=range('pulse','Radius after push',.6,1.4,.05,1.3)+
      range('pull','Restoring strength',0,1.5,.1,.7)+range('clock','Elapsed time',0,5,.05,1.5)+
      group('Motion',button('watch','Run motion','act'),button('same','No push'));
    const initial=slider('pulse',v=>v.toFixed(2),v=>radius=v);
    slider('pull',v=>v.toFixed(1),v=>k=v);
    const clock=slider('clock',v=>v.toFixed(2),v=>t=v);
    function change(el,v){el.value=v;el.oninput()}
    let frame;
    function stop(){cancelAnimationFrame(frame);frame=null;key('watch').textContent='Run motion'}
    clock.onpointerdown=stop;
    clock.onkeydown=stop;
    key('same').onclick=()=>{stop();change(initial,1)};
    key('watch').onclick=()=>{
      if(frame){stop();return}
      const start=performance.now()-(t>0&&t<5?t*1000:0);
      key('watch').textContent='Pause';
      function tick(now){
        change(clock,Math.min(5,Math.max(0,(now-start)/1000)));
        if(t>=5)stop();else frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    };
    controls.closest('section').addEventListener('leave',stop);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
    return ({w,h,small,line,label,circle,trace,finish})=>{
      const R=Math.min(w/6.55,(h-92)/2.9),cy=h*.49;
      const r=time=>1/Math.sqrt(1+(1/(radius*radius)-1)*Math.exp(-2*k*time));
      const current=r(t);
      [w*.25,w*.75].forEach((cx,i)=>{
        const col=i?forest:blue;
        const point=u=>{
          const distance=R*(i?r(u):radius);
          return [cx+distance*Math.cos(u),cy-distance*Math.sin(u)];
        };
        label(cx,26,i?'B · With pull':'A · Free',col);
        line(cx-R*1.45,cy,cx+R*1.45,cy);line(cx,cy-R*1.45,cx,cy+R*1.45);
        trace(p=>[cx+R*Math.cos(tau*p),cy-R*Math.sin(tau*p)],muted,1.6,'4 4');
        trace(p=>point(p*t),col,2.7);
        circle(...point(0),4.5,'white',col);
        circle(...point(t),6,col);
        label(cx,h-35,'Radius '+(i?current:radius).toFixed(3),col);
      });
      label(w/2,h-8,'Dashed circles: radius 1',muted,'middle',true);
      report([['Difference in radii',Math.abs(current-radius).toFixed(3)]],
        radius===1?'No push: the two paths coincide for every pull strength.':k===0?'With zero pull, neither radius changes.':
        'Only B returns toward the dashed circle. Its transformed radius, 1/r² − 1, decays exponentially.');
      finish('A remains at radius '+fixed(radius)+'. B has radius '+fixed(current,3)+'.');
    };
  }

  function flow({controls,key,press,slider,paint,report,find}){
    let windowMode=false,stretch,loss,T;
    controls.innerHTML=group('Fluid measurement',button('rate','Balance'),button('time','Time window'))+
      '<div class="params" id="rates">'+range('stretch','Stretching',0,10,.5,6)+range('loss','Viscous loss',0,10,.5,4)+'</div>'+
      '<div id="times" hidden>'+range('horizon','Fraction of full time',0,1,.01,1)+'</div>';
    slider('stretch',fixedRate,v=>stretch=v);
    slider('loss',fixedRate,v=>loss=v);
    slider('horizon',v=>Math.round(100*v)+'%',v=>T=v);
    function fixedRate(v){return v.toFixed(1)}
    key('rate').onclick=()=>{windowMode=false;paint()};
    key('time').onclick=()=>{windowMode=true;paint()};
    return ({w,h,label,line,rect,trace,circle,finish})=>{
      press('rate',!windowMode);press('time',windowMode);
      find('#rates').hidden=windowMode;find('#times').hidden=!windowMode;
      if(!windowMode){
        const mid=w/2,scale=(w-56)/20;
        label(mid,23,'Rate of change of enstrophy',ink);
        const base=h-28;
        for(const n of [-10,-5,0,5,10]){
          const x=mid+n*scale;
          line(x,38,x,base,n?grid:muted);
          label(x,h-9,signed(n),muted,'middle',true);
        }
        [stretch,-loss,stretch-loss].forEach((v,i)=>{
          const y=68+(h-122)*i/2,col=[blue,rust,forest][i];
          rect(mid+Math.min(v,0)*scale,y,Math.abs(v)*scale,15,col);
          label(mid,y-8,['Stretching','Viscous loss','Net rate'][i]+': '+signed(v),col);
        });
        report([['Net rate',signed(stretch-loss)]],stretch===loss?
          (loss?'Equal contributions cancel. The rate is zero even though both processes are active.':'Both contributions are zero.'):
          'Illustrative rates in common units. '+(stretch>loss?'Stretching wins: rotation grows.':'Viscosity wins: rotation declines.'));
        finish('Stretching '+stretch+', viscous loss '+loss+', net '+(stretch-loss));
        return;
      }
      // Paper 11, Sec. 5: A=2, viscosity=1, H=log(2)/4.
      const j=(m,x)=>m*m*(1-2**(-m*m*x));
      const X=x=>38+x*(w-78),Y=y=>h-52-y*(h-100)/4;
      label(w/2,22,'Accumulated control',ink);
      for(let r=0;r<=4;r++){
        line(X(0),Y(r),X(1),Y(r),r===1?rust:grid,1,r===1?'5 4':'');
        label(X(0)-9,Y(r)+4,r,muted,'end',true);
      }
      label(X(1),Y(1)-6,'Limit 1',rust,'end',true);
      for(let f=0;f<=1;f+=.25)label(X(f),h-33,f*100+'%',muted,'middle',true);
      label(w/2,h-8,'Fraction of the full interval',ink,'middle',true);
      line(X(T),Y(0),X(T),Y(4),muted,1.3);
      [1,2].forEach(m=>{
        const col=m===1?blue:forest;
        trace(x=>[X(x),Y(j(m,x))],col,2.5,m===1?'6 3':'');
        circle(X(T),Y(j(m,T)),5,col);
        label(X(.5),Y(j(m,.5))+(m===1?-9:21),m===1?'1 wave':'2 waves',col);
      });
      report([['One wave',fixed(j(1,T),3)],['Two waves',fixed(j(2,T),3)]],
        'Paper 11: equal peak speeds, full time ln(2)/4. The two-wave flow reaches 1 at 10.4% of the interval. '+(j(2,T)>1?'It exceeds the budget here, but both flows stay smooth.':'Both flows are within budget here.'));
      finish('At '+Math.round(100*T)+'%, one wave accumulates '+fixed(j(1,T),3)+' and two accumulate '+fixed(j(2,T),3)+'.');
    };
  }

  function refinement({controls,press,key,report,paint}){
    const divisions=[1,2,4,8];
    let n=2;
    controls.innerHTML='<div class="parameter">Cells per side</div>'+group('Cells per side',...divisions.map(i=>button('grid'+i,String(i))));
    divisions.forEach(i=>key('grid'+i).onclick=()=>{n=i;paint()});
    return ({w,h,small,line,label,circle,rect,finish})=>{
      divisions.forEach(i=>press('grid'+i,n===i));
      const side=Math.min(h-92,w-64),x=(w-side)/2,y=45,d=side/n;
      const near=Math.floor((n-1)/2);
      label(w/2,22,'Original square · '+(4*n)+' links',blue);
      rect(x,y,side,side,'#f2f8fa');
      for(let i=1;i<n;i++){
        line(x+i*d,y,x+i*d,y+side,'#aac4d0',1.2);
        line(x,y+i*d,x+side,y+i*d,'#aac4d0',1.2);
      }
      rect(x,y,side,side,'none',blue,4);
      for(let i=0;i<=n;i++)for(const u of [0,side]){
        circle(x+i*d,y+u,3,blue);circle(x+u,y+i*d,3,blue);
      }
      if(n>1)rect(x+near*d+2,y+near*d+2,d-4,d-4,'#ffe7cd',rust,3);
      label(w/2,h-15,n===1?'One cell is the whole square':'One cell · 4 links',n===1?blue:rust);
      report([['Cost per link',fixed(7.5/n,4)],['Original loop',4*n+' × '+fixed(7.5/n,4)+' = 30'],['One-cell loop',fixed(30/n,3)]],
        'Electric-only example in common units. The one-cell cost falls while the original loop stays fixed. The interacting continuum gap is a separate question.');
      finish('The original loop costs 30; the smallest cell costs '+30/n+' with '+n+' cells along each side.');
    };
  }

  function matrix({controls,key,slider,press,report,paint}){
    let independent=true,wind;
    controls.closest('.lab').querySelector('.plot').insertAdjacentHTML('beforeend',
      '<div class="plot-key"><span>Wind</span><span>Pull</span><span>Observed</span></div>');
    controls.innerHTML='<div class="parameter">Second reading</div>'+
      group('Second reading',button('repeat','Same ratio'),button('reverse','Opposite pull'))+
      range('wind','Wind strength',0,4,.25,2.5);
    slider('wind',v=>v.toFixed(2),v=>wind=v);
    key('repeat').onclick=()=>{independent=false;paint()};
    key('reverse').onclick=()=>{independent=true;paint()};
    return ({w,h,small,line,label,rect,finish})=>{
      press('repeat',!independent);press('reverse',independent);
      const pull=4-wind;
      const X=x=>w/2+(w-68)*x/16;
      const start=52,base=h-40;
      const observed=independent?-2:8,windTerm=(independent?1:2)*wind,pullTerm=(independent?-1:2)*pull;
      const predicted=windTerm+pullTerm;
      const residual=observed-predicted;
      label(w/2,21,small?'Drift from the reference course':'Displacement from the reference course');
      for(let j=-8;j<=8;j+=4){
        line(X(j),start,X(j),base,j?grid:muted);
        label(X(j),base+20,signed(j),muted,'middle',true);
      }
      // Signed segments start where the previous contribution ended.
      function ledger(y,name,u,v,reading){
        label(17,y-15,name,ink,'start');
        const end=u+v;
        rect(X(0),y,X(u)-X(0),12,blue);
        line(X(u),y+12,X(u),y+22,muted,1.2);
        rect(X(Math.min(u,end)),y+22,Math.abs(X(end)-X(u)),12,forest);
        line(X(reading),y-4,X(reading),y+43,rust,2.5,'4 2');
        line(X(end),y+43,X(reading),y+43,rust,2);
        label(X(reading),y+59,signed(reading),rust,'middle',true);
      }
      ledger(start+14,'1. Wind + pull',wind,pull,4);
      ledger((start+base)/2+10,independent?'2. Wind − pull':'2. Twice wind + twice pull',windTerm,pullTerm,observed);
      report([['Wind',fixed(wind)],['Pull',fixed(pull)],['Unexplained in reading 2',signed(residual)]],
        !independent?'Every split fits. The second reading repeats the first at twice the scale.':
        residual===0?'Both readings fit. Wind contributes +1 and pull changes from +3 to −3.':
        'Reading 2: predicted '+signed(predicted)+', observed '+signed(observed)+'. The unexplained part is the observation minus the prediction.');
      finish('Wind '+wind+' plus pull '+pull+' gives 4. Second observation '+observed+', predicted '+(windTerm+pullTerm)+'.');
    };
  }

  function fiveBodies({controls,key,press,slider,report,paint,find}){
    // Paper 9, Section 8. Signed fractional mass changes and normalized errors.
    // Gravity: train, in-range, wider. Robotics: train, held-out motion.
    const fits={
      gravity:{
        known:{bias:[0,0,0,0,0], errors:[0.0058272645,0.0074944592,0.012149107]},
        point:{bias:[-0.013565515,0.0022348337,-0.031265988,0.032051919,-0.023912582], errors:[0.0037682681,0.0059940432,0.012239206]},
        quad:{bias:[0.00024133209,-0.00016863527,-0.0023562495,0.0017905133,-0.0009535709], errors:[0.00010756603,0.00014628291,0.00015081733]},
        volume:{bias:[-1.6335389e-10,-6.5941363e-11,1.6985524e-10,-5.5452087e-10,-9.4353636e-11], errors:[6.3751445e-11,1.1750823e-10,5.800722e-10]}
      },
      robotics:{
        known:{bias:[0,0,0,0,0], errors:[0.000010697235,0.000017405859]},
        point:{bias:[-0.0019695997,-0.000085962586,0.00034499866,-0.000038205904,0.0000018118408], errors:[0.0000068458263,0.000019982214]},
        volume:{bias:[7.8155038e-11,-1.1597945e-11,1.0916157e-11,-1.6217028e-12,5.4245497e-13], errors:[5.1533968e-13,1.3230757e-12]}
      }
    };
    // Every 256th gravity step (XYZ per body) and 32nd mechanical step
    // (five absolute angles in radians). Display samples, not a second solver.
    const gravityPath=[
      [-2.49592,0.128571,-0.0387755,-1.09592,1.12857,0.0612245,0.304082,-0.671429,-0.438776,1.60408,0.528571,0.461224,-0.995918,-1.97143,-0.638776],
      [-2.49247,0.13268,-0.0393271,-1.10194,1.12858,0.0618403,0.309243,-0.677824,-0.437857,1.60214,0.531446,0.460407,-0.990221,-1.97404,-0.638362],
      [-2.48871,0.136845,-0.0398815,-1.10786,1.12842,0.062444,0.314375,-0.684077,-0.436813,1.60002,0.534254,0.459522,-0.984415,-1.97645,-0.637895],
      [-2.48464,0.14107,-0.0404379,-1.11367,1.12809,0.0630357,0.319478,-0.690188,-0.435646,1.59773,0.536993,0.45857,-0.978502,-1.97864,-0.637376],
      [-2.48027,0.145355,-0.040996,-1.11938,1.12758,0.0636154,0.32455,-0.696155,-0.434356,1.59526,0.539664,0.457552,-0.972481,-1.98063,-0.636804],
      [-2.47558,0.149704,-0.041555,-1.12499,1.1269,0.0641829,0.329591,-0.70198,-0.432943,1.59262,0.542265,0.456468,-0.966352,-1.98241,-0.636179],
      [-2.47058,0.154117,-0.0421143,-1.13049,1.12606,0.0647383,0.3346,-0.707662,-0.431409,1.58981,0.544796,0.455317,-0.960114,-1.98398,-0.635502],
      [-2.46526,0.158597,-0.0426733,-1.1359,1.12504,0.0652816,0.339575,-0.7132,-0.429753,1.58682,0.547256,0.4541,-0.953768,-1.98534,-0.634771],
      [-2.45963,0.163146,-0.0432314,-1.1412,1.12385,0.0658126,0.344516,-0.718594,-0.427977,1.58366,0.549645,0.452818,-0.947312,-1.98649,-0.633988],
      [-2.45368,0.167766,-0.0437879,-1.14641,1.12249,0.0663313,0.349423,-0.723844,-0.426082,1.58033,0.551962,0.451469,-0.940748,-1.98743,-0.633151],
      [-2.4474,0.172459,-0.044342,-1.15152,1.12096,0.0668375,0.354294,-0.72895,-0.424067,1.57683,0.554205,0.450054,-0.934074,-1.98815,-0.63226],
      [-2.4408,0.177228,-0.0448932,-1.15654,1.11925,0.0673313,0.359128,-0.733911,-0.421934,1.57316,0.556374,0.448573,-0.92729,-1.98867,-0.631317],
      [-2.43387,0.182075,-0.0454405,-1.16146,1.11738,0.0678125,0.363924,-0.738726,-0.419683,1.56931,0.558469,0.447027,-0.920395,-1.98898,-0.630319],
      [-2.42661,0.187002,-0.0459833,-1.16628,1.11533,0.0682809,0.368682,-0.743395,-0.417314,1.56529,0.560488,0.445414,-0.913391,-1.98907,-0.629268],
      [-2.41901,0.192013,-0.0465208,-1.17101,1.11311,0.0687364,0.3734,-0.747918,-0.414829,1.5611,0.56243,0.443736,-0.906275,-1.98895,-0.628163],
      [-2.41107,0.19711,-0.047052,-1.17565,1.11072,0.0691788,0.378078,-0.752293,-0.412228,1.55674,0.564295,0.441993,-0.899048,-1.98862,-0.627003],
      [-2.40279,0.202295,-0.0475762,-1.1802,1.10815,0.069608,0.382714,-0.75652,-0.409512,1.55221,0.566082,0.440183,-0.891709,-1.98807,-0.625789],
      [-2.39416,0.207573,-0.0480924,-1.18466,1.10541,0.0700237,0.387309,-0.760598,-0.40668,1.5475,0.56779,0.438308,-0.884257,-1.98731,-0.62452],
      [-2.38519,0.212945,-0.0485997,-1.18903,1.10249,0.0704258,0.39186,-0.764527,-0.403734,1.54263,0.569417,0.436368,-0.876693,-1.98633,-0.623196],
      [-2.37585,0.218416,-0.0490971,-1.19331,1.0994,0.070814,0.396366,-0.768305,-0.400674,1.53758,0.570964,0.434361,-0.869016,-1.98514,-0.621817],
      [-2.36616,0.223989,-0.0495835,-1.19751,1.09613,0.071188,0.400828,-0.771931,-0.397502,1.53236,0.572428,0.432289,-0.861225,-1.98372,-0.620381],
      [-2.3561,0.229667,-0.0500578,-1.20162,1.09268,0.0715476,0.405243,-0.775405,-0.394216,1.52696,0.573809,0.430151,-0.853319,-1.98209,-0.61889],
      [-2.34567,0.235455,-0.0505188,-1.20564,1.08905,0.0718924,0.409611,-0.778726,-0.390818,1.5214,0.575106,0.427948,-0.845299,-1.98024,-0.617342],
      [-2.33486,0.241357,-0.0509654,-1.20959,1.08524,0.0722221,0.41393,-0.781893,-0.387308,1.51566,0.576318,0.425678,-0.837163,-1.97817,-0.615737],
      [-2.32367,0.247376,-0.0513962,-1.21345,1.08125,0.0725364,0.4182,-0.784903,-0.383688,1.50975,0.577443,0.423343,-0.828912,-1.97588,-0.614075],
      [-2.31209,0.253518,-0.0518099,-1.21724,1.07708,0.0728348,0.42242,-0.787757,-0.379956,1.50366,0.57848,0.420941,-0.820543,-1.97336,-0.612355],
      [-2.30011,0.259787,-0.0522049,-1.22095,1.07272,0.073117,0.426588,-0.790453,-0.376115,1.4974,0.579429,0.418474,-0.812058,-1.97062,-0.610577],
      [-2.28773,0.26619,-0.0525797,-1.22458,1.06817,0.0733823,0.430704,-0.792989,-0.372164,1.49097,0.580287,0.41594,-0.803454,-1.96766,-0.60874],
      [-2.27493,0.27273,-0.0529326,-1.22814,1.06344,0.0736304,0.434766,-0.795365,-0.368104,1.48436,0.581055,0.41334,-0.794732,-1.96447,-0.606844],
      [-2.26171,0.279414,-0.0532619,-1.23163,1.05851,0.0738607,0.438773,-0.797578,-0.363935,1.47758,0.581729,0.410673,-0.785891,-1.96104,-0.604888],
      [-2.24807,0.286249,-0.0535656,-1.23505,1.0534,0.0740725,0.442724,-0.799628,-0.359659,1.47062,0.58231,0.40794,-0.776929,-1.95739,-0.602872],
      [-2.23398,0.293241,-0.0538416,-1.2384,1.04808,0.0742652,0.446618,-0.801512,-0.355275,1.46348,0.582795,0.40514,-0.767846,-1.95351,-0.600794],
      [-2.21944,0.300398,-0.0540877,-1.24169,1.04257,0.074438,0.450453,-0.80323,-0.350784,1.45616,0.583184,0.402273,-0.758642,-1.9494,-0.598656]
    ];
    const robotPath=[
      [0.3,-0.1,0.2,-0.05,0.1],
      [0.299691,-0.0978639,0.199269,-0.0500825,0.100109],
      [0.295908,-0.089504,0.196093,-0.0503086,0.101876],
      [0.28846,-0.0745374,0.190221,-0.0504631,0.105238],
      [0.276931,-0.0521225,0.181094,-0.0500081,0.109932],
      [0.260545,-0.0206706,0.167649,-0.0478544,0.115348],
      [0.237823,0.0228484,0.147831,-0.0417416,0.120131],
      [0.205866,0.0842748,0.117493,-0.0264397,0.12094],
      [0.163194,0.165382,0.0738536,0.00645773,0.111531],
      [0.125228,0.231703,0.0376719,0.0427221,0.099251],
      [0.0978066,0.272648,0.0174856,0.0673728,0.094661],
      [0.0768462,0.298209,0.00746883,0.0824672,0.0973122],
      [0.0602663,0.313264,0.0044562,0.0902557,0.106011],
      [0.047203,0.319843,0.00702147,0.0919701,0.120027],
      [0.0373716,0.318655,0.0145672,0.0882801,0.138905],
      [0.0308703,0.309565,0.0269932,0.0795625,0.162311],
      [0.0281817,0.291643,0.0445921,0.0660916,0.18988],
      [0.0303277,0.262919,0.0680331,0.0483096,0.220981],
      [0.0391614,0.219969,0.0981826,0.0276006,0.254067],
      [0.0568619,0.159567,0.134147,0.00910699,0.284715],
      [0.0801231,0.0909405,0.16681,0.00479951,0.304671],
      [0.0995083,0.0337455,0.186261,0.0188049,0.312792],
      [0.112153,-0.00786222,0.193921,0.0442626,0.314588],
      [0.118834,-0.036462,0.193088,0.0763476,0.313301],
      [0.120284,-0.0539143,0.185577,0.112905,0.31022],
      [0.116754,-0.0608352,0.172163,0.152941,0.305853],
      [0.108025,-0.0567785,0.153026,0.195784,0.300486],
      [0.0934433,-0.0404155,0.128149,0.240263,0.2947],
      [0.0724204,-0.0107683,0.0984861,0.283006,0.290385],
      [0.0467011,0.0278787,0.0686487,0.316666,0.291763],
      [0.021415,0.0643117,0.045417,0.335501,0.302037],
      [-0.0000293829,0.0916178,0.0308143,0.341507,0.319829],
      [-0.0171279,0.109119,0.0235612,0.338709,0.342599]
    ];
    const masses=[.4,1.1,.7,1.8,.9], lengths=[1,.9,1.1,.8,1.05];
    const lab=controls.closest('.lab');
    const modes=document.createElement('div');
    modes.className='instruments study-switches';
    modes.innerHTML=group('Five-body system',button('gravity','Gravity'),button('robotics','Robotics'))+
      group('Comparison',button('fit','Mass recovery'),button('motion','Motion'));
    lab.prepend(modes);
    controls.innerHTML='<div class="params" id="mass-options"><label for="mass-model">Mutual gravity model</label>'+
      '<select id="mass-model"><option value="known">Point centers · known masses</option>'+
      '<option value="point" selected>Point centers · fitted masses</option>'+
      '<option value="quad">Quadrupole · fitted masses</option><option value="volume">Full volume · fitted masses</option></select>'+
      '<div class="model-caption"></div></div>'+
      '<div class="params" id="motion-options" hidden>'+range('sample','Time in model units',0,32,1,16)+
      group('Playback',button('run-sample','Play','act'),button('first-sample','Reset'))+'</div>';
    const choice=find('#mass-model');
    const study=()=>location.hash==='#robotics'?'robotics':'gravity';
    let currentStudy=study();
    const model={gravity:'point',robotics:'point'};
    let motion=false,frame,timer;
    const sample=slider('sample',v=>fixed(v*(study()==='robotics'?1.5:.75)/32,4),v=>frame=v);
    function stop(){
      clearInterval(timer);
      timer=null;
      key('run-sample').textContent='Play';
    }
    function seek(v){
      sample.value=v;
      sample.oninput();
    }
    lab.closest('section').addEventListener('leave',stop);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
    sample.onpointerdown=sample.onkeydown=stop;
    key('first-sample').onclick=()=>{stop();seek(0)};
    key('run-sample').onclick=()=>{
      if(timer){stop();return}
      if(frame===32)seek(0);
      key('run-sample').textContent='Pause';
      timer=setInterval(()=>{seek(frame+1);if(frame===32)stop()},150);
    };
    for(const id of ['gravity','robotics']){
      key(id).onclick=()=>{
        if(study()===id)return;
        stop();
        history.pushState(null,'',id==='robotics'?'#robotics':'#five-body');
        paint();
      };
    }
    for(const id of ['fit','motion'])key(id).onclick=()=>{
      stop();motion=id==='motion';paint();
    };
    choice.onchange=()=>{model[study()]=choice.value;paint()};

    function pct(fraction,withSign=false){
      const value=100*Math.abs(fraction);
      const sign=fraction<0?'−':withSign&&fraction>0?'+':'';
      const magnitude=value>0&&value<.0001?value.toExponential(2):fixed(value,value<.01?6:value<.1?5:3);
      return sign+magnitude+'%';
    }
    function plotFit({w,h,label,line,rect,circle,finish,small},robot){
      const id=model[study()], {bias,errors}=fits[study()][id];
      choice.querySelector('[value=quad]').hidden=robot;
      choice.value=id;
      const known=id==='known';
      const description={
        known:'The masses are fixed at their true values. Only the gravity representation is approximate.',
        point:'The fit treats each block as a point and adjusts all five masses.',
        quad:'The fit retains the leading effect of each block’s size and orientation.',
        volume:'The model integrates mutual gravity across the volume of every block.'
      };
      find('.model-caption').textContent=description[id];
      const limit=robot ? .002 : .035;
      const left=small?58:92,right=w-(small?94:122),zero=(left+right)/2;
      const x=f=>zero+f*(right-left)/(2*limit);
      label(w/2,22,known?'Masses held fixed':'Fitted mass error by body');
      for(const v of [-limit,0,limit]){
        line(x(v),41,x(v),h-39,v?grid:muted,v?1:1.6);
        label(x(v),h-16,pct(v,true),muted,'middle',true);
      }
      bias.forEach((v,i)=>{
        const y=41+(i+.5)*(h-80)/5;
        const color=known?muted:v<0?rust:blue;
        label(left-9,y+5,'Body '+(i+1),ink,'end',small);
        line(left,y,right,y,grid,1,'2 4');
        if(!known)rect(Math.min(zero,x(v)),y-7,Math.abs(x(v)-zero),14,color);
        circle(x(v),y,3.5,color,'white',1);
        label(w-(small?6:20),y+5,known?'Fixed':pct(v,true),color,'end',small);
      });
      const rows=[['Largest mass error',known?'Not fitted':pct(Math.max(...bias.map(Math.abs)))],
        [robot?'Training balance error':'Training force error',pct(errors[0])]];
      if(robot)rows.push(['New motion error',pct(errors[1])]);
      else rows.push(['New poses · in range',pct(errors[1])],['New poses · wider range',pct(errors[2])]);
      const note=known?'Even the correct masses leave a discrepancy when the model omits the blocks’ shape.':
        id==='volume'?'The recovered masses agree with the known values to numerical resolution.':
        id==='quad'?'Accounting for shape reduces the largest mass error from 3.205% to 0.236%.':
        robot?'Refitting lowers the training error but raises the balance error on a new motion by 14.8% relative to the known-mass point model.':
        'Refitting helps on new poses within the training range. On the wider test the force error rises from 1.215% to 1.224%.';
      report(rows,note);
      finish((robot?'Robotics':'Gravity')+'. '+description[id]+(known?'':' Signed errors, bodies 1 to 5: '+bias.map(v=>pct(v,true)).join(', ')));
    }
    function plotGravity({w,h,line,label,circle,trace,finish}){
      const scale=Math.min((w-92)/4.45,(h-104)/3.4);
      const xy=(t,i)=>[w/2+(gravityPath[t][3*i]+.45)*scale,h/2-(gravityPath[t][3*i+1]+.47)*scale];
      const positions=masses.map((_,i)=>xy(frame,i));
      label(w/2,20,'Free motion · projection onto x and y');
      positions.forEach(([x,y],i)=>{
        for(let j=0;j<i;j++)line(x,y,...positions[j],grid,1.3);
        if(frame)trace(t=>xy(Math.round(t*frame),i),muted,2,'',frame);
      });
      // Compute the acceleration of body 4 in 3D; draw its projection.
      const a=[0,0,0],p=gravityPath[frame];
      masses.forEach((m,i)=>{
        if(i===3)return;
        const d=a.map((_,k)=>p[3*i+k]-p[9+k]);
        const weight=m/Math.hypot(...d)**3;
        d.forEach((v,k)=>a[k]+=weight*v);
      });
      const [x,y]=positions[3], angle=Math.atan2(-a[1],a[0]);
      const u=x+scale*2*a[0],v=y-scale*2*a[1];
      line(x,y,u,v,rust,2.5);
      for(const delta of [-.48,.48])line(u,v,u-8*Math.cos(angle+delta),v-8*Math.sin(angle+delta),rust,2);
      positions.forEach(([cx,cy],i)=>{
        circle(cx,cy,5+5*Math.sqrt(masses[i]),i===3?rust:blue);
        label(cx,cy-14,String(i+1));
      });
      label(w/2,h-8,'Arrow: acceleration of body 4',rust,'middle',true);
      report([['Interacting pairs','10'],['Mass of body 4','1.8'],['Acceleration in 3D',fixed(Math.hypot(...a),4)]],
        'All five bodies move freely. The orange arrow shows how the other four accelerate body 4, not where it is traveling.');
      finish('Free five-body replay at t = '+fixed(frame*.75/32,4)+'. Acceleration of body 4 in x, y and z: '+a.map(v=>fixed(v,4)).join(', '));
    }

    function plotRobot({w,h,line,label,circle,trace,finish,small}){
      const scale=(h-93)/lengths.reduce((sum,l)=>sum+l,0),pivot=w*.15-6;
      const points=[[pivot,48]];
      robotPath[frame].forEach((theta,i)=>{
        const [x,y]=points[i];
        points.push([x+scale*lengths[i]*Math.sin(theta),y+scale*lengths[i]*Math.cos(theta)]);
      });
      label(pivot+8,21,'Five links',ink,'middle',small);
      line(pivot-29,43,pivot+29,43,ink,4);
      for(let i=0;i<5;i++){
        const [x,y]=points[i],[u,v]=points[i+1],dx=u-x,dy=v-y;
        line(x,y,u,v,muted,3);
        const color=i===0?blue:i===4?rust:'#779096';
        line(x+.2*dx,y+.2*dy,x+.8*dx,y+.8*dy,color,12);
        circle(x,y,4,'white',ink,2);
        label((u+x)/2+(i%2?-17:17),(v+y)/2+5,String(i+1),i===4?rust:ink);
      }
      circle(...points[5],4,rust);
      const X=i=>.39*w+(w*.61-26)*i/32,Y=deg=>h-67-deg*(h-127)/20;
      const deg=(i,j)=>robotPath[i][j]*180/Math.PI;
      label((X(0)+X(32))/2,21,'Angle from vertical',ink,'middle',small);
      for(const y of [0,5,10,15,20]){
        line(X(0),Y(y),X(32),Y(y),y?grid:muted);
        label(X(0)-7,Y(y)+4,y+'°',muted,'end',true);
      }
      for(const i of [0,16,32])label(X(i),h-33,i*1.5/32,muted,'middle',true);
      label(X(16),h-9,'Time in model units',muted,'middle',true);
      line(X(frame),Y(20)-3,X(frame),Y(-2),muted,1.2);
      for(const j of [0,4]){
        const col=j===0?blue:rust;
        label(j===0?X(0):X(32),42,'Link '+(j+1),col,j===0?'start':'end',true);
        trace(t=>[X(t*32),Y(deg(Math.round(t*32),j))],col,2.5,j===0?'':'6 3',32);
        circle(X(frame),Y(deg(frame,j)),5,col);
      }
      const u=points[5][0];
      const angles=robotPath[frame].map(q=>fixed(q*180/Math.PI,1)+'°');
      report([['First link angle',angles[0]],['Last link angle',angles[4]],['Tip offset from support',signed((u-points[0][0])/scale)]],
        'Angles are measured from downward vertical. Between t = 1.4 and 1.5, the first link turns left while the last turns right. Both movements affect the tip.');
      finish('Five-link replay at t = '+fixed(frame*1.5/32,4)+'. Angles from downward vertical: '+angles.join(', '));
    }

    return draw=>{
      if(currentStudy!==study()){
        currentStudy=study();
        stop();
        sample.oninput();
        return;
      }
      const robot=study()==='robotics';
      press('gravity',!robot);press('robotics',robot);
      press('motion',motion);press('fit',!motion);
      find('#mass-options').hidden=motion;
      find('#motion-options').hidden=!motion;
      if(!motion)plotFit(draw,robot);
      else if(robot)plotRobot(draw);
      else plotGravity(draw);
    };
  }

  // Paper 14, Section 4, in centimetres. With equal readings, both
  // 12 - d(z) and 12 + d(z) attain the bound, including with noisy cuts.
  function sectionBounds(cuts,epsilon){
    const height=12, slope=.5, threshold=epsilon/slope;
    const d=z=>Math.min(slope*z,...cuts.map(s=>epsilon+slope*Math.abs(z-s)));
    const sites=[...new Set(cuts)].sort((a,b)=>a-b).filter(s=>s>threshold);
    // The allowance is linear between a site and the point where
    // the next site becomes more informative. Trapezoids here are exact.
    const knots=[0];
    sites.forEach((s,i)=>knots.push((s+(i?sites[i-1]:threshold))/2,s));
    knots.push(height);
    const error=knots.slice(1).reduce((sum,z,i)=>
      sum+(d(z)+d(knots[i]))*(z-knots[i])/2,0);
    const n=cuts.length,step=(height-threshold)/(2*n+1);
    const best=cuts.map((_,i)=>threshold+2*(i+1)*step);
    const minimum=slope*(height*height/2-n*(height-threshold)**2/(2*n+1));
    return {height,d,knots,error,best,minimum};
  }

  function geometry({controls,press,key,slider,report,find,paint}){
    let count=1,epsilon,drag=null,axis;
    const heights=[6,10],gold='#a4600a';
    controls.innerHTML=group('Additional measurements',button('one','One cut'),button('two','Two cuts'))+
      range('cut-a','Cut height',0,12,.1,6)+range('cut-b','Cut B',0,12,.1,10)+
      range('area-error','Instrument error',0,6,.75,0)+button('optimum','Use best height','act');
    const inputs=heights.map((_,i)=>slider(i?'cut-b':'cut-a',v=>fixed(v,1)+' cm',v=>heights[i]=v));
    slider('area-error',v=>v?'±'+fixed(v)+' cm²':'Exact',v=>epsilon=v);
    const plot=find('.plot'),canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    plot.prepend(canvas);
    const ctx=canvas.getContext('2d');
    const camera=new Section3D.OrthographicCamera(-1,1,1,-1,.1,100);
    const point=new Section3D.Vector3();
    camera.position.set(0,15,40);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    function setCount(n){
      count=n;
      press('one',n===1);press('two',n===2);
      inputs[1].parentElement.hidden=n===1;
      find('label[for="cut-a"]').firstChild.nodeValue=n===1?'Cut height':'Cut A';
      key('optimum').textContent=n===1?'Use best height':'Use best heights';
    }
    setCount(1);
    key('one').onclick=()=>{setCount(1);paint()};
    key('two').onclick=()=>{setCount(2);paint()};
    key('optimum').onclick=()=>{
      const {best}=sectionBounds(heights.slice(0,count),epsilon);
      if(epsilon===6)return;
      best.forEach((z,i)=>{inputs[i].value=z;inputs[i].oninput()});
    };

    // A pointer on the illustration moves the nearer cut. The range
    // controls also allow coincident cuts to be moved independently.
    function moveCut(e){
      if(!axis)return;
      const y=e.clientY-plot.getBoundingClientRect().top;
      const z=Math.max(0,Math.min(12,(axis.bottom-y)/axis.unit));
      if(drag===null)drag=count===2&&Math.abs(heights[1]-z)<Math.abs(heights[0]-z)?1:0;
      inputs[drag].value=z;inputs[drag].oninput();
    }
    plot.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||e.pointerType==='touch')return;
      plot.setPointerCapture(e.pointerId);
      moveCut(e);
    };
    plot.onpointermove=e=>{if(drag!==null&&plot.hasPointerCapture(e.pointerId))moveCut(e)};
    plot.onlostpointercapture=()=>{drag=null};
    plot.onclick=e=>{if(e.pointerType==='touch'){moveCut(e);drag=null}};

    return ({w,h,line,label,circle,finish})=>{
      const cuts=heights.slice(0,count);
      const {height,d,knots,error,best,minimum}=sectionBounds(cuts,epsilon);
      const volume=12*height,low=volume-error,high=volume+error;
      const graph=w>=460,margin=34,leftWidth=graph?w*.65:w-3;
      const column=(leftWidth-margin)/2,top=62,bottom=h-28,unit=(bottom-top)/height;
      const Y=z=>bottom-unit*z;
      axis={bottom,unit};
      const ratio=Math.min(3,window.devicePixelRatio||1);
      const cw=Math.round(w*ratio),ch=Math.round(h*ratio);
      if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.clearRect(0,0,w,h);
      const scale=unit/point.set(0,1,0).project(camera).y;
      const radiusScale=Math.min(scale,(column-10)/5);
      const center=i=>margin+column*(i+.5);

      // Orthographic section rings, viewed slightly from above. Project
      // the radius and depth of each ring at the same scale for both solids.
      function solid(i,sign,color,light){
        const cx=center(i);
        function ring(z){
          const r=Math.sqrt((12+sign*d(z))/Math.PI);
          const rx=point.set(r,0,0).project(camera).x*radiusScale;
          const ry=-point.set(0,0,r).project(camera).y*radiusScale;
          return [cx,Y(z),rx,ry,0,0,tau];
        }
        const shade=ctx.createLinearGradient(cx-column*.46,0,cx+column*.46,0);
        shade.addColorStop(0,color);shade.addColorStop(.38,light);
        shade.addColorStop(.68,light);shade.addColorStop(1,color);
        const levels=[...new Set([...knots,...cuts,...Array.from({length:13},(_,j)=>j)])].sort((a,b)=>a-b);
        // A stack of discs fills the silhouette; the highlighted sections
        // are drawn over it so even an interior measurement stays visible.
        ctx.fillStyle=shade;
        for(let j=0;j<=bottom-top;j++){
          ctx.beginPath();ctx.ellipse(...ring(j/unit));ctx.fill();
        }
        ctx.strokeStyle=color;ctx.lineWidth=1.2;
        for(const side of [-1,1]){
          ctx.beginPath();
          for(let j=0;j<=bottom-top;j++){
            const [x,y,rx]=ring(j/unit);
            ctx.lineTo(x+side*rx,y);
          }
          ctx.stroke();
        }
        levels.forEach(z=>{
          ctx.beginPath();ctx.ellipse(...ring(z));
          ctx.globalAlpha=z===0||z===height?1:.27;
          if(z===height){ctx.fillStyle=light;ctx.fill()}
          ctx.stroke();
        });
        ctx.globalAlpha=1;
        cuts.forEach(z=>{
          ctx.beginPath();ctx.ellipse(...ring(z));
          ctx.fillStyle='rgba(255,206,90,.88)';ctx.fill();
          ctx.strokeStyle=gold;ctx.lineWidth=1.8;ctx.stroke();
        });
        label(cx,18,i?'Larger':'Smaller',color);
        label(cx,38,fixed(i?high:low,5)+' cm³',ink,'middle',w<380);
      }
      solid(0,-1,blue,'#bee2fa');
      solid(1,1,'#285b32','#c3e6ce');
      label(26,38,'cm',muted,'end',true);
      line(28,top,28,bottom,muted);
      for(let z=0;z<=height;z+=3){
        line(23,Y(z),31,Y(z),muted);
        label(18,Y(z)+4,z,muted,'end',true);
      }
      if(graph){
        const x0=leftWidth+22,x1=w-19,X=z=>x0+(x1-x0)*d(z)/6;
        label((x0+x1)/2,18,'Area allowance',ink);
        label((x0+x1)/2,38,'cm²',muted,'middle',true);
        for(const a of [0,3,6]){
          const x=x0+(x1-x0)*a/6;
          line(x,top,x,bottom,grid);
          label(x,bottom+19,a,muted,'middle',true);
        }
        for(let z=0;z<=height;z+=3)line(x0,Y(z),x1,Y(z),grid);
        ctx.fillStyle='#dcecf8';ctx.beginPath();ctx.moveTo(x0,bottom);
        knots.forEach(z=>ctx.lineTo(X(z),Y(z)));ctx.lineTo(x0,top);ctx.fill();
        knots.slice(1).forEach((z,i)=>line(X(knots[i]),Y(knots[i]),X(z),Y(z),blue,2.5));
        cuts.forEach(z=>circle(X(z),Y(z),4,gold));
      }
      cuts.forEach(z=>line(28,Y(z),graph?w-19:leftWidth,Y(z),gold,1.4,'4 4'));
      const atBest=Math.abs(error-minimum)<1e-8;
      const locations=best.map(z=>fixed(z,1)).join(' and ')+' cm';
      key('optimum').disabled=epsilon===6;
      const summary=epsilon===6?'The exact base is at least as informative as every cut. No placement improves this bound.':
        atBest?'Best placement: '+locations+'. This gives the smallest possible error bound.':
        'Best placement: '+locations+'. Minimum bound: '+fixed(minimum,4)+'\u00a0cm³.';
      report([['Volume estimate',volume+' cm³'],['Worst-case error','±'+fixed(error,5)+' cm³']],summary);
      finish('Two solids with volumes '+fixed(low,5)+' and '+fixed(high,5)+' cubic centimeters. Cuts at '+
        cuts.map(v=>fixed(v)).join(' and ')+' cm. '+summary);
    };
  }

  const builders={mercury,detection,attraction,flow,grid:refinement,matrix,'five-body':fiveBodies,geometry};
  function select(){
    const hash=location.hash==='#robotics'?'#five-body':location.hash;
    const section=experiments.find(el=>'#'+el.id===hash)||experiments[0];
    if(section===active){views.get(active)();return}
    active?.dispatchEvent(new Event('leave'));
    active=section;
    experiments.forEach(el=>el.hidden=el!==section);
    tabs.forEach(link=>{
      if(link.hash==='#'+section.id)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    if(!views.has(section)){
      const img=section.querySelector('img');
      img.onload=()=>img.hidden=false;
      img.src=arcadeURL(img.dataset.preview);
      views.set(section,mount(section,builders[section.id]));
    }
    views.get(section)();
  }
  tabs.forEach(link=>link.addEventListener('click',event=>{
    if(event.button!==0||event.ctrlKey||event.shiftKey||event.altKey||event.metaKey)return;
    event.preventDefault();
    if(link.hash!==location.hash)history.pushState(null,'',link.hash);
    select();
  }));
  window.addEventListener('popstate',select);
  window.addEventListener('hashchange',select);
  select();
  new ResizeObserver(()=>views.get(active)()).observe(document.querySelector('.charts'));
})();
