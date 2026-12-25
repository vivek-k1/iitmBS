/* Loss against dimensions */
(()=>{
  const A=emAdj(34,KARATE),ev=emEig(A).val,tot=ev.reduce((s,x)=>s+x*x,0),neg=ev.filter(x=>x<0).reduce((s,x)=>s+x*x,0);let d=2;
  const loss=k=>{const top=ev.slice().sort((a,b)=>b-a).slice(0,k);return tot-top.filter(x=>x>0).reduce((s,x)=>s+x*x,0)};
  const pic=svg(460,220,'Loss of the best rank-d factorisation of the karate club'),m=say();
  function draw(){pic.replaceChildren();const X=k=>40+(k-1)*12.4,Y=v=>200-v*1.15;
    [0,40,80,120,160].forEach(t=>pic.append(S('line',{x1:40,y1:Y(t),x2:450,y2:Y(t),stroke:'var(--rule)'}),S('text',{x:34,y:Y(t)+4,'text-anchor':'end','font-size':10,fill:'var(--mut)'},String(t))));
    pic.append(S('line',{x1:40,y1:Y(neg),x2:450,y2:Y(neg),stroke:'var(--r)','stroke-dasharray':'5 4'}),S('text',{x:446,y:Y(neg)-6,'text-anchor':'end','font-size':11,fill:'var(--r)'},'floor set by negative eigenvalues'));
    pic.append(S('path',{d:Array.from({length:34},(_,i)=>(i?'L':'M')+X(i+1)+' '+Y(loss(i+1))).join(' '),fill:'none',stroke:'var(--b)','stroke-width':2.2}),S('circle',{cx:X(d),cy:Y(loss(d)),r:5,fill:'var(--o)'}));
    m.textContent=`With ${d} dimension${d>1?'s':''} the loss ‖A − ZZᵀ‖² is ${loss(d).toFixed(2)} of a possible ${tot.toFixed(0)}. ${ev.filter(x=>x<0).length} of the 34 eigenvalues of A are negative; their squares add up to ${neg.toFixed(2)}, and no ZZᵀ can go below that.`}
  body('d-rank').append(el('div',{style:'max-width:480px'},pic),slider('Dimensions, d',1,34,1,d,v=>String(v),v=>{d=v;draw()}),m);draw();
})();

/* The Laplacian of a small graph */
(()=>{
  const N=['A','B','C','D','E','F'],E0=[[0,1],[0,2],[1,2],[2,3],[3,4],[3,5],[4,5]],P=[[40,40],[40,150],[130,95],[240,95],[330,40],[330,150]];let extra=false;
  const pic=svg(370,190,'Graph coloured by the sign of the Fiedler vector'),T=el('div',{style:'overflow-x:auto'}),m=say();
  function draw(){const E=extra?E0.concat([[1,4]]):E0,L=emLap(emAdj(6,E)),e=emEig(L),f=emSign(e.vec[1]);
    ndDraw(pic,P,E,{r:()=>15,lin:true,lsize:13,label:i=>N[i],fill:i=>f[i]>1e-9?'var(--o)':f[i]<-1e-9?'var(--b)':'var(--mut)'});
    T.replaceChildren(el('table',{class:'nums',style:'min-width:0'},el('thead',{},el('tr',{},el('th',{text:''}),...N.map(c=>el('th',{text:c})),el('th',{text:'Fiedler'}))),el('tbody',{},...L.map((r,i)=>el('tr',{},el('th',{text:N[i]}),...r.map(x=>el('td',{text:x<0?'−'+(-x):String(x),style:x?'font-weight:600':'color:var(--mut)'})),el('td',{text:(f[i]<0?'−':'')+Math.abs(f[i]).toFixed(3)}))))));
    m.textContent=`Eigenvalues: ${e.val.map(x=>Math.abs(x)<1e-9?'0':x.toFixed(3)).join(', ')}. The second, ${e.val[1].toFixed(3)}, ${extra?'has risen: the extra edge makes the graph harder to cut in two.':'is small because one edge, C–D, holds the two triangles together.'} Colour shows the sign of its eigenvector: the two sides of the best cut.`}
  body('d-lap').append(el('div',{style:'max-width:390px'},pic),row(btn('Add the edge B–E',function(){extra=!extra;this.textContent=extra?'Remove the edge B–E':'Add the edge B–E';draw()},'btn quiet')),T,m);draw();
})();

/* The karate club in two dimensions */
(()=>{
  const A=emAdj(34,KARATE);let mode=0;const pic=svg(360,300,'Karate club members embedded in two dimensions'),m=say();
  const Y=[emEigenmap(A,2).Y,emFactor(A,2).Z];
  function draw(){tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode?'true':'false'));const Z=Y[mode];pic.replaceChildren();
    const xs=Z.map(z=>z[0]),ys=Z.map(z=>z[1]),mn=a=>Math.min(...a),mx=a=>Math.max(...a),X=x=>20+320*(x-mn(xs))/(mx(xs)-mn(xs)||1),Yv=y=>280-260*(y-mn(ys))/(mx(ys)-mn(ys)||1);
    KARATE.forEach(e=>pic.append(S('line',{x1:X(Z[e[0]][0]),y1:Yv(Z[e[0]][1]),x2:X(Z[e[1]][0]),y2:Yv(Z[e[1]][1]),stroke:'var(--rule)','stroke-width':.7})));
    Z.forEach((z,i)=>pic.append(S('circle',{cx:X(z[0]),cy:Yv(z[1]),r:i===0||i===33?8:5.5,fill:KARATE_CLUB[i]?'var(--o)':'var(--b)',stroke:'var(--bg)'})));
    const c=mode?1:0,ok=Z.filter((z,i)=>(z[c]>0?1:0)===KARATE_CLUB[i]).length;
    m.textContent=`Blue: the instructor's group; orange: the officer's. The two large points are the leaders. The sign of the ${mode?'second':'first'} coordinate alone puts ${Math.max(ok,34-ok)} of 34 members on their real side. Neither method was told about the split.`}
  const tabs=['Laplacian eigenmap','Factorising A'].map((t,i)=>btn(t,()=>{mode=i;draw()},''));const bar=el('div',{class:'seg',role:'group','aria-label':'Method'});tabs.forEach(b=>bar.append(b));
  body('d-map').append(bar,el('div',{style:'max-width:380px'},pic),m);draw();
})();
