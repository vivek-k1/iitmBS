const rnnSeq=(w,T)=>{const h=[Math.tanh(1.5)];for(let t=1;t<T;t++)h.push(Math.tanh(w*h[t-1]));return h};
const lineOf=(P,ys,st,dots)=>{const pts=ys.map((v,i)=>[P.X(i+1),P.Y(v)]);P.p.append(S('polyline',{points:pts.map(p=>p.join(',')).join(' '),style:st}));if(dots)pts.forEach(p=>P.p.append(S('circle',{cx:p[0],cy:p[1],r:3.5,style:'fill:var(--b);stroke:var(--ink);stroke-width:1.5'})))};
(()=>{
  let w=.7;const pic=el('div'),m=say(),T=12;
  function draw(){
    const h=rnnSeq(w,T),P=plot(300,200,L('Hidden state over time','Hidden state waqt ke saath'),1,T,-1.1,1.1);
    P.p.append(S('line',{x1:P.X(1),y1:P.Y(0),x2:P.X(T),y2:P.Y(0),style:'stroke:var(--mut);stroke-width:1;stroke-dasharray:4 4'}));
    lineOf(P,h,'stroke:var(--a);stroke-width:3;fill:none',true);pic.replaceChildren(P.p);
    const last=h[T-1],ratio=Math.abs(last/h[0]);
    const how=ratio<.05?['The input has almost been forgotten.','Input lagbhag bhula diya gaya.']:(w>1&&ratio>.5?['The state is stuck at a saturated value. It remembers that something came in, but not what.','State ek saturated value par atka hai. Use yaad hai ki kuch aaya tha, par kya aaya ye nahi.']:['Part of the input is still remembered.','Input ka kuch hissa abhi bhi yaad hai.']);
    m.textContent=L(`After ${T} steps the state is ${last.toFixed(3)}, which is ${(ratio*100).toFixed(0)}% of its first value. ${how[0]}`,`${T} steps ke baad state ${last.toFixed(3)} hai, jo uski pehli value ka ${(ratio*100).toFixed(0)}% hai. ${how[1]}`)}
  body('d-rnn').append(slider('recurrent weight w',-1.5,2,.1,w,v=>v.toFixed(1),v=>{w=v;draw()}),pic,m);onLang(draw);draw();
})();
(()=>{
  let w=1.3,clip=0;const pic=el('div'),m=say(),C=5;
  const fm=v=>v>=.01&&v<1e4?v.toFixed(2):v.toExponential(1);
  function draw(){
    const val=t=>{const g=Math.pow(w,t);return clip?Math.min(g,C):g},cl=y=>Math.max(-6,Math.min(6,y));
    const P=plot(300,200,L('Gradient after going back t steps (log scale)','t step peeche jaane ke baad gradient (log scale)'),1,30,-6,6);
    P.p.append(S('line',{x1:P.X(1),y1:P.Y(0),x2:P.X(30),y2:P.Y(0),style:'stroke:var(--mut);stroke-width:1;stroke-dasharray:4 4'}),P.path(t=>cl(Math.log10(val(t))),90,'stroke:var(--a);stroke-width:3;fill:none'));
    pic.replaceChildren(P.p);
    const g=Math.pow(w,20);
    m.textContent=L(`With w = ${w.toFixed(2)}, the factor after 20 steps is ${fm(val(20))}${clip&&g>C?` (the unclipped value would be ${fm(g)})`:''}. ${w<.95?'It vanishes: the early steps get no signal.':(w>1.05?(clip?'Clipping caps the step, so training stays stable.':'It explodes: one update can wreck the weights.'):'Close to 1 the gradient survives, but w = 1 exactly is rarely held in practice.')}`,
      `w = ${w.toFixed(2)} par 20 steps ke baad factor ${fm(val(20))} hai${clip&&g>C?` (bina clip ke ${fm(g)} hota)`:''}. ${w<.95?'Ye vanish ho jaata hai: shuruaati steps ko koi signal nahi milta.':(w>1.05?(clip?'Clipping step ko cap karta hai, isliye training sthir rehti hai.':'Ye phat jaata hai: ek update weights bigaad sakta hai.'):'1 ke paas gradient bacha rehta hai, par w = 1 theek-theek rakhna vyavahar mein kam hota hai.')}`)}
  body('d-bptt').append(slider('recurrent factor w',.5,1.6,.05,w,v=>v.toFixed(2),v=>{w=v;draw()}),row(choice(L('Gradient clipping','Gradient clipping'),[['Off',0],['On, cap 5',1]],clip,v=>{clip=v;draw()})),pic,m);onLang(draw);draw();
})();
(()=>{
  let f=.9;const pic=el('div'),m=say(),T=20;
  function draw(){
    const c=Array.from({length:T},(_,t)=>Math.pow(f,t)),h=rnnSeq(.7,T).map((v,i)=>v/rnnSeq(.7,T)[0]);
    const P=plot(300,200,L('How much of the stored value is left','Store ki hui value ka kitna bacha'),1,T,0,1.05);
    lineOf(P,h,'stroke:var(--b);stroke-width:2.5;fill:none;stroke-dasharray:5 4',false);lineOf(P,c,'stroke:var(--a);stroke-width:3;fill:none',false);pic.replaceChildren(P.p);
    m.textContent=L(`Red: LSTM cell with forget gate ${f.toFixed(2)}, ${(c[T-1]*100).toFixed(0)}% left after ${T} steps. Blue dashed: the plain RNN with w = 0.7, ${(h[T-1]*100).toFixed(1)}% left. The cell state loses only the fraction the forget gate chooses to erase.`,
      `Laal: forget gate ${f.toFixed(2)} wala LSTM cell, ${T} steps ke baad ${(c[T-1]*100).toFixed(0)}% bacha. Neeli dashed: w = 0.7 wala plain RNN, ${(h[T-1]*100).toFixed(1)}% bacha. Cell state sirf utna hi khota hai jitna forget gate mitaana chune.`)}
  body('d-gate').append(slider('forget gate f',.5,1,.01,f,v=>v.toFixed(2),v=>{f=v;draw()}),pic,m);onLang(draw);draw();
})();
