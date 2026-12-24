/* tic-tac-toe with plain rollouts and with tree search. 1 is X, -1 is O */
const TT=(()=>{const LN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],win=b=>{for(const[x,y,z]of LN)if(b[x]&&b[x]===b[y]&&b[x]===b[z])return b[x];return 0},free=b=>{const m=[];for(let i=0;i<9;i++)if(!b[i])m.push(i);return m},put=(b,a,p)=>{const q=b.slice();q[a]=p;return q};
  const roll=(b,p)=>{b=b.slice();for(;;){const w=win(b);if(w)return w;const m=free(b);if(!m.length)return 0;b[m[Math.floor(Math.random()*m.length)]]=p;p=-p}};
  // both return [move, visits, average result for the player to move]
  function flat(b,p,N){const m=free(b),n=Array(9).fill(0),w=Array(9).fill(0);for(let i=0;i<N;i++){const a=m[i%m.length];w[a]+=p*roll(put(b,a,p),-p);n[a]++}const q=w.map((x,i)=>n[i]?x/n[i]:-9);return[m.reduce((x,a)=>q[a]>q[x]?a:x,m[0]),n,q]}
  function tree(b,p,N,c=1){const node=(b,p)=>({b,p,N:0,k:free(b).map(a=>({a,n:0,w:0,t:null})),e:win(b)}),root=node(b,p);
    for(let i=0;i<N;i++){let x=root,g;const path=[];for(;;){if(x.e||!x.k.length){g=x.e;break}const un=x.k.filter(k=>!k.n);let k;if(un.length)k=un[Math.floor(Math.random()*un.length)];else{let m=-1e9;for(const z of x.k){const v=z.w/z.n+c*Math.sqrt(Math.log(x.N)/z.n);if(v>m){m=v;k=z}}}path.push([x,k]);if(!k.t){const q=put(x.b,k.a,x.p);k.t=node(q,-x.p);g=k.t.e||roll(q,-x.p);break}x=k.t}for(const[y,k]of path){y.N++;k.n++;k.w+=g*y.p}}
    const n=Array(9).fill(0),q=Array(9).fill(-9);root.k.forEach(k=>{n[k.a]=k.n;if(k.n)q[k.a]=k.w/k.n});return[root.k.reduce((x,k)=>k.n>x.n?k:x).a,n,q]}
  const Z=84;function draw(pic,b,o={}){pic.replaceChildren();for(let i=0;i<9;i++){const x=4+i%3*Z,y=4+Math.floor(i/3)*Z,r=S('rect',{x,y,width:Z,height:Z,class:o.mark===i?'gg':'g0'});if(o.click&&!b[i]){r.style.cursor='pointer';r.setAttribute('role','button');r.setAttribute('tabindex',0);r.setAttribute('aria-label',`Row ${Math.floor(i/3)+1}, column ${i%3+1}`);r.addEventListener('click',()=>o.click(i));r.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();o.click(i)}})}pic.append(r);
      if(b[i]===1)pic.append(S('path',{d:`M${x+24} ${y+20}L${x+60} ${y+56}M${x+60} ${y+20}L${x+24} ${y+56}`,class:'c-b np','stroke-width':5}));if(b[i]===-1)pic.append(S('circle',{cx:x+Z/2,cy:y+38,r:19,class:'c-o np','stroke-width':5}));
      if(o.text&&o.text[i])o.text[i].forEach((t,j)=>pic.append(S('text',{x:x+Z/2,y:o.low?y+Z-6:y+38+j*20,class:(j||o.low?'tick':'lab strong')+' np','text-anchor':'middle'},t)))}}
  const pic=l=>{const p=svg(3*Z+8,3*Z+8,l);p.style.maxWidth='270px';return p};return{win,free,put,flat,tree,draw,pic}})();

(()=>{
  const b=[1,0,0,0,-1,0,0,0,1],pic=TT.pic('X in two opposite corners, O in the middle'),m=say(),NN=[100,1000,10000];let kind=0,N=1000;
  const show=()=>{TT.draw(pic,b);m.textContent='The page will show the share of simulations and the average result of each move.'};
  const think=()=>{const[a,n,q]=(kind?TT.tree:TT.flat)(b,-1,N),t={};TT.free(b).forEach(i=>t[i]=[Math.round(100*n[i]/N)+'%',neg(q[i],2)]);TT.draw(pic,b,{text:t,mark:a});const c=[2,6].includes(a);m.textContent=`It takes the green ${c?'corner. That loses: X takes the last corner and then has two rows open.':'edge. That is safe: X has to block, and the game ends in a draw if both go on without mistakes.'}`};
  const many=()=>{let k=0;for(let i=0;i<100;i++)k+=![2,6].includes((kind?TT.tree:TT.flat)(b,-1,N)[0]);m.textContent=`${kind?'Tree search':'Plain rollouts'} with ${N} simulations chose a safe move in ${k} of 100 tries.`};
  show();body('d-trap').append(row(choice('Method',[['Plain rollouts',0],['Tree search',1]],0,v=>{kind=v;show()}),choice('Simulations',NN.map(n=>[n.toLocaleString('en'),n]),N,v=>{N=v;show()})),pic,row(btn('Think',think),btn('Try 100 times',many)),m);
})();

/* a small tree, step by step */
(()=>{
  const pay=[.5,.6,.4,.5,.1,.2,1,.1],W=460,H=300,pic=svg(W,H,'Search tree'),m=say(),c=.7;let T,rounds,st,path,nw,g,trace;
  // node id: depth and position. children of (d,i) are (d+1,2i) and (d+1,2i+1)
  const id=(d,i)=>(1<<d)-1+i,pos=k=>{const d=Math.floor(Math.log2(k+1)),i=k+1-(1<<d);return[d,i,W*(i+.5)/(1<<d),34+d*76]},f=x=>x.toFixed(2);
  const reset=()=>{T={0:{n:0,w:0}};rounds=0;st=0;path=[0];nw=null;trace=null};
  function next(){if(st===0){path=[0];nw=trace=null;let k=0;while(k<7&&T[2*k+1]&&T[2*k+2]){const s=j=>T[j].w/T[j].n+c*Math.sqrt(Math.log(T[k].n)/T[j].n);k=s(2*k+1)>=s(2*k+2)?2*k+1:2*k+2;path.push(k)}m.textContent=path.length===1?'Selection: we stay at the root, because not all of its actions have been tried.':`Selection: go down along the higher scores${k>=7?' to an end of the game.':', until some action has not been tried.'}`}
    else if(st===1){const k=path[path.length-1];if(k<7){const o=[2*k+1,2*k+2].filter(j=>!T[j]);nw=o[Math.floor(Math.random()*o.length)];path.push(nw);T[nw]={n:0,w:0};m.textContent='Expansion: one new node is added.'}else m.textContent='Expansion: the game is over here, so there is nothing to add.'}
    else if(st===2){let k=path[path.length-1];trace=[k];while(k<7){k=2*k+1+(Math.random()<.5);trace.push(k)}g=pay[k-7];m.textContent=`Simulation: random moves to the end. The result is ${f(g)}.`}
    else{path.forEach(k=>{T[k].n++;T[k].w+=g});rounds++;m.textContent=`Backup: every node on the path gets one more visit and the result ${f(g)}. ${rounds} round${rounds>1?'s':''} done.`}
    st=(st+1)%4;draw()}
  function draw(){pic.replaceChildren();const on=j=>path.includes(j)&&path.includes(Math.floor((j-1)/2));
    for(let j=1;j<15;j++){const p=Math.floor((j-1)/2),[,,x,y]=pos(j),[,,u,v]=pos(p);if(T[j])pic.append(S('path',{d:`M${u} ${v}L${x} ${y}`,class:on(j)&&st?'ln-b':'ln',...(rounds>9&&!st?{style:'stroke-width:'+(1+8*T[j].n/Math.max(1,T[0].n)).toFixed(1)}:{})}))}
    if(trace&&st===3)for(let i=1;i<trace.length;i++){const[,,u,v]=pos(trace[i-1]),[,,x,y]=pos(trace[i]);pic.append(S('path',{d:`M${u} ${v}L${x} ${y}`,class:'c-truth'}))}
    for(let j=0;j<15;j++){const[d,,x,y]=pos(j);if(T[j]){pic.append(S('circle',{cx:x,cy:y,r:14,class:j===nw&&st>1?'cur':'nd',...(j===nw&&st>1?{style:'fill:var(--bg);stroke:var(--o);stroke-width:3'}:{})}),S('text',{x,y:y+5,class:'tick','text-anchor':'middle',style:'fill:var(--ink)'},T[j].n));if(T[j].n&&d<3)pic.append(S('text',{x:x+18,y:y+5,class:'lab cb',style:'font-size:14px'},f(T[j].w/T[j].n)))}
      if(j>6)pic.append(S('text',{x,y:H-8,class:'lab strong','text-anchor':'middle'},pay[j-7]))}}
  const many=k=>()=>{while(st)next();for(let i=0;i<4*k;i++)next();const l=T[1]?T[1].n:0,r=T[2]?T[2].n:0;m.textContent=`${rounds} rounds: ${l} went left and ${r} went right. Averages: ${l?f(T[1].w/l):'none'} and ${r?f(T[2].w/r):'none'}. Thick lines were used often.`};
  const start=()=>{reset();draw();m.textContent='Only the root is there. The best end of the game is on the right side, but most of its neighbours are bad.'};start();
  body('d-tree').append(pic,row(btn('Next step',next),btn('1 round',many(1)),btn('10 rounds',many(10)),btn('100 rounds',many(100)),btn('Start over',start,'btn quiet')),m);
})();

/* score of three actions */
(()=>{
  const q=[.6,.4,.2],nm=['A','B','C'],W=460,H=170,pic=svg(W,H,'Average and bonus of three actions'),m=say();let n=[6,3,1],c=1;
  function draw(x){const N=n[0]+n[1]+n[2],b=n.map(k=>c*Math.sqrt(Math.log(N)/k)),s=q.map((v,i)=>v+b[i]),k=s.indexOf(Math.max(...s)),X=v=>118+Math.min(v,2.6)*104;pic.replaceChildren();q.forEach((v,i)=>{const y=14+i*50;pic.append(S('text',{x:0,y:y+14,class:'lab'+(i===k?' strong':'')},`Action ${nm[i]}`),S('text',{x:0,y:y+31,class:'tick'},`${n[i]} visit${n[i]>1?'s':''}`),S('rect',{x:118,y,width:v*104,height:28,class:'f-b'}),S('rect',{x:X(v),y,width:X(s[i])-X(v),height:28,class:'f-o'}),S('text',{x:X(s[i])+7,y:y+19,class:'tick'},s[i].toFixed(2)))});
    m.textContent=(x||'')+`The node has ${N} visits. Action ${nm[k]} has the highest score: ${q[k].toFixed(1)} + ${b[k].toFixed(2)} = ${s[k].toFixed(2)}.`;return k}
  const visit=t=>()=>{for(let i=0;i<t;i++)n[draw()]++;draw(t>1?'After these visits: ':'')},reset=()=>{n=[6,3,1];draw()};draw();
  body('d-score').append(pic,row(btn('Visit the winner',visit(1)),btn('100 visits',visit(100)),btn('Start over',reset,'btn quiet')),m,slider('Constant c',0,2,.1,c,x=>x.toFixed(1),x=>{c=x;draw()}),el('p',{class:'hint',text:'Here the averages stay as they are. Only the visits change.'}));
})();

/* play against the search */
(()=>{
  const pic=TT.pic('Tic-tac-toe board, choose a cell'),m=say(),W=[0,0,0],sc=say();let b,over,N=10,info=null,mark;
  pic.setAttribute('role','group');const draw=()=>TT.draw(pic,b,{click:over?null:move,text:info,low:true,mark});
  const end=()=>{const w=TT.win(b);if(!w&&TT.free(b).length)return false;over=true;W[w===1?0:w?2:1]++;m.textContent=w===1?'You win.':w?'It wins.':'A draw.';sc.textContent=`You won ${W[0]}, it won ${W[2]}, draws ${W[1]}.`;return true};
  function reply(){const[a,n]=TT.tree(b,-1,N);info={};TT.free(b).forEach(i=>info[i]=[n[i]]);b[a]=-1;mark=a;if(!end())m.textContent='Your turn.'}
  function move(i){if(over||b[i])return;b[i]=1;info=null;mark=undefined;if(!end())reply();draw()}
  const start=first=>()=>{b=Array(9).fill(0);over=false;info=null;mark=undefined;if(first)reply();else m.textContent='Click a cell to begin.';draw()};start(false)();sc.textContent='No game finished yet.';
  body('d-play').append(row(choice('Simulations per move',[10,100,1000,5000].map(n=>[n.toLocaleString('en'),n]),N,v=>{N=v})),pic,row(btn('New game, you begin',start(false)),btn('New game, it begins',start(true))),sc,m);
})();
