
/* first visit or every visit: many repeats of an estimate from a few episodes */
(()=>{
  const p=.8,v=5,N=4000;let n=1;const W=620,H=250,pic=svg(W,H,'Spread of the estimates of both methods'),m=say(),X=x=>40+Math.min(x,15)/15*(W-60);
  function draw(){const A=[[],[]];for(let i=0;i<N;i++){let f=0,e=0,c=0;for(let j=0;j<n;j++){let T=1;while(Math.random()<p)T++;f+=T;e+=T*(T+1)/2;c+=T}A[0].push(f/n);A[1].push(e/c)}
    const S0=A.map(L=>{const a=L.reduce((x,y)=>x+y)/N,b=Array(30).fill(0);L.forEach(x=>b[Math.min(29,Math.floor(x*2))]++);return{a,r:Math.sqrt(L.reduce((x,y)=>x+(y-v)**2,0)/N),b}}),hi=Math.max(...S0.flatMap(x=>x.b));
    pic.replaceChildren();S0.forEach((x,i)=>{const y=104+i*108;pic.append(S('text',{x:W-14,y:y-76,class:'lab strong','text-anchor':'end'},i?'Every visit':'First visit'));x.b.forEach((c,j)=>c&&pic.append(S('rect',{x:X(j/2)+1,y:y-c/hi*84,width:(W-60)/30-2,height:c/hi*84,class:i?'f-o':'f-b'})));
      pic.append(S('path',{d:`M40 ${y}H${W-20}`,class:'axis'}),S('line',{x1:X(x.a),x2:X(x.a),y1:y-90,y2:y,class:'cur'}))});
    pic.append(S('line',{x1:X(v),x2:X(v),y1:8,y2:212,class:'c-truth'}));[0,5,10,15].forEach(t=>pic.append(S('text',{x:X(t),y:230,class:'tick','text-anchor':'middle'},t===15?'15+':t)));pic.append(S('text',{x:(W+20)/2,y:246,class:'tick','text-anchor':'middle'},'estimate'));
    const[a,b]=S0,better=Math.abs(a.r-b.r)<.03?'The two are about equally accurate.':(b.r<a.r?'Every visit':'First visit')+' has the smaller typical error.';
    m.textContent=`Over ${N.toLocaleString('en')} tries. First visit: average ${a.a.toFixed(2)}, typical error ${a.r.toFixed(2)}. Every visit: average ${b.a.toFixed(2)}, typical error ${b.r.toFixed(2)}. ${better}`}
  body('d-visits').append(pic,el('p',{class:'hint',text:'Dashed line: the true value, 5. Solid lines: the average of all estimates.'}),slider('Episodes per estimate',1,30,1,n,x=>x.toFixed(0),x=>{n=x;draw()}),row(btn('Try again',draw)),m);seen($('#d-visits'),draw);
})();

/* learn the cliff grid from episodes */
(()=>{
  const g=.9,cells=[...Array(GRID.N).keys()].filter(s=>!GRID.end(s)),cap=200;let mode='none',eps=.2,slip=0,Q,C,n,hist,B,E;
  const pic=GRID.pic('Cliff grid with the learned values and best actions'),W=620,H=170,ch=svg(W,H,'Value of the learned policy during learning'),m=say();pic.classList.add('gridpic');
  const top=a=>{const M=Math.max(...a),t=[0,1,2,3].filter(i=>a[i]===M);return t[Math.floor(Math.random()*t.length)]};
  const q=(s,a,V)=>GRID.outcomes(s,a,slip).reduce((t,[w,x,r])=>t+w*(r+g*V[x]),0);
  // exact value of always taking the best-looking action
  const value=()=>{let V=Array(GRID.N).fill(0);const A=cells.map(s=>[s,Q[s].indexOf(Math.max(...Q[s]))]);for(let k=0;k<160;k++){const U=V.slice();A.forEach(([s,a])=>U[s]=q(s,a,V));V=U}return V[GRID.start]};
  // the best policy that explores: epsilon-soft optimality equation, then its greedy version
  const soft=()=>{let V=Array(GRID.N).fill(0);for(let k=0;k<400;k++){const U=V.slice();cells.forEach(s=>{const z=[0,1,2,3].map(a=>q(s,a,V));U[s]=(1-eps)*Math.max(...z)+eps*(z[0]+z[1]+z[2]+z[3])/4});V=U}const A={};cells.forEach(s=>{const z=[0,1,2,3].map(a=>q(s,a,V));A[s]=z.indexOf(Math.max(...z))});let T=Array(GRID.N).fill(0);for(let k=0;k<160;k++){const U=T.slice();cells.forEach(s=>U[s]=q(s,A[s],T));T=U}return T[GRID.start]};
  function episode(){const st=mode==='starts';let s=st?cells[Math.floor(Math.random()*cells.length)]:GRID.start,a=st?Math.floor(Math.random()*4):-1;const L=[],f={};
    for(let i=0;i<cap;i++){if(a<0)a=mode==='soft'&&Math.random()<eps?Math.floor(Math.random()*4):top(Q[s]);const[x,r,e]=GRID.step(s,a,slip),k=s*4+a;if(!(k in f))f[k]=i;L.push([s,a,r]);s=x;a=-1;if(e)break}
    let G=0;for(let i=L.length-1;i>=0;i--){const[z,b,r]=L[i];G=r+g*G;if(f[z*4+b]===i)Q[z][b]+=(G-Q[z][b])/++C[z][b]}n++}
  function draw(){const text={},A={};cells.forEach(s=>{const c=C[s].reduce((x,y)=>x+y);if(!c)return;const M=Math.max(...Q[s]);text[s]=neg(M,1);A[s]=[Q[s].indexOf(M)]});
    const P=[GRID.start];let x=GRID.start,ok=n>0;while(ok&&!GRID.end(x)){if(!A[x]){ok=false;break}const y=GRID.outcomes(x,A[x][0],0)[0][1];if(P.includes(y))ok=false;else{P.push(y);x=y}}
    GRID.draw(pic,{text,arrows:A,path:P});
    const lo=-11,hi=Math.max(1,B)+.6,X=i=>44+i/Math.max(n,1)*(W-170),Y=v=>H-26-(Math.max(v,lo)-lo)/(hi-lo)*(H-38),goal=mode==='soft'?E:B;
    ch.replaceChildren(S('path',{d:`M44 10V${H-26}H${W-126}`,class:'axis'}),S('line',{x1:44,x2:W-126,y1:Y(B),y2:Y(B),class:'c-truth'}),S('text',{x:W-120,y:Y(B)+4,class:'lab'},'best '+neg(B,2)));
    [-10,-5,0].forEach(t=>ch.append(S('text',{x:38,y:Y(t)+4,class:'tick','text-anchor':'end'},neg(t,0))));if(hist.length>1)ch.append(S('path',{d:'M'+hist.map(([i,v])=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L'),class:'c-b'}));ch.append(S('text',{x:(44+W-126)/2,y:H-6,class:'tick','text-anchor':'middle'},n?n.toLocaleString('en')+' episodes':'episodes'));
    const v=n?hist[hist.length-1][1]:0,rows=P.slice(0,-1).map(s=>Math.floor(s/GRID.C)),r=Math.min(...rows),where=ok&&x===GRID.goal?`Its path: ${r===2?'right along the edge':r===1?'one row away from the edge':'along the top'}, ${P.length-1} moves.`:'Its path does not reach the goal.';
    m.textContent=n?`After ${n.toLocaleString('en')} episodes, the learned policy is worth, once it stops exploring, ${neg(v,2)} at the start. ${where}`+(mode==='soft'?` The best policy that has to explore would be worth ${neg(E,2)} once it stops exploring.`:''):'Nothing learned yet.'}
  const run=k=>{const st=Math.max(1,Math.floor(k/40));for(let i=1;i<=k;i++){episode();if(i%st===0||i===k)hist.push([n,value()])}draw()};
  const reset=()=>{Q=Array.from({length:GRID.N},()=>[0,0,0,0]);C=Array.from({length:GRID.N},()=>[0,0,0,0]);n=0;hist=[];B=GRID.best(g,slip)[GRID.start];E=soft();draw()};
  const se=slider('Epsilon',.05,.5,.05,eps,x=>x.toFixed(2),x=>{eps=x;reset()}),show=()=>se.hidden=mode!=='soft';show();reset();
  body('d-control').append(row(choice('Exploration',[['No exploration','none'],['Epsilon-greedy','soft'],['Exploring starts','starts']],mode,v=>{mode=v;show();reset()})),pic,row(btn('Run 1',()=>run(1)),btn('Run 100',()=>run(100)),btn('Run 2,000',()=>run(2000)),btn('Start over',reset,'btn quiet')),ch,m,se,slider('Chance of slipping sideways',0,.5,.05,slip,x=>Math.round(x*100)+'%',x=>{slip=x;reset()}));
})();

