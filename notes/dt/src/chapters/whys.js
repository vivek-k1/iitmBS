/* Why are the machines full? */
(()=>{
  const T={t:'Residents find all machines full',e:'Seen on six evenings.',k:[
    {t:'There are too few machines',e:'The hostel says so. But the meters show: each machine runs only five hours a day.',bad:1,k:[]},
    {t:'Finished clothes stay inside',e:'On average 47 minutes after the end.',k:[
      {t:'The owners do not come at once',e:'Seen again and again.',k:[
        {t:'They do not know that it has finished',e:'Seven of nine say so. The room is two floors down.',k:[
          {t:'The machine tells only people who stand in front of it',e:'A lamp on the panel, nothing else.',root:1,k:[]}]},
        {t:'They are lazy',e:'Nobody has evidence for it. An opinion about people.',bad:2,k:[]}]},
      {t:'Others do not dare to take them out',e:'"They are not mine." Five of nine.',k:[
        {t:'There is no place to put them, and no rule',e:'No basket, no sign.',root:1,k:[]}]}]},
    {t:'Everybody comes on Sunday evening',e:'Half of all washes are between six and eleven on Sunday.',k:[
      {t:'Many work or travel at the weekend',e:'True, but you cannot change their jobs.',bad:3,k:[]}]}]};
  const m=say(),box=el('div',{}),found=new Set();
  function node(n,d){const fb=el('p',{class:'say',style:'margin:0'}),ks=el('div',{style:d?'margin-left:18px;border-left:2px solid var(--rule);padding-left:12px':''}),b=n.k.length?btn('Why?',()=>{b.disabled=true;ks.append(...n.k.map(x=>node(x,d+1)));m.textContent=n.k.length>1?`${n.k.length} answers. Follow each of them.`:'Only one answer here.';},'btn quiet'):btn('Is this a root?',()=>{b.disabled=true;m.textContent='';if(n.root){found.add(n.t);fb.textContent=found.size===2?'That is the second root. A message to the phone and a basket with a simple rule: two cheap changes, and no new machine.':'Yes. You can change this, and there is evidence. But one branch is still open.'}else fb.textContent=n.bad===1?'No. With about five hours a day the machines stand still most of the time. Buying more would not empty the drums.':n.bad===2?'No. It stops at a character and leads to nothing but a scolding. Look for evidence.':'It may be a cause, but you cannot influence it. Note it as a condition: the solution must work on Sunday evenings.'},'btn quiet');
    return el('div',{style:'margin:10px 0'},el('p',{style:'margin:0'},el('b',{text:n.t+'. '}),n.e),row(b),fb,ks)}
  body('d-tree').append(box,m);const start=()=>{found.clear();box.replaceChildren(node(T,0));m.textContent='Start at the top.'};body('d-tree').append(row(btn('Start again',start,'btn quiet')));start();
})();
/* Read it backwards */
vQuiz('d-therefore',[
 ['The letter is late, therefore the parents do not know the date, therefore the hall is empty, therefore it rains.',['The letter is late, so they do not know the date','They do not know the date, so the hall is empty','The hall is empty, so it rains'],2,'An empty hall does not make rain. Perhaps the rain was a second cause of the empty hall.'],
 ['The form has twelve pages, therefore people are dishonest, therefore they leave fields empty.',['The form has twelve pages, so people are dishonest','People are dishonest, so they leave fields empty','Both are fine'],0,'A long form makes people tired, not dishonest. The missing link is: they give up.'],
 ['The shop opens at ten, therefore working people come on Saturday, therefore the queue is long on Saturday.',['The shop opens at ten, so working people come on Saturday','They come on Saturday, so the queue is long','No link is broken'],2,'You can read it forwards and backwards. Now count whether it is true.'],
 ['The app was changed in May, sales fell in June, therefore the change drove customers away.',['The app was changed in May','Sales fell in June','Therefore the change drove customers away'],2,'After is not the same as because of. In June it may also have been the holidays.']],
 'Say "therefore" aloud between the steps.','This step can be followed. Try the next one.');
/* Where do you stop? */
(()=>{
  const C=['Patients miss their appointment','They have forgotten it','The letter came four weeks earlier, and nothing after it','The office does not send reminders','The office does not have the phone numbers','The form has no field for them, and the law asks for consent'],R={
   desk:['The receptionist',4,'She can ask for the number and the consent at the next visit, starting tomorrow.'],app:['The designer of the form',5,'One more field with a clear question for consent. This is exactly the designer\'s job.'],boss:['The head of the clinic',3,'She can decide that reminders are sent, and somebody will take care of the rest.']};
  const m=say(),box=el('div',{class:'dt-a'});let r='desk';
  const draw=()=>{m.textContent='Which level would you work on?';box.replaceChildren(...C.map((t,i)=>btn((i?'Why? ':'')+t+'.',()=>{const[n,k,w]=R[r];m.textContent=i===k?`Good. ${n}: ${w}`:i<k?`${n} can go deeper. Here only the symptom would be treated.`:`This is too deep. ${n} cannot change it alone.`},'')))};
  body('d-stop').append(choice('Who are you?',Object.entries(R).map(([k,v])=>[v[0],k]),r,v=>{r=v;draw()}),box,m);draw();
})();
