/* step size */
(()=>{
  let a=.1,drift=true,q,r;const W=620,H=230,pic=svg(W,H,'Estimates of one arm over 200 pulls'),m=say(),n=200;
  function make(){let x=0;q=[];r=[];for(let i=0;i<n;i++){if(drift){x+=.12*gauss();if(i===100)x+=x>0?-2:2}q.push(x);r.push(x+.7*gauss())}}
  function draw(){const X=i=>34+i*(W-44)/n,lo=Math.min(...r)-.2,hi=Math.max(...r)+.2,Y=v=>H-22-(v-lo)/(hi-lo)*(H-34);let s=0,c=0,e1=0,e2=0;const A=[],C=[];
    for(let i=0;i<n;i++){s+=(r[i]-s)/(i+1);c+=a*(r[i]-c);A.push(s);C.push(c);if(i>=20){e1+=Math.abs(s-q[i]);e2+=Math.abs(c-q[i])}}
    const P=z=>'M'+z.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L');
    pic.replaceChildren(S('path',{d:`M34 8V${H-22}H${W-10}`,class:'axis'}));for(let v=Math.ceil(lo);v<=hi;v+=hi-lo>7?2:1)pic.append(S('text',{x:27,y:Y(v)+4,class:'tick','text-anchor':'end'},neg(v,0)));
    [50,100,150,200].forEach(i=>pic.append(S('text',{x:X(i),y:H-6,class:'tick','text-anchor':i===200?'end':'middle'},i)));
    r.forEach((v,i)=>pic.append(S('circle',{cx:X(i),cy:Y(v),r:1.7,class:'ghost'})));
    pic.append(S('path',{d:P(q),class:'c-truth'}),S('path',{d:P(A),class:'c-b'}),S('path',{d:P(C),class:'c-o'}));
    m.textContent=`Average distance from the true value after pull 20: sample average ${(e1/(n-20)).toFixed(2)}, constant step size ${(e2/(n-20)).toFixed(2)}.`}
  const mode=el('div',{class:'seg',role:'group','aria-label':'True value'});[['Drifting',true],['Fixed',false]].forEach(([t,v])=>{const b=btn(t,()=>{drift=v;$$('button',mode).forEach(z=>z.setAttribute('aria-pressed',z===b));make();draw()},'');b.setAttribute('aria-pressed',v===drift);mode.append(b)});
  make();draw();body('d-step').append(el('div',{class:'legend'},el('span',{class:'k-truth',text:'true value'}),el('span',{class:'k-b',text:'sample average'}),el('span',{class:'k-o',text:'constant step size'}),el('span',{class:'k-dot',text:'rewards'})),pic,slider('Step size',.01,1,.01,a,x=>x.toFixed(2),x=>{a=x;draw()}),row(mode,btn('New rewards',()=>{make();draw()})),m);
})();

/* greedy lock-in */
(()=>{
  const M=200,p=[.8,.6];let eps=0,Q,N,t=0,run=0;const pic=svg(620,214,'Two hundred learners'),m=say(),dots=[];
  for(let i=0;i<M;i++){const c=S('circle',{cx:18+(i%25)*24.3,cy:16+Math.floor(i/25)*25,r:8});dots.push(c);pic.append(c)}
  const best=i=>Q[i][0]===Q[i][1]?-1:Q[i][0]>Q[i][1]?0:1;
  function reset(){run++;Q=Array.from({length:M},()=>[0,0]);N=Array.from({length:M},()=>[0,0]);t=0;show()}
  function step(){for(let i=0;i<M;i++){const a=Math.random()<eps?Math.floor(Math.random()*2):pick(Q[i]);N[i][a]++;Q[i][a]+=((Math.random()<p[a]?1:0)-Q[i][a])/N[i][a]}t++}
  function show(){let g=0,b=0;dots.forEach((d,i)=>{const k=best(i);g+=k===0;b+=k===1;d.setAttribute('class',k<0?'ghost':k?'f-o':'f-b')});m.textContent=t?`After ${t} pulls each: ${g} learners prefer the better arm, ${b} prefer the worse one`+(M-g-b?`, ${M-g-b} are undecided.`:'.'):'No learner has pulled an arm yet.'}
  function go(){reset();const id=run;const f=()=>{if(id!==run)return;const k=t<20?1:t<100?4:25;for(let i=0;i<k&&t<1000;i++)step();show();if(t<1000)setTimeout(f,t<20?110:45)};
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){while(t<1000)step();show()}else f()}
  reset();body('d-lock').append(el('div',{class:'legend'},el('span',{class:'k-fb',text:'prefers arm 1 (pays 0.8)'}),el('span',{class:'k-fo',text:'prefers arm 2 (pays 0.6)'})),pic,slider('Exploration probability',0,.5,.01,0,x=>x.toFixed(2),x=>{eps=x}),row(btn('Run 1,000 pulls',go)),m);
})();

/* probabilities */
(()=>{
  const q=[2,1,-1];let e=.1,tau=1;const pic=svg(620,210,'Action probabilities under two rules'),m=say();
  function draw(){const g=q.filter(x=>x===Math.max(...q)).length,E=q.map(x=>e/3+(x===Math.max(...q)?(1-e)/g:0)),mx=Math.max(...q),z=q.map(x=>Math.exp((x-mx)/tau)),Z=z.reduce((a,b)=>a+b),P=z.map(x=>x/Z);pic.replaceChildren();
    [['Epsilon-greedy',E,20],['Softmax',P,335]].forEach(([t,v,x0])=>{pic.append(S('text',{x:x0,y:16,class:'lab strong'},t),S('line',{x1:x0,x2:x0+265,y1:180,y2:180,class:'axis'}));v.forEach((p,i)=>{const x=x0+16+i*86,h=130*p;pic.append(S('rect',{x,y:180-h,width:60,height:Math.max(h,.8),class:q[i]===mx?'f-b':'f-o'}),S('text',{x:x+30,y:172-h,class:'lab num','text-anchor':'middle'},p.toFixed(3)),S('text',{x:x+30,y:199,class:'tick','text-anchor':'middle'},`arm ${i+1}`))})});
    m.textContent=g>1?`${g} arms tie for the highest estimate, so they share the greedy part.`:''}
  draw();body('d-prob').append(el('div',{class:'legend'},el('span',{class:'k-fb',text:'greedy arm'}),el('span',{class:'k-fo',text:'other arms'})),pic,...q.map((v,i)=>slider(`Estimate, arm ${i+1}`,-3,5,.1,v,x=>neg(x,1),x=>{q[i]=x;draw()})),slider('Exploration probability',0,1,.01,e,x=>x.toFixed(2),x=>{e=x;draw()}),
    slider('Temperature',-1,1,.02,0,x=>(10**x).toFixed(10**x<1?2:1),x=>{tau=10**x;draw()}),m);
})();

/* testbed race */
const RACE=(()=>{
  const K=10,T=1000;
  function block(m,runs,out){const Q=new Float64Array(K),N=new Float64Array(K),q=new Float64Array(K),z=new Float64Array(K),lnT=RACE_LN;
    for(let r=0;r<runs;r++){let b=0;for(let a=0;a<K;a++){q[a]=gauss();if(q[a]>q[b])b=a;Q[a]=m.q0||0;N[a]=0}
      for(let t=0;t<T;t++){let a;if(m.kind==='eps')a=Math.random()<m.p?Math.floor(Math.random()*K):pick(Q);
        else if(m.kind==='ucb'){for(let i=0;i<K;i++)z[i]=N[i]?Q[i]+m.p*Math.sqrt(lnT[t]/N[i]):Infinity;a=pick(z)}
        else{let mx=-Infinity,s=0;for(let i=0;i<K;i++)if(Q[i]>mx)mx=Q[i];for(let i=0;i<K;i++)s+=z[i]=Math.exp((Q[i]-mx)/m.p);let u=Math.random()*s;a=0;while(a<K-1&&(u-=z[a])>=0)a++}
        const rw=q[a]+gauss();N[a]++;Q[a]+=(m.al||1/N[a])*(rw-Q[a]);out.r[t]+=rw;out.o[t]+=a===b;out.g[t]+=q[b]-q[a]}}}
  const RACE_LN=Float64Array.from({length:T},(_,t)=>Math.log(t+1));
  return{T,blank:()=>({r:new Float64Array(T),o:new Float64Array(T),g:new Float64Array(T),n:0}),block}})();
(()=>{
  const root=body('d-race'),T=RACE.T,R=2000;
  const M=[{id:'g',name:'Greedy',kind:'eps',p:0,c:'s3',on:1},{id:'e1',name:'Epsilon-greedy, 0.1',kind:'eps',p:.1,c:'s1',on:1},{id:'e2',name:'Epsilon-greedy, 0.01',kind:'eps',p:.01,c:'s2',on:1},{id:'u',name:'Upper confidence',kind:'ucb',p:2,c:'s4',on:1},{id:'s',name:'Softmax',kind:'soft',p:.25,c:'s5',on:0},{id:'o',name:'Optimistic greedy',kind:'eps',p:0,q0:5,al:.1,c:'s6',on:0}];
  let view='r',job=0,last=0;const W=760,H=330,pic=svg(W,H,'Learning curves of the bandit methods'),m=say();
  function smooth(y){const w=4,o=[];for(let i=0;i<T;i++){if(i<14){o.push(y[i]);continue}let s=0,n=0;for(let j=Math.max(14,i-w);j<=Math.min(T-1,i+w);j++){s+=y[j];n++}o.push(s/n)}return o}
  function draw(){const L=46,Rr=W-150,B=H-46,top=12,on=M.filter(x=>x.on&&x.d&&x.d.n);let cum=on.map(x=>{const y=x.d[view];if(view!=='g')return smooth(Array.from(y,v=>v/x.d.n*(view==='o'?100:1)));let s=0;return Array.from(y,v=>s+=v/x.d.n)});
    const hi=view==='r'?1.6:view==='o'?100:Math.max(100,...cum.map(c=>c[T-1]))*1.05,X=t=>L+t*(Rr-L)/T,Y=v=>B-Math.max(0,v)/hi*(B-top);pic.replaceChildren();
    const ticks=view==='r'?[0,.4,.8,1.2,1.6]:view==='o'?[0,25,50,75,100]:(()=>{const st=hi>400?200:hi>160?100:50,a=[];for(let v=0;v<=hi;v+=st)a.push(v);return a})();
    ticks.forEach(v=>pic.append(S('line',{x1:L,x2:Rr,y1:Y(v),y2:Y(v),class:v?'grid':'axis'}),S('text',{x:L-8,y:Y(v)+4,class:'tick','text-anchor':'end'},view==='o'?v+'%':view==='r'?v.toFixed(1):v)));
    [0,250,500,750,1000].forEach(t=>pic.append(S('text',{x:X(t),y:B+18,class:'tick','text-anchor':'middle'},t)));pic.append(S('text',{x:(L+Rr)/2,y:H-10,class:'tick','text-anchor':'middle'},'steps'));
    if(view==='r')pic.append(S('line',{x1:L,x2:Rr,y1:Y(1.54),y2:Y(1.54),class:'best-line'}),S('text',{x:L+8,y:Y(1.54)+15,class:'tick'},'best possible'));
    const ends=on.map((x,i)=>({x,y:Y(cum[i].slice(-60).reduce((a,b)=>a+b)/60)})).sort((a,b)=>a.y-b.y);if(view==='g')ends.forEach(e=>{e.y=Y(cum[on.indexOf(e.x)][T-1])}),ends.sort((a,b)=>a.y-b.y);
    for(let k=1;k<ends.length;k++)if(ends[k].y-ends[k-1].y<16)ends[k].y=ends[k-1].y+16;const ov=ends.length?ends[ends.length-1].y-B:0;if(ov>0)ends.forEach(e=>e.y-=ov);
    on.forEach((x,i)=>pic.append(S('path',{d:'M'+cum[i].map((v,t)=>X(t+1).toFixed(1)+' '+Y(v).toFixed(1)).join('L'),class:'line '+x.c})));
    ends.forEach(e=>pic.append(S('text',{x:Rr+8,y:e.y+4,class:'lab t-'+e.x.c},e.x.name)))}
  function go(){const id=++job;const q=M.filter(x=>x.on&&(!x.d||x.d.n<R));if(!q.length){m.textContent='';draw();return}
    const f=()=>{if(id!==job)return;const x=q.find(z=>!z.d||z.d.n<R);if(!x){m.textContent=`Averages over ${R.toLocaleString('en')} random bandits.`;draw();return}
      x.d=x.d||RACE.blank();const t0=performance.now();while(x.d.n<R&&performance.now()-t0<10){RACE.block(x,2,x.d);x.d.n+=2}m.textContent=`Simulating ${x.name.toLowerCase()}: ${x.d.n} of ${R} bandits`;if(performance.now()-last>400||x.d.n>=R){draw();last=performance.now()}setTimeout(f,6)};f()}
  const checks=el('div',{class:'checks'},...M.map(x=>{const i=el('input',{type:'checkbox',id:'m-'+x.id});i.checked=!!x.on;i.addEventListener('change',()=>{x.on=i.checked;go()});return el('label',{for:'m-'+x.id,class:'t-'+x.c},i,el('span',{text:x.name}))}));
  const seg=el('div',{class:'seg',role:'group','aria-label':'What to measure'});[['Average reward','r'],['Best arm chosen','o'],['Total regret','g']].forEach(([t,v])=>{const b=btn(t,()=>{view=v;$$('button',seg).forEach(z=>z.setAttribute('aria-pressed',z===b));draw()},'');b.setAttribute('aria-pressed',v===view);seg.append(b)});
  let tm;const redo=(x,v)=>{x.p=v;x.d=null;clearTimeout(tm);tm=setTimeout(()=>{if(!x.on){x.on=1;$('#m-'+x.id).checked=true}go()},250)};
  root.append(row(seg),el('div',{class:'scroll'},pic),checks,slider('Upper-confidence constant',0,5,.1,2,x=>x.toFixed(1),v=>redo(M[3],v)),slider('Softmax temperature',.05,2,.05,.25,x=>x.toFixed(2),v=>redo(M[4],v)),m);
  draw();seen(root,go);
})();

/* UCB bars */
(()=>{
  const mu=[1.7,2.2,2.6,2.8];let Q,N,c=Math.SQRT2,last;const pic=svg(620,212,'Estimate plus bonus for four arms'),m=say();
  const init=()=>{Q=[1.4,1.9,2.7,2.5];N=[1,1,2,2];last=''};
  const score=()=>{const t=N.reduce((a,b)=>a+b);return Q.map((q,i)=>[q,c*Math.sqrt(Math.log(t)/N[i])])};
  function draw(){const s=score(),tot=s.map(x=>x[0]+x[1]),k=tot.indexOf(Math.max(...tot)),X=v=>64+Math.max(0,v)*58;pic.replaceChildren();
    s.forEach(([q,b],i)=>{const y=14+i*50;if(i===k)pic.append(S('rect',{x:0,y:y-10,width:620,height:46,class:'hl'}));pic.append(S('text',{x:8,y:y+11,class:'lab strong'},`Arm ${i+1}`),S('text',{x:8,y:y+29,class:'tick'},`${N[i]} pull${N[i]>1?'s':''}`),S('rect',{x:X(0),y,width:X(q)-X(0),height:24,class:'f-b'}),S('rect',{x:X(q)+2,y,width:Math.max(0,X(q+b)-X(q)-2),height:24,class:'f-o'}),
      S('text',{x:Math.min(612,X(q+b)+8),y:y+17,class:'lab num','text-anchor':X(q+b)>510?'end':'start'},X(q+b)>510?'':`${q.toFixed(2)} + ${b.toFixed(3)} = ${(q+b).toFixed(3)}`))});
    m.textContent=`${last}Arm ${k+1} has the highest score and is played next.`;return k}
  const play=()=>{const s=score().map(x=>x[0]+x[1]),k=s.indexOf(Math.max(...s)),r=Math.max(0,mu[k]+.6*gauss());N[k]++;Q[k]+=(r-Q[k])/N[k];last=`Arm ${k+1} paid ${r.toFixed(2)}. `};
  init();draw();body('d-ucb').append(el('div',{class:'legend'},el('span',{class:'k-fb',text:'estimate'}),el('span',{class:'k-fo',text:'bonus for uncertainty'})),pic,slider('Constant (c)',0,3,.01,1.41,x=>x.toFixed(2),x=>{c=Math.abs(x-1.41)<.005?Math.SQRT2:x;draw()}),
    row(btn('Play the chosen arm',()=>{play();draw()}),btn('Play 50 times',()=>{for(let i=0;i<50;i++)play();last=`Played 50 times. `;draw()}),btn('Start over',()=>{init();draw()},'btn quiet')),m);
})();

/* context */
(()=>{
  let p=.7;const pic=svg(620,132,'Expected reward with and without context'),m=say();
  function draw(){const a1=10*p+90*(1-p),a2=20*p+80*(1-p),w=20*p+90*(1-p),X=v=>210+v*4;pic.replaceChildren();
    [['always action 1',a1,'f-g0'],['always action 2',a2,'f-g0'],['choose by context',w,'f-b']].forEach(([t,v,k],i)=>{const y=10+i*40;pic.append(S('text',{x:198,y:y+18,class:'lab','text-anchor':'end'},t),S('rect',{x:210,y,width:X(v)-210,height:26,class:k}),S('text',{x:X(v)+8,y:y+18,class:'lab num'},v.toFixed(1)))});
    const g=w-Math.max(a1,a2);m.textContent=g<.05?'There is only one case, so context adds nothing.':`Seeing the case is worth ${g.toFixed(1)} per step.`}
  draw();body('d-ctx').append(pic,slider('Share of case A',0,1,.01,p,x=>Math.round(x*100)+'%',x=>{p=x;draw()}),m);
})();

