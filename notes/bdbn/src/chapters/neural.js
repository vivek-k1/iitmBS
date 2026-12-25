/* Activations and softmax */
(()=>{
  let der=false,z=[2,1,0.1];const pic=svg(440,220,'Sigmoid, tanh and ReLU'),bars=svg(440,120,'Softmax probabilities'),m=say();
  const F={sigmoid:[x=>1/(1+Math.exp(-x)),x=>{const s=1/(1+Math.exp(-x));return s*(1-s)}],tanh:[Math.tanh,x=>1-Math.tanh(x)**2],ReLU:[x=>Math.max(0,x),x=>x>0?1:0]},C={sigmoid:'var(--b)',tanh:'var(--o)',ReLU:'var(--r)'};
  function draw(){pic.replaceChildren();const X=x=>220+x*40,Y=y=>110-y*45;pic.append(S('line',{x1:0,y1:Y(0),x2:440,y2:Y(0),stroke:'var(--rule)'}),S('line',{x1:X(0),y1:0,x2:X(0),y2:220,stroke:'var(--rule)'}));
    Object.keys(F).forEach((k,q)=>{const f=F[k][der?1:0];let d='';for(let x=-5.3;x<=5.3;x+=0.05){const y=Math.max(-2.3,Math.min(2.3,f(x)));d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1)}pic.append(S('path',{d,fill:'none',stroke:C[k],'stroke-width':2.2}),S('text',{x:12,y:16+q*15,'font-size':11.5,fill:C[k],'font-weight':600},k+(der?', slope':'')))});
    const p=nnSoftmax(z);bars.replaceChildren();p.forEach((v,i)=>{bars.append(S('rect',{x:30+i*140,y:100-v*90,width:90,height:v*90,fill:'var(--b)'}),S('text',{x:75+i*140,y:95-v*90,'text-anchor':'middle','font-size':12,fill:'var(--ink)'},v.toFixed(3)),S('text',{x:75+i*140,y:116,'text-anchor':'middle','font-size':11,fill:'var(--mut)'},'class '+(i+1)))});
    m.textContent=(der?'Slopes: the sigmoid never exceeds 0.25 and fades away from zero; tanh peaks at 1; ReLU is 1 for every positive input. ':'')+`Softmax of scores ${z.map(x=>x.toFixed(1)).join(', ')}: ${p.map(x=>x.toFixed(3)).join(' + ')} = 1. Adding the same number to every score changes nothing.`}
  body('d-act').append(el('div',{style:'max-width:460px'},pic),row(btn('Show the slopes',function(){der=!der;this.textContent=der?'Show the functions':'Show the slopes';draw()},'btn quiet')),el('div',{style:'max-width:460px'},bars),...[0,1,2].map(i=>slider('Score of class '+(i+1),-3,3,0.1,z[i],v=>v.toFixed(1),v=>{z[i]=v;draw()})),m);draw();
})();

/* Train a small network */
(()=>{
  const Tr=nnMoons(200,0.12,nnRnd(1)),Te=nnMoons(400,0.12,nnRnd(2));let arch=2,act='relu',B=16,lr=0.5,net,ep,up,curve,seed=3;
  const pic=svg(300,300,'Decision regions of the network'),lc=svg(300,110,'Training loss'),T=el('div',{}),m=say();
  function reset(){net=nnInit([[2,1],[2,8,1],[2,8,8,1]][arch],act,nnRnd(seed));ep=0;up=0;curve=[nnLoss(net,Tr)]}
  function draw(){t1.forEach((b,i)=>b.setAttribute('aria-pressed',i===arch?'true':'false'));t2.forEach((b,i)=>b.setAttribute('aria-pressed',['relu','tanh'][i]===act?'true':'false'));t3.forEach((b,i)=>b.setAttribute('aria-pressed',[200,16,1][i]===B?'true':'false'));
    pic.replaceChildren();const X=x=>150+x*95,Y=y=>150-y*95,n=30;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=-1.58+3.16*(i+.5)/n,y=1.58-3.16*(j+.5)/n,p=nnFwd(net,[x,y]).p;pic.append(S('rect',{x:i*10,y:j*10,width:10,height:10,fill:p>.5?'var(--o)':'var(--b)',opacity:0.12+0.3*Math.abs(p-.5)}))}
    Tr.forEach(d=>pic.append(S('circle',{cx:X(d[0][0]),cy:Y(d[0][1]),r:3,fill:d[1]?'var(--o)':'var(--b)',stroke:'var(--bg)','stroke-width':.8})));
    lc.replaceChildren();const mx=Math.max(...curve,0.1);lc.append(S('path',{d:curve.map((v,i)=>(i?'L':'M')+(10+280*i/Math.max(1,curve.length-1))+' '+(100-90*v/mx)).join(' '),fill:'none',stroke:'var(--r)','stroke-width':2}),S('text',{x:286,y:14,'text-anchor':'end','font-size':11,fill:'var(--mut)'},'training loss'));
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Epochs'}),el('dd',{text:String(ep)}),el('dt',{text:'Weight updates'}),el('dd',{text:up.toLocaleString('en-GB')}),el('dt',{text:'Loss'}),el('dd',{text:curve[curve.length-1].toFixed(3)}),el('dt',{text:'Accuracy, training / new data'}),el('dd',{text:nnAcc(net,Tr).toFixed(3)+' / '+nnAcc(net,Te).toFixed(3)})));
    const lv=curve[curve.length-1];m.textContent=!ep?'Untrained. Press Train.':!arch?'With no hidden layer the boundary is a straight line, so the two moons cannot be separated cleanly.':lv>curve[0]||!isFinite(lv)?'The loss is rising: the learning rate is too large for this batch size.':`Hidden layers bend the boundary around the moons. ${B===1?'Stochastic updates: many small noisy steps.':B===200?'Full batch: one smooth step per epoch.':'Mini-batches of 16.'}`}
  function train(k){const r=nnRnd(ep+7);for(let e=0;e<k;e++){up+=nnEpoch(net,Tr,B===1?lr/10:lr,B,r);ep++;curve.push(nnLoss(net,Tr))}draw()}
  const seg=(L,f)=>{const bs=L.map((t,i)=>btn(t,()=>{f(i);reset();draw()},''));const b=el('div',{class:'seg',role:'group',style:'margin:0 10px 8px 0'});bs.forEach(x=>b.append(x));return[b,bs]};
  const [b1,t1]=seg(['No hidden layer','One hidden layer','Two hidden layers'],i=>arch=i),[b2,t2]=seg(['ReLU','tanh'],i=>act=['relu','tanh'][i]),[b3,t3]=seg(['Full batch','Mini-batch 16','Stochastic'],i=>B=[200,16,1][i]);
  reset();body('d-train').append(el('div',{style:'display:flex;flex-wrap:wrap'},b1,b2,b3),slider('Learning rate',0.05,5,0.05,lr,v=>v.toFixed(2),v=>{lr=v;reset();draw()}),
    row(btn('Train 10 epochs',()=>train(10)),btn('Train 50 epochs',()=>train(50),'btn quiet'),btn('Start again',()=>{seed++;reset();draw()},'btn quiet')),el('div',{style:'display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start'},el('div',{style:'width:300px;max-width:100%'},pic),el('div',{style:'width:300px;max-width:100%'},lc,T)),m);draw();
})();

/* Renumber the nodes */
(()=>{
  const E=[[0,1],[0,2],[1,2],[2,3],[3,4],[3,5],[4,5]],P=[[40,40],[40,150],[130,95],[240,95],[330,40],[330,150]];let perm=[0,1,2,3,4,5],seed=1;
  const pic=svg(370,190,'The same graph with new node numbers'),T=el('div',{}),m=say();
  function draw(){const inv=[];perm.forEach((p,i)=>inv[p]=i);const A=emAdj(6,E.map(e=>[perm[e[0]],perm[e[1]]])),d=emDeg(A);
    ndDraw(pic,P,E,{r:()=>15,lin:true,lsize:13,label:i=>String(perm[i]+1),fill:()=>'var(--b)'});
    const flat=A.map(r=>r.join('')).join(' ');
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Flattened adjacency, row by row'}),el('dd',{text:flat,style:'white-space:normal;overflow-wrap:anywhere'}),el('dt',{text:'Degree of node 1, 2, …, 6'}),el('dd',{text:d.join(', ')}),el('dt',{text:'Degrees, sorted'}),el('dd',{text:d.slice().sort().join(', ')}),el('dt',{text:'Number of edges'}),el('dd',{text:String(E.length)})));
    m.textContent='Same graph, new numbers. The flattened matrix changes, so a network reading it would see a new input: not invariant. The degree list is reordered in step with the numbering: equivariant. The sorted degrees and the edge count stay the same: invariant.'}
  body('d-perm').append(el('div',{style:'max-width:390px'},pic),row(btn('Shuffle the numbering',()=>{const r=nnRnd(seed++*13);for(let i=5;i>0;i--){const j=Math.floor(r()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]]}draw()})),T,m);draw();
})();
