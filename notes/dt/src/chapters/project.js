/* Which group is this? */
vQuiz('d-group',[
 ['You write on one page why the project exists and who may decide.',['Initiating','Planning','Executing','Monitoring','Closing'],0,'Goal and mandate come first.'],
 ['You arrange the tasks according to what has to wait for what.',['Initiating','Planning','Executing','Monitoring','Closing'],1,'Order and time are the core of planning.'],
 ['Ravi screws the sensor onto machine 2.',['Initiating','Planning','Executing','Monitoring','Closing'],2,'This is the work itself.'],
 ['On Friday you see that the signs are two days late, and ask a second printer.',['Initiating','Planning','Executing','Monitoring','Closing'],3,'Compare with the plan and change course.'],
 ['The house manager signs that the system is his from now on.',['Initiating','Planning','Executing','Monitoring','Closing'],4,'The handover belongs to the end.'],
 ['You make a list of what could go wrong, and think of an answer for each point.',['Initiating','Planning','Executing','Monitoring','Closing'],1,'Risks are part of the plan.'],
 ['The housing office asks what benefit the project has. You name the goal and the limits.',['Initiating','Planning','Executing','Monitoring','Closing'],0,'What it is for, and what does not belong to it.'],
 ['The team notes what it would do differently next time.',['Initiating','Planning','Executing','Monitoring','Closing'],4,'Without this hour the experience is lost.']],
 'Is it about why, how, doing, comparing or finishing?','Think about when this happens: before the plan, in the plan, during the work, beside it, or at the end?');
/* What may be late? */
(()=>{
  const T=[['Interviews',3,[]],['Sketches',2,[0]],['Paper test',2,[1]],['Building',5,[2]],['Signs',2,[1]],['Housing office',4,[0]],['Start',1,[3,4,5]]];let w=5,x=0;const m=say(),pic=svg(400,232,'Plan with bars for seven tasks');
  const calc=D=>{const s=[],e=[];T.forEach((t,i)=>{s[i]=Math.max(0,...t[2].map(j=>e[j]));e[i]=s[i]+D[i]});const end=e[6],lf=T.map(()=>end);for(let i=6;i>=0;i--)T[i][2].forEach(j=>lf[j]=Math.min(lf[j],lf[i]-D[i]));return{s,e,end,f:T.map((t,i)=>lf[i]-e[i])}};
  const base=calc(T.map(t=>t[1]));
  function draw(){const D=T.map((t,i)=>t[1]+(i===w?x:0)),c=calc(D),X=v=>112+v*12.6,k=[];
    for(let d=0;d<=22;d+=5)k.push(S('path',{d:`M${X(d)} 10V204`,stroke:'var(--rule)'}),S('text',{x:X(d),y:222,'text-anchor':'middle',class:'tick'},d));
    T.forEach((t,i)=>{const y=14+i*27;k.push(S('text',{x:106,y:y+15,'text-anchor':'end',style:'font:400 13px "Plex Sans",sans-serif;fill:var(--ink)'},t[0]),S('rect',{x:X(c.s[i]),y,width:D[i]*12.6,height:19,rx:2,class:c.f[i]===0?'f-o':'f-b'}));if(c.f[i]>0)k.push(S('rect',{x:X(c.e[i]),y:y+6,width:c.f[i]*12.6,height:7,fill:'none',stroke:'var(--mut)','stroke-dasharray':'3 3'}))});
    pic.replaceChildren(...k);const g=c.end-base.end,N=T[w][0];
    m.textContent=x===0?`The end is on day ${c.end}. The orange tasks form the longest chain. The dashed boxes show how long a task may wait.`:g===0?`"${N}" takes ${x} day${x===1?'':'s'} longer, and the end stays on day ${c.end}. ${c.f[w]>0?`${c.f[w]} day${c.f[w]===1?'':'s'} of float left.`:'Now the float has been used up. This chain is critical too.'}`:g===x?`Each extra day moves the end. It is now day ${c.end}.`:`${x} days later, but the end moves by ${g}, to day ${c.end}. The float has swallowed the rest.`}
  body('d-path').append(el('div',{style:'max-width:560px'},pic),el('div',{style:'margin:8px 0'},choice('Task',[['Building',3],['Signs',4],['Housing office',5]],w,v=>{w=v;draw()})),slider('Days longer',0,9,1,x,v=>String(v),v=>{x=v;draw()}),m);draw();
})();
/* What do you promise? */
(()=>{
  const N=2000,R=rnd(19),gs=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.2832*R()),A=Array.from({length:N},()=>{let s=0;for(let i=0;i<6;i++)s+=5*Math.exp(.45*gs());return s}).sort((a,b)=>a-b),mean=A.reduce((a,b)=>a+b)/N;let d=30;
  const m=say(),pic=svg(400,180,'How long six tasks take together, in 2000 simulated projects');
  function draw(){const lo=18,hi=58,B=40,H=Array(B).fill(0);A.forEach(v=>{const k=Math.floor((v-lo)/(hi-lo)*B);if(k>=0&&k<B)H[k]++});const mx=Math.max(...H),X=v=>24+(v-lo)/(hi-lo)*360;const ok=A.filter(v=>v<=d).length/N;
    pic.replaceChildren(S('path',{class:'axis',d:'M24 144H386'}),...H.map((h,i)=>S('rect',{x:X(lo+i),y:144-h/mx*116,width:8,height:h/mx*116,class:lo+i+.5<=d?'f-b':'f-o'})),S('path',{d:`M${X(d)} 14V144`,stroke:'var(--ink)','stroke-width':2}),...[20,30,40,50].map(v=>S('text',{x:X(v),y:164,'text-anchor':'middle',class:'tick'},v)));
    m.textContent=`With ${d} days you keep your promise in ${Math.round(ok*100)} of 100 cases. `+(d===30?'Six times five is thirty, and still you are late more often than not. Each task has the middle value five, but the bad surprises are longer than the good ones.':d<30?'You would need luck in several tasks at the same time.':ok<.8?'Better. Would you book a flight on it?':ok<.95?'A promise that you can usually keep. You have not worked more slowly, only calculated more honestly.':'Very safe. Now somebody will ask why it takes so long.')}
  body('d-promise').append(el('div',{style:'max-width:520px'},pic),slider('Days that you name',22,55,1,d,v=>String(v),v=>{d=v;draw()}),m);draw();
})();
