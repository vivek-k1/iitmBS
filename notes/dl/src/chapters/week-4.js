(()=>{
  let how='gd',eta=.1,gam=.9,x,y,vx,vy,n,path,bad;const pic=el('div'),m=say(),info=el('p',{class:'say'});
  const gr=(a,b)=>[.1*a,10*b],loss=()=>.5*(.1*x*x+10*y*y);
  function reset(){x=-8;y=2.2;vx=0;vy=0;n=0;bad=false;path=[[x,y]];draw()}
  function step(){
    if(bad)return;
    if(how==='gd'){const[a,b]=gr(x,y);x-=eta*a;y-=eta*b}
    else{const lx=how==='nag'?x-gam*vx:x,ly=how==='nag'?y-gam*vy:y,[a,b]=gr(lx,ly);vx=gam*vx+eta*a;vy=gam*vy+eta*b;x-=vx;y-=vy}
    n++;path.push([x,y]);if(Math.abs(x)>60||Math.abs(y)>60||!Number.isFinite(x+y))bad=true}
  const X=v=>160+v*16.7,Y=v=>75-v*16.7;
  function draw(){
    const p=svg(320,150,L('Contours of the valley and the path of the walk','Ghati ke contours aur chaal ka raasta'));p.style.cssText='display:block;width:100%;max-width:420px;margin:12px auto 0;background:var(--bg);border-radius:6px';
    [.5,2,5,10,20,30].forEach(c=>p.append(S('ellipse',{cx:X(0),cy:Y(0),rx:Math.sqrt(20*c)*16.7,ry:Math.sqrt(2*c/10)*16.7,style:'fill:none;stroke:var(--rule);stroke-width:1.5'})));
    p.append(S('circle',{cx:X(0),cy:Y(0),r:4,style:'fill:var(--g)'}));
    const pts=path.slice(-90).map(([a,b])=>`${X(Math.max(-30,Math.min(30,a))).toFixed(1)},${Y(Math.max(-30,Math.min(30,b))).toFixed(1)}`);
    p.append(S('polyline',{points:pts.join(' '),style:'fill:none;stroke:var(--a);stroke-width:2'}));
    pts.forEach((q,i)=>{const[c,d]=q.split(',');p.append(S('circle',{cx:c,cy:d,r:i===pts.length-1?5:2.5,style:'fill:'+(i===pts.length-1?'var(--b)':'var(--a)')}))});
    pic.replaceChildren(p);
    info.textContent=bad?L('The walk has blown up.','Chaal phat gayi.'):`${L('steps','steps')}: ${n}   ·   ${L('loss','loss')} = ${loss().toFixed(3)}`;
    m.textContent=bad?L('The learning rate is too large for the steep direction: every step overshoots more than the last. Lower it.','Learning rate khadi disha ke liye bahut bada hai: har kadam pichhle se zyada overshoot karta hai. Ghatao.')
      :n===0?L('Start at the left, far from the minimum (green). Press Step or Run.','Baayein se shuru, minimum (hara) se door. Step ya Run dabao.')
      :how==='gd'?L('Plain descent: it bounces across the narrow direction and creeps along the valley.','Seedha descent: sankri disha mein uchhalta hai aur ghati mein rengta hai.')
      :how==='mom'?L('Momentum: the velocity builds along the valley, and may swing past the minimum before turning back.','Momentum: ghati ke saath velocity badhti hai, aur minimum ke aage jaakar wapas mud sakta hai.')
      :L('NAG: it looks ahead, so it brakes earlier and turns back less than momentum.','NAG: aage dekhta hai, isliye pehle brake lagata hai aur momentum se kam mudta hai.')}
  const pick=choice(L('Method','Tareeka'),[['Plain GD','gd'],['Momentum','mom'],['Nesterov','nag']],how,v=>{how=v;reset()});
  body('d-opt').append(row(pick),slider('learning rate',.01,.25,.01,eta,v=>v.toFixed(2),v=>{eta=v;reset()}),slider('momentum γ',0,.99,.01,gam,v=>v.toFixed(2),v=>{gam=v;reset()}),
    row(btn('Step',()=>{step();draw()}),btn('Run 30',()=>{for(let i=0;i<30;i++)step();draw()}),btn('Reset',reset)),pic,info,m);
  reset();onLang(draw);
})();
(()=>{
  let N=1000,B=32;const box=el('div'),m=say();
  function draw(){
    const b=Math.min(B,N),R=(name,pts,ups,noise,hot)=>el('tr',{style:hot?'font-weight:700':''},el('td',{text:name}),el('td',{text:pts.toLocaleString('en-IN')}),el('td',{text:ups.toLocaleString('en-IN')}),
      el('td',{},el('div',{style:'height:12px;border-radius:3px;background:var(--r);width:'+Math.max(noise,.5)+'%;min-width:2px'}),el('span',{text:noise.toFixed(0)+'%'})));
    box.replaceChildren(el('div',{class:'scroll'},el('table',{style:'min-width:0'},
      el('thead',{},el('tr',{},...[L('method','tareeka'),L('points per update','ek update mein points'),L('updates per epoch','ek epoch mein updates'),L('noise','shor')].map(z=>el('th',{text:z})))),
      el('tbody',{},R('batch',N,1,0),R('SGD',1,N,100),R('mini-batch',b,Math.ceil(N/b),100/Math.sqrt(b),true)))));
    m.textContent=L(`With ${N.toLocaleString('en-IN')} points and batches of ${b}, one epoch makes ${Math.ceil(N/b)} updates. Each gradient has about ${(100/Math.sqrt(b)).toFixed(0)} percent of the noise of a single point, because noise falls like 1 over the square root of B.`,`${N.toLocaleString('en-IN')} points aur ${b} ke batch par ek epoch mein ${Math.ceil(N/b)} updates hote hain. Har gradient mein ek point ke shor ka lagbhag ${(100/Math.sqrt(b)).toFixed(0)} percent shor hai, kyunki shor 1 bhaag B ke vargmool ki tarah ghatta hai.`)}
  body('d-batch').append(slider('N',100,10000,100,N,v=>v.toLocaleString('en-IN'),v=>{N=v;draw()}),slider('B',1,256,1,B,String,v=>{B=v;draw()}),box,m);onLang(draw);
})();
