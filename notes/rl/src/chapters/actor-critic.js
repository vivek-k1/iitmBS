/* the maze: tabular softmax actor, tabular critic. One-step actor-critic or REINFORCE with the critic as baseline. */
const MZ=(()=>{const R=6,C=8,start=32,goal=15,wall=new Set([10,18,26,37,6,14,22]),D=[[-1,0],[0,1],[1,0],[0,-1]],g=.97,G=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
  function agent(al,be,noise){const H=new Float64Array(R*C*4),V=new Float64Array(R*C),pi=s=>{const h=[0,1,2,3].map(a=>H[s*4+a]),M=Math.max(...h),e=h.map(x=>Math.exp(x-M)),z=e[0]+e[1]+e[2]+e[3];return e.map(x=>x/z)},push=(s,a,d,p)=>{for(let b=0;b<4;b++)H[s*4+b]+=al*d*((b===a)-p[b])};
    const act=s=>{const p=pi(s);let u=Math.random(),a=0;while(a<3&&(u-=p[a])>0)a++;const r=Math.floor(s/C)+D[a][0],c=s%C+D[a][1];let t=r*C+c;if(r<0||r>=R||c<0||c>=C||wall.has(t))t=s;return[a,t,-1+(noise?noise*G():0),p]};
    const step=s=>{const[a,t,w,p]=act(s),o=V[s],n=t===goal?0:V[t],d=w+g*n-o;V[s]+=be*d;push(s,a,d,p);return{a,t,w,p:p[a],q:pi(s)[a],o,n,d,v:V[s]}};
    const ac=()=>{let s=start,k=0;while(s!==goal&&k<500){s=step(s).t;k++}return k};
    const mc=()=>{let s=start;const L=[];while(s!==goal&&L.length<500){const[a,t,w,p]=act(s);L.push([s,a,w,p]);s=t}let q=0;const X=[];for(let i=L.length-1;i>=0;i--)X[i]=q=L[i][2]+g*q;L.forEach(([x,a,,p],i)=>{const d=X[i]-V[x];V[x]+=be*d;push(x,a,d,p)});return L.length};
    return{V,pi,step,ac,mc}}
  return{R,C,start,goal,wall,D,g,agent}})();

(()=>{
  const Z=52,pic=svg(MZ.C*Z+8,MZ.R*Z+8,'Values of the critic and favourite actions of the actor'),m=say(),N=['up','right','down','left'];pic.style.maxWidth='560px';let A,s,n,k,seen2;
  function draw(){pic.replaceChildren();for(let i=0;i<MZ.R*MZ.C;i++){const x=4+(i%MZ.C)*Z,y=4+Math.floor(i/MZ.C)*Z,w=MZ.wall.has(i);pic.append(S('rect',{x,y,width:Z,height:Z,class:i===MZ.goal?'gg':w?'f-m':'g0'}));if(i===MZ.goal){pic.append(S('text',{x:x+Z/2,y:y+Z/2+5,class:'lab strong','text-anchor':'middle'},'goal'));continue}if(w||!seen2.has(i))continue;const p=A.pi(i),M=Math.max(...p),a=p.indexOf(M),[dy,dx]=MZ.D[a],cy=y+18,cx=x+Z/2;if(M>.2501)pic.append(S('path',{d:`M${cx-dx*11} ${cy-dy*10}L${cx+dx*13} ${cy+dy*12}`,class:'ln-b',opacity:Math.min(1,.15+(M-.25)*1.15).toFixed(2),'marker-end':'url(#ahb)'}));pic.append(S('text',{x:cx,y:y+Z-6,class:'tick','text-anchor':'middle'},neg(A.V[i],1)))}
    pic.append(S('circle',{cx:4+(s%MZ.C)*Z+Z-10,cy:4+Math.floor(s/MZ.C)*Z+10,r:6,class:'f-o'}))}
  const f=x=>neg(x,2),one=()=>{seen2.add(s);const r=A.step(s);s=r.t;k++;const end=s===MZ.goal;if(end){n++;s=MZ.start}return[r,end]};
  function step(){const[r,end]=one();draw();m.textContent=`It went ${N[r.a]}. TD error: −1 + 0.97 × ${r.n<0?'('+f(r.n)+')':f(r.n)} − ${r.o<0?'('+f(r.o)+')':f(r.o)} = ${f(r.d)}. ${r.d>0?'Better':'Worse'} than expected: the value goes from ${f(r.o)} to ${f(r.v)}, and the probability of this action from ${r.p.toFixed(2)} to ${r.q.toFixed(2)}.${end?' The goal is reached, a new episode starts.':''}`}
  const eps=c=>()=>{const t=n+c,a=k;let g=0;while(n<t&&g++<2e5)one();draw();m.textContent=`${n} episode${n>1?'s':''} so far. The last ${c>1?c+' took '+Math.round((k-a)/c)+' steps on average':'one took '+(k-a)+' steps'}.`};
  const reset=()=>{A=MZ.agent(.2,.3,0);s=MZ.start;n=k=0;seen2=new Set();draw();m.textContent='The orange dot is the agent. All values start at 0.'};reset();
  body('d-watch').append(pic,row(btn('1 step',step),btn('1 episode',eps(1)),btn('20 episodes',eps(20)),btn('Start over',reset,'btn quiet')),m);
})();

(()=>{
  const E=200,K=20,al=[[.02,.2],[.02,.2],[.01,.1],[.01,.1]],W=620,H=236,pic=svg(W,H,'Steps per episode'),m=say(),top=150;let z=1,job=0;
  function draw(L){const X=e=>50+e/E*410,Y=v=>H-40-Math.min(v,top)/top*(H-56);pic.replaceChildren(S('path',{d:`M50 12V${H-40}H464`,class:'axis'}));[0,75,150].forEach(t=>pic.append(S('text',{x:44,y:Y(t)+4,class:'tick','text-anchor':'end'},t)));[0,100,200].forEach(t=>pic.append(S('text',{x:X(t),y:H-22,class:'tick','text-anchor':'middle'},t)));pic.append(S('text',{x:255,y:H-5,class:'tick','text-anchor':'middle'},'episodes'));
    const Q=[[L[0],'c-o','co','REINFORCE'],[L[1],'c-b','cb','actor-critic']].filter(q=>q[0].length>4).map(([l,k,t,s])=>{pic.append(S('path',{d:'M'+l.map((_,i)=>{const q=l.slice(Math.max(0,i-4),i+1);return X(i+1).toFixed(1)+' '+Y(q.reduce((a,b)=>a+b)/q.length).toFixed(1)}).join('L'),class:k}));const q=l.slice(-5);return[Y(q.reduce((a,b)=>a+b)/q.length),t,s,l.length]}).sort((a,b)=>a[0]-b[0]);if(Q[1]&&Q[1][0]-Q[0][0]<17)Q[0][0]=Q[1][0]-17;Q.forEach(([y,t,s,n])=>pic.append(S('text',{x:X(n)+8,y:y+2,class:'lab '+t},s)))}
  function run(){const id=++job,P=[0,1].map(i=>Array.from({length:K},()=>MZ.agent(al[z][i],.3,z))),L=[[],[]],av=l=>Math.round(l.reduce((a,b)=>a+b)/l.length);const block=()=>{if(id!==job)return;for(let e=0;e<10;e++){L[0].push(P[0].reduce((t,A)=>t+A.mc(),0)/K);L[1].push(P[1].reduce((t,A)=>t+A.ac(),0)/K)}draw(L);if(L[0].length<E){m.textContent=`${L[0].length} of ${E} episodes.`;setTimeout(block,0)}else m.textContent=`Steps per episode over all ${E} episodes: REINFORCE ${av(L[0])}, actor-critic ${av(L[1])}. In the last 20: ${av(L[0].slice(-20))} and ${av(L[1].slice(-20))}. The chart cuts off everything above ${top}.`};block()}
  draw([[],[]]);m.textContent='No run yet.';body('d-wait').append(pic,row(btn('Train 20 agents of each kind',run)),m,slider('Noise of the rewards',0,3,1,z,x=>x.toFixed(0),x=>{z=x}));
})();

/* deterministic policy gradient in one state */
(()=>{
  const q=a=>3*Math.exp(-((a-1)**2))+5*Math.exp(-((a-4.5)**2)/1.5),d=a=>(q(a+1e-4)-q(a-1e-4))/2e-4,W=620,H=240,pic=svg(W,H,'Value of every action'),m=say();let a=2.9,n=0,tr=[];
  function draw(){const X=x=>40+(x+1)/8*540,Y=v=>H-40-v/5.6*(H-56),sl=d(a);pic.replaceChildren(S('path',{d:`M40 ${H-40}H580`,class:'axis'}));[0,2,4,6].forEach(t=>pic.append(S('text',{x:X(t),y:H-20,class:'tick','text-anchor':'middle'},t)));pic.append(S('text',{x:310,y:H-3,class:'tick','text-anchor':'middle'},'action'));let p='';for(let x=-1;x<=7;x+=.04)p+=(p?'L':'M')+X(x).toFixed(1)+' '+Y(q(x)).toFixed(1);pic.append(S('path',{d:p,class:'c-truth'}));
    const u=.55;pic.append(S('path',{d:`M${X(a-u)} ${Y(q(a)-u*sl)}L${X(a+u)} ${Y(q(a)+u*sl)}`,class:'c-o'}));tr.forEach(x=>pic.append(S('circle',{cx:X(x),cy:Y(q(x)),r:3.5,class:'f-b',opacity:.35})));pic.append(S('circle',{cx:X(a),cy:Y(q(a)),r:8,class:'f-b'}));
    m.textContent=`Action ${neg(a,2)}, value ${q(a).toFixed(2)}, slope ${neg(sl,2)}. `+(Math.abs(sl)<.03?(q(a)<.2?'It is flat here, so the actor hardly moves.':Math.abs(a-4.5)<.2?'This is the best action.':Math.abs(a-1)<.2?'This is a top, but not the highest one.':'It is flat here, so the actor hardly moves.'):`The actor moves to the ${sl>0?'right':'left'}.`)}
  const go=k=>()=>{for(let i=0;i<k;i++){tr.push(a);a+=.05*d(a)}tr=tr.slice(-60);draw()};draw();
  body('d-climb').append(pic,row(btn('1 step',go(1)),btn('20 steps',go(20))),m,slider('Starting action',-1,7,.1,a,x=>neg(x,1),x=>{a=x;tr=[];draw()}));
})();

/* the clipped objective */
(()=>{
  let r=1,A=1;const e=.2,W=460,H=240,pic=svg(W,H,'Clipped objective for one sample'),m=say(),clip=x=>Math.max(1-e,Math.min(1+e,x)),f=x=>Math.min(x*A,clip(x)*A);
  function draw(){const X=x=>40+(x-.4)/1.2*400,Y=v=>110-v*55;pic.replaceChildren(S('path',{d:'M40 110H444',class:'axis'}));[.5,.8,1,1.2,1.5].forEach(t=>pic.append(S('text',{x:X(t),y:H-20,class:'tick','text-anchor':'middle'},t)));[.8,1.2].forEach(t=>pic.append(S('line',{x1:X(t),x2:X(t),y1:14,y2:H-36,class:'axis',opacity:.4})));pic.append(S('text',{x:240,y:H-3,class:'tick','text-anchor':'middle'},'new / old probability'));
    pic.append(S('path',{d:`M${X(.4)} ${Y(.4*A)}L${X(1.6)} ${Y(1.6*A)}`,class:'c-truth',opacity:.5}));let p='';[.4,.8,1.2,1.6].forEach(x=>p+=(p?'L':'M')+X(x)+' '+Y(f(x)));pic.append(S('path',{d:p,class:'c-b'}),S('circle',{cx:X(r),cy:Y(f(r)),r:8,class:'f-o'}));
    const flat=A>0?r>1+e+1e-9:r<1-e-1e-9;m.textContent=`Ratio ${r.toFixed(2)}, advantage ${A>0?'+1':'−1'}. Without clipping: ${neg(r*A,2)}. With clipping: ${neg(f(r),2)}. `+(flat?`The line is flat: this sample no longer pushes the action ${A>0?'up':'down'}.`:`The push is still there: make this action ${A>0?'more':'less'} likely.`)}
  draw();body('d-clip').append(row(choice('Advantage',[['Good action',1],['Bad action',-1]],1,v=>{A=v;draw()})),el('p',{class:'say'},el('span',{class:'xt',text:'Blue'}),': with clipping. Dashed: without.'),pic,m,slider('New / old probability',.4,1.6,.05,r,x=>x.toFixed(2),x=>{r=x;draw()}));
})();

/* several passes over the same samples */
(()=>{
  const q=[1,1.5,2],Ks=[1,3,10,30,100],R=200,N=20,e=.2,W=620,H=236,pic=svg(W,H,'Average reward after learning'),m=say(),G=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());let al=1;
  function run(K,clip){let sum=0,bad=0;for(let t=0;t<R;t++){const h=[0,0,0],P=()=>{const M=Math.max(h[0],h[1],h[2]),a=Math.exp(h[0]-M),b=Math.exp(h[1]-M),c=Math.exp(h[2]-M),z=a+b+c;return[a/z,b/z,c/z]};for(let r=0;r<20;r++){const o=P(),A=[],V=[];let s=0;for(let i=0;i<N;i++){let u=Math.random(),a=0;while(a<2&&(u-=o[a])>0)a++;A.push(a);V.push(q[a]+G());s+=V[i]/N}for(let k=0;k<K;k++){const p=P(),g=[0,0,0];for(let i=0;i<N;i++){const a=A[i],d=V[i]-s,w=p[a]/o[a];if(clip&&(d>0&&w>1+e||d<0&&w<1-e))continue;for(let j=0;j<3;j++)g[j]+=d*w*((j===a)-p[j])/N}for(let j=0;j<3;j++)h[j]+=al*g[j]}}const p=P(),v=p[0]*q[0]+p[1]*q[1]+p[2]*q[2];sum+=v/R;if(v<1.6)bad++}return[sum,bad]}
  function draw(){const X=i=>70+i*96,Y=v=>H-42-(Math.max(1.4,v)-1.4)/.6*(H-60);pic.replaceChildren(S('path',{d:`M50 12V${H-42}H474`,class:'axis'}));[1.4,1.6,1.8,2].forEach(t=>pic.append(S('text',{x:44,y:Y(t)+4,class:'tick','text-anchor':'end'},t.toFixed(1))));Ks.forEach((k,i)=>pic.append(S('text',{x:X(i),y:H-24,class:'tick','text-anchor':'middle'},k)));pic.append(S('text',{x:262,y:H-5,class:'tick','text-anchor':'middle'},'passes over the same data'));
    const Z=[[0,'c-o','co','f-o','no clipping'],[1,'c-b','cb','f-b','clipping']].map(([c,k,t,f,s])=>{const L=Ks.map(K=>run(K,c));pic.append(S('path',{d:'M'+L.map((v,i)=>X(i)+' '+Y(v[0]).toFixed(1)).join('L'),class:k}));L.forEach((v,i)=>pic.append(S('circle',{cx:X(i),cy:Y(v[0]),r:5,class:f})));return[Y(L[4][0]),t,s,L]}),y=[Z[0][0],Z[1][0]];if(Math.abs(y[0]-y[1])<17){const c=(y[0]+y[1])/2,u=y[0]<y[1]?-1:1;y[0]=c+u*9;y[1]=c-u*9}Z.forEach((z,i)=>pic.append(S('text',{x:478,y:y[i]+4,class:'lab '+z[1]},z[2])));
    const a=Z[0][3],b=Z[1][3];m.textContent=`The best possible reward is 2. After one pass per batch: ${a[0][0].toFixed(2)} and ${b[0][0].toFixed(2)}. After 100 passes: ${a[4][0].toFixed(2)} without clipping, ${b[4][0].toFixed(2)} with it. Ended far from the best action: ${a[4][1]} and ${b[4][1]} of ${R} runs.`}
  m.textContent='The runs are being computed.';body('d-reuse').append(pic,m,slider('Step size',.2,1.4,.2,al,x=>x.toFixed(1),x=>{al=x;clearTimeout(m.t);m.t=setTimeout(draw,150)}));seen($('#d-reuse'),draw);
})();
