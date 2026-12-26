'use strict';
function soloMenu(options,onChange){
  if(shootout.active)return null;
  const menu=document.createElement('select');
  menu.setAttribute('aria-label','Solo game');
  for(const [key,name] of Object.entries(options))menu.add(new Option(name,key));
  document.querySelector('#match nav').after(menu);
  // The standalone shootout navigates between two games, outside the circuit.
  if(league.active)document.querySelector('#match nav').remove();
  menu.onchange=()=>{onChange(menu.value);menu.blur();};
  return menu;
}
// The turn log travels with the link, so even file:// play works without
// cookies, shared storage, or a server. 1 = goal on attack or save on defense.
const shootout=(()=>{
  const kick=!!document.getElementById('kick');
  const params=new URLSearchParams(location.search);
  const history=params.get('match');
  const active=history!==null&&/^[01]{0,9}$/.test(history)&&kick===(history.length%2===0);
  const turn=active?Math.floor(history.length/2):0;
  const attack='../place-kick/index.html?match=',defend='../penalty-shootout/index.html?match=';
  let completed=null;
  const bar=document.createElement('div');bar.id='match';
  document.querySelector('main').prepend(bar);
  const solo=kick?'Place Kick':'Keeper Lab';
  bar.innerHTML='<nav aria-label="Soccer mode"><a href="index.html">Solo</a><a href="'+attack+'">Shootout</a></nav><output></output>';
  bar.querySelectorAll('a')[+active].setAttribute('aria-current','page');
  const board=bar.querySelector('output');
  const count=log=>[...log].filter(x=>x==='1').length;
  const own=log=>count([...log].filter((_,i)=>i%2===0));
  const saves=log=>count([...log].filter((_,i)=>i%2));
  function show(log){
    const a=own(log),b=Math.floor(log.length/2)-saves(log);
    const role=log.length===10?(a===b?'Draw':a>b?'You win':'Rival wins'):(kick?'Kick':'Save')+' '+(turn+1)+'/5';
    board.textContent=role+'  |  You '+a+':'+b+' CPU';
  }
  if(active)show(history);
  else board.textContent=solo;
  function finish(success){
    if(!active||completed!==null)return;
    completed=history+Number(success);
    show(completed);
    if(completed.length===10)league.record('shootout',count(completed));
  }
  function next(){
    if(!active||completed===null)return false;
    location.replace(completed.length===10?attack:(kick?defend:attack)+completed);
    return true;
  }
  return {active,turn,finish,next,goals:active?own(history):0,
    past:active?[...history].filter((_,i)=>i%2).map(x=>({saved:x==='1'})):[]};
})();
