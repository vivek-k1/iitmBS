/* A curve that knows too much */
(()=>{
  const pic=svg(460,230,'Points and fitted polynomial'),D=el('div',{}),m=say(),f=x=>.55*Math.sin(3.4*x)+.2*x;let deg=1,lam=0,seed=2;
  const fit=(P,d,l)=>{const n=d+1,A=Array.from({length:n},()=>new Array(n+1).fill(0));P.forEach(([x,y])=>{const v=Array.from({length:n},(_,i)=>x**i);for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]+=v[i]*v[j];A[i][n]+=v[i]*y}});for(let i=0;i<n;i++)A[i][i]+=(i?l:0)+1e-9;for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[p][i]))p=k;[A[i],A[p]]=[A[p],A[i]];for(let k=0;k<n;k++)if(k!==i){const q=A[k][i]/A[i][i];for(let j=i;j<=n;j++)A[k][j]-=q*A[i][j]}}return A.map((r,i)=>r[n]/r[i])};
  const ev=(w,x)=>w.reduceRight((s,c)=>s*x+c,0);
  function draw(){const R=imRnd(seed),P=Array.from({length:12},(_,i)=>{const x=-1+2*(i+.5)/12;return[x,f(x)+imNorm(R)*.13]}),Q=Array.from({length:60},(_,i)=>{const x=-.95+1.9*i/59;return[x,f(x)+imNorm(R)*.13]}),w=fit(P,deg,lam),e=T=>Math.sqrt(T.reduce((s,[x,y])=>s+(ev(w,x)-y)**2,0)/T.length),X=x=>230+x*205,Y=y=>115-Math.max(-1.3,Math.min(1.3,y))*85,L=[],G=[];for(let x=-1;x<=1.001;x+=.01){L.push(X(x).toFixed(1)+' '+Y(ev(w,x)).toFixed(1));G.push(X(x).toFixed(1)+' '+Y(f(x)).toFixed(1))}
    pic.replaceChildren(S('path',{class:'c-truth',fill:'none',d:'M'+G.join('L')}),S('path',{class:'c-o',fill:'none',d:'M'+L.join('L')}),...P.map(p=>S('circle',{cx:X(p[0]),cy:Y(p[1]),r:5,class:'f-b'})));const a=e(P),b=e(Q);
    D.replaceChildren(imDl([['Error on the 12 training points',a.toFixed(3)],['Error on 60 new points',b>9?'very large':b.toFixed(3)],['Largest coefficient',Math.max(...w.map(Math.abs)).toFixed(1)]]));
    m.textContent=deg<3?'Too stiff: high error on both. This is underfitting.':b>a*2.2+.05?(lam?'A stronger penalty would calm the curve further.':'The curve passes close to every point and swings between them. This is overfitting.'):lam&&deg>7?'The penalty keeps the coefficients small, so even a high degree behaves.':'Both errors are low and close together.'}
  body('d-fit').append(el('div',{style:'max-width:540px'},pic),slider('Degree of the polynomial',1,11,1,deg,v=>String(v),v=>{deg=v;draw()}),slider('L2 penalty',0,6,1,0,v=>v?'10⁻'+'⁶⁵⁴³²¹'[v-1]:'none',v=>{lam=v?10**(v-7):0;draw()}),row(btn('Other points',()=>{seed++;draw()},'btn quiet')),D,m);draw();
})();
/* One picture, many pictures */
(()=>{
  const S0=imScene(72,48,{zoom:1.9,x0:.6,y0:.42}),G=el('div',{style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px'}),m=say(),on={flip:1,crop:1,light:0,turn:0,cut:0},N={flip:'Mirror',crop:'Crop',light:'Light',turn:'Turn',cut:'Cover a part'};let seed=1;
  function draw(){const R=imRnd(seed);G.replaceChildren(...Array.from({length:8},(_,k)=>{const v=imView(72,48,'Changed picture '+(k+1),160),fl=on.flip&&R()<.5,z=on.crop?.6+R()*.4:1,ox=R()*(1-z)*72,oy=R()*(1-z)*48,a=on.turn?(R()-.5)*1:0,l=on.light?.55+R()*.9:1,cx=R()*50,cy=R()*30;
    v.draw(S0.rgb.map(ch=>imNew(72,48,(x,y)=>{if(on.cut&&x>=cx&&x<cx+20&&y>=cy&&y<cy+16)return .5;let X=fl?71-x:x,Y=y;X=ox+X*z;Y=oy+Y*z;const u=X-36,w=Y-24;return Math.min(1,imPix(ch,Math.round(36+u*Math.cos(a)-w*Math.sin(a)),Math.round(24+u*Math.sin(a)+w*Math.cos(a)))*l)})));return v.n}));
    m.textContent=Object.values(on).some(Boolean)?'Eight versions of one picture. The label stays "car" in all of them. For road signs, mirroring would be wrong: a sign "keep left" would become "keep right" with the old label.':'Without any change all eight are the same picture, and the network learns it by heart.'}
  body('d-aug').append(row(...Object.keys(on).map(k=>{const b=btn(N[k],()=>{on[k]=on[k]?0:1;b.setAttribute('aria-pressed',!!on[k]);b.className=on[k]?'btn':'btn quiet';draw()},on[k]?'btn':'btn quiet');b.setAttribute('aria-pressed',!!on[k]);return b})),G,row(btn('New versions',()=>{seed++;draw()},'btn quiet')),m);draw();
})();
/* Signals through twenty layers */
(()=>{
  const n=64,pic=svg(460,200,'Spread of the signal in each layer'),m=say();let act=0,sc=.5;
  function draw(){const R=imRnd(11),s=sc*Math.sqrt(1/n);let x=Array.from({length:n},()=>imNorm(R));const q=[1];for(let l=0;l<20;l++){const y=[];for(let i=0;i<n;i++){let z=0;for(let j=0;j<n;j++)z+=imNorm(R)*s*x[j];y.push(act?Math.tanh(z):Math.max(0,z))}x=y;q.push(Math.sqrt(x.reduce((a,v)=>a+v*v,0)/n))}
    const Y=v=>100-Math.max(-4,Math.min(4,Math.log10(v+1e-9)))*21;pic.replaceChildren(S('path',{class:'axis',d:'M50 10V190M50 100H450'}),...q.map((v,i)=>S('rect',{x:56+i*19,y:Math.min(100,Y(v)),width:14,height:Math.max(1.5,Math.abs(Y(v)-100)),class:Math.abs(Math.log10(v+1e-9))>1?'f-o':'f-b'})),...[['10⁴',4],['1',0],['10⁻⁴',-4]].map(([t,v])=>S('text',{x:44,y:105-v*21,class:'tick','text-anchor':'end'},t)),S('text',{x:448,y:196,class:'tick','text-anchor':'end'},'layer 20'));
    const e=q[20];m.textContent=`After 20 layers the signal has a size of ${imPow(e)} (it started at 1). `+(e<.03?'It has died out, and the gradients on the way back do the same.':e>30?'It explodes.':'It stays in range.')+` The rule for ${act?'tanh is about 1.00':'ReLU is √2 = 1.41'} on this scale.`}
  body('d-init').append(imTabs('Activation',['ReLU','tanh'],i=>{act=i;draw()}),el('div',{style:'max-width:540px'},pic),slider('Weight spread, times 1/√n',.3,2.5,.02,sc,v=>v.toFixed(2),v=>{sc=v;draw()}),m);draw();
})();
