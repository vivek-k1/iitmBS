// Motifs: M is a list of words of equal length, a profile is a list of columns [A,C,G,T]
const mfL='ACGT';
const mfCount=(M,ps=0)=>[...M[0]].map((_,j)=>{const c=[ps,ps,ps,ps];M.forEach(m=>c[mfL.indexOf(m[j])]++);return c});
const mfProf=(M,ps=0)=>mfCount(M,ps).map(c=>{const t=c.reduce((a,b)=>a+b,0);return c.map(x=>x/t)});
const mfCons=M=>mfCount(M).map(c=>mfL[c.indexOf(Math.max(...c))]).join('');
const mfScore=M=>mfCount(M).reduce((s,c)=>s+M.length-Math.max(...c),0);
const mfH=c=>-c.reduce((s,p)=>s+(p>0?p*Math.log2(p):0),0);
const mfP=(w,P)=>[...w].reduce((x,c,j)=>x*P[j][mfL.indexOf(c)],1);
const mfWin=(s,k)=>{const o=[];for(let i=0;i+k<=s.length;i++)o.push(s.slice(i,i+k));return o};
const mfBest=(s,P)=>{const W=mfWin(s,P.length);let b=0;W.forEach((w,i)=>{if(mfP(w,P)>mfP(W[b],P))b=i});return b};
const mfDist=(p,s)=>Math.min(...mfWin(s,p.length).map(w=>[...w].reduce((d,c,i)=>d+(c!==p[i]),0)));
const mfMedian=(D,k)=>{let b=Infinity,L=[];const go=p=>{if(p.length===k){const d=D.reduce((s,x)=>s+mfDist(p,x),0);if(d<b){b=d;L=[p]}else if(d===b)L.push(p);return}for(const c of mfL)go(p+c)};go('');return{d:b,words:L}};
const mfPick=(w,R)=>{const t=w.reduce((a,b)=>a+b,0);let u=R()*t,i=0;while(i<w.length-1&&(u-=w[i])>0)i++;return i};
const mfWords=(D,pos,k)=>D.map((s,i)=>s.slice(pos[i],pos[i]+k));
const mfStart=(D,k,R)=>D.map(s=>Math.floor(R()*(s.length-k+1)));
const mfGreedy=(D,k,ps=1)=>{let best=null;for(const w of mfWin(D[0],k)){const M=[w];for(let i=1;i<D.length;i++){const P=mfProf(M,ps),b=mfBest(D[i],P);M.push(D[i].slice(b,b+k))}if(!best||mfScore(M)<mfScore(best))best=M}return best};
// randomised search: all words at once, until the score no longer falls. H: positions of each round
const mfRandom=(D,k,R)=>{let pos=mfStart(D,k,R),s=mfScore(mfWords(D,pos,k));const H=[pos];for(;;){const P=mfProf(mfWords(D,pos,k),1),n=D.map(x=>mfBest(x,P)),z=mfScore(mfWords(D,n,k));if(z>=s)return{pos,s,H};pos=n;s=z;H.push(pos)}};
const mfGibbsStep=(D,k,pos,R,i=Math.floor(R()*D.length))=>{const P=mfProf(mfWords(D,pos,k).filter((_,j)=>j!==i),1),w=mfWin(D[i],k).map(x=>mfP(x,P)),n=[...pos];n[i]=mfPick(w,R);return{i,w,pos:n,P}};
const mfGibbs=(D,k,N,R)=>{let pos=mfStart(D,k,R),b=pos,s=mfScore(mfWords(D,pos,k));for(let q=0;q<N;q++){pos=mfGibbsStep(D,k,pos,R).pos;const z=mfScore(mfWords(D,pos,k));if(z<s){s=z;b=pos}}return{pos:b,s}};
// EM with one motif in each sequence and a uniform background
const mfE=(D,P)=>D.map(s=>{const w=mfWin(s,P.length).map(x=>mfP(x,P)),t=w.reduce((a,b)=>a+b,0);return t>0?w.map(x=>x/t):w.map(()=>1/w.length)});
const mfM=(D,Z,k,ps=.1)=>{const C=[...Array(k)].map(()=>[ps,ps,ps,ps]);D.forEach((s,i)=>Z[i].forEach((z,a)=>{for(let j=0;j<k;j++)C[j][mfL.indexOf(s[a+j])]+=z}));return C.map(c=>{const t=c.reduce((a,b)=>a+b,0);return c.map(x=>x/t)})};
const mfLL=(D,P)=>D.reduce((s,x)=>{const W=mfWin(x,P.length);return s+Math.log(W.reduce((a,w)=>a+mfP(w,P),0)/W.length)-(x.length-P.length)*Math.log(4)},0);
const mfPlant=(t,n,word,d,R)=>{const rn=()=>mfL[Math.floor(R()*4)],D=[],pos=[];for(let i=0;i<t;i++){const s=[...Array(n)].map(rn),w=[...word],q=new Set();while(q.size<d)q.add(Math.floor(R()*w.length));q.forEach(j=>{w[j]=mfL[(mfL.indexOf(w[j])+1+Math.floor(R()*3))%4]});const a=Math.floor(R()*(n-w.length+1));w.forEach((c,j)=>{s[a+j]=c});D.push(s.join(''));pos.push(a)}return{D,pos}};
if(typeof module!=='undefined')module.exports={mfL,mfCount,mfProf,mfCons,mfScore,mfH,mfP,mfWin,mfBest,mfDist,mfMedian,mfPick,mfWords,mfStart,mfGreedy,mfRandom,mfGibbsStep,mfGibbs,mfE,mfM,mfLL,mfPlant};
