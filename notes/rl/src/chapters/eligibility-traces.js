/* n-step TD on a random walk with 19 states */
(()=>{
  const K=[1,2,4,8,16,32,64],best=[.344,.273,.261,.275,.307,.362,.419],R=200,E=10;let al=.4;const W=620,H=236,pic=svg(W,H,'Average error for each number of steps'),m=say(),buf=new Int8Array(200000);
  function err(n){let tot=0;for(let r=0;r<R;r++){const V=new Float64Array(21);for(let e=0;e<E;e++){let s=10,T=1e9,z=0;buf[0]=s;for(let t=0;;t++){if(t<T){s+=Math.random()<.5?-1:1;buf[t+1]=s;if(s===0||s===20){T=t+1;z=s?1:-1}}const u=t-n+1;if(u>=0){const G=u+n<T?V[buf[u+n]]:z;V[buf[u]]+=al*(G-V[buf[u]])}if(u===T-1)break}let q=0;for(let i=1;i<20;i++)q+=(V[i]-(i-10)/10)**2;tot+=Math.sqrt(q/19)}}return tot/R/E}
  function draw(){const v=K.map(err),X=i=>60+i*66,hi=1,Y=x=>H-42-Math.min(x,hi)/hi*(H-60);pic.replaceChildren(S('path',{d:`M44 12V${H-42}H474`,class:'axis'}));[0,.5,1].forEach(t=>pic.append(S('text',{x:38,y:Y(t)+4,class:'tick','text-anchor':'end'},t)));K.forEach((k,i)=>pic.append(S('text',{x:X(i),y:H-24,class:'tick','text-anchor':'middle'},k)));pic.append(S('text',{x:259,y:H-6,class:'tick','text-anchor':'middle'},'steps'));
    const path=(L,c)=>S('path',{d:'M'+L.map((x,i)=>X(i)+' '+Y(x).toFixed(1)).join('L'),class:c});pic.append(path(best,'c-truth'),path(v,'c-b'));v.forEach((x,i)=>pic.append(S('circle',{cx:X(i),cy:Y(x),r:5,class:'f-b'})));let a=Y(v[6]),b=Y(best[6]);if(Math.abs(a-b)<17)a<b?a=b-17:a=b+17;pic.append(S('text',{x:474,y:a+4,class:'lab cb'},'this step size'),S('text',{x:474,y:b+4,class:'lab'},'best step size'));
    const i=v.indexOf(Math.min(...v));m.textContent=`With step size ${al.toFixed(2)}, ${K[i]===1?'one step is':K[i]+' steps are'} best, with an average error of ${v[i].toFixed(2)}. One step: ${v[0].toFixed(2)}. 64 steps: ${v[6].toFixed(2)}. The dashed line gives every number of steps its own best step size.`}
  m.textContent='The runs are being computed.';body('d-nsteps').append(pic,m,slider('Step size',.05,1,.05,al,x=>x.toFixed(2),x=>{al=x;clearTimeout(m.t);m.t=setTimeout(draw,120)}));seen($('#d-nsteps'),draw);
})();

/* weights of the lambda return */
(()=>{
  let L=.5,N=6;const W=460,H=230,pic=svg(W,H,'Weight of every return'),m=say();
  function draw(){const w=Array.from({length:N},(_,i)=>i===N-1?L**i:(1-L)*L**i),bw=400/N,Y=v=>176-v*140;pic.replaceChildren(S('path',{d:'M30 176H440',class:'axis'}));w.forEach((v,i)=>{const x=34+i*bw,l=i===N-1;pic.append(S('rect',{x:x+3,y:Y(v),width:bw-6,height:176-Y(v),class:l?'f-o':'f-b'}),S('text',{x:x+bw/2,y:Y(v)-6,class:'tick','text-anchor':'middle'},v&&v<.005?'<.01':v.toFixed(2)),S('text',{x:x+bw/2,y:195,class:'lab','text-anchor':'middle'},l?'full':i+1))});pic.append(S('text',{x:235,y:219,class:'tick','text-anchor':'middle'},'real rewards used'));
    m.textContent=N===1?'One step left: the only return is the full one, whatever lambda is.':L===0?'Lambda 0: only the one-step return counts. This is TD.':L===1?'Lambda 1: only the full return counts. This is Monte Carlo.':`The first weight is 1 − ${L.toFixed(2)} = ${(1-L).toFixed(2)}, and each one is ${L.toFixed(2)} times the one before. The full return takes the rest: ${w[N-1].toFixed(3)}. Together they make 1.`}
  draw();body('d-weights').append(pic,m,slider('Lambda',0,1,.05,L,x=>x.toFixed(2),x=>{L=x;draw()}),slider('Steps left in the episode',1,8,1,N,x=>x.toFixed(0),x=>{N=x;draw()}));
})();

/* traces of three states */
(()=>{
  let d=.7,rep=0,V=[];const M=20,W=620,H=230,pic=svg(W,H,'Traces of the states A, B and C over time'),m=say(),col=['b','o','g'],f=x=>x.toFixed(2);
  const calc=()=>{const e=[0,0,0],out=[];V.forEach(s=>{for(let i=0;i<3;i++)e[i]*=d;if(s>=0)e[s]=rep?1:e[s]+1;out.push([...e])});return out};
  function draw(){const A=calc(),o=Math.max(0,A.length-M),hi=Math.max(2,...A.slice(o).flat())*1.06,X=i=>54+(i-o)*(420/(M-1)),Y=v=>H-44-v/hi*(H-62);pic.replaceChildren(S('path',{d:`M44 12V${H-44}H486`,class:'axis'}));for(let t=0;t<=hi;t+=hi>6?2:1)pic.append(S('text',{x:38,y:Y(t)+4,class:'tick','text-anchor':'end'},t));
    V.slice(o).forEach((s,i)=>pic.append(S('text',{x:X(i+o),y:H-26,class:s<0?'tick':'lab strong','text-anchor':'middle'},s<0?'·':'ABC'[s])));pic.append(S('text',{x:264,y:H-6,class:'tick','text-anchor':'middle'},'state visited in each step'));
    [0,1,2].forEach(k=>{const P=A.slice(o).map((e,i)=>[X(i+o),Y(e[k])]);if(!P.length)return;if(P.length>1)pic.append(S('path',{d:'M'+P.map(p=>p.map(z=>z.toFixed(1)).join(' ')).join('L'),class:col[k]==='g'?'ln-g':'c-'+col[k]}));P.forEach(p=>pic.append(S('circle',{cx:p[0],cy:p[1],r:3.5,class:'f-'+col[k]})))});
    if(A.length){const e=A[A.length-1],L=[0,1,2].map(k=>[Y(e[k])+4,k]).sort((a,b)=>a[0]-b[0]);for(let i=1;i<3;i++)L[i][0]=Math.max(L[i][0],L[i-1][0]+17);const over=L[2][0]-(H-36);if(over>0)for(let i=2;i>=0;i--)L[i][0]=Math.min(L[i][0],i===2?H-36:L[i+1][0]-17);L.forEach(([y,k])=>pic.append(S('text',{x:500,y,class:'lab c'+col[k]},`${'ABC'[k]}  ${f(e[k])}`)));
      m.textContent=`An error of 1 with step size 0.1 would now change A by ${(e[0]*.1).toFixed(3)}, B by ${(e[1]*.1).toFixed(3)} and C by ${(e[2]*.1).toFixed(3)}.`}else m.textContent='No state has been visited yet. All traces are 0.'}
  const go=s=>()=>{V.push(s);draw()};draw();
  body('d-trace').append(row(choice('Kind of trace',[['Accumulating',0],['Replacing',1]],0,v=>{rep=v;draw()})),pic,row(btn('Visit A',go(0)),btn('Visit B',go(1)),btn('Visit C',go(2)),btn('Visit another state',go(-1)),btn('New episode',()=>{V=[];draw()},'btn quiet')),m,slider('Gamma times lambda',0,1,.05,d,x=>x.toFixed(2),x=>{d=x;draw()}));
})();

/* SARSA with and without traces in a maze */
(()=>{
  const R=6,C=8,st=32,goal=15,wall=new Set([10,18,26,37,6,14,22]),D=[[-1,0],[0,1],[1,0],[0,-1]],al=.1,eps=.1,g=.95,Z=52;let lam=.9,A,B,n,seed;
  const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const make=L=>({L,Q:new Float64Array(192),T:[]});
  function episode(X,s0){const u=rng(s0),Q=X.Q,z=new Float64Array(192),pk=s=>{const x=u(),y=u();if(x<eps)return Math.floor(y*4);const q=[0,1,2,3].map(a=>Q[s*4+a]),M=Math.max(...q),b=[0,1,2,3].filter(a=>q[a]===M);return b[Math.floor(y*b.length)]};
    let s=st,a=pk(s),k=0;for(;;){k++;const r=Math.floor(s/C)+D[a][0],c=s%C+D[a][1];let t=r*C+c;if(r<0||r>=R||c<0||c>=C||wall.has(t))t=s;const end=t===goal,b=end?0:pk(t),de=(end?1:g*Q[t*4+b])-Q[s*4+a];for(let i=0;i<4;i++)z[s*4+i]=0;z[s*4+a]=1;if(de)for(let i=0;i<192;i++)if(z[i])Q[i]+=al*de*z[i];for(let i=0;i<192;i++)z[i]*=g*X.L;s=t;a=b;if(end||k>20000)break}X.T.push(k)}
  const pa=svg(C*Z+8,R*Z+8,'What one-step SARSA has learned'),pb=svg(C*Z+8,R*Z+8,'What SARSA with traces has learned'),hb=el('h5'),tb=el('table',{class:'nums'}),m=say(),known=X=>[...Array(R*C).keys()].filter(s=>Math.max(...X.Q.slice(s*4,s*4+4))>=.001);
  function map(p,X){p.replaceChildren();const top=Math.max(...X.Q);for(let s=0;s<R*C;s++){const x=4+(s%C)*Z,y=4+Math.floor(s/C)*Z;p.append(S('rect',{x,y,width:Z,height:Z,class:s===goal?'gg':wall.has(s)?'f-m':'g0'}));if(s===goal)p.append(S('text',{x:x+Z/2,y:y+Z/2+5,class:'lab strong','text-anchor':'middle'},'goal'));if(s===st)p.append(S('text',{x:x+Z/2,y:y+Z-3,class:'tick','text-anchor':'middle'},'start'))}
    known(X).forEach(s=>{const q=[...X.Q.slice(s*4,s*4+4)],M=Math.max(...q),a=q.indexOf(M),x=4+(s%C)*Z+Z/2,y=4+Math.floor(s/C)*Z+Z/2,[dy,dx]=D[a];p.append(S('path',{d:`M${x-dx*13} ${y-dy*13}L${x+dx*15} ${y+dy*15}`,class:'ln-b',opacity:(.35+.65*Math.sqrt(M/top)).toFixed(2),'marker-end':'url(#ahb)'}))})}
  function draw(){map(pa,A);map(pb,B);hb.textContent=`SARSA with traces, lambda ${lam.toFixed(2)}`;const t=X=>[known(X).length+' of 40',n?X.T[n-1].toLocaleString('en'):'',n?X.T.reduce((a,b)=>a+b).toLocaleString('en'):''];tb.replaceChildren(el('thead',{},el('tr',{},...['Method','Cells with an arrow','Steps, last episode','Steps, total'].map(x=>el('th',{text:x})))),el('tbody',{},...[['One step',...t(A)],['With traces',...t(B)]].map(r=>el('tr',{},...r.map(x=>el('td',{text:x}))))));
    m.textContent=n?`${n} episode${n>1?'s':''}. An arrow marks the best action of a cell, once its value has reached 0.001. Dark arrows have high values.`:'Nothing learned yet. All values are 0.'}
  const run=k=>{for(let i=0;i<k;i++){episode(A,seed+n);episode(B,seed+n);n++}draw()},reset=()=>{A=make(0);B=make(lam);n=0;seed=Math.floor(Math.random()*1e9);draw()};reset();
  body('d-maze').append(el('div',{class:'two'},el('div',{},el('h5',{text:'One-step SARSA'}),pa),el('div',{},hb,pb)),row(btn('1 episode',()=>run(1)),btn('10 episodes',()=>run(10)),btn('Start over',reset,'btn quiet')),el('div',{class:'scroll'},tb),m,slider('Lambda',0,1,.05,lam,x=>x.toFixed(2),x=>{lam=x;reset()}));
})();
