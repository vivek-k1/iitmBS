module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{

group('Compute');
num('Gap in the hit rate','table',[[60,48,40,22],[200,150,50,30],[80,72,30,18]],(a,ya,b,yb)=>({
 q:`<p>In group A, ${ya} of ${a} suitable applicants are invited, in group B ${yb} of ${b}. How large is the gap in the hit rate, A minus B?</p>`,a:ya/a-yb/b,tol:.002,
 w:[[(ya-yb)/a,'Divide each number by the size of its own group.'],[ya/a,'That is only group A.'],[yb/b-ya/a,'A minus B, please.']],
 h:'First one rate for each group.',s:`<p>A: $${ya}/${a}=${r(ya/a)}$. B: $${yb}/${b}=${r(yb/b)}$. The gap is $${r(ya/a)}-${r(yb/b)}=${r(ya/a-yb/b)}$. ${ya/a-yb/b>.1?'Equal opportunity is clearly violated.':''}</p>`}));
num('Forced false alarms','conflict',[[.5,.3,.6,.6],[.4,.2,.5,.5],[.6,.4,.8,.6]],(p1,p2,v,t)=>{const f=p=>p/(1-p)*(1-v)/v*t;return{
 q:`<p>In group A a share of ${r(p1)} has the true answer yes, in group B ${r(p2)}. In both groups, a predicted yes is right with probability ${r(v)}, and the hit rate is ${r(t)}. Out of 1000 people in A, how many of those with the true answer no receive a false yes?</p>`,a:1000*p1*t/v*(1-v),tol:.6,
 w:[[1000*p1*t,'Those are the right yes answers.'],[1000*(1-p1)*(1-v),'The value '+r(v)+' refers to the people with a predicted yes, not to those with the true answer no.'],[1000*p1*t/v,'That is everybody with a predicted yes.']],
 h:'First count the right yes answers. They are the given share of all yes answers.',s:`<p>Right: $1000\\times${r(p1)}\\times${r(t)}=${r(1000*p1*t)}$. All yes: $${r(1000*p1*t)}/${r(v)}=${r(1000*p1*t/v,1)}$. False: ${r(1000*p1*t/v*(1-v),1)}, that is a share of ${r(f(p1),3)} of all with the true answer no. In B the same calculation gives only ${r(f(p2),3)}. With different base rates, the false alarms cannot be equal.</p>`}});

group('Understand');
multiq('What governance protects against','pillars','Which risks does the governance of models reduce?',[
 ['Fines for breaking laws',1],['Loss of trust after unfair decisions',1],['Changes to the model that nobody has noticed',1],['Slow graphics cards',0],['Merge conflicts in Git',0]],
 'Which risks go beyond accuracy and technology?','Law, reputation and uncontrolled change are the classic three. Hardware and merge conflicts are matters for the technical team.');
mcq('No column, still a gap','proxy','You have removed religion from the data. The gap between the groups remains. What is the most likely reason?',[
 ['Other columns, such as name or district, stand in for it',1,'Right. They are proxies.'],
 ['The computer has stored the column secretly',0,'It is not needed. The information is in other columns.'],
 ['The training was too short',0,'Longer training would find the proxies even better.'],
 ['Fairness needs more layers',0,'The number of layers has nothing to do with it.']],
 'Can you guess the removed value from the others?','Test it: train a small model that predicts the removed column from the rest. If it succeeds, there are proxies.');
mcq('A good fit','three','A clinic offers a helpful extra examination. Missing an ill person is the main damage. Which measure fits best?',[
 ['Equal opportunity: ill people are found equally often in each group',1,'Right. It looks at those who need the help.'],
 ['Demographic parity: each group gets the same share of examinations',0,'If one group is ill more often, it needs more examinations.'],
 ['Equal accuracy',0,'It mixes both kinds of errors.'],
 ['Equal group size in the clinic',0,'This says nothing about the decisions.']],
 'Who suffers from the most important error?','The harm hits ill people who are overlooked. So their hit rate should be the same everywhere.');
mcq('Choice of the labeller','eight','Moderators label comments as "hostile". Comments in a certain dialect are marked much more often, although their content is harmless. Which bias is this?',[
 ['Observer bias',1,'Right. The people who label bring in their own view.'],
 ['Selection bias',0,'The comments themselves were not chosen wrongly here.'],
 ['Algorithmic bias',0,'No model has worked yet.'],
 ['Measurement bias through a broken device',0,'People, not a device, made this error.']],
 'At which step did the error arise?','It arises when labelling. Remedies are several labellers with different backgrounds, clear rules and a comparison of their answers.');
multiq('Model card','card','What belongs in a model card?',[
 ['The purpose, and uses the model is not suited for',1],['Results for each group',1],['Known limits and a responsible person',1],['The password of the database',0],['The complete training data',0]],
 'What does somebody need who wants to use the model responsibly?','The card informs. Secrets and personal data do not belong in it. It only describes where the data comes from.');
mcq('Law and use','aiact','Which system falls into the high level of the European AI Act?',[
 ['A program that ranks applicants for a job',1,'Right. It decides about chances in life.'],
 ['A spam filter',0,'Little danger, no special duties.'],
 ['A chatbot of a pizza service',0,'Here people must know that they are talking to a machine.'],
 ['A computer opponent in a game',0,'Minimal risk.']],
 'Which one can change a life?','Hiring, credit, education and similar fields count as high. What matters is the use and not the technology.');
multiq('Rights under the GDPR','gdpr','Which rights does a person have under the GDPR?',[
 ['To see which data is stored about them',1],['To have wrong data corrected',1],['To object to certain uses',1],['To receive the source code of the company',0],['To change the data of other people',0]],
 'Which rights concern the person\'s own data?','Access, correction and objection concern one\'s own data. A company must explain, but does not have to publish its code.');

group('Real situations');
mcq('Only the rejected','human','Recruiters look at everybody whom the model recommends. Nobody looks at those who are sorted out. What is the problem?',[
 ['Wrong rejections are never noticed',1,'Right. Have a random sample of the rejected checked too.'],
 ['The recruiters have too little to do',0,'That is not the danger.'],
 ['The model gets too much data',0,'It gets too little: no feedback about the rejected.'],
 ['Nothing, because people are involved',0,'They are involved only where the model has said yes.']],
 'Which errors can the recruiters see?','Good candidates with a low score disappear silently. In addition, the next training learns only from those who were let through.');
mcq('A sudden suspicion','few','A newspaper claims your model is unfair: 5 of 6 people from a small town were rejected, elsewhere it is half. What do you do first?',[
 ['Check all cases from this town and similar places before judging',1,'Right. Six cases can be chance, or the tip of a real problem.'],
 ['Reply that six cases prove nothing, and close the matter',0,'They prove nothing, but they are a reason to look.'],
 ['Approve everybody from this town',0,'Without knowing the cause you create new errors.'],
 ['Delete the postcode and declare the model fair',0,'Perhaps other columns stand in for it.']],
 'What is missing in order to separate chance from a pattern?','With a chance of one half, 5 or 6 of 6 rejections occur in about 11 of 100 such groups. More cases and the reasons for the decisions bring clarity.');
mcq('The convenient target','health','A police department wants to predict where crimes happen. It has data about arrests. What is the danger?',[
 ['Arrests show where police were, not only where crimes happened',1,'Right. More patrols lead to more arrests, and these to more patrols.'],
 ['There are too many streets',0,'That is only a question of computing.'],
 ['Arrests are always wrong',0,'They are real, but an incomplete picture.'],
 ['There is none, because arrests are facts',0,'Facts can still measure the wrong thing.']],
 'What does the number really measure?','The target is a stand-in, as with the health costs. A loop between model and data makes the effect stronger every time.');
mcq('An office on Friday','gdpr','On Friday at 16:00 you discover that customer data of European users was openly accessible. When must the authority know under the GDPR?',[
 ['Without undue delay, and by Monday 16:00 where feasible, unless risk to individuals is unlikely',1,'Right. The weekend counts.'],
 ['Within 72 working hours',0,'The clock does not stop at the weekend.'],
 ['At the end of the year in the report',0,'This is much too late.'],
 ['Only if a customer complains',0,'The duty does not depend on complaints.']],
 'Does the time stop at the weekend?','The clock starts when you learn of it. So the responsible people and their telephone numbers must be known beforehand.');

// ---- in the text
nm('hit',[[80,56,120,60],[150,120,60,33],[90,63,70,28]],(a,ya,b,yb)=>({
 q:`<p>Among ${a} good payers in A, ${ya} get a loan, among ${b} in B ${yb}. How many more good payers in B would need a yes so that both hit rates are equal?</p>`,a:b*ya/a-yb,tol:.6,
 w:[[ya-yb,'The groups have different sizes, so compare shares.'],[b*ya/a,'That is the total number needed. Some already have a yes.']],
 h:'Which number in B would give the same share as in A?',s:`<p>A: $${ya}/${a}=${r(ya/a)}$. In B, $${r(ya/a)}\\times${b}=${r(b*ya/a)}$ would be needed. There are ${yb} already, so ${r(b*ya/a-yb)} are missing. That is what equal opportunity means here.</p>`}));
mc('which','A score means the same risk in both groups. But in group A the event is much more frequent than in group B. What follows?',[
 ['The false alarms will differ between the groups',1,'Right, as long as the model makes mistakes at all.'],
 ['The model is programmed wrongly',0,'This follows from the numbers and happens with correct programs too.'],
 ['More training data removes the conflict',0,'Only a perfect prediction would remove it.'],
 ['The accuracy must be equal',0,'It can be equal or different. This does not follow.']],
 'What did the two sides argue about in the American courts?','With different base rates, equal meaning of the score and equal error rates exclude each other. So people must decide what counts more.');
mc('proxyq','In the demo, the model without group and club chooses more able people than the model with all columns. Why?',[
 ['The past ratings contained an unfair part. Without the proxies, the model cannot copy it',1,'Right. Here fairness and quality go in the same direction.'],
 ['Fewer columns always give better models',0,'That is true only for columns that carry the unfairness.'],
 ['The club makes people less able',0,'Both groups have the same ability.'],
 ['By chance',0,'It happens again with new data.']],
 'What do the old ratings measure besides ability?','Measured against the old ratings, the model has become worse. Measured against real ability, it has become better. Unfair labels also make the accuracy unreliable.');
mc('card1','A model for adults is suddenly used in a children\'s clinic. How would a model card have helped?',[
 ['It names the intended use and the group on which the model was tested',1,'Right. Then the clinic can see that children are missing.'],
 ['It makes the model more accurate for children',0,'A card changes no weight.'],
 ['It encrypts the model',0,'That is a matter of security.'],
 ['It replaces the doctor',0,'It only informs.']],
 'What can a piece of information do, and what not?','It makes limits visible before use. The register or the pipeline can also demand that there is a card before a model is released.');
nm('fine',[[900],[200],[3000]],t=>({
 q:`<p>A company has a worldwide yearly turnover of ${t} million euros. How high can the highest fine under the GDPR be, in million euros?</p>`,a:Math.max(20,.04*t),tol:.05,
 w:[[Math.min(20,.04*t),'The higher of the two values counts.'],[20+.04*t,'The two are not added.']],
 h:'Compare 20 million with 4 per cent of the turnover.',s:`<p>4 per cent: $0.04\\times${t}=${r(.04*t)}$ million. The higher value counts, so ${r(Math.max(20,.04*t))} million euros. For small companies, the 20 million are therefore the limit.</p>`}));
mc('target','In the hospital case, the model predicted costs very well. Where was the mistake?',[
 ['In the target: costs are not the same as illness',1,'Right. Less money had been spent on one group with the same illness.'],
 ['In too little data',0,'There were millions of cases.'],
 ['In the race column',0,'It was not an input.'],
 ['In a wrong formula for the accuracy',0,'The prediction of costs was good. It was just the wrong question.']],
 'What did the clinic want to know, and what did the model answer?','Always ask what a label really measures. A convenient stand-in can bring in exactly the unfairness you want to avoid.');
mc('first','An interviewer asks: "Is your model fair?" Which answer is strongest?',[
 ['"I compared hit rate and false alarms for each group, with the number of cases. In one group we miss more people. We found the cause in the labels, and the limits are in the model card."',1,'Right. It gives numbers, a cause and the open limits.'],
 ['"Yes, we do not use sensitive columns."',0,'Proxies remain, and nothing was measured.'],
 ['"Yes, it is mathematics, and mathematics is neutral."',0,'The examples come from people.'],
 ['"The accuracy is 95 per cent."',0,'For everybody together. And for the smallest group?']],
 'Which answer shows what was measured, and for whom?','Strong candidates also name what they do not know yet. "Yes" without numbers is the weakest answer.');
};
