// Node embeddings: matrices of a graph, eigen-decomposition, Laplacian eigenmaps, factorisation,
// random walks (uniform and node2vec), skip-gram with negative sampling, link prediction scores.
function emAdj(n,E){var A=[];for(var i=0;i<n;i++){A.push([]);for(var j=0;j<n;j++)A[i].push(0)}E.forEach(function(e){A[e[0]][e[1]]=1;A[e[1]][e[0]]=1});return A}
function emDeg(A){return A.map(function(r){return r.reduce(function(a,b){return a+b},0)})}
function emLap(A){var d=emDeg(A);return A.map(function(r,i){return r.map(function(x,j){return(i===j?d[i]:0)-x})})}
function emInc(n,E){var B=[];for(var i=0;i<n;i++){B.push([]);for(var k=0;k<E.length;k++)B[i].push(E[k][0]===i||E[k][1]===i?1:0)}return B}
// cyclic Jacobi for a symmetric matrix: values ascending, vectors as columns of V
function emEig(M){var n=M.length,a=M.map(function(r){return r.slice()}),V=[],i,j,k,p,q;for(i=0;i<n;i++){V.push([]);for(j=0;j<n;j++)V[i].push(i===j?1:0)}
  for(var sweep=0;sweep<100;sweep++){var off=0;for(p=0;p<n;p++)for(q=p+1;q<n;q++)off+=a[p][q]*a[p][q];if(off<1e-22)break;
    for(p=0;p<n;p++)for(q=p+1;q<n;q++){if(Math.abs(a[p][q])<1e-15)continue;var th=(a[q][q]-a[p][p])/(2*a[p][q]),t=(th>=0?1:-1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),s=t*c;
      for(k=0;k<n;k++){var akp=a[k][p],akq=a[k][q];a[k][p]=c*akp-s*akq;a[k][q]=s*akp+c*akq}
      for(k=0;k<n;k++){var apk=a[p][k],aqk=a[q][k];a[p][k]=c*apk-s*aqk;a[q][k]=s*apk+c*aqk}
      for(k=0;k<n;k++){var vkp=V[k][p],vkq=V[k][q];V[k][p]=c*vkp-s*vkq;V[k][q]=s*vkp+c*vkq}}}
  var idx=[];for(i=0;i<n;i++)idx.push(i);idx.sort(function(x,y){return a[x][x]-a[y][y]});
  return{val:idx.map(function(i){return a[i][i]}),vec:idx.map(function(c){return V.map(function(r){return r[c]})})}}
// fix sign: largest entry positive, so pictures do not flip between runs
function emSign(v){var m=0;v.forEach(function(x,i){if(Math.abs(x)>Math.abs(v[m]))m=i});return v[m]<0?v.map(function(x){return-x}):v}
// Laplacian eigenmaps: L y = lambda D y, via the symmetric normalised form; returns n x d coordinates
function emEigenmap(A,d){var n=A.length,g=emDeg(A),L=emLap(A),N=L.map(function(r,i){return r.map(function(x,j){return x/Math.sqrt(g[i]*g[j])})}),e=emEig(N),Y=[];
  for(var i=0;i<n;i++)Y.push([]);for(var c=1;c<=d;c++){var v=emSign(e.vec[c].map(function(x,i){return x/Math.sqrt(g[i])}));v.forEach(function(x,i){Y[i].push(x)})}return{Y:Y,val:e.val}}
// rank-d factorisation of a symmetric similarity S: Z = U_d sqrt(lambda_d) using the largest eigenvalues
function emFactor(S,d){var e=emEig(S),n=S.length,Z=[];for(var i=0;i<n;i++)Z.push([]);for(var c=n-1;c>=n-d;c--){var l=Math.max(e.val[c],0),v=emSign(e.vec[c]);v.forEach(function(x,i){Z[i].push(x*Math.sqrt(l))})}return{Z:Z,val:e.val}}
function emDot(a,b){var s=0;for(var i=0;i<a.length;i++)s+=a[i]*b[i];return s}
// squared reconstruction loss over all ordered pairs (or only edges, when onlyE)
function emLoss(S,Z,onlyE){var s=0;for(var i=0;i<S.length;i++)for(var j=0;j<S.length;j++){if(onlyE&&!S[i][j])continue;var r=S[i][j]-emDot(Z[i],Z[j]);s+=r*r}return s}
function emRnd(seed){var x=seed>>>0||1;return function(){x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function emNb(A){return A.map(function(r){var o=[];r.forEach(function(x,j){if(x)o.push(j)});return o})}
// node2vec walk: p return, q in-out; p = q = 1 gives the uniform walk of DeepWalk
function emWalk(nb,start,T,p,q,rnd){var w=[start];while(w.length<T){var cur=w[w.length-1],N=nb[cur];if(!N.length)break;
  if(w.length===1||(p===1&&q===1)){w.push(N[Math.floor(rnd()*N.length)]);continue}
  var prev=w[w.length-2],wt=N.map(function(x){return x===prev?1/p:nb[prev].indexOf(x)>=0?1:1/q}),tot=wt.reduce(function(a,b){return a+b},0),r=rnd()*tot,k=0;
  while(r>wt[k]){r-=wt[k];k++}w.push(N[k])}return w}
function emWalks(nb,m,T,p,q,rnd){var W=[];for(var r=0;r<m;r++)for(var u=0;u<nb.length;u++)W.push(emWalk(nb,u,T,p,q,rnd));return W}
// co-occurrence pairs within a window
function emPairs(W,win){var P=[];W.forEach(function(w){for(var i=0;i<w.length;i++)for(var j=Math.max(0,i-win);j<=Math.min(w.length-1,i+win);j++)if(j!==i)P.push([w[i],w[j]])});return P}
// skip-gram with negative sampling; returns input vectors Z
function emSkip(n,P,d,epochs,neg,lr,rnd){var Z=[],C=[],i,k;for(i=0;i<n;i++){Z.push([]);C.push([]);for(k=0;k<d;k++){Z[i].push((rnd()-.5)/d);C[i].push(0)}}
  var sg=function(x){return 1/(1+Math.exp(-x))};
  for(var ep=0;ep<epochs;ep++){var a=lr*(1-ep/epochs)+lr*1e-3;for(var t=0;t<P.length;t++){var u=P[t][0],v=P[t][1],g=Z[u].map(function(){return 0});
    for(var s=0;s<=neg;s++){var c=s?Math.floor(rnd()*n):v,lab=s?0:1;if(s&&c===v)continue;var f=sg(emDot(Z[u],C[c])),e=a*(lab-f);for(k=0;k<d;k++){g[k]+=e*C[c][k];C[c][k]+=e*Z[u][k]}}
    for(k=0;k<d;k++)Z[u][k]+=g[k]}}return Z}
// edge operators
var EM_OPS={average:function(a,b){return a.map(function(x,i){return(x+b[i])/2})},hadamard:function(a,b){return a.map(function(x,i){return x*b[i]})},
  l1:function(a,b){return a.map(function(x,i){return Math.abs(x-b[i])})},l2:function(a,b){return a.map(function(x,i){return(x-b[i])*(x-b[i])})}};
// area under the ROC curve from scores of positives and negatives
function emAUC(pos,neg){var s=0;pos.forEach(function(p){neg.forEach(function(q){s+=p>q?1:p===q?.5:0})});return s/(pos.length*neg.length)}
function emCN(nb,a,b){return nb[a].filter(function(x){return nb[b].indexOf(x)>=0}).length}
function emAA(nb,a,b){return nb[a].filter(function(x){return nb[b].indexOf(x)>=0}).reduce(function(s,x){return s+1/Math.log(nb[x].length)},0)}
// logistic regression by gradient descent; X rows, y 0/1; returns weights with bias last
function emLogit(X,y,it,lr,l2){var d=X[0].length,w=[];for(var k=0;k<=d;k++)w.push(0);it=it||300;lr=lr||0.5;l2=l2||1e-3;
  for(var t=0;t<it;t++){var g=w.map(function(){return 0});X.forEach(function(x,i){var z=w[d];for(var k=0;k<d;k++)z+=w[k]*x[k];var e=1/(1+Math.exp(-z))-y[i];for(k=0;k<d;k++)g[k]+=e*x[k];g[d]+=e});
    for(var k=0;k<=d;k++)w[k]-=lr*(g[k]/X.length+(k<d?l2*w[k]:0))}return w}
function emPred(w,x){var d=x.length,z=w[d];for(var k=0;k<d;k++)z+=w[k]*x[k];return 1/(1+Math.exp(-z))}
// planted groups: k groups of size s, edge chance pin inside, pout across
function emPlant(k,s,pin,pout,rnd){var n=k*s,E=[];for(var i=0;i<n;i++)for(var j=i+1;j<n;j++){var same=Math.floor(i/s)===Math.floor(j/s);if(rnd()<(same?pin:pout))E.push([i,j])}return{n:n,E:E,g:Array.from({length:n},function(_,i){return Math.floor(i/s)})}}
// gradient descent on sum over pairs u != v of (S_uv - z_u . z_v)^2
function emFit(S,Z,steps,lr){var n=S.length,d=Z[0].length;for(var t=0;t<steps;t++){var G=Z.map(function(z){return z.map(function(){return 0})});
  for(var u=0;u<n;u++)for(var v=0;v<n;v++){if(u===v)continue;var r=S[u][v]-emDot(Z[u],Z[v]);for(var k=0;k<d;k++){G[u][k]-=2*r*Z[v][k];G[v][k]-=2*r*Z[u][k]}}
  for(u=0;u<n;u++)for(k=0;k<d;k++)Z[u][k]-=lr*G[u][k]}return Z}
function emPairLoss(S,Z){var s=0;for(var u=0;u<S.length;u++)for(var v=0;v<S.length;v++)if(u!==v){var r=S[u][v]-emDot(Z[u],Z[v]);s+=r*r}return s}
// link prediction under two splits: 'edge' hides random edges; 'node' hides every edge of a set of held-out nodes
function emSplit(seed,mode){var r=emRnd(seed*977),G=emPlant(4,20,0.3,0.03,r),A=emAdj(G.n,G.E),test=[],train=[];
  if(mode==='edge'){var E=G.E.slice();for(var i=E.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=E[i];E[i]=E[j];E[j]=t}var nt=Math.round(E.length*0.2);test=E.slice(0,nt);train=E.slice(nt)}
  else{var hold={};while(Object.keys(hold).length<8)hold[Math.floor(r()*G.n)]=1;G.E.forEach(function(e){(hold[e[0]]||hold[e[1]]?test:train).push(e)})}
  var nb=emNb(emAdj(G.n,train)),neg=[];while(neg.length<test.length){var a=Math.floor(r()*G.n),b=Math.floor(r()*G.n);if(a!==b&&!A[a][b]&&(mode==='edge'||hold[a]||hold[b]))neg.push([a,b])}
  var Z=emSkip(G.n,emPairs(emWalks(nb,10,10,1,1,r),3),16,5,4,0.05,r),f=function(e){return emDot(Z[e[0]],Z[e[1]])},g=function(e){return emCN(nb,e[0],e[1])};
  return{dw:emAUC(test.map(f),neg.map(f)),cn:emAUC(test.map(g),neg.map(g)),nt:test.length}}
if(typeof module!=='undefined')module.exports={emAdj:emAdj,emDeg:emDeg,emLap:emLap,emInc:emInc,emEig:emEig,emSign:emSign,emEigenmap:emEigenmap,emFactor:emFactor,emDot:emDot,emLoss:emLoss,emRnd:emRnd,emNb:emNb,emWalk:emWalk,emWalks:emWalks,emPairs:emPairs,emSkip:emSkip,EM_OPS:EM_OPS,emAUC:emAUC,emCN:emCN,emAA:emAA,emLogit:emLogit,emPred:emPred,emPlant:emPlant,emFit:emFit,emPairLoss:emPairLoss,emSplit:emSplit};
