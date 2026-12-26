/* Talking or writing? */
(()=>{
  const m=say(),pic=svg(400,150,'Different ideas after twenty minutes');let n=6,hold=45;
  const T=1200,GAP=45,SAY=15,WR=8,POOL=160;
  const pickIdea=R=>Math.floor(POOL*R()**1.7);
  function talk(seed){const R=rnd(seed),got=new Set(),P=Array.from({length:n},()=>({next:-Math.log(1-R())*GAP,idea:-1,since:0}));let busy=0,lost=0;
    for(let t=0;t<T;t++){for(const p of P){if(p.idea<0&&t>=p.next){p.idea=pickIdea(R);p.since=t}else if(p.idea>=0&&t-p.since>hold){p.idea=-1;lost++;p.next=t-Math.log(1-R())*GAP}}
      if(t>=busy){const w=P.filter(p=>p.idea>=0);if(w.length){const p=w[Math.floor(R()*w.length)];got.add(p.idea);p.idea=-1;busy=t+SAY;p.next=busy-Math.log(1-R())*GAP}}}return[got.size,lost]}
  function write(seed){const R=rnd(seed),got=new Set();for(let i=0;i<n;i++){let t=0;for(;;){t+=-Math.log(1-R())*GAP+WR;if(t>T)break;got.add(pickIdea(R))}}return got.size}
  function draw(){let a=0,b=0,l=0;const K=30;for(let s=1;s<=K;s++){const[x,y]=talk(s*7919);a+=x;l+=y;b+=write(s*104729)}a=Math.round(a/K);b=Math.round(b/K);l=Math.round(l/K);
    pic.replaceChildren(...[['talking',a,'f-o'],['writing',b,'f-b']].flatMap(([t,v,c],i)=>[S('text',{x:4,y:46+i*56,class:'tick'},t),S('rect',{x:84,y:24+i*56,width:v*2.1,height:34,class:c}),S('text',{x:92+v*2.1,y:46+i*56,class:'tick'},v)]));
    m.textContent=`${n} people talking: ${a} different ideas, and about ${l} forgotten while waiting. The same ${n} writing: ${b}. `+(n<=2?'With two people hardly anybody has to wait.':a<b*.75?'The air belongs to one person at a time. Paper belongs to everybody.':'The difference grows with the group.')}
  body('d-block').append(el('div',{style:'max-width:520px'},pic),slider('People in the group',2,12,1,n,v=>String(v),v=>{n=v;draw()}),slider('An idea is forgotten after',15,120,15,hold,v=>v+' s',v=>{hold=v;draw()}),m,el('p',{class:'lab',text:'A simple model, the mean of 30 sessions. It shows only the waiting, not the fear or the laziness.'}));draw();
})();
/* Ten ideas in three minutes */
(()=>{
  const H=['How might we make sure that nobody waits in vain for a bus?','How might we help people to drink enough water at work?','How might we get borrowed books back to their owners?'],P=['Leave something out. What if the most important part did not exist?','Turn it round. Who could come to whom?','Exaggerate. What if ten thousand people had this problem today?','How would a cook do it? Or a goalkeeper?','Which animal has this problem?','What would it look like if it cost nothing?','What if a child had to operate it?'];
  const m=say(),q=el('p',{class:'kc'}),push=el('p',{class:'lab'}),inp=el('input',{type:'text','aria-label':'Your idea',placeholder:'An idea, then Enter',style:'margin-top:10px;width:100%;box-sizing:border-box;min-height:44px;padding:8px 12px;font:400 16px/1.4 inherit;border:1px solid var(--mut);border-radius:4px;background:var(--bg);color:var(--ink)'}),list=el('div',{class:'dt-n'}),go=btn('Start',start);let h=0,L=[],left=0,idle=0,k=0,timer=0;
  const show=()=>{list.replaceChildren(...(L.length?L.map((t,i)=>el('p',{text:`${i+1}. ${t}`})):[el('p',{text:'Your ideas appear here. They stay on this page only.'})]))};
  function end(){clearInterval(timer);inp.disabled=true;go.textContent='Again, with another question';push.textContent='';m.textContent=L.length>=10?`${L.length} ideas. Compare the first three with the last three. Which would nobody else have written?`:L.length?`${L.length} ideas. Usually the first ones come quickly and then there is a gap. Behind the gap it gets interesting.`:'No idea this time. Try again, and write down even the silliest one.'}
  function start(){clearInterval(timer);if(L.length||left===0&&go.textContent!=='Start')h=(h+1)%H.length;L=[];left=180;idle=0;q.textContent=H[h];inp.disabled=false;inp.value='';inp.focus({preventScroll:true});push.textContent='';go.textContent='Start again';show();m.textContent='3:00';timer=setInterval(()=>{left--;idle++;m.textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}, ${L.length} of 10`;if(idle&&idle%20===0){push.textContent=P[k++%P.length]}if(left<=0)end()},1000)}
  inp.addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();const t=inp.value.trim();if(!t||inp.disabled)return;L.push(t);inp.value='';idle=0;push.textContent='';show();if(L.length>=10)end()});inp.disabled=true;q.textContent=H[0];
  body('d-ten').append(q,row(go),inp,push,m,list);m.textContent='Three minutes, ten ideas, no judging.';show();
})();
/* What do you answer? */
vQuiz('d-yes',[
 ['"The laundry room could be on the roof."',['Yes, but the water pressure is too low there.','Yes, and up there the sun could dry the clothes.','Good idea.'],1,'The core was sun and air. Now there is something to work with.'],
 ['"We pay residents to wash at night."',['Yes, and it could be something other than money, such as a reserved machine.','Who is going to pay for it?','We have had that before.'],0,'The core is a reward for the quiet hours. A reserved place costs nothing.'],
 ['"A robot folds everything."',['That is not possible yet.','Interesting, next one.','Yes, and what exactly is annoying about folding? Perhaps a table at the right height is enough.'],2,'You look for the wish behind the robot.'],
 ['"Nobody has to wash at all any more."',['Be serious, please.','Yes, and clothes that are only aired would save every second wash.','Then the hostel will smell.'],1,'From an impossible idea to one that can be tested tomorrow.']],
 'Which answer adds something?','This one stops the idea, politely or not.');
