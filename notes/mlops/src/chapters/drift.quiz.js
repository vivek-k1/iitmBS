module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const psi=(p,q)=>p.reduce((s,v,i)=>s+(v-q[i])*Math.log(v/q[i]),0);

group('Compute');
num('PSI with two groups','formula',[[.3,.2],[.5,.3],[.6,.8]],(p,q)=>{const a=(p-q)*Math.log(p/q),b=(q-p)*Math.log((1-p)/(1-q));return{
 q:`<p>In the training data, ${r(q)} of the customers used a phone and the rest a computer. Today the share of phones is ${r(p)}. What is the PSI?</p>`,a:a+b,tol:.002,
 w:[[a,'That is only the group of the phones. The computers count too.'],[Math.abs(a-b),'Both groups add something positive.'],[Math.abs(p-q),'That is only the difference of the shares.']],
 h:'One term for phones, one for computers.',s:`<p>Phones: $(${r(p)}-${r(q)})\\ln(${r(p)}/${r(q)})=${r(a,4)}$. Computers: $(${r(1-p)}-${r(1-q)})\\ln(${r(1-p)}/${r(1-q)})=${r(b,4)}$. Together ${r(a+b,3)}, ${a+b<.1?'which is stable':a+b<=.25?'a moderate change':'a large change'}.</p>`}});
num('The largest gap','ks',[[.2,.35,.5,.75],[.1,.3,.4,.45],[.25,.4,.6,.5]],(a1,b1,a2,b2)=>{const d1=Math.abs(b1-a1),d2=Math.abs(b2-a2);return{
 q:`<p>Below 10 euros lie a share of ${r(a1)} of the old payments and ${r(b1)} of the new ones. Below 50 euros it is ${r(a2)} and ${r(b2)}. If you look only at these two places, how large is the KS result $D$?</p>`,a:Math.max(d1,d2),tol:.001,
 w:[[Math.min(d1,d2),'KS takes the largest gap, not the smallest.'],[d1+d2,'The gaps are not added.'],[(d1+d2)/2,'KS does not take an average.']],
 h:'Compute both gaps, then take the larger one.',s:`<p>The gaps are $|${r(b1)}-${r(a1)}|=${r(d1)}$ and $|${r(b2)}-${r(a2)}|=${r(d2)}$. The larger one is $D=${r(Math.max(d1,d2))}$. The real test looks at every value, not only at two.</p>`}});

group('Understand');
mcq('Name the change','three','A bank now blocks most stolen cards before the payment reaches the model. The model sees much less fraud than in training. What is this called?',[
 ['Label drift: the share of the answers has changed',1,'Right. The model will warn too often until its limit is adjusted.'],
 ['Concept drift: the meaning of the inputs has changed',0,'A fraud still looks like a fraud, there are only fewer of them.'],
 ['No drift, because the model has not changed',0,'Drift is about the world, not about the model file.'],
 ['Training-serving skew',0,'That is a difference between two pieces of our own code.']],
 'Which has changed: who comes, how frequent the answers are, or what an input means?','$P(Y)$ has changed. Often it is enough to set a new limit for the warning.');
mcq('The invisible kind','three','Which kind of drift can you not see in the inputs alone?',[
 ['Concept drift',1,'Right. The inputs can look the same while the right answers change.'],
 ['Input drift',0,'This one is exactly what PSI and KS show.'],
 ['A new unit in a column',0,'The values jump, and every comparison notices it.'],
 ['An empty column',0,'A simple count finds it.']],
 'Which kind is about the answer for a given input?','Since $P(Y\\mid X)$ contains the answer, you need true labels, or at least a comparison with a model that has seen recent labels.');
multiq('What lets you find drift?','late','Which of these help to notice drift?',[
 ['Comparing the statistics of new inputs with the training data',1],['Measuring the quality on newly labelled rows',1],['Watching the share of each predicted class',1],['Measuring the accuracy on the old test set again',0],['Checking whether the server answers',0]],
 'Which of them look at new data?','The old test set does not change, and neither does the model, so the result is the same every day. A healthy server says nothing about the answers.');
mcq('Why few rows mislead','size','The PSI of a stable feature with 50 rows a day jumps between 0.2 and 0.9. What do you do?',[
 ['Collect more rows per comparison, for example a week, or use fewer groups',1,'Right. With 5 rows per group, chance decides the shares.'],
 ['Retrain immediately',0,'Nothing has moved. You would only add noise.'],
 ['Raise the limit to 0.9',0,'Then you would miss real drift too.'],
 ['Remove the feature from the model',0,'The feature is fine. The measurement is not.']],
 'How many rows fall into each of ten groups?','PSI is never negative, so chance always pushes it up. More rows or fewer groups make the shares calm.');
mcq('Changing sides','formula','You exchange the reference data and the new data in the PSI. What happens to the result?',[
 ['It stays the same',1,'Right. Both factors change their sign, so each product stays as it is.'],
 ['It changes its sign',0,'Two minus signs make a plus.'],
 ['It doubles',0,'No factor becomes larger.'],
 ['It becomes 0',0,'The sets are still different.']],
 'What happens to $(p-q)$, and what to the logarithm?','$(q-p)\\ln(q/p)=(p-q)\\ln(p/q)$. That is different for KL divergence, which is not symmetric.');
mcq('The right retraining data','window','After a sudden change you retrain with the data of the last two years. The change was a week ago. What happens?',[
 ['The new model learns mostly the old world',1,'Right. One week against two years hardly counts.'],
 ['The new model is certainly best, because it has the most data',0,'More of the wrong world does not help.'],
 ['The training fails',0,'It works without any message. That is the dangerous part.'],
 ['The drift is undone',0,'The world does not follow the model.']],
 'Which part of the rows shows the new rules?','Take a shorter window, or give recent rows more weight. If one week is too little data, use simple rules in the meantime.');
multiq('Going back','steps','When does it help to return to the previous model version?',[
 ['The new version was trained on broken data',1],['The new version is worse for one group, and the world has not changed',1],['Customers behave differently since a new law',0],['Fraudsters have invented a trick',0]],
 'Has the model become worse, or has the world moved?','An older model is a remedy for a bad release. Against a changed world it is even older knowledge.');

group('Real situations');
mcq('Overnight','steps','On Monday at 02:00 the feature "duration" jumps from a mean of 12 to 720. All alarms are red. What is your first suspicion?',[
 ['Somebody now sends seconds instead of minutes',1,'Right. The factor is exactly 60. Repair the source.'],
 ['Customers have become very patient',0,'Not all of them, at 02:00 on the same night.'],
 ['Concept drift',0,'The input itself has changed, and in a suspicious way.'],
 ['The model is overfitted',0,'The model does not change its inputs.']],
 'Compute the factor.','$720/12=60$. Jumps by neat factors come from units. Retraining would teach the model the error, and the next repair would hurt a second time.');
mcq('Only one of forty','many','One of forty features has a p-value of 0.03 today. The decisions look as usual. What do you do?',[
 ['Note it and look whether it stays red over the next days',1,'Right. Among forty stable features, about two are red by chance every day.'],
 ['Wake the person on duty',0,'After a week nobody would take the alarm seriously any more.'],
 ['Retrain immediately',0,'There is no sign of damage.'],
 ['Switch the monitor off',0,'Then you would miss the next real drift.']],
 'How many of forty do you expect below 0.05 if nothing has changed?','$40\\times0.05=2$. Require several days in a row, or use a stricter limit.');
mcq('Better numbers, worse model','late','After a holiday the share of approved loans rises from 40 to 65 per cent. No labels are available yet. What is a reasonable step?',[
 ['Look at which inputs have changed, and let people check a sample of the new approvals',1,'Right. The decisions have moved, and a mistake costs money for years.'],
 ['Wait for the labels in twelve months',0,'By then thousands of loans have been paid out.'],
 ['Celebrate the growth',0,'The model may simply not know these customers.'],
 ['Lower the learning rate',0,'Nothing is being trained at the moment.']],
 'Which sign do you have, and what does it cost to wait?','The mix of decisions is an early sign. A sample checked by people replaces the missing labels for the time being.');
mcq('Slow and quiet','when','Your monitor compares each day only with the day before. It has been green for a year, yet the model has become much worse. Why?',[
 ['Each daily step was small, so the slow drift was never seen',1,'Right. Compare with a fixed reference as well.'],
 ['PSI works only for images',0,'PSI works for all numbers and categories.'],
 ['The model has changed secretly',0,'The file is the same. The world has moved.'],
 ['There was no drift, or the monitor would be red',0,'The monitor asked the wrong question.']],
 'What does somebody notice who sees a child every day?','365 tiny steps make a long way. A fixed reference, such as the training data, shows the sum.');

// ---- in the text
mc('same','A shop sees the same customers with the same baskets as before. But since a competitor opened, half of them no longer come back. The model predicts who comes back. What is this?',[
 ['Concept drift',1,'Right. The same inputs now have a different outcome.'],
 ['Input drift',0,'The inputs are the same as before.'],
 ['No drift',0,'The predictions will be wrong from now on.'],
 ['A broken pipeline',0,'All values are correct.']],
 'Is the input different, or its meaning?','$P(X)$ is unchanged, and $P(Y\\mid X)$ is not. A monitor that compares only inputs would stay green.');
nm('psi1',[[.2,.1],[.4,.25],[.15,.3]],(p,q)=>({
 q:`<p>The share of one group went from ${r(q)} to ${r(p)}. How much does this group add to the PSI?</p>`,a:(p-q)*Math.log(p/q),tol:.0015,
 w:[[(p-q)*Math.log(q/p),'The new share stands above the line in the logarithm. No group can add something negative.'],[p-q,'The logarithm is missing.'],[Math.log(p/q),'The difference of the shares is missing.'],[(p-q)*Math.log10(p/q),'Use the natural logarithm.']],
 h:'Difference times logarithm of the ratio.',s:`<p>$(${r(p)}-${r(q)})\\ln(${r(p)}/${r(q)})=${r((p-q)*Math.log(p/q),4)}$. The other groups must have moved too, because all shares add up to 1.</p>`}));
nm('many1',[[20,.05],[50,.05],[20,.01]],(n,a)=>({
 q:`<p>You test ${n} independent features every day, each with the limit ${r(a)}. Nothing has moved. With what probability is at least one red?</p>`,a:1-(1-a)**n,tol:.006,
 w:[[a,'That is the probability for a single feature.'],[n*a,'Adding up counts days with several red features more than once.'],[(1-a)**n,'That is the probability that none is red.']],
 h:'First compute the probability that all stay green.',s:`<p>All green: $${r(1-a)}^{${n}}=${r((1-a)**n,3)}$. At least one red: $1-${r((1-a)**n,3)}=${r(1-(1-a)**n,3)}$.${1-(1-a)**n>.5?' So false alarms are the normal case.':' The stricter limit helps a lot.'}</p>`}));
mc('big','With two million rows a day, the KS test gives p below 0.001 for every feature, every day. PSI is below 0.01 everywhere. What do you conclude?',[
 ['The differences are real but too small to matter',1,'Right. With so many rows, a test sees everything.'],
 ['All features have drifted badly',0,'Then PSI would be much larger.'],
 ['The test is programmed wrongly',0,'It does exactly what it should do.'],
 ['PSI needs even more rows',0,'Two million are more than enough.']],
 'Which of the two numbers says how large the change is?','The p-value mixes the size of the change with the number of rows. For decisions, use the size, or test a smaller sample.');
mc('unused','The feature "favourite colour" has a PSI of 0.4. The model does not use it at all. What does this mean for the predictions?',[
 ['Nothing. But ask why it moved, because the cause may touch other features',1,'Right. It is a hint, not damage.'],
 ['The accuracy falls strongly',0,'The model does not look at this value.'],
 ['The model must be retrained today',0,'It would come out the same.'],
 ['The PSI is wrong',0,'It can be right and still be unimportant.']],
 'How does the value get into the prediction?','A model can be hurt only by features it uses. That is why the importance of a feature belongs in the alarm.');
mc('broken','A supplier now sends temperatures in Fahrenheit instead of Celsius. The drift alarm fires. What is right?',[
 ['Correct the unit in the pipeline and add a check for the range',1,'Right. Then the model sees what it knows.'],
 ['Retrain with the new values mixed with the old ones',0,'Then 30 means warm in one row and freezing in the next.'],
 ['Go back to the previous model',0,'It learned with Celsius too.'],
 ['Ignore it, because the model adapts by itself',0,'A finished model does not adapt.']],
 'Has the weather changed, or the number for it?','A broken input is repaired at its source. A range check would have stopped the values before they reached the model.');
mc('short','Why did a shorter window help Instacart in March 2020, although it holds less data?',[
 ['The older weeks described a behaviour that no longer existed',1,'Right. Wrong examples are worse than few examples.'],
 ['Less data always gives better models',0,'In calm times a longer window is better.'],
 ['The training became faster, and only that mattered',0,'The error came from old data, not from slow training.'],
 ['The shops had more goods again',0,'The model predicted empty shelves better. It did not fill them.']],
 'What would the model learn from February?','After a break, the old rows pull the model in the wrong direction. In calm times the longer window wins again.');
mc('first','An interviewer asks: "How do you deal with drift?" Which answer is strongest?',[
 ['"I compare inputs and decisions with a fixed reference, and check quality as soon as labels arrive. After an alarm I first look for broken data, then for damage. Only then do I retrain with a suitable window and the usual tests."',1,'Right. It has an order, and it separates cause from remedy.'],
 ['"We retrain every night, then there is no drift."',0,'Broken data would be in the model by the next morning.'],
 ['"I use a library that reports drift."',0,'And what do you do when it reports something?'],
 ['"With a good model there is no drift."',0,'Drift happens in the world, not in the model.']],
 'Which answer says what happens after the alarm?','Measure, understand, act. Most candidates stop after the first step.');
};
