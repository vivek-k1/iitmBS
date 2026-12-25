// Motifs: directed three-node subgraph census, feed-forward loops, degree-preserving
// randomisation by edge switching, and z scores. Directed graphs are given as edge
// lists of index pairs [a,b] meaning a -> b, on nodes 0..n-1.
function mtSet(n,E){var s={};E.forEach(function(e){s[e[0]*n+e[1]]=1});return s}
// the 16 isomorphism classes of a directed triad, named as in the MAN convention
var MT_NAMES=['003','012','102','021D','021U','021C','111D','111U','030T','030C','201','120D','120U','120C','210','300'];
function mtCode(a,b,c,has){                     // canonical class of the triad a,b,c
  var p=[[a,b],[b,a],[a,c],[c,a],[b,c],[c,b]],m=0,i;
  for(i=0;i<6;i++)if(has(p[i][0],p[i][1]))m|=1<<i;
  return MT_TABLE[m];
}
// build the lookup once by brute force over all 64 arrangements
var MT_TABLE=(function(){
  function cls(m){
    var ed=[[0,1],[1,0],[0,2],[2,0],[1,2],[2,1]].filter(function(_,i){return m&(1<<i)});
    var mut=0,asy=0,pr=[[0,1],[0,2],[1,2]];
    pr.forEach(function(q){var x=ed.some(function(e){return e[0]===q[0]&&e[1]===q[1]}),y=ed.some(function(e){return e[0]===q[1]&&e[1]===q[0]});if(x&&y)mut++;else if(x||y)asy++});
    var nul=3-mut-asy,key=''+mut+asy+nul;
    var ind=[0,0,0],out=[0,0,0];ed.forEach(function(e){out[e[0]]++;ind[e[1]]++});
    if(key==='021'){                             // D: one node sends both, U: one receives both, C: chain
      if(out.indexOf(2)>=0)return'021D';if(ind.indexOf(2)>=0)return'021U';return'021C'}
    if(key==='111'){                             // mutual pair plus one arrow, named as in NetworkX's triadic_census
      var mp=pr.filter(function(q){return ed.some(function(e){return e[0]===q[0]&&e[1]===q[1]})&&ed.some(function(e){return e[0]===q[1]&&e[1]===q[0]})})[0];
      var third=[0,1,2].filter(function(v){return mp.indexOf(v)<0})[0];
      var asym=ed.filter(function(e){return!(mp.indexOf(e[0])>=0&&mp.indexOf(e[1])>=0)})[0];
      return asym[0]===third?'111D':'111U'}
    if(key==='030'){return out.every(function(o){return o===1})?'030C':'030T'}
    if(key==='120'){
      var mp2=pr.filter(function(q){return ed.some(function(e){return e[0]===q[0]&&e[1]===q[1]})&&ed.some(function(e){return e[0]===q[1]&&e[1]===q[0]})})[0];
      var t=[0,1,2].filter(function(v){return mp2.indexOf(v)<0})[0];
      if(out[t]===2)return'120D';if(ind[t]===2)return'120U';return'120C'}
    return {'003':'003','012':'012','102':'102','201':'201','210':'210','300':'300'}[key];
  }
  var T=[];for(var m=0;m<64;m++)T.push(cls(m));return T})();
function mtCensus(n,E){                       // every triple, fine for the sizes used here
  var s=mtSet(n,E),has=function(a,b){return!!s[a*n+b]},c={};
  MT_NAMES.forEach(function(k){c[k]=0});
  for(var a=0;a<n;a++)for(var b=a+1;b<n;b++)for(var d=b+1;d<n;d++)c[mtCode(a,b,d,has)]++;
  return c;
}
function mtFFL(n,E){return mtCensus(n,E)['030T']}
// degree-preserving switching for directed graphs: a->b, c->d becomes a->d, c->b
function mtSwap(n,E,times,rnd){
  E=E.map(function(e){return e.slice()});var s=mtSet(n,E),m=E.length,done=0,tries=0;
  while(done<times&&tries<times*20){tries++;
    var i=Math.floor(rnd()*m),j=Math.floor(rnd()*m);if(i===j)continue;
    var a=E[i][0],b=E[i][1],c=E[j][0],d=E[j][1];
    if(a===d||c===b||a===c||b===d)continue;
    if(s[a*n+d]||s[c*n+b])continue;
    delete s[a*n+b];delete s[c*n+d];s[a*n+d]=1;s[c*n+b]=1;E[i]=[a,d];E[j]=[c,b];done++}
  return E;
}
function mtZ(real,rand){var mu=rand.reduce(function(a,b){return a+b},0)/rand.length;
  var sd=Math.sqrt(rand.reduce(function(a,b){return a+(b-mu)*(b-mu)},0)/Math.max(1,rand.length-1));
  return{mu:mu,sd:sd,z:sd>0?(real-mu)/sd:(real===mu?0:Infinity)}}
if(typeof module!=='undefined')module.exports={MT_NAMES:MT_NAMES,mtCensus:mtCensus,mtFFL:mtFFL,mtSwap:mtSwap,mtZ:mtZ};
