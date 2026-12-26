/* In the head or in the world? */
(()=>{
  const P=[['A','Cotton'],['B','Wool'],['C','Dark colours'],['D','Quick wash'],['E','Sports clothes'],['F','Duvets']],m=say(),area=el('div',{}),R={};let way='head',T=[],i=0,ok=0,t0=0,tm=0;
  const tab=()=>el('table',{style:'min-width:0;width:auto'},el('tbody',{},...P.map(([a,b])=>el('tr',{},el('td',{text:a}),el('td',{text:b})))));
  function sum(){const f=r=>r?`${r[0]} of 6 right, ${r[1].toFixed(1)} seconds each`:'not tried';return el('div',{class:'dt-n'},el('p',{text:'Letters only: '+f(R.head)}),el('p',{text:'With labels: '+f(R.world)}))}
  function stop(){clearInterval(tm)}
  function idle(){stop();area.replaceChildren(sum());m.textContent=way==='head'?'The machine shows only letters. You get ten seconds with the list from the manual.':'The machine has the names printed beside the letters.'}
  function ask(){if(i===6){R[way]=[ok,(performance.now()-t0)/6000];area.replaceChildren(sum());m.textContent=R.head&&R.world?'With labels you have to read, but nothing can be forgotten. Imagine doing this once in two weeks.':'Now try the other machine.';return}const g=P[T[i]];area.replaceChildren(el('p',{text:`${i+1} of 6. You want to wash: ${g[1]}. Which letter?`}),row(...P.map(([a,b])=>btn(way==='world'?`${a} ${b}`:a,()=>{const r=a===g[0];ok+=r;m.textContent=r?'Right.':`No, that was ${b}.`;i++;ask()},'btn quiet'))))}
  function go(){stop();T=P.map((_,j)=>j).sort(()=>Math.random()-.5);i=ok=0;const run=()=>{m.textContent='';t0=performance.now();ask()};if(way==='world')return run();let s=10;area.replaceChildren(tab(),row(btn('I know them',()=>{stop();run()},'btn quiet')));m.textContent='Learn the list: 10 seconds.';tm=setInterval(()=>{if(--s<=0){stop();run()}else m.textContent=`Learn the list: ${s} seconds.`},1000)}
  body('d-head').append(choice('Machine',[['Letters only','head'],['With labels','world']],'head',v=>{way=v;idle()}),row(btn('Start',go)),area,m);idle();
})();
/* Interlock, lock-in, lockout */
vQuiz('d-force',[
 ['A washing machine starts only when its door is closed.',['Interlock','Lock-in','Lockout'],0,'First the door, then the water: the order is enforced.'],
 ['A text program asks before it closes a document that was not saved.',['Interlock','Lock-in','Lockout'],1,'It keeps you inside until the work is safe.'],
 ['A bottle of cleaner has a cap that children cannot open.',['Interlock','Lock-in','Lockout'],2,'It keeps someone away from a danger.'],
 ['A cash machine gives the card back before it hands out the money.',['Interlock','Lock-in','Lockout'],0,'The step that is easily forgotten comes before the one you are waiting for.'],
 ['A game cannot be ended during the last seconds of a match.',['Interlock','Lock-in','Lockout'],1,'It prevents leaving too early.'],
 ['A barrier in a stairwell keeps fleeing people from running into the cellar.',['Interlock','Lock-in','Lockout'],2,'It blocks the way into a dangerous place.']],
 'Which kind of forcing function is it?','Not that one. Order: interlock. Leaving too early: lock-in. Getting into danger: lockout.');
/* Slip or mistake? */
vQuiz('d-slip',[
 ['You want to send a message to your sister and tap the chat above hers.',['Slip','Mistake'],0,'The aim was right, the finger was not.'],
 ['A student washes wool at 60 degrees, because hot water cleans better.',['Slip','Mistake'],1,'The action went as planned. The rule behind it was wrong.'],
 ['You leave the original on the glass of the copier and walk away with the copies.',['Slip','Mistake'],0,'A step was forgotten after the goal had been reached.'],
 ['A driver follows the navigation into a river, trusting it more than the view.',['Slip','Mistake'],1,'The picture of the situation was wrong.'],
 ['You put the milk in the cupboard and the cereals in the fridge.',['Slip','Mistake'],0,'Two right plans, with the places swapped.'],
 ['A team builds a perfect app for a problem nobody has.',['Slip','Mistake'],1,'The best work cannot repair a wrong goal. That is why the next chapters begin with people.']],
 'Was the plan right?','Look again: would the action have been fine if it had gone as intended?');
/* Holes in the cheese */
(()=>{
  const N=1000,m=say(),pic=svg(360,166,'Dangerous events and the slices that stop them');let p=20,k=3,s=0;
  function draw(){const q=p/100,all=[];let left=1;for(let i=0;i<k;i++){left*=i?s/100+(1-s/100)*q:q;all.push(left)}const W=330/(k+1);
    pic.replaceChildren(...[1,...all].map((v,i)=>{const h=Math.max(1.5,v*96),x=12+i*W;return[S('rect',{x,y:128-h,width:W-16,height:h,fill:i===k?'var(--o)':'var(--b)',opacity:i===k?1:.75}),S('text',{x:x+(W-16)/2,y:122-h,'text-anchor':'middle',class:'tick'},String(v*N<10?+(v*N).toFixed(1):Math.round(v*N))),S('text',{x:x+(W-16)/2,y:150,'text-anchor':'middle',class:'tick'},i?`slice ${i}`:'start')]}).flat());
    const e=all[k-1]*N;m.textContent=`Of ${N} dangerous events about ${e<10?+e.toFixed(1):Math.round(e)} get through ${k} slices. `+(s===0?`This is ${N} times ${q} to the power of ${k}.`:s===100?'All slices have their holes in the same places, so only the first one counts.':`If the slices were independent, it would be ${+(N*q**k).toFixed(1)}.`)}
  body('d-cheese').append(el('div',{style:'max-width:480px'},pic),slider('Holes in each slice',5,50,5,p,v=>v+' %',v=>{p=v;draw()}),slider('Number of slices',1,5,1,k,v=>String(v),v=>{k=v;draw()}),slider('Shared holes',0,100,10,s,v=>v+' %',v=>{s=v;draw()}),m);draw();
})();
