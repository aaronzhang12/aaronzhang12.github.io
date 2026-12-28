// Browser adaptation of the 9x9 tournament strategy. Black = 1, white = -1.
const adj=Array.from({length:81},(_,i)=>[i-9,i+9,i%9?i-1:-1,i%9<8?i+1:-1].filter(j=>j>=0&&j<81));
const start=()=>({b:new Int8Array(81),p:1,passes:0,prev:null});
function dead(b,i){
 const group=[i];
 for(let h=0;h<group.length;h++)for(const j of adj[group[h]]){
  if(!b[j])return null;
  if(b[j]===b[i]&&!group.includes(j))group.push(j);
 }
 return group;
}
function move(s,i){
 const {b,p}=s;
 if(s.passes===2)return null;
 if(i===81)return {b,p:-p,prev:b,passes:s.passes+1};
 if(i<0||i>=81||b[i])return null;
 const next=b.slice();next[i]=p;
 let captures=0;
 for(const j of adj[i])if(next[j]===-p){
  const g=dead(next,j);
  if(g)for(const k of g){next[k]=0;captures++}
 }
 if(!captures&&dead(next,i))return null;
 if(captures===1&&s.prev&&next.every((v,k)=>v===s.prev[k]))return null;
 return {b:next,p:-p,prev:b,passes:0};
}
function area(b){
 let black=0,white=0;
 const seen=new Uint8Array(81);
 for(let i=0;i<81;i++){
  if(b[i]===1){black++;continue}
  if(b[i]===-1){white++;continue}
  if(seen[i])continue;
  const q=[i];seen[i]=1;let colors=0;
  for(let h=0;h<q.length;h++)for(const j of adj[q[h]]){
   if(b[j])colors|=b[j]===1?1:2;
   else if(!seen[j]){q.push(j);seen[j]=1}
  }
  if(colors===1)black+=q.length;
  if(colors===2)white+=q.length;
 }
 return [black,white];
}
function rollout(s){
 const choices=new Uint8Array(82);
 for(let n=0;n<100&&s.passes<2;n++){
  let size=1;choices[0]=81;
  for(let i=0;i<81;i++)if(!s.b[i]&&!adj[i].every(j=>s.b[j]===s.p))choices[size++]=i;
  let next;
  do{
   const k=Math.floor(Math.random()*size);
   next=move(s,choices[k]);choices[k]=choices[--size];
  }while(!next);
  s=next;
 }
 const [a,b]=area(s.b);return Math.sign(a-b);
}
function node(s,i){return {s,i,n:0,v:0,k:81,children:[]}}
function iteration(root){
 let t=root;const path=[t];
 for(let depth=0;depth<100&&t.s.passes<2;depth++){
  let child;
  while(t.k>=0&&!child){
   const i=t.k--,s=move(t.s,i);
   if(s){child=node(s,i);t.children.push(child)}
  }
  if(child){path.push(child);t=child;break}
  const log=Math.log(t.n);let best=-Infinity;
  for(const c of t.children){
   const val=t.s.p*c.v/c.n+1.414*Math.sqrt(log/c.n);
   if(val>best){best=val;child=c}
  }
  if(!child)break;
  path.push(child);t=child;
 }
 const v=rollout(t.s);
 for(const item of path){item.n++;item.v+=v}
}
function report(root){
 const ranked=root.children.slice().sort((x,y)=>y.n-x.n);
 return {count:root.n,visits:ranked.map(c=>[c.i,c.n]),best:ranked[0]?.i??81};
}
if(typeof self!=='undefined'&&typeof document==='undefined')self.onmessage=({data})=>{
 const root=node(data,-1),end=performance.now()+1400;
 do{
  const until=performance.now()+75;
  do{iteration(root)}while(performance.now()<until&&performance.now()<end);
  self.postMessage({...report(root),done:false});
 }while(performance.now()<end);
 self.postMessage({...report(root),done:true});
};
