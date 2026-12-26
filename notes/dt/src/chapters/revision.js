/* Which tool now? */
vQuiz('d-tool',[
 ['You have twelve interviews and want to see at which moment of the day people suffer most.',['Journey','ENV model','Comparison table'],0,'It shows actions and mood over time.'],
 ['Everybody complains about the long queue. You want to know what is behind it.',['Asking why','Brainstorming','Wireframe'],0,'From the symptom to the cause.'],
 ['The gate must be open for ambulances and closed for cars.',['Persona','TRIZ and separating','Interview'],1,'One thing, two opposite values: separate in time, in space or by condition.'],
 ['You have a cause and want to open the door to ideas, without prescribing one.',['How might we','A/B test','Critical path'],0,'The question fixes whom and what, and leaves the how open.'],
 ['In the meeting only the boss speaks.',['Writing silently','Five whys','Landing page'],0,'First everybody alone, then together.'],
 ['You have three good ideas, and each member of the team loves another one.',['Comparison with today','Empathy map','Fitts\'s law'],0,'The same criteria for all, compared with the present state.'],
 ['You wonder whether anybody would trust an automatic adviser. Building it takes six months.',['Wizard of Oz','Contract','Patent'],0,'A person plays the machine, and you will know it tomorrow.'],
 ['12,000 people use your app every day. You want to know which of two texts is better.',['A/B test','Five interviews','Empathy map'],0,'Many people, two finished versions: count.']],
 'What do you have, and what do you need?','Think of what this tool hands on to the next step.');
/* Your case */
(()=>{
  const ST=[
   ['Groups and persona',['At least two groups are named, one is chosen','The persona has a goal, an obstacle and what she does today','She has a trait that explains the problem'],'Groups: parents who work in the fields all day; parents who travel for work; grandparents who look after the children. Chosen: Lakshmi, 34, field worker, two children. Goal: her daughter should get on at school. Obstacle: she reads with difficulty and is ashamed of it. Today: she puts the note behind the clock and asks a neighbour on Sunday.'],
   ['Journey and problems',['There are at least four steps','The lowest point is marked','Four problems, no solution among them'],'Note is written, child carries it, note lies in the bag, Lakshmi finds it, puts it aside, neighbour reads it on Sunday, the meeting was on Friday. Lowest point: she learns of it afterwards. Problems: notes get lost; she cannot read them; she learns of it too late; meetings are during working hours; the school never hears that it did not arrive.'],
   ['The cause',['At least three whys, each asks about the last answer','It works backwards with "therefore"','The cause is not "the parents"'],'Why does she not come? She learns of it too late. Why? The note only becomes a message when somebody reads it to her. Why? The school sends only writing. Why? Nobody at the school knows that a third cannot read well, because nobody says so. Cause: the only way depends on reading, and the school receives no sign if it does not arrive.'],
   ['The conflict',['Element, variable, two opposite values','Both interests are legitimate'],'Element: message. Variable: form. Value for Lakshmi: spoken. Value for the school: written, because it needs a record. Interests: she does not want to be exposed, the school wants to prove that everybody was informed.'],
   ['How might we',['Two or three questions','Whom and what are fixed, the how is open','No solution is hidden in them'],'How might we reach parents who do not read, without exposing them? How might we notice that a message has not arrived? How might we make a meeting possible for people who work in the fields?'],
   ['Ideas and concept',['Three to five ideas, one sentence each','One idea leads','It says what is given up'],'Voice message to all parents, by an ordinary phone call; the child records it in class; a sign on the note for each kind of occasion; meeting on market day; one parent in each street passes it on. Concept: every message is also a call in the voice of the child\'s teacher, for ALL parents, so that nobody stands out. Press 1: I am coming. Price: parents without a phone need the street contact, and calls cost money.'],
   ['Three sketches',['Three screens or steps','They show the whole way, also if something goes wrong'],'The teacher speaks and chooses the class. The call: "Meeting on Saturday at five. Press 1 if you are coming, 2 to hear it again." The school\'s list: heard, coming, not reached. For the last group somebody goes there or tells the child.'],
   ['Test, number, next round',['The riskiest sentence is named','It says when you were wrong','The number shows a benefit, and there is a guard rail'],'Riskiest sentence: parents listen to a call from the school to the end. Test: the teacher phones ten parents herself, five of whom read well. Wrong if fewer than seven know the date a day later. Number: share of parents who know the date the day before. Guard rail: nobody feels exposed, and ask those who did not answer. Next round: is Friday noon the problem rather than the note?']];
  const KEY='rl-own',get=()=>{try{return new Set(JSON.parse(localStorage.getItem(KEY)||'[]'))}catch(e){return new Set()}},on=get(),keep=()=>{try{localStorage.setItem(KEY,JSON.stringify([...on]))}catch(e){}};
  let i=0;const m=say(),h=el('p',{style:'font-weight:600;margin:6px 0'}),box=el('div',{class:'dt-c',style:'display:grid'}),ans=el('div',{class:'dt-n'}),show=btn('Show one possible answer',()=>{ans.hidden=!ans.hidden;show.textContent=ans.hidden?'Show one possible answer':'Hide the answer'},'btn quiet'),bk=btn('Back',()=>{i--;draw()},'btn quiet'),nx=btn('Next step',()=>{i=(i+1)%ST.length;draw()});
  const all=ST.reduce((a,s)=>a+s[1].length,0);
  const count=()=>{const n=ST[i][1].filter((_,j)=>on.has(i+'.'+j)).length;m.textContent=on.size===all?'Everything is there, from the person to the number. Now take a situation from your own street.':n===ST[i][1].length?'Nothing is missing in this step.':'Tick what is really on your paper.'};
  function draw(){const[t,C,a]=ST[i];h.textContent=`Step ${i+1} of ${ST.length}: ${t}`;box.replaceChildren(...C.map((c,j)=>{const k=i+'.'+j,x=el('input',{type:'checkbox',on:{change:e=>{e.target.checked?on.add(k):on.delete(k);keep();count()}}});x.checked=on.has(k);return el('label',{},x,c)}));ans.hidden=true;ans.textContent=a;show.textContent='Show one possible answer';bk.disabled=i===0;nx.textContent=i===ST.length-1?'From the beginning':'Next step';count()}
  body('d-own').append(h,box,row(show),ans,m,row(bk,nx));draw();
})();
/* Which word is it? */
vQuiz('d-mix',[
 ['A small arrow shows on which side the door opens.',['Affordance','Signifier'],1,'That it can be opened is the affordance. The arrow shows where.'],
 ['She wants to pour milk into the cup, and pours it into the sugar bowl.',['Slip','Mistake'],0,'The plan was right, the hand went wrong.'],
 ['After pressing the button he does not know whether anything has happened.',['Gulf of execution','Gulf of evaluation'],1,'He managed to act. What is missing is the answer.'],
 ['The team crosses out thirty of forty ideas.',['Diverge','Converge'],1,'It is choosing.'],
 ['On paper one can tap through all twelve pages, but none of them does anything.',['Horizontal prototype','Vertical prototype'],0,'Wide and flat.'],
 ['The app looks beautiful, but the parcel comes a week late.',['Bad UI','Bad UX'],1,'The surface is fine, the experience is not.'],
 ['A robot gardener has been standing in the laboratory for five years and works perfectly.',['Invention','Innovation'],0,'It works. Nobody uses it.'],
 ['The logo and the name of the bakery.',['Patent','Trademark'],1,'Name and sign.'],
 ['An engineer builds a new line of business within her company.',['Entrepreneur','Intrapreneur'],1,'Within the company, with its means.'],
 ['The team asks whether it is solving the right problem at all.',['Design thinking','Agile'],0,'It asks about the right thing.']],
 'Which of the two?','Look at the table: what makes the difference?');
