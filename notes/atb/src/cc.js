// Colour coding on a small protein network. Weights are probabilities, scores are sums of -ln p (smaller is better)
const ccN=['R1','R2','A','B','C','D','E','T1','T2'],ccP={R1:[60,60],R2:[60,200],A:[190,40],B:[190,130],C:[190,220],D:[330,85],E:[330,190],T1:[465,60],T2:[465,205]};
const ccE=[['R1','A',.7],['R1','B',.9],['R2','B',.6],['R2','C',.8],['A','B',.5],['A','D',.6],['B','D',.7],['B','E',.8],['C','E',.5],['D','E',.9],['D','T1',.6],['E','T2',.8],['C','B',.9],['E','T1',.4],['D','T2',.3]];
const ccS=['R1','R2'],ccT=['T1','T2'];
const ccAdj=(E=ccE)=>{const m={};for(const[u,v,p]of E){(m[u]=m[u]||[]).push([v,-Math.log(p)]);(m[v]=m[v]||[]).push([u,-Math.log(p)])}return m};
// all simple paths with k nodes from a start to an end, best first
const ccBrute=(k,E=ccE,S0=ccS,T0=ccT)=>{const A=ccAdj(E),out=[];const go=(p,s)=>{const v=p.at(-1);if(p.length===k){if(T0.includes(v))out.push([p.slice(),s]);return}for(const[w,x]of A[v]||[])if(!p.includes(w))go([...p,w],s+x)};S0.forEach(s=>go([s],0));return out.sort((a,b)=>a[1]-b[1])};
// dynamic programming over sets of colours. col: node -> 0..k-1. Returns best colourful path and the table by size of the set
const ccDP=(k,col,E=ccE,S0=ccS,T0=ccT)=>{const A=ccAdj(E);let L=new Map();S0.forEach(s=>L.set(s+'|'+(1<<col[s]),[0,[s]]));const levels=[L];for(let i=1;i<k;i++){const N=new Map();for(const[key,[s,p]]of L){const[v,X]=key.split('|');for(const[w,x]of A[v]||[]){const b=1<<col[w];if(+X&b)continue;const q=w+'|'+(+X|b),t=s+x,o=N.get(q);if(!o||t<o[0])N.set(q,[t,[...p,w]])}}levels.push(N);L=N}
 let best=null;for(const[key,[s,p]]of L)if(T0.includes(key.split('|')[0])&&(!best||s<best[1]))best=[p,s];return{best,levels}};
const ccPaint=(k,R=Math.random)=>Object.fromEntries(ccN.map(n=>[n,Math.floor(R()*k)]));
const ccFac=n=>n<2?1:n*ccFac(n-1),ccProb=(k,x=k)=>x<k?0:ccFac(x)/ccFac(x-k)/x**k,ccRounds=(p,e)=>Math.ceil(Math.log(e)/Math.log(1-p));
if(typeof module!=='undefined')module.exports={ccN,ccE,ccS,ccT,ccBrute,ccDP,ccPaint,ccFac,ccProb,ccRounds};
