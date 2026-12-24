const tfSent=['<X>','<Y>','<Z>','<A>','<B>','<C>','<D>','<E>'];
const tfSpan=(W,H)=>{const a=[],b=[];let n=0;W.forEach((w,i)=>{if(!H.has(i)){a.push(w);return}if(!H.has(i-1)){a.push(tfSent[n]);b.push(tfSent[n]);n++}b.push(w)});b.push(tfSent[n]);return[a,b]};
const tfRates=(E,K,T)=>{const c=E.map(e=>Math.min(e,K)),s=c.reduce((a,b)=>a+b,0),p=c.map(x=>(x/s)**(1/T)),z=p.reduce((a,b)=>a+b,0);return p.map(x=>x/z)};
const tfCells=(T,k)=>T*(T+1)/2+k*(k-1)/2;
if(typeof document!=='undefined'){
(()=>{
  const W='The old ferry leaves the harbour every morning and carries letters to the islands'.split(' ');let H=new Set([1,2,10]);const m=say(),box=el('div',{style:'display:flex;flex-wrap:wrap;gap:6px;margin:14px 0'}),A=el('p',{}),B=el('p',{}),mono='font:400 16px/1.7 "Plex Mono",monospace';
  function draw(f){box.replaceChildren(...W.map((w,i)=>{const b=el('button',{type:'button',text:w,'aria-pressed':String(H.has(i)),style:`padding:7px 10px;border-radius:6px;cursor:pointer;border:1.5px solid var(${H.has(i)?'--r':'--mut'});background:transparent;color:var(${H.has(i)?'--r':'--ink'});${mono};line-height:1.2;${H.has(i)?'text-decoration:line-through':''}`});b.onclick=()=>{H.has(i)?H.delete(i):H.add(i);draw(i)};return b}));if(f!=null)box.children[f].focus();
    const [a,b]=tfSpan(W,H),n=b.filter(x=>x[0]==='<').length-1;A.replaceChildren(el('span',{class:'lab',text:'Input'}),el('br'),el('span',{text:a.join(' '),style:mono}));B.replaceChildren(el('span',{class:'lab',text:'Output'}),el('br'),el('span',{text:b.join(' '),style:mono}));
    m.textContent=!H.size?'Nothing is hidden. Only the closing sentinel is left to write.':`${H.size} hidden word${H.size>1?'s':''} in ${n} span${n>1?'s':''}. Neighbours share one sentinel. BART would have to write all ${W.length} words again, T5 writes ${H.size} and ${n+1} sentinels.`}
  const D0=[1,2,10];body('d-span').append(box,A,B,m,row(btn('Hide other words',()=>{do{H=new Set();for(let g=0;g<2+Math.floor(Math.random()*2);g++){const s=Math.floor(Math.random()*W.length),l=1+Math.floor(Math.random()*3);for(let i=s;i<Math.min(W.length,s+l);i++)H.add(i)}}while(H.size>7);draw()}),btn('Beginning',()=>{H=new Set(D0);draw()},'btn quiet')));
  draw();
})();
(()=>{
  let T=6,k=3;const m=say(),box=el('div',{});
  function draw(){k=Math.min(k,T);const c=300/T,p=svg(440,330,'Allowed cells of the mask');for(let i=0;i<T;i++){for(let j=0;j<T;j++){const base=j<=i,ex=!base&&i<k&&j<k;p.append(S('rect',{x:100+j*c+1,y:20+i*c+1,width:c-2,height:c-2,class:ex?'f-o':base?'f-b':'g0',style:base||ex?'fill-opacity:.55':''}))}}
    p.append(S('text',{x:92,y:36,class:'lab','text-anchor':'end'},'first'),S('text',{x:92,y:316,class:'lab','text-anchor':'end'},'last'));box.replaceChildren(p);
    m.textContent=`Blue: ${T*(T+1)/2} cells of the causal mask. Orange: ${k*(k-1)/2} more inside the prefix. Together ${tfCells(T,k)} of ${T*T}. `+(k===T&&T>1?'The prefix covers everything: this is the mask of BERT.':k<2?'This is the mask of GPT. A prefix of one token changes nothing.':`The first ${k} tokens read in both directions, the rest writes.`)}
  const s=slider('Length of the prefix k',0,12,1,k,String,v=>{k=Math.min(v,T);if(v>T)s.set(T);draw()});body('d-prefix').append(box,m,slider('Number of tokens T',2,12,1,T,String,v=>{T=v;if(k>T){k=T;s.set(T)}draw()}),s);draw();
})();
(()=>{
  const D={'Architecture':[['12 + 12 layers',83.28],['the same, shared weights',82.81],['one stack with a prefix',81.82],['6 + 6 layers',80.88],['one stack, causal',74.7]],'Training text':[['like GPT-2, 17 GB',84.03],['news, 35 GB',83.83],['Wikipedia and books, 20 GB',83.65],['C4, 745 GB',83.28],['Wikipedia, 16 GB',81.85],['not cleaned, 6100 GB',81.46]],'Is pre-training needed?':[['with pre-training',83.28],['without',66.22]]};
  const Q={'Architecture':'All repair damaged text. Which one wins, and is half the number of weights enough?','Training text':'The same number of steps on six collections. Does the largest one win?','Is pre-training needed?':'The same model with and without the first phase.'},T={'Architecture':'Two halves win. If they share their weights, you save half of them almost for free. Half the layers cost much more. A single stack nearly keeps up if it may read its input in both directions.','Training text':'The largest collection comes last. And three small, clean ones are even slightly ahead of C4.','Is pre-training needed?':'Without it, 17 points are missing.'};let k='Architecture',open=false;const m=say(),box=el('div',{}),b=btn('Show the results',()=>{open=!open;draw()});
  function draw(){const L=open?D[k]:[...D[k]].sort((a,b)=>a[0]<b[0]?-1:1),p=svg(440,L.length*50+6,k);L.forEach(([n,v],i)=>{const y=i*50;p.append(S('text',{x:4,y:y+16,class:'lab'},n));if(open)p.append(S('rect',{x:4,y:y+23,width:(v-60)/25*370,height:17,class:'f-b',style:'fill-opacity:.55'}),S('text',{x:12+(v-60)/25*370,y:y+37,class:'tick'},v.toFixed(1)));else p.append(S('rect',{x:4,y:y+23,width:370,height:17,class:'g0'}))});box.replaceChildren(p);b.textContent=open?'Hide the results':'Show the results';m.textContent=open?T[k]+' The bars begin at 60.':Q[k]}
  body('d-found').append(row(choice('Question',Object.keys(D).map(x=>[x,x]),k,v=>{k=v;open=false;draw()})),box,m,row(b));draw();
})();
(()=>{
  const E=[1e6,1e5,1e4],N=['Task A','Task B','Task C'];let K=500000,T=1;const m=say(),box=el('div',{});
  function draw(){const R=tfRates(E,K,T),p=svg(440,156,'Share of each task in the training');R.forEach((v,i)=>{const y=i*50;p.append(S('text',{x:4,y:y+16,class:'lab'},`${N[i]}, ${E[i]} examples`),S('rect',{x:4,y:y+23,width:Math.max(2,v*360),height:18,class:i===2?'f-o':'f-b',style:'fill-opacity:.55'}),S('text',{x:12+v*360,y:y+38,class:'tick'},(100*v).toFixed(1)+' %'))});box.replaceChildren(p);
    m.textContent=(R[2]>=.1?'The smallest task now gets at least a tenth.':'The smallest task gets less than a tenth.')+` Each example of task C is used ${(R[2]/E[2]/(R[0]/E[0])).toFixed(0)} times as often as one of task A.`}
  body('d-mix').append(box,m,slider('Limit K',4,6,.1,Math.log10(K),v=>String(Math.round(10**v/1000)*1000),v=>{K=Math.round(10**v/1000)*1000;draw()}),slider('Temperature T',1,8,.5,T,String,v=>{T=v;draw()}));draw();
})();
}
if(typeof module!=='undefined')module.exports={tfSpan,tfRates,tfCells};
