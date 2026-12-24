/* seeded random numbers, so that every reader sees the same */
const tdRnd=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const tdG=R=>Math.sqrt(-2*Math.log(R()+1e-12))*Math.cos(6.283185307*R());
/* affinities of n tokens to 8 experts; two experts are popular from the start */
const tdAff=(()=>{const R=tdRnd(5),pop=[1.1,.8,.1,0,-.1,-.2,-.4,-.6];return Array.from({length:400},()=>pop.map(p=>p+tdG(R)))})();
const tdLoad=b=>{const L=Array(8).fill(0);for(const a of tdAff){const s=a.map((x,i)=>[x+b[i],i]).sort((x,y)=>y[0]-x[0]);L[s[0][1]]++;L[s[1][1]]++}return L};
const tdStep=(b,g)=>{const L=tdLoad(b);return b.map((x,i)=>x+(L[i]>100?-g:L[i]<100?g:0))};
/* facts in a sum of key times value with width d: share of signs that come back right */
const tdRecall=(n,d)=>{const R=tdRnd(11);let ok=0,T=Math.ceil(600/n);for(let t=0;t<T;t++){const K=Array.from({length:n},()=>{const v=Array.from({length:d},()=>tdG(R)),l=Math.hypot(...v);return v.map(x=>x/l)}),v=K.map(()=>R()<.5?-1:1),S=Array(d).fill(0);K.forEach((k,i)=>k.forEach((x,j)=>S[j]+=x*v[i]));K.forEach((k,i)=>{if(Math.sign(k.reduce((s,x,j)=>s+x*S[j],0))===v[i])ok++})}return ok/(T*n)};
const tdDraft=(p,k)=>p===1?k+1:(1-p**(k+1))/(1-p);
if(typeof document!=='undefined'){
(()=>{
  let b=Array(8).fill(0),t=0;const m=say(),pic=svg(440,240,'Load of eight experts');
  function draw(){const L=tdLoad(b);pic.replaceChildren(S('path',{d:'M10 170H430',class:'axis'}));L.forEach((n,i)=>{const h=n*.5,x=16+i*52;pic.append(S('rect',{x,y:170-h,width:40,height:h,class:n>110?'f-o':'f-b',style:'fill-opacity:.6'}),S('text',{x:x+20,y:188,class:'tick','text-anchor':'middle'},'E'+(i+1)),S('text',{x:x+20,y:210,class:'tick','text-anchor':'middle',style:'font-weight:700'},String(n)),S('text',{x:x+20,y:232,class:'tick','text-anchor':'middle'},neg(b[i],1)))});pic.append(S('path',{d:'M10 120H430',class:'ln',style:'stroke-dasharray:4 5'}));
    m.textContent=`400 tokens, two experts each. After ${t} step${t===1?'':'s'}, the busiest expert has ${Math.max(...L)} tokens and the idlest ${Math.min(...L)}. Below the bars: tokens, then the correction of the score.`}
  const go=k=>()=>{for(let i=0;i<k;i++){b=tdStep(b,.1);t++}draw()};
  body('d-balance').append(row(btn('One step',go(1)),btn('Ten steps',go(10)),btn('Start again',()=>{b=Array(8).fill(0);t=0;draw()},'btn quiet')),pic,m);draw();
})();
(()=>{
  let o=0,T=5;const O=[['all heads',2*128*128],['8 groups',2*8*128],['latent',576]],m=say(),pic=svg(440,136,'Memory for keys and values');
  const gb=(n,t)=>n*61*2*t*1000/1e9,fm=x=>x<10?x.toFixed(1):x.toFixed(0);
  function draw(){const t=2**T;pic.replaceChildren();O.forEach(([n,c],i)=>{const g=gb(c,t),y=8+i*42,W=Math.max(2,(Math.log10(g)+1.3)/5*240);pic.append(S('text',{x:2,y:y+20,class:'tick'},n),S('rect',{x:112,y,width:W,height:28,class:i===o?'f-o':'f-b',style:'fill-opacity:.6'}),S('text',{x:120+W,y:y+20,class:'tick'},fm(g)+' GB'))});
    m.textContent=`${t} 000 tokens, 61 layers, 2 bytes for each number. "${O[o][0]}" stores ${O[o][1]} numbers for each token and layer. The bars are drawn in powers of ten.`}
  body('d-cache').append(row(choice('Method',O.map((x,i)=>[x[0],i]),o,v=>{o=v;draw()})),pic,m,slider('Tokens',2,10,1,T,v=>2**v+' 000',v=>{T=v;draw()}));draw();
})();
(()=>{
  let n=8,d=64;const m=say(),pic=svg(440,190,'Share of facts that come back right'),N=[1,2,4,8,16,32,64,128,256],C={};const get=(n,d)=>C[n+'|'+d]??(C[n+'|'+d]=tdRecall(n,d));
  function draw(){const X=i=>44+i*47,Y=v=>150-(v-.5)*260;pic.replaceChildren(S('path',{d:'M34 14V150H430',class:'axis'}),S('text',{x:28,y:Y(1)+5,class:'tick','text-anchor':'end'},'1'),S('text',{x:28,y:Y(.5)+1,class:'tick','text-anchor':'end'},'.5'),S('path',{d:'M'+N.map((k,i)=>`${X(i)} ${Y(get(k,d)).toFixed(1)}`).join('L'),class:'c-b'}));N.forEach((k,i)=>pic.append(S('circle',{cx:X(i),cy:Y(get(k,d)),r:k===n?7:4,class:k===n?'f-o':'f-b'}),S('text',{x:X(i),y:172,class:'tick','text-anchor':'middle'},String(k))));
    const q=get(n,d);m.textContent=`${n} fact${n>1?'s':''} in a memory of ${d} numbers: ${(100*q).toFixed(0)} % come back right. `+(q>.99?'There is enough room.':q>.9?'Now and then they disturb each other.':'They lie on top of each other. Guessing would give 50 %.')}
  body('d-state').append(pic,m,slider('Facts',0,8,1,3,v=>String(2**v),v=>{n=2**v;draw()}),slider('Size',4,8,1,6,v=>String(2**v),v=>{d=2**v;draw()}));draw();
})();
(()=>{
  let p=.8,k=3;const m=say(),pic=svg(440,120,'Tokens for each pass of the large model');
  function draw(){const e=tdDraft(p,k);pic.replaceChildren();for(let i=0;i<=k;i++){const q=p**i;pic.append(S('rect',{x:8+i*70,y:20,width:60,height:44,rx:5,class:i?'f-b':'f-o',style:`fill-opacity:${(.08+.55*q).toFixed(3)}`}),S('text',{x:38+i*70,y:48,class:'lab','text-anchor':'middle'},(100*q).toFixed(0)+' %'),S('text',{x:38+i*70,y:88,class:'tick','text-anchor':'middle'},i+1+'.'))}
    m.textContent=`Each bar shows the probability of emitting at least that many tokens. The expected output is ${e.toFixed(2)} tokens for one pass of the large model.`}
  body('d-guess').append(pic,m,slider('Acceptance probability',.3,.95,.05,p,v=>(100*v).toFixed(0)+' %',v=>{p=v;draw()}),slider('Draft tokens',1,5,1,k,String,v=>{k=v;draw()}));draw();
})();
}
if(typeof module!=='undefined')module.exports={tdLoad,tdStep,tdRecall,tdDraft};
