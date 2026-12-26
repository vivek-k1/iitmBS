/* continue where you stopped, progress of each chapter and of the whole course */
(()=>{let any=0;$$('.wk .pg,#rooms .pg').forEach(p=>{let k=0;try{k=JSON.parse(localStorage.getItem('rl-solved-'+p.dataset.slug)||'[]').length}catch(e){}const n=+p.dataset.n;if(!k)return;k=Math.min(k,n);if(p.closest('.wk'))any+=k;p.hidden=false;if(k===n){p.classList.add('full');p.textContent=`All ${n} questions solved`}else p.append(el('i',{'aria-hidden':'true',style:`--p:${k/n}`}),`${k} of ${n} questions solved`)});
  const a=$('#all'),n=+a.dataset.n;if(any){a.hidden=false;a.append(el('i',{'aria-hidden':'true',style:`--p:${any/n}`}),`${any} of ${n} questions solved in the whole course`)}
  try{const l=JSON.parse(localStorage.getItem('rl-last'));if(l){const g=$('#go');g.href=l[0]+'.html#'+l[2];g.textContent='Continue reading';const s=$('#stop');s.hidden=false;s.textContent=`You stopped in ${l[1]}${l[3]&&l[3]!==l[1]?', at “'+l[3]+'”':''}.`}}catch(e){}})();
/* search over all chapters */
(()=>{const q=$('#q'),r=$('#res'),list=$('#list'),MAX=24;
  const mark=(t,s)=>{const i=t.toLowerCase().indexOf(s);return i<0?[t]:[t.slice(0,i),el('mark',{text:t.slice(i,i+s.length)}),t.slice(i+s.length)]};
  function find(){const s=q.value.trim().toLowerCase(),on=s.length>1;list.hidden=on;r.hidden=!on;if(!on){r.replaceChildren();return}
    const H=TOPICS.flatMap(([f,c,l])=>[...(c.toLowerCase().includes(s)?[[f+'.html',c,'']]:[]),...l.filter(z=>z[1].toLowerCase().includes(s)).map(z=>[f+'.html#'+z[0],z[1],c])]);H.sort((a,b)=>!!a[2]-!!b[2]);
    /* then places where the word only stands in the text, whole words first */
    const have=new Set(H.map(h=>h[0])),W=[];TOPICS.forEach(([f,c,l])=>l.forEach(z=>{const u=f+'.html#'+z[0],i=z[2]?z[2].toLowerCase().indexOf(s):-1;if(i<0||have.has(u))return;have.add(u);const a=Math.max(0,z[2].lastIndexOf(' ',Math.max(0,i-34))+1);W.push([u,z[1],c,(a?'…':'')+z[2].slice(a,i+s.length+50)+'…',i&&/\w/.test(z[2][i-1])?1:0])}));W.sort((a,b)=>a[4]-b[4]);H.push(...W);
    r.replaceChildren(el('p',{class:'cnt',role:'status',text:H.length?`${H.length} result${H.length>1?'s':''}${H.length>MAX?`, the first ${MAX} are shown`:''}`:`Nothing found for “${q.value.trim()}”. Try a shorter word, such as “policy” or “trace”.`}),el('ul',{},...H.slice(0,MAX).map(([h,t,c,w])=>el('li',{},el('a',{href:h},el('b',{},...mark(t,s)),el('span',{text:c||'Chapter'}),...(w?[el('span',{class:'sn'},...mark(w,s))]:[]))))))}
  q.addEventListener('input',find);q.addEventListener('keydown',e=>{if(e.key==='Escape'&&q.value){e.preventDefault();q.value='';find()}else if(e.key==='Enter'){const a=$('a',r);if(a)a.click()}});find()})();
/* The chapters as a grid world. rooms: x, y, width, height. doors: [x,y,'v'] opens the wall to the cell on the right, 'h' to the cell below. */
const SHORT=['Introduction','Bandits','Decision processes','Bellman equations','Dynamic programming','Monte Carlo','Temporal difference','SARSA','Q-learning','Off-policy','Traces','Approximation','Deep Q-networks','Policy gradients','Actor-critic','Options','Tree search','Revision'];
const WORLDS={
wide:{C:26,R:13,rooms:[[0,8,5,5],[5,8,7,5],[12,8,14,5],[19,3,7,5],[12,0,7,8],[19,0,7,3]],
 at:[[1,9],[3,11],[6,11],[8,9],[9,11],[13,11],[15,9],[17,11],[19,9],[21,11],[24,9],[21,6],[24,6],[24,4],[21,4],[14,5],[16,3],[23,1]],
 doors:[[4,10,'v'],[11,10,'v'],[25,7,'h'],[12,7,'h'],[18,5,'v'],[18,1,'v'],[19,2,'h']]},
tall:{C:9,R:22,rooms:[[0,0,9,3],[0,3,9,3],[0,6,9,5],[0,11,9,5],[0,16,9,3],[0,19,9,3]],
 at:[[1,1],[4,1],[7,4],[4,4],[1,4],[1,7],[4,7],[7,7],[7,9],[4,9],[1,9],[2,12],[6,12],[6,14],[2,14],[2,17],[6,17],[6,20]],
 doors:[[8,2,'h'],[2,2,'h'],[0,5,'h'],[6,5,'h'],[0,10,'h'],[8,10,'h'],[4,15,'h'],[0,15,'h'],[8,18,'h'],[1,18,'h']]}};
/* World plus learner: Q-learning. Every step costs 1 and all values start at 0, which is too hopeful, so the agent explores by itself. After every step it repeats the update for ten remembered steps. */
function mkWorld(W){const N=W.C*W.R,room=new Int8Array(N).fill(-1),at=W.at.map(([x,y])=>y*W.C+x),rock=new Set(),open=new Set();
  W.rooms.forEach(([x,y,w,h],i)=>{for(let r=y;r<y+h;r++)for(let c=x;c<x+w;c++)room[r*W.C+c]=i});
  W.doors.forEach(([x,y,d])=>{const s=y*W.C+x,t=d==='v'?s+1:s+W.C;open.add(s+'-'+t);open.add(t+'-'+s)});
  const next=(s,a)=>{const x=s%W.C,y=Math.floor(s/W.C);if(a===0&&!y||a===1&&x===W.C-1||a===2&&y===W.R-1||a===3&&!x)return-1;return s+[-W.C,1,W.C,-1][a]};
  const wall=(s,t)=>t<0||room[t]<0||room[s]!==room[t]&&!open.has(s+'-'+t);
  const go=(s,a)=>{const t=next(s,a);return wall(s,t)||rock.has(t)?s:t};
  const dist=g=>{const d=new Int16Array(N).fill(-1),q=[g];d[g]=0;while(q.length){const s=q.shift();for(let a=0;a<4;a++){const t=go(s,a);if(d[t]<0){d[t]=d[s]+1;q.push(t)}}}return d};
  const w={W,N,room,at,rock,next,wall,go,dist,start:at[0],goal:at[17],replay:10};
  w.reset=()=>{w.Q=new Float64Array(N*4);w.len=[];w.mem=[];w.seen=new Map();w.begin()};
  w.begin=()=>{w.last=w.now;w.now=[w.start];w.s=w.start;w.k=0;w.d=1};
  w.V=s=>Math.max(w.Q[s*4],w.Q[s*4+1],w.Q[s*4+2],w.Q[s*4+3]);
  w.pick=s=>{const m=w.V(s),b=[0,1,2,3].filter(a=>w.Q[s*4+a]===m);return b.includes(w.d)&&Math.random()<.6?w.d:b[Math.floor(Math.random()*b.length)]};
  w.step=()=>{const s=w.s,a=w.pick(s),t=go(s,a),end=t===w.goal;w.k++;w.d=a;w.hit=t===s;const i=s*4+a;if(!w.seen.has(i))w.mem.push(i);w.seen.set(i,t);w.Q[i]=-1+(end?0:w.V(t));for(let k=0;k<w.replay;k++){const j=w.mem[Math.floor(Math.random()*w.mem.length)],u=w.seen.get(j);w.Q[j]=-1+(u===w.goal?0:w.V(u))}w.s=t;w.now.push(t);if(end)w.len.push(w.k);return end};
  w.reset();return w}

/* the agent learns the way to the chosen chapter */
(()=>{
  const L=$$('#rooms a'),info=L.map(a=>({href:a.getAttribute('href'),t:$('.wt b',a).textContent,l:$('.wt b+span',a).textContent,p:$('h3',a.closest('.grp')).textContent})),Z=44,box=$('#world'),stat=$('#stat'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:960px)');
  let w,pic,cells,tiles,path,dot,rocks,D,on=!still,seen2=true,lap=0,done=false,goal=17,start=0,tick=0;
  try{const l=JSON.parse(localStorage.getItem('rl-last')),i=l?info.findIndex(x=>x.href===l[0]+'.html'):-1;if(i>0)start=i}catch(e){}if(start===17)goal=0;
  const xy=s=>[4+s%w.W.C*Z,4+Math.floor(s/w.W.C)*Z],mid=s=>xy(s).map(v=>v+Z/2);
  function build(){const W=WORLDS[small.matches?'tall':'wide'];w=mkWorld(W);w.replay=20;w.start=w.at[start];w.goal=w.at[goal];
    pic=S('svg',{viewBox:`0 0 ${W.C*Z+8} ${W.R*Z+8}`,role:'group','aria-label':'Map of the chapters as a grid world. An agent learns the way to the chosen chapter.'});cells=[];
    const g=S('g'),v=S('g'),wl=S('path',{class:'ww'});let d='';rocks=S('g');
    for(let s=0;s<w.N;s++){if(w.room[s]<0)continue;const[x,y]=xy(s);g.append(S('rect',{x,y,width:Z,height:Z,class:'w0'}));v.append(cells[s]=S('rect',{x,y,width:Z,height:Z,class:'wv',opacity:0}));for(let a=0;a<4;a++)if(w.wall(s,w.next(s,a)))d+=[`M${x} ${y}h${Z}`,`M${x+Z} ${y}v${Z}`,`M${x} ${y+Z}h${Z}`,`M${x} ${y}v${Z}`][a]}
    wl.setAttribute('d',d);path=S('path',{class:'wp'});
    tiles=w.at.map((s,i)=>{const[x,y]=xy(s),[cx]=mid(s),k=S('g',{class:'wc',role:'button',tabindex:0,'aria-label':`${i+1}, ${info[i].t}`});k.append(S('rect',{x:x+5,y:y+5,width:Z-10,height:Z-10,rx:6}),S('text',{x:cx,y:y+Z/2+5,class:'no','text-anchor':'middle'},i+1),...(small.matches&&SHORT[i].length>13?SHORT[i].split(' '):[SHORT[i]]).map((t,j)=>S('text',{x:cx,y:y+Z+(small.matches?13:16)+j*16,class:'wl','text-anchor':'middle'},t)));if(!$('.pg',L[i]).hidden)k.classList.add('done');
      const f=e=>{e.stopPropagation();choose(i)};k.addEventListener('click',f);k.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f(e)}});return k});
    dot=S('g',{class:'wa'});dot.append(S('circle',{r:13,class:'bd'}),S('circle',{cx:-4.5,cy:-2,r:4,class:'ey'}),S('circle',{cx:4.5,cy:-2,r:4,class:'ey'}),S('circle',{cx:-4.5,cy:-2,r:2,class:'pu'}),S('circle',{cx:4.5,cy:-2,r:2,class:'pu'}));
    pic.append(g,v,path,rocks,wl,...W.rooms.map(([x,y],i)=>S('text',{x:4+x*Z+9,y:4+y*Z+19,class:'wn1'},$$('#rooms .grp h3')[i].textContent)),...tiles,dot);
    pic.addEventListener('click',e=>{const m=pic.getScreenCTM().inverse(),x=(e.clientX*m.a+m.e-4)/Z,y=(e.clientY*m.d+m.f-4)/Z,s=Math.floor(y)*W.C+Math.floor(x);if(x>=0&&y>=0&&x<W.C&&y<W.R&&w.room[s]>=0)rock(s)});
    box.replaceChildren(pic);fresh()}
  function fresh(){w.reset();D=w.dist(w.goal);lap=0;done=false;path.setAttribute('d','');stat.textContent=on?'First try: it knows nothing, so it looks everywhere.':'The agent knows nothing yet. Press “Let it learn”.';card();draw()}
  function choose(i){if(i===start){stat.textContent='The agent starts here. Choose another chapter as the goal.';return}goal=i;w.goal=w.at[i];if(w.rock.size&&w.dist(w.goal)[w.start]<0)w.rock.clear();on=!still||on;fresh();ctl();if(still&&!on)all()}
  function rock(s){if(w.at.includes(s)||s===w.s)return;if(w.rock.has(s)){w.rock.delete(s);fresh();if(still){all();return}on=true;ctl();return}w.rock.add(s);if(w.dist(w.goal)[w.start]<0||w.dist(w.goal)[w.s]<0){w.rock.delete(s);stat.textContent='That would close the only way. Try another cell.';return}
    D=w.dist(w.goal);done=false;lap=0;path.setAttribute('d','');stat.textContent=`A rock in the way. The shortest route now takes ${D[w.start]} steps. It has to find out by itself.`;w.len.push(null);if(still){all();return}on=true;ctl();draw()}
  /* a rock on the last route, where it costs the longest detour */
  function block(){if(!w.len.some(x=>x)){stat.textContent='It has no route yet. Wait until it has found the goal once.';return}const P=done||!w.last?w.now:w.last;let b=[],m=0;for(const s of new Set((P.includes(w.goal)?P:w.last).slice(1,-1))){if(w.at.includes(s)||s===w.s||w.rock.has(s))continue;w.rock.add(s);const E=w.dist(w.goal);w.rock.delete(s);if(E[w.s]<0||E[w.start]<=0)continue;const d=E[w.start];if(d>m){m=d;b=[]}if(d===m)b.push(s)}
    if(b.length)rock(b[Math.floor(Math.random()*b.length)]);else stat.textContent='Every other rock would close the only way.'}
  function ended(){const n=w.len.filter(x=>x!==null).length,k=w.k,b=D[w.start],l=w.len;if(k===b&&l.length>1&&l[l.length-2]===b){lap=1;path.setAttribute('d','M'+w.now.map(s=>mid(s).join(' ')).join('L'));stat.textContent=`Learned after ${n} tries: ${k} steps, and no route is shorter. Now choose another goal, or block its way.`}
    else stat.textContent=n===1?`Found by chance after ${k.toLocaleString('en')} steps. The shortest route takes ${b}.`:`Try ${n}: ${k.toLocaleString('en')} steps. The shortest route takes ${b}.`;w.begin()}
  function draw(){const top=1.25*Math.max(12,D[w.start]);cells.forEach((c,s)=>{const o=(Math.min(1,-w.V(s)/top)*.5).toFixed(2);if(c.o!==o){c.o=o;c.setAttribute('opacity',o)}});const[x,y]=mid(w.s),d=[[0,-1],[1,0],[0,1],[-1,0]][w.d];dot.setAttribute('transform',`translate(${x} ${y})`);[3,4].forEach((i,j)=>{const p=dot.children[i];p.setAttribute('cx',(j?4.5:-4.5)+d[0]*1.7);p.setAttribute('cy',-2+d[1]*1.7)});tiles.forEach((t,i)=>{t.classList.toggle('goal',i===goal)});
    rocks.replaceChildren(...[...w.rock].map(s=>{const[x,y]=xy(s);return S('path',{class:'wr',d:`M${x+6} ${y+33}L${x+10} ${y+15}L${x+21} ${y+8}L${x+34} ${y+14}L${x+38} ${y+31}L${x+31} ${y+38}L${x+12} ${y+38}Z`})}));bars()}
  function bars(){const T=w.len.slice(-40),W=300,H=112,b=D[w.start],Y=v=>18+(1-Math.min(1,Math.log(v/b*1.0001+.0)/Math.log(40)))*60,p=svg(W,H,'Steps of each try');p.append(S('text',{x:0,y:12},'Steps of each try'));T.forEach((v,i)=>{if(v!==null)p.append(S('rect',{x:i*7.4,y:Y(v),width:5.6,height:86-Y(v),class:'b'}))});p.append(S('line',{x1:0,x2:W,y1:78,y2:78,class:'s'}),S('text',{x:0,y:106},`Dashed: the shortest route, ${b} steps`));$('#bars').replaceChildren(p)}
  function card(){const i=info[goal];$('#card').replaceChildren(el('small',{text:'The goal'}),el('b',{text:`${goal+1}. ${i.t}`}),el('span',{text:i.l}),el('a',{href:i.href,text:'Open this chapter'}))}
  const go=btn('Pause',()=>{if(still){all();return}if(done)fresh();on=!on||done;done=false;ctl()}),bl=btn('Block its way',block,'btn quiet'),re=btn('Start over',()=>{w.rock.clear();on=!still;fresh();ctl()},'btn quiet');
  function ctl(){go.textContent=still?'Let it learn':on&&!done?'Pause':done?'Learn again':'Let it learn'}
  /* without motion: learn everything at once */
  function all(){on=false;let n=0;while(!lap&&n++<2e5)if(w.step())ended();done=true;draw();ctl()}
  function frame(){if(on&&seen2&&!done){tick++;if(lap){if(tick%5===0&&w.step()){done=true;ctl()}}else{const n=w.len.length,k=n?Math.min(6,2+n/3):4;for(let i=0;i<k;i++)if(w.step()){ended();break}}draw()}requestAnimationFrame(frame)}
  $('#wctl').append(go,bl,re);new IntersectionObserver(e=>{seen2=e[0].isIntersecting}).observe(box);small.addEventListener('change',()=>{build();ctl()});build();ctl();if(still){go.textContent='Let it learn'}else requestAnimationFrame(frame)})();
/* second game: four machines, forty pulls */
(()=>{
  const root=$('#game'),K=4,T=40;let q,N,sum,hist,t,over;
  const arms=el('div',{class:'arms'}),msg=say(),left=el('p',{class:'left'}),used=el('div',{class:'used','aria-hidden':'true'});
  const again=btn('New machines',start);again.hidden=true;
  root.append(el('div',{class:'lrow'},left,again),used,arms,msg);
  function start(){q=Array.from({length:K},()=>2+6*Math.random());
    q.sort((a,b)=>b-a);if(q[0]-q[1]<.8)q[1]=q[0]-.8;for(let i=K-1;i;i--){const j=Math.floor(Math.random()*(i+1));[q[i],q[j]]=[q[j],q[i]]}
    N=Array(K).fill(0);sum=Array(K).fill(0);hist=q.map(()=>[]);t=0;over=false;again.hidden=true;msg.textContent='Pull a machine to see what it pays. Payouts vary from pull to pull.';draw()}
  function pull(a){if(over)return;const r=q[a]+1.6*gauss();N[a]++;sum[a]+=r;hist[a].push(r);t++;
    const best=pick(sum.map((s,i)=>N[i]?s/N[i]:-Infinity));
    msg.textContent=`Machine ${a+1} paid ${neg(r,1)}. `+(N.some(n=>!n)?'Some machines are still untried.':`Machine ${best+1} looks best so far.`);
    if(t===T)end();draw()}
  function sim(rule){let tot=0;const R=3000;for(let r=0;r<R;r++){const n=Array(K).fill(0),Q=Array(K).fill(0);for(let i=0;i<T;i++){const a=rule(Q,n,i+1);n[a]++;Q[a]+=(q[a]+1.6*gauss()-Q[a])/n[a];tot+=Math.max(...q)-q[a]}}return tot/R}
  function end(){over=true;const m=Math.max(...q),you=N.reduce((s,n,i)=>s+n*(m-q[i]),0);
    const eg=sim(Q=>Math.random()<.1?Math.floor(Math.random()*K):pick(Q)),u=sim((Q,n,t)=>pick(Q.map((x,i)=>n[i]?x+1.6*Math.sqrt(2*Math.log(t)/n[i]):Infinity)));
    msg.textContent=`Machine ${q.indexOf(m)+1} was the best. Your choices gave up ${neg(you,1)} in expected payout. This is called regret. On these same machines, epsilon-greedy gives up ${neg(eg,1)} on average and an upper-confidence rule ${neg(u,1)}.`;
    again.hidden=false}
  const X=v=>12+176*Math.max(0,Math.min(1,(v+2)/14));
  function draw(){used.style.setProperty('--p',t/T);left.textContent=over?'All pulls used. Dashed: the true averages.':`${T-t} of ${T} pulls left`;
    const m=Math.max(...q);const foc=arms.contains(document.activeElement)?[...arms.children].indexOf(document.activeElement):-1;
    arms.replaceChildren(...q.map((v,a)=>{const g=svg(200,72,`Payouts from machine ${a+1}`);
      g.append(S('line',{x1:12,x2:188,y1:55,y2:55,class:'axis'}));
      [0,5,10].forEach(x=>g.append(S('text',{x:X(x),y:69,class:'tick','text-anchor':'middle'},x)));
      const cols={},tall={};hist[a].forEach(r=>{const b=Math.round(X(r)/7);tall[b]=(tall[b]||0)+1});hist[a].forEach((r,i)=>{const b=Math.round(X(r)/7),h=cols[b]=(cols[b]||0)+1;g.append(S('circle',{cx:b*7,cy:Math.max(4,51-(h-1)*Math.min(7,47/Math.max(1,Math.max(...Object.values(tall))-1))),r:3.1,class:i===hist[a].length-1?'dot new':'dot'}))});
      if(N[a]){const x=X(sum[a]/N[a]);g.append(S('line',{x1:x,x2:x,y1:2,y2:55,class:'mean'}))}
      if(over){const x=X(v);g.append(S('line',{x1:x,x2:x,y1:2,y2:55,class:'truth'}))}
      const b=el('button',{type:'button',class:'arm'+(over&&v===m?' best':'')},el('span',{class:'nm'},`Machine ${a+1}`,over?'':el('i',{'aria-hidden':'true',text:'Pull'})),g,
        el('span',{class:'st',text:over?`true average ${neg(v,1)}, pulled ${N[a]}×`:N[a]?`average ${neg(sum[a]/N[a],1)} from ${N[a]}`:'not tried yet'}));
      b.disabled=over;b.addEventListener('click',()=>pull(a));return b}));
    if(foc>=0&&!over)arms.children[foc].focus();else if(foc>=0)again.focus()}
  start();
})();

