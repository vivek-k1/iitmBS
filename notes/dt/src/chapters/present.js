/* Three points for whom? */
(()=>{
  const A=[['The housing office','They decide on the trial, and worry about complaints and costs.'],['Two professors','They judge how you worked.']],L=[['Residents go down in vain five times a week',1,1],['It costs the hostel 900 rupees a month',1,0],['We need one floor for four weeks',1,0],['How we got from twelve interviews to the cause',0,1],['What went wrong in the first test, and what we changed',0,1],['The program library that we used',0,0],['The history of the washing machine',0,0],['All 43 ideas from the brainstorming',0,0]];
  let a=0;const on=[new Set(),new Set()],m=say(),n=el('div',{class:'dt-n'}),box=el('div',{class:'dt-c'}),I=[];
  function draw(){const s=on[a];n.textContent=A[a][0]+'. '+A[a][1];I.forEach((c,i)=>{c.checked=s.has(i);c.disabled=s.size===3&&!s.has(i)});const g=[...s].filter(i=>L[i][1+a]).length;m.textContent=s.size<3?`Choose ${3-s.size} more.`:g===3?(on[1-a].size===3&&[...on[1-a]].filter(i=>L[i][2-a]).length===3?'Right for both. Only the first point is the same. Everything else depends on who is listening.':'These three fit. Now choose for the other audience.'):`${g} of 3 help this audience. Ask of each point: what do they do with it?`}
  L.forEach((x,i)=>{const c=el('input',{type:'checkbox',on:{change:e=>{e.target.checked?on[a].add(i):on[a].delete(i);draw()}}});I.push(c);box.append(el('label',{},c,x[0]))});
  body('d-three').append(choice('Audience',A.map((x,i)=>[x[0],i]),0,v=>{a=v;draw()}),n,box,m);draw();
})();
/* Put the story in order */
(()=>{
  const L=['On Tuesday at ten Asha goes down two floors. The machine is still running.','She is not the only one. It happens to forty residents about five times a week.','From outside nobody can see when a machine has finished.','So we built a small message: "Your laundry is finished."','In the test five residents went down in vain only once.','In March we would like to try it on one floor. May we?'],SH=[3,5,0,4,2,1];let k=0,miss=0;
  const m=say(),out=el('ol',{style:'min-height:2em;margin:10px 0 6px;padding-left:24px'}),box=el('div',{class:'dt-a'});
  const again=btn('Start again',start,'btn quiet');
  function start(){k=0;miss=0;out.replaceChildren();again.hidden=true;box.replaceChildren(...SH.map(i=>{const b=el('button',{type:'button',text:L[i]});b.addEventListener('click',()=>{if(i===k){out.append(el('li',{text:L[i]}));b.remove();k++;m.textContent=k===L.length?(miss?'There it is: a person, a pattern, a cause, a solution, a proof, a request.':'At the first try. A person, a pattern, a cause, a solution, a proof, a request.'):['','Now make it larger: is she the only one?','And why does it happen?','Now they want to know what helps.','Does it work?','And what do you want from them?'][k];if(k===L.length)again.hidden=false}else{miss++;m.textContent=k===0?'Begin with a person in a situation, not with your solution or your request.':'Not yet. What would a listener ask now?'}});return b}));m.textContent='With which sentence do you begin?'}
  body('d-story').append(out,box,m,row(again));start();
})();
/* Will it fit? */
(()=>{
  let t=10,q=3,d=1,w=1600;const m=say(),bar=el('div',{style:'position:relative;height:30px;border:1px solid var(--rule);margin:14px 0 4px;overflow:hidden;display:flex'}),lg=el('p',{style:'margin:0 0 10px;font:400 14px/1.4 "Plex Sans",sans-serif;color:var(--mut)',text:'Blue: speaking. Orange: demonstration. Grey: questions. Red: too long.'});
  function draw(){const need=w/130,free=t-q-d,tot=Math.max(t,need+q+d),W=v=>`flex:0 0 ${v/tot*100}%;`;const over=Math.max(0,need+q+d-t);const sp=Math.max(0,need-over),rest=Math.max(0,over-need);
    bar.replaceChildren(el('span',{style:W(Math.max(0,need-over))+'background:var(--b)'}),el('span',{style:W(d)+'background:var(--o)'}),el('span',{style:W(q)+'background:var(--mut)'}),el('span',{style:W(over)+'background:repeating-linear-gradient(45deg,var(--r) 0 6px,transparent 6px 12px)'}));
    m.textContent=free<=0?'Demonstration and questions already fill the whole time.':over>.25?`Your text needs ${need.toFixed(1)} minutes, and ${free} are left. Cut about ${Math.ceil((need-free)*130/50)*50} words. Speaking faster is not a solution.`:free-need>2?`Your text needs ${need.toFixed(1)} of ${free} minutes. There is room for a pause and for a question to the audience.`:`Your text needs ${need.toFixed(1)} of ${free} minutes. That fits.`}
  body('d-time').append(slider('Time you are given',3,30,1,t,v=>v+' min',v=>{t=v;draw()}),slider('Questions',0,10,1,q,v=>v+' min',v=>{q=v;draw()}),slider('Demonstration',0,5,1,d,v=>v+' min',v=>{d=v;draw()}),slider('Words that you have written',100,3000,50,w,v=>v.toLocaleString('en'),v=>{w=v;draw()}),bar,lg,m);draw();
})();
