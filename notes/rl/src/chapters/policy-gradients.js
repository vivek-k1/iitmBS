/* corridor with swapped actions */
(()=>{
  const v=p=>(2*p-4)/(p*(1-p)),W=620,H=250,pic=svg(W,H,'Value of the start for every probability of going right'),m=say(),clip=p=>Math.max(.02,Math.min(.98,p));let p=.9,b=0,job=0,n=0,trail=[];
  const X=x=>50+x*540,Y=y=>14+Math.min(-y,100)/100*(H-56);
  function draw(){pic.replaceChildren(S('path',{d:`M50 10V${H-42}H590`,class:'axis'}));[0,-50,-100].forEach(t=>pic.append(S('text',{x:44,y:Y(t)+4,class:'tick','text-anchor':'end'},neg(t,0))));[0,.25,.5,.75,1].forEach(t=>pic.append(S('text',{x:X(t),y:H-24,class:'tick','text-anchor':'middle'},t)));pic.append(S('text',{x:320,y:H-6,class:'tick','text-anchor':'middle'},'probability of going right'));
    let d='';for(let x=.022;x<=.98;x+=.004)if(v(x)>-100)d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(v(x)).toFixed(1);pic.append(S('path',{d,class:'c-truth'}));[.05,.95].forEach(x=>pic.append(S('circle',{cx:X(x),cy:Y(v(x)),r:6,class:'f-o'})));pic.append(S('text',{x:X(.95)-12,y:Y(v(.95))+18,class:'lab co','text-anchor':'end'},'epsilon-greedy'));
    trail.forEach(x=>pic.append(S('circle',{cx:X(x),cy:Y(v(x)),r:3,class:'f-b',opacity:.3})));pic.append(S('circle',{cx:X(p),cy:Y(v(p)),r:8,class:'f-b'}));m.textContent=`${n?`After ${n.toLocaleString('en')} episodes: right`:'Right'} with probability ${p.toFixed(2)}. On average the agent needs ${(-v(p)).toFixed(1)} steps.`}
  const sl=slider('Starting probability',.02,.98,.01,p,x=>x.toFixed(2),x=>{job++;p=x;n=0;b=0;trail=[];draw()});
  function learn(){const id=++job;let h=Math.log(p/(1-p));trail=[];n=0;b=0;const block=()=>{if(id!==job)return;for(let e=0;e<50;e++){const q=1/(1+Math.exp(-h)),c=[];let s=0;while(s<3&&c.length<1000){const a=+(Math.random()<q);c.push(a-q);let d=a?1:-1;if(s===1)d=-d;s=Math.max(0,s+d)}let D=0;const T=c.length;for(let t=0;t<T;t++)D+=(t-T-b)*c[t];for(let t=0;t<T;t++)b+=.002*(t-T-b);h+=.005*Math.max(-20,Math.min(20,D))}n+=50;trail.push(p);p=clip(1/(1+Math.exp(-h)));draw();if(n<3000)setTimeout(block,40)};block()}
  draw();body('d-corridor').append(pic,row(btn('Let it learn',learn)),m,sl);
})();

/* the same amount added to all rewards */
(()=>{
  const q=[1,2,3],T=1000,R=100,al=.1,W=620,H=230,pic=svg(W,H,'Probability of the best action over time'),m=say();let c=0;const G=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
  function run(base){const A=new Float64Array(T);let stuck=0;for(let r=0;r<R;r++){const h=[0,0,0];let b=0,last=0;for(let t=0;t<T;t++){const M=Math.max(...h),e=h.map(x=>Math.exp(x-M)),Z=e[0]+e[1]+e[2],p=e.map(x=>x/Z);A[t]+=p[2]/R;last=p[2];let u=Math.random(),a=0;while(a<2&&(u-=p[a])>0)a++;const w=q[a]+c+G(),d=w-(base?b:0);b+=(w-b)/(t+1);for(let i=0;i<3;i++)h[i]+=al*d*((i===a)-p[i])}if(last<.1)stuck++}return[A,stuck]}
  function draw(){const[a,s0]=run(0),[b,s1]=run(1),X=t=>50+t/T*420,Y=v=>H-40-v*(H-56);pic.replaceChildren(S('path',{d:`M50 12V${H-40}H474`,class:'axis'}));[0,.5,1].forEach(t=>pic.append(S('text',{x:44,y:Y(t)+4,class:'tick','text-anchor':'end'},t)));[0,500,1000].forEach(t=>pic.append(S('text',{x:X(t),y:H-22,class:'tick','text-anchor':'middle'},t.toLocaleString('en'))));pic.append(S('text',{x:262,y:H-5,class:'tick','text-anchor':'middle'},'steps'));
    const E=[[a,'c-o','co','no baseline'],[b,'c-b','cb','baseline']].map(([L,k,t,s])=>{let d='';for(let i=0;i<T;i+=5)d+=(d?'L':'M')+X(i).toFixed(1)+' '+Y(L[i]).toFixed(1);pic.append(S('path',{d,class:k}));return[Y(L[T-1]),t,s]}).sort((x,y)=>x[0]-y[0]);E[1][0]=Math.max(E[1][0],E[0][0]+17);E.forEach(([y,t,s])=>pic.append(S('text',{x:480,y:y+4,class:'lab '+t},s)));
    m.textContent=`The actions pay ${q.map(x=>neg(x+c,0)).join(', ')} on average. At the end the best one has probability ${a[T-1].toFixed(2)} without a baseline and ${b[T-1].toFixed(2)} with one. Stuck on a wrong action: ${s0} and ${s1} of ${R} runs.`}
  m.textContent='The runs are being computed.';body('d-zero').append(pic,m,slider('Added to every reward',-10,10,1,c,x=>neg(x,0),x=>{c=x;clearTimeout(m.t);m.t=setTimeout(draw,150)}));seen($('#d-zero'),draw);
})();

/* bell curve policy */
(()=>{
  const f=a=>10*Math.exp(-((a-3)**2)/4),al=.02,W=620,H=250,pic=svg(W,H,'Reward curve and policy'),m=say(),G=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());let mu,l,b,n,last;
  // centre and width are both updated from the policy that chose the action
  const one=()=>{const s=Math.exp(l),a=mu+s*G(),r=f(a)+.5*G(),d=r-b,o=[mu,s];mu=o[0]+al*d*(a-o[0]);l=Math.max(Math.log(.1),Math.min(Math.log(3),l+al/2*d*((a-o[0])**2/s/s-1)));last={a,r,b,o};b+=.05*(r-b);n++};
  function draw(){const X=x=>30+(x+3)/10*560,s=Math.exp(l),h=Math.min(150,60/s),Y=v=>H-40-v;pic.replaceChildren(S('path',{d:`M30 ${H-40}H590`,class:'axis'}));[-2,0,2,4,6].forEach(t=>pic.append(S('text',{x:X(t),y:H-20,class:'tick','text-anchor':'middle'},neg(t,0))));pic.append(S('text',{x:310,y:H-3,class:'tick','text-anchor':'middle'},'action'));
    let d='',e='';for(let x=-3;x<=7;x+=.04){d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(f(x)*18).toFixed(1);e+=(e?'L':'M')+X(x).toFixed(1)+' '+Y(h*Math.exp(-((x-mu)**2)/2/s/s)).toFixed(1)}pic.append(S('path',{d,class:'c-truth'}),S('path',{d:e,class:'c-b'}));if(last&&last.a>-3&&last.a<7)pic.append(S('circle',{cx:X(last.a),cy:Y(Math.max(0,last.r)*18),r:6,class:'f-o'}));
    m.textContent=last?`Step ${n.toLocaleString('en')}: action ${neg(last.a,2)}, reward ${neg(last.r,2)}, baseline ${neg(last.b,2)}. ${last.r>last.b?'Better':'Worse'} than usual, so the centre moves ${last.r>last.b?'towards':'away from'} this action. Centre ${neg(last.o[0],2)} → ${neg(mu,2)}, width ${last.o[1].toFixed(3)} → ${s.toFixed(3)}.`:`Centre ${neg(mu,2)}, width ${s.toFixed(2)}. The baseline starts at 0.`}
  const go=k=>()=>{for(let i=0;i<k;i++)one();draw()},reset=()=>{mu=0;l=Math.log(.7);b=0;n=0;last=null;draw()};reset();
  body('d-gauss').append(el('p',{class:'say'},'Dashed: reward. ',el('span',{class:'xt',text:'Blue'}),': policy. ',el('span',{class:'xr',text:'Orange'}),': the last action and its reward.'),pic,row(btn('1 step',go(1)),btn('20 steps',go(20)),btn('500 steps',go(500)),btn('Start over',reset,'btn quiet')),m);
})();

/* REINFORCE on the pole */
(()=>{
  const E=200,K=20,g=.98,sc=s=>[s[0]/2.4,s[1]/2,s[2]/.21,s[3]/2],W=620,H=230,pic=svg(W,H,'Steps balanced over the episodes'),m=say();let al=.05,job=0;
  const agent=base=>({base,w:[0,0,0,0],b:new Float64Array(200)}),env=mkCart();
  function episode(A){let s=sc(env.reset());const X=[];for(;;){const h=s.reduce((t,x,i)=>t+x*A.w[i],0),p=1/(1+Math.exp(-h)),a=+(Math.random()<p);X.push([s,a-p]);const[n,end]=env.step(a);s=sc(n);if(end||X.length>=200)break}let G=0;const T=X.length,D=[0,0,0,0];for(let t=T-1;t>=0;t--){G=1+g*G;const d=G-(A.base?A.b[t]:0);for(let i=0;i<4;i++)D[i]+=d*X[t][1]*X[t][0][i];A.b[t]+=.05*(G-A.b[t])}for(let t=T;t<200;t++)A.b[t]*=.95;for(let i=0;i<4;i++)A.w[i]+=al*D[i];return T}
  function draw(L){const X=e=>50+e/E*420,Y=v=>H-40-v/200*(H-56);pic.replaceChildren(S('path',{d:`M50 12V${H-40}H474`,class:'axis'}));[0,100,200].forEach(t=>pic.append(S('text',{x:44,y:Y(t)+4,class:'tick','text-anchor':'end'},t),S('text',{x:X(t),y:H-22,class:'tick','text-anchor':'middle'},t)));pic.append(S('text',{x:262,y:H-5,class:'tick','text-anchor':'middle'},'episodes'));
    const Z=[[L[0],'c-o','co','no baseline'],[L[1],'c-b','cb','baseline']].filter(z=>z[0].length>9).map(([l,k,t,s])=>{const sm=l.map((_,i)=>{const q=l.slice(Math.max(0,i-9),i+1);return q.reduce((a,b)=>a+b)/q.length});pic.append(S('path',{d:'M'+sm.map((v,i)=>X(i+1).toFixed(1)+' '+Y(v).toFixed(1)).join('L'),class:k}));return[Y(sm[sm.length-1]),t,s,l.length]}).sort((a,b)=>a[0]-b[0]);if(Z[1])Z[1][0]=Math.max(Z[1][0],Z[0][0]+17);Z.forEach(([y,t,s,n])=>pic.append(S('text',{x:X(n)+8,y:y+4,class:'lab '+t},s)))}
  function run(){const id=++job,P=[0,1].map(b=>Array.from({length:K},()=>agent(b))),L=[[],[]];const block=()=>{if(id!==job)return;for(let e=0;e<10;e++)P.forEach((Q,i)=>L[i].push(Q.reduce((t,A)=>t+episode(A),0)/K));draw(L);const n=L[0].length,end=i=>{const q=L[i].slice(-20);return Math.round(q.reduce((a,b)=>a+b)/q.length)};if(n<E){m.textContent=`${n} of ${E} episodes.`;setTimeout(block,0)}else m.textContent=`In the last 20 episodes the pole stayed up for ${end(0)} steps without a baseline and ${end(1)} with one.`};block()}
  draw([[],[]]);m.textContent='No run yet.';body('d-pg').append(pic,row(btn('Train 20 agents of each kind',run)),m,slider('Step size',.01,.1,.01,al,x=>x.toFixed(2),x=>{al=x}));
})();
