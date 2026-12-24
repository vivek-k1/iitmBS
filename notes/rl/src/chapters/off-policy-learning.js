/* reweighting samples of one policy */
(()=>{
  const pay=[2,4,9],pi=[.1,.2,.7],V=7.3;let c=.2,N=[0,0,0];const W=460,H=236,pic=svg(W,H,'Share of each action in the samples, before and after weighting'),m=say(),mu=()=>[(1-c)/2,(1-c)/2,c];
  function draw(){const n=N[0]+N[1]+N[2],u=mu(),Y=v=>186-Math.min(v,1.05)*150;pic.replaceChildren(S('path',{d:'M30 186H440',class:'axis'}));let plain=0,wt=0;
    pay.forEach((r,i)=>{const x=54+i*140,s=n?N[i]/n:0,w=u[i]?s*pi[i]/u[i]:0;plain+=s*r;wt+=w*r;if(n)[[x,s,'f-o'],[x+44,w,'f-b']].forEach(([a,v,k])=>pic.append(S('rect',{x:a,y:Y(v),width:38,height:186-Y(v),class:k}),S('text',{x:a+19,y:(Y(v)-Y(pi[i])>-4&&Y(v)-Y(pi[i])<24?Y(pi[i]):Y(v))-6,class:'tick','text-anchor':'middle'},v.toFixed(2))));
      pic.append(S('line',{x1:x-6,x2:x+88,y1:Y(pi[i]),y2:Y(pi[i]),class:'c-truth'}),S('text',{x:x+41,y:206,class:'lab','text-anchor':'middle'},`${'ABC'[i]} pays ${r}`),S('text',{x:x+41,y:225,class:'tick','text-anchor':'middle'},u[i]?`weight ${(pi[i]/u[i]).toFixed(2)}`:'never tried'))});
    m.textContent=(n?`${n.toLocaleString('en')} sample${n>1?'s':''}. Plain average: ${plain.toFixed(2)}. Ordinary importance sampling: ${wt.toFixed(2)}. True value of the target: ${V.toFixed(2)}.`:'No samples yet. The dashed lines are the probabilities of the target.')+(c===0?' There is no coverage: C is never tried, so no weight can bring it back.':'')}
  const go=k=>{const u=mu();for(let i=0;i<k;i++){const x=Math.random();N[x<u[0]?0:x<u[0]+u[1]?1:2]++}draw()},reset=()=>{N=[0,0,0];draw()};draw();
  body('d-reweight').append(el('p',{class:'say'},el('span',{class:'xr',text:'Orange'}),': share of the samples. ',el('span',{class:'xt',text:'Blue'}),': share times weight. For few samples this can be above 1.'),pic,row(btn('Sample 1',()=>go(1)),btn('Sample 100',()=>go(100)),btn('Sample 10,000',()=>go(10000)),btn('Start over',reset,'btn quiet')),m,slider('How often the behaviour takes C',0,.9,.05,c,x=>x.toFixed(2),x=>{c=x<.001?0:x;reset()}));
})();

/* ordinary against weighted, by episode length */
(()=>{
  const R=600,E=200,p=.8;let k=4,b=.4;const W=620,H=240,pic=svg(W,H,'Typical error of both estimates'),m=say();
  function draw(){const eo=Array(E).fill(0),ew=Array(E).fill(0),v=k*p;for(let r=0;r<R;r++){let so=0,sw=0;for(let e=0;e<E;e++){let w=1,G=0;for(let j=0;j<k;j++){const a=Math.random()<b;w*=a?p/b:(1-p)/(1-b);G+=a}so+=w*G;sw+=w;eo[e]+=(so/(e+1)-v)**2;ew[e]+=(so/sw-v)**2}}
    const O=eo.map(x=>Math.sqrt(x/R)),Z=ew.map(x=>Math.sqrt(x/R)),hi=v,X=i=>54+Math.log(i+1)/Math.log(E)*420,Y=x=>H-40-Math.min(x/hi,1)*(H-62);pic.replaceChildren(S('path',{d:`M54 14V${H-40}H474`,class:'axis'}));
    [0,.5,1].forEach(t=>pic.append(S('text',{x:46,y:Y(t*hi)+4,class:'tick','text-anchor':'end'},(t*hi).toFixed(1))));[1,10,100,200].forEach(t=>t!==100&&pic.append(S('text',{x:X(t-1),y:H-22,class:'tick','text-anchor':'middle'},t)));pic.append(S('text',{x:264,y:H-5,class:'tick','text-anchor':'middle'},'episodes'));
    const line=(L,c)=>pic.append(S('path',{d:'M'+L.map((x,i)=>X(i).toFixed(1)+' '+Y(x).toFixed(1)).join('L'),class:c}));line(O,'c-o');line(Z,'c-b');let a=Y(O[E-1]),z=Y(Z[E-1]);if(Math.abs(a-z)<17){const mid=(a+z)/2,s=a<=z?-1:1;a=mid+s*8.5;z=mid-s*8.5}const over=Math.max(a,z)-(H-42);if(over>0){a-=over;z-=over}
    pic.append(S('text',{x:482,y:a+4,class:'lab co'},'ordinary'),S('text',{x:482,y:z+4,class:'lab cb'},'weighted'));const f=x=>x.toFixed(2);
    m.textContent=`True value: ${v.toFixed(1)}. Typical error after 10 episodes: ordinary ${f(O[9])}, weighted ${f(Z[9])}. After 200: ${f(O[E-1])} and ${f(Z[E-1])}. Largest possible weight: ${Math.max(p/b,(1-p)/(1-b))**k<1000?(Math.max(p/b,(1-p)/(1-b))**k).toFixed(1):Math.round(Math.max(p/b,(1-p)/(1-b))**k).toLocaleString('en')}. The chart cuts off errors larger than the true value.`}
  const later=()=>{clearTimeout(m.t);m.t=setTimeout(draw,150)};m.textContent='The runs are being computed.';
  body('d-long').append(pic,m,slider('Steps per episode',1,12,1,k,x=>x.toFixed(0),x=>{k=x;later()}),slider('How often the behaviour takes A',.1,.9,.05,b,x=>x.toFixed(2),x=>{b=x;later()}));seen($('#d-long'),draw);
})();

/* infinite variance */
(()=>{
  const N=1e5,K=6,M=240,pts=[...new Set(Array.from({length:M},(_,i)=>Math.round(N**(i/(M-1)))))];const W=620,H=250,pic=svg(W,H,'Ordinary estimates of six learners'),m=say(),T2=3;
  function draw(){const X=n=>40+Math.log10(n)/5*550,Y=v=>H-38-Math.min(v,T2)/T2*(H-56);pic.replaceChildren(S('path',{d:`M40 12V${H-38}H590`,class:'axis'}));[0,1,2,3].forEach(t=>pic.append(S('text',{x:32,y:Y(t)+4,class:'tick','text-anchor':'end'},t)));[1,10,100,1000,10000,100000].forEach((t,i)=>pic.append(S('text',{x:X(t),y:H-20,class:'tick','text-anchor':i===5?'end':'middle'},t.toLocaleString('en'))));pic.append(S('text',{x:315,y:H-3,class:'tick','text-anchor':'middle'},'episodes'));
    const end=[];let big=0;for(let r=0;r<K;r++){let s=0,j=0,d='';for(let n=1;n<=N;n++){let w=1;for(;;){if(Math.random()<.5){w=0;break}w*=2;if(Math.random()<.1)break}s+=w;if(w>big)big=w;if(n===pts[j]){d+=(j?'L':'M')+X(n).toFixed(1)+' '+Y(s/n).toFixed(1);j++}}end.push(s/N);pic.append(S('path',{d,class:r%2?'c-o':'c-b',opacity:.75}))}
    pic.append(S('line',{x1:40,x2:590,y1:Y(1),y2:Y(1),class:'c-truth'}));m.textContent=`After 100,000 episodes the ordinary estimates lie between ${Math.min(...end).toFixed(2)} and ${Math.max(...end).toFixed(2)}. The true value is 1 (dashed line). The largest weight of a single episode was ${big.toLocaleString('en')}. The weighted estimate of every learner is exactly 1. Estimates above 3 are drawn at the top.`}
  m.textContent='The runs are being computed.';body('d-jumps').append(pic,row(btn('Six new learners',draw)),m);seen($('#d-jumps'),draw);
})();

/* backwards through one episode */
(()=>{
  const n=4;let p=1,Q,C,ep,t,W,G,log;const tb=el('table',{class:'nums'}),tq=el('table',{class:'nums'}),m=say(),f=x=>String(+x.toFixed(2)).replace('-','−'),ratio=a=>(a?1-p:p)/.5;
  const fresh=()=>{ep=Array.from({length:n},()=>[Math.random()<.5?1:0,Math.floor(Math.random()*6)]);t=n-1;W=1;G=0;log=Array(n).fill(null)};
  const tab=(T,h,R)=>T.replaceChildren(el('thead',{},el('tr',{},...h.map(x=>el('th',{text:x})))),el('tbody',{},...R.map(r=>el('tr',{},...r.map(x=>el('td',{text:x}))))));
  function draw(msg){tab(tb,['State','Action','Reward','Return G','Weight W used','Ratio'],ep.map(([a,r],i)=>[i+1,'AB'[a],r,log[i]?f(log[i][0]):'',log[i]?f(log[i][1]):t<0||W===0?'not used':'',log[i]?f(ratio(a)):'']));
    tab(tq,['State','Q of A','C of A','Q of B','C of B'],Q.map((q,i)=>[i+1,f(q[0]),f(C[i][0]),f(q[1]),f(C[i][1])]));m.textContent=msg;b.disabled=t<0||W===0}
  function step(){if(t<0||W===0)return;const[a,r]=ep[t],w=W,s=t;G+=r;C[t][a]+=W;const o=Q[t][a];Q[t][a]+=W/C[t][a]*(G-o);log[t]=[G,W];W*=ratio(a);t--;
    draw(`State ${s+1}, action ${'AB'[a]}: the return is ${f(G)} and the step size is ${f(w)}/${f(C[s][a])}, so Q goes from ${f(o)} to ${f(Q[s][a])}. `+(W===0?(t<0?'The episode is finished.':`The target never takes B, so the weight is now 0. The earlier step${t?'s are':' is'} not used.`):t<0?'The episode is finished.':`The weight becomes ${f(w)} × ${f(ratio(a))} = ${f(W)}.`))}
  const b=btn('One step back',step),reset=()=>{Q=Array.from({length:n},()=>[0,0]);C=Array.from({length:n},()=>[0,0]);fresh();draw('A new episode. The weight starts at 1, the return at 0.')};reset();
  body('d-back').append(row(choice('Target policy',[['Target always takes A',1],['A with probability 0.8',.8]],1,v=>{p=v;reset()})),el('h5',{text:'The episode'}),el('div',{class:'scroll'},tb),row(b,btn('New episode',()=>{while(t>=0&&W!==0)step();fresh();draw('A new episode. The values and the sums of weights are kept.')}),btn('Start over',reset,'btn quiet')),m,el('h5',{text:'What has been learned'}),el('div',{class:'scroll'},tq));
})();
