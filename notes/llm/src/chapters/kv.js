const kvTok=(L,h,d,b)=>2*L*h*d*b;
const kvWork=(p,n)=>({no:n*p+n*(n-1)/2,yes:p+n-1});
/* how many requests fit: a fixed row for each, or pages on demand */
const kvFit=(len,cap,max,pg)=>{const A=Math.min(len.length,Math.floor(cap/max));let u=0,k=0;while(k<len.length&&u+Math.ceil(len[k]/pg)*pg<=cap){u+=Math.ceil(len[k]/pg)*pg;k++}const s=n=>len.slice(0,n).reduce((a,b)=>a+b,0);return{rows:A,rowUse:s(A),rowRes:A*max,pages:k,pageUse:s(k),pageRes:u}};
if(typeof document!=='undefined'){
const gb=x=>x<1e6?(x/1e3).toFixed(0)+' KB':x<1e9?(x/1e6).toFixed(x<1e7?1:0)+' MB':(x/1e9).toFixed(1)+' GB';
(()=>{
  const W=['The','tea','is','still','too','hot','to','drink'],P=3;let n=1,c=false;const m=say(),pic=svg(440,268,'Keys and values that are computed in each step');
  function draw(){pic.replaceChildren();for(let s=0;s<n;s++){const y=8+s*42,len=P+s;pic.append(S('text',{x:4,y:y+22,class:'tick'},'step '+(s+1)));for(let j=0;j<len;j++){const neu=!c||s===0||j===len-1;pic.append(S('rect',{x:70+j*52,y,width:49,height:34,class:neu?'f-o':'g0',style:neu?'fill-opacity:.5':''}),S('text',{x:70+j*52+24,y:y+22,class:'tick','text-anchor':'middle',style:'font-size:12.5px'},W[j]))}}const x=kvWork(P,n);pic.append(S('text',{x:4,y:240,class:'lab'},`Computed: ${c?x.yes:x.no}`),S('text',{x:4,y:262,class:'tick'},`the other way: ${c?x.no:x.yes}`));
    nx.disabled=n>=5;m.textContent=c?'Orange: newly computed. White: taken from the cache. Only the last word is new in each step.':'Orange: computed. Every step computes all words again, although nothing about them has changed.'}
  const nx=btn('Write the next word',()=>{n++;draw()});body('d-again').append(row(choice('Cache',[['without a cache',false],['with a cache',true]],c,v=>{c=v;draw()})),pic,m,row(nx,btn('From the beginning',()=>{n=1;draw()},'btn quiet')));draw();
})();
(()=>{
  const M={'GPT-3':[96,96,128,96],'Llama 2 13B':[40,40,128,40],'Llama 3 8B':[32,32,128,8]};let k='Llama 3 8B',e=13,u=8,b=2;const m=say(),pic=svg(440,146,'Memory for the cache');
  function draw(){const [L,H,d,G]=M[k],t=kvTok(L,G,d,b),T=2**e,A=t*T*u,top=80e9;pic.replaceChildren(S('text',{x:4,y:18,class:'lab'},`${L} layers, ${H} heads, ${G===H?'keys for each':G+' for the keys'}`),S('text',{x:4,y:44,class:'lab'},`2 · ${L} · ${G} · ${d} · ${b} = ${t} bytes`),S('text',{x:4,y:70,class:'lab strong'},`${gb(t*T)} for each text, ${gb(A)} in all`),S('rect',{x:4,y:84,width:Math.max(2,Math.min(1,A/top)*420),height:22,class:A>top?'f-o':'f-b',style:'fill-opacity:.6'}),S('text',{x:424,y:130,class:'tick','text-anchor':'end'},'80 GB'));m.textContent=A>top?'The cache alone no longer fits on a card with 80 GB, and the weights need room too.':`This is ${(100*A/top).toFixed(0)} % of a card with 80 GB. The weights need room too.`}
  body('d-size').append(row(choice('Model',Object.keys(M).map(x=>[x,x]),k,v=>{k=v;draw()})),pic,m,slider('Tokens in each text',9,17,1,e,v=>String(2**v),v=>{e=v;draw()}),slider('Texts at once',1,64,1,u,String,v=>{u=v;draw()}),row(choice('Bytes',[['4 bytes',4],['2 bytes',2],['1 byte',1]],b,v=>{b=v;draw()})));draw();
})();
(()=>{
  let G=2;const H=8,m=say(),pic=svg(440,190,'Query heads and shared key heads');
  function draw(){const X=i=>30+i*54;pic.replaceChildren(S('text',{x:4,y:16,class:'lab'},'8 query heads'),S('text',{x:4,y:182,class:'lab'},`${G} head${G>1?'s':''} for keys and values`));for(let i=0;i<H;i++){const g=Math.floor(i*G/H),c=(X(Math.floor(g*H/G))+X(Math.floor((g+1)*H/G)-1))/2;pic.append(S('path',{d:`M${X(i)} 56V70L${c} 118`,class:'ln'}),S('rect',{x:X(i)-19,y:28,width:38,height:28,class:'f-b',style:'fill-opacity:.55'}))}for(let g=0;g<G;g++){const c=(X(Math.floor(g*H/G))+X(Math.floor((g+1)*H/G)-1))/2;pic.append(S('rect',{x:c-19,y:118,width:38,height:36,class:'f-o',style:'fill-opacity:.55'}))}
    const N={8:'Every head has its own keys: ordinary multi-head attention.',4:'Two heads share their keys: GQA with four groups.',2:'Four heads share their keys: GQA with two groups.',1:'All heads share one set: MQA.'};m.textContent=`${N[G]} The cache is ${H/G===1?'as large as before':H/G+' times smaller'}. The number of queries stays the same.`}
  body('d-groups').append(row(choice('Groups',[['8',8],['4',4],['2',2],['1',1]],G,v=>{G=v;draw()})),pic,m);draw();
})();
(()=>{
  const cap=128,max=16,pg=4,CL=['f-b','f-o','f-g','f-m'];let L=[],k='rows';const m=say(),pic=svg(440,238,'Memory slots and the texts in them');
  function draw(){const R=kvFit(L,cap,max,pg);pic.replaceChildren();const cell=(i,c,full)=>pic.append(S('rect',{x:6+(i%16)*27,y:6+Math.floor(i/16)*27,width:24,height:24,class:c||'g0',style:c?`fill-opacity:${full?.7:.16}`:''}));let p=0;if(k==='rows')for(let r=0;r<R.rows;r++)for(let j=0;j<max;j++)cell(p++,CL[r%4],j<L[r]);else for(let r=0;r<R.pages;r++)for(let j=0;j<Math.ceil(L[r]/pg)*pg;j++)cell(p++,CL[r%4],j<L[r]);while(p<cap)cell(p++,null);
    const a=k==='rows'?[R.rows,R.rowUse,R.rowRes]:[R.pages,R.pageUse,R.pageRes];m.textContent=`${a[0]} texts at the same time. Of the reserved memory, ${(100*(1-a[1]/a[2])).toFixed(0)} % is empty (pale). `+(k==='rows'?'Each text gets a whole row, because nobody knows how long the answer will be.':'Each text gets a new page of 4 only when the old one is full. At most the last page has gaps.')}
  const mk=()=>{L=Array.from({length:60},()=>1+Math.floor(Math.random()**2*15));draw()};body('d-pages').append(row(choice('Memory',[['reserve the maximum','rows'],['pages','pages']],k,v=>{k=v;draw()})),pic,m,row(btn('Other texts',mk)));mk();
})();
}
if(typeof module!=='undefined')module.exports={kvTok,kvWork,kvFit};
