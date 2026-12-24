/* byte pair encoding and WordPiece on a small corpus: C is a list of [word, count] */
const bpInit=C=>C.map(([w,n])=>({w,n,t:[...w,'_']}));
const bpUni=S=>{const m=new Map();S.forEach(x=>x.t.forEach(a=>m.set(a,(m.get(a)||0)+x.n)));return m};
const bpPairs=S=>{const m=new Map();S.forEach(x=>{for(let i=0;i+1<x.t.length;i++){const k=x.t[i]+' '+x.t[i+1];m.set(k,(m.get(k)||0)+x.n)}});return m};
const bpJoin=(t,a,b)=>{const o=[];for(let i=0;i<t.length;i++)if(t[i]===a&&t[i+1]===b){o.push(a+b);i++}else o.push(t[i]);return o};
const bpMerge=(S,k)=>{const [a,b]=k.split(' ');return S.map(x=>({...x,t:bpJoin(x.t,a,b)}))};
const bpBest=S=>[...bpPairs(S)].reduce((m,x)=>!m||x[1]>m[1]?x:m,null);
const bpScores=S=>{const u=bpUni(S);return[...bpPairs(S)].map(([k,n])=>{const [a,b]=k.split(' ');return{k,n,s:n/(u.get(a)*u.get(b))}})};
const bpSize=S=>S.reduce((s,x)=>s+x.n*x.t.length,0);
const bpApply=(w,M)=>M.reduce((t,k)=>bpJoin(t,...k.split(' ')),[...w,'_']);
if(typeof module!=='undefined')module.exports={bpInit,bpUni,bpPairs,bpMerge,bpBest,bpScores,bpSize,bpApply};
