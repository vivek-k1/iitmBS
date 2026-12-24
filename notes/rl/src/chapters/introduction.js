/* MENACE */
(()=>{
  const names=['top left','centre','bottom right'],cls=['b','o','g'];let n,drawn;
  const pic=svg(620,150,'A matchbox with coloured beads'),m=say(),d=btn('Draw a bead',()=>{let r=Math.random()*n.reduce((a,b)=>a+b),i=0;while((r-=n[i])>=0)i++;drawn=i;m.textContent=`You drew the bead for ${names[i]}. How did the game end?`;draw()});
  const res=[['Win',1],['Draw',0],['Loss',-1]].map(([t,k])=>btn(t,()=>{const i=drawn,o=n[i]/n.reduce((a,b)=>a+b);n[i]+=k;drawn=-1;const tot=n.reduce((a,b)=>a+b);
    if(!tot){m.textContent='The box is empty, so MENACE would give up here. Start over to refill it.'}else m.textContent=`${t}: the chance of playing ${names[i]} ${k?'goes':'stays at'} ${k?`from ${Math.round(o*100)}% to `:''}${Math.round(n[i]/tot*100)}%.`;draw();d.focus()}));
  const rs=btn('Start over',()=>{init()},'btn quiet');
  function init(){n=[2,2,2];drawn=-1;m.textContent='Two beads of each colour, so every move is equally likely.';draw()}
  function draw(){const tot=n.reduce((a,b)=>a+b);d.disabled=drawn>=0||!tot;res.forEach(b=>b.disabled=drawn<0);pic.replaceChildren();
    pic.append(S('rect',{x:4,y:10,width:120,height:120,class:'boxline'}));
    for(const k of[1,2])pic.append(S('path',{d:`M${4+40*k} 10V130M4 ${10+40*k}H124`,class:'axis'}));
    [['O',64,30],['X',104,30],['X',24,70],['O',104,70],['X',24,110],['O',64,110]].forEach(([t,x,y])=>pic.append(S('text',{x,y:y+9,class:'mark','text-anchor':'middle'},t)));
    [[24,30],[64,70],[104,110]].forEach(([x,y],i)=>pic.append(S('circle',{cx:x,cy:y,r:drawn===i?13:8,class:'f-'+cls[i]})));
    n.forEach((c,i)=>{const y=32+i*38;pic.append(S('text',{x:255,y:y+5,class:'lab','text-anchor':'end'},names[i]));for(let j=0;j<Math.min(c,14);j++)pic.append(S('circle',{cx:276+j*20,cy:y,r:7.5,class:'f-'+cls[i]}));
      pic.append(S('text',{x:616,y:y+5,class:'lab num','text-anchor':'end'},tot?Math.round(c/tot*100)+'%':'0%'))})}
  init();body('d-menace').append(pic,row(d,...res,rs),m);
})();

/* TD update */
(()=>{
  let v=.6,w=.95,a=.1,trail=[];const pic=svg(620,112,'Two values on a line from 0 to 1'),m=say(),X=x=>30+560*x;
  const s1=slider('Earlier value',0,1,.01,v,x=>x.toFixed(2),x=>{v=x;trail=[];draw()}),s2=slider('Later value',0,1,.01,w,x=>x.toFixed(2),x=>{w=x;trail=[];draw()}),s3=slider('Step size',.01,1,.01,a,x=>x.toFixed(2),x=>{a=x;draw()});
  function draw(){pic.replaceChildren(S('line',{x1:30,x2:590,y1:62,y2:62,class:'axis'}));
    for(const x of[0,.25,.5,.75,1])pic.append(S('line',{x1:X(x),x2:X(x),y1:58,y2:66,class:'axis'}),S('text',{x:X(x),y:104,class:'tick','text-anchor':'middle'},x));
    trail.forEach(x=>pic.append(S('circle',{cx:X(x),cy:62,r:4,class:'ghost'})));
    const nx=v+a*(w-v);pic.append(S('line',{x1:X(v),x2:X(nx),y1:62,y2:62,class:'move'}),S('circle',{cx:X(w),cy:62,r:8,class:'f-o'}),S('circle',{cx:X(v),cy:62,r:8,class:'f-b'}),S('text',{x:X(v),y:42,class:'lab cb','text-anchor':'middle'},'earlier'),S('text',{x:X(w),y:86,class:'lab co','text-anchor':'middle'},'later'));
    m.textContent=`Next update: ${v.toFixed(3)} + ${a.toFixed(2)} × (${w.toFixed(3)} − ${v.toFixed(3)}) = ${nx.toFixed(3)}`}
  draw();body('d-td').append(pic,s1,s2,s3,row(btn('Apply the update',()=>{trail.push(v);if(trail.length>60)trail.shift();v+=a*(w-v);s1.set(v);draw()}),btn('Start over',()=>{v=.6;w=.95;a=.1;trail=[];s1.set(v);s2.set(w);s3.set(a);draw()},'btn quiet')),m);
})();

/* tic-tac-toe */
const TTT=(()=>{const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const won=(b,p)=>L.some(l=>l.every(i=>b[i]===p)),free=b=>b.map((x,i)=>x?-1:i).filter(i=>i>=0);
  let V=new Map(),games=0;
  const val=b=>{const k=b.map(x=>x||'.').join('');if(!V.has(k))V.set(k,won(b,'X')?1:won(b,'O')||!free(b).length?0:.5);return V.get(k)};
  const put=(b,i,p)=>{const c=b.slice();c[i]=p;return c};
  const upd=(s,target,al)=>{const k=s.map(x=>x||'.').join('');V.set(k,val(s)+al*(target-val(s)))};
  const options=b=>free(b).map(i=>[i,val(put(b,i,'X'))]);
  function game(learn,eps=.1,al=.1){let b=Array(9).fill(''),prev=b;for(;;){const o=options(b),bi=pick(o.map(x=>x[1])),ex=learn&&Math.random()<eps,i=ex?o[Math.floor(Math.random()*o.length)][0]:o[bi][0];
      b=put(b,i,'X');if(learn&&!ex)upd(prev,val(b),al);if(won(b,'X'))return 1;const f=free(b);if(!f.length)return 0;const after=b;
      b=put(b,f[Math.floor(Math.random()*f.length)],'O');if(won(b,'O')){if(learn)upd(after,0,al);return -1}prev=after}}
  return{won,free,put,options,val,train(n){for(let i=0;i<n;i++)game(true);games+=n},test(n=1000){let w=0;for(let i=0;i<n;i++)w+=game(false)===1;return w/n},reset(){V=new Map();games=0},get games(){return games}}})();
(()=>{
  let b,shown,done;const g=el('div',{class:'ttt',role:'group','aria-label':'Tic-tac-toe board'}),m=say(),st=el('p',{class:'say2'});
  const stat=()=>{st.textContent=TTT.games?`Trained on ${TTT.games.toLocaleString('en')} games. Playing greedily, it now wins ${Math.round(TTT.test()*100)}% of games against a random opponent.`:`Untrained. It wins ${Math.round(TTT.test()*100)}% of games against a random opponent.`};
  function x(){const o=TTT.options(b);shown=new Map(o);const i=o[pick(o.map(z=>z[1]))][0];b=TTT.put(b,i,'X');if(TTT.won(b,'X')){done=true;m.textContent='X wins.'}else if(!TTT.free(b).length){done=true;m.textContent='A draw.'}else m.textContent='Your move. Choose a square for O.'}
  function fresh(){b=Array(9).fill('');done=false;x();draw()}
  function o(i){if(done||b[i])return;b=TTT.put(b,i,'O');if(TTT.won(b,'O')){done=true;shown=new Map();m.textContent='You win. More training would make this harder.'}else x();draw(i)}
  function draw(f){g.replaceChildren(...b.map((v,i)=>{const c=el('button',{type:'button',class:'sq '+(v||'e'),'aria-label':`Row ${Math.floor(i/3)+1}, column ${i%3+1}: ${v||'empty'}${shown.has(i)?', value '+shown.get(i).toFixed(2):''}`},el('b',{text:v}));if(shown.has(i)&&v!=='O')c.append(el('small',{text:shown.get(i).toFixed(2)}));if(v||done)c.setAttribute('aria-disabled','true');c.addEventListener('click',()=>o(i));return c}));if(f!==undefined)g.children[f].focus()}
  const tr=n=>btn(`Train ${n.toLocaleString('en')} games`,()=>{TTT.train(n);stat();fresh()});
  fresh();stat();body('d-ttt').append(el('div',{class:'split'},g,el('div',{},st,row(tr(500),tr(10000)),row(btn('New game',fresh),btn('Forget everything',()=>{TTT.reset();stat();fresh()},'btn quiet')),m)));
})();

