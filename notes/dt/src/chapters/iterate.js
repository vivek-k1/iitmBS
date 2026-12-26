/* What changes from round to round? */
vQuiz('d-round',[
 ['Residents carry their baskets down two floors and come back with full baskets.',['First round','Second round','Third round'],0,'Life without your solution.'],
 ['A resident gets the message, reads it, and forgets it.',['First round','Second round','Third round'],1,'She is using your first version, and the message alone is not enough.'],
 ['A woman who has used it for a month asks whether she can switch it off on Mondays.',['First round','Second round','Third round'],2,'Such a wish comes only with habit.'],
 ['Nobody has a place to put strange clothes.',['First round','Second round','Third round'],0,'It has nothing to do with your solution.'],
 ['Two of five press "finish" and stop the machine by mistake.',['First round','Second round','Third round'],1,'A fault in your form.'],
 ['Regular users find the way quickly, but a new resident gives up at the first screen.',['First round','Second round','Third round'],2,'You see this only when old and new users stand side by side.'],
 ['The conflict: large letters, or all three machines on one page.',['First round','Second round','Third round'],1,'A small conflict inside the concept.']],
 'Is it about life without the solution, the first contact with it, or the habit?','Does your solution appear in this observation? And is it the first time, or already a habit?');
/* Five days until the next version */
(()=>{
  const L=[['Rename "finish"',1,5,'stops an accident that happened to two of five'],['Signs as well as colours',1,4,'one of five could not see "free"'],['Way without scanning a code',2,6,'two of five gave up here'],['Dark mode',2,1,'nice, but nobody failed because of it'],['Points for quick fetching',4,2,'another concept, not the core'],['Second message after ten minutes',1,3,'many read the first one and forgot it'],['Chat among residents',5,1,'nobody asked for it'],['Nicer icons',2,1,'nobody failed because of it']],D=5;
  const m=say(),box=el('div',{class:'dt-c'}),list=el('ul',{class:'dt-q'}),on=L.map(()=>false),I=[];let best=0;for(let b=0;b<256;b++){let d=0,v=0;L.forEach((x,i)=>{if(b>>i&1){d+=x[1];v+=x[2]}});if(d<=D)best=Math.max(best,v)}
  const draw=()=>{const c=L.filter((x,i)=>on[i]),d=c.reduce((a,x)=>a+x[1],0),v=c.reduce((a,x)=>a+x[2],0);I.forEach((z,i)=>z.disabled=!on[i]&&d+L[i][1]>D);list.replaceChildren(...c.map(x=>el('li',{class:x[2]>=3?'ok':'no'},x[0],el('small',{text:x[3]}))));
    m.textContent=!c.length?'Five days. What stops people, and what strengthens the core?':d<D&&I.some((z,i)=>!on[i]&&!z.disabled)?`${D-d} day${D-d===1?'':'s'} left.`:v===best?'The best use of five days. Everything that stopped somebody is in it. Points, chat and dark mode wait in the car park.':'The days are used up, but something that stopped people is still missing. The car park is the right place for wishes.'};
  L.forEach((x,i)=>{const c=el('input',{type:'checkbox',on:{change:e=>{on[i]=e.target.checked;draw()}}});I.push(c);box.append(el('label',{},c,`${x[0]} (${x[1]})`))});body('d-park').append(box,list,m);draw();
})();
/* Repair, turn or stop? */
vQuiz('d-turn',[
 ['People love the reminder, but four of five do not find where to set the time.',['Repair','Turn','Stop'],0,'The wish is there. The form is the obstacle.'],
 ['You built a planner for homework. The pupils use it to swap sandwiches.',['Repair','Turn','Stop'],1,'They have shown you another need. Look at it more closely.'],
 ['After two weeks the server was down for three days. Nobody noticed.',['Repair','Turn','Stop'],2,'Nobody missed it. Keep what you have learned, and let the product go.'],
 ['Farmers do not open the app for prices, but phone the number that stands on it, to hear them.',['Repair','Turn','Stop'],1,'The need for prices is real, the app is the wrong form. A service by phone is another concept.'],
 ['The letters are too small for older visitors.',['Repair','Turn','Stop'],0,'A small thing with a large effect.']],
 'Do people want what it does?','Look at the behaviour: do they stumble, do they do something else, or do they not miss it?');
