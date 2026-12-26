/* the room: click a fault, see it repaired */
(()=>{const T={
 door:['The door says one thing, the note another','A handle asks to be pulled. This door has to be pushed, so somebody wrote a note.','A flat plate can only be pushed. No note is needed.'],
 switch:['Which switch is for which lamp?','Three identical switches in a row, and the lamps are spread over the room.','The switches lie on a small plan of the room. The place says which lamp it is.'],
 poster:['Everything is on the poster, and nobody has read it','Light grey on white, seven lines of equal weight.','Three facts, dark and large. The rest is not needed here.'],
 knob:['What is programme 7?','Numbers from 1 to 9 and a button without a word. Asha turns, presses, and hopes.','Three words instead of nine numbers, and "start" on the button.'],
 clothes:['Whose are they, and what now?','The wash has finished. The owner wants his clothes left alone, the next person needs the machine.','A bag with the room number. The machine is free, and nobody has to touch strange laundry on the floor.'],
 sign:['Three exclamation marks','A handwritten sign shows that something in the design does not work. People stop seeing it after a week.','A line on the glass shows how full it may be, exactly where one looks.'],
 shelf:['Made for whom?','The one who fixed the shelf is tall. Half of the residents cannot reach it.','Lower, so that the shortest person can reach it, too.'],
 display:['Is it running? Has it finished?','The display is dark. Asha presses again, and switches the machine off without knowing it.','"12 min". The machine answers before anybody asks.'],
 survey:['Everybody clicks on the smile','People are polite, and a face does not say what happened.','A question about the last time brings a story, and in the story there is the problem.'],
 leak:['The bucket is emptied every day','It treats what one sees. The water goes on dripping.','Somebody asked why, again and again, until he reached the seal.'],
 app:['An app in fourteen steps','Install, register, confirm, allow. And all that just to learn whether a machine is free.','One lamp in the stairwell. Sometimes the best app is none.'],
 asha:['Two floors down, two floors up','The trouble does not begin at the machine but at the top of the stairs, with a full basket and no idea whether it is worth going.','A message when a machine is ready. She only goes when it makes sense.']};
 const all=$$('.flt'),card=$('#card'),N=all.length,done=new Set(),hint=$('#hint'),room=$('.room');let cur=null;
 const rest=()=>card.replaceChildren(el('div',{},el('h2',{text:'It is not Asha\'s fault'}),el('p',{text:'She washes here for the first time, and thinks she is bad with machines. Look around: what would you change?'})),el('div',{class:'rt'},el('span',{class:'cnt2',text:'Choose anything that looks wrong.'})));
 function open(g){const k=g.dataset.k,[h,b,a]=T[k],[f,s]=g.dataset.l.split(':');if(cur&&cur!==g)cur.classList.remove('on');cur=g;g.classList.add('on','done');g.setAttribute('aria-pressed','true');done.add(k);
  const back=btn('See it before',()=>{const d=g.classList.toggle('done');back.textContent=d?'See it before':'See it repaired'},'btn quiet');
  card.replaceChildren(el('div',{},el('h2',{text:h}),el('p',{text:b}),el('p',{class:'fix',text:a})),el('div',{class:'rt'},el('div',{class:'two'},back,el('a',{class:'btn',href:`${f}.html#${s}`,text:'Why this works'})),el('span',{class:'cnt2',text:done.size===N?'All repaired. It took no new machine.':`${N-done.size} still to find`})));
  if(done.size===N)hint.hidden=true}
 all.forEach(g=>{g.addEventListener('click',()=>open(g));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(g)}})});
 hint.addEventListener('click',()=>{const on=room.classList.toggle('show');hint.textContent=on?'Hide the marks':'Show me where'});
 const nar=matchMedia('(max-width:1000px)'),fit=()=>room.setAttribute('viewBox',nar.matches?'0 166 1240 354':'0 0 1240 520');nar.addEventListener('change',fit);fit();rest()})();
/* the journey map of the chapters */
(()=>{const box=$('#jm'),M=JSON.parse(box.dataset.m),cap=$('#jcap'),W=1190,X0=56,n=M.reduce((a,g)=>a+g[1].length,0),dx=(W-X0-34)/(n-1+(M.length-1)*.7),pic=svg(W,250,'The chapters as a journey. The height of a point shows the mood of the team.');pic.setAttribute('role','group');
 const rows={};$$('#list .gr a').forEach(a=>rows[a.dataset.s]=a);let x=X0+14;const P=[],Y=v=>206-v*1.62;
 pic.append(S('text',{x:0,y:58,class:'ax'},'good'),S('text',{x:0,y:204,class:'ax'},'bad'));
 M.forEach(([t,L],i)=>{if(i){x-=dx*.15;pic.append(S('path',{d:`M${x-dx*.0} 34V222`,class:'sep'}));x+=dx*.85-dx*0}
  pic.append(i===M.length-1?S('text',{x:W-2,y:18,'text-anchor':'end'},t):S('text',{x:x-6,y:18},t));L.forEach((c,j)=>{P.push([x,Y(c[3]),c]);x+=dx})});
 let d=`M${P[0][0]} ${P[0][1]}`;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[u,v]=P[i],h=(u-a)/2;d+=`C${a+h} ${b} ${u-h} ${v} ${u} ${v}`}pic.append(S('path',{d,class:'cv'}));
 const base=()=>cap.replaceChildren(matchMedia('(hover:none)').matches?'Tap a point to see the question of the chapter.':'Point at a chapter to see its question. The two deepest points are normal: the first real look at the problem, and the first real test.');
 let me=null;const show=(c,g)=>{if(me)me.forEach(z=>z&&z.classList.remove('me'));me=c?[g,rows[c[0]]]:null;if(!c)return base();me.forEach(z=>z&&z.classList.add('me'));cap.replaceChildren(el('b',{text:c[1]}),c[2]+' ',el('i',{text:'The team is '+c[4]+'.'}))};
 P.forEach(([u,v,c])=>{const g=S('a',{href:c[0]+'.html','aria-label':`${c[1]}. ${c[2]}`});g.append(S('circle',{cx:u,cy:v,r:19,fill:'transparent'}),S('circle',{cx:u,cy:v,r:8,class:'d'}));let k=0;try{k=JSON.parse(localStorage.getItem('rl-solved-'+c[0])||'[]').length}catch(e){}const p=rows[c[0]]&&$('.pg',rows[c[0]]);if(p&&k>=+p.dataset.n)g.lastChild.classList.add('full');
  let touch=false,was=null;g.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch';was=me&&me[0]});g.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show(c,g)});g.addEventListener('focus',()=>show(c,g));g.addEventListener('click',e=>{if(touch&&was!==g){e.preventDefault();show(c,g)}});
  const a=rows[c[0]];if(a){a.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show(c,g)});a.addEventListener('focus',()=>show(c,g))}pic.append(g)});
 box.addEventListener('pointerleave',()=>show(null));$('#jpic').append(pic);base()})();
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
