/* She is stuck. What do you say? */
vQuiz('d-say',[
 ['She has been looking at the page for ten seconds and says nothing.',['"The button is at the bottom left."','"What are you thinking right now?"','"It is quite easy, really."'],1,'You learn what she is looking for.'],
 ['She asks: "Do I have to press this?"',['"Yes."','"Hm, not quite."','"What would you do if I were not here?"'],2,'You give the question back, and she shows her expectation.'],
 ['She presses the wrong button and says: "I am so stupid."',['"This helps us a lot. The design should have made it clear."','"No problem, everybody does that."','"Shall we stop?"'],0,'It is the design that is being tested. And you do not reveal what others did.'],
 ['She has finished and says: "Very nice."',['"Thank you, we are proud of it!"','"What was the most difficult part?"','"So you would buy it?"'],1,'Now the answer can also be something else than polite.'],
 ['She suggests: "You should make everything blue."',['"What would be better then?"','"We will do that."','"Blue is not our colour."'],0,'Behind the wish there is a reason. Perhaps she could not read the grey text.']],
 'Which sentence brings her thoughts, and not yours?','With this you help her, praise yourself, or lead her.');
/* How many people find how much? */
(()=>{
  const N=40,m=say(),pic=svg(400,198,'Share of the problems found, by number of people');let n=5,p=31,mode=0;
  function probs(){if(!mode)return Array(N).fill(p/100);const w=Array.from({length:N},(_,i)=>1/(1+i*.35));const s=w.reduce((a,b)=>a+b)/N;let L=w.map(v=>v/s*p/100);for(let k=0;k<30;k++){L=L.map(v=>Math.min(.95,v));const d=p/100/(L.reduce((a,b)=>a+b)/N);if(Math.abs(d-1)<.002)break;L=L.map(v=>v*d)}return L.map(v=>Math.min(.97,v))}
  function draw(){const P=probs(),F=k=>P.reduce((a,q)=>a+1-(1-q)**k,0)/N,R=rnd(77+mode),X=k=>34+k*17.5,Y=v=>170-v*150;let d='';for(let k=0;k<=20;k++)d+=(k?'L':'M')+X(k)+' '+Y(F(k)).toFixed(1);
    const D=Array.from({length:60},()=>{let c=0;for(const q of P){if(R()<1-(1-q)**n)c++}return c/N}).sort((a,b)=>a-b);
    pic.replaceChildren(S('path',{class:'axis',d:'M34 14V170H392'}),...[.5,1].flatMap(v=>[S('path',{d:`M34 ${Y(v)}H390`,stroke:'var(--rule)'}),S('text',{x:28,y:Y(v)+5,'text-anchor':'end',class:'tick'},v*100)]),S('path',{d,fill:'none',stroke:'var(--b)','stroke-width':2.5}),...D.map((v,i)=>S('circle',{cx:X(n)+((i*7)%11-5)*.9,cy:Y(v),r:2.6,class:'f-o','fill-opacity':.55})),...[1,5,10].map(k=>S('text',{x:X(k),y:192,'text-anchor':'middle',class:'tick'},k)),S('text',{x:392,y:192,'text-anchor':'end',class:'tick'},'20 people'));
    m.textContent=`${n} ${n===1?'person finds':'people find'} on average ${F(n)>.994?'more than 99':Math.round(F(n)*100)} per cent. In 60 test rounds the result lay between ${Math.round(D[0]*100)} and ${Math.round(D[59]*100)} per cent. `+(mode?'The frequent problems are found quickly, the rare ones hardly at all. The average share per person is the same as before.':n>=12?'The last ones hardly bring anything new. A second round after the repair would be worth more.':n<3?'One or two people are far better than nobody.':'')}
  body('d-five').append(el('div',{style:'max-width:540px'},pic),slider('People',1,20,1,n,v=>String(v),v=>{n=v;draw()}),slider('A person meets on average',5,50,1,p,v=>v+' %',v=>{p=v;draw()}),choice('Problems',[['All equally frequent',0],['A few frequent, many rare',1]],0,v=>{mode=v;draw()}),m);draw();
})();
/* Three repairs until Friday */
(()=>{
  const L=[['Cannot scan the code, because the camera is refused. Gives up.',2,3,1],['Finds the grey too pale',4,1,0],['Does not see "free" and "busy", because he is colour-blind. Goes down in vain.',1,3,1],['Smiles at a typing error',3,1,0],['Takes "finish" for "stop the machine", and interrupts the wash',3,3,1],['Would like a dark mode',2,1,0],['Looks for the room number for a moment',4,1,0],['Reads the message twice',2,1,0]];
  const m=say(),box=el('div',{class:'dt-c'}),on=new Set(),I=[];
  const draw=()=>{I.forEach((c,i)=>c.disabled=on.size===3&&!on.has(i));const g=[...on].filter(i=>L[i][3]).length;m.textContent=on.size<3?`Choose ${3-on.size} more. Look at how bad it is, and not only at how often it happens.`:g===3?'Right. All three stop people from reaching the goal, also the one that only a single person had. About one in twelve men sees red and green poorly.':`${g} of 3 stop somebody from reaching the goal. The others are a nuisance that can wait, even if more people mention it.`};
  L.forEach((x,i)=>{const c=el('input',{type:'checkbox',on:{change:e=>{e.target.checked?on.add(i):on.delete(i);draw()}}});I.push(c);box.append(el('label',{},c,`${x[0]} (${x[1]} of 5)`))});body('d-fix3').append(box,m);draw();
})();
