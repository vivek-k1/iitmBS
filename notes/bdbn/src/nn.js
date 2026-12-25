// A small feed-forward network: layers of weights W (out x in) and biases b, activation per hidden layer,
// sigmoid output and binary cross-entropy. Gradients by backpropagation.
var NN_ACT={relu:[function(z){return z>0?z:0},function(z,a){return z>0?1:0}],tanh:[function(z){return Math.tanh(z)},function(z,a){return 1-a*a}],
  sigmoid:[function(z){return 1/(1+Math.exp(-z))},function(z,a){return a*(1-a)}],linear:[function(z){return z},function(){return 1}]};
function nnRnd(seed){var x=seed>>>0||1;return function(){x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function nnInit(sizes,act,rnd){var L=[];for(var l=1;l<sizes.length;l++){var W=[],b=[],s=Math.sqrt((act==='relu'?2:1)/sizes[l-1]);
  for(var i=0;i<sizes[l];i++){W.push([]);b.push(0);for(var j=0;j<sizes[l-1];j++){var u=rnd()||1e-9,v=rnd();W[i].push(s*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v))}}L.push({W:W,b:b})}return{L:L,act:act}}
function nnFwd(net,x){var A=[x],Z=[];net.L.forEach(function(ly,l){var a=A[A.length-1],z=ly.W.map(function(r,i){var s=ly.b[i];for(var j=0;j<r.length;j++)s+=r[j]*a[j];return s});Z.push(z);
  var last=l===net.L.length-1,f=last?NN_ACT.sigmoid[0]:NN_ACT[net.act][0];A.push(z.map(f))});return{A:A,Z:Z,p:A[A.length-1][0]}}
function nnLoss(net,D,l2){var s=0;D.forEach(function(d){var p=Math.min(1-1e-12,Math.max(1e-12,nnFwd(net,d[0]).p));s-=d[1]?Math.log(p):Math.log(1-p)});s/=D.length;
  if(l2)net.L.forEach(function(ly){ly.W.forEach(function(r){r.forEach(function(w){s+=l2/2*w*w})})});return s}
function nnGrad(net,D,l2){var G=net.L.map(function(ly){return{W:ly.W.map(function(r){return r.map(function(){return 0})}),b:ly.b.map(function(){return 0})}});
  D.forEach(function(d){var f=nnFwd(net,d[0]),n=net.L.length,delta=[f.p-d[1]];
    for(var l=n-1;l>=0;l--){var a=f.A[l];for(var i=0;i<delta.length;i++){G[l].b[i]+=delta[i];for(var j=0;j<a.length;j++)G[l].W[i][j]+=delta[i]*a[j]}
      if(l>0){var nd=[];for(j=0;j<a.length;j++){var s=0;for(i=0;i<delta.length;i++)s+=net.L[l].W[i][j]*delta[i];nd.push(s*NN_ACT[net.act][1](f.Z[l-1][j],a[j]))}delta=nd}}});
  G.forEach(function(g,l){g.b=g.b.map(function(x){return x/D.length});g.W=g.W.map(function(r,i){return r.map(function(x,j){return x/D.length+(l2||0)*net.L[l].W[i][j]})})});return G}
function nnStep(net,D,lr,l2){var G=nnGrad(net,D,l2);net.L.forEach(function(ly,l){ly.b=ly.b.map(function(x,i){return x-lr*G[l].b[i]});ly.W=ly.W.map(function(r,i){return r.map(function(x,j){return x-lr*G[l].W[i][j]})})})}
// one epoch: batch size B (D.length for full batch, 1 for stochastic)
function nnEpoch(net,D,lr,B,rnd,l2){var idx=D.map(function(_,i){return i});for(var i=idx.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=idx[i];idx[i]=idx[j];idx[j]=t}
  var up=0;for(var s=0;s<idx.length;s+=B){nnStep(net,idx.slice(s,s+B).map(function(k){return D[k]}),lr,l2);up++}return up}
function nnAcc(net,D){return D.filter(function(d){return(nnFwd(net,d[0]).p>.5)===!!d[1]}).length/D.length}
// two interleaved half moons with noise
function nnMoons(n,noise,rnd){var D=[];for(var i=0;i<n;i++){var c=i%2,t=Math.PI*rnd(),x=c?1-Math.cos(t):Math.cos(t),y=c?0.5-Math.sin(t):Math.sin(t);
  var g=function(){var u=rnd()||1e-9,v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};D.push([[x+noise*g()-0.5,y+noise*g()-0.25],c])}return D}
function nnSoftmax(z){var m=Math.max.apply(null,z),e=z.map(function(x){return Math.exp(x-m)}),s=e.reduce(function(a,b){return a+b},0);return e.map(function(x){return x/s})}
if(typeof module!=='undefined')module.exports={NN_ACT:NN_ACT,nnRnd:nnRnd,nnInit:nnInit,nnFwd:nnFwd,nnLoss:nnLoss,nnGrad:nnGrad,nnStep:nnStep,nnEpoch:nnEpoch,nnAcc:nnAcc,nnMoons:nnMoons,nnSoftmax:nnSoftmax};
