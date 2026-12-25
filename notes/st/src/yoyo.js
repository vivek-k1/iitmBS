/* The three classes of the page: which class holds a method, and what the method calls ("^m" is super.m). */
const YO=(()=>{const up=['Student','Savings','Account'],C={Account:{close:['settle','notify'],settle:['fee'],fee:[],notify:[]},Savings:{settle:['^settle','bonus'],bonus:[]},Student:{fee:[]}};
  const run=type=>{const out=[],call=(m,from)=>{const k=up.slice(from).find(c=>m in C[c]);out.push([m,k]);for(const x of C[k][m])x[0]==='^'?call(x.slice(1),up.indexOf(k)+1):call(x,up.indexOf(type))};call('close',up.indexOf(type));return out};
  return{up,C,run}})();
if(typeof module!=='undefined')module.exports=YO;
