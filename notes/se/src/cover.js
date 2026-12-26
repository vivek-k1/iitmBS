/* fare(age, member): two ifs without else. A test is [age, member]. Coverage of lines, branches and paths. */
const COVER=(()=>{const lines=T=>new Set(T.flatMap(([a,m])=>[1,2,...(a<12?[3]:[]),4,...(m?[5]:[]),6])),branches=T=>new Set(T.flatMap(([a,m])=>['c'+(a<12),'m'+m])),paths=T=>new Set(T.map(([a,m])=>(a<12)+'-'+m));
  return{lines,branches,paths,of:T=>[lines(T).size/6,branches(T).size/4,paths(T).size/4]}})();
if(typeof module!=='undefined')module.exports=COVER;
