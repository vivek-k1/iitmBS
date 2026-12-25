// Genome rearrangements: breakpoints, greedy sorting by reversals, breakpoint graph, 2-break distance.
const reRev=(P,i,j)=>[...P.slice(0,i),...P.slice(i,j+1).reverse().map(x=>-x),...P.slice(j+1)];
// with the two sentinels 0 and n+1
const reEdge=P=>[0,...P,P.length+1];
const reBreaks=P=>{const E=reEdge(P);let b=0;for(let i=0;i+1<E.length;i++)if(E[i+1]-E[i]!==1)b++;return b};
const reAdj=P=>P.length+1-reBreaks(P);
const reIsBreak=(P,i)=>{const E=reEdge(P);return E[i+1]-E[i]!==1};
// greedy: put block k in place k with the right sign
const reGreedy=P=>{const S=[];let Q=[...P];for(let k=1;k<=Q.length;k++){
  let j=Q.findIndex(x=>Math.abs(x)===k);
  if(j!==k-1){Q=reRev(Q,k-1,j);S.push({P:[...Q],from:k-1,to:j})}
  if(Q[k-1]===-k){Q=reRev(Q,k-1,k-1);S.push({P:[...Q],from:k-1,to:k-1})}}
 return S};
// exact reversal distance by breadth-first search (small n only)
const reDist=(P,cap=4e5)=>{const n=P.length,goal=[...Array(n)].map((_,i)=>i+1).join(','),key=x=>x.join(',');
 let cur=[P],seen=new Set([key(P)]),d=0;if(key(P)===goal)return 0;
 while(cur.length){const nx=[];for(const p of cur)for(let i=0;i<n;i++)for(let j=i;j<n;j++){const q=reRev(p,i,j),k=key(q);
   if(seen.has(k))continue;if(k===goal)return d+1;if(seen.size>cap)return -1;seen.add(k);nx.push(q)}
  cur=nx;d++;if(d>12)return -1}
 return -1};
// relabel P so that sorting it to the identity is the same as transforming it into Q
const reRelabel=(P,Q)=>{const f=new Map();Q.forEach((q,i)=>{f.set(Math.abs(q),q>0?i+1:-(i+1))});
 return P.map(x=>x>0?f.get(x):-f.get(Math.abs(x)))};
// breakpoint graph of two circular genomes, as red and blue edges between block ends
const reEnds=P=>P.flatMap(x=>x>0?[[x,'t'],[x,'h']]:[[-x,'h'],[-x,'t']]);  // in reading order
const reRed=P=>{const E=reEnds(P),out=[];for(let i=1;i<E.length;i+=2)out.push([E[i],E[(i+1)%E.length]]);return out};
// red and blue adjacency edges are two perfect matchings on the 2n block ends,
// so their union falls apart into alternating cycles: count the components
const reCycles=(P,Q)=>{const key=([b,s])=>b+s,R=new Map(),B=new Map();
 for(const[a,b]of reRed(P)){R.set(key(a),key(b));R.set(key(b),key(a))}
 for(const[a,b]of reRed(Q)){B.set(key(a),key(b));B.set(key(b),key(a))}
 const seen=new Set();let c=0;
 for(const k of R.keys()){if(seen.has(k))continue;c++;let n=k;
  for(;;){seen.add(n);n=R.get(n);if(seen.has(n))break;seen.add(n);n=B.get(n);if(seen.has(n))break}}
 return c};
const re2=(P,Q)=>P.length-reCycles(P,Q);
if(typeof module!=='undefined')module.exports={reRev,reBreaks,reAdj,reIsBreak,reGreedy,reDist,reRelabel,reCycles,re2,reEnds,reRed};
