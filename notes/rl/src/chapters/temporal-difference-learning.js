/* random walk: one run on the left, the average error of many runs below */
(()=>{
  const tr=[1,2,3,4,5].map(i=>i/6),names='ABCDE',R=200,E=100;let aT=.1,aM=.03,T,M,n,avg={};
  const W=620,H=230,p1=svg(W,H,'Estimates of both methods against the true values'),p2=svg(W,H,'Average error of both methods over 100 episodes'),m=say(),m2=say();
  const walk=()=>{let s=2;const P=[];for(;;){P.push(s);s+=Math.random()<.5?-1:1;if(s<0||s>4)return[P,+(s>4)]}};
  const td=(V,[P,z],a)=>P.forEach((s,i)=>V[s]+=a*((i<P.length-1?V[P[i+1]]:z)-V[s])),mc=(V,[P,z],a)=>P.forEach(s=>V[s]+=a*(z-V[s]));
  const err=V=>Math.sqrt(V.reduce((t,v,i)=>t+(v-tr[i])**2,0)/5);
  function curve(f,a){const c=Array(E+1).fill(0);for(let r=0;r<R;r++){const V=Array(5).fill(.5);for(let e=0;e<=E;e++){c[e]+=err(V)/R;if(e<E)f(V,walk(),a)}}return c}
  function d1(){const X=i=>70+i*103,Y=v=>H-34-v*(H-54);p1.replaceChildren(S('path',{d:`M44 10V${H-34}H502`,class:'axis'}));[0,.5,1].forEach(t=>p1.append(S('text',{x:38,y:Y(t)+4,class:'tick','text-anchor':'end'},t)));
    const line=(V,c)=>S('path',{d:'M'+V.map((v,i)=>X(i)+' '+Y(v).toFixed(1)).join('L'),class:c});p1.append(line(tr,'c-truth'),line(M,'c-o'),line(T,'c-b'));names.split('').forEach((c,i)=>p1.append(S('text',{x:X(i),y:H-12,class:'lab strong','text-anchor':'middle'},c)));
    const L=[['true',Y(tr[4]),''],['TD',Y(T[4]),'cb'],['Monte Carlo',Y(M[4]),'co']].sort((a,b)=>a[1]-b[1]);for(let i=1;i<3;i++)L[i][1]=Math.max(L[i][1],L[i-1][1]+17);L.forEach(([t,y,c])=>p1.append(S('text',{x:X(4)+10,y:y+4,class:'lab '+c},t)));
    m.textContent=n?`After ${n} episode${n>1?'s':''} of one run: error of TD ${err(T).toFixed(3)}, of Monte Carlo ${err(M).toFixed(3)}.`:'All estimates start at 0.5.'}
  function d2(which){if(!which||which==='t')avg.t=curve(td,aT);if(!which||which==='m')avg.m=curve(mc,aM);const X=i=>44+i/E*430,Y=v=>H-34-Math.min(v,.26)/.26*(H-48);p2.replaceChildren(S('path',{d:`M44 10V${H-34}H474`,class:'axis'}));[0,.1,.2].forEach(t=>p2.append(S('text',{x:38,y:Y(t)+4,class:'tick','text-anchor':'end'},t)));[0,50,100].forEach(t=>p2.append(S('text',{x:X(t),y:H-16,class:'tick','text-anchor':'middle'},t)));p2.append(S('text',{x:X(50),y:H-2,class:'tick','text-anchor':'middle'},'episodes'));
    [[avg.t,'c-b'],[avg.m,'c-o']].forEach(([c,k])=>p2.append(S('path',{d:'M'+c.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L'),class:k})));let a=Y(avg.t[E]),b=Y(avg.m[E]);if(Math.abs(a-b)<17)a<b?b=a+17:a=b+17;p2.append(S('text',{x:482,y:a+4,class:'lab cb'},'TD'),S('text',{x:482,y:b+4,class:'lab co'},'Monte Carlo'));
    const z=c=>(c.reduce((x,y)=>x+y)/c.length).toFixed(3);m2.textContent=`Average error over ${R} runs of ${E} episodes: TD ${z(avg.t)}, Monte Carlo ${z(avg.m)}.`}
  const run=k=>{for(let i=0;i<k;i++){const e=walk();td(T,e,aT);mc(M,e,aM);n++}d1()},reset=()=>{T=Array(5).fill(.5);M=Array(5).fill(.5);n=0;d1()};reset();
  body('d-walk').append(p1,row(btn('1 episode',()=>run(1)),btn('10 episodes',()=>run(10)),btn('100 episodes',()=>run(100)),btn('Start over',reset,'btn quiet')),m,p2,m2,slider('Step size of TD',.01,.3,.01,aT,x=>x.toFixed(2),x=>{aT=x;d2('t')}),slider('Step size of Monte Carlo',.01,.3,.01,aM,x=>x.toFixed(2),x=>{aM=x;d2('m')}));
  m2.textContent='The average over many runs is being computed.';seen($('#d-walk'),()=>d2());
})();

/* fixed data: what both methods converge to */
(()=>{
  let a=1,k=0,b=7,j=6;const W=620,H=176,pic=svg(W,H,'Values of A and B for both methods'),tb=el('table',{class:'nums'}),wrap=el('div',{class:'scroll'},tb),m=say();
  // batch updating: add up all increments of one pass, then change the values, until they stop moving
  function fit(kind){let A=0,B=0;const n=a+b,al=.5/n;for(let i=0;i<20000;i++){let dA=0,dB=0;const one=(z,t)=>{dB+=t*(z-B)};one(1,k+j);one(0,a-k+b-j);if(kind==='td')dA=a*(B-A);else dA=k*(1-A)+(a-k)*(0-A);A+=al*dA;B+=al*dB;if(Math.abs(dA)+Math.abs(dB)<1e-9)break}return[A,B]}
  function draw(){k=Math.min(k,a);j=Math.min(j,b);const[tA,tB]=fit('td'),[mA,mB]=fit('mc');tb.replaceChildren(el('thead',{},el('tr',{},...['Episodes','What happened'].map(t=>el('th',{text:t})))),el('tbody',{},...[[k,'A, reward 0, B, reward 1, end'],[a-k,'A, reward 0, B, reward 0, end'],[j,'B, reward 1, end'],[b-j,'B, reward 0, end']].filter(r=>r[0]).map(r=>el('tr',{},...r.map(t=>el('td',{text:t}))))));
    pic.replaceChildren();[['B, both methods',tB,'f-m'],['A, Monte Carlo',mA,'f-o'],['A, TD',tA,'f-b']].forEach(([t,v,c],i)=>{const y=10+i*52;pic.append(S('text',{x:150,y:y+22,class:'lab','text-anchor':'end'},t),S('rect',{x:160,y,width:Math.max(v*380,1),height:32,class:c}),S('text',{x:168+v*380,y:y+22,class:'lab num'},v.toFixed(3)))});
    m.textContent=`Monte Carlo: ${k} of ${a} episode${a>1?'s':''} from A ended with 1. TD: A always leads to B, and B paid 1 in ${k+j} of ${a+b} visits. `+(Math.abs(tA-mA)<5e-4?'Here the two agree.':'They disagree about A.')}
  draw();const s2=slider('Of these, ending with 1',0,6,1,k,x=>x.toFixed(0),x=>{k=Math.min(x,a);s2.set(k);draw()}),s4=slider('Of these, paying 1',0,20,1,j,x=>x.toFixed(0),x=>{j=Math.min(x,b);s4.set(j);draw()});
  body('d-batch').append(wrap,pic,m,slider('Episodes from A',1,6,1,a,x=>x.toFixed(0),x=>{a=x;k=Math.min(k,a);s2.set(k);draw()}),s2,slider('Episodes from B only',0,20,1,b,x=>x.toFixed(0),x=>{b=x;j=Math.min(j,b);s4.set(j);draw()}),s4);
})();

