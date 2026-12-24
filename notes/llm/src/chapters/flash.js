const flX=[-1.02,-1.09,.24,.87,-1.32,-.6,-5.04,-2,1.03,-.14];
const flSoft=a=>{const m=Math.max(...a),e=a.map(x=>Math.exp(x-m)),s=e.reduce((x,y)=>x+y,0);return e.map(x=>x/s)};
/* online softmax: list of states after each block */
const flOn=(x,B)=>{let m=-Infinity,l=0,f=[];const R=[];for(let i=0;i<x.length;i+=B){const b=x.slice(i,i+B),mb=Math.max(...b),m2=Math.max(m,mb),be=m===-Infinity?1:Math.exp(m-m2);f=f.map(v=>v*be).concat(b.map(v=>Math.exp(v-m2)));l=(m===-Infinity?0:l*be)+b.reduce((s,v)=>s+Math.exp(v-m2),0);R.push({m:m2,l,f:[...f],be,mb});m=m2}return R};
const flIO=(N,d,M)=>({std:N*d+N*N,fl:N*N*d*d/M});const flB=(M,d)=>{const c=Math.ceil(M/(4*d));return[c,Math.min(c,d)]};
if(typeof document!=='undefined'){
(()=>{
  let n=4,f=false;const m=say(),pic=svg(440,150,'Transfers between memory and processor');
  function draw(){const r=f?1:n,c=n,rd=r,wr=r;pic.replaceChildren();let x=6;const cell=(w,cl,t)=>{pic.append(S('rect',{x,y:28,width:w,height:46,class:cl,style:'fill-opacity:.6'}));if(t)pic.append(S('text',{x:x+w/2,y:56,class:'tick','text-anchor':'middle'},t));x+=w+2};const u=420/(6*18+6*6);for(let i=0;i<n;i++){if(!f||i===0)cell(u*9,'f-o','');cell(u*3,'f-b','');if(!f||i===n-1)cell(u*9,'f-o','')}
    pic.append(S('text',{x:6,y:18,class:'lab'},'time'),S('text',{x:6,y:104,class:'lab'},`${rd} time${rd>1?'s':''} read, ${wr} time${wr>1?'s':''} written, ${c} computed`),S('text',{x:6,y:130,class:'lab'},'orange: transport, blue: computing'));const t=r*18+c*3;m.textContent=f?`Everything in one go: ${t} units of time instead of ${n*21}. The number of calculations has not changed.`:`Each step fetches its table and brings it back: ${t} units of time, and only ${Math.round(100*c*3/t)} % of them are computing. (We assume 9 units for reading, 9 for writing and 3 for computing.)`}
  body('d-fuse').append(row(choice('Order',[['one after the other',false],['fused',true]],f,v=>{f=v;draw()})),pic,m,slider('Steps',1,6,1,n,String,v=>{n=v;draw()}));draw();
})();
(()=>{
  const B=5;let i=0;const R=flOn(flX,B),m=say(),pic=svg(440,232,'Softmax in two portions'),nx=btn('Next step',()=>{i++;draw()});
  function draw(){const st=i===0?null:i<=2?R[0]:R[1],W=43;pic.replaceChildren();const line=(y,t,v,c)=>{pic.append(S('text',{x:4,y:y+14,class:'lab'},t));v.forEach((s,j)=>{pic.append(S('rect',{x:4+j*W,y:y+20,width:W-3,height:26,class:c(j),style:c(j)==='g0'?'':'fill-opacity:.35'}),S('text',{x:4+j*W+(W-3)/2,y:y+38,class:'tick','text-anchor':'middle',style:'font-size:12px'},s))})};
    const seen=i===0?0:i<=2?B:10;line(0,'Scores',flX.map((v,j)=>i>=1&&j<seen?neg(v,2):'?'),j=>j>=seen?'g0':j<5?'f-b':'f-o');
    const f=i<2?[]:i===2?R[0].f:i===3?R[0].f:i===4?R[1].f.slice(0,5):i>=5?R[1].f:[];line(62,i>=6?'Finished weights':'Exponentials, relative to the largest so far',flX.map((_,j)=>j<f.length?(i>=6?R[1].f[j]/R[1].l:f[j]).toFixed(2):''),j=>j>=f.length?'g0':j<5?'f-b':'f-o');
    if(i>=2)pic.append(S('text',{x:4,y:146,class:'lab'},`Largest so far m = ${(i>=4?R[1].m:R[0].m).toFixed(2)}`),S('text',{x:4,y:172,class:'lab'},`Sum so far ℓ = ${(i>=5?R[1].l:i===4?R[0].l*R[1].be:R[0].l).toFixed(2)}`));if(i>=6)pic.append(S('text',{x:4,y:200,class:'lab strong'},'The same as with all ten at once.'));
    nx.disabled=i>=6;m.textContent=['Ten scores, but only five fit into the fast memory.','The first five are loaded.',`Their largest is ${R[0].m.toFixed(2)}, their sum ${R[0].l.toFixed(2)}. Only these two numbers have to be remembered.`,'The next five are loaded. The old scores are no longer there.',`The new largest is ${R[1].m.toFixed(2)}. The old exponentials and their sum are multiplied by e^(${R[0].m.toFixed(2)} − ${R[1].m.toFixed(2)}) = ${R[1].be.toFixed(2)}.`,`Now the new exponentials are added. The sum is ${R[1].l.toFixed(2)}.`,'Divide by the sum. Nothing has been estimated, and the ten scores were never in the memory together.'][i]}
  body('d-online').append(pic,m,row(nx,btn('From the beginning',()=>{i=0;draw()},'btn quiet')));draw();
})();
(()=>{
  let N=128,q=0;const Br=32,Bc=16,m=say(),pic=svg(440,250,'Table in tiles');
  function draw(){const R=N/Br,C=N/Bc,w=320/C,h=170/R;pic.replaceChildren(S('text',{x:260,y:16,class:'tick','text-anchor':'middle'},`${C} blocks of K and V`),S('text',{x:92,y:112,class:'tick','text-anchor':'end'},`${R} of Q`));for(let j=0;j<C;j++)for(let i=0;i<R;i++){const k=j*R+i,c=k<q-1?'f-b':k===q-1?'f-o':'g0';pic.append(S('rect',{x:100+j*w+1,y:26+i*h+1,width:w-2,height:h-2,class:c,style:c==='g0'?'':'fill-opacity:.6'}))}
    pic.append(S('text',{x:100,y:222,class:'lab'},`${q} of ${R*C} tiles`),S('text',{x:100,y:244,class:'tick'},`in fast memory: ${Br} × ${Bc} scores`));const j=Math.floor((q-1)/R),i=(q-1)%R;m.textContent=q===0?'Nothing computed yet. The large table never exists as a whole.':q===R*C?'Finished. Each row of the output has been completed bit by bit, and it is exact.':`Tile: queries ${i*Br} to ${(i+1)*Br-1}, keys ${j*Bc} to ${(j+1)*Bc-1}. ${i===0?'New keys and values have been loaded.':'The keys stay, only the queries change.'} The old tiles are already forgotten.`}
  const step=k=>{q=Math.min((N/Br)*(N/Bc),q+k);draw()};body('d-tiles').append(pic,m,row(btn('Next tile',()=>step(1)),btn('Next column',()=>step(N/Br)),btn('From the beginning',()=>{q=0;draw()},'btn quiet')));draw();
})();
(()=>{
  let e=10,d=64,kb=100;const m=say(),pic=svg(440,126,'Numbers moved between slow and fast memory');
  function draw(){const N=2**e,M=kb*1024/4,x=flIO(N,d,M),L=[['Ordinary',x.std,'f-o'],['FlashAttention',x.fl,'f-b']],T=Math.max(x.std,x.fl),[c,r]=flB(M,d);pic.replaceChildren();L.forEach(([t,v,k],i)=>{const y=i*62;pic.append(S('text',{x:4,y:y+16,class:'lab'},t),S('rect',{x:4,y:y+24,width:Math.max(2,v/T*330),height:20,class:k,style:'fill-opacity:.6'}),S('text',{x:12+Math.max(2,v/T*330),y:y+40,class:'tick'},v>1e9?(v/1e9).toFixed(1)+' billion':(v/1e6).toFixed(v<1e6?2:1)+' million'))});m.textContent=`${kb} KB hold ${M} numbers. Blocks: ${c} rows of K and V, ${r} rows of Q. `+(x.std>x.fl?`That is ${(x.std/x.fl).toFixed(1)} times less traffic.`:'With such wide heads and so little fast memory, nothing is gained.')}
  body('d-traffic').append(pic,m,slider('Length N',7,15,1,e,v=>String(2**v),v=>{e=v;draw()}),slider('Width of a head d',32,256,32,d,String,v=>{d=v;draw()}),slider('Fast memory',50,200,10,kb,v=>v+' KB',v=>{kb=v;draw()}));draw();
})();
}
if(typeof module!=='undefined')module.exports={flSoft,flOn,flX,flIO,flB};
