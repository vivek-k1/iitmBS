// Trees and distance matrices. Leaves are 0..n-1, inner nodes follow. An unrooted tree is {n,E}, E=[[u,v,length],…]
const trNear=(a,b)=>Math.abs(a-b)<1e-9;
const trAdj=E=>{const A={};E.forEach(([u,v,w],i)=>{(A[u]=A[u]||[]).push([v,w,i]);(A[v]=A[v]||[]).push([u,w,i])});return A};
const trDist=T=>{const A=trAdj(T.E),D=[];for(let s=0;s<T.n;s++){const d={[s]:0},q=[s];while(q.length){const u=q.pop();for(const[v,w]of A[u]||[])if(!(v in d)){d[v]=d[u]+w;q.push(v)}}D.push([...Array(T.n)].map((_,i)=>d[i]))}return D};
// three sums for four leaves, sorted from small to large: [[sum,text pair],…]
const trSums=(D,i,j,k,l)=>[[D[i][j]+D[k][l],[i,j,k,l]],[D[i][k]+D[j][l],[i,k,j,l]],[D[i][l]+D[j][k],[i,l,j,k]]].sort((a,b)=>a[0]-b[0]);
const trAdd=D=>{const n=D.length;for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++)if(D[i][j]>D[i][k]+D[k][j]+1e-9)return false;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)for(let l=k+1;l<n;l++){const s=trSums(D,i,j,k,l);if(!trNear(s[1][0],s[2][0]))return false}return true};
const trUltra=D=>{const n=D.length;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){const s=[D[i][j],D[i][k],D[j][k]].sort((a,b)=>a-b);if(!trNear(s[1],s[2]))return false}return true};
const trLimb=(D,j)=>{let b=null;const n=D.length;for(let i=0;i<n;i++)for(let k=i+1;k<n;k++)if(i!==j&&k!==j){const v=(D[i][j]+D[j][k]-D[i][k])/2;if(!b||v<b.v-1e-9)b={v,i,k}}return b};
// additive phylogeny: always removes the last leaf. steps: from the full matrix down to two leaves
const trPhylo=D0=>{const steps=[];const go=D=>{const n=D.length;if(n===2)return{n:2,E:[[0,1,D[0][1]]]};const m=n-1,L=trLimb(D,m),B=D.map((r,i)=>r.map((x,j)=>i!==j&&(i===m||j===m)?x-L.v:x));let p=null;for(let i=0;i<m&&!p;i++)for(let k=i+1;k<m&&!p;k++)if(trNear(B[i][k],B[i][m]+B[m][k]))p=[i,k];const x=B[p[0]][m],C=B.slice(0,m).map(r=>r.slice(0,m));steps.push({D,limb:L.v,li:L.i,lk:L.k,bald:B,i:p[0],k:p[1],x,trim:C});const T=go(C);return trInsert(T,p[0],p[1],x,L.v)};
  const T=go(D0);return{T,steps}};
// hang a new leaf (number T.n) on the way from i to k, x away from i; inner nodes move up by one
const trInsert=(T,i,k,x,len)=>{const m=T.n,sh=u=>u>=m?u+1:u,E=T.E.map(([u,v,w])=>[sh(u),sh(v),w]),A=trAdj(E),par={[i]:null},q=[i];while(q.length){const u=q.shift();for(const[v,w,e]of A[u])if(!(v in par)){par[v]=[u,w,e];q.push(v)}}const path=[];for(let v=k;v!==i;v=par[v][0])path.unshift([par[v][0],v,par[v][1],par[v][2]]);let d=0,at=null;let next=Math.max(m,...E.flat().filter((_,z)=>z%3<2))+1;
  for(const[u,v,w,e]of path){if(trNear(x,d)){at=u;break}if(x<d+w-1e-9){at=next;E.splice(e,1,[u,at,x-d],[at,v,d+w-x]);break}d+=w;if(trNear(x,d)){at=v;break}}
  if(at<m){const z=next;E.forEach(r=>{if(r[0]===at)r[0]=z;if(r[1]===at)r[1]=z});E.push([at,z,0]);at=z}E.push([m,at,len]);return{n:m+1,E}};
// UPGMA. steps: labels, D, pair, distance, age. nodes: {id,kids,age,size}
const trUPGMA=(D0,names)=>{let D=D0.map(r=>[...r]),C=names.map((x,i)=>({id:i,name:x,age:0,size:1}));const steps=[];let id=names.length;while(C.length>1){let b=[Infinity];for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++)if(D[i][j]<b[0]-1e-9)b=[D[i][j],i,j];const[d,i,j]=b,a=C[i],c=C[j],N={id:id++,name:a.name+c.name,age:d/2,size:a.size+c.size,kids:[a,c]};steps.push({names:C.map(x=>x.name),D,i,j,d,age:d/2,roots:C});const keep=[...C.keys()].filter(k=>k!==i&&k!==j),row=keep.map(k=>(D[i][k]*a.size+D[j][k]*c.size)/N.size);D=[...keep.map((k,z)=>[...keep.map(l=>D[k][l]),row[z]]),[...row,0]];C=[...keep.map(k=>C[k]),N]}return{root:C[0],steps}};
const trTot=D=>D.map(r=>r.reduce((a,b)=>a+b,0));
const trStar=D=>{const n=D.length,t=trTot(D);return D.map((r,i)=>r.map((x,j)=>i===j?0:(n-2)*x-t[i]-t[j]))};
// neighbour joining with the matrix (n-2)D-T-T. pick: optional function that chooses among equal pairs
const trNJ=(D0,names)=>{let D=D0.map(r=>[...r]),L=names.map((x,i)=>({id:i,name:x}));const E=[],steps=[];let id=names.length;while(L.length>2){const n=L.length,t=trTot(D),S=trStar(D);let b=[Infinity];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(S[i][j]<b[0]-1e-9)b=[S[i][j],i,j];const[s,i,j]=b,dl=(t[i]-t[j])/(n-2),li=(D[i][j]+dl)/2,lj=(D[i][j]-dl)/2,keep=[...L.keys()].filter(k=>k!==i&&k!==j),row=keep.map(k=>(D[k][i]+D[k][j]-D[i][j])/2),N={id:id++,name:L[i].name+L[j].name};steps.push({names:L.map(x=>x.name),D,t,S,i,j,s,dl,li,lj,row});E.push([L[i].id,N.id,li],[L[j].id,N.id,lj]);D=[...keep.map((k,z)=>[...keep.map(l=>D[k][l]),row[z]]),[...row,0]];L=[...keep.map(k=>L[k]),N]}
  steps.push({names:L.map(x=>x.name),D,last:true});E.push([L[0].id,L[1].id,D[0][1]]);return{T:{n:names.length,E},steps}};
// the splits of a tree: sets of leaves on the side without leaf 0, inner edges only
const trSplits=T=>{const A=trAdj(T.E),o=new Set();T.E.forEach(([u,v],e)=>{const s=[],seen={[u]:1},q=[v];seen[v]=1;while(q.length){const x=q.pop();if(x<T.n)s.push(x);for(const[y,,f]of A[x])if(f!==e&&!seen[y]){seen[y]=1;q.push(y)}}const t=s.includes(0)?[...Array(T.n).keys()].filter(x=>!s.includes(x)):s;if(t.length>1&&t.length<T.n-1)o.add(t.sort((a,b)=>a-b).join())});return o};
const trHam=S=>S.map(a=>S.map(b=>[...a].reduce((s,c,i)=>s+(c!==b[i]),0)));
// sequences that evolve along a tree: on an edge of length w every place changes with the probability w
const trEvolve=(T,len,R)=>{const A=trAdj(T.E),S={},go=(u,p,s)=>{S[u]=s;for(const[v,w]of A[u])if(v!==p)go(v,u,s.map(c=>R()<w?(c+1+Math.floor(R()*3))%4:c))};go(T.n,-1,[...Array(len)].map(()=>Math.floor(R()*4)));return[...Array(T.n)].map((_,i)=>S[i].map(c=>'ACGT'[c]).join(''))};
// bootstrap: draw columns with replacement, build the tree again, count how often each split appears
const trBoot=(S,rep,R)=>{const c={},n=S[0].length,nm=S.map(String);for(let q=0;q<rep;q++){const k=[...Array(n)].map(()=>Math.floor(R()*n)),B=S.map(s=>k.map(i=>s[i]).join(''));trSplits(trNJ(trHam(B),nm).T).forEach(x=>{c[x]=(c[x]||0)+1})}return c};
if(typeof module!=='undefined')module.exports={trNear,trAdj,trDist,trSums,trAdd,trUltra,trLimb,trPhylo,trInsert,trUPGMA,trTot,trStar,trNJ,trSplits,trHam,trEvolve,trBoot};
