// Parsimony. A rooted tree is a leaf number or [left,right]. Inner nodes are numbered from below.
const psAB='ACGT';
// minimum changes for one column. L: letters of the leaves. Returns nodes in order from the leaves to the root
const psSmall=(t,L,ab=psAB)=>{const N=[],go=x=>{if(typeof x==='number'){const v={leaf:x,s:[...ab].map(c=>c===L[x]?0:Infinity)};N.push(v);return v}const a=go(x[0]),b=go(x[1]),m=k=>[...ab].map((_,i)=>Math.min(...k.s.map((z,j)=>z+(i!==j)))),p=m(a),q=m(b),v={kids:[a,b],p,q,s:p.map((z,i)=>z+q[i])};N.push(v);return v};const root=go(t),best=Math.min(...root.s);
  const down=(v,c)=>{v.c=c;if(v.kids)v.kids.forEach(k=>{const w=k.s.map((z,j)=>z+(ab[j]!==c)),m=Math.min(...w),same=ab.indexOf(c);down(k,w[same]===m?c:ab[w.indexOf(m)])})};down(root,ab[root.s.indexOf(best)]);return{root,N,score:best}};
const psFitch=(t,L)=>{let n=0;const go=x=>{if(typeof x==='number')return new Set([L[x]]);const a=go(x[0]),b=go(x[1]),i=[...a].filter(c=>b.has(c));if(i.length)return new Set(i);n++;return new Set([...a,...b])};go(t);return n};
const psScore=(t,S)=>{let n=0;for(let i=0;i<S[0].length;i++)n+=psFitch(t,S.map(s=>s[i]));return n};
// all unrooted trees with n leaves, written as [0, rest]
const psAll=n=>{let T=[[1,2]];for(let k=3;k<n;k++){const o=[];for(const t of T){const go=(x,f)=>{o.push(f([x,k]));if(typeof x!=='number'){go(x[0],y=>f([y,x[1]]));go(x[1],y=>f([x[0],y]))}};go(t,y=>y)}T=o}return T.map(t=>[0,t])};
const psCount=n=>{let p=1;for(let k=2*n-5;k>1;k-=2)p*=k;return p};
const psKey=t=>{const go=x=>typeof x==='number'?String(x):'('+[go(x[0]),go(x[1])].sort().join()+')';return go(t[1])};
// the nearest neighbours: for each inner edge two trees
const psNNI=t=>{const o=[],R=t[1],go=(x,f)=>{if(typeof x==='number')return;for(const s of[0,1]){const k=x[s],u=x[1-s];if(typeof k!=='number'){o.push(f([[k[0],u],k[1]]),f([[k[1],u],k[0]]))}go(k,y=>f(s?[x[0],y]:[y,x[1]]))}};go(R,y=>y);const seen=new Set([psKey(t)]);return o.map(y=>[0,y]).filter(y=>{const k=psKey(y);if(seen.has(k))return false;seen.add(k);return true})};
// the same tree as nodes and edges, all lengths 1; leaf 0 hangs on the first fork
const psGraph=(t,n)=>{const E=[];let id=n;const go=x=>{if(typeof x==='number')return x;const me=id++;x.forEach(k=>E.push([me,go(k),1]));return me};E.push([go(t[1]),0,1]);return{n,E}};
if(typeof module!=='undefined')module.exports={psAB,psSmall,psFitch,psScore,psAll,psCount,psKey,psNNI,psGraph};
