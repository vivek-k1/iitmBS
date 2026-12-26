(()=>{
  const s=[2,1,0];let t=0;const box=el('div'),m=say();
  function draw(){
    const e=s.map(Math.exp),sum=e.reduce((a,b)=>a+b,0),p=e.map(v=>v/sum),loss=-Math.log(p[t]);
    const rows=p.map((v,j)=>el('tr',{},
      el('td',{text:L('class','class')+' '+(j+1)+(j===t?' ✓':'')}),el('td',{text:neg(s[j],1)}),
      el('td',{},el('div',{style:'height:14px;border-radius:3px;background:var(--a);width:'+Math.max(1,v*100)+'%;min-width:2px'})),
      el('td',{text:v.toFixed(3)}),el('td',{text:neg(v-(j===t?1:0),3)})));
    box.replaceChildren(el('div',{class:'scroll'},el('table',{style:'min-width:0'},
      el('thead',{},el('tr',{},...[L('class','class'),L('score','score'),'',L('probability','probability'),L('gradient','gradient')].map(x=>el('th',{text:x})))),el('tbody',{},...rows))));
    m.textContent=L(`Loss = -ln(${p[t].toFixed(3)}) = ${loss.toFixed(3)}. The true class gets a negative gradient, so its score is pushed up. The others are pushed down.`,`Loss = -ln(${p[t].toFixed(3)}) = ${loss.toFixed(3)}. Sahi class ka gradient negative hai, isliye uska score upar dhakelte hain. Baaki neeche.`)}
  const sl=s.map((v,j)=>slider('score '+(j+1),-5,5,.5,v,x=>neg(x,1),x=>{s[j]=x;draw()}));
  const pick=choice(L('True class','Sahi class'),[['1',0],['2',1],['3',2]],t,v=>{t=v;draw()});
  body('d-soft').append(...sl,row(pick),box,m);onLang(draw);
})();
(()=>{
  let x=1,w1=1,w2=1.5,y=1;const box=el('div'),m=say();
  const Lf=(a,b)=>.5*(sg(b*sg(a*x))-y)**2;
  function draw(){
    const a1=w1*x,h=sg(a1),a2=w2*h,yh=sg(a2),loss=.5*(yh-y)**2;
    const d2=(yh-y)*yh*(1-yh),gw2=d2*h,dh=d2*w2,d1=dh*h*(1-h),gw1=d1*x,e=1e-4;
    const f1=(Lf(w1+e,w2)-Lf(w1-e,w2))/(2*e),f2=(Lf(w1,w2+e)-Lf(w1,w2-e))/(2*e);
    const R=(a,b,c,d)=>el('tr',{},el('td',{text:a}),el('td',{text:b}),el('td',{text:c||''}),el('td',{text:d||''}));
    box.replaceChildren(el('div',{class:'scroll'},el('table',{style:'min-width:0'},
      el('thead',{},el('tr',{},...[L('step','step'),L('value','value'),L('chain rule','chain rule'),L('nudge check','nudge check')].map(z=>el('th',{text:z})))),
      el('tbody',{},
        R('a1 = w1 x',neg(a1,4)),R('h = σ(a1)',neg(h,4)),R('a2 = w2 h',neg(a2,4)),R('ŷ = σ(a2)',neg(yh,4)),R('L',neg(loss,5)),
        R('∂L/∂a2',neg(d2,5),'(ŷ−y) ŷ(1−ŷ)'),R('∂L/∂w2',neg(gw2,5),'∂L/∂a2 · h',neg(f2,5)),
        R('∂L/∂h',neg(dh,5),'∂L/∂a2 · w2'),R('∂L/∂a1',neg(d1,5),'∂L/∂h · h(1−h)'),R('∂L/∂w1',neg(gw1,5),'∂L/∂a1 · x',neg(f1,5))))));
    m.textContent=L('The last column nudges the weight a tiny bit up and down and measures the change of the loss. It matches the chain rule, so backprop is exact, not an approximation.','Aakhri column weight ko zara upar-neeche hilakar loss ka badlaav naapta hai. Ye chain rule se milta hai, yaani backprop exact hai, andaaza nahi.')}
  body('d-chain').append(slider('x',-2,2,.1,x,v=>neg(v,1),v=>{x=v;draw()}),slider('w1',-4,4,.1,w1,v=>neg(v,1),v=>{w1=v;draw()}),slider('w2',-4,4,.1,w2,v=>neg(v,1),v=>{w2=v;draw()}),slider('y',0,1,.1,y,v=>v.toFixed(1),v=>{y=v;draw()}),box,m);onLang(draw);
})();
