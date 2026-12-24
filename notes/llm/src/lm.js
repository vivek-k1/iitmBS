/* a tiny language model: it counts which word follows which */
const lmText='i like tea . i like coffee . i like to read . i like to read a book . she likes tea . she likes to read a good book . the tea is hot . the coffee is cold . the book is good . i drink hot tea . she drinks cold coffee . we read the book . we like the tea .'.split(' ');
const lmNext=w=>{const c={};lmText.forEach((x,i)=>{if(x===w&&i+1<lmText.length)c[lmText[i+1]]=(c[lmText[i+1]]||0)+1});const s=Object.values(c).reduce((a,b)=>a+b,0);return Object.entries(c).map(([k,v])=>[k,v/s,v]).sort((a,b)=>b[1]-a[1])};
const lmDraw=(L,u)=>{let s=0;for(const [w,p] of L){s+=p;if(u<s)return w}return L[L.length-1][0]};
/* tau 0 takes the largest; otherwise the shares are bent by the temperature */
const lmStep=(w,tau,u)=>{const L=lmNext(w);if(!tau)return L[0][0];const q=L.map(x=>x[1]**(1/tau)),s=q.reduce((a,b)=>a+b,0);return lmDraw(L.map((x,i)=>[x[0],q[i]/s]),u)};
const lmWrite=(start,n,tau,rnd)=>{const o=[start];for(let i=1;i<n;i++)o.push(lmStep(o[i-1],tau,rnd()));return o};
if(typeof module!=='undefined')module.exports={lmText,lmNext,lmStep,lmWrite};
