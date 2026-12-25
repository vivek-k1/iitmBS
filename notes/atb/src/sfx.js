// Suffix structures and the Burrows-Wheeler transform. Texts end with $, and $ comes first in the alphabet
const sxCmp=(a,b)=>a<b?-1:a>b?1:0; // $ has a smaller code than all letters
const sxArray=T=>[...T].map((_,i)=>i).sort((a,b)=>sxCmp(T.slice(a),T.slice(b)));
const sxRot=T=>[...T].map((_,i)=>[T.slice(i)+T.slice(0,i),i]).sort((a,b)=>sxCmp(a[0],b[0]));
const sxBWT=T=>sxRot(T).map(x=>x[0].at(-1)).join('');
// last to first: position in the first column of the letter at place i of the last column
const sxLF=L=>{const F=[...L].map((c,i)=>[c,i]).sort((a,b)=>sxCmp(a[0],b[0])||a[1]-b[1]),o=[];F.forEach(([,i],k)=>o[i]=k);return o};
const sxInv=L=>{const lf=sxLF(L);let i=0,s='';for(let k=0;k<L.length-1;k++){s=L[i]+s;i=lf[i]}return s+'$'};
// backward search: list of [top,bottom,letter], bottom<top means nothing found
const sxBack=(L,p)=>{const F=[...L].sort(),first=c=>F.indexOf(c),cnt=(c,i)=>{let n=0;for(let k=0;k<i;k++)if(L[k]===c)n++;return n};let a=0,b=L.length-1;const st=[[a,b,'']];for(let k=p.length-1;k>=0;k--){const c=p[k],f=first(c);if(f<0){st.push([1,0,c]);break}const x=f+cnt(c,a),y=f+cnt(c,b+1)-1;a=x;b=y;st.push([a,b,c]);if(b<a)break}return st};
// trie of a list of words: node {c: {letter: node}}
const sxTrie=W=>{const r={c:{}};W.forEach((w,i)=>{let n=r;for(const x of w)n=n.c[x]=n.c[x]||{c:{}};n.leaf=i});return r};
const sxEdges=n=>Object.values(n.c).reduce((s,k)=>s+1+sxEdges(k),0);
const sxPress=n=>{const r={c:{},leaf:n.leaf};for(const[k,v]of Object.entries(n.c)){let l=k,x=v;while(Object.keys(x.c).length===1&&x.leaf===undefined){const[q,y]=Object.entries(x.c)[0];l+=q;x=y}r.c[l]=sxPress(x)}return r};
const sxSuffixes=(T,lone=true)=>[...T].map((_,i)=>T.slice(i)).filter(s=>lone||s!=='$');
const sxRLE=s=>s.replace(/(.)\1*/g,(m,c)=>c+m.length);
const sxRuns=s=>(s.match(/(.)\1*/g)||[]).length;
if(typeof module!=='undefined')module.exports={sxArray,sxRot,sxBWT,sxLF,sxInv,sxBack,sxTrie,sxEdges,sxPress,sxSuffixes,sxRLE,sxRuns};
