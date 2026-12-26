'use strict';
(() => {
  const all = sel => [...document.querySelectorAll(sel)];
  const experiments = all('.experiment');
  const tabs = all('.chart-nav a');
  const blue='#075f94', teal='#00745f', rust='#ad431a', ink='#172a3b', muted='#536879', grid='#d6e2e8';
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
        const col=i?teal:blue;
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
          const y=68+(h-122)*i/2,col=[blue,rust,teal][i];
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
        const col=m===1?blue:teal;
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
        rect(X(Math.min(u,end)),y+22,Math.abs(X(end)-X(u)),12,teal);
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

  const builders={mercury,detection,attraction,flow,grid:refinement,matrix};
  function select(){
    const section=experiments.find(el=>'#'+el.id===location.hash)||experiments[0];
    if(section===active)return;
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
