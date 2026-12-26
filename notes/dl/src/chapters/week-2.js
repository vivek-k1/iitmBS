(()=>{
  let w=1,b=0;const pic=el('div'),m=say();
  const sw=slider('w',-10,10,.5,w,v=>neg(v,1),v=>{w=v;draw()}),sb=slider('b',-10,10,.5,b,v=>neg(v,1),v=>{b=v;draw()});
  function draw(){
    const g=plot(300,190,L('Sigmoid and step for the chosen w and b','Chuns hue w aur b ke liye sigmoid aur step'),-5,5,0,1);
    g.p.append(g.path(x=>w*x+b>=0?1:0,400,'stroke:var(--mut);stroke-width:2;fill:none;stroke-dasharray:5 4'),g.path(x=>sg(w*x+b),200,'stroke:var(--a);stroke-width:3;fill:none'),
      g.txt(g.X(-5),g.Y(0)+16,'-5','start'),g.txt(g.X(5),g.Y(0)+16,'5','end'),g.txt(g.X(0),g.Y(0)+16,'0'),g.txt(24,g.Y(1)+4,'1','end'),g.txt(24,g.Y(0),'0','end'));
    pic.replaceChildren(g.p);
    m.textContent=w===0?L('With w = 0 the input is ignored: the output is always the same.','w = 0 par input ignore hota hai: output hamesha ek jaisa.')
      :L(`The middle (output 0.5) is at x = ${neg(-b/w,2)}. ${Math.abs(w)>=6?'Very steep: almost a step.':'Smooth: a small change in x gives a small change in y.'}`,`Beech (output 0.5) x = ${neg(-b/w,2)} par hai. ${Math.abs(w)>=6?'Bahut khadi: lagbhag step.':'Smooth: x mein chhota badlaav, y mein chhota badlaav.'}`)}
  body('d-sig').append(sw,sb,pic,m);onLang(draw);
})();
(()=>{
  const D=[[.5,.2],[2.5,.9]];let w,b,eta=1,n;const pic=el('div'),m=say(),info=el('p',{class:'say'});
  const loss=()=>D.reduce((s,[x,y])=>s+.5*(sg(w*x+b)-y)**2,0);
  function reset(){w=-2;b=-2;n=0;draw()}
  function step(){let gw=0,gb=0;D.forEach(([x,y])=>{const f=sg(w*x+b),d=(f-y)*f*(1-f);gw+=d*x;gb+=d});w-=eta*gw;b-=eta*gb;n++}
  function draw(){
    const g=plot(300,190,L('The sigmoid curve and the two data points','Sigmoid curve aur do data points'),0,3,0,1);
    g.p.append(g.path(x=>sg(w*x+b),150,'stroke:var(--a);stroke-width:3;fill:none'),g.txt(g.X(0),g.Y(0)+16,'0','start'),g.txt(g.X(3),g.Y(0)+16,'3','end'),g.txt(24,g.Y(1)+4,'1','end'),g.txt(24,g.Y(0),'0','end'));
    D.forEach(([x,y])=>g.p.append(S('circle',{cx:g.X(x),cy:g.Y(y),r:7,style:'fill:var(--b);stroke:var(--ink);stroke-width:2'})));
    pic.replaceChildren(g.p);
    const l=loss();
    info.textContent=`w = ${neg(w,2)}   b = ${neg(b,2)}   ·   ${L('loss','loss')} = ${Number.isFinite(l)?l.toFixed(4):'-'}   ·   ${L('steps','steps')}: ${n}`;
    m.textContent=n===0?L('Press Step. The curve starts far from both points.','Step dabao. Curve dono points se door se shuru hota hai.')
      :l<.002?L('The curve now passes almost through both points.','Curve ab dono points ke lagbhag beech se guzar rahi hai.')
      :eta>=8?L('A big learning rate: the curve jumps in big steps. Here it still settles, but on a harder problem it could overshoot.','Bada learning rate: curve bade kadam se kudta hai. Yahan ye phir bhi tik jaata hai, par mushkil problem par kood sakta hai.')
      :n>=2&&l>.3?L('Still far. With a flat sigmoid the steps are small, so be patient or raise the learning rate.','Abhi door hai. Sigmoid sapaat ho to kadam chhote hote hain, sabr rakho ya learning rate badhao.'):''}
  const se=slider('learning rate',.1,20,.1,eta,v=>v.toFixed(1),v=>{eta=v});
  body('d-gd').append(se,row(btn('Step',()=>{step();draw()}),btn('Run 100',()=>{for(let i=0;i<100;i++)step();draw()}),btn('Reset',reset)),pic,info,m);
  reset();onLang(draw);
})();
(()=>{
  let n=4,k=300;const pic=el('div'),m=say();
  const gt=x=>.5+.4*Math.sin(2*Math.PI*x);
  const ap=x=>{let s=0;for(let i=0;i<n;i++)s+=gt((i+.5)/n)*(sg(k*(x-i/n))-sg(k*(x-(i+1)/n)));return s};
  function draw(){
    const g=plot(300,190,L('The target curve and the sum of towers','Target curve aur towers ka jod'),0,1,0,1);
    g.p.append(g.path(gt,200,'stroke:var(--mut);stroke-width:2;fill:none;stroke-dasharray:5 4'),g.path(ap,600,'stroke:var(--a);stroke-width:2.5;fill:none'),g.txt(g.X(0),g.Y(0)+16,'0','start'),g.txt(g.X(1),g.Y(0)+16,'1','end'),g.txt(24,g.Y(1)+4,'1','end'),g.txt(24,g.Y(0),'0','end'));
    pic.replaceChildren(g.p);
    let e=0;for(let i=0;i<=400;i++){const x=i/400;e=Math.max(e,Math.abs(ap(x)-gt(x)))}
    m.textContent=L(`${n} towers = ${2*n} sigmoid neurons. Largest gap to the target: ${e.toFixed(2)}.`,`${n} towers = ${2*n} sigmoid neurons. Target se sabse bada fark: ${e.toFixed(2)}.`)+' '+(e<.1?L('Close enough to see no gap.','Itna paas ki fark dikhta nahi.'):L('Add towers, or make them steeper.','Towers badhao, ya unhe khada karo.'))}
  body('d-tower').append(slider('towers',1,16,1,n,String,v=>{n=v;draw()}),slider('steepness',10,600,10,k,String,v=>{k=v;draw()}),pic,m);onLang(draw);
})();
