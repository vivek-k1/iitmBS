// A small network of the DeepBind kind: S is a list of rows [A,C,G,T]
const nwL='ACGT';
const nwOne=(s,pad=0)=>{const e=()=>[.25,.25,.25,.25],P=[...Array(pad)].map(e);return[...P,...[...s].map(c=>[...nwL].map(x=>+(x===c))),...P.map(e)]};
const nwDot=(S,i,M)=>M.reduce((a,r,j)=>a+r.reduce((b,x,l)=>b+x*S[i+j][l],0),0);
const nwConv=(S,M)=>[...Array(S.length-M.length+1)].map((_,i)=>nwDot(S,i,M));
const nwRect=(v,b)=>Math.max(0,v-b);
const nwSig=x=>1/(1+Math.exp(-x));
// one detector, maximum, logistic output. m={M,b,w,c}
const nwFor=(m,S)=>{const X=nwConv(S,m.M);let a=0;X.forEach((x,i)=>{if(x>X[a])a=i});const h=nwRect(X[a],m.b);return{X,a,h,p:nwSig(m.w*h+m.c)}};
const nwLoss=(m,D)=>D.reduce((s,[S,y])=>{const p=Math.min(1-1e-9,Math.max(1e-9,nwFor(m,S).p));return s-(y?Math.log(p):Math.log(1-p))},0)/D.length;
const nwAcc=(m,D)=>D.filter(([S,y])=>(nwFor(m,S).p>.5)===!!y).length/D.length;
const nwStep=(m,D,lr,dec=.002)=>{const k=m.M.length,G=m.M.map(()=>[0,0,0,0]);let gb=0,gw=0,gc=0;for(const[S,y]of D){const f=nwFor(m,S),e=f.p-y;gw+=e*f.h;gc+=e;if(f.h>0){gb-=e*m.w;for(let j=0;j<k;j++)for(let l=0;l<4;l++)G[j][l]+=e*m.w*S[f.a+j][l]}}const n=D.length;return{M:m.M.map((r,j)=>r.map((x,l)=>x-lr*(G[j][l]/n+dec*x))),b:m.b-lr*gb/n,w:m.w-lr*gw/n,c:m.c-lr*gc/n}};
const nwInit=(k,R)=>({M:[...Array(k)].map(()=>[0,0,0,0].map(()=>(R()-.5)*.4)),b:-.5,w:1,c:-.5});
// mutation map: (new - old) * max(0, old, new)
const nwMap=(f,s)=>{const p=f(s);return[...s].map((c,i)=>[...nwL].map(x=>{if(x===c)return 0;const q=f(s.slice(0,i)+x+s.slice(i+1));return(q-p)*Math.max(0,p,q)}))};
if(typeof module!=='undefined')module.exports={nwL,nwOne,nwConv,nwRect,nwSig,nwFor,nwLoss,nwAcc,nwStep,nwInit,nwMap};
