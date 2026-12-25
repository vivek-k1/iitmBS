// Clustering: points are arrays of numbers
const cuRnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cuGauss=R=>{let u,v,s;do{u=2*R()-1;v=2*R()-1;s=u*u+v*v}while(s>=1||s===0);return u*Math.sqrt(-2*Math.log(s)/s)};
const cuD2=(a,b)=>a.reduce((s,x,i)=>s+(x-b[i])**2,0);
const cuNear=(p,C)=>{let b=0;for(let k=1;k<C.length;k++)if(cuD2(p,C[k])<cuD2(p,C[b])-1e-12)b=k;return b};
const cuMean=P=>P[0].map((_,i)=>P.reduce((s,p)=>s+p[i],0)/P.length);
const cuErr=(P,C)=>P.reduce((s,p)=>s+cuD2(p,C[cuNear(p,C)]),0)/P.length;
// rounds counts the last round too, in which nothing changes any more. An empty cluster keeps its centre
const cuLloyd=(P,C0,max=200)=>{let C=C0.map(c=>[...c]);const H=[C];for(let r=1;r<=max;r++){const a=P.map(p=>cuNear(p,C)),N=C.map((c,k)=>{const q=P.filter((_,i)=>a[i]===k);return q.length?cuMean(q):c});const same=N.every((c,k)=>cuD2(c,C[k])<1e-18);C=N;H.push(C);if(same)return{C,a,rounds:r,H,err:cuErr(P,C)}}return{C,a:P.map(p=>cuNear(p,C)),rounds:max,H,err:cuErr(P,C)}};
const cuPick=(P,k,R)=>{const i=[...P.keys()],o=[];while(o.length<k)o.push(P[i.splice(Math.floor(R()*i.length),1)[0]]);return o};
const cuPlus=(P,k,R)=>{const C=[P[Math.floor(R()*P.length)]];while(C.length<k){const w=P.map(p=>cuD2(p,C[cuNear(p,C)])),t=w.reduce((a,b)=>a+b,0);let u=R()*t,i=0;while(i<w.length-1&&(u-=w[i])>0)i++;C.push(P[i])}return C};
const cuFar=(P,k,i0=0)=>{const C=[P[i0]];while(C.length<k){let b=0;P.forEach((p,i)=>{if(cuD2(p,C[cuNear(p,C)])>cuD2(P[b],C[cuNear(P[b],C)])+1e-12)b=i});C.push(P[b])}return C};
// soft responsibilities with stiffness b and plain distances (pow 1) or squared ones (pow 2)
const cuSoft=(p,C,b,pow=1)=>{const e=C.map(c=>-b*(pow===2?cuD2(p,c):Math.sqrt(cuD2(p,c)))),m=Math.max(...e),w=e.map(x=>Math.exp(x-m)),t=w.reduce((a,z)=>a+z,0);return w.map(x=>x/t)};
const cuN=(x,m,v)=>Math.exp(-((x-m)**2)/(2*v))/Math.sqrt(2*Math.PI*v);
// one-dimensional mixture of normal distributions: M=[[weight,mean,variance],…]
const cuResp=(x,M)=>{const w=M.map(([p,m,v])=>p*cuN(x,m,v)),t=w.reduce((a,b)=>a+b,0);return w.map(z=>t?z/t:1/M.length)};
const cuLL=(X,M)=>X.reduce((s,x)=>s+Math.log(M.reduce((t,[p,m,v])=>t+p*cuN(x,m,v),0)),0);
const cuEM=(X,M,floor=0)=>{const R=X.map(x=>cuResp(x,M));return M.map((_,k)=>{const n=R.reduce((s,r)=>s+r[k],0),m=R.reduce((s,r,i)=>s+r[k]*X[i],0)/n,v=R.reduce((s,r,i)=>s+r[k]*(X[i]-m)**2,0)/n;return[n/X.length,m,Math.max(v,floor)]})};
if(typeof module!=='undefined')module.exports={cuRnd,cuGauss,cuD2,cuNear,cuMean,cuErr,cuLloyd,cuPick,cuPlus,cuFar,cuSoft,cuN,cuResp,cuLL,cuEM};
