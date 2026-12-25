// Three small drug molecules as heavy-atom graphs. Bonds: [a, b, order], order 1.5 for aromatic.
var MOLS={
 aspirin:{name:'Aspirin',el:['C','C','O','O','C','C','C','C','C','C','C','O','O'],ar:[0,0,0,0,1,1,1,1,1,1,0,0,0],
  B:[[0,1,1],[1,2,2],[1,3,1],[3,4,1],[4,5,1.5],[5,6,1.5],[6,7,1.5],[7,8,1.5],[8,9,1.5],[9,4,1.5],[9,10,1],[10,11,2],[10,12,1]]},
 paracetamol:{name:'Paracetamol',el:['C','C','O','N','C','C','C','C','O','C','C'],ar:[0,0,0,0,1,1,1,1,0,1,1],
  B:[[0,1,1],[1,2,2],[1,3,1],[3,4,1],[4,5,1.5],[5,6,1.5],[6,7,1.5],[7,8,1],[7,9,1.5],[9,10,1.5],[10,4,1.5]]},
 ibuprofen:{name:'Ibuprofen',el:['C','C','C','C','C','C','C','C','C','C','C','C','C','O','O'],ar:[0,0,0,0,1,1,1,1,1,1,0,0,0,0,0],
  B:[[0,1,1],[1,2,1],[1,3,1],[3,4,1],[4,5,1.5],[5,6,1.5],[6,7,1.5],[7,8,1.5],[8,9,1.5],[9,4,1.5],[7,10,1],[10,11,1],[10,12,1],[12,13,2],[12,14,1]]}};
var MO_VAL={C:4,N:3,O:2};
function moNb(m){var n=m.el.length,N=[];for(var i=0;i<n;i++)N.push([]);m.B.forEach(function(b){N[b[0]].push(b[1]);N[b[1]].push(b[0])});return N}
function moH(m){var s=m.el.map(function(){return 0});m.B.forEach(function(b){s[b[0]]+=b[2];s[b[1]]+=b[2]});return m.el.map(function(e,i){return Math.max(0,Math.round(MO_VAL[e]-s[i]))})}
// circular neighbourhood labels: round 0 is element, degree, hydrogens, aromatic; each round adds the sorted labels of neighbours with bond orders
function moLabels(m,R){var N=moNb(m),H=moH(m),bo={};m.B.forEach(function(b){bo[b[0]+','+b[1]]=b[2];bo[b[1]+','+b[0]]=b[2]});
  var lab=m.el.map(function(e,i){return e+(m.ar[i]?'ar':'')+'d'+N[i].length+'h'+H[i]}),all=[lab.slice()];
  for(var r=1;r<=R;r++){lab=lab.map(function(l,i){return'('+l+':'+N[i].map(function(j){return bo[i+','+j]+lab[j]}).sort().join(',')+')'});all.push(lab.slice())}return all}
function moSet(m,R){var s={};moLabels(m,R).forEach(function(L){L.forEach(function(x){s[x]=1})});return Object.keys(s)}
function moTanimoto(a,b){var A={},n=0;a.forEach(function(x){A[x]=1});b.forEach(function(x){if(A[x])n++});return n/(a.length+b.length-n)}
// atoms within k bonds
function moWithin(m,i,k){var N=moNb(m),d=m.el.map(function(){return-1}),Q=[i];d[i]=0;while(Q.length){var x=Q.shift();N[x].forEach(function(y){if(d[y]<0){d[y]=d[x]+1;Q.push(y)}})}return d.map(function(x){return x>=0&&x<=k})}
// walks of length k ending at each atom: all walks against non-backtracking walks (the directed-bond messages of D-MPNN)
function moWalks(m,k){var N=moNb(m),n=N.length,w=N.map(function(){return 1});for(var t=0;t<k;t++)w=N.map(function(L){return L.reduce(function(s,j){return s+w[j]},0)});
  var E=[];N.forEach(function(L,i){L.forEach(function(j){E.push([i,j])})});var c=E.map(function(){return 1});
  for(t=1;t<k;t++)c=E.map(function(e){return E.reduce(function(s,f,q){return s+(f[1]===e[0]&&f[0]!==e[1]?c[q]:0)},0)});
  var nb=N.map(function(){return 0});if(k>0)E.forEach(function(e,q){nb[e[1]]+=c[q]});else nb=N.map(function(){return 1});return{all:w,nb:nb}}
if(typeof module!=='undefined')module.exports={MOLS:MOLS,moNb:moNb,moH:moH,moLabels:moLabels,moSet:moSet,moTanimoto:moTanimoto,moWithin:moWithin,moWalks:moWalks};
