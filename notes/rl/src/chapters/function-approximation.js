/* learning a curve with tiles */
(()=>{
  const f=x=>.5+.33*Math.sin(7*x)+.12*Math.sin(17*x),M=200;let n=1,wd=.2,at=.45,w,cnt,last;const W=620,H=250,pic=svg(W,H,'True curve and learned curve'),m=say();
  const act=x=>Array.from({length:n},(_,i)=>[i,Math.floor((x+i*wd/n)/wd+1e-9)]),val=x=>act(x).reduce((t,[i,j])=>t+(w[i][j]||0),0),total=()=>Array.from({length:n},(_,i)=>Math.floor((.99999+i*wd/n)/wd)-Math.floor((i*wd/n)/wd+1e-9)+1).reduce((a,b)=>a+b);
  const upd=(x,c)=>{const d=(f(x)-val(x))*c/n;act(x).forEach(([i,j])=>w[i][j]=(w[i][j]||0)+d);cnt++};
  function draw(){const X=x=>44+x*560,Y=v=>H-36-(Math.max(-.1,Math.min(1.1,v))+.1)/1.2*(H-52);pic.replaceChildren(S('path',{d:`M44 12V${H-36}H604`,class:'axis'}));[0,.5,1].forEach(t=>pic.append(S('text',{x:38,y:Y(t)+4,class:'tick','text-anchor':'end'},t)));
    const line=(g,c)=>{let d='';for(let i=0;i<=560;i++)d+=(i?'L':'M')+(44+i)+' '+Y(g(Math.min(i/560,.99999))).toFixed(1);return S('path',{d,class:c})};pic.append(line(f,'c-truth'),line(val,'c-b'),S('line',{x1:X(at),x2:X(at),y1:12,y2:H-36,class:'cur'}),S('text',{x:X(at),y:H-14,class:'lab cb','text-anchor':'middle'},'chosen state'));
    let e=0;for(let i=0;i<M;i++)e+=(f((i+.5)/M)-val((i+.5)/M))**2;m.textContent=`${total()} weights, ${n} of them active in each state. ${cnt?cnt.toLocaleString('en')+` update${cnt>1?'s':''}. `:'Nothing learned yet. '}Typical error: ${Math.sqrt(e/M).toFixed(3)}.${last||''}`}
  const reset=()=>{w=Array.from({length:n},()=>({}));cnt=0;last='';draw()};reset();
  const one=()=>{const b=Array.from({length:M},(_,i)=>val((i+.5)/M));upd(at,1);const mv=b.map((v,i)=>Math.abs(val((i+.5)/M)-v)>1e-9?(i+.5)/M:-1).filter(x=>x>=0);last=mv.length?` The last update changed all states from ${(mv[0]-.5/M).toFixed(2)} to ${(mv[mv.length-1]+.5/M).toFixed(2)}.`:' The last update changed nothing: the value was already right.';draw()};
  body('d-tiles').append(pic,row(btn('Update the chosen state',one),btn('100 random states',()=>{for(let i=0;i<100;i++)upd(Math.random(),.2);last='';draw()}),btn('Start over',reset,'btn quiet')),m,slider('Chosen state',.01,.99,.01,at,x=>x.toFixed(2),x=>{at=x;draw()}),slider('Tile width',.02,.5,.02,wd,x=>x.toFixed(2),x=>{wd=x;reset()}),slider('Number of tilings',1,16,1,n,x=>x.toFixed(0),x=>{n=x;reset()}));
})();

/* footprint of an update in two dimensions */
(()=>{
  const K=41,Z=10,TW=14,c=20,ns=[1,2,4,8,16];let n=8,eq=1;const pic=svg(K*Z+8,K*Z+8,'How much every place learns from an update in the middle'),m=say();pic.style.maxWidth='420px';
  function draw(){const off=Array.from({length:n},(_,i)=>eq?[i/n,i/n]:[i/n,(3*i/n)%1]),id=(x,o)=>Math.floor((x+.5)/TW+o+1e-9);pic.replaceChildren(S('rect',{x:4,y:4,width:K*Z,height:K*Z,class:'g0'}));let some=0;
    for(let y=0;y<K;y++)for(let x=0;x<K;x++){let k=0;off.forEach(([a,b])=>{if(id(x,a)===id(c,a)&&id(y,b)===id(c,b))k++});if(k){some++;pic.append(S('rect',{x:4+x*Z,y:4+(K-1-y)*Z,width:Z,height:Z,class:'f-b','shape-rendering':'crispEdges',opacity:(.08+.82*k/n).toFixed(2)}))}}
    pic.append(S('circle',{cx:4+(c+.5)*Z,cy:4+(K-1-c+.5)*Z,r:5,class:'f-o'}));
    m.textContent=n===1?'One tiling: everything in the same tile learns the same, and nothing outside learns at all.':`${n} tilings. The state in the middle (orange) shares all ${n} tiles with its closest neighbours, and fewer and fewer further out. ${eq&&n>2?'The footprint stretches along the diagonal.':!eq&&n>2?'The footprint is about equally wide in all directions.':'Two tilings are not enough to see a clear difference.'}`}
  draw();body('d-shift').append(row(choice('How to shift',[['Same shift both ways',1],['One right, three up',0]],1,v=>{eq=v;draw()})),pic,m,slider('Number of tilings',0,4,1,3,x=>String(ns[Math.round(x)]),x=>{n=ns[Math.round(x)];draw()}));
})();

/* step size and number of active features */
(()=>{
  let al=.1,n=4;const T=5,V0=3,E=12,W=620,H=230,pic=svg(W,H,'Prediction after each update'),m=say();
  function draw(){const s=al*n,v=Array.from({length:E+1},(_,k)=>T+(V0-T)*(1-s)**k),lo=0,hi=10,X=k=>50+k*36,Y=x=>H-38-(Math.max(lo,Math.min(hi,x))-lo)/(hi-lo)*(H-54);pic.replaceChildren(S('path',{d:`M44 12V${H-38}H488`,class:'axis'}),S('line',{x1:44,x2:488,y1:Y(T),y2:Y(T),class:'c-truth'}),S('text',{x:496,y:Y(T)+4,class:'lab'},'target'));[0,5,10].forEach(t=>pic.append(S('text',{x:38,y:Y(t)+4,class:'tick','text-anchor':'end'},t)));[0,4,8,12].forEach(k=>pic.append(S('text',{x:X(k),y:H-20,class:'tick','text-anchor':'middle'},k)));pic.append(S('text',{x:266,y:H-3,class:'tick','text-anchor':'middle'},'updates'));
    pic.append(S('path',{d:'M'+v.map((x,k)=>X(k)+' '+Y(x).toFixed(1)).join('L'),class:'c-b'}));v.forEach((x,k)=>{if(x>=lo&&x<=hi)pic.append(S('circle',{cx:X(k),cy:Y(x),r:4,class:'f-b'}))});
    m.textContent=`Each update removes ${al.toFixed(2)} × ${n} = ${s.toFixed(2)} of the error. After one update the prediction is ${neg(v[1],2)}. `+(Math.abs(s-1)<1e-9?'It hits the target at once.':s<1?'It approaches the target from one side.':s<2-1e-9?'It overshoots, but gets closer each time.':s<2+1e-9?'It jumps back and forth for ever.':'It overshoots more each time. Learning explodes.')}
  draw();body('d-step').append(pic,m,slider('Step size',.05,1,.05,al,x=>x.toFixed(2),x=>{al=x;draw()}),slider('Active features',1,10,1,n,x=>x.toFixed(0),x=>{n=x;draw()}));
})();

/* two states, one weight */
(()=>{
  let g=.9,mode='a';const al=.1,E=60,W=620,H=230,pic=svg(W,H,'The weight after each round of updates'),m=say(),txt={a:'Only A is updated, with a TD target.',b:'A and B are updated equally often, with TD targets.',c:'Only A is updated, with the full return as the target.'};
  function draw(){const v=[1];for(let k=0;k<E;k++){let w=v[k];if(mode==='c')w+=al*(0-w);else w+=al*(g*2*w-w);if(mode==='b')w+=al*(0-2*w)*2;v.push(w)}const hi=4,X=k=>50+k*7.2,Y=x=>H-38-Math.max(0,Math.min(hi,x))/hi*(H-54);pic.replaceChildren(S('path',{d:`M44 12V${H-38}H486`,class:'axis'}));[0,1,2,3,4].forEach(t=>pic.append(S('text',{x:38,y:Y(t)+4,class:'tick','text-anchor':'end'},t)));[0,20,40,60].forEach(k=>pic.append(S('text',{x:X(k),y:H-20,class:'tick','text-anchor':'middle'},k)));pic.append(S('text',{x:266,y:H-3,class:'tick','text-anchor':'middle'},'rounds'));
    pic.append(S('path',{d:'M'+v.slice(0,(v.findIndex(x=>x>hi)+1)||E+1).map((x,k)=>X(k).toFixed(1)+' '+Y(x).toFixed(1)).join('L'),class:v[E]>1.0001?'c-o':'c-b'}),S('text',{x:v[E]>hi?X(v.findIndex(x=>x>hi))+10:494,y:Math.min(Y(v[E]),H-42)+4,class:'lab '+(v[E]>1.0001?'co':'cb')},v[E]>hi?'and on it goes':'w = '+v[E].toFixed(2)));
    m.textContent=`${txt[mode]} After ${E} rounds the weight is ${v[E]<1000?v[E].toFixed(2):Math.round(v[E]).toLocaleString('en')}. `+(v[E]>1.0001?'It moves away from 0 for ever.':v[E]>.9999?'It does not move at all.':'It goes to 0, as it should.')}
  draw();body('d-diverge').append(row(choice('Way of learning',[['TD, only A','a'],['TD, A and B','b'],['Full return, only A','c']],'a',v=>{mode=v;draw()})),pic,m,slider('Discount',0,1,.05,g,x=>x.toFixed(2),x=>{g=x;draw()}));
})();
