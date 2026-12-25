// Graph neural network pieces: normalised propagation, spectral filters, a two-layer GCN trained
// by hand-written backpropagation, attention weights, readouts, top-k pooling, colour refinement.
function gnProp(A){var n=A.length,T=A.map(function(r,i){return r.map(function(x,j){return x+(i===j?1:0)})}),d=T.map(function(r){return r.reduce(function(a,b){return a+b},0)});
  return T.map(function(r,i){return r.map(function(x,j){return x/Math.sqrt(d[i]*d[j])})})}
function gnMul(A,B){var n=A.length,m=B[0].length,k=B.length,C=[];for(var i=0;i<n;i++){C.push([]);for(var j=0;j<m;j++){var s=0;for(var t=0;t<k;t++)s+=A[i][t]*B[t][j];C[i].push(s)}}return C}
function gnT(A){return A[0].map(function(_,j){return A.map(function(r){return r[j]})})}
// spectral filtering of a signal f with gamma(lambda), using eigen-decomposition {val, vec}
function gnFilter(eg,f,gamma){var n=f.length,c=eg.vec.map(function(u){var s=0;for(var i=0;i<n;i++)s+=u[i]*f[i];return s}),out=[];
  for(var i=0;i<n;i++){var s=0;for(var k=0;k<n;k++)s+=eg.vec[k][i]*gamma(eg.val[k])*c[k];out.push(s)}return{coef:c,out:out}}
function gnSoft(r){var m=Math.max.apply(null,r),e=r.map(function(x){return Math.exp(x-m)}),s=e.reduce(function(a,b){return a+b},0);return e.map(function(x){return x/s})}
// GCN: Z = P relu(P X W1) W2, softmax, cross-entropy on labelled nodes
function gcnInit(din,h,c,rnd){var g=function(){var u=rnd()||1e-9,v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)},W1=[],W2=[],i,j;
  for(i=0;i<din;i++){W1.push([]);for(j=0;j<h;j++)W1[i].push(g()*Math.sqrt(2/(din+h)))}for(i=0;i<h;i++){W2.push([]);for(j=0;j<c;j++)W2[i].push(g()*Math.sqrt(2/(h+c)))}return{W1:W1,W2:W2}}
function gcnFwd(m,P,X){var PX=gnMul(P,X),S1=gnMul(PX,m.W1),H=S1.map(function(r){return r.map(function(x){return x>0?x:0})}),PH=gnMul(P,H),Z=gnMul(PH,m.W2),Y=Z.map(gnSoft);return{PX:PX,S1:S1,H:H,PH:PH,Z:Z,Y:Y}}
function gcnLoss(m,P,X,lab,mask,l2){var f=gcnFwd(m,P,X),s=0,k=0;mask.forEach(function(i){s-=Math.log(Math.max(1e-12,f.Y[i][lab[i]]));k++});s/=k;
  if(l2){m.W1.forEach(function(r){r.forEach(function(w){s+=l2/2*w*w})})}return s}
function gcnGrad(m,P,X,lab,mask,l2){var f=gcnFwd(m,P,X),n=X.length,c=m.W2[0].length,dZ=f.Y.map(function(r){return r.map(function(){return 0})});
  mask.forEach(function(i){for(var j=0;j<c;j++)dZ[i][j]=(f.Y[i][j]-(j===lab[i]?1:0))/mask.length});
  var gW2=gnMul(gnT(f.PH),dZ),dPH=gnMul(dZ,gnT(m.W2)),dH=gnMul(gnT(P),dPH),dS1=dH.map(function(r,i){return r.map(function(x,j){return f.S1[i][j]>0?x:0})}),gW1=gnMul(gnT(f.PX),dS1);
  if(l2)gW1=gW1.map(function(r,i){return r.map(function(x,j){return x+l2*m.W1[i][j]})});return{W1:gW1,W2:gW2}}
// Adam steps
function gcnTrain(m,P,X,lab,mask,epochs,lr,l2){var st={t:0,m1:null,v1:null,m2:null,v2:null},z=function(W){return W.map(function(r){return r.map(function(){return 0})})};st.m1=z(m.W1);st.v1=z(m.W1);st.m2=z(m.W2);st.v2=z(m.W2);
  for(var e=0;e<epochs;e++){var g=gcnGrad(m,P,X,lab,mask,l2);st.t++;[['W1','m1','v1'],['W2','m2','v2']].forEach(function(k){var W=m[k[0]],G=g[k[0]],M=st[k[1]],V=st[k[2]];
    for(var i=0;i<W.length;i++)for(var j=0;j<W[0].length;j++){M[i][j]=0.9*M[i][j]+0.1*G[i][j];V[i][j]=0.999*V[i][j]+0.001*G[i][j]*G[i][j];var mh=M[i][j]/(1-Math.pow(0.9,st.t)),vh=V[i][j]/(1-Math.pow(0.999,st.t));W[i][j]-=lr*mh/(Math.sqrt(vh)+1e-8)}})}return m}
// attention weights of node i over its neighbours and itself: scores a . [Wf_i || Wf_j], LeakyReLU, softmax
function gnAtt(fi,fjs,a,slope){slope=slope===undefined?0.2:slope;var e=fjs.map(function(fj){var s=0;for(var k=0;k<fi.length;k++)s+=a[k]*fi[k]+a[fi.length+k]*fj[k];return s>0?s:slope*s});return{e:e,alpha:gnSoft(e)}}
function gnRead(F,how){var d=F[0].length,o=[];for(var j=0;j<d;j++){var col=F.map(function(r){return r[j]});o.push(how==='max'?Math.max.apply(null,col):how==='sum'?col.reduce(function(a,b){return a+b},0):col.reduce(function(a,b){return a+b},0)/col.length)}return o}
// gPool: scores y = F p / |p|, keep top k
function gnTopK(F,p,k){var nrm=Math.sqrt(p.reduce(function(a,b){return a+b*b},0))||1,y=F.map(function(r){return r.reduce(function(a,x,j){return a+x*p[j]},0)/nrm}),idx=y.map(function(_,i){return i}).sort(function(a,b){return y[b]-y[a]||a-b}).slice(0,k);return{y:y,idx:idx}}
// colour refinement (1-WL): returns list of colour histograms per round
function gnWL(nb,rounds,init){var c=init?init.slice():nb.map(function(){return'1'}),H=[];for(var r=0;r<=rounds;r++){H.push(c.slice());c=nb.map(function(N,i){return c[i]+'|'+N.map(function(j){return c[j]}).sort().join(',')});
  var map={},k=0;c.slice().sort().forEach(function(x){if(!(x in map))map[x]=String.fromCharCode(65+(k++%26))+(k>26?k:'')});c=c.map(function(x){return map[x]})}return H}
if(typeof module!=='undefined')module.exports={gnProp:gnProp,gnMul:gnMul,gnT:gnT,gnFilter:gnFilter,gnSoft:gnSoft,gcnInit:gcnInit,gcnFwd:gcnFwd,gcnLoss:gcnLoss,gcnGrad:gcnGrad,gcnTrain:gcnTrain,gnAtt:gnAtt,gnRead:gnRead,gnTopK:gnTopK,gnWL:gnWL};
