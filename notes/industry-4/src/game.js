/* continue where you stopped, progress of each chapter and of the whole course */
(()=>{let any=0;$$('.pg').forEach(p=>{let k=0;try{k=JSON.parse(localStorage.getItem('rl-solved-'+p.dataset.slug)||'[]').length}catch(e){}const n=+p.dataset.n;if(!k)return;k=Math.min(k,n);any+=k;p.hidden=false;if(k===n){p.classList.add('full');p.textContent=`All ${n} questions solved`}else p.append(el('i',{'aria-hidden':'true',style:`--p:${k/n}`}),`${k} of ${n} questions solved`)});
  const a=$('#all'),n=+a.dataset.n;if(any){a.hidden=false;a.append(el('i',{'aria-hidden':'true',style:`--p:${any/n}`}),`${any} of ${n} questions solved in the whole course`)}
  try{const l=JSON.parse(localStorage.getItem('rl-last'));if(l){const g=$('#go');g.href=l[0]+'.html#'+l[2];g.textContent='Continue reading';const s=$('#stop');s.hidden=false;s.textContent=`You stopped in ${l[1]}${l[3]&&l[3]!==l[1]?', at “'+l[3]+'”':''}.`}}catch(e){}})();
/* search over all chapters */
(()=>{const q=$('#q'),r=$('#res'),list=$('#list'),MAX=24;
  const mark=(t,s)=>{const i=t.toLowerCase().indexOf(s);return i<0?[t]:[t.slice(0,i),el('mark',{text:t.slice(i,i+s.length)}),t.slice(i+s.length)]};
  function find(){const s=q.value.trim().toLowerCase(),on=s.length>1;list.hidden=on;r.hidden=!on;if(!on){r.replaceChildren();return}
    const H=TOPICS.flatMap(([f,c,l])=>[...(c.toLowerCase().includes(s)?[[f+'.html',c,'']]:[]),...l.filter(z=>z[1].toLowerCase().includes(s)).map(z=>[f+'.html#'+z[0],z[1],c])]);H.sort((a,b)=>!!a[2]-!!b[2]);
    /* then places where the word only stands in the text, whole words first */
    const have=new Set(H.map(h=>h[0])),W=[];TOPICS.forEach(([f,c,l])=>l.forEach(z=>{const u=f+'.html#'+z[0],i=z[2]?z[2].toLowerCase().indexOf(s):-1;if(i<0||have.has(u))return;have.add(u);const a=Math.max(0,z[2].lastIndexOf(' ',Math.max(0,i-34))+1);W.push([u,z[1],c,(a?'…':'')+z[2].slice(a,i+s.length+50)+'…',i&&/\w/.test(z[2][i-1])?1:0])}));W.sort((a,b)=>a[4]-b[4]);H.push(...W);
    r.replaceChildren(el('p',{class:'cnt',role:'status',text:H.length?`${H.length} result${H.length>1?'s':''}${H.length>MAX?`, the first ${MAX} are shown`:''}`:`Nothing found for “${q.value.trim()}”. Try a shorter word.`}),el('ul',{},...H.slice(0,MAX).map(([h,t,c,w])=>el('li',{},el('a',{href:h},el('b',{},...mark(t,s)),el('span',{text:c||'Chapter'}),...(w?[el('span',{class:'sn'},...mark(w,s))]:[]))))))}
  q.addEventListener('input',find);q.addEventListener('keydown',e=>{if(e.key==='Escape'&&q.value){e.preventDefault();q.value='';find()}else if(e.key==='Enter'){const a=$('a',r);if(a)a.click()}});find()})();
/* the factory: lamps show progress, and a toy robot travels along the belt */
(()=>{const pl=$('#plant');if(!pl)return;const A=$$('.st',pl),bot=$('#bot'),cap=$('#cap'),run=$('#run'),W=+pl.dataset.w,HT=+pl.dataset.h,still=matchMedia('(prefers-reduced-motion: reduce)');
  A.forEach(a=>{let k=0;try{k=JSON.parse(localStorage.getItem('rl-solved-'+a.dataset.s)||'[]').length}catch(e){}if(k)a.classList.add(k>=+a.dataset.n?'full':'half')});
  const P=A.map(a=>[+a.dataset.x,+a.dataset.y]);let at=0,x=P[0][0],y=P[0][1],t=0,raf=0;
  /* on small screens the picture follows the robot */
  const view=()=>{const w=pl.parentNode.clientWidth;if(w>=940){pl.setAttribute('viewBox',`0 0 ${W} ${HT}`);return}const v=Math.max(300,Math.min(W,w*.86)),l=Math.max(0,Math.min(W-v,x-v/2));pl.setAttribute('viewBox',`${l.toFixed(1)} ${(y-134).toFixed(1)} ${v} 192`)};
  const put=()=>{bot.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(.84)`);view()};
  const part=n=>$$('.q',bot).forEach(q=>{const k=+q.classList[1].slice(1);q.style.display=k===1?(n<3?'':'none'):k<=n?'':'none'});
  const text=()=>{const a=A[at],c=TOPICS.find(z=>z[0]===a.dataset.s);A.forEach(z=>z.classList.toggle('now',z===a));cap.replaceChildren(el('p',{},a.dataset.q),el('a',{href:a.dataset.s+'.html',text:`${at+1}. ${c?c[1]:''}`}));part(at+1);$('#prev').disabled=at===0;$('#nxt').disabled=at===A.length-1};
  /* only after a click: scroll if the robot is hidden */
  const see=()=>{const b=A[at].getBoundingClientRect(),d=b.bottom+12-(innerHeight-$('#street').offsetHeight);if(d>0)scrollBy({top:d,behavior:still.matches?'auto':'smooth'});else if(b.top<60)scrollBy({top:b.top-80,behavior:still.matches?'auto':'smooth'})};
  /* the way from here to machine n: along the belt, and through the lift if it is on another storey */
  const go=(n,done)=>{cancelAnimationFrame(raf);const[a,b]=P[n],way=[[x,y]];if(b!==y&&Math.abs(n-at)===1){const s=Math.min(y,b)===P[0][1]?W-35:35;way.push([s,y],[s,b])}way.push([a,b]);at=n;text();see();
    if(still.matches||way.length===2&&b!==y){x=a;y=b;put();done&&done();return}
    const L=way.slice(1).map((q,i)=>Math.hypot(q[0]-way[i][0],q[1]-way[i][1])),T=L.reduce((u,v)=>u+v,0)||1,D=Math.min(1500,350+T*2.2);let s0=0;
    const step=z=>{s0=s0||z;const u=Math.min(1,(z-s0)/D),e=u<.5?2*u*u:1-2*(1-u)*(1-u);let d=e*T,i=0;while(i<L.length-1&&d>L[i])d-=L[i++];const f=L[i]?Math.min(1,d/L[i]):1;x=way[i][0]+(way[i+1][0]-way[i][0])*f;y=way[i][1]+(way[i+1][1]-way[i][1])*f;put();if(u<1)raf=requestAnimationFrame(step);else{[x,y]=[a,b];put();done&&done()}};raf=requestAnimationFrame(step)};
  const stop=()=>{clearTimeout(t);t=0;run.textContent=at===A.length-1?'Make another one':'Start the belt'};
  const next=()=>{if(at===A.length-1){stop();return}go(at+1,()=>{if(t)t=setTimeout(next,2600)})};
  run.addEventListener('click',()=>{if(t){stop();return}if(at===A.length-1){at=0;[x,y]=P[0];text();put()}run.textContent='Stop the belt';t=1;t=setTimeout(next,at?200:900)});
  $('#prev').addEventListener('click',()=>{stop();if(at)go(at-1);stop()});$('#nxt').addEventListener('click',()=>{stop();if(at<A.length-1)go(at+1);stop()});
  addEventListener('resize',view);text();put()})();
/* the fault board: choose a report, find the cause */
(()=>{const F=[
 ['Faster machine, same output',[['It was not the slowest one',1],['It is not fast enough yet','Even twice as fast it would only wait more.'],['The workers are too slow','Perhaps one station is. But this one was never the tight spot.']],'The line is as fast as its slowest station. In front of it the parts now pile up a little sooner.'],
 ['Good machines, bad line',[['One of the machines is broken','No, each really runs 97 % of the time.'],['When one stops, all stop',1],['Three per cent is too much','Three per cent is little. Ten times three is not.']],'0.97 multiplied ten times is about 0.74. Small stores between the machines help more than better machines.'],
 ['The cheap supplier',[['15 % is too little','With real savings of 15 % you would notice it.'],['He is cheating','You would not need a cheat for this.'],['Costs nobody had counted',1]],'Travel, checks, delays, more stock and somebody who looks after him: none of this is in the offer.'],
 ['The worthless rule',[['95 % of all suppliers are like that anyway',1],['95 % is not enough','100 % could be just as worthless.'],['The data are wrong','They can be perfectly right.']],'A rule is news only if it is right more often than chance. This is measured by the lift.'],
 ['Never sold out',[['The prices are too low','Possible, but the full shelf says something else.'],['Too much is thrown away in the evening',1],['There are too few customers','Then one should order less. You are close.']],'Being sold out now and then is right, as long as one piece too many costs something too.'],
 ['Wild swings',[['The customers are moody','They buy evenly. The report says so.'],['The factory is badly run','It only answers the orders that arrive.'],['Everybody forecasts from orders, not from sales',1]],'Each level adds a little for safety. After four levels a small wave has become a large one.'],
 ['Always too low',[['Sales grow, and the method knows no trend',1],['Bad luck','For one month. Not for every month.'],['Alpha is too large','A larger alpha would even bring it closer.']],'Simple smoothing runs behind a trend for ever. Holt remembers the slope as well.'],
 ['Only 30 per cent',[['The boss is right, 30 % is a small risk','Small, times a very expensive breakdown?'],['Costs decide, not the middle',1],['The model must become more accurate','It may be perfectly accurate and still say 30 %.']],'If a visit costs a fifth of a breakdown, go from 20 % on. Fifty per cent has no special meaning.'],
 ['Cheap freight, dear goods',[['The ship is too small','A larger one would only bring more at once.'],['Money lies at sea for forty days',1],['Customs','They would have to be paid by plane too.']],'Goods on their way and full containers in the store cost money as well. Valuable things fly for this reason.'],
 ['Drivers against the plan',[['The drivers know something the plan does not',1],['The drivers are stubborn','The good ones do it. Ask them first.'],['The program has a mistake','It has found the shortest way. This was the question.']],'Parking, opening times, which stops go together. Shortest was the wrong goal.'],
 ['Full plane, little money',[['The plane is too small','A larger one would be filled with cheap tickets too.'],['The tickets are too expensive','It is full.'],['Too many seats were sold early and cheaply',1]],'Keep a seat as long as the high price times the chance of a late guest is more than the low price.'],
 ['The box of good parts',[['The camera is broken','98 % is a good camera.'],['Faults are rare, so most alarms are false',1],['The workers put them there','They only look into it, and soon not even that.']],'With 20 faults in 10,000 parts, about 200 good ones are rejected as well. Nine of ten in the box are good.']];
  const ul=$('#faults'),rep=$('#rep');if(!ul)return;const L=$$('li',ul),K='rl-faults',narrow=matchMedia('(max-width: 860px)');let ok=[],cur=0;try{ok=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}
  const D=L.map((li,i)=>{const a=$('a',li),h=a.getAttribute('href');return{text:$('b',a).textContent,ch:$('span',a).textContent,href:h,slug:h.split('.')[0]}});
  const B=L.map((li,i)=>{const b=btn('',()=>show(i,1),'fl');b.append(el('i',{'aria-hidden':'true'}),F[i][0]);li.replaceChildren(b);return b});
  const lamps=()=>B.forEach((b,i)=>{b.classList.toggle('ok',ok.includes(i));b.setAttribute('aria-pressed',i===cur)});
  const place=()=>{if(narrow.matches)L[cur].append(rep);else ul.parentNode.append(rep)};
  function show(i,user){cur=i;const d=D[i],[,opts,why]=F[i],m=el('p',{class:'fb','aria-live':'polite'}),q=el('div',{class:'op'}),end=el('div',{class:'ctl en'});
    const icon=S('svg',{viewBox:'-60 -72 120 84',class:'ic i4','aria-hidden':'true'});icon.append(S('use',{href:'#ic-'+d.slug}));
    const solved=()=>{m.className='fb yes';m.replaceChildren(why);$$('button',q).forEach((b,j)=>{b.disabled=true;b.classList.toggle('hit',opts[j][1]===1)});const n=F.findIndex((_,j)=>!ok.includes(j)&&j>i),k=n<0?F.findIndex((_,j)=>!ok.includes(j)):n;end.replaceChildren(el('a',{class:'btn',href:d.href,text:'See why: '+d.ch}),...(k>=0?[btn('Next report',()=>show(k,1),'btn quiet')]:[el('span',{class:'done',text:'All twelve found. The factory runs again.'}),btn('Start again',()=>{ok=[];try{localStorage.removeItem(K)}catch(e){}show(0,1)},'btn quiet')]))};
    opts.forEach(([t,r])=>q.append(btn(t,e=>{if(r===1){if(!ok.includes(i))ok.push(i);try{localStorage.setItem(K,JSON.stringify(ok))}catch(x){}lamps();solved()}else{e.currentTarget.classList.add('no');m.className='fb';m.textContent=r}},'opt')));
    rep.replaceChildren(el('div',{class:'rh'},el('p',{class:'sy',text:d.text}),icon),el('p',{class:'ask',text:'What is behind it?'}),q,m,end);place();lamps();if(ok.includes(i))solved();
    if(user&&narrow.matches){const t=L[i].getBoundingClientRect().top;if(t<0||t>innerHeight*.6)scrollBy({top:t-12})}}
  narrow.addEventListener('change',place);show(Math.max(0,F.findIndex((_,j)=>!ok.includes(j))))})();
