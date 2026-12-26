/* All at the end, or every two weeks? */
(()=>{
  const V=[9,8,7,6,4,3,2,1],W=16;let ch=.5,m=say(),t=16;const pic=svg(400,200,'Benefit for the users over sixteen weeks'),TOT=V.reduce((a,b)=>a+b);
  // plan: everything appears in week 16; functions 5..8 planned; a share ch of all value turns out to be not wanted
  function draw(){const late=w=>w>=16?TOT*(1-ch):0,early=w=>{let s=0;for(let k=0;k<8;k++)if(w>=2*(k+1))s+=k<4?V[k]*(1-ch*.5):V[k];return s},X=w=>34+w*21.6,Y=v=>158-v/TOT*136;
    const path=f=>{let d=`M${X(0)} ${Y(0)}`;for(let w=1;w<=16;w++)d+=`H${X(w)}V${Y(f(w)).toFixed(1)}`;return d};
    let a=0,b=0;for(let w=1;w<=16;w++){a+=late(w);b+=early(w)}
    pic.replaceChildren(S('path',{class:'axis',d:'M34 14V158H386'}),S('path',{d:`M${X(8)} 14V158`,stroke:'var(--mut)','stroke-dasharray':'4 4'}),S('path',{d:path(early),fill:'none',stroke:'var(--b)','stroke-width':2.5}),S('path',{d:path(late),fill:'none',stroke:'var(--o)','stroke-width':2.5}),S('text',{x:X(8)+5,y:26,class:'tick'},'surprise'),S('text',{x:X(0),y:178,class:'tick'},'week 0'),S('text',{x:X(16),y:178,'text-anchor':'end',class:'tick'},'week 16'),S('text',{x:40,y:26,class:'tick'},'benefit'));
    m.textContent=(ch===0?'No surprise: both arrive at the same benefit. ':`At the end the small steps (blue) have ${Math.round(early(16)/TOT*100)} per cent of the planned benefit, the large delivery (orange) ${Math.round(late(16)/TOT*100)}. `)+(ch===0?'But with small steps people have been using it since week two.':'With small steps only what had already been built was partly in vain. The rest could still be changed.')}
  body('d-early').append(el('div',{style:'max-width:540px'},pic),slider('How much of the plan was wrong',0,80,10,50,v=>v+' %',v=>{ch=v/100;draw()}),m);draw();
})();
/* Begin less, finish more */
(()=>{
  const P=3,EFF=4;let w=9;const m=say(),pic=svg(400,190,'Days per task and finished tasks per week, by number of tasks begun');
  const thr=n=>{if(n<=P)return n/EFF;const per=n/P;return P/EFF*Math.max(.35,1-.12*(per-1))},lead=n=>n/thr(n);
  function draw(){const X=n=>48+(n-1)*23.6,mx=lead(15),Y=v=>150-v/mx*126,k=[S('path',{class:'axis',d:'M34 14V150H386'})];for(let n=1;n<=15;n++)k.push(S('rect',{x:X(n)-8,y:Y(lead(n)),width:16,height:150-Y(lead(n)),class:n===w?'f-o':'f-b','fill-opacity':n===w?1:.55}));k.push(...[1,3,6,9,12,15].map(n=>S('text',{x:X(n),y:170,'text-anchor':'middle',class:'tick'},n)),S('text',{x:40,y:24,class:'tick'},'days until a task is finished'));pic.replaceChildren(...k);
    m.textContent=`${w} ${w===1?'task':'tasks'} at the same time: each one takes ${lead(w).toFixed(0)} days, and the team finishes ${(thr(w)*5).toFixed(1)} per week. `+(w<P?'Somebody has nothing to do. Perhaps two could work together on one task.':w===P?'Everybody has one task. More tasks would only wait.':w<=5?'A small reserve in case something is stuck.':'Everything has been begun, and nothing is finished. Switching costs time as well.')}
  body('d-wip').append(el('div',{style:'max-width:540px'},pic),slider('At the same time',1,15,1,w,v=>String(v),v=>{w=v;draw()}),m);draw();
})();
/* Agile, or only called agile? */
vQuiz('d-fake',[
 ['Every two weeks five residents try out the new version, and on Monday the list is put in a new order.',['Agile','Only called agile'],0,'Showing, learning, changing.'],
 ['The list for all 26 sprints of the year has been fixed. Changes need three signatures.',['Agile','Only called agile'],1,'It is a year plan, cut into slices.'],
 ['In the daily meeting each person reports to the head of department what she did yesterday.',['Agile','Only called agile'],1,'The meeting is for the team, so that it can solve problems. It is not a report.'],
 ['The team writes down only what somebody will need later: how to install it, and why it was decided this way.',['Agile','Only called agile'],0,'Documentation has value. Here it is just enough.'],
 ['At the end of the sprint there are four functions, each 90 per cent finished.',['Agile','Only called agile'],1,'Nobody can use 90 per cent. One finished function would be better.'],
 ['A test shows that nobody needs the statistics page. It is taken off the list, although half of it has been built.',['Agile','Only called agile'],0,'Responding to change, even when it hurts.']],
 'Did something change because of a user or a result?','Look at what happens, and not at the words: is something finished, shown, and learned from?');
