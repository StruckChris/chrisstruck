'use strict';
// A circuit is three different local pages. Only route indices and scores
// cross page boundaries. Browser storage is optional even for a full run.
const league=(()=>{
  const games=['dead-reckoning','place-kick','wandering-planet','hidden-attraction',
    'clockwork','escape-the-vortex','penalty-shootout','star-drift','prime-race',
    'flux-runner','space-salvage','tidal-shift'];
  const id=location.pathname.split('/').at(-2);
  // The local preview keeps the arcade and the research site in different folders.
  const root=new URL('../',document.currentScript.src);
  const site=root.protocol==='file:'&&root.pathname.endsWith('/2026-07-07/mat/projects/next-projects/')
    ?new URL('../../../../2026-10-26/m/github/upload/',root):root;
  for(const a of document.querySelectorAll('footer a[data-site]')){
    a.href=new URL(a.dataset.site,site);
  }
  const companions={
    'wandering-planet':['#notes','mercury',"Mercury's orbit"],
    'dead-reckoning':['#notes','detection','Detection'],
    'hidden-attraction':['#book','attraction','Restoring forces'],
    'escape-the-vortex':['#rules','flow','Fluid rotation'],
    'flux-runner':['#rules','grid','Grid refinement'],
    'star-drift':['#rules','matrix','Missing forces'],
    'space-salvage':['#rules','five-body','Five-body mass recovery'],
    'place-kick':['#challenge',null,'Paper 13: The place kick']
  };
  // Cabinet rules and the Mystery Roll panel are built by later deferred scripts.
  if(companions[id])document.addEventListener('DOMContentLoaded',()=>{
    const [container,chart,label]=companions[id];
    const link=document.createElement('a');
    link.className='researchLink';
    link.href=new URL(chart?'interactive-charts.html#'+chart:'papers/13-function-theory/index.html#place-kick',site);
    link.textContent=chart?'Interactive chart: '+label:label;
    link.target='_blank';
    link.rel='noopener';
    link.setAttribute('aria-label',link.textContent+' (opens in a new tab)');
    document.querySelector(container).append(link);
  });
  const key=name=>'math-arcade.best.'+name;
  function best(name){
    try{
      const raw=localStorage.getItem(key(name));
      if(name==='dead-reckoning'){
        // Earlier versions kept the highest level reached inside the game.
        return Math.max(Number(raw),Number(localStorage.getItem('dead-reckoning-best')))||null;
      }
      return raw===null?null:Number(raw);
    }catch{return null;}
  }
  function record(name,n){
    if(n>(best(name)??-1))try{localStorage.setItem(key(name),String(n));}catch{}
  }
  const query=new URLSearchParams(location.search);
  const split=k=>(query.get(k)||'').split(',').filter(Boolean).map(Number);
  const route=split('tour'),scores=split('scores');
  const active=route.length===3&&new Set(route).size===3&&route.every(i=>games[i])&&
    scores.every(n=>Number.isInteger(n)&&n>=0&&n<=100)&&games[route[scores.length]]===id;
  const link=(route,scores)=>games[route[scores.length]]+'/index.html?tour='+route.join(',')+'&scores='+scores.join(',');
  const total=()=>scores.reduce((a,b)=>a+b,0);
  let done=false;
  function clear(value,points=100,recordName=id){
    record(recordName,value);
    if(!active||done)return;
    done=true;
    document.getElementById('tourScore').hidden=true;
    scores.push(Math.max(0,Math.min(100,Math.round(points))));
    const last=scores.length===3;
    if(last)record('tour',total());
    // A result is final before the player moves on. Do not process extra
    // key presses as another shot, puzzle move, or level transition.
    const dialog=document.createElement('dialog');
    dialog.className='tourFinish';
    dialog.innerHTML='<b>'+(last?'Circuit complete':'Circuit '+scores.length+' / 3')+'</b><p>+'+scores.at(-1)+' &nbsp; | &nbsp; '+total()+' points</p>'+
      '<a href="../'+(last?'index.html':link(route,scores))+'">'+(last?'Back to arcade':'Next game')+'</a>'+
      (last?'':'<a class="tourExit" href="../index.html">Exit Circuit</a>');
    dialog.oncancel=e=>e.preventDefault();
    window.addEventListener('keydown',e=>e.stopPropagation(),true);
    document.body.append(dialog);dialog.showModal();
  }
  if(active){
    const badge=document.createElement('output');badge.id='tourScore';
    badge.textContent='Circuit '+(scores.length+1)+'/3  |  '+total()+' pts';
    document.body.append(badge);
  }
  const hub=document.getElementById('circuit');
  if(hub){
    function refresh(){
      const pool=games.map((_,i)=>i);
      const draw=()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0];
      hub.href=link([draw(),draw(),draw()],[]);
      const list=document.getElementById('records');
      const units=['reached','goals','gold','points','levels','levels','saves','levels','levels','levels','levels','levels'];
      list.replaceChildren();
      function show(name,label,units){
        const value=best(name);
        const row=document.createElement('div'),score=document.createElement('b');
        row.textContent=label;
        const unit=value===1?units.replace(/s$/,''):units;
        score.textContent=value===null?'-':units==='reached'?'Level '+value:value+' '+unit;
        row.append(score);list.append(row);
      }
      document.querySelectorAll('nav a span').forEach((item,i)=>{
        show(games[i],item.textContent,units[i]);
      });
      show('post-shot','Post shot','stars');
      show('prospect','Prospect / Twin suns','gold');
      show('vortex-stash','Vortex treasure','gold');
      show('keeper-cup','Keeper cup','saves');
      show('prime-cup','Prime Race cup','stars');
      show('tidal-score','Tidal Shift ride','points');
      show('shootout','Shootout','/ 10');
      show('tour','Arcade circuit','points');
    }
    refresh();addEventListener('pageshow',refresh);
  }
  return {active,clear,record,best};
})();
