// Hidden Markov models: Viterbi, forward, backward and posterior decoding, all in logarithms.
const hmLog=x=>x>0?Math.log(x):-Infinity;
const hmAdd=(a,b)=>{if(a===-Infinity)return b;if(b===-Infinity)return a;const m=Math.max(a,b);return m+Math.log(Math.exp(a-m)+Math.exp(b-m))};
// M = {S:[state names], E:[symbols], p:[start], A:[[trans]], B:[[emit]]}
const hmViterbi=(M,x)=>{const n=M.S.length,T=x.length,V=[],P=[];
 for(let t=0;t<T;t++){V.push(new Array(n).fill(-Infinity));P.push(new Array(n).fill(0))}
 const e=(i,t)=>hmLog(M.B[i][M.E.indexOf(x[t])]);
 for(let i=0;i<n;i++)V[0][i]=hmLog(M.p[i])+e(i,0);
 for(let t=1;t<T;t++)for(let j=0;j<n;j++){let best=-Infinity,arg=0;
  for(let i=0;i<n;i++){const v=V[t-1][i]+hmLog(M.A[i][j]);if(v>best){best=v;arg=i}}
  V[t][j]=best+e(j,t);P[t][j]=arg}
 let last=0;for(let i=1;i<n;i++)if(V[T-1][i]>V[T-1][last])last=i;
 const path=new Array(T);path[T-1]=last;
 for(let t=T-1;t>0;t--)path[t-1]=P[t][path[t]];
 return{path,logp:V[T-1][last],V}};
const hmForward=(M,x)=>{const n=M.S.length,T=x.length,F=[];
 const e=(i,t)=>hmLog(M.B[i][M.E.indexOf(x[t])]);
 F.push(M.p.map((p,i)=>hmLog(p)+e(i,0)));
 for(let t=1;t<T;t++){const row=new Array(n).fill(-Infinity);
  for(let j=0;j<n;j++){let s=-Infinity;for(let i=0;i<n;i++)s=hmAdd(s,F[t-1][i]+hmLog(M.A[i][j]));row[j]=s+e(j,t)}F.push(row)}
 return{F,logp:F[T-1].reduce(hmAdd,-Infinity)}};
const hmBackward=(M,x)=>{const n=M.S.length,T=x.length,B=[...Array(T)].map(()=>new Array(n).fill(-Infinity));
 const e=(i,t)=>hmLog(M.B[i][M.E.indexOf(x[t])]);
 B[T-1].fill(0);
 for(let t=T-2;t>=0;t--)for(let i=0;i<n;i++){let s=-Infinity;
  for(let j=0;j<n;j++)s=hmAdd(s,hmLog(M.A[i][j])+e(j,t+1)+B[t+1][j]);B[t][i]=s}
 return B};
const hmPost=(M,x)=>{const{F,logp}=hmForward(M,x),B=hmBackward(M,x);
 return F.map((row,t)=>row.map((v,i)=>Math.exp(v+B[t][i]-logp)))};
const hmSample=(M,T,R)=>{const pick=w=>{let u=R(),s=0;for(let i=0;i<w.length;i++){s+=w[i];if(u<s)return i}return w.length-1};
 let st=pick(M.p),S=[],X=[];
 for(let t=0;t<T;t++){S.push(st);X.push(M.E[pick(M.B[st])]);st=pick(M.A[st])}
 return{states:S,x:X.join('')}};
if(typeof module!=='undefined')module.exports={hmLog,hmAdd,hmViterbi,hmForward,hmBackward,hmPost,hmSample};
