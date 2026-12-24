/* click or arrow keys to choose a cell of a drawn grid; cells carry their number in data-s */
function pickable(pic,rows,cols,get,set){pic.setAttribute('tabindex',0);pic.classList.add('picks');
  pic.addEventListener('click',e=>{const c=e.target.closest('[data-s]');if(c)set(+c.dataset.s)});
  pic.addEventListener('keydown',e=>{const d={ArrowUp:[-1,0],ArrowRight:[0,1],ArrowDown:[1,0],ArrowLeft:[0,-1]}[e.key];if(!d)return;e.preventDefault();const s=get(),r=Math.floor(s/cols)+d[0],c=s%cols+d[1];if(r>=0&&r<rows&&c>=0&&c<cols)set(r*cols+c)})}

/* balance the equation on the 5 by 5 grid with two jumps */
const JUMPS=(()=>{const A=1,B=3,D=[[-1,0],[0,1],[1,0],[0,-1]],g=.9;
  const go=(s,a)=>{if(s===A)return[21,10];if(s===B)return[13,5];const r=Math.floor(s/5)+D[a][0],c=s%5+D[a][1];return r<0||r>4||c<0||c>4?[s,-1]:[r*5+c,0]};
  const solve=f=>{let V=Array(25).fill(0);for(let k=0;k<600;k++)V=V.map((_,s)=>f([0,1,2,3].map(a=>{const[n,r]=go(s,a);return r+g*V[n]})));return V};
  return{A,B,g,go,random:solve(q=>q.reduce((x,y)=>x+y)/4),best:solve(q=>Math.max(...q))}})();
(()=>{
  let s=12,mode='random';const Z=62,names=['up','right','down','left'],label={1:'A',3:'B',21:'A′',13:'B′'},pic=svg(5*Z+8,5*Z+8,'Five by five grid with the value of every cell'),m=say(),tb=el('table',{class:'nums'}),wrap=el('div',{class:'scroll'},tb);pic.classList.add('g5');
  function draw(){const V=JUMPS[mode],q=[0,1,2,3].map(a=>{const[n,r]=JUMPS.go(s,a);return{n,r,v:r+JUMPS.g*V[n]}}),near=new Set(q.map(x=>x.n)),top=Math.max(...q.map(x=>x.v)),use=x=>mode==='random'||x.v>top-1e-6;
    pic.replaceChildren();for(let i=0;i<25;i++){const x=4+i%5*Z,y=4+Math.floor(i/5)*Z,c=S('g',{'data-s':i});c.append(S('rect',{x,y,width:Z,height:Z,class:near.has(i)?'gn':'g0'}),S('text',{x:x+Z/2,y:y+Z/2+7,class:'lab num','text-anchor':'middle'},neg(V[i],1)));if(label[i])c.append(S('text',{x:x+6,y:y+16,class:'lab strong'},label[i]));pic.append(c)}
    pic.append(S('rect',{x:5+s%5*Z,y:5+Math.floor(s/5)*Z,width:Z-2,height:Z-2,class:'gs'}));
    tb.replaceChildren(el('thead',{},el('tr',{},...['Move','Reward','Next value','Reward + 0.9 × next'].map(t=>el('th',{text:t})))),el('tbody',{},...q.map((x,a)=>el('tr',use(x)&&mode==='best'?{class:'win'}:{},...[names[a],neg(x.r,0),neg(V[x.n],2),neg(x.v,2)].map(t=>el('td',{text:t}))))));
    const list=q.map((x,i)=>{const t=neg(x.v,2);return i?(x.v<-.005?' − '+t.slice(1):' + '+t):t}).join('');
    m.textContent=mode==='random'?`Average: ¼ (${list}) = ${neg(q.reduce((t,x)=>t+x.v,0)/4,2)}. This cell’s value: ${neg(V[s],2)}. It balances.`:`Largest: ${neg(top,2)}. This cell’s value: ${neg(V[s],2)}. It balances.`}
  pickable(pic,5,5,()=>s,x=>{s=x;draw()});draw();
  body('d-balance').append(row(choice('Values',[['Random policy','random'],['Best policy','best']],mode,v=>{mode=v;draw()})),pic,m,wrap);
})();

/* average or best */
(()=>{
  let w=.75,p=.5;const W=620,H=196,pic=svg(W,H,'Bars for the two actions, the policy average and the best action'),m=say(),X=v=>150+v/6*400;
  function draw(){const risky=6*p,avg=w*2+(1-w)*risky,best=Math.max(2,risky);pic.replaceChildren();
    [['Safe',2,'f-m'],['Risky',risky,'f-m'],['Policy average',avg,'f-o'],['Best action',best,'f-b']].forEach(([t,v,c],i)=>{const y=8+i*42+(i>1?14:0);pic.append(S('text',{x:140,y:y+20,class:'lab','text-anchor':'end'},t),S('rect',{x:150,y,width:Math.max(X(v)-150,1),height:28,class:c}),S('text',{x:X(v)+8,y:y+20,class:'lab num'},v.toFixed(2)))});
    m.textContent=`Policy: ${w.toFixed(2)} × 2 + ${(1-w).toFixed(2)} × ${risky.toFixed(2)} = ${avg.toFixed(2)}. Best: the larger of 2 and ${risky.toFixed(2)}, which is ${best.toFixed(2)}. `+(p>0&&p<1?'It is not 6, because you cannot choose the outcome.':p?'Now 6 is certain.':'Now Risky never pays.')}
  draw();body('d-best').append(pic,slider('How often the policy plays Safe',0,1,.05,w,x=>Math.round(x*100)+'%',x=>{w=x;draw()}),slider('Chance that Risky pays 6',0,1,.05,p,x=>Math.round(x*100)+'%',x=>{p=x;draw()}),m);
})();

/* the best path near the cliff */
(()=>{
  let g=.9,slip=0,s=GRID.start,V,A;const pic=GRID.pic('Best values and best actions on the cliff grid'),m=say(),tb=el('table',{class:'nums'}),wrap=el('div',{class:'scroll'},tb);pic.classList.add('gridpic');
  const q=x=>[0,1,2,3].map(a=>GRID.outcomes(x,a,slip).reduce((t,[w,n,r])=>t+w*(r+g*V[n]),0));
  function solve(){V=GRID.best(g,slip);A={};for(let x=0;x<GRID.N;x++)if(!GRID.end(x)){const z=q(x),t=Math.max(...z);A[x]=[0,1,2,3].filter(a=>z[a]>t-1e-6)}draw()}
  // the first of the tied best actions that still gets closer to the goal keeps the drawn path simple
  function path(){const P=[GRID.start];let x=GRID.start;while(!GRID.end(x)&&P.length<40){const o=[1,2,0,3].filter(a=>A[x].includes(a)),n=GRID.outcomes(x,o[0],0)[0][1];if(P.includes(n))return[P,false];P.push(n);x=n}return[P,x===GRID.goal]}
  function draw(){const[P,ok]=path(),text={};for(let x=0;x<GRID.N;x++)if(!GRID.end(x))text[x]=neg(V[x],1);GRID.draw(pic,{text,path:P,arrows:A,sel:s});
    const z=q(s),t=Math.max(...z);tb.replaceChildren(el('thead',{},el('tr',{},...['Action in the marked cell',...GRID.names].map(x=>el('th',{text:x})))),el('tbody',{},el('tr',{},el('td',{text:'Value'}),...z.map(v=>el('td',v>t-1e-6?{class:'bestq'}:{},neg(v,2))))));
    const row=Math.min(...P.map(x=>Math.floor(x/GRID.C)));m.textContent=(ok?`Best path: ${P.length-1} moves, ${row===2?'right along the edge':row===1?'one row away from the edge':'along the top'}.`:'The arrows no longer lead to the goal. Somewhere the agent would rather push against a wall: moving on is too risky, or the goal is too far away to matter.')+` The start is worth ${neg(V[GRID.start],2)}.`}
  pickable(pic,GRID.R,GRID.C,()=>s,x=>{if(!GRID.end(x)){s=x;draw()}});solve();
  body('d-cliff').append(pic,m,slider('Discount',0,1,.05,g,x=>x.toFixed(2),x=>{g=x;solve()}),slider('Chance of slipping sideways',0,.5,.05,slip,x=>Math.round(x*100)+'%',x=>{slip=x;solve()}),wrap);
})();

