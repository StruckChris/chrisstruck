'use strict';
(() => {
  const section=document.getElementById('research-network');
  const scene=section.querySelector('.constellation');
  const svg=scene.querySelector('svg');
  const detail=section.querySelector('.network-detail');
  const picker=section.querySelector('select');

  // The coordinates are percentages of the plot, not measures of similarity.
  const entries=[
    {id:'riemann', name:'Riemann', x:19, y:6, area:'binary',
      title:'Why one-half?', text:'Exchanging the two outcomes sends p to 1 − p. Only ½ stays fixed. The reflection about real part ½ for zeta zeros offers a comparison in symmetry, not a derivation from probability.',
      href:'#riemann-heading', chart:'detection'},
    {id:'navier-stokes', name:'Navier–Stokes', x:74, y:6, area:'fluid',
      title:'What can an entire family do?', text:'A balance along one flow describes what happened. A bound from initial conditions can guarantee smooth behavior for a specified family over a common time window.',
      href:'#progression-heading', chart:'flow'},
    {id:'p-vs-np', name:'P vs NP', x:84, y:55, area:'fluid',
      title:'What would a short certificate show?', text:'One violating flow can refute a family guarantee. Are there always short, efficiently checkable witnesses for violations in an encoded interacting family? This is an open investigation.',
      href:'#program-heading', chart:'flow'},
    {id:'yang-mills-map', name:'Yang–Mills', x:67, y:91, area:'field',
      title:'How little energy can an excitation cost?', text:'A positive lower bound on the lattice is the starting point. Can a bound in physical units survive arbitrarily fine spatial grids?',
      href:'#yang-mills-heading', chart:'grid'},
    {id:'paper-1', name:'Binary law', x:11, y:21, area:'binary', number:1,
      title:'Binary symmetry and measure', text:'Exchanging the two labels fixes ½. Fair binary records also give a way to build ordinary length on an interval.',
      href:'papers/01-bare-binary-biconditional/index.html', chart:'detection'},
    {id:'paper-2', name:'Records', x:34, y:21, area:'binary', number:2,
      title:'From bits to an interval', text:'Finite binary records divide the interval into equal pieces. Arithmetic and spectral examples test what finite records can reveal.',
      href:'papers/02-binary-measure-and-spectral-statistics/index.html', chart:'detection'},
    {id:'paper-3', name:'Detection', x:14, y:38, area:'binary', number:3,
      title:'Definite outcomes', text:'Repeated observations can move a probability toward 0 or 1. Symmetry across many records can coexist with a definite outcome for one record.',
      href:'papers/03-definite-outcomes-at-infinity/index.html', chart:'detection'},
    {id:'paper-4', name:'Flows', x:59, y:21, area:'fluid', number:4,
      title:'Recovering signed contributions', text:'Stretching and viscous loss act in opposite directions. Separating them reveals what a net change alone can hide.',
      href:'papers/04-nonlinear-calculus-and-navier-stokes/index.html', chart:'flow'},
    {id:'paper-5', name:'Forcing', x:88, y:21, area:'fluid', number:5,
      title:'What changes with forcing?', text:'For a forced flow the balance includes a source. The continuation criterion explains why a finite-time breakdown would require the accumulated control to diverge.',
      href:'papers/05-navier-stokes-continuation/index.html', chart:'flow'},
    {id:'paper-6', name:'Density', x:15, y:76, area:'physical', number:6,
      title:'Gravitational density', text:'How do the location and distribution of mass enter a physical model? This is background for interpreting fields, not an input to the lattice bound.',
      href:'papers/06-gravitational-density/index.html'},
    {id:'paper-7', name:'Relativity', x:15, y:57, area:'physical', number:7,
      title:'Space, time and reference behavior', text:'The physical interpretation asks how a departure from reference behavior can reveal an interaction. Mercury’s returning orbit makes this visible.',
      href:'papers/07-extended-relativity/index.html', chart:'mercury'},
    {id:'paper-8', name:'Integration', x:46, y:55, area:'method', number:8,
      title:'Nonlinear Calculus', text:'Start with reference behavior. Integrate the departures over different windows. Which signed contributions together explain the observed change?',
      href:'papers/08-nonlinear-calculus-in-practice/index.html', chart:'matrix'},
    {id:'paper-9', name:'Rigidity', x:69, y:38, area:'fluid', number:9,
      title:'What does a model leave out?', text:'Rigidity asks when a bound becomes exact. In a separate five-body test, treating each block as a point shifts the fitted masses. New poses and motions reveal what the fit missed.',
      href:'papers/09-rigidity-and-multibody-dynamics/index.html', chart:'flow'},
    {id:'paper-10', name:'Mass gap', x:48, y:73, area:'field', number:10,
      title:'A lower-end mass estimate', text:'At an assumed spacing of 1 fm, the lower bound on the least excitation energy gives a mass estimate of 5.75 GeV/c². The estimate starts with an interacting lattice field.',
      href:'papers/10-yang-mills-mass-gap/index.html', chart:'grid'},
    {id:'paper-11', name:'Families', x:88, y:38, area:'fluid', number:11,
      title:'From one flow to a family', text:'Initial data give a common window of smoothness for a specified interacting family. A longer window can remain undecided without any flow breaking down.',
      href:'papers/11-navier-stokes-flow-families/index.html', chart:'flow'},
    {id:'paper-12', name:'Refinement', x:81, y:74, area:'field', number:12,
      title:'Following the bound across grids', text:'At the same assumed 1 fm spacing, the stronger lower endpoint is 5.79 GeV/c². Following one loop across grids and controlling every excitation are distinct tests.',
      href:'papers/12-yang-mills-spatial-refinement/index.html', chart:'grid'},
    {id:'paper-13', name:'Recovery', x:33, y:38, area:'method', number:13,
      title:'Function Theory', text:'Which questions can a record answer? Two systems can trace the same circle indefinitely. A push off the circle reveals a restoring interaction that the original paths concealed.',
      href:'papers/13-function-theory/index.html', chart:'attraction'},
    {id:'paper-14', name:'Readings', x:51, y:38, area:'method', number:14,
      title:'The conditions for information recovery', text:'Can we recover a circle we never observed? Under the return law in Paper 14, three exact radius readings at equal time intervals after a displacement reveal both the reference radius and the strength of the restoring interaction.',
      href:'papers/14-information-recovery/index.html', chart:'attraction'},
    {id:'textbook', name:'F9', x:30, y:91, area:'field', book:true,
      title:'Modern Mathematics · F9', text:'Modern Mathematics covers topics relevant to every branch of this network. Reading the book in full is recommended here as preparation for the Yang–Mills mass gap problem.',
      href:'Modern_Mathematics_v5.pdf', chart:'grid'}
  ];
  const nodes=new Map(entries.map(n=>[n.id,n]));
  const chartNames={mercury:'Mercury',flow:'Fluid flow',attraction:'Attraction',matrix:'Matrix of Error',grid:'Refinement',detection:'Detection'};
  const connections=[
    ['riemann','paper-1','idea','The fixed midpoint under reflection.'],
    ['riemann','paper-2','idea','Spectral examples compare records with zeta zeros.'],
    ['paper-1','paper-2','step','Test the binary measure at finite resolution.'],
    ['paper-1','paper-3','step','Study how a record settles on one outcome.'],
    ['paper-2','paper-3','idea','Contrast finite samples with a limiting outcome.'],
    ['paper-3','paper-13','idea','Which observations distinguish the possible outcomes?'],
    ['paper-1','paper-8','idea','Lebesgue measure connects the binary construction to integration.','C 20 28 23 51'],
    ['paper-4','paper-13','idea','Mercury’s orbit reveals a correction to a reference ellipse.'],
    ['paper-8','paper-13','idea','Which records separate the terms in a balance?'],
    ['paper-13','paper-14','step','Paper 13 starts with a known circle. Paper 14 recovers its radius from the return motion.'],
    ['paper-8','paper-14','step','How should we weight measurements to minimize the worst-case error in a chosen combination of signed contributions?'],
    ['navier-stokes','paper-4','step','Separate stretching from viscous loss.'],
    ['navier-stokes','paper-5','step','Include a source in the balance.'],
    ['navier-stokes','paper-11','step','Certify a common window for a family.','C 71 23 71 27'],
    ['paper-4','paper-5','step','Extend continuation control to smooth forcing.'],
    ['paper-4','paper-8','step','Develop a method across different physical systems.','C 62 34 60 44'],
    ['paper-5','paper-11','step','Distinguish forced from unforced breakdown.'],
    ['paper-8','paper-9','step','Determine when a bound becomes an equality.'],
    ['paper-9','paper-11','step','Identify what makes the lower bound strict.'],
    ['paper-11','p-vs-np','question','Can a failed guarantee be checked efficiently?'],
    ['paper-6','paper-7','idea','How does a physical reference affect interpretation?'],
    ['paper-7','paper-8','idea','Read a departure relative to a physical reference.'],
    ['paper-6','paper-10','idea','Mass and field behavior provide physical context.'],
    ['paper-7','paper-10','idea','The interpretation of space and time informs the model.'],
    ['paper-8','paper-10','step','Separate magnetic contributions to tighten a bound.'],
    ['textbook','paper-10','step','Estimate the least excitation energy.'],
    ['paper-10','paper-12','step','Sharpen the bound and compare spacings.'],
    ['paper-10','yang-mills-map','step','The lattice calculation gives a positive floor.'],
    ['paper-12','yang-mills-map','question','Can the floor persist into the continuum?']
  ];
  const name=n=>n.number?'Paper '+n.number+' · '+n.name:n.book?'Modern Mathematics · F9':n.name;
  const paths=connections.map(([from,to,kind,text,bend])=>{
    const a=nodes.get(from),b=nodes.get(to);
    const line=document.createElementNS(svg.namespaceURI,'path');
    line.setAttribute('d','M '+a.x+' '+a.y+' '+(bend||'L')+' '+b.x+' '+b.y);
    line.classList.add(kind);
    svg.append(line);
    return {from,to,kind,text,line};
  });
  for(const n of entries){
    const a=document.createElement('a');
    a.href='#'+n.id;
    a.className='node'+(n.number||n.book?'':' topic');
    a.dataset.area=n.area;
    a.style.left=n.x+'%';
    a.style.top=n.y+'%';
    a.textContent=n.number||n.name;
    if(n.number||n.book){
      const caption=document.createElement('span');
      caption.textContent=n.book?'Textbook':n.name;
      a.append(caption);
    }
    a.setAttribute('aria-label',name(n)+': '+n.title);
    a.title=n.title;
    scene.append(a);
    n.anchor=a;
    picker.add(new Option(name(n),n.id));
  }

  function overview(){
    const leads=[
      ['paper-8','How can integration separate contributions that cancel?'],
      ['paper-13','When can two systems look identical?'],
      ['paper-11','How does a flow become a question about certificates?'],
      ['paper-10','Where does the mass estimate come from?']
    ];
    detail.innerHTML='<p class="detail-label">'+entries.filter(n=>n.number).length+' papers · 4 problems · 1 textbook</p>'+
      '<h3>Where the questions meet</h3>'+
      '<p>The same record can answer one question and leave another open. Which extra observation makes the difference?</p>'+
      '<ul>'+leads.map(([id,ask])=>'<li><a href="#'+id+'">'+name(nodes.get(id))+'</a><br>'+ask+'</li>').join('')+'</ul>'+
      '<a href="interactive-charts.html">Explore the interactive charts</a>';
  }

  function select(id){
    const current=nodes.get(id);
    picker.value=current?id:section.id;
    const neighbors=new Set();
    const rows=[];
    for(const {from,to,kind,text,line} of paths){
      const linked=current&&(from===id||to===id);
      line.classList.toggle('faint',!!current&&!linked);
      line.classList.toggle('lit',!!linked);
      if(!linked)continue;
      const other=from===id?to:from;
      neighbors.add(other);
      const label={step:'Research progression',idea:'Shared idea',question:'Open question'}[kind];
      rows.push('<li><a href="#'+other+'">'+name(nodes.get(other))+'</a> <span class="relation">'+label+'</span><br>'+text+'</li>');
    }
    for(const n of entries){
      n.anchor.classList.toggle('faint',!!current&&n!==current&&!neighbors.has(n.id));
      if(n===current)n.anchor.setAttribute('aria-current','location');
      else n.anchor.removeAttribute('aria-current');
    }
    if(!current){overview();return}
    svg.style.setProperty('--branch',getComputedStyle(current.anchor).getPropertyValue('--branch'));
    const link=current.number?'Read Paper '+current.number:current.book?'Textbook (PDF)':'Read the section';
    detail.innerHTML='<p class="detail-label">'+name(current)+'</p><h3>'+current.title+'</h3><p>'+current.text+'</p>'+
      '<div class="detail-links"><a href="'+current.href+'">'+link+'</a>'+
      (id==='paper-9'?'<a href="interactive-charts.html#five-body">Five-body chart</a>':'')+
      (current.chart?'<a href="interactive-charts.html#'+current.chart+'">'+chartNames[current.chart]+' chart</a>':'')+'</div>'+
      '<ul>'+rows.join('')+'</ul><a class="reset-network" href="#research-network">All connections</a>';
  }

  // Handle graph fragments only. The article's own links keep their native behavior.
  function show(id){
    if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
    select(id);
    const view=scene.getBoundingClientRect();
    if(view.top<0||view.bottom>innerHeight)scene.scrollIntoView({block:'start'});
  }
  section.addEventListener('click',event=>{
    const a=event.target.closest('a');
    if(!a||event.button!==0||event.ctrlKey||event.shiftKey||event.altKey||event.metaKey)return;
    const id=a.hash.slice(1);
    if(!nodes.has(id)&&id!==section.id)return;
    event.preventDefault();
    const refocus=detail.contains(a);
    show(id);
    if(refocus)(nodes.get(id)?.anchor||picker).focus({preventScroll:true});
  });
  picker.addEventListener('change',()=>show(picker.value));
  function restore(){
    const id=location.hash.slice(1);
    select(id);
    if(nodes.has(id))section.scrollIntoView({block:'start'});
  }
  document.getElementById('network-tools').hidden=false;
  window.addEventListener('hashchange',restore);
  restore();
})();
