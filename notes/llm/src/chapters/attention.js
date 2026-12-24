(()=>{
  const R=['Naan','transfarmar','padaththai','rasiththen'],C=['I','enjoyed','the','movie','transf.'],W=[[.85,.05,.03,.03,.04],[.03,.05,.04,.08,.80],[.02,.06,.20,.70,.02],[.04,.78,.06,.06,.06]],T=['"Naan" means I. Most of the weight is on the first word.','"transfarmar" is the film title. It stands last in English and second in Tamil.','"padaththai" means the film. Look at "the" too: Tamil has no separate word for it.','"rasiththen" means enjoyed. The last word looks at the second one, so the pattern is not a diagonal.'];
  let s=-1;const m=say(),box=el('div',{});
  function draw(){box.replaceChildren(heat(R,C,W,{label:'Weights of four Tamil words over five English words',sel:s,on:i=>{s=i;draw()},left:112,cw:96}));m.textContent=s<0?'Each row is a word that is being written. Choose one. The weights are made up for this picture.':T[s]+` Its five weights add up to 1.`}
  body('d-align').append(box,row(...R.map((r,i)=>btn(r,()=>{s=i;draw()},'btn quiet'))),m);draw();
})();
(()=>{
  const E={river:[1,.1],flooded:[.9,0],money:[.1,1],loan:[0,.9]},N=Object.keys(E),B=[.6,.6];let a='river',b='flooded';const m=say(),W=420,H=390,pic=svg(W,H,'Position of the word bank before and after attention'),X=v=>50+v*300,Y=v=>H-46-v*300;
  function draw(){const V=[E[a],B,E[b]],w=soft(V.map(v=>v[0]*B[0]+v[1]*B[1])),z=[0,1].map(k=>V.reduce((t,v,i)=>t+w[i]*v[k],0)),d=z[0]-z[1];
    pic.replaceChildren(S('path',{d:`M50 20V${H-46}H${W-14}`,class:'axis'}),S('text',{x:W/2,y:H-14,class:'lab','text-anchor':'middle'},'water'),S('text',{x:20,y:H/2,class:'lab','text-anchor':'middle',transform:`rotate(-90 20 ${H/2})`},'finance'));
    N.forEach(n=>{const on=n===a||n===b;pic.append(S('circle',{cx:X(E[n][0]),cy:Y(E[n][1]),r:on?7:4,class:on?'f-b':'f-m'}),S('text',{x:X(E[n][0])+(n==='flooded'?-10:10),y:Y(E[n][1])+(n==='river'?-8:n==='flooded'?-8:5),'text-anchor':n==='flooded'?'end':'start',class:on?'lab strong':'lab'},n))});
    pic.append(S('circle',{cx:X(.6),cy:Y(.6),r:6,class:'f-m'}),S('text',{x:X(.6)+12,y:Y(.6)+5,class:'lab'},'bank before'));
    if(Math.hypot(z[0]-.6,z[1]-.6)>.03)pic.append(S('path',{d:`M${X(.6)} ${Y(.6)}L${X(z[0])} ${Y(z[1])}`,class:'c-o','marker-end':'url(#aho)'}));
    pic.append(S('circle',{cx:X(z[0]),cy:Y(z[1]),r:7,class:'f-o'}),S('text',{x:X(z[0])-10,y:Y(z[1])+(z[1]>.5?-12:24),class:'co','text-anchor':'end'},'bank after'));
    m.textContent=`Weights: ${a} ${neg(w[0])}, bank ${neg(w[1])}, ${b} ${neg(w[2])}. New vector: water ${neg(z[0])}, finance ${neg(z[1])}. `+(Math.abs(d)<.1?'The neighbours pull in opposite directions, and bank stays undecided.':d>0?'Now bank belongs to the water.':'Now bank belongs to the money.')}
  body('d-bank').append(el('div',{style:'max-width:420px'},pic),m,el('p',{class:'lab',text:'First neighbour'}),row(choice('First neighbour',N.map(n=>[n,n]),a,v=>{a=v;draw()})),el('p',{class:'lab',text:'Second neighbour'}),row(choice('Second neighbour',N.map(n=>[n,n]),b,v=>{b=v;draw()})));draw();
})();
(()=>{
  const X=[[.5,.25,1],[.1,.25,0],[.1,.1,.9]],WQ=[[1,1],[-1,1],[0,1]],WK=[[0,1],[1,0],[0,1]],WV=[[0,0],[-1,-1],[1,1]],mul=(x,M)=>[0,1].map(k=>x.reduce((t,v,i)=>t+v*M[i][k],0)),Q=X.map(x=>mul(x,WQ)),K=X.map(x=>mul(x,WK)),V=X.map(x=>mul(x,WV)),N=['learning','brings','joy'],P=['1. Vectors','2. Scores','3. Weights','4. Result'];
  let who=0,st=0,root=false;const m=say(),box=el('div',{}),v2=v=>`(${neg(v[0])}, ${neg(v[1])})`,tab=(h,r)=>el('table',{style:'min-width:0;width:100%'},el('thead',{},el('tr',{},...h.map(x=>el('th',{text:x})))),el('tbody',{},...r.map(w=>el('tr',{},...w.map(x=>el('td',{text:x}))))));
  const steps=choice('Step',P.map((p,i)=>[p,i]),0,v=>{st=v;draw()});
  function draw(){const e=K.map(k=>(Q[who][0]*k[0]+Q[who][1]*k[1])/(root?Math.SQRT2:1)),a=soft(e),z=[0,1].map(k=>a.reduce((t,x,i)=>t+x*V[i][k],0)),b=a.indexOf(Math.max(...a));
    box.replaceChildren(st===0?tab(['Word','Key','Value'],N.map((n,i)=>[n,v2(K[i]),v2(V[i])])):st===1?tab(['Key of','Score'],N.map((n,i)=>[n,neg(e[i],3)])):st===2?heat([N[who]],N,[a],{label:'Weights of the asking word',left:100,cw:110,ch:46,fmt:v=>v.toFixed(3)}):tab(['Value of','Weight','Contribution'],N.map((n,i)=>[n,neg(a[i],3),v2(V[i].map(x=>x*a[i]))])));
    m.textContent=st===0?`The query of "${N[who]}" is ${v2(Q[who])}. It will meet these three keys.`:st===1?`Query times key${root?', divided by the root of 2':''}. "${N[e.indexOf(Math.max(...e))]}" fits best.`:st===2?`After the softmax, the weights add up to 1. "${N[who]}" takes most from "${N[b]}".`:`The contributions add up to ${neg(z[0],3)} in both entries. This is the new vector of "${N[who]}".`}
  body('d-qkv').append(el('p',{class:'lab',text:'Who asks?'}),row(choice('Who asks?',N.map((n,i)=>[n,i]),0,v=>{who=v;draw()})),el('p',{class:'lab',text:'Step'}),row(steps),box,m,row(choice('Root',[['without root',false],['divided by the root of 2',true]],false,v=>{root=v;draw()})));draw();
})();
(()=>{
  let p=6,D=[];const m=say(),W=620,H=250,pic=svg(W,H,'Eight attention weights without and with scaling'),fresh=()=>{D=Array.from({length:8},()=>Array.from({length:1024},()=>gauss()*gauss()))};
  function draw(){const d=2**p,e=D.map(r=>{let s=0;for(let i=0;i<d;i++)s+=r[i];return s}),A=[soft(e),soft(e.map(x=>x/Math.sqrt(d)))];pic.replaceChildren();
    A.forEach((a,k)=>{const y=k?230:110;pic.append(S('path',{d:`M20 ${y}H${W-10}`,class:'axis'}),S('text',{x:20,y:y-90,class:'lab strong'},k?'with the root':'without the root'));a.forEach((v,i)=>pic.append(S('rect',{x:30+i*73,y:y-v*78,width:52,height:Math.max(1,v*78),class:k?'f-b':'f-o'}),S('text',{x:56+i*73,y:y-v*78-5,class:'tick','text-anchor':'middle'},v<.005?'0':v.toFixed(2))))});
    const g=A.map(a=>a.reduce((s,v)=>s+v*(1-v),0)/8);m.textContent=`Length ${d}: the scores spread by about ${neg(Math.sqrt(d),1)}. Largest weight ${neg(Math.max(...A[0]))} without and ${neg(Math.max(...A[1]))} with the root. Average reaction α(1−α): ${neg(g[0],3)} against ${neg(g[1],3)}.`}
  fresh();body('d-scale').append(pic,m,slider('Length of the vectors',0,10,1,p,v=>String(2**v),v=>{p=v;draw()}),row(btn('New random vectors',()=>{fresh();draw()},'btn quiet')));draw();
})();
