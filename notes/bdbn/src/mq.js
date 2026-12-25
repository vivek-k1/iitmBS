// Scope of a metabolic network from seed metabolites (the guided breadth-first search of
// MetQuest), stuck reactions, the metabolic support index, and minimal pathways by brute force.
// A reaction is [name, reactants, products, organism].
function mqScope(R,seeds){var have={},on={},i,ch=true,order=[];seeds.forEach(function(s){have[s]=1});
  while(ch){ch=false;for(i=0;i<R.length;i++){if(on[i])continue;var r=R[i];
    if(r[1].every(function(x){return have[x]})){on[i]=1;order.push(i);ch=true;r[2].forEach(function(y){have[y]=1})}}}
  return{have:have,on:on,order:order}}
function mqStuck(R,seeds,org){var sc=mqScope(R,seeds),n=0;R.forEach(function(r,i){if(r[3]===org&&!sc.on[i])n++});return n}
// MSI(A; community) = 1 - stuck reactions of A in the community / stuck reactions of A alone
function mqMSI(alone,together){return alone===0?0:1-together/alone}
// minimal sets of at most beta reactions that produce target from seeds
function mqPaths(R,seeds,target,beta){var n=R.length,found=[];
  function ok(mask){var sub=[];for(var i=0;i<n;i++)if(mask&(1<<i))sub.push(R[i]);return!!mqScope(sub,seeds).have[target]}
  function rec(start,mask,k){if(k>0&&found.some(function(f){return(f&mask)===f}))return;
    if(k>0&&ok(mask)){found.push(mask);return}
    if(k===beta)return;for(var i=start;i<n;i++)rec(i+1,mask|(1<<i),k+1)}
  // breadth by size so that smaller sets are found first and supersets skipped
  for(var size=1;size<=beta;size++){(function sz(start,mask,k){if(found.some(function(f){return(f&mask)===f}))return;
    if(k===size){if(ok(mask))found.push(mask);return}for(var i=start;i<n;i++)sz(i+1,mask|(1<<i),k+1)})(0,0,0)}
  return found.map(function(mask){var s=[];for(var i=0;i<n;i++)if(mask&(1<<i))s.push(i);return s})}
if(typeof module!=='undefined')module.exports={mqScope:mqScope,mqStuck:mqStuck,mqMSI:mqMSI,mqPaths:mqPaths};
