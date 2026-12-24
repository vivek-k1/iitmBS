/* drive the agent */
(()=>{
  let s,path,rw,done,g=.9,slip=0;const pic=GRID.pic('A grid with a start, a cliff and a goal'),m=say(),ret=say(),B=[];
  pic.classList.add('gridpic');pic.setAttribute('tabindex',0);
  function reset(){s=GRID.start;path=[s];rw=[];done=false;m.textContent='The agent is at the start. No reward yet.';draw()}
  function move(a){if(done)return;const[n,r,e]=GRID.step(s,a,slip);const t=rw.length;s=n;path.push(n);rw.push(r);done=e;
    m.textContent=`Step ${t}: you chose ${GRID.names[a]} and got reward ${neg(r,0)}.`+(e?r>0?' Goal reached, the episode is over.':' You fell, the episode is over.':'');draw()}
  function draw(){let G=0;const text={};if(done)for(let k=rw.length-1;k>=0;k--){G=rw[k]+g*G;text[path[k]]=neg(G,1)}
    GRID.draw(pic,{at:s,path,text});const tot=rw.reduce((x,r,k)=>x+g**k*r,0),term=(r,k)=>(k?(r<0?' − ':' + '):(r<0?'−':''))+(k?(g**k).toFixed(2)+'×':'')+Math.abs(r),n=rw.length,show=n<8?rw.map(term).join(''):rw.slice(0,4).map(term).join('')+' …'+term(rw[n-1],n-1);
    ret.textContent=rw.length?`${done?'Return':'So far'}: ${show} = ${neg(tot,2)}`:'Return: nothing collected yet.';B.forEach(b=>b.disabled=done)}
  [['←',3,'Left'],['↑',0,'Up'],['↓',2,'Down'],['→',1,'Right']].forEach(([t,a,l])=>{const b=btn(t,()=>move(a));b.setAttribute('aria-label',l);B.push(b)});
  pic.addEventListener('keydown',e=>{const a={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key];if(a!==undefined){e.preventDefault();move(a)}});
  reset();body('d-drive').append(pic,row(...B,btn('New episode',reset,'btn quiet')),m,ret,slider('Discount',0,1,.01,g,x=>x.toFixed(2),x=>{g=x;draw()}),slider('Chance of slipping sideways',0,.5,.05,0,x=>Math.round(x*100)+'%',x=>{slip=x}));
})();

/* now or later */
(()=>{
  let g=.9,b=10,k=5;const now=3,W=620,H=240,pic=svg(W,H,'Value of a small early reward and a large late one for every discount'),m=say(),L=44,T=12,Bt=H-40,X=x=>L+x*(W-L-120);
  function draw(){const hi=Math.max(b,now)*1.05,Y=v=>Bt-v/hi*(Bt-T);pic.replaceChildren(S('path',{d:`M${L} ${T}V${Bt}H${X(1)}`,class:'axis'}));
    for(const x of[0,.25,.5,.75,1])pic.append(S('text',{x:X(x),y:Bt+17,class:'tick','text-anchor':'middle'},x));pic.append(S('text',{x:X(.5),y:H-6,class:'tick','text-anchor':'middle'},'discount'));for(const v of[0,Math.round(hi/2),Math.floor(hi)])pic.append(S('text',{x:L-7,y:Y(v)+4,class:'tick','text-anchor':'end'},v));
    const c=(now/b)**(1/k);pic.append(S('path',{d:`M${X(0)} ${Y(now)}H${X(1)}`,class:'c-b'}),S('path',{d:'M'+Array.from({length:101},(_,i)=>X(i/100).toFixed(1)+' '+Y(b*(i/100)**k).toFixed(1)).join('L'),class:'c-o'}));
    if(c<=1)pic.append(S('line',{x1:X(c),x2:X(c),y1:Y(now),y2:Bt,class:'best-line'}),S('circle',{cx:X(c),cy:Y(now),r:5,class:'f-g'}));
    pic.append(S('line',{x1:X(g),x2:X(g),y1:T,y2:Bt,class:'cur'}),S('text',{x:X(1)+8,y:Y(b)+5,class:'lab co'},'later'),S('text',{x:X(1)+8,y:Y(now)+5,class:'lab cb'},'now'));
    const v=b*g**k;m.textContent=`Now is worth 3. Later is worth ${b} × ${g.toFixed(2)}^${k} = ${v.toFixed(2)}. ${Math.abs(v-now)<.03?'They are about equal.':v>now?'Waiting is better.':'Taking 3 now is better.'} They tie at a discount of ${c.toFixed(2)}.`}
  draw();body('d-gamma').append(pic,slider('Discount',0,1,.01,g,x=>x.toFixed(2),x=>{g=x;draw()}),slider('Later reward',4,20,1,b,x=>x.toFixed(0),x=>{b=x;draw()}),slider('Extra steps to wait',1,12,1,k,x=>x.toFixed(0),x=>{k=x;draw()}),m);
})();

/* recycling robot */
const ROBOT=(()=>{const bin=n=>{let c=0;for(let i=0;i<n;i++)c+=Math.random()<.5;return c};
  // states: 0 high, 1 low
  const step=(s,a,al,be)=>a==='wait'?[s,bin(2)]:a==='recharge'?[0,0]:s===0?[Math.random()<al?0:1,bin(6)]:Math.random()<be?[1,bin(6)]:[0,-3];
  const average=(h,l,al,be)=>{const down=h==='search'?1-al:0,up=l==='recharge'?1:l==='search'?1-be:0,rh=h==='search'?3:1,rl=l==='recharge'?0:l==='wait'?1:3*be-3*(1-be);
    if(!down)return rh;const low=down/(down+up);return(1-low)*rh+low*rl};return{step,average}})();
(()=>{
  let h='wait',l='wait',al=.7,be=.4,tried=[];const m=say(),strip=svg(620,54,'Battery level over the last steps'),tb=el('table',{class:'nums'}),wrap=el('div',{class:'scroll'},tb);
  const seg=(label,opts,cur,f)=>{const s=el('div',{class:'seg',role:'group','aria-label':label});opts.forEach(o=>{const b=btn(o[0].toUpperCase()+o.slice(1),()=>{f(o);$$('button',s).forEach(z=>z.setAttribute('aria-pressed',z===b))},'');b.setAttribute('aria-pressed',o===cur);s.append(b)});return el('div',{class:'pick'},el('span',{text:label}),s)};
  function table(){tb.replaceChildren(el('thead',{},el('tr',{},...['Battery high','Battery low','Measured per step','Exact'].map(x=>el('th',{text:x})))),el('tbody',{},...(tried.length?tried:[null]).map(t=>t?el('tr',t.best?{class:'win'}:{},...[t.h,t.l,neg(t.avg,2),neg(t.ex,2)].map(x=>el('td',{text:x}))):el('tr',{},el('td',{colspan:4,text:'No policy tried yet.'})))))}
  function run(){let s=0,tot=0,res=0;const hist=[],n=1000;for(let i=0;i<n;i++){const a=s?l:h,[ns,r]=ROBOT.step(s,a,al,be);hist.push([s,r===-3]);if(r===-3)res++;tot+=r;s=ns}
    const t={h,l,avg:tot/n,ex:ROBOT.average(h,l,al,be)};tried=tried.filter(x=>x.h!==h||x.l!==l);tried.push(t);tried.sort((a,b)=>b.ex-a.ex);tried.forEach((x,i)=>x.best=!i&&tried.length>1);table();
    strip.replaceChildren(S('text',{x:0,y:12,class:'tick'},'battery in the last 100 steps: tall is high, short is low, red is a rescue'));hist.slice(-100).forEach(([b,f],i)=>strip.append(S('rect',{x:i*6.2,y:b?38:22,width:5,height:b?14:30,class:f?'f-r':b?'f-o':'f-b'})));
    m.textContent=`Average ${neg(t.avg,2)} per step, with ${res} rescue${res===1?'':'s'} in 1,000 steps.`+(tried.length===6?' You have tried every fixed policy.':'')}
  const clear=()=>{tried=[];table();strip.replaceChildren();m.textContent='Settings changed, so the table starts again.'};
  table();m.textContent='Choose what to do at each battery level, then run it.';
  body('d-robot').append(seg('Battery high',['search','wait'],h,o=>h=o),seg('Battery low',['search','wait','recharge'],l,o=>l=o),row(btn('Run 1,000 steps',run)),m,strip,wrap,slider('Search keeps a high battery high',.1,1,.05,al,x=>x.toFixed(2),x=>{al=x;clear()}),slider('Search does not drain a low battery',0,1,.05,be,x=>x.toFixed(2),x=>{be=x;clear()}));
})();

/* value from experience */
(()=>{
  const g=.9;let p='edge',slip=.2,n=0,sum=0,avg=[],path=[GRID.start],V;const pic=GRID.pic('The path of the last episode'),W=620,H=190,ch=svg(W,H,'Running average of the return'),m=say();pic.classList.add('gridpic');
  const episode=()=>{let s=GRID.start,G=0,d=1;path=[s];for(let i=0;i<2000;i++){const[q,r,e]=GRID.step(s,GRID.act(p,s),slip);G+=d*r;d*=g;s=q;path.push(s);if(e)break}n++;sum+=G;avg.push(sum/n);return G};
  function draw(G){GRID.draw(pic,{path,at:path[path.length-1]});const v=V[GRID.start],all=[...avg.slice(Math.floor(avg.length/20)),v],lo=Math.floor(Math.min(...all)-.5),hi=Math.ceil(Math.max(...all)+.5),X=i=>44+i/Math.max(avg.length-1,1)*(W-150),Y=x=>H-26-(Math.min(hi,Math.max(lo,x))-lo)/(hi-lo)*(H-38);
    ch.replaceChildren(S('path',{d:`M44 10V${H-26}H${W-106}`,class:'axis'}),S('line',{x1:44,x2:W-106,y1:Y(v),y2:Y(v),class:'c-truth'}),S('text',{x:W-100,y:Y(v)+4,class:'lab'},'exact '+neg(v,2)));[lo,hi].forEach(x=>ch.append(S('text',{x:38,y:Y(x)+4,class:'tick','text-anchor':'end'},neg(x,0))));
    if(avg.length>1)ch.append(S('path',{d:'M'+avg.map((x,i)=>X(i).toFixed(1)+' '+Y(x).toFixed(1)).join('L'),class:'c-b'}));ch.append(S('text',{x:(44+W-106)/2,y:H-6,class:'tick','text-anchor':'middle'},'episodes'));
    m.textContent=n?`Last return ${neg(G,2)}. Average of ${n.toLocaleString('en')} episode${n>1?'s':''}: ${neg(sum/n,2)}. Exact value of the start: ${neg(v,2)}.`:'No episode yet. Guess first: will the value of the start be positive?'}
  const reset=()=>{n=0;sum=0;avg=[];path=[GRID.start];V=GRID.exact(p,g,slip);draw(0)};
  const run=k=>{let G;for(let i=0;i<k;i++)G=episode();draw(G)};
  const seg=el('div',{class:'seg',role:'group','aria-label':'Policy'});[['Along the edge','edge'],['Along the top','top'],['Random','random']].forEach(([t,v])=>{const b=btn(t,()=>{p=v;$$('button',seg).forEach(z=>z.setAttribute('aria-pressed',z===b));reset()},'');b.setAttribute('aria-pressed',v===p);seg.append(b)});
  reset();body('d-mc').append(row(seg),pic,row(btn('Run 1 episode',()=>run(1)),btn('Run 200',()=>run(200)),btn('Start over',reset,'btn quiet')),ch,m,slider('Chance of slipping sideways',0,.5,.05,slip,x=>Math.round(x*100)+'%',x=>{slip=x;reset()}));
})();

