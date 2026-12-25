/* A small test set: which modules each test touches, and how long it runs (minutes). */
const SUITE=(()=>{const mods=['Login','Search','Cart','Pay','Mail'],tests=[['T1',['Login'],2],['T2',['Login','Search'],4],['T3',['Search'],3],['T4',['Search','Cart'],5],['T5',['Cart','Pay'],8],['T6',['Pay','Mail'],6]];
  const pick=ch=>tests.filter(t=>t[1].some(m=>ch.includes(m))),time=T=>T.reduce((s,t)=>s+t[2],0);return{mods,tests,pick,time}})();
if(typeof module!=='undefined')module.exports=SUITE;
