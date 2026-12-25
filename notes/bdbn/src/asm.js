// Assembly on graphs. Edges are [from, to, label]. Euler paths by Hierholzer, Hamiltonian paths by search.
function asBal(E){var d={};E.forEach(function(e){d[e[0]]=d[e[0]]||{i:0,o:0};d[e[1]]=d[e[1]]||{i:0,o:0};d[e[0]].o++;d[e[1]].i++});return d}
function asStart(E){var d=asBal(E),s=null,t=null,bad=0;Object.keys(d).sort().forEach(function(v){var x=d[v].o-d[v].i;if(x===1){if(s)bad++;s=v}else if(x===-1){if(t)bad++;t=v}else if(x)bad++});
  if(bad||(!s)!==(!t))return null;return{s:s||Object.keys(d).sort()[0],t:t,cycle:!s}}
// Hierholzer: returns the list of edge indices in order, or null. order: which outgoing edge to try first
function asEuler(E,order){var st=asStart(E);if(!st)return null;var out={};E.forEach(function(e,i){(out[e[0]]=out[e[0]]||[]).push(i)});
  Object.keys(out).forEach(function(v){out[v].sort(order||function(a,b){return E[a][2]<E[b][2]?-1:E[a][2]>E[b][2]?1:a-b}).reverse()});
  var stack=[[st.s,-1]],path=[];while(stack.length){var top=stack[stack.length-1],L=out[top[0]];if(L&&L.length){var i=L.pop();stack.push([E[i][1],i])}else{stack.pop();if(top[1]>=0)path.push(top[1])}}
  path.reverse();return path.length===E.length?path:null}
function asSpellE(E,P){if(!P||!P.length)return '';var s=E[P[0]][0];P.forEach(function(i){s+=E[i][1].slice(-1)});return s}
// all Hamiltonian paths of an overlap graph on k-mers K (indices), capped
function asHam(K,cap){cap=cap||500;var n=K.length,adj=K.map(function(a){return K.map(function(b,j){return a.slice(1)===b.slice(0,-1)})}),out=[],used=Array(n).fill(false),steps=0;
  function go(p){steps++;if(out.length>=cap)return;if(p.length===n){out.push(p.slice());return}var u=p[p.length-1];for(var v=0;v<n;v++)if(!used[v]&&adj[u][v]){used[v]=true;p.push(v);go(p);p.pop();used[v]=false}}
  for(var s=0;s<n;s++){used[s]=true;go([s]);used[s]=false}return{paths:out,steps:steps}}
function asSpellK(K,P){var s=K[P[0]];for(var i=1;i<P.length;i++)s+=K[P[i]].slice(-1);return s}
// every distinct string spelled by an Euler path, capped
function asEulerAll(E,cap){cap=cap||50;var st=asStart(E);if(!st)return[];var used=Array(E.length).fill(false),out={},n=0,steps=0;
  function go(v,s,k){if(n>=cap||steps>2e5)return;steps++;if(k===E.length){if(!(s in out)){out[s]=1;n++}return}var tried={};for(var i=0;i<E.length;i++){if(used[i]||E[i][0]!==v||tried[E[i][2]])continue;tried[E[i][2]]=1;used[i]=true;go(E[i][1],s+E[i][1].slice(-1),k+1);used[i]=false}}
  var starts=st.cycle?[st.s]:[st.s];starts.forEach(function(v){go(v,v,0)});return Object.keys(out).sort()}
// coverage: fraction of a circular genome of length G covered by N reads of length L placed at random
function asCover(G,N,L,rnd){var c=new Uint8Array(G);for(var r=0;r<N;r++){var p=Math.floor(rnd()*G);for(var i=0;i<L;i++)c[(p+i)%G]=1}var z=0,gaps=0,prev=1;for(i=0;i<G;i++){if(!c[i]){z++;if(prev)gaps++}prev=c[i]}return{cov:c,uncovered:z/G,gaps:gaps}}
if(typeof module!=='undefined')module.exports={asBal:asBal,asStart:asStart,asEuler:asEuler,asSpellE:asSpellE,asHam:asHam,asSpellK:asSpellK,asEulerAll:asEulerAll,asCover:asCover};
