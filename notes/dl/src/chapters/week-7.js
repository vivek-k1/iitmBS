(()=>{
  const sg=x=>1/(1+Math.exp(-x));
  const F={sig:[sg,x=>sg(x)*(1-sg(x))],tanh:[Math.tanh,x=>1-Math.tanh(x)**2],relu:[x=>Math.max(0,x),x=>x>0?1:0],leaky:[x=>x>0?x:.01*x,x=>x>0?1:.01],elu:[x=>x>0?x:Math.exp(x)-1,x=>x>0?1:Math.exp(x)]};
  let k='sig',x=2;const pic=el('div'),m=say();
  const fm=v=>v===0||Math.abs(v)>=.001?v.toFixed(3):v.toExponential(1);
  function draw(){
    const [f,d]=F[k],cl=y=>Math.max(-1.5,Math.min(2.5,y));
    const P=plot(300,200,L('Activation (solid) and its slope (dashed)','Activation (mooti) aur uski dhalaan (dashed)'),-6,6,-1.5,2.5);
    P.p.append(P.path(t=>cl(f(t)),140,'stroke:var(--b);stroke-width:3;fill:none'),P.path(t=>cl(d(t)),140,'stroke:var(--a);stroke-width:2.5;fill:none;stroke-dasharray:5 4'));
    P.p.append(S('circle',{cx:P.X(x),cy:P.Y(cl(f(x))),r:5,style:'fill:var(--b);stroke:var(--ink);stroke-width:1.5'}),S('circle',{cx:P.X(x),cy:P.Y(cl(d(x))),r:5,style:'fill:var(--a);stroke:var(--ink);stroke-width:1.5'}));
    pic.replaceChildren(P.p);
    const s=d(x),t=Math.pow(s,10);
    m.textContent=L(`At x = ${x.toFixed(1)}: value ${fm(f(x))}, slope ${fm(s)}. If every one of ten layers had this slope, the gradient would be multiplied by ${fm(s)}^10 = ${fm(t)}. ${t<1e-3?'That is a vanished gradient.':(s>=.99?'The gradient passes through intact.':'It shrinks, but is not gone.')}`,
      `x = ${x.toFixed(1)} par: value ${fm(f(x))}, dhalaan ${fm(s)}. Agar das ki das layers ki dhalaan yahi ho, to gradient ${fm(s)}^10 = ${fm(t)} se guna ho jaayega. ${t<1e-3?'Ye vanished gradient hai.':(s>=.99?'Gradient poora nikal jaata hai.':'Sikudta hai, par khatam nahi hota.')}`)}
  body('d-act').append(row(choice(L('Activation','Activation'),[['Sigmoid','sig'],['Tanh','tanh'],['ReLU','relu'],['Leaky ReLU','leaky'],['ELU','elu']],k,v=>{k=v;draw()})),slider('x',-6,6,.1,x,v=>v.toFixed(1),v=>{x=v;draw()}),pic,m);onLang(draw);draw();
})();
(()=>{
  let act='tanh',ini='xav';const pic=el('div'),m=say();
  const N=64,D=8,B=16,SC={tiny:.01,xav:Math.sqrt(1/N),he:Math.sqrt(2/N),big:.3};
  function run(){
    let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},g=()=>Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(2*Math.PI*rnd());
    const A=act==='tanh'?Math.tanh:z=>Math.max(0,z),rms=h=>Math.sqrt(h.reduce((s,v)=>s+v.reduce((a,b)=>a+b*b,0),0)/(B*N));
    let h=Array.from({length:B},()=>Array.from({length:N},g));const out=[rms(h)];
    for(let l=0;l<D;l++){const W=Array.from({length:N},()=>Array.from({length:N},()=>g()*SC[ini]));h=h.map(v=>W.map(r=>A(r.reduce((s,w,i)=>s+w*v[i],0))));out.push(rms(h))}
    return out}
  function draw(){
    const r=run(),P=plot(300,200,L('Size of the signal after each layer (log scale)','Har layer ke baad signal ka size (log scale)'),0,D,-6,2);
    const pts=r.map((v,i)=>[P.X(i),P.Y(Math.max(-6,Math.min(2,Math.log10(Math.max(v,1e-9)))))]);
    P.p.append(S('line',{x1:P.X(0),y1:P.Y(0),x2:P.X(D),y2:P.Y(0),style:'stroke:var(--mut);stroke-width:1;stroke-dasharray:4 4'}),S('polyline',{points:pts.map(p=>p.join(',')).join(' '),style:'stroke:var(--a);stroke-width:3;fill:none'}));
    pts.forEach(p=>P.p.append(S('circle',{cx:p[0],cy:p[1],r:4,style:'fill:var(--b);stroke:var(--ink);stroke-width:1.5'})));
    pic.replaceChildren(P.p);
    const last=r[D],f=last<1?last.toFixed(4):last.toFixed(1);
    const how=last<.1?['The signal has shrunk to almost nothing. The gradients will vanish too.','Signal lagbhag khatam ho gaya. Gradients bhi vanish ho jaayenge.']:last>20?['The signal has exploded.','Signal phat gaya.']:(act==='tanh'&&ini==='big'?['The units are saturated at plus or minus 1, where the slope is almost 0.','Units plus ya minus 1 par saturate hain, jahan dhalaan lagbhag 0 hai.']:['The signal keeps a healthy size from layer to layer.','Signal har layer mein theek size ka bana rehta hai.']);
    m.textContent=L(`Size after 8 layers: ${f} (it started at 1). ${how[0]}`,`8 layers ke baad size: ${f} (shuru mein 1 tha). ${how[1]}`)}
  body('d-init').append(row(choice(L('Activation','Activation'),[['tanh','tanh'],['ReLU','relu']],act,v=>{act=v;draw()}),choice(L('Initialization','Initialization'),[['Tiny 0.01','tiny'],['Xavier','xav'],['He','he'],['Large 0.3','big']],ini,v=>{ini=v;draw()})),pic,m);onLang(draw);draw();
})();
