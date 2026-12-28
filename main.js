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
 all('article[data-type]').forEach(a=>a.hidden=type!=='All'&&a.dataset.type!==type);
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
// Decode the recorded GIF for frame-by-frame playback where supported.
(async()=>{
 if(!('ImageDecoder' in window))return;
 const img=$('#fling'),out=$('#frames'),slider=$('#scrub'),toggle=$('#toggle');
 try{
 const decoder=new ImageDecoder({data:await (await fetch(img.src)).arrayBuffer(),type:'image/gif'});
 await decoder.tracks.ready;
 const n=decoder.tracks.selectedTrack.frameCount;
 if(n<2)return;
 slider.max=n-1;
 let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,timer,version=0;
 async function show(i){
  clearTimeout(timer);const id=++version;
  const {image}=await decoder.decode({frameIndex:i});
  if(id!==version){image.close();return}
  out.getContext('2d').drawImage(image,0,0);
  const delay=(image.duration||100000)/1000;image.close();
  slider.value=i;toggle.textContent=playing?'Pause':'Play';
  if(playing)timer=setTimeout(()=>show((i+1)%n),delay);
 }
 toggle.onclick=()=>{playing=!playing;show(+slider.value)};
 slider.oninput=()=>{playing=false;show(+slider.value)};
 await show(0);img.hidden=true;out.hidden=false;$('#transport').hidden=false;
 }catch{img.hidden=false;out.hidden=true;$('#transport').hidden=true}
})();
