/* k nearest neighbours on fixed simulated data */
(()=>{
  let sd=11;const U=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648};
  const make=n=>Array.from({length:n},()=>{const x=U(),y=U(),t=y>.5+.28*Math.sin(6.3*x)?1:0;return[x,y,U()<.18?1-t:t]}),A=make(150),V=make(600);
  const K=[1,3,5,9,15,25,41,61,91,121,149],near=(x,y)=>A.map(p=>[(p[0]-x)**2+(p[1]-y)**2,p[2]]).sort((a,b)=>a[0]-b[0]),cum=(x,y)=>{let s=0;return near(x,y).map(p=>s+=p[1])};
  const G=26,cells=[];let cA,cV,k=0;const m=say(),pic=svg(620,300,'Prediction of the nearest neighbours method and its accuracy'),acc=(C,D,k)=>C.filter((c,i)=>(c[k-1]>k/2?1:0)===D[i][2]).length/D.length;
  function init(){for(let i=0;i<G;i++)for(let j=0;j<G;j++)cells.push([i,j,cum((i+.5)/G,(j+.5)/G)]);cA=A.map(p=>cum(p[0],p[1]));cV=V.map(p=>cum(p[0],p[1]))}
  function draw(){const kk=K[k],s=280/G;pic.replaceChildren();cells.forEach(([i,j,c])=>pic.append(S('rect',{x:10+i*s,y:10+(G-1-j)*s,width:s+.4,height:s+.4,class:c[kk-1]>kk/2?'f-b':'f-o',opacity:.22})));A.forEach(p=>pic.append(S('circle',{cx:10+p[0]*280,cy:290-p[1]*280,r:3.6,class:p[2]?'f-b':'f-o'})));
    const a=acc(cA,A,kk),v=acc(cV,V,kk),X=i=>350+i*25,Y=q=>250-(q-.4)/.6*220;pic.append(S('path',{d:'M340 24V250H610',class:'axis'}));[.5,.75,1].forEach(q=>pic.append(S('text',{x:334,y:Y(q)+4,class:'tick','text-anchor':'end'},Math.round(q*100)+'%')));
    [[cA,A,'c-o','training',-1],[cV,V,'c-b','validation',1]].forEach(([C,D,c])=>pic.append(S('path',{d:'M'+K.map((q,i)=>X(i)+' '+Y(acc(C,D,q))).join('L'),class:c})));pic.append(S('circle',{cx:X(k),cy:Y(a),r:6,class:'f-o'}),S('circle',{cx:X(k),cy:Y(v),r:6,class:'f-b'}),S('text',{x:475,y:284,class:'lab','text-anchor':'middle'},'k from 1 to 149'));
    const b=Math.max(...K.map(q=>acc(cV,V,q)));m.textContent=`Training ${Math.round(a*100)}% (orange), validation ${Math.round(v*100)}% (blue). `+(kk===1?'Perfect on the training data, because each point is its own neighbour. The islands in the picture are accidents.':v>b-.006?'This is about the best that validation can show. The border is smooth and still follows the pattern.':kk>=91?'Now the method looks at most of the points for every prediction and loses the pattern.':kk<9?'The border still follows single points.':'The border is smoother than necessary or not smooth enough. Try the neighbouring values.')}
  body('d-knn').append(pic,m,slider('Neighbours k',0,K.length-1,1,k,v=>String(K[v]),v=>{k=v;draw()}));init();draw();
})();

/* grid against random */
(()=>{
  let n=4,c=.25;const wd=.1,m=say(),W=620,f=x=>.5+.45*Math.exp(-(((x-c)/wd)**2)/2);
  const grid=q=>{const L=[];for(let i=0;i<q;i++)for(let j=0;j<q;j++)L.push([(i+.5)/q,(j+.5)/q]);return L},rnd=q=>Array.from({length:q*q},()=>[Math.random(),Math.random()]);let R=rnd(n);
  const pic=svg(W,330,'Tried settings of a grid search and a random search'),best=L=>Math.max(...L.map(p=>f(p[0]))),two=v=>v.toFixed(2);
  function draw(t){pic.replaceChildren();[['Grid',grid(n),8],['Random',R,322]].forEach(([name,L,x0])=>{const s=290,X=x=>x0+x*s,Y=v=>78-(v-.5)/.45*52,b=L.reduce((a,p)=>f(p[0])>f(a[0])?p:a);pic.append(S('text',{x:x0,y:16,class:'lab strong'},`${name}: best ${two(f(b[0]))}`),S('path',{d:'M'+Array.from({length:101},(_,i)=>X(i/100)+' '+Y(f(i/100)).toFixed(1)).join('L'),class:'c-b'}),S('rect',{x:x0,y:96,width:s,height:196,class:'ln',fill:'none'}));
      L.forEach(p=>pic.append(S('path',{d:`M${X(p[0])} 84V92`,class:'axis'}),S('circle',{cx:X(p[0]),cy:96+p[1]*196,r:p===b?7:5,class:p===b?'f-o':'f-b'})));pic.append(S('text',{x:x0+s/2,y:314,class:'lab','text-anchor':'middle'},'important setting'))});
    m.textContent=t||`The small lines below the curve show which values of the important setting were tried: ${n} with the grid, ${n*n} with random search.`}
  body('d-search').append(pic,m,row(choice('Runs',[['9 runs',3],['16 runs',4],['25 runs',5]],n,v=>{n=v;R=rnd(n);draw()})),row(btn('New problem',()=>{c=.08+.84*Math.random();R=rnd(n);draw()}),btn('Repeat 1000 times',()=>{const keep=c;let g=0,r=0;for(let i=0;i<1000;i++){c=Math.random();if(best(grid(n))>=.905)g++;if(best(rnd(n))>=.905)r++}c=keep;draw(`In 1000 new problems with ${n*n} runs each, the grid came close to the peak (0.905 or more of 0.95) in ${g} cases, random search in ${r}.`)},'btn quiet')));draw();
})();

/* one-dimensional Bayesian optimisation with a Gaussian process */
const gp=(()=>{
  const M=101,ker=(a,b)=>Math.exp(-((a-b)**2)/(2*.09*.09)),sq=.16,mu0=.55,ph=z=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI),cdf=z=>{const t=1/(1+.2316419*Math.abs(z)),p=1-ph(z)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z<0?1-p:p};
  const curve=()=>{const B=[[.15+.7*Math.random(),.07+.04*Math.random(),.34],[Math.random(),.08+.05*Math.random(),.2],[Math.random(),.1,-.15]];return x=>Math.min(.97,.52+B.reduce((s,[c,w,h])=>s+h*Math.exp(-((x-c)**2)/(2*w*w)),0))};
  function solve(A,b){const n=b.length,L=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<n;i++){let p=i;for(let k=i;k<n;k++)if(Math.abs(L[k][i])>Math.abs(L[p][i]))p=k;[L[i],L[p]]=[L[p],L[i]];for(let k=i+1;k<n;k++){const f=L[k][i]/L[i][i];for(let j=i;j<=n;j++)L[k][j]-=f*L[i][j]}}const x=Array(n);for(let i=n-1;i>=0;i--){let s=L[i][n];for(let j=i+1;j<n;j++)s-=L[i][j]*x[j];x[i]=s/L[i][i]}return x}
  const post=P=>{const K=P.map((a,i)=>P.map((b,j)=>ker(a[0],b[0])+(i===j?1e-4:0))),al=P.length?solve(K,P.map(p=>p[1]-mu0)):[];return Array.from({length:M},(_,i)=>{const x=i/(M-1);if(!P.length)return[mu0,sq];const k=P.map(p=>ker(x,p[0])),v=solve(K,k);return[mu0+k.reduce((s,q,j)=>s+q*al[j],0),sq*Math.sqrt(Math.max(1e-9,1-k.reduce((s,q,j)=>s+q*v[j],0)))]})};
  const next=P=>{if(!P.length)return .5;const b=Math.max(...P.map(p=>p[1]));let bi=0,bv=-1;post(P).forEach(([u,s],i)=>{const z=(u-b)/s,e=(u-b)*cdf(z)+s*ph(z);if(e>bv&&!P.some(p=>Math.abs(p[0]-i/(M-1))<.005)){bv=e;bi=i}});return bi/(M-1)};
  return{M,curve,post,next}})();
if(typeof document!=='undefined')(()=>{
  let f,P,show;const m=say(),W=620,H=250,pic=svg(W,H,'Guess of the score curve with its uncertainty'),X=x=>50+x*(W-70),Y=v=>18+(1-(v-.1)/.95)*(H-60),clip=v=>Math.max(.12,Math.min(1.04,v));
  const init=()=>{f=gp.curve();P=[];show=false},peak=()=>Math.max(...Array.from({length:201},(_,i)=>f(i/200)));
  function draw(){const Q=gp.post(P);pic.replaceChildren(S('path',{d:'M'+Q.map(([u,s],i)=>X(i/100)+' '+Y(clip(u+2*s)).toFixed(1)).join('L')+'L'+Q.map(([u,s],i)=>X(i/100)+' '+Y(clip(u-2*s)).toFixed(1)).reverse().join('L')+'Z',class:'f-m',opacity:.28}),S('path',{d:'M'+Q.map(([u],i)=>X(i/100)+' '+Y(clip(u)).toFixed(1)).join('L'),class:'c-b'}),S('path',{d:`M50 18V${H-42}H${W-20}`,class:'axis'}),S('text',{x:W/2,y:H-10,class:'lab','text-anchor':'middle'},'value of the setting'),S('text',{x:12,y:H/2,class:'lab','text-anchor':'middle',transform:`rotate(-90 16 ${H/2})`},'score'));
    if(show)pic.append(S('path',{d:'M'+Array.from({length:101},(_,i)=>X(i/100)+' '+Y(f(i/100)).toFixed(1)).join('L'),class:'c-truth'}));const b=P.length?Math.max(...P.map(p=>p[1])):0;P.forEach(p=>pic.append(S('circle',{cx:X(p[0]),cy:Y(p[1]),r:p[1]===b?8:6,class:p[1]===b?'f-o':'f-b'})));A.disabled=B.disabled=P.length>=12}
  const add=(x,t)=>{P.push([x,f(x)]);draw();const b=Math.max(...P.map(p=>p[1]));m.textContent=`${t} Score ${f(x).toFixed(2)}, best after ${P.length} ${P.length===1?'run':'runs'}: ${b.toFixed(2)}.`+(P.length>=12?' The budget is used up. Look at the true curve.':'')};
  const A=btn('Next run by the method',()=>{const Q=gp.post(P),x=gp.next(P),b=P.length?Math.max(...P.map(p=>p[1])):0,u=Q[Math.round(x*100)];add(x,!P.length?'It starts in the middle, because nothing is known yet.':u[0]>b-.03?'It tries a place close to the best result.':'It tries a place about which little is known.')}),B=btn('Random run',()=>{let x;do x=Math.random();while(P.some(p=>Math.abs(p[0]-x)<.004));add(x,'Drawn by chance.')},'btn quiet');
  body('d-bayes').append(pic,m,row(A,B),row(btn('True curve',()=>{show=!show;draw();if(show)m.textContent=`The dashed line is the truth. Its peak is ${peak().toFixed(2)}`+(P.length?`, and your best run reached ${Math.max(...P.map(p=>p[1])).toFixed(2)}.`:'.')},'btn quiet'),btn('New problem',()=>{init();draw();m.textContent='Nothing is known yet, so everything in the band is possible.'},'btn quiet')));init();draw();m.textContent='Nothing is known yet, so everything in the band is possible.';
})();

/* best of many equal settings */
if(typeof document!=='undefined')(()=>{
  let k=50,n=200;const m=say(),W=620,pic=svg(W,170,'Validation results of equally good settings'),X=v=>30+(v-.68)/.24*(W-60),sc=n=>{let s=0;for(let i=0;i<n;i++)if(Math.random()<.8)s++;return s/n};
  function run(){const L=Array.from({length:k},()=>sc(n)),b=Math.max(...L),t=sc(5000),cnt={};pic.replaceChildren(S('path',{d:`M30 134H${W-30}`,class:'axis'}),S('path',{d:`M${X(.8)} 14V134`,class:'c-truth'}));[.7,.75,.8,.85,.9].forEach(v=>pic.append(S('text',{x:X(v),y:154,class:'tick','text-anchor':'middle'},Math.round(v*100)+'%')));
    let done=false;L.forEach(v=>{const x=Math.max(.68,Math.min(.92,v)),q=Math.round(X(x)/9),h=cnt[q]=(cnt[q]||0)+1,top=v===b&&!done;if(top)done=true;pic.append(S('circle',{cx:X(x),cy:Math.max(16,134-h*Math.min(8,110/Math.max(6,k/9))),r:top?7:4,class:top?'f-o':'f-b',opacity:top?1:.7}))});
    m.textContent=k===1?`One setting, one honest result: ${(b*100).toFixed(1)}%. On 5000 new examples it reaches ${(t*100).toFixed(1)}%.`:`The best of ${k} settings shows ${(b*100).toFixed(1)}% on validation. On 5000 new examples the same setting reaches ${(t*100).toFixed(1)}%.`}
  body('d-lucky').append(pic,m,slider('Settings tried',1,200,1,k,v=>String(v),v=>{k=v;run()}),row(choice('Validation examples',[['200 examples',200],['1000',1000],['5000',5000]],n,v=>{n=v;run()})),row(btn('Again',run)));run();
})();
