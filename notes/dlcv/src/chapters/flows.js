const fgN=(x,m,s)=>Math.exp(-((x-m)**2)/(2*s*s))/(s*Math.sqrt(2*Math.PI));
/* Two distributions, two distances */
(()=>{
  const pic=svg(460,180,'Two distributions'),D=el('div',{}),m=say(),p=x=>.5*fgN(x,-2,.6)+.5*fgN(x,2,.6);let mu=0,s=1;
  const kls=(mu,s)=>{let a=0,b=0,j=0;const q=x=>fgN(x,mu,s),h=.02;for(let x=-8;x<8;x+=h){const u=p(x)+1e-300,v=q(x)+1e-300,w=(u+v)/2;a+=u*Math.log(u/v)*h;b+=v*Math.log(v/u)*h;j+=.5*(u*Math.log(u/w)+v*Math.log(v/w))*h}return[a,b,j]};
  function draw(){const X=x=>230+x*36,Y=v=>155-Math.min(.72,v)*200,c=f=>{const L=[];for(let x=-6;x<=6;x+=.06)L.push(X(x).toFixed(1)+' '+Y(f(x)).toFixed(1));return'M'+L.join('L')},[a,b,j]=kls(mu,s);pic.replaceChildren(S('path',{class:'axis',d:'M10 155H450'}),S('path',{class:'c-b',fill:'none',d:c(p)}),S('path',{class:'c-o',fill:'none',d:c(x=>fgN(x,mu,s))}),S('text',{x:14,y:18,class:'cb'},'data p'),S('text',{x:14,y:38,class:'co'},'model q'));const f=v=>v>99?'very large':v.toFixed(2);
    D.replaceChildren(imDl([['KL(p ‖ q), as in maximum likelihood',f(a)],['KL(q ‖ p)',f(b)],['Jensen-Shannon (at most 0.69)',f(j)]]));m.textContent=a<.75?'KL(p ‖ q) is near its minimum: the hill is wide and covers both data hills, and also the empty space between them.':b<.75?'KL(q ‖ p) is near its minimum: the hill sits on one data hill and ignores the other. Nothing is invented, half is missing.':'Try a wide hill in the middle, then a narrow one at 2.'}
  const sm=slider('Centre of the model',-3,3,.1,mu,v=>neg(v,1),v=>{mu=v;draw()}),ss=slider('Width of the model',.3,3,.1,s,v=>v.toFixed(1),v=>{s=v;draw()}),go=(a,b)=>{mu=a;s=b;sm.set(a);ss.set(b);draw()};
  body('d-kl').append(el('div',{style:'max-width:540px'},pic),sm,ss,row(btn('Wide in the middle',()=>go(0,2.1),'btn quiet'),btn('Narrow on one hill',()=>go(2,.6),'btn quiet')),D,m);draw();
})();
/* Pixel by pixel */
(()=>{
  const W=48,H=32,S0=imScene(W,H).g,Q=8,q=v=>Math.min(Q-1,Math.floor(v*Q)),cnt=new Map();// counts of the next grey level given left, upper, upper left and upper right
  const S1=[0,1,2,3].map(k=>imScene(96,64,{x0:k*.05}).g);const key=(g,x,y)=>[imPix(g,x-1,y),imPix(g,x,y-1),imPix(g,x-1,y-1),imPix(g,x+1,y-1)].map(q).join('');S1.forEach(g=>{for(let y=1;y<64;y++)for(let x=1;x<95;x++){const k=key(g,x,y);if(!cnt.has(k))cnt.set(k,new Array(Q).fill(0));cnt.get(k)[q(g.d[y*96+x])]++}});
  const V=imView(W,H,'Picture that is being completed',470),m=say();let g,n,run=null;const reset=()=>{if(run){clearInterval(run);run=null}g=imNew(W,H,(x,y)=>y<16?S0.d[y*W+x]:1);n=16*W;draw()};
  const step=()=>{const x=n%W,y=n/W|0,c=cnt.get(key(g,x,y));let v;if(c){let r=Math.random()*c.reduce((a,b)=>a+b,0),i=0;while(i<Q-1&&(r-=c[i])>=0)i++;v=i}else v=q(imPix(g,x-1,y));g.d[n]=(v+.5)/Q;n++};
  function draw(){V.draw(g);V.sv.replaceChildren(...(n<W*H?[S('rect',{x:n%W,y:n/W|0,width:1,height:1,fill:'var(--o)'})]:[]));m.textContent=n>=W*H?'Finished. The texture is plausible from pixel to pixel, but there is no car: four neighbours do not know what a car is. Larger networks with a wide view do better.':`${W*H-n} pixels to go. Each is drawn from the probabilities for its left and upper neighbours.`}
  body('d-auto').append(V.n,row(btn('One row',()=>{for(let i=0;i<W&&n<W*H;i++)step();draw()}),btn('To the end',()=>{if(run)return;run=setInterval(()=>{for(let i=0;i<12&&n<W*H;i++)step();draw();if(n>=W*H){clearInterval(run);run=null}},20)},'btn quiet'),btn('Again',reset,'btn quiet')),el('p',{class:'lab',text:'A tiny model that counted which of 8 grey levels follows which neighbours.'}),m);reset();
})();
/* Bend a distribution */
(()=>{
  const pic=svg(300,280,'Points after the coupling layers'),m=say(),R=imRnd(4),Z=Array.from({length:420},()=>[imNorm(R),imNorm(R)]);let k=0;const F=[([a,b])=>[a,b*Math.exp(-.7)+.55*a*a-.9,-.7],([a,b])=>[a*Math.exp(.35*Math.tanh(b))+.5*b,b,.35*Math.tanh(b)],([a,b])=>[a,b*Math.exp(.25*Math.sin(a))+.6*Math.sin(1.6*a),.25*Math.sin(a)]];
  function draw(){let ld=0;const P=Z.map(z=>{let p=z,l=0;for(let i=0;i<k;i++){const r=F[i](p);l+=r[2];p=[r[0],r[1]]}ld+=l/Z.length;return p});pic.replaceChildren(S('path',{class:'axis',d:'M10 150H290M150 8V272'}),...P.map((p,i)=>S('circle',{cx:(150+p[0]*38).toFixed(1),cy:(150-p[1]*38).toFixed(1),r:2.6,class:Z[i][0]>0?'f-o':'f-b',opacity:.75})));
    m.textContent=(k===0?'Simple noise: a round cloud. Blue is the left half, orange the right half.':`After ${k} coupling layer${k>1?'s':''}: ${k%2?'the horizontal coordinate was copied, the vertical one scaled and shifted.':'the vertical coordinate was copied, the horizontal one scaled and shifted.'} Mean logarithm of the stretching: ${neg(ld)}.`)+' No two points ever fall together, so every step can be undone.'}
  body('d-flow2').append(el('div',{style:'max-width:330px'},pic),slider('Coupling layers',0,3,1,0,v=>String(v),v=>{k=v;draw()}),m);draw();
})();
