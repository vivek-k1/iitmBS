// In the search chapters $ is a sign of the text as well as the mark for formulas. fix() keeps formulas and turns every other $ into &#36;
const isMath=c=>!/[ACGTBN]{2}|^\s|\s$/.test(c)&&/^(\\|[a-z]\b|[a-z]_|[0-9]+\s*(\\|[-+/^]|$)|[0-9]|-|10|n|m\b|C_|E\b|O\()/.test(c)&&!/[a-z]{4,}\s+[a-z]{2,}/.test(c.replace(/\\[a-z]+(\{[^}]*\})?/gi,''));
const seen=[];
const fix=s=>typeof s!=='string'?s:s.replace(/\$\$[\s\S]+?\$\$|\$([^$\n]{1,160})\$|\$/g,(m,c)=>{if(m.startsWith('$$'))return m;if(c!==undefined&&isMath(c)){seen.push(c);return m}return c===undefined?'&#36;':'&#36;'+fix(c+'$')});
const deep=x=>typeof x==='string'?fix(x):Array.isArray(x)?x.map(deep):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,deep(v)])):x;
// for quiz files: all texts go through fix
const wrap=f=>api=>f({...api,...Object.fromEntries(['mcq','multiq','mc','multi'].map(k=>[k,(...a)=>api[k](...a.map((x,i)=>i<(k[2]==='q'||k==='multiq'?2:1)?x:deep(x)))])),num:(t,l,S,g)=>api.num(t,l,S,(...a)=>deep(g(...a))),nm:(k,S,g)=>api.nm(k,S,(...a)=>deep(g(...a)))});
module.exports={fix,deep,wrap,seen};
