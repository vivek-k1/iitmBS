module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{

group('Compute');
num('Noise for a count','dp',[[.5],[.2],[2]],e=>({
 q:`<p>An office publishes a count with differential privacy and $\\varepsilon=${r(e)}$. One person changes the count by at most 1. What is the scale of the noise?</p>`,a:1/e,
 w:[[e,'The scale is one divided by epsilon.'],[Math.exp(e),'This is the factor between the probabilities, not the noise.']],
 h:'Largest influence of one person divided by epsilon.',s:`<p>$1/${r(e)}=${r(1/e)}$. ${e<1?'With a count of 12 this is a lot, with 12000 it hardly matters.':'The noise is small, and so is the protection.'}</p>`}));
num('The slow ones','updates',[[.2,10],[.5,4],[.1,14]],(p,d)=>({
 q:`<p>Each day, a share of ${r(p)} of the devices is online, independently of the day before. Online devices get the new model. What percentage still has the old one after ${d} days?</p>`,a:100*(1-p)**d,tol:.15,
 w:[[100*(1-(1-p)**d),'That is the share with the new model.'],[100*Math.max(0,1-p*d),'The same devices can be online several times. Multiply the shares instead.']],
 h:'A device must have been offline every single day.',s:`<p>$${r(1-p)}^{${d}}=${r((1-p)**d,4)}$, so ${r(100*(1-p)**d,1)} per cent. With a million devices, that is still about ${Math.round((1-p)**d*1000)} thousand.</p>`}));

group('Understand');
mcq('What travels?','idea','What does a phone send to the server in federated learning?',[
 ['Changed weights of the model',1,'Right. The examples stay on the phone.'],
 ['The texts of the user, encrypted',0,'They do not leave the phone at all.'],
 ['Nothing',0,'Then nobody could learn from anybody.'],
 ['A list of the most frequent words',0,'This would be data about the user.']],
 'What does the server need for the average?','The server averages weights. With secure aggregation, it sees only their sum.');
multiq('Difficulties','hard','What makes federated learning difficult in operation?',[
 ['Devices drop out or are slow',1],['The data differs from device to device',1],['One cannot look at the raw data when searching for mistakes',1],['All data must first be copied to one place',0],['It works only with images',0]],
 'Which points come from the devices being spread out?','Copying is exactly what one avoids. The kind of data does not matter.');
mcq('The same as removing names?','names','A table has no names, but date of birth, postcode and gender. Why is it not anonymous?',[
 ['Together these details often fit only one person',1,'Right. Somebody with a second list can put the name back.'],
 ['Because it is a table',0,'The form does not matter.'],
 ['Because gender is always wrong',0,'It is mostly right, and that is the problem.'],
 ['It is anonymous, since the names are missing',0,'One can be recognised without a name too.']],
 'How many people in your street have your birthday?','That is why one makes values coarser, shows only large groups, or uses differential privacy.');
multiq('Reasons for the edge','why','Which are good reasons to run a model on the device?',[
 ['The answer must come within milliseconds',1],['It must work without a network too',1],['Private data should not leave the device',1],['The model needs 200 gigabytes of memory',0],['The model changes every hour',0]],
 'Which points fit a phone or a car?','A huge model does not fit, and hourly changes do not reach all devices.');
mcq('Locked calculations','crypto','What does homomorphic encryption make possible?',[
 ['Calculating with data without being able to read it',1,'Right. Only the owner of the key opens the result.'],
 ['Making a model smaller',0,'The numbers even become much larger.'],
 ['Calculating faster than without encryption',0,'It is much slower.'],
 ['Guessing passwords',0,'It protects data and does not attack it.']],
 'Who sees what?','A foreign computer calculates and learns nothing. Because it is slow, it is used for small, sensitive steps.');
mcq('Portable','portable','Which choice makes a later move to another cloud easier?',[
 ['The model in ONNX, packed in a container',1,'Right. Both are available everywhere.'],
 ['A special function that only one supplier has',0,'It can save time, but it binds you.'],
 ['Passwords in the code',0,'This is dangerous everywhere.'],
 ['A model that can be trained only in the web interface',0,'You could not take it with you.']],
 'What runs unchanged in another place?','Open formats and containers hide the place. This has a price, because you do without some comfort.');
mcq('Uncertain first','active','A team can label 500 of 100000 pictures. It lets the model choose those where it is most uncertain. What is this called?',[
 ['Active learning',1,'Right. Effort goes where it teaches the most.'],
 ['Federated learning',0,'That is about data spread over many places.'],
 ['Differential privacy',0,'That protects single persons.'],
 ['Distillation',0,'There, a small model learns from a large one.']],
 'Who chooses the examples?','For the test, a random sample is still needed. The chosen cases are more difficult than average.');

group('Real situations');
mcq('Always at night','hard','A keyboard model improves for night owls in Europe, but not for people in India. Only phones that are charging on Wi-Fi may take part. What do you suspect?',[
 ['The rule for taking part leaves out many people',1,'Right. Whoever has only mobile data never contributes.'],
 ['The formula for the average is wrong',0,'It works, but only with those who take part.'],
 ['Indian phones cannot calculate',0,'They can. They are only not asked.'],
 ['Too much noise',0,'It would affect everybody alike.']],
 'Who never contributes?','A technical rule becomes a selection bias. Count the participants per region, and compare the quality there.');
mcq('Four versions','updates','The error rate of your app rises. Four versions of the model are in use, and the logs contain only the error. What is missing?',[
 ['The version number in each message',1,'Right. Otherwise you do not know which version is to blame.'],
 ['More memory on the phones',0,'It does not explain anything.'],
 ['A fifth version',0,'It would enlarge the confusion.'],
 ['The names of the users',0,'You do not need them, and they would be a risk.']],
 'By what would you like to sort the errors?','With the version in every line, the cause is often clear in a minute. Then you stop its release.');
mcq('Copies in the same account','multi','A company has its data in two regions of the same cloud and says: "Nothing can happen to us." What do you answer?',[
 ['A mistake in the common account can hit both. We need an independent copy',1,'Right. UniSuper lost both zones of its private cloud at once.'],
 ['Correct, two regions are enough',0,'They protect against fire, not against a deleted account.'],
 ['Better three regions in the same account',0,'All three would hang on the same account.'],
 ['Backups are old-fashioned',0,'They saved the pension fund.']],
 'What do both regions have in common?','Look for the common point: account, password, person, program. A copy counts only if it does not hang on it and you have restored it once.');
mcq('Small village, exact numbers','dp','A health office wants to publish the number of cases of a rare disease for every village, exactly. What do you recommend?',[
 ['Combine villages or add noise with a budget',1,'Right. A "1" in a village of 80 people is almost a name.'],
 ['Publish them, since there are no names in the table',0,'The neighbours know who was in hospital.'],
 ['Publish nothing at all',0,'The numbers are useful. Protection and use can be weighed up.'],
 ['Encrypt the numbers and publish the key',0,'Then they are open to everybody.']],
 'What does the number 1 reveal in a small place?','Large groups and noise protect. Decide the budget for all publications together, because the losses add up.');

// ---- in the text
nm('avg',[[100,.2,300,.6],[50,1,150,.4],[400,.5,100,1]],(n1,w1,n2,w2)=>({
 q:`<p>Phone A has ${n1} examples and sends the weight ${r(w1)}. Phone B has ${n2} examples and sends ${r(w2)}. What does the server calculate with federated averaging?</p>`,a:(n1*w1+n2*w2)/(n1+n2),tol:.004,
 w:[[(w1+w2)/2,'Whoever has more examples counts for more.'],[(n2*w1+n1*w2)/(n1+n2),'You have mixed up the numbers of examples.'],[n1*w1+n2*w2,'You still have to divide by the number of all examples.']],
 h:'Weight each value with its number of examples.',s:`<p>$(${n1}\\times${r(w1)}+${n2}\\times${r(w2)})/${n1+n2}=${r((n1*w1+n2*w2)/(n1+n2),3)}$. The result is nearer to the phone with more examples.</p>`}));
nm('eps',[[.3,4],[.5,3],[.1,10]],(e,k)=>({
 q:`<p>An office answers ${k} questions about the same people, each with $\\varepsilon=${r(e)}$. Which budget has been used up altogether?</p>`,a:e*k,
 w:[[e,'Each answer gives a little more away.'],[e/k,'The budgets are added and not divided.'],[e**k,'They are added, not multiplied.']],
 h:'The losses add up.',s:`<p>$${k}\\times${r(e)}=${r(e*k)}$. So one fixes a total budget beforehand and divides it among the questions. When it is used up, there are no more answers.</p>`}));
mc('which','A company has federated learning. The server still sees the single weights of each phone. What closes this gap?',[
 ['Secure aggregation',1,'Right. The server then sees only the sum.'],
 ['A larger model',0,'It would give away even more.'],
 ['More rounds',0,'Then the server sees even more messages.'],
 ['Names replaced by numbers',0,'The weights would stay readable.']],
 'What does the server really need?','It needs only the sum. If the finished model must not remember anybody either, add differential privacy.');
mc('fleet1','A new model on door cameras does not recognise anybody at night. It has been sent to all devices at once. What would have limited the damage?',[
 ['A release in stages, and the old model kept on the device',1,'Right. 1 per cent of the cameras would have shown the mistake.'],
 ['A larger file',0,'It would only have arrived later.'],
 ['No report from the devices',0,'Then you would not even notice the mistake.'],
 ['A release on Friday evening',0,'This is the worst time.']],
 'How many devices have to be affected before you notice something?','With stages, a stop button and the way back on the device, a disaster becomes an unpleasant morning.');
nm('vote',[[.7],[.9],[.6]],p=>({
 q:`<p>Three people label independently, and each is right with probability ${r(p)}. With what probability is the majority right?</p>`,a:p**3+3*p*p*(1-p),tol:.002,
 w:[[p**3,'That is only the case in which all three are right.'],[p,'The majority is better than one alone, if p is above one half.'],[1-(1-p)**3,'That is the case in which at least one is right.']],
 h:'All three right, or exactly two.',s:`<p>$${r(p)}^3+3\\times${r(p)}^2\\times${r(1-p)}=${r(p**3+3*p*p*(1-p),3)}$. This holds only if they really decide independently. If all follow the same wrong rule, three heads do not help.</p>`}));
mc('hospital','Why was the common model of the 71 hospitals better than the one from public data?',[
 ['It saw many more and more varied patients',1,'Right. The disease is rare, and no single place has enough cases.'],
 ['Because encrypted pictures are sharper',0,'The pictures stayed where they were, unchanged.'],
 ['Because it had more layers',0,'The gain came from the data, not from the size.'],
 ['Because the average of weights is always better',0,'With very different data, it can even do harm.']],
 'What is scarce with a rare disease?','Federated learning is worthwhile where the scarce good, the data, may not be brought together.');
mc('first','An interviewer asks: "Our customers do not want to send us their data. Can we still use machine learning?" Which answer is strongest?',[
 ['"Yes. First I check whether a model on the device is enough without any learning from customers. If we need to learn from them, then federated, with secure aggregation and a privacy budget, and with their consent."',1,'Right. It begins with the simplest solution and names what each part protects.'],
 ['"No, without data nothing works."',0,'There are ways for exactly this.'],
 ['"We delete the names, then we may take everything."',0,'Without names, people can often still be recognised.'],
 ['"We write it in the small print."',0,'This destroys trust, and it is not a valid consent.']],
 'Which answer respects the wish and still offers a way?','The strongest solution is often the one with the least data. Only then come the more complicated methods.');
};
