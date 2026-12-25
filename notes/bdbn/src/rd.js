// Simulated observation of a network: study bias, false positives, scored edges.
function rdRnd(seed){var x=seed>>>0||1;return function(){x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function rdNorm(r){var u=r()||1e-12,v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
// true network: every pair linked with chance p (all proteins alike); study effort lognormal with spread sig;
// a true edge is seen with chance 1 - exp(-a s_i s_j); a false edge appears with chance f s_i s_j / mean
function rdStudy(n,p,sig,a,f,seed){var r=rdRnd(seed),s=[],T=[],O=[],i,j;for(i=0;i<n;i++)s.push(Math.exp(sig*rdNorm(r)-sig*sig/2));
  for(i=0;i<n;i++)for(j=i+1;j<n;j++){var t=r()<p;if(t)T.push([i,j]);var q=t?1-Math.exp(-a*s[i]*s[j]):Math.min(1,f*s[i]*s[j]);if(r()<q)O.push([i,j,t?1:0])}
  return{s:s,T:T,O:O}}
function rdDeg(n,E){var d=[];for(var i=0;i<n;i++)d.push(0);E.forEach(function(e){d[e[0]]++;d[e[1]]++});return d}
function rdSpear(x,y){var rk=function(v){var o=v.map(function(a,i){return[a,i]}).sort(function(a,b){return a[0]-b[0]}),R=[];o.forEach(function(p,k){R[p[1]]=k});return R},a=rk(x),b=rk(y),n=x.length,ma=(n-1)/2,s=0,sa=0,sb=0;
  for(var i=0;i<n;i++){s+=(a[i]-ma)*(b[i]-ma);sa+=(a[i]-ma)*(a[i]-ma);sb+=(b[i]-ma)*(b[i]-ma)}return s/Math.sqrt(sa*sb)}
// scored candidate edges: true ones score Beta-like high, false ones low
function rdScores(nt,nf,seed){var r=rdRnd(seed),b=function(al,be){var x=0,y=0;for(var k=0;k<al;k++)x-=Math.log(r()||1e-12);for(k=0;k<be;k++)y-=Math.log(r()||1e-12);return x/(x+y)},S=[];
  for(var i=0;i<nt;i++)S.push([b(5,2),1]);for(i=0;i<nf;i++)S.push([b(2,5),0]);return S}
if(typeof module!=='undefined')module.exports={rdRnd:rdRnd,rdStudy:rdStudy,rdDeg:rdDeg,rdSpear:rdSpear,rdScores:rdScores};
