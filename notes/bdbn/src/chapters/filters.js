/* Filter a noisy signal */
(()=>{
  const n=30,E=[];for(let i=0;i<n-1;i++)E.push([i,i+1]);const L=emLap(emAdj(n,E)),eg=emEig(L),r=emRnd(4),g=()=>{const a=r()||1e-9,b=r();return Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*b)};
  const clean=Array.from({length:n},(_,i)=>Math.sin(i/5)),f=clean.map(x=>x+0.45*g());let c=2;const pic=svg(460,170,'Signal on a path of 30 nodes'),bars=svg(460,120,'Graph Fourier coefficients'),m=say();
  function draw(){const F=gnFilter(eg,f,l=>1/(1+c*l)),err=a=>Math.sqrt(a.reduce((s,x,i)=>s+(x-clean[i])**2,0)/n);pic.replaceChildren();const X=i=>15+i*14.8,Y=v=>85-v*45;
    pic.append(S('path',{d:clean.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v)).join(' '),fill:'none',stroke:'var(--mut)','stroke-dasharray':'4 3'}));
    f.forEach((v,i)=>pic.append(S('circle',{cx:X(i),cy:Y(v),r:3,fill:'var(--b)'})));pic.append(S('path',{d:F.out.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v)).join(' '),fill:'none',stroke:'var(--o)','stroke-width':2.4}));
    bars.replaceChildren();F.coef.forEach((v,k)=>{const h=Math.min(48,Math.abs(v)*9),hf=Math.min(48,Math.abs(v/(1+c*eg.val[k]))*9);bars.append(S('rect',{x:15+k*14.8-5,y:60-h,width:10,height:h,fill:'var(--rule)'}),S('rect',{x:15+k*14.8-5,y:60-hf,width:10,height:hf,fill:'var(--o)'}))});
    bars.append(S('text',{x:15,y:80,'font-size':11,fill:'var(--mut)'},'slow waves, small λ'),S('text',{x:445,y:80,'text-anchor':'end','font-size':11,fill:'var(--mut)'},'fast waves, large λ'),S('text',{x:15,y:100,'font-size':11,fill:'var(--mut)'},'grey: |coefficient| before; orange: after the filter'));
    m.textContent=`Blue dots: the noisy signal; dashed: the smooth truth; orange: after filtering with γ(λ) = 1/(1 + ${c.toFixed(1)}λ). Distance from the truth, root mean square: ${err(f).toFixed(3)} before, ${err(F.out).toFixed(3)} after.${c>15?' Too strong: the signal itself is being flattened.':''}`}
  body('d-gft').append(el('div',{style:'max-width:480px'},pic,bars),slider('Smoothing, c',0,40,0.5,c,v=>v.toFixed(1),v=>{c=v;draw()}),m);draw();
})();

/* Two labels, thirty-two guesses */
(()=>{
  const A=emAdj(34,KARATE),P=gnProp(A),I=A.map((r,i)=>r.map((_,j)=>+(i===j))),Pos=ndLayout(34,KARATE,{W:360,H:300,iter:700,len:42});let mask=[0,33],useG=true,Y=null,seed=1;
  const pic=svg(360,300,'Karate club with predicted factions'),m=say();
  function draw(){ndDraw(pic,Pos,KARATE,{r:i=>mask.includes(i)?10:7,fill:i=>{if(!Y)return mask.includes(i)?(KARATE_CLUB[i]?'var(--o)':'var(--b)'):'var(--rule)';return Y[i][1]>Y[i][0]?'var(--o)':'var(--b)'},click:i=>{if(mask.includes(i))mask=mask.filter(x=>x!==i);else mask=mask.concat([i]);Y=null;draw()},name:i=>'Member '+(i+1)});
    [...pic.querySelectorAll('circle')].forEach((c,i)=>{if(Y&&!mask.includes(i)&&((Y[i][1]>Y[i][0]?1:0)!==KARATE_CLUB[i])){c.setAttribute('stroke','var(--r)');c.setAttribute('stroke-width','3')}});
    if(!Y){m.textContent=`Labelled members: ${mask.map(i=>i+1).join(', ')||'none'}. Click members to label or unlabel them, then train.`;return}
    const rest=Y.map((_,i)=>i).filter(i=>!mask.includes(i)),ok=rest.filter(i=>(Y[i][1]>Y[i][0]?1:0)===KARATE_CLUB[i]).length;
    m.textContent=`${useG?'With the graph':'Without the graph'}: ${ok} of ${rest.length} unlabelled members put in their real faction${rest.length-ok?'; red rings mark the mistakes':''}. ${useG?'Labels spread along edges through the propagation matrix.':'Every node has only its own one-hot feature, so the network has nothing to go on.'}`}
  function train(){if(new Set(mask.map(i=>KARATE_CLUB[i])).size<2){m.textContent='Label at least one member of each faction.';return}const mm=gcnInit(34,16,2,emRnd(seed++));gcnTrain(mm,useG?P:I,I,KARATE_CLUB,mask,100,0.01,5e-4);Y=gcnFwd(mm,useG?P:I,I).Y;draw()}
  body('d-gcn').append(el('div',{style:'max-width:380px'},pic),row(btn('Train with the graph',()=>{useG=true;train()}),btn('Train without the graph',()=>{useG=false;train()},'btn quiet'),btn('Reset labels',()=>{mask=[0,33];Y=null;draw()},'btn quiet')),m);draw();
})();

/* Three ways to aggregate */
(()=>{
  let f=[0.2,0.9,-0.4,1.5],self=0.5,a=[0.5,1];const pic=svg(440,160,'A node and its four neighbours'),T=el('div',{}),m=say();
  function draw(){const att=gnAtt([self],[self].concat(f).map(x=>[x]),[a[0],a[1]]),mean=f.reduce((s,x)=>s+x,0)/f.length,mx=Math.max(...f),at=att.alpha.reduce((s,w,k)=>s+w*([self].concat(f))[k],0);
    pic.replaceChildren();const P=[[60,40],[60,120],[380,40],[380,120]];P.forEach((p,k)=>{pic.append(S('line',{x1:220,y1:80,x2:p[0],y2:p[1],stroke:'var(--o)','stroke-width':1+att.alpha[k+1]*10,opacity:.8}),S('circle',{cx:p[0],cy:p[1],r:18,fill:'var(--b)'}),S('text',{x:p[0],y:p[1]+4,'text-anchor':'middle','font-size':11,fill:'#fff'},f[k].toFixed(1)),S('text',{x:p[0],y:p[1]+(p[1]<80?-24:32),'text-anchor':'middle','font-size':10.5,fill:'var(--mut)'},'α = '+att.alpha[k+1].toFixed(2)))});
    pic.append(S('circle',{cx:220,cy:80,r:22,fill:'var(--o)'}),S('text',{x:220,y:84,'text-anchor':'middle','font-size':11,fill:'#fff'},self.toFixed(1)),S('text',{x:220,y:122,'text-anchor':'middle','font-size':10.5,fill:'var(--mut)'},'self α = '+att.alpha[0].toFixed(2)));
    T.replaceChildren(el('dl',{class:'nums'},el('dt',{text:'Mean of neighbours'}),el('dd',{text:mean.toFixed(3)}),el('dt',{text:'Max of neighbours'}),el('dd',{text:mx.toFixed(3)}),el('dt',{text:'Attention-weighted, self included'}),el('dd',{text:at.toFixed(3)})));
    m.textContent=Math.abs(a[1])<1e-9?'With the neighbour part of the attention vector at zero, every score is equal and attention is just the mean, self included.':`Line widths show the attention weights. A ${a[1]>0?'positive':'negative'} second entry of a favours neighbours with ${a[1]>0?'large':'small'} features, so the weighted sum moves towards ${(a[1]>0?mx:Math.min(...f)).toFixed(1)}.`}
  body('d-agg').append(el('div',{style:'max-width:460px'},pic),...f.map((_,k)=>slider('Neighbour '+(k+1)+' feature',-2,2,0.1,f[k],v=>v.toFixed(1),v=>{f[k]=v;draw()})),slider('Attention, neighbour weight a₂',-3,3,0.1,a[1],v=>v.toFixed(1),v=>{a[1]=v;draw()}),T,m);draw();
})();
