/* Predicates for the logic chapters, also used by the questions at build time. Row 1 has every clause true. */
const B=(()=>{
  const parse=t=>{const k=(t.replace(/&&|∧/g,'&').replace(/\|\||∨/g,'|').replace(/⊕/g,'^').replace(/¬|~/g,'!').replace(/→/g,'->').match(/->|\S/g)||[]);let i=0;
    const at=()=>{const x=k[i++];if(x==='!'){const f=at();return e=>!f(e)}if(x==='('){const f=imp();if(k[i++]!==')')throw Error('bracket');return f}if(/^[a-e]$/.test(x||''))return e=>e[x];throw Error('sign')};
    const bin=(op,sub,f)=>()=>{let l=sub();while(k[i]===op){i++;const a=l,b=sub();l=e=>f(a(e),b(e))}return l};
    const and=bin('&',at,(x,y)=>x&&y),xor=bin('^',and,(x,y)=>x!==y),or=bin('|',xor,(x,y)=>x||y);
    function imp(){const l=or();if(k[i]==='->'){i++;const r=imp();return e=>!l(e)||r(e)}return l}
    const f=imp();if(i<k.length)throw Error('end');const v=[...new Set(k.filter(x=>/^[a-e]$/.test(x)))].sort();
    const rows=Array.from({length:2**v.length},(_,r)=>{const e=Object.fromEntries(v.map((x,j)=>[x,!(r>>(v.length-1-j)&1)]));return{n:r+1,e,p:f(e)}});return{f,v,rows}};
  /* does clause c decide the result in this row? */
  const act=(P,r,c)=>P.f({...r.e,[c]:!r.e[c]})!==r.p;
  const pairs=(P,c,kind,S=P.rows)=>{const A=S.filter(r=>act(P,r,c)),out=[];for(const x of A.filter(r=>r.e[c]))for(const y of A.filter(r=>!r.e[c]))if(kind==='GACC'||kind==='CACC'&&x.p!==y.p||kind==='RACC'&&P.v.every(z=>z===c||x.e[z]===y.e[z]))out.push([x.n,y.n]);return out};
  const met=(P,S,crit)=>crit==='PC'?S.some(r=>r.p)&&S.some(r=>!r.p):crit==='CC'?P.v.every(c=>S.some(r=>r.e[c])&&S.some(r=>!r.e[c])):crit==='CoC'?S.length===P.rows.length:P.v.every(c=>!pairs(P,c,crit).length||pairs(P,c,crit,S).length);
  /* the smallest number of rows that meets a criterion */
  const least=(P,crit)=>{let best=99;for(let m=0;m<2**P.rows.length;m++){const S=P.rows.filter((_,i)=>m>>i&1);if(S.length<best&&met(P,S,crit))best=S.length}return best};
  return{parse,act,pairs,met,least}})();
if(typeof module!=='undefined')module.exports=B;
