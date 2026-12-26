/* Standard against depthwise separable */
(()=>{
  const pic=svg(460,120,'MACs of both versions'),D=el('div',{}),m=say(),P={k:3,M:64,N:128,n:28},F=x=>x>=1e6?(x/1e6).toFixed(1)+' M':x.toLocaleString('en-GB');
  function draw(){const a=P.k**2*P.M*P.N,b=P.k**2*P.M,c=P.M*P.N,W=360,w=v=>Math.max(1.5,v/a*W);pic.replaceChildren(S('text',{x:0,y:28,class:'lab'},'standard'),S('rect',{x:92,y:12,width:W,height:24,class:'f-o'}),S('text',{x:0,y:80,class:'lab'},'separable'),S('rect',{x:92,y:64,width:w(b),height:24,class:'f-g'}),S('rect',{x:92+w(b),y:64,width:w(c),height:24,class:'f-b'}),S('text',{x:92,y:108,class:'tick'},'green: depthwise, blue: pointwise'));
    D.replaceChildren(imDl([['Weights, standard',F(a)],['Weights, depthwise + pointwise',F(b)+' + '+F(c)],['MACs, standard',F(a*P.n**2)],['MACs, separable',F((b+c)*P.n**2)],['Ratio 1/N + 1/k²',((b+c)/a).toFixed(3)]]));
    m.textContent=`The separable version needs ${(a/(b+c)).toFixed(1)} times less. The pointwise part has ${(c/(b+c)*100).toFixed(0)} per cent of its weights. `+(P.k>5?'A larger kernel costs the separable version almost nothing, the standard one a lot.':'')}
  const sl=(t,k,a,b,s)=>slider(t,a,b,s,P[k],v=>String(v),v=>{P[k]=v;draw()});
  body('d-dws').append(el('div',{style:'max-width:540px'},pic),sl('Kernel k','k',3,11,2),sl('Channels in, M','M',8,256,8),sl('Channels out, N','N',8,256,8),sl('Side of the map','n',7,112,7),D,m);draw();
})();
/* Turn the channels up and down */
(()=>{
  const S0=imScene(96,64),[r,g,b]=S0.rgb,c1=imNew(96,64,(x,y)=>{const i=y*96+x;return Math.max(0,r.d[i]-Math.max(g.d[i],b.d[i]))*1.4}),c2=imNew(96,64,(x,y)=>{const i=y*96+x;return Math.max(0,g.d[i]-Math.max(r.d[i],b.d[i]))*3}),e=imGrad(S0.g).mag,c3=imMap(e,v=>Math.min(1,v*.3)),C=[c1,c2,c3],s=[.5,.5,.5],V=imView(96,64,'Sum of the weighted channels',300),m=say();
  function draw(){const o=imNew(96,64,(x,y)=>C.reduce((q,c,i)=>q+c.d[y*96+x]*s[i],0));V.draw(o,{heat:true});const car=[0,0],oth=[0,0];S0.lab.forEach((k,i)=>{const t=k===5?car:oth;t[0]+=o.d[i];t[1]++});const q=(car[0]/car[1])/(oth[0]/oth[1]+1e-6);
    m.textContent=`Mean of each channel over the picture (the squeeze): ${C.map(c=>imMean(c).toFixed(3)).join(', ')}. The car is ${q.toFixed(1)} times as bright as the rest. `+(q>12?'The red channel up and the others down: the car stands out.':'Try other weights.')}
  body('d-se').append(imPair(...C.map((c,i)=>{const v=imView(96,64,'Channel '+(i+1),150);v.draw(c,{heat:true});return[['Answers to red','Answers to green','Answers to edges'][i],v.n]})),el('p',{class:'lab',text:'Sum after weighting'}),V.n,...['red','green','edges'].map((n,i)=>slider('Weight for '+n,0,1,.05,s[i],v=>v.toFixed(2),v=>{s[i]=v;draw()})),m);draw();
})();
