const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
function switcher(selector,action){
 const group=all(selector+' button');
 group.forEach(btn=>btn.onclick=()=>{
   group.forEach(b=>b.setAttribute('aria-pressed',b===btn));
   action(btn);
 });
}
switcher('.filters',btn=>{
 const type=btn.textContent;
 all('article').forEach(a=>a.hidden=type!=='All'&&a.dataset.type!==type);
 if($('#near-miss').hidden) pause();
});
switcher('#choices',btn=>{
 $('#scene').src='assets/'+btn.dataset.src+'.jpg';
 $('#scene').alt=btn.textContent+' — AR Task Copilot';
});
const videos=all('video'), play=$('#play');
function pause(){videos.forEach(v=>v.pause());play.textContent='▶  Play both'}
play.onclick=async()=>{
 if(videos.some(v=>!v.paused))return pause();
 videos.forEach(v=>v.currentTime=0);
 play.textContent='Ⅱ  Pause';
 try{await Promise.all(videos.map(v=>v.play()))}
 catch{pause();videos.forEach(v=>v.controls=true)}
};
videos.forEach(v=>v.onended=()=>{if(videos.every(x=>x.ended))play.textContent='↻  Replay both'});
$('#answer').onclick=e=>{
 const r=$('#result');r.hidden=!r.hidden;
 e.target.setAttribute('aria-expanded',!r.hidden);
 e.target.textContent=r.hidden?'Which one failed? +':'Hide result −';
};
const mesh=$('#mesh'),ctx=mesh.getContext('2d');
function surface(phase=0){
 ctx.clearRect(0,0,1000,640);
 function point(i,j){
  const x=i/20-1,y=j/20-1;
  const z=94*Math.sin(3.6*x+1.6*y+phase)*Math.cos(y*1.7-.5)+72*Math.cos(3*y-2*x+phase*.5)+47*x*y;
  return [500+x*290-y*158,315+x*72+y*132-z];
 }
 for(let j=0;j<40;j++)for(let i=0;i<40;i++){
  const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
  ctx.beginPath();ctx.moveTo(...a);[b,c,d].forEach(p=>ctx.lineTo(...p));ctx.closePath();
  ctx.fillStyle='hsl(164 37% '+Math.min(96,86+(b[1]-a[1])*.64)+'%)';
  ctx.fill();ctx.lineWidth=1.45;ctx.strokeStyle='#23786f';ctx.stroke();
 }
 for(const p of [[0,0],[40,0],[40,40],[0,40]]){
  ctx.beginPath();ctx.arc(...point(...p),8,0,Math.PI*2);ctx.fillStyle='#e97344';ctx.fill();
 }
}
surface();
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 mesh.onpointermove=e=>surface(2*e.offsetX/mesh.clientWidth-1);
 mesh.onpointerleave=()=>surface();
}
const board=$('#stones').getContext('2d'),moves=['cc','gg','cg','gc','fc','fd','ed','fe','de','cf','bf','ce','dg','fg','df','be'];
function draw(count){
 board.clearRect(0,0,560,560);
 board.strokeStyle='#78582e';board.lineWidth=1.6;
 for(let i=40;i<=520;i+=60){
  board.beginPath();board.moveTo(i,40);board.lineTo(i,520);board.moveTo(40,i);board.lineTo(520,i);board.stroke()
 }
 moves.slice(0,count).forEach((move,i)=>{
  const [x,y]=[...move].map(l=>40+60*(l.charCodeAt(0)-97));
  const g=board.createRadialGradient(x-10,y-11,3,x,y,28);
  g.addColorStop(0,i%2?'white':'#575958');g.addColorStop(1,i%2?'#d7d5cd':'#101418');
  board.fillStyle=g;board.beginPath();board.arc(x,y,28,0,Math.PI*2);board.fill();
 });
}
draw(moves.length);
let timer;
$('#step').onclick=e=>{
 clearInterval(timer);let n=1;draw(n);e.target.textContent='Restart ↻';
 timer=setInterval(()=>{draw(++n);if(n===moves.length){clearInterval(timer);e.target.textContent='Replay moves ↻'}},350);
};
