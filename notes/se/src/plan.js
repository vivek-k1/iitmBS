/* Sums of project management: COCOMO and the critical path; also used by the questions at build time. */
const PLAN=(()=>{
  const COCOMO={organic:[2.4,1.05,2.5,.38],'semi-detached':[3,1.12,2.5,.35],embedded:[3.6,1.2,2.5,.32]};
  const effort=(k,t,eaf=1)=>COCOMO[t][0]*k**COCOMO[t][1]*eaf,months=(E,t)=>COCOMO[t][2]*E**COCOMO[t][3];
  /* tasks: {A:[days,[tasks before it]]}, in an order in which each task comes after those it needs */
  const cpm=T=>{const n=Object.keys(T),es={},ls={};n.forEach(t=>es[t]=Math.max(0,...T[t][1].map(p=>es[p]+T[p][0])));const end=Math.max(...n.map(t=>es[t]+T[t][0]));
    [...n].reverse().forEach(t=>ls[t]=Math.min(end,...n.filter(x=>T[x][1].includes(t)).map(x=>ls[x]))-T[t][0]);
    return{es,ls,end,slack:Object.fromEntries(n.map(t=>[t,ls[t]-es[t]])),critical:n.filter(t=>ls[t]===es[t])}};
  return{COCOMO,effort,months,cpm}})();
if(typeof module!=='undefined')module.exports=PLAN;
