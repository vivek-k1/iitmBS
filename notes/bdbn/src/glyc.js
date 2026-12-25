// Glycolysis as ten reactions (course slides), and a small helper for metabolic graphs.
const GLY=[
 ['R1',['glucose','ATP'],['ADP','G6P']],
 ['R2',['G6P'],['F6P']],
 ['R3',['F6P','ATP'],['F16BP','ADP','H+']],
 ['R4',['F16BP'],['GAP','DHAP']],
 ['R5',['DHAP'],['GAP']],
 ['R6',['GAP','NAD','phosphate'],['BPG','NADH','H+']],
 ['R7',['BPG','ADP'],['3PG','ATP']],
 ['R8',['3PG'],['2PG']],
 ['R9',['2PG'],['PEP','H2O']],
 ['R10',['PEP','ADP'],['pyruvate','ATP']]];
const CURRENCY=['ATP','ADP','NAD','NADH','H+','H2O','phosphate'];
// substrate graph: an edge from every reactant to every product of a reaction
function mgSubstrate(R,drop){drop=drop||[];const E={},M=new Set();R.forEach(([,a,b])=>{a.concat(b).forEach(x=>{if(drop.indexOf(x)<0)M.add(x)});
  a.forEach(x=>b.forEach(y=>{if(drop.indexOf(x)<0&&drop.indexOf(y)<0&&x!==y)E[x+'>'+y]=1}))});
  return{nodes:[...M],edges:Object.keys(E).map(k=>k.split('>'))}}
// reaction graph: two reactions joined if they share a metabolite
function mgReaction(R,drop){drop=drop||[];const E=[];for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const A=R[i][1].concat(R[i][2]),B=R[j][1].concat(R[j][2]);
  if(A.some(x=>drop.indexOf(x)<0&&B.indexOf(x)>=0))E.push([R[i][0],R[j][0]])}return{nodes:R.map(r=>r[0]),edges:E}}
function mgPath(nodes,edges,s,t){const adj={};nodes.forEach(n=>adj[n]=[]);edges.forEach(([a,b])=>adj[a].push(b));const prev={},q=[s];prev[s]=null;
  while(q.length){const v=q.shift();if(v===t)break;adj[v].forEach(u=>{if(!(u in prev)){prev[u]=v;q.push(u)}})}
  if(!(t in prev))return null;const p=[t];while(prev[p[0]]!==null)p.unshift(prev[p[0]]);return p}
if(typeof module!=='undefined')module.exports={GLY,CURRENCY,mgSubstrate,mgReaction,mgPath};
