/* Which principle is it? */
vQuiz('d-match',[
 ['A pizza is cut into eight pieces before it is packed.',['Segmentation','Nested doll','Feedback'],0,'One thing in independent parts. Since it happens before, it is preliminary action as well.'],
 ['The escalator starts only when somebody comes near.',['Copying','Dynamics','Cheap and short-lived'],1,'It adapts to the situation.'],
 ['A shopping trolley pushed into the next one.',['Universality','Another dimension','Nested doll'],2,'One goes into the other.'],
 ['Surgeons practise on a printed model of the heart.',['Copying','Merging','Self-service'],0,'A cheap copy instead of the original.'],
 ['A supermarket sells crooked carrots as "funny vegetables".',['Taking out','Blessing in disguise','Intermediary'],1,'The fault becomes the reason for buying.'],
 ['The noisy ventilation of the kitchen stands on the roof.',['Local quality','Taking out','Feedback'],1,'The part that disturbs is separated from the rest.'],
 ['In a sushi restaurant the food travels to the guests.',['The other way round','Segmentation','Beforehand cushioning'],0,'Usually the guest goes to the buffet.'],
 ['The seat belt sits in the car although nothing has happened yet.',['Discarding and recovering','Copying','Beforehand cushioning'],2,'Prepared for the failure.']],
 'What was done with the thing?','It might be seen that way, but another principle fits much better.');
/* Both at once */
vQuiz('d-sep',[
 ['The points of a railway must lead to the left and to the right.',['in space','in time','by condition'],1,'First one, then the other.'],
 ['A frying pan must conduct heat, and must not conduct it.',['in space','in time','by condition'],0,'The bottom conducts, the handle does not.'],
 ['A letter box must be open, for letters, and closed, for thieves.',['in time','between the whole and its parts','by condition'],2,'Flat things go through, a hand does not.'],
 ['Traffic must cross on the same ground, and must not collide.',['in time, with a traffic light','it is impossible'],0,'And in space with a bridge. Often there are several ways.'],
 ['Sand flows like water, and every grain is hard.',['in time','between the whole and its parts','in space'],1,'The parts are hard, the whole flows. An hourglass uses it.']],
 'Does it have to be both at the same time, at the same place, for everybody?','Look again: what is different when it is one, and when it is the other?');
/* Draw a card */
(()=>{
  const C=['Segmentation','Nested doll','Preliminary action','The other way round','Feedback','Intermediary','Self-service','Blessing in disguise'],P={
   wash:['The clothes should be left alone, and the machine should be free.',['Each machine gets two small drums, and each belongs to one person.','The clothes stay in a net or a drum that is lifted out as a whole.','Before starting, everybody puts a basket with a name under the machine.','The next person does not empty it. The machine tips the clothes into a basket.','The owner gets a message ten minutes before the end.','A caretaker of the floor may move clothes. Nobody touches them secretly.','Residents rate how quickly a floor empties its machines, and the best floor chooses the times.','Forgotten clothes hang on a line with numbers, and become the meeting point on Monday.']],
   exam:['An exam should test thoroughly, and it should be short.',['Four small tests during the term instead of one large one.','Each task contains the next one: whoever solves it may open the harder one.','The questions are known beforehand, and three of them are drawn.','The students write the questions, and explain why they are good.','After each answer the test chooses a harder or an easier question.','A conversation of ten minutes about a project that has already been handed in.','Students correct each other with a clear list.','The most frequent mistake becomes the topic of the next lesson.']],
   queue:['A café wants many guests, and guests want no queue.',['One counter for coffee only, one for everything else.','The queue goes through the shop, past things that one can already take.','Order on the way, pick up on arrival.','The coffee comes to the table, and the guest pays when leaving.','A board shows how many minutes it takes now.','Somebody walks along the queue and takes the orders.','Guests fill their own cup at a tap.','The queue gets the first taste of the new cake.']]};
  let k='wash',i=0;const q=el('p',{}),out=el('div',{class:'dt-n'}),bs=el('div',{style:'margin:10px 0'});
  const draw=()=>{q.textContent=P[k][0];out.replaceChildren(el('p',{},el('b',{text:C[i]})),el('p',{text:P[k][1][i]}))},cards=()=>bs.replaceChildren(choice('Principle',C.map((t,j)=>[t,j]),i,v=>{i=v;draw()}));cards();
  body('d-cards').append(choice('Conflict',[['Laundry','wash'],['Exam','exam'],['Café','queue']],k,v=>{k=v;i=0;cards();draw()}),q,bs,out,el('p',{class:'lab',text:'Not every idea is good. Would you know a better one with the same card?'}));draw();
})();
