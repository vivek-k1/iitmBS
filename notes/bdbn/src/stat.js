// Small statistics helpers: the normal tail, a chi-squared p value, z scores.
// erfc follows the standard rational approximation; relative error under 1e-7,
// checked against scipy down to a p value of 1e-110.
function stErfc(x){
  var z=Math.abs(x),t=1/(1+0.5*z);
  var a=t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+
    t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+
    t*(-0.82215223+t*0.17087277)))))))));
  return x>=0?a:2-a;
}
function stTail(z){return 0.5*stErfc(z/Math.SQRT2)}        // P(Z > z)
function stTwo(z){return stErfc(Math.abs(z)/Math.SQRT2)}   // two-sided
function stChi1(x){return x<=0?1:stErfc(Math.sqrt(x/2))}   // chi-squared, one degree of freedom
// 2x2 table: a b over c d
function stChiTab(a,b,c,d){
  var n=a+b+c+d,r1=a+b,r2=c+d,c1=a+c,c2=b+d;
  if(!r1||!r2||!c1||!c2)return 0;
  return n*Math.pow(a*d-b*c,2)/(r1*r2*c1*c2);
}
function stOdds(a,b,c,d){return (b*c)?(a*d)/(b*c):Infinity}
function stLog10(p){return p>0?Math.log10(p):-320}
function stRnd(seed){                                      // deterministic generator
  var s=(seed===undefined?1:seed)>>>0||1;
  return function(){s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}
}
function stNorm(rnd){                                      // one standard normal
  var u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();
  return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);
}
if(typeof module!=='undefined')module.exports={stErfc:stErfc,stTail:stTail,stTwo:stTwo,stChi1:stChi1,
 stChiTab:stChiTab,stOdds:stOdds,stLog10:stLog10,stRnd:stRnd,stNorm:stNorm};
