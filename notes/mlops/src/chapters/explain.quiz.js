module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const sg=v=>v<0?`-${r(-v)}`:`+${r(v)}`;

group('Compute');
num('The missing part','sum',[[.2,.3,-.15,.65],[.5,-.2,.1,.25],[.1,.25,.2,.45]],(b,p1,p2,f)=>({
 q:`<p>The average prediction is ${r(b)}. For one case the model says ${r(f)}. Three features have an influence. The first has the part $${sg(p1)}$, the second $${sg(p2)}$. What is the part of the third?</p>`,a:f-b-p1-p2,tol:.002,
 w:[[f-p1-p2,'The average belongs to the sum too.'],[b+p1+p2-f,'The sign is the wrong way round.'],[f-b,'That is the sum of all three parts.']],
 h:'Average plus all parts gives the prediction.',s:`<p>$${r(f)}-${r(b)}=${r(f-b)}$ is the sum of all three. Without the first two, ${r(f-b-p1-p2)} remains for the third.</p>`}));
num('Shapley value of two features','game',[[10,30,20,60],[50,60,40,70],[0,20,10,50]],(e,a,b,ab)=>({
 q:`<p>A model gives ${e} points if nothing is known, ${a} with feature A alone, ${b} with B alone and ${ab} with both. What is the Shapley value of A?</p>`,a:((a-e)+(ab-b))/2,tol:.01,
 w:[[a-e,'That is only the order in which A comes first.'],[ab-b,'That is only the order in which A comes second.'],[((b-e)+(ab-a))/2,'That is the value of B.']],
 h:'A comes first once and second once. Take the average.',s:`<p>First: $${a}-${e}=${a-e}$. Second: $${ab}-${b}=${ab-b}$. Average: $(${ab-b>=0?`${a-e}+${ab-b}`:`${a-e}-${b-ab}`})/2=${r(((a-e)+(ab-b))/2)}$. B gets ${r(((b-e)+(ab-a))/2)}, and together that is ${ab-e}, exactly the whole distance.</p>`}));

group('Understand');
mcq('Glass and tool','words','What is the difference between an interpretable model and an explained black box?',[
 ['You read the first directly. For the second, a tool gives a simplified description',1,'Right. The description can be wrong, the readable model cannot hide anything.'],
 ['The first is always more accurate',0,'Often it is a little less accurate, sometimes equal.'],
 ['The second works only with pictures',0,'SHAP and LIME also work with tables and text.'],
 ['There is none, both words mean the same',0,'The difference is where the explanation comes from.']],
 'Where does the explanation come from?','A small tree is its own explanation. For a neural network you need a second tool that describes its behaviour.');
mcq('Mean of absolute values','global','For a global ranking, one takes the mean of the absolute SHAP values. Why not the plain mean?',[
 ['Positive and negative parts would cancel each other',1,'Right. An important feature could look like zero.'],
 ['Because negative values are errors',0,'They mean that the feature lowers the result.'],
 ['To save computing time',0,'The absolute value costs practically nothing.'],
 ['Because probabilities are never negative',0,'The parts are not probabilities.']],
 'What is the mean of +10 and −10?','Income can raise the result for one customer and lower it for another. Both show that the income counts.');
multiq('Weaknesses of LIME','limits','Which are real weaknesses of LIME?',[
 ['Two runs can give different results',1],['The explanation holds only near the one case',1],['The width of the neighbourhood changes the result',1],['It works only with linear models',0],['It needs the source code of the model',0]],
 'What does LIME need from the black box?','LIME only asks questions, so it works with any model. The linear model is only the simple description near the case.');
mcq('Tool for trees','cost','You have a large forest of decision trees and want exact, repeatable explanations. What do you take?',[
 ['TreeSHAP',1,'Right. It uses the structure of the trees and is exact and fast.'],
 ['KernelSHAP with 50 samples',0,'It works, but only approximately and more slowly.'],
 ['LIME',0,'The random copies change the result.'],
 ['No tool, since every forest is readable',0,'One small tree is readable, 500 are not.']],
 'Which method knows the inside of a tree?','KernelSHAP treats every model as a black box. TreeSHAP does not have to.');
mcq('Two twins','cause','Two features contain almost the same information. How do their SHAP values look?',[
 ['They share the credit, so each looks less important',1,'Right. Look at related features together.'],
 ['Both are exactly zero',0,'Together they do have an influence.'],
 ['Each gets the full credit',0,'Then the sum would be too large.'],
 ['SHAP stops with an error',0,'It calculates without any message.']],
 'What does "fair share" mean for two equal players?','Together they keep their full part. Anybody who sees only one of them underestimates it.');
mcq('What would help me?','audience','A customer whose loan was refused asks what he can do. Which explanation helps him most?',[
 ['"With 3000 euros less debt, the answer would be yes."',1,'Right. He can act on it.'],
 ['"The mean absolute SHAP value of the debts is 0.21."',0,'That is about the model in general, and in a language he does not know.'],
 ['"Our model has an accuracy of 91 per cent."',0,'That says nothing about his case.'],
 ['"The decision was made by a computer."',0,'He probably knows that already.']],
 'Which answer speaks about his case and names a step?','Such an explanation is called counterfactual. It names the smallest change that would turn the result around.');
multiq('What is true of SHAP?','sum','Which statements about SHAP are correct?',[
 ['Average plus all parts gives the prediction',1],['The part of a feature can be positive for one case and negative for another',1],['The part of a feature is its fixed weight in the model',0],['A large part proves a cause',0]],
 'Does the part belong to the feature or to the case?','The part always belongs to one feature in one case. It describes the calculation, not the world.');

group('Real situations');
mcq('Wolf or husky','wrong','A program tells wolves from huskies very well. An explanation marks almost only the snow in the background. What do you do?',[
 ['Collect pictures of wolves without snow and huskies with snow, train again and test on them',1,'Right. Then the snow no longer helps.'],
 ['Release it, because the accuracy is high',0,'It will fail with a husky in winter.'],
 ['Switch off the explanation',0,'Then the mistake is only invisible.'],
 ['Raise the number of layers',0,'It would recognise the snow even better.']],
 'What has the program really learned?','A convenient trap in the data gives good numbers in the test too. The remedy lies in the data and in a test in which the trap is missing.');
mcq('Before the release','xray','A clinic in Pune wants to use an X-ray program from another country. It reports 94 per cent. What do you demand?',[
 ['A test on pictures from Pune, and a look at which areas led to the answers',1,'Right. Both show whether it recognises the illness or the hospital.'],
 ['A second test on the pictures of the manufacturer',0,'The same trap would be in them.'],
 ['Nothing, 94 per cent is enough',0,'The number holds only for the place where it was measured.'],
 ['A certificate for the graphics card',0,'It has nothing to do with the pictures.']],
 'Where was the number measured?','Other devices, other patients, other illnesses. A test on your own data is the only honest number.');
mcq('The regulator asks','credit','A European customer asks for the reasons for her automatic credit score. A colleague wants to send the formula with 300 terms. What do you think?',[
 ['Not enough. She must understand which of her data counted and how',1,'Right. The court demands an explanation that she can follow.'],
 ['Perfect, more is not possible',0,'Nobody understands 300 terms.'],
 ['Nothing has to be sent, because it is a business secret',0,'Secrets are weighed up by an authority or a court. They are not a general excuse.'],
 ['Send only the accuracy',0,'This says nothing about her.']],
 'Who has to be able to use the explanation?','The explanation must make it possible to check and dispute the decision. A few main reasons with her values achieve this.');
mcq('A suspicious favourite','wrong','In a model for hospital stays, the most important feature is "number of the scanner". What is most likely behind it?',[
 ['The seriously ill are examined with a portable device, and the number gives it away',1,'Right. The feature tells the ward, not the illness.'],
 ['The scanner makes people ill',0,'This confuses cause and sign.'],
 ['A calculation error in SHAP',0,'The tool shows faithfully what the model uses.'],
 ['The model has too few layers',0,'That does not explain this preference.']],
 'Who gets which device?','Take out the feature and test in another clinic. If the accuracy falls strongly there, the model had been cheating.');

// ---- in the text
mc('local','"For all customers together, the model pays most attention to the income." What kind of explanation is this?',[
 ['Global',1,'Right. It is about the whole model.'],
 ['Local',0,'A local explanation belongs to a single customer.'],
 ['Counterfactual',0,'That would say what must be different.'],
 ['Causal',0,'It says nothing about causes in the world.']],
 'Is it about one case or about all?','Global explanations show general behaviour. For a single customer, a quite different feature may have decided.');
nm('part',[[2,3,5],[-.5,8,4],[.1,20,50]],(w,x,m)=>({
 q:`<p>In a linear model a feature has the weight $${r(w)}$. The average value is ${m}, this customer has ${x}. What is the part of the feature compared with the average customer?</p>`,a:w*(x-m),tol:.01,
 w:[[w*x,'Compare with the average, not with zero.'],[w*(m-x),'Customer minus average, not the other way round.'],[x-m,'The weight is missing.']],
 h:'Weight times distance from the average.',s:`<p>$${r(w)}\\times(${x}-${m})=${r(w*(x-m))}$. ${w*(x-m)<0?'The feature lowers his result.':'The feature raises his result.'} For linear models without interaction, these are exactly the SHAP values.</p>`}));
nm('orders',[[3],[4],[5]],n=>({
 q:`<p>A model has ${n} features. How many different subsets of features are there, including the empty one, for which the prize must be calculated?</p>`,a:2**n,
 w:[[[1,1,2,6,24,120][n],'That is the number of orders. Several orders share the same subsets.'],[n*n,'Each feature is either in or out.'],[2*n,'The possibilities are multiplied, not added.']],
 h:'Each feature is in the room or not.',s:`<p>$2^{${n}}=${2**n}$. With 30 features it would be more than a thousand million. That is why the tools use samples or the structure of trees.</p>`}));
mc('runs','You explain the same customer twice with LIME. Once the income is on top, once the debts. What do you do?',[
 ['Use more copies and check whether the result becomes stable',1,'Right. If it stays shaky, do not show it to anybody as a reason.'],
 ['Take the nicer result',0,'Then the explanation is a story, not a finding.'],
 ['Report that the model is random',0,'The model answers the same each time. The copies are random.'],
 ['Take the average of both customers',0,'It is the same customer.']],
 'What is random here?','LIME draws new copies each time. With more copies the result becomes calmer. With SHAP for trees the problem does not exist.');
mc('cause1','The SHAP value of "number of doctor visits" is positive for the risk of illness. A boss concludes: fewer visits make people healthier. What is wrong?',[
 ['The visits are a sign of illness, not its cause',1,'Right. The value describes the model and not an effect.'],
 ['SHAP has made an arithmetic error',0,'The calculation can be perfect.'],
 ['The value would have to be negative',0,'People who are ill go to the doctor more often. The sign fits.'],
 ['Nothing, he is right',0,'Then umbrellas would cause rain.']],
 'Which comes first: the illness or the visit?','For the question "what happens if we change this?" you need an experiment, or knowledge about causes.');
mc('asthmaq','Why did patients with asthma have a lower risk of dying in the data?',[
 ['They were treated faster and more intensively',1,'Right. The data shows the result of the treatment, not the risk without it.'],
 ['Asthma protects the lungs',0,'This is exactly the wrong conclusion that the model suggests.'],
 ['There were no patients with asthma in the data',0,'Then no such rule could have been learned.'],
 ['The labels were wrong',0,'They were right. An explanation for them was missing.']],
 'What did the doctors do with such patients?','The model saw only the outcome. The treatment was not visible in the data, so the asthma got the credit.');
mc('first','An interviewer asks: "How do you explain a complicated model?" Which answer is strongest?',[
 ['"First I ask who needs the explanation, and whether a readable model would do. Then I take SHAP for single cases and the overview, check whether it is stable, and look especially at strange favourites. And I say that it does not show causes."',1,'Right. Audience, choice, check and limit are all there.'],
 ['"With SHAP."',0,'A name of a tool is not yet a way of working.'],
 ['"Neural networks cannot be explained."',0,'Not completely, but parts and areas can be shown.'],
 ['"The accuracy is high, so nobody asks."',0,'Customers, doctors and courts do ask.']],
 'Which answer names the limits too?','Strong candidates speak about the purpose first and the tool second.');
};
