
/* evaluate a random policy on the 4 by 4 grid */
(()=>{
  const Z=76,D=[[-1,0],[0,1],[1,0],[0,-1]],end=s=>s===0||s===15,go=(s,a)=>{const r=(s>>2)+D[a][0],c=s%4+D[a][1];return r<0||r>3||c<0||c>3?s:r*4+c};
  const sweep=V=>V.map((x,s)=>end(s)?0:-1+[0,1,2,3].reduce((t,a)=>t+V[go(s,a)],0)/4),best=V=>V.map((x,s)=>{const q=[0,1,2,3].map(a=>V[go(s,a)]),m=Math.max(...q);return[0,1,2,3].filter(a=>q[a]>m-1e-7)});
  let exact=Array(16).fill(0);for(let i=0;i<3000;i++)exact=sweep(exact);const right=best(exact);
  let V,k,d;const pic=svg(4*Z+8,4*Z+8,'Four by four grid with the current values and the best moves'),m=say();pic.classList.add('g5');
  function draw(){pic.replaceChildren();const A=best(V);for(let s=0;s<16;s++){const x=4+s%4*Z,y=4+(s>>2)*Z,cx=x+Z/2,cy=y+Z/2+4;pic.append(S('rect',{x,y,width:Z,height:Z,class:end(s)?'gg':'g0'}));
      if(end(s)){pic.append(S('text',{x:cx,y:cy+2,class:'lab strong','text-anchor':'middle'},'end'));continue}
      pic.append(S('text',{x:x+5,y:y+17,class:'tick'},neg(V[s],2)));if(k)A[s].forEach(a=>{const[dy,dx]=D[a];pic.append(S('path',{d:`M${cx+dx*4} ${cy+4+dy*4}L${cx+dx*21} ${cy+4+dy*21}`,class:'ln-b','marker-end':'url(#ahb)'}))})}
    const ok=k&&A.every((a,s)=>end(s)||a.every(z=>right[s].includes(z)));
    m.textContent=k?`Sweep ${k}. Largest change ${d<.01?'below 0.01':d.toFixed(2)}. ${ok?'Every arrow already points along a shortest way out.':'Some arrows are still wrong.'}`:'All values are 0. Nothing has been swept yet.'}
  const run=n=>{for(let i=0;i<n;i++){const W=sweep(V);d=Math.max(...W.map((x,s)=>Math.abs(x-V[s])));V=W;k++}draw()},reset=()=>{V=Array(16).fill(0);k=0;d=0;draw()};reset();
  body('d-eval').append(pic,row(btn('1 sweep',()=>run(1)),btn('10 sweeps',()=>run(10)),btn('100 sweeps',()=>run(100)),btn('Start over',reset,'btn quiet')),m);
})();

/* three ways to sweep a corridor */
(()=>{
  const n=5,g=.9,ex=Array.from({length:n},(_,i)=>10*g**(n-1-i)),how=[['Two tables',0],['One table, from the left',1],['One table, from the right',-1]];
  let V,k,done;const tb=el('table',{class:'nums'}),m=say(),up=(T,i)=>i===n-1?10:g*T[i+1];
  function draw(){tb.replaceChildren(el('thead',{},el('tr',{},...['After sweep '+k,'1','2','3','4','5','Goal'].map(t=>el('th',{text:t})))),el('tbody',{},...how.map(([t],j)=>el('tr',{},el('td',{text:t}),...V[j].map((x,i)=>el('td',Math.abs(x-ex[i])<1e-9?{class:'bestq'}:{},x.toFixed(2))),el('td',{text:'end'})))));
    m.textContent=k?how.map(([t],j)=>done[j]?`${t}: right after ${done[j]} sweep${done[j]>1?'s':''}.`:`${t}: not yet.`).join(' '):'Every value starts at 0. The discount is 0.9. Blue numbers are final.'}
  function sweep(){k++;how.forEach(([,o],j)=>{const T=V[j];if(!o)V[j]=T.map((_,i)=>up(T,i));else for(let q=0;q<n;q++){const i=o>0?q:n-1-q;T[i]=up(T,i)}if(!done[j]&&V[j].every((x,i)=>Math.abs(x-ex[i])<1e-9))done[j]=k});draw()}
  const reset=()=>{V=how.map(()=>Array(n).fill(0));k=0;done=[0,0,0];draw()};reset();
  body('d-order').append(el('div',{class:'scroll'},tb),row(btn('1 sweep',sweep),btn('Start over',reset,'btn quiet')),m);
})();

/* policy iteration and value iteration on the cliff grid */
(()=>{
  const th=1e-4,cells=[...Array(GRID.N).keys()].filter(s=>!GRID.end(s));let mode='pi',g=.9,slip=.1,V,A,phase,k,sweeps,rounds,over,note,res={};
  const pic=GRID.pic('Cliff grid with the current values and actions'),m=say(),m2=say();pic.classList.add('gridpic');
  const q=(s,a,T)=>GRID.outcomes(s,a,slip).reduce((t,[w,n,r])=>t+w*(r+g*T[n]),0),all=(s,T)=>[0,1,2,3].map(a=>q(s,a,T));
  const pass=f=>{const W=V.slice();let d=0;cells.forEach(s=>{W[s]=f(s);d=Math.max(d,Math.abs(W[s]-V[s]))});V=W;sweeps++;return d};
  const greedy=()=>{const B={};cells.forEach(s=>{const z=all(s,V),t=Math.max(...z);B[s]=[0,1,2,3].filter(a=>z[a]>t-1e-6)});return B};
  const times=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
  function draw(){const text={};cells.forEach(s=>text[s]=neg(V[s],1));GRID.draw(pic,{text,arrows:A});m.textContent=note;
    const L=[];if(res.pi)L.push(`Policy iteration: ${times(res.pi.rounds,'round')}, ${res.pi.sweeps} sweeps in all.`);if(res.vi)L.push(`Value iteration: ${times(res.vi.sweeps,'sweep')}, each trying all four actions.`);m2.textContent=L.length?L.join(' '):'Finish both methods to compare them.';b1.disabled=b2.disabled=over;b1.textContent=mode==='vi'?'1 sweep':phase==='e'?'Evaluate':'Improve'}
  function next(){if(over)return;
    if(mode==='vi'){const d=pass(s=>Math.max(...all(s,V)));A=greedy();over=d<th;note=`Sweep ${sweeps}. `+(over?'The largest change is below 0.0001, so it stops. The arrows show the best policy.':`Largest change ${d.toFixed(4)}.`);if(over)res.vi={sweeps}}
    else if(phase==='e'){let n=0;while(n<5000){n++;if(pass(s=>q(s,A[s][0],V))<th)break}note=`Round ${rounds+1}: evaluated the policy in ${n} sweeps. Now improve it.`;phase='i'}
    else{let c=0;cells.forEach(s=>{const z=all(s,V),t=Math.max(...z);if(z[A[s][0]]<t-1e-4){A[s]=[z.indexOf(t)];c++}});rounds++;over=!c;note=c?`Round ${rounds}: the action changed in ${times(c,'cell')}. The values still belong to the old policy, so evaluate again.`:`Round ${rounds}: no action changed, so it stops. This is the best policy.`;phase='e';if(over)res.pi={rounds,sweeps}}
    draw()}
  function reset(){V=Array(GRID.N).fill(0);A={};if(mode==='pi')cells.forEach(s=>A[s]=[0]);phase='e';sweeps=rounds=0;over=false;note=mode==='pi'?'The policy goes up in every cell. Its values are not known yet.':'All values are 0. There is no policy yet.';draw()}
  const b1=btn('Evaluate',next),b2=btn('Run to the end',()=>{let i=0;while(!over&&i++<20000)next()},'btn quiet');reset();
  const change=()=>{res={};reset()};
  body('d-dp').append(row(choice('Method',[['Policy iteration','pi'],['Value iteration','vi']],mode,v=>{mode=v;reset()})),pic,row(b1,b2,btn('Start over',reset,'btn quiet')),m,m2,slider('Discount',.5,.99,.01,g,x=>x.toFixed(2),x=>{g=x;change()}),slider('Chance of slipping sideways',0,.5,.05,slip,x=>Math.round(x*100)+'%',x=>{slip=x;change()}));
})();

