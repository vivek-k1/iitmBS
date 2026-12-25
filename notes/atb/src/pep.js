// Peptides and their masses in whole daltons
const peM={G:57,A:71,S:87,P:97,V:99,T:101,C:103,I:113,L:113,N:114,D:115,K:128,Q:128,E:129,M:131,H:137,F:147,R:156,Y:163,W:186};
const peW=[...new Set(Object.values(peM))].sort((a,b)=>a-b);
const peOf=s=>[...s].map(c=>peM[c]);
const peSum=a=>a.reduce((x,y)=>x+y,0);
// all sub-peptides as [start,length]; cyclic ones may run over the end
const peSub=(n,cyc)=>{const o=[];for(let l=1;l<n;l++)for(let i=0;i<(cyc?n:n-l+1);i++)o.push([i,l]);return o};
const peSpec=(a,cyc)=>[0,...peSub(a.length,cyc).map(([i,l])=>{let s=0;for(let j=0;j<l;j++)s+=a[(i+j)%a.length];return s}),...(a.length?[peSum(a)]:[])].sort((x,y)=>x-y);
const peCnt=S=>{const m=new Map();S.forEach(x=>m.set(x,(m.get(x)||0)+1));return m};
const peScore=(a,S,cyc)=>{const m=peCnt(S);let n=0;peCnt(peSpec(a,cyc)).forEach((c,x)=>{n+=Math.min(c,m.get(x)||0)});return n};
const peFits=(a,S)=>{const m=peCnt(S);for(const[x,c]of peCnt(peSpec(a,false)))if((m.get(x)||0)<c)return false;return true};
// branch and bound for an exact spectrum. rounds: how many were tried and kept
const peSeq=S=>{const par=Math.max(...S),A=peW.filter(x=>S.includes(x));let L=[[]];const out=[],rounds=[];while(L.length){const T=L.flatMap(p=>A.map(x=>[...p,x])),K=T.filter(p=>peSum(p)<par?peFits(p,S):false);T.filter(p=>peSum(p)===par&&peSpec(p,true).join()===[...S].sort((a,b)=>a-b).join()).forEach(p=>out.push(p));rounds.push({tried:T.length,kept:K});L=K}return{out,rounds}};
const peBoard=(S,N,A=peW)=>{const par=Math.max(...S);let L=[[]],best=[],bs=0;while(L.length){L=L.flatMap(p=>A.map(x=>[...p,x])).filter(p=>peSum(p)<=par);L.filter(p=>peSum(p)===par).forEach(p=>{const s=peScore(p,S,true);if(s>bs){bs=s;best=[p]}else if(s===bs)best.push(p)});const z=L.map(p=>[peScore(p,S,false),p]).sort((a,b)=>b[0]-a[0]);const lim=z.length>N?z[N-1][0]:-1;L=z.filter(x=>x[0]>=lim).map(x=>x[1])}return{best,s:bs}};
const peConv=S=>{const m=new Map();for(const x of S)for(const y of S)if(x>y)m.set(x-y,(m.get(x-y)||0)+1);return[...m].sort((a,b)=>b[1]-a[1]||a[0]-b[0])};
if(typeof module!=='undefined')module.exports={peM,peW,peOf,peSum,peSub,peSpec,peCnt,peScore,peFits,peSeq,peBoard,peConv};
