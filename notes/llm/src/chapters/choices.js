const chErf=x=>{const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x<0?-y:y};
const chAct={ReLU:x=>Math.max(0,x),GELU:x=>x*.5*(1+chErf(x/Math.SQRT2)),Swish:x=>x/(1+Math.exp(-x))};
const chLN=h=>{const u=h.reduce((a,b)=>a+b,0)/h.length,s=Math.sqrt(h.reduce((a,b)=>a+(b-u)**2,0)/h.length);return h.map(v=>s?(v-u)/s:0)};
const chRMS = (h, scale, epsilon = 1e-8) => {
  const meanSquare = h.reduce((sum, value) => sum + value * value, 0) / h.length;
  const denominator = Math.sqrt(meanSquare + epsilon);
  return h.map((value, i) => value * (scale?.[i] ?? 1) / denominator);
};
if(typeof document!=='undefined'){
(()=>{
  const K=['Learns by','Optimiser','Activation','Norm','Attention','Position','Layers','Weights'],M={'GPT-1':['next token','Adam','GELU','LayerNorm, after','all heads full','learned','12','0.12 bn'],'GPT-3':['next token','Adam','GELU','LayerNorm, before','full and sparse in turn','learned','96','175 bn'],'PaLM':['next token','Adafactor','SwiGLU','LayerNorm, before','one shared key head','rotary','118','540 bn'],'Llama 3 8B':['next token','AdamW','SwiGLU','RMSNorm, before','keys shared in groups','rotary','32','8 bn'],'Kimi K2':['next token','Muon','SwiGLU, 384 experts','RMSNorm, before','compressed keys','rotary','61','1040 bn']},N=Object.keys(M);let k=0;const m=say(),box=el('div',{});
  function draw(){const a=M[N[k]],b=k?M[N[k-1]]:a;let c=0;box.replaceChildren(el('table',{style:'min-width:0;width:100%'},el('tbody',{},...K.map((q,i)=>{const d=a[i]!==b[i];if(d&&i<6)c++;return el('tr',{},el('td',{text:q}),el('td',{text:a[i],style:d?'color:var(--o);font-weight:600':''}))}))));m.textContent=k?`Orange: different from ${N[k-1]}. ${c} of the first six knobs ${c===1?'was':'were'} turned.`:'This is where it began in 2018. Go on to the next one.'}
  body('d-models').append(row(choice('Model',N.map((n,i)=>[n,i]),k,v=>{k=v;draw()})),box,m);draw();
})();
(()=>{
  const O={AdamW:[2,'Two numbers for each weight.'],Lion:[1,'One number for each weight.'],Adafactor:[0,'Only one number for each row and column. That is so little that you cannot see it here.']};let n=7,k='AdamW';const m=say(),pic=svg(440,92,'Memory for the weights and the optimiser');
  function draw(){const w=4*n,s=O[k][0]*4*n,top=360,X=v=>v/top*400;pic.replaceChildren(S('rect',{x:4,y:12,width:X(w),height:34,class:'f-b',style:'fill-opacity:.55'}),S('rect',{x:4+X(w),y:12,width:X(s),height:34,class:'f-o',style:'fill-opacity:.55'}),S('path',{d:`M${4+X(80)} 4V58`,class:'c-truth'}),S('text',{x:4+X(80),y:78,class:'lab','text-anchor':'middle'},'80 GB'));
    m.textContent=`Blue: weights, ${w} GB. Orange: ${k}, ${s} GB. Together ${w+s} GB. ${O[k][1]} ${w+s<=80?'This fits on one card, but gradients and intermediate results still need room.':'This does not fit on one card any more.'}`}
  body('d-memory').append(row(choice('Optimiser',Object.keys(O).map(x=>[x,x]),k,v=>{k=v;draw()})),pic,m,slider('Billion weights',1,30,1,n,String,v=>{n=v;draw()}));draw();
})();
(()=>{
  let x=-.5;const H=230,m=say(),pic=svg(440,H,'ReLU, GELU and Swish');
  function draw(){const X=v=>220+v*68,Y=v=>H-52-v*52,L=[['ReLU','c-truth'],['GELU','c-b'],['Swish','c-o']];pic.replaceChildren(S('path',{d:`M14 ${Y(0)}H430`,class:'axis'}),S('path',{d:`M220 8V${H-24}`,class:'axis'}));[-3,-2,-1,1,2,3].forEach(v=>pic.append(S('text',{x:X(v),y:Y(0)+36,class:'tick','text-anchor':'middle'},neg(v,0))));
    L.forEach(([n,c])=>pic.append(S('path',{d:'M'+Array.from({length:121},(_,i)=>{const v=-3+i*.05;return`${X(v).toFixed(1)} ${Y(chAct[n](v)).toFixed(1)}`}).join('L'),class:c}),S('circle',{cx:X(x),cy:Y(chAct[n](x)),r:5,class:n==='ReLU'?'f-m':n==='GELU'?'f-b':'f-o'})));
    m.textContent=`Input ${neg(x)}. ReLU (dashed): ${neg(chAct.ReLU(x))}. GELU (blue): ${neg(chAct.GELU(x))}. Swish (orange): ${neg(chAct.Swish(x))}. `+(x<0?'ReLU gives nothing and has no slope here. The other two still react.':x>2?'Far to the right, all three simply pass the value on.':'')}
  body('d-curve').append(pic,m,slider('Input',-3,3,.1,x,v=>neg(v,1),v=>{x=v;draw()}));draw();
})();
(()=>{
  const W=['Delhi','if','7','river','sings','==','why','red','return','dose'];let E=8,k=2,t=0,R=[];const m=say(),pic=svg(440,136,'Experts of one layer and those that are used'),cnt=()=>Array(32).fill(0);let C=cnt();
  const rt=()=>{const s=Array.from({length:E},(_,i)=>[Math.random(),i]).sort((a,b)=>b[0]-a[0]);R=s.slice(0,k).map(x=>x[1]);R.forEach(i=>C[i]++)};
  function draw(){k=Math.min(k,E);pic.replaceChildren();for(let i=0;i<E;i++){const x=6+(i%16)*27,y=8+Math.floor(i/16)*34;pic.append(S('rect',{x,y,width:23,height:28,class:R.includes(i)?'f-b':'g0',style:R.includes(i)?'fill-opacity:.75':''}))}pic.append(S('text',{x:6,y:100,class:'lab'},`In store: ${E*8} million weights`),S('text',{x:6,y:124,class:'lab'},`In use for each token: ${k*8} million`));
    m.textContent=`Token "${W[t%W.length]}" is sent to ${R.length} of ${E} experts. Here the choice is random. A real router learns it.`}
  const again=()=>{C=cnt();rt();draw()};body('d-moe').append(pic,m,slider('Experts',2,32,2,E,String,v=>{E=v;again()}),slider('Used for each token',1,4,1,k,String,v=>{k=v;again()}),row(btn('Next token',()=>{t++;rt();draw()})));again();
})();
(()=>{
  const H0=[1,2,3,6];let a=0,b=1;const m=say(),pic=svg(440,196,'Values before and after the two norms');
  function draw(){const h=H0.map(v=>v*b+a),L=[['Input',h],['LayerNorm',chLN(h)],['RMSNorm',chRMS(h)]];pic.replaceChildren();L.forEach(([n,v],i)=>{const y=14+i*62;pic.append(S('text',{x:4,y:y+26,class:'lab'},n));v.forEach((x,j)=>pic.append(S('rect',{x:112+j*81,y,width:77,height:42,class:i?'f-b':'g0',style:i?`fill-opacity:${(.08+.25*Math.min(1,Math.abs(x)/2)).toFixed(2)}`:''}),S('text',{x:150+j*81,y:y+27,class:'lab','text-anchor':'middle'},i?neg(x,2):neg(x,0))))});
    m.textContent=a&&b>1?'Both changes at once. LayerNorm still gives the same result.':a?'Shifted by 10. LayerNorm gives the same as before. RMSNorm notices: all its values are now close to 1.':b>1?'Ten times as large. With unit scales, both outputs are unchanged to the displayed precision.':'Two norms for the same four values. The results of LayerNorm have the mean 0.'}
  body('d-rms').append(pic,m,row(btn('Add 10 to all',()=>{a=10;b=1;draw()}),btn('Multiply all by 10',()=>{a=0;b=10;draw()}),btn('Original values',()=>{a=0;b=1;draw()},'btn quiet')));draw();
})();
}
if(typeof module!=='undefined')module.exports={chAct,chLN,chRMS};
