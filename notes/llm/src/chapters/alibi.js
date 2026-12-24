const alSoft=a=>{const m=Math.max(...a),e=a.map(x=>Math.exp(x-m)),s=e.reduce((x,y)=>x+y,0);return e.map(x=>x/s)};
const alW=(s,m)=>alSoft(s.map((x,j)=>x-m*(s.length-1-j)));
const alSlope=(k,n)=>2**(-8*k/n);
/* how many of the newest tokens hold a share q of the weight if all scores are equal (text of length T) */
const alReach=(m,q,T)=>{const e=Math.exp(-m),tot=(1-e**T)/(1-e);let s=0,n=0;while(s<q*tot&&n<T){s+=e**n;n++}return n};
const alD={'Sine and cosine':[[512,20.05],[1012,43.54],[2512,132.41],[4512,209.37],[15512,406.01]],'RoPE':[[512,20.07],[1512,25.99],[4512,39.15]],'T5':[[512,19.65],[2512,20.41],[4512,25.91]],'ALiBi':[[512,19.73],[1012,18.73],[2512,18.41],[4512,18.41],[15512,18.31]]};
if(typeof document!=='undefined'){
(()=>{
  const S0=[1,1.2,.8,1.1,.9,1],W=['The','cat','from','next','door','sleeps'];let e=1;const V=[0,1/2,1/4,1/8,1/16,1/64],N=['0','1/2','1/4','1/8','1/16','1/64'],m=say(),pic=svg(440,244,'Attention weights with a penalty for distance');
  function draw(){const w=alW(S0,V[e]);pic.replaceChildren();W.forEach((t,j)=>{const x=8+j*72,h=w[j]*200;pic.append(S('rect',{x,y:166-h,width:62,height:Math.max(1,h),class:j===5?'f-o':'f-b',style:'fill-opacity:.6'}),S('text',{x:x+31,y:158-h,class:'tick','text-anchor':'middle'},w[j].toFixed(2)),S('text',{x:x+31,y:188,class:'lab','text-anchor':'middle',style:'font-size:15px'},t),S('text',{x:x+31,y:212,class:'tick','text-anchor':'middle'},V[e]?neg(-V[e]*(5-j),Math.max(1,V[e]<.1?2:2)):'0'),S('text',{x:x+31,y:234,class:'tick','text-anchor':'middle',style:'opacity:.75'},S0[j].toFixed(1)))});m.textContent=V[e]?`Slope ${N[e]}. Upper row of numbers: the penalty, lower row: the score. "sleeps" gives itself ${(100*w[5]).toFixed(0)} % and the first word ${(100*w[0]).toFixed(0)} %.`:'Without a penalty, the weights are almost equal. The model cannot see the order from them.'}
  body('d-penalty').append(row(choice('Slope',N.map((n,i)=>[n,i]),e,v=>{e=v;draw()})),pic,m);draw();
})();
(()=>{
  let k=1;const n=8,T=2000,m=say(),pic=svg(440,186,'Eight heads and how far they look');
  function draw(){pic.replaceChildren();for(let h=1;h<=n;h++){const r=alReach(alSlope(h,n),.9,T),y=4+(h-1)*22,w=Math.log10(r)/3.2*300;pic.append(S('text',{x:4,y:y+15,class:'tick'},`head ${h}`),S('rect',{x:70,y:y+2,width:w,height:16,class:h===k?'f-o':'f-b',style:'fill-opacity:.6'}),S('text',{x:76+w,y:y+15,class:'tick'},String(r)))}
    const r=alReach(alSlope(k,n),.9,T);m.textContent=`Head ${k} has the slope 1/${2**k}. If all scores are equal, ${r} token${r>1?'s':''} hold 90 % of its weight. The bars are drawn in powers of ten.`}
  body('d-slopes').append(pic,m,slider('Head',1,8,1,k,String,v=>{k=v;draw()}));draw();
})();
(()=>{
  let on='ALiBi';const H=236,m=say(),pic=svg(440,H,'Perplexity for longer and longer texts'),N=Object.keys(alD);
  function draw(){const X=v=>56+Math.log2(v/512)/5*330,Y=v=>14+(1-Math.log10(v/15)/Math.log10(30))*(H-64);pic.replaceChildren(S('path',{d:`M56 10V${H-50}H432`,class:'axis'}));[20,50,100,400].forEach(v=>pic.append(S('text',{x:48,y:Y(v)+4,class:'tick','text-anchor':'end'},String(v))));[512,2048,16384].forEach(v=>pic.append(S('text',{x:X(v),y:H-32,class:'tick','text-anchor':'middle'},String(v))));pic.append(S('text',{x:244,y:H-8,class:'lab','text-anchor':'middle'},'length of the text'));
    N.forEach(n=>pic.append(S('path',{d:'M'+alD[n].map(([a,b])=>`${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join('L'),class:n===on?'c-b':'ln',style:n===on?'':'opacity:.45'}),...(n===on?alD[n].map(([a,b])=>S('circle',{cx:X(a),cy:Y(b),r:4.5,class:'f-b'})):[])));
    const L=alD[on],l=L[L.length-1];m.textContent=`${on}: ${L[0][1].toFixed(1)} at the training length of 512, ${l[1].toFixed(1)} at ${l[0]}. `+({'Sine and cosine':'It breaks down at once.','RoPE':'It nearly doubles.','T5':'It holds for a long time, then it rises too.','ALiBi':'It even falls, because more context helps.'}[on])}
  body('d-far').append(row(choice('Method',N.map(n=>[n,n]),on,v=>{on=v;draw()})),pic,m);draw();
})();
}
if(typeof module!=='undefined')module.exports={alSoft,alW,alSlope,alReach};
