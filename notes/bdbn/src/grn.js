// Network inference from expression, and Boolean networks.
var GR_GENES=['A','B','C','D','E','F','G'];
var GR_TRUE=[['A','B',0.9],['A','C',0.8],['B','D',0.7],['C','D',0.6],['E','F',0.9],['F','G',-0.8]];
function grRnd(seed){var x=seed>>>0||1;return function(){x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function grNorm(r){var u=r()||1e-12,v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
// samples: genes in order A..G, each gene = sum of weight * regulator + noise
function grSample(n,noise,seed){var r=grRnd(seed),X=[];for(var s=0;s<n;s++){var x={};GR_GENES.forEach(function(g){var v=0,reg=false;GR_TRUE.forEach(function(e){if(e[1]===g){v+=e[2]*x[e[0]];reg=true}});x[g]=reg?v+noise*grNorm(r):grNorm(r)});X.push(GR_GENES.map(function(g){return x[g]}))}return X}
function grCor(X){var n=X.length,p=X[0].length,m=[],sd=[],C=[];for(var j=0;j<p;j++){var a=0;for(var i=0;i<n;i++)a+=X[i][j];m.push(a/n)}
  for(j=0;j<p;j++){var b=0;for(i=0;i<n;i++)b+=(X[i][j]-m[j])*(X[i][j]-m[j]);sd.push(Math.sqrt(b/n))}
  for(var a1=0;a1<p;a1++){C.push([]);for(var b1=0;b1<p;b1++){var c=0;for(i=0;i<n;i++)c+=(X[i][a1]-m[a1])*(X[i][b1]-m[b1]);C[a1].push(c/n/sd[a1]/sd[b1])}}return C}
// mutual information of two Gaussian variables with correlation r, in nats
function grMI(r){r=Math.min(Math.abs(r),0.999999);return -0.5*Math.log(1-r*r)}
// candidate edges above threshold; dpi removes the weakest edge of every triangle
function grInfer(C,th,dpi){var p=C.length,M=[],E=[];for(var i=0;i<p;i++){M.push([]);for(var j=0;j<p;j++)M[i].push(i===j?0:grMI(C[i][j]))}
  for(i=0;i<p;i++)for(j=i+1;j<p;j++)if(M[i][j]>=th)E.push([i,j,M[i][j]]);
  if(!dpi)return E;var has=function(a,b){return E.some(function(e){return(e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a)})};
  return E.filter(function(e){for(var k=0;k<p;k++){if(k===e[0]||k===e[1])continue;if(has(e[0],k)&&has(e[1],k)&&e[2]<Math.min(M[e[0]][k],M[e[1]][k]))return false}return true})}
function grScore(E){var T=GR_TRUE.map(function(e){return [GR_GENES.indexOf(e[0]),GR_GENES.indexOf(e[1])].sort().join()}),tp=E.filter(function(e){return T.indexOf([e[0],e[1]].sort().join())>=0}).length;
  return{tp:tp,fp:E.length-tp,fn:T.length-tp,prec:E.length?tp/E.length:0,rec:tp/T.length}}
// Boolean network: rules are functions of the state object; synchronous update
function grStep(rules,s){var t={};Object.keys(rules).forEach(function(g){t[g]=rules[g](s)?1:0});return t}
function grKey(s){return Object.keys(s).map(function(g){return s[g]}).join('')}
function grRun(rules,s,max){var seen={},path=[];max=max||64;for(var i=0;i<max;i++){var k=grKey(s);if(k in seen)return{path:path,cycle:path.slice(seen[k])};seen[k]=i;path.push(s);s=grStep(rules,s)}return{path:path,cycle:[]}}
function grAttractors(rules,genes){var A={},basin={};for(var c=0;c<1<<genes.length;c++){var s={};genes.forEach(function(g,i){s[g]=(c>>(genes.length-1-i))&1});var r=grRun(rules,s,1<<genes.length+1),keys=r.cycle.map(grKey),id=keys.slice().sort()[0];A[id]=keys;basin[id]=(basin[id]||0)+1}
  return Object.keys(A).map(function(id){return{states:A[id],basin:basin[id]}})}
if(typeof module!=='undefined')module.exports={GR_GENES:GR_GENES,GR_TRUE:GR_TRUE,grRnd:grRnd,grSample:grSample,grCor:grCor,grMI:grMI,grInfer:grInfer,grScore:grScore,grStep:grStep,grKey:grKey,grRun:grRun,grAttractors:grAttractors};
