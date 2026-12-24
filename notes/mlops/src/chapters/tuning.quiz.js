module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{

group('Compute');
num('A grid with cross-validation','grid',[[4,5,3,5],[6,3,2,10],[3,3,4,5]],(a,b,c,f)=>({
 q:`<p>You search a grid with ${a} learning rates, ${b} depths and ${c} penalties. Each combination is judged with ${f}-fold cross-validation. How many trainings are needed?</p>`,a:a*b*c*f,
 w:[[a*b*c,'Each combination is trained once for every fold.'],[(a+b+c)*f,'Combinations are multiplied, not added.']],
 h:'Combinations times folds.',s:`<p>$${a}\\times${b}\\times${c}=${a*b*c}$ combinations, times ${f} folds makes ${a*b*c*f} trainings.</p>`}));
num('How many random runs?','random',[[.05,60],[.05,20],[.1,20]],(p,n)=>({
 q:`<p>The best ${r(p*100)} per cent of all settings would be good enough for you. You draw ${n} settings at random. What is the chance that at least one of them is good enough? Give a number between 0 and 1.</p>`,a:1-Math.pow(1-p,n),
 w:[[Math.pow(1-p,n),'That is the chance that none is good enough.'],[p*n,'That is the expected number of good settings, not a chance.']],
 h:'How likely is it that all of them miss?',s:`<p>All miss with a chance of $${r(1-p)}^{${n}}\\approx${r(Math.pow(1-p,n))}$. So at least one hits with about ${r(1-Math.pow(1-p,n))}. The number of settings to tune does not appear in this calculation. This is a strength of random search.</p>`}));
num('Noise of a validation result','lucky',[[.8,400],[.9,100],[.5,625]],(p,n)=>({
 q:`<p>A model is truly right in ${r(p*100)} per cent of all cases. You measure it on ${n} validation examples. What is the standard deviation of the measured accuracy? It is $\\sqrt{p(1-p)/n}$ with $p=${r(p)}$.</p>`,a:Math.sqrt(p*(1-p)/n),tol:.0006,
 w:[[p*(1-p)/n,'Take the square root.'],[Math.sqrt(p*(1-p)),'Divide by the number of examples first.']],
 h:'Put the numbers in and take the root.',s:`<p>$\\sqrt{${r(p)}\\times${r(1-p)}/${n}}=${r(Math.sqrt(p*(1-p)/n),4)}$. Two settings that differ by less than about ${r(200*Math.sqrt(p*(1-p)/n),1)} points cannot be told apart with this validation set.</p>`}));

group('Understand');
multiq('Learned or chosen','hyper','Which of these are hyperparameters?',[
 ['The learning rate',1],['The maximal depth of a tree',1],['The number of trees in a forest',1],['The weights of a neural network',0],['The threshold in one split of a trained tree',0]],
 'What does the training find by itself?','Weights and the thresholds of splits come out of the training. The rest is fixed before it starts.');
mcq('Conditions in the search space','optuna','If the model is a tree, you want to tune its depth. If it is a network, you want to tune the number of layers. Bad runs should stop early. What do you need?',[
 ['A tool with a flexible search space and early stopping, such as Optuna',1,'Right. The objective function asks only for the settings that belong to the chosen model.'],
 ['A plain grid over all settings',0,'It would vary the layers of trees, which means nothing.'],
 ['A larger validation set',0,'Useful, but it does not describe conditions.'],
 ['The model registry',0,'It manages versions of finished models.']],
 'Which settings exist only sometimes?','With conditions, the space looks different depending on earlier choices. Older courses show Hyperopt for this, new projects use Optuna or Ray Tune.');
mcq('Even on which scale?','log','You search a learning rate between 0.0001 and 0.1 with 100 random values, drawn evenly on a linear scale. What happens?',[
 ['About 90 of them are larger than 0.01',1,'Right. The small values are hardly tested.'],
 ['Each power of ten gets about a third of the values',0,'That would be so on a logarithmic scale.'],
 ['Most of them are close to 0.0001',0,'It is the other way round.'],
 ['The scale makes no difference with 100 values',0,'It decides where the values lie.']],
 'How much of the range lies above 0.01?','From 0.01 to 0.1 is 90 per cent of the length. On a logarithmic scale each power of ten gets the same share.');
multiq('Cutting the costs','halving','A search is too expensive. What reduces the cost without giving up the search?',[
 ['Stop runs that are clearly behind',1],['Narrow the ranges after a first rough search',1],['Use Hyperband or successive halving',1],['Search first on a sample of the data',1],['Replace random search by a complete grid over all settings',0]],
 'Where is time spent on settings that will not win?','All four spend less on hopeless settings. A complete grid does the opposite.');
mcq('Too impatient','slow','A team stops every run after 2 of 50 epochs if it is not among the best half. The final model is worse than with an older, slower search. Why?',[
 ['Settings that learn slowly at first but win later were stopped',1,'Right. After 2 epochs the ranking says little.'],
 ['Early stopping always makes models worse',0,'With enough patience it saves time and often helps.'],
 ['50 epochs are too many',0,'The problem is the decision after 2.'],
 ['The learning rate was not saved',0,'That would make it hard to repeat, but not worse.']],
 'Is the leader after 2 epochs the winner after 50?','A small learning rate starts slowly. Give each run a minimum budget, or use Hyperband, which tries several minimum budgets.');
multiq('Search on many machines','many','You spread a search over 100 machines. Which problems appear?',[
 ['The data must be brought to all machines',1],['A search with a memory waits for results or uses old ones',1],['Single machines fail, so runs must be able to continue',1],['Random search stops working',0]],
 'What must the machines tell each other?','Transfer, coordination and failures grow with the number of machines. Random runs do not depend on each other, so they are the easiest to spread.');
mcq('Three sets','three','What is the test set for?',[
 ['For one estimate at the end, after all decisions are made',1,'Right. Then the number is honest.'],
 ['For choosing the best hyperparameters',0,'That is the task of the validation set.'],
 ['For training when the training set is small',0,'Then you would have nothing left to check with.'],
 ['For early stopping',0,'That is a decision, so it needs validation data.']],
 'What happens to a set that you use for a decision?','Every decision made with a set adapts the model to it. The test set stays honest only if nothing was decided with it.');

group('Real situations');
mcq('A small lead','imagenet','A team tried 300 settings and beats the old model by 0.3 points on a validation set of 1000 examples. Can it announce an improvement?',[
 ['Not yet. A lead this small can come from trying 300 times. A fresh test set must confirm it',1,'Right. The best of many looks better than it is.'],
 ['Yes, 300 settings make the result very reliable',0,'More tries make the best result more optimistic, not more reliable.'],
 ['Yes, because 1000 examples are always enough',0,'The noise is about one point here, more than the lead.'],
 ['No, because improvements below 5 points never count',0,'Small gains can be real and valuable. They just need more data to be shown.']],
 'How large is the noise with 1000 examples?','At an accuracy of 90 per cent, the standard deviation with 1000 examples is almost one point. So 0.3 points mean nothing before a fresh test.');
mcq('Which method?','methods','You tune a model with 8 settings. One run takes 10 minutes, and tonight 200 machines are free for one hour. What do you choose?',[
 ['Random search on all machines, with early stopping',1,'Right. About a thousand runs, none of which has to wait.'],
 ['Bayesian search, one run after the other',0,'Six runs in an hour, and 199 machines stand idle.'],
 ['A complete grid with 5 values for each setting',0,'That would be 390625 runs.'],
 ['No search, because 8 settings are too many',0,'Random search copes well with many settings.']],
 'How many runs can you start at the same time?','The free machines are the advantage here. Random search uses them all at once.');
mcq('The best value is at the edge','plan','You searched depths from 1 to 8, and the best result was at 8. What do you do next?',[
 ['Extend the range beyond 8 and search again',1,'Right. The peak may lie outside.'],
 ['Take 8, because the search is finished',0,'You do not know whether 9 is better.'],
 ['Take 4, the middle of the range',0,'Nothing speaks for that.'],
 ['Search again in the same range with another seed',0,'The answer would lie at the edge again.']],
 'What does a best value at the edge tell you?','A result at the edge means that the range was too small. Move it until the best value lies inside.');
mcq('A search that no longer helps','worth','After 400 runs the last 100 brought 0.0004. The model still fails for customers who have moved recently. What is the best next step?',[
 ['Look at these errors and get data or a feature for this group',1,'Right. The model lacks information, not a better setting.'],
 ['Start another 400 runs',0,'The curve is flat.'],
 ['Tune on the test set, because the validation set is used up',0,'Then you have no honest number left.'],
 ['Remove these customers from the evaluation',0,'They exist in real life as well.']],
 'What does the model not know?','Settings cannot replace missing information. A feature such as "months since the last move" can.');

// ---- in the text
mc('which','You choose the depth of a tree by its accuracy on the training data. Which depth wins?',[
 ['The greatest depth you allow',1,'Right. A deeper tree always fits the training data at least as well.'],
 ['A medium depth',0,'That would win on validation data.'],
 ['Depth 1',0,'It fits the training data worst.'],
 ['It is a matter of chance',0,'More depth never makes the fit on training data worse.']],
 'Can one more split make the fit on training data worse?','Each split may only improve the training result. So the training data always votes for the most complex model. The decision needs data that the training has not seen.');
nm('runs',[[4,4,3],[5,3,6],[3,5,2]],(v,d,m)=>({
 q:`<p>A grid has ${d} settings with ${v} values each. One run takes ${m} minutes, and you have one machine. How many hours does the search take?</p>`,a:Math.pow(v,d)*m/60,
 w:[[v*d*m/60,'Values are multiplied: ${v} times itself for each setting.'.replace('${v}',v)],[Math.pow(v,d)*m,'These are minutes.'],[Math.pow(d,v)*m/60,'Base and exponent are swapped.']],
 h:'The number of combinations is values to the power of settings.',s:`<p>$${v}^{${d}}=${Math.pow(v,d)}$ runs, times ${m} minutes is ${Math.pow(v,d)*m} minutes, or ${r(Math.pow(v,d)*m/60)} hours. One more setting would multiply this by ${v}.</p>`}));
mc('method','Training a language model costs 3000 euros per run, and you can pay for 15 runs. Which search do you choose?',[
 ['Bayesian search, starting with a few random points',1,'Right. Each result helps to choose the next run.'],
 ['A grid with 4 settings and 2 values each',0,'That is 16 runs, and each setting is tested at only two values.'],
 ['Evolutionary search with 100 members',0,'The first generation alone is far too expensive.'],
 ['Manual tries without notes',0,'A search with a memory does this better, and it keeps notes.']],
 'Are the runs cheap or expensive?','With few expensive runs, it pays to think between them. This is what the guess about the curve does.');
nm('halving',[[27,3],[16,2],[81,3]],(n,e)=>{const R=Math.round(Math.log(n)/Math.log(e))+1;return{
 q:`<p>Successive halving starts ${n} settings with 1 epoch each. After each round the best ${e===2?'half':'third'} goes on with ${e===2?'twice':'three times'} as many epochs, until one setting is left. That one trains for ${n} epochs. Each round starts the training anew. How many epochs are needed in total?</p>`,a:n*R,
 w:[[n*n,'That is the cost of training every setting to the end.'],[n,'That is the cost of a single round.'],[n*(R-1),'Do not forget the last round with the one remaining setting.']],
 h:'Settings times epochs is the same in every round. How many rounds are there?',s:`<p>Every round costs ${n} epochs, because the number of settings falls as fast as the epochs grow. There are ${R} rounds: $${R}\\times${n}=${n*R}$. Training all to the end would need $${n}\\times${n}=${n*n}$.</p>`}});
mc('test','A colleague tries 80 settings and compares all of them on the test set. He reports the best test accuracy. What is wrong?',[
 ['The test set has chosen the winner, so its number is too optimistic',1,'Right. It has become a validation set.'],
 ['80 settings are too few for a report',0,'More settings would make it worse.'],
 ['Nothing, the test set was not used for training',0,'It was used for the choice, and that is enough to spoil it.'],
 ['He should have used the training accuracy',0,'That is even more optimistic.']],
 'What was decided with the test set?','The best of 80 results is partly luck. He needs a separate validation set for the choice, and then one single test.');
nm('games',[[.665,200],[.55,100],[.6,400]],(p,n)=>({
 q:`<p>A tuned version wins ${r(p*100)} per cent of ${n} games against the old one. If both were equally strong, the share of wins would vary around 0.5 with a standard deviation of $0.5/\\sqrt{${n}}$. How many standard deviations is the result above 0.5?</p>`,a:(p-.5)/(.5/Math.sqrt(n)),tol:.03,
 w:[[p/(.5/Math.sqrt(n)),'Subtract 0.5 first.'],[p-.5,'Divide this lead by the standard deviation.']],
 h:'First the standard deviation, then the lead divided by it.',s:`<p>Standard deviation: $0.5/\\sqrt{${n}}\\approx${r(.5/Math.sqrt(n),4)}$. The lead is ${r(p-.5)}, which is ${r((p-.5)/(.5/Math.sqrt(n)),2)} standard deviations. ${(p-.5)/(.5/Math.sqrt(n))>3?'Chance is a very unlikely explanation.':'This can easily happen by chance. More games are needed.'}</p>`}));
mc('first','An interviewer asks: "How did you tune your model?" Which answer is strongest?',[
 ['"First a baseline, then a random search over the three settings that mattered, then a narrower search. I chose on validation data and tested once."',1,'Right. It shows a plan, a reason and an honest result.'],
 ['"I tried many values until the test accuracy was good."',0,'That is tuning on the test set.'],
 ['"I used the default values."',0,'That is a baseline, not a search.'],
 ['"I ran a grid over all settings for two weeks."',0,'The effort is large, and most settings hardly matter.']],
 'Which answer would give the same number on new data?','The strong answer has an order, limits the number of settings and keeps the test set for the end.');
};
