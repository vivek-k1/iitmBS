// Strings, k-mers and graphs of DNA, shared by several chapters
const dnComp={A:'T',C:'G',G:'C',T:'A'},dnRC=s=>[...s].reverse().map(c=>dnComp[c]).join('');
const dnCode=(()=>{const b='TCAG',a='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG',m={};let i=0;for(const x of b)for(const y of b)for(const z of b)m[x+y+z]=a[i++];return m})();
const dnName={A:'Ala',R:'Arg',N:'Asn',D:'Asp',C:'Cys',Q:'Gln',E:'Glu',G:'Gly',H:'His',I:'Ile',L:'Leu',K:'Lys',M:'Met',F:'Phe',P:'Pro',S:'Ser',T:'Thr',W:'Trp',Y:'Tyr',V:'Val','*':'Stop'};
const dnRNA=s=>s.replace(/T/g,'U');
// reads three letters at a time from the first letter, ends at a stop
const dnTranslate=s=>{const o=[];for(let i=0;i+3<=s.length;i+=3){const a=dnCode[s.slice(i,i+3)];o.push(a);if(a==='*')break}return o};
const dnKmers=(s,k)=>{const o=[];for(let i=0;i+k<=s.length;i++)o.push(s.slice(i,i+k));return o};
const dnCount=(s,k)=>{const m=new Map();for(const x of dnKmers(s,k))m.set(x,(m.get(x)||0)+1);return m};
const dnTop=(s,k)=>{const m=dnCount(s,k),b=Math.max(0,...m.values());return{n:b,w:[...m].filter(x=>x[1]===b).map(x=>x[0]).sort()}};
const dnHam=(a,b)=>{let d=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])d++;return d};
const dnNear=(p,d)=>{let S=new Set([p]);for(let r=0;r<d;r++){const T=new Set(S);for(const s of S)for(let i=0;i<s.length;i++)for(const c of 'ACGT')T.add(s.slice(0,i)+c+s.slice(i+1));S=T}return[...S]};
const dnApprox=(s,p,d)=>dnKmers(s,p.length).filter(x=>dnHam(x,p)<=d).length;
// k-mers of length k, at most d mismatches, most frequent; rc: count the reverse complement too
const dnTopD=(s,k,d,rc)=>{const m=new Map();for(const x of dnKmers(s,k))for(const y of dnNear(x,d))m.set(y,(m.get(y)||0)+1);if(rc){const q=new Map();for(const x of m.keys())for(const y of[x,dnRC(x)])q.set(y,(m.get(y)||0)+(m.get(dnRC(y))||0));m.clear();q.forEach((v,x)=>m.set(x,v))}const b=Math.max(...m.values());return{n:b,w:[...m].filter(x=>x[1]===b).map(x=>x[0]).sort()}};
const dnSkew=s=>{const o=[0];let v=0;for(const c of s){v+=c==='G'?1:c==='C'?-1:0;o.push(v)}return o};
const dnMin=s=>{const o=dnSkew(s),m=Math.min(...o);return o.map((v,i)=>v===m?i:-1).filter(i=>i>=0)};
// de Bruijn graph: nodes sorted, edges [from,to,k-mer] in the order given, parallel edges kept
const dnGraph=K=>{const E=K.map(x=>[x.slice(0,-1),x.slice(1),x]);return{V:[...new Set(E.flatMap(e=>[e[0],e[1]]))].sort(),E}};
// overlap graph: one node for every k-mer (repeats are separate nodes), an edge where suffix = prefix, no edge from a node to itself
const dnOverlap=K=>{const E=[];K.forEach((a,i)=>K.forEach((b,j)=>{if(i!==j&&a.slice(1)===b.slice(0,-1))E.push([i,j])}));return{V:K,E}};
// all different strings that use every k-mer exactly once (stops at cap)
const dnSpell=(K,cap=5000)=>{const out=new Set(),A=new Map();for(const x of K){const p=x.slice(0,-1);if(!A.has(p))A.set(p,new Map());const m=A.get(p);m.set(x.slice(1),(m.get(x.slice(1))||0)+1)}const n=K.length;
 const deg=new Map();for(const x of K){const p=x.slice(0,-1),q=x.slice(1);deg.set(p,(deg.get(p)||0)+1);deg.set(q,(deg.get(q)||0)-1)}const st=[...deg].filter(x=>x[1]===1).map(x=>x[0]),starts=st.length?st:[...deg.keys()];
 const go=(v,s,u)=>{if(out.size>=cap)return;if(u===n){out.add(s);return}const m=A.get(v);if(!m)return;for(const[w,c]of m)if(c){m.set(w,c-1);go(w,s+w.slice(-1),u+1);m.set(w,c)}};
 for(const v of starts)go(v,v,0);return[...out]};
const dnPairs=(s,k,d)=>{const o=[];for(let i=0;i+2*k+d<=s.length;i++)o.push([s.slice(i,i+k),s.slice(i+k+d,i+2*k+d)]);return o};
// strings spelled by the paired de Bruijn graph, only those whose two rows agree
const dnPairSpell=(P,k,d,cap=5000)=>{const out=new Set(),A=new Map(),deg=new Map(),j=(a,b)=>a+'|'+b;for(const[a,b]of P){const p=j(a.slice(0,-1),b.slice(0,-1)),q=j(a.slice(1),b.slice(1));if(!A.has(p))A.set(p,new Map());const m=A.get(p);m.set(q,(m.get(q)||0)+1);deg.set(p,(deg.get(p)||0)+1);deg.set(q,(deg.get(q)||0)-1)}
 const st=[...deg].filter(x=>x[1]===1).map(x=>x[0]),n=P.length;let seen=0;const go=(v,a,b,u)=>{if(++seen>200000||out.size>=cap)return;if(u===n){if(a.slice(k+d)===b.slice(0,a.length-k-d))out.add(a+b.slice(-(k+d)));return}const m=A.get(v);if(!m)return;for(const[w,c]of m)if(c){const[x,y]=w.split('|');m.set(w,c-1);go(w,a+x.slice(-1),b+y.slice(-1),u+1);m.set(w,c)}};
 for(const v of st.length?st:[...deg.keys()]){const[x,y]=v.split('|');go(v,x,y,0)}return[...out]};
const dnRnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const dnRandom=(n,R=Math.random)=>{let s='';for(let i=0;i<n;i++)s+='ACGT'[Math.floor(R()*4)];return s};
if(typeof module!=='undefined')module.exports={dnComp,dnRC,dnCode,dnName,dnRNA,dnTranslate,dnKmers,dnCount,dnTop,dnHam,dnNear,dnApprox,dnTopD,dnSkew,dnMin,dnGraph,dnOverlap,dnSpell,dnPairs,dnPairSpell,dnRnd,dnRandom};
