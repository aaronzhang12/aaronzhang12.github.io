(()=>{
 const el=id=>document.getElementById(id),grid=el('grid'),demo=!!el('run');
 const coords=i=>i===81?'Pass':'ABCDEFGHJ'[i%9]+(9-Math.floor(i/9));
 let state,last,worker;
 const cells=Array.from({length:81},(_,i)=>{
  const c=document.createElement(demo?'div':'button');
  c.className='point';grid.append(c);
  if(!demo)c.onclick=()=>human(i);
  return c;
 });
 function render(visits=[]){
  const counts=new Map(visits),max=visits[0]?.[1]||1;
  cells.forEach((c,i)=>{
   const n=counts.get(i)||0;
   c.className='point '+(state.b[i]===1?'black':state.b[i]?'white':n?'heat':'')+(i===last?' last':'');
   c.style.setProperty('--scale',.14+.82*Math.sqrt(n/max));
   c.title=coords(i)+(n?' · '+n+' visits':'');
   c.setAttribute('aria-label',coords(i)+(state.b[i]===1?' black':state.b[i]?' white':' empty'));
  });
 }
 function finish(){
  const [b,w]=area(state.b);
  el('status').textContent='Black '+b+' · White '+w+' — '+(b===w?'Draw':b>w?'You win':'White wins');
  el('pass').disabled=true;
 }
 function human(i){
  if(worker||state.passes===2)return;
  const s=move(state,i);
  if(!s){el('status').textContent='Illegal move. Choose another intersection.';return}
  state=s;last=i;render();el('lead').textContent=el('count').textContent='';
  if(s.passes===2)return finish();
  el('pass').disabled=true;el('status').textContent='White is thinking…';search();
 }
 function search(){
  if(worker)worker.terminate();
  const w=worker=new Worker('engine.js');
  w.onmessage=({data:d})=>{
   if(worker!==w)return;
   render(d.visits);
   el('count').textContent=d.count.toLocaleString()+' rollouts';
   el('lead').textContent=(demo?'Top move · ':'White · ')+coords(d.best);
   if(!d.done)return;
   w.terminate();worker=null;
   if(demo)return;
   state=move(state,d.best);last=d.best;render();
   if(state.passes===2)return finish();
   el('status').textContent=(last===81?'White passed. ':'')+'Your turn · Black';
   el('pass').disabled=false;
  };
  w.postMessage(state);
 }
 function reset(){
  if(worker)worker.terminate();worker=null;
  state=start();last=-1;el('lead').textContent=el('count').textContent='';
  if(demo){
   for(const i of [20,60,56,24,23,32,31,41,39,49,50,59])state=move(state,i);
   render();search();
  }else{
   render();el('status').textContent='Your turn · Black';el('pass').disabled=false;
  }
 }
 if(demo){
  el('run').onclick=reset;
  const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){observer.disconnect();reset()}});
  state=start();render();observer.observe(grid);
 }else{
  el('pass').onclick=()=>human(81);el('reset').onclick=reset;reset();
 }
})();
