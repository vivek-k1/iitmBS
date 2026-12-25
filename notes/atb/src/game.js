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
/* the bench: join six pieces, one is left over */
(()=>{const T='ACGTTGCTTATCCACAGGATCCTGAACG',P=[0,4,8,12,16,20].map(i=>T.slice(i,i+8)),X='GTCAAGTC',lane=$('#lane'),pool=$('#pool'),todo=$('#todo'),after=$('#after');let put,order;
  const shuffle=()=>{const a=[P[3],P[1],X,P[5],P[0],P[4],P[2]];const k=Math.floor(Math.random()*7);return[...a.slice(k),...a.slice(0,k)]};
  const cell=(c,x,y,k='')=>el('span',{class:`bs ${c} ${k}`,style:`grid-column:${x+1};grid-row:${y+1}`,text:c});
  function draw(fresh){lane.replaceChildren();put.forEach((p,i)=>{const g=[...p].map((c,j)=>cell(c,i*4+j,i));lane.append(...g)});lane.classList.toggle('pop',!!fresh);
    const done=put.length===6;if(done)[...T].forEach((c,i)=>lane.append(cell(c,i,6,'sum'+(i>=7&&i<16?' hit':''))));lane.setAttribute('aria-label',put.length?`Placed: ${put.join(', ')}`:'No piece placed yet');
    pool.replaceChildren(...order.filter(p=>!put.includes(p)).map(p=>{const b=el('button',{type:'button',class:'pc',text:p,on:{click:()=>add(p,b)}});return b}));
    after.replaceChildren(...(done?[el('a',{class:'btn',href:'origin'+'.html',text:'What does this word do?'}),el('a',{class:'btn quiet',href:'pairs'+'.html#'+'tardigrade',text:'Where is the extra piece from?'}),btn('Again',start,'btn quiet')]:put.length?[btn('Take the last one back',()=>{put.pop();draw();tell()},'btn quiet')]:[]))}
  const tell=()=>{const n=put.length,l=n?put[n-1].slice(-4):'';todo.textContent=n===6?'The text is complete. It contains TTATCCACA, the word at which E. coli begins to copy itself. A hint, not yet a proof. One piece does not belong here.':n?`The text now ends with ${l}. Which piece begins with ${l}?`:'Which piece comes first? Choose one, then keep adding a piece that begins the way the text ends.'};
  function add(p,b){const n=put.length;if(!n){if(p===P[0]){put=[p];draw(1);tell();return}todo.textContent=p===X?`${p} begins with ${p.slice(0,4)} and ends with ${p.slice(4)}. No other piece fits to either end.`:`Another piece ends with ${p.slice(0,4)}, so ${p} cannot be the first.`;b.classList.add('no');return}
    if(p.slice(0,4)===put[n-1].slice(-4)){put.push(p);draw(1);tell();const f=$('button',pool);if(f&&put.length<6)f.focus({preventScroll:true})}else{todo.textContent=`The text ends with ${put[n-1].slice(-4)}, but ${p} begins with ${p.slice(0,4)}.`;b.classList.add('no')}}
  function start(){put=[];order=shuffle();draw();tell()}start()})();
