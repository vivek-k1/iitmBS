/* The right tool? */
vQuiz('d-fits',[
 ['Older people do not use the new ticket machines, and nobody knows why.',['Begin with interviews','Something else first'],0,'Unclear, with people in it. This is the home ground of the method.'],
 ['The lift has been out of order for three weeks. A spare part for 4,000 rupees is missing.',['Begin with interviews','Something else first'],1,'The answer is known. Somebody has to order it.'],
 ['How thick must the steel cable of a cable car be?',['Begin with interviews','Something else first'],1,'It is calculated, with a safety factor. How people get in is another question.'],
 ['First-year students feel lonely, although there are many events.',['Begin with interviews','Something else first'],0,'Nobody knows yet what is really missing.'],
 ['The staff have asked for higher wages for two years. The management wants a creative workshop.',['Begin with interviews','Something else first'],1,'It is a negotiation about money. A workshop would be an evasion.'],
 ['There is a smell of gas in the building.',['Begin with interviews','Something else first'],1,'Get everybody out. Afterwards you can examine why nobody noticed it earlier.'],
 ['Farmers receive the weather forecast, and still sow at the wrong time.',['Begin with interviews','Something else first'],0,'The information arrives and does not help. Why?'],
 ['In a factory 2 per cent of the screws are too short, always from the same machine.',['Begin with interviews','Something else first'],1,'A known fault at a known place: measure and adjust.']],
 'Is the problem unclear, and are there people in it?','Ask: is the answer already known, or does nature decide, or a negotiation?');
/* Calculate it before you build it */
(()=>{
  let p=2500,l=15,h=1400;const m=say(),pic=svg(400,96,'Hours of playing needed in a day of 24 hours');
  function draw(){const H=p*l/h,X=v=>14+v/32*372;pic.replaceChildren(S('rect',{x:X(0),y:24,width:X(24)-X(0),height:34,fill:'var(--pane)',stroke:'var(--rule)'}),S('rect',{x:X(0),y:24,width:Math.min(32,H)/32*372,height:34,class:H>5?'f-o':'f-b'}),S('path',{d:`M${X(24)} 14V68`,stroke:'var(--ink)','stroke-width':2}),S('text',{x:X(24),y:86,'text-anchor':'middle',class:'tick'},'24 h'),S('text',{x:X(0),y:86,class:'tick'},'0'),S('path',{d:`M${X(3)} 18V64`,stroke:'var(--ink)','stroke-dasharray':'3 3'}),S('text',{x:X(3),y:86,'text-anchor':'middle',class:'tick'},'3 h'));
    m.textContent=`${H.toFixed(1)} hours of turning a day. `+(H>24?'A day does not have so many hours.':H>8?'This is not play any more but work in shifts.':H>3?'Longer than the breaks at a large school.':'Possible with many children, for example at a large school. The rest still needs a hand pump.')}
  body('d-pump').append(el('div',{style:'max-width:540px'},pic),slider('People per pump',100,2500,100,p,v=>v.toLocaleString('en'),v=>{p=v;draw()}),slider('Litres per person and day',5,30,1,l,v=>String(v),v=>{l=v;draw()}),slider('Litres per hour',200,1400,100,h,v=>v.toLocaleString('en'),v=>{h=v;draw()}),m);draw();
})();
/* Work or theatre? */
vQuiz('d-sticky',[
 ['The workshop ends with 140 notes. The photos are sent round by email.',['Work','Theatre'],1,'Nobody has decided anything, and nobody is responsible.'],
 ['Two nurses, the head of the ward and the person with the budget take part. On Friday they decide which idea will be tried on Monday.',['Work','Theatre'],0,'Users, builders and money are in the same room, and there is a next step.'],
 ['The team spends a morning drawing personas. Nobody has spoken to a customer.',['Work','Theatre'],1,'These are inventions with photos.'],
 ['After six interviews the group writes: "We were wrong about the cause", and changes the question.',['Work','Theatre'],0,'Something has been learned that was not in the plan.'],
 ['The solution has been bought already. The workshop is to make sure that the employees like it.',['Work','Theatre'],1,'Nothing is open any more. People notice this.'],
 ['The result is: we need no app, only a different opening time. It applies from the first of the month.',['Work','Theatre'],0,'Little glamour, great effect.']],
 'Is something decided, learned or changed?','Look at what happens the day after.');
