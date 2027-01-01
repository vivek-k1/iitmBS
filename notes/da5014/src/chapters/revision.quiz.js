module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{

group('Compute');
num('Copies for the evening','k8s:hpa',[[4,90,60],[3,80,50],[5,95,70]],(n,u,t)=>({
 q:`<p>${n} copies of a service are ${u} per cent busy. The autoscaler aims at ${t} per cent. How many copies does it want?</p>`,a:Math.ceil(n*u/t),
 w:[[n*u/t,'Only whole copies exist. Round up.'],[Math.floor(n*u/t),'Round up, otherwise the target is exceeded.'],[n+1,'It calculates with the ratio and does not add one at a time.']],
 h:'Copies times actual load divided by target load.',s:`<p>$${n}\\times${u}/${t}=${r(n*u/t)}$, rounded up ${Math.ceil(n*u/t)}.</p>`}));
num('Requests under way','serving:measure',[[40,.25],[120,.05],[15,2]],(l,w)=>({
 q:`<p>${l} requests arrive each second, and each takes ${r(w)} seconds. How many are being worked on at the same time on average?</p>`,a:l*w,
 w:[[l/w,'Multiply rate and time.'],[w/l,'Multiply rate and time.']],
 h:'Rate times duration.',s:`<p>$${l}\\times${r(w)}=${r(l*w)}$. This is Little's law. Plan more places than that, because requests do not arrive evenly.</p>`}));
num('Everything green?','drift:many',[[30,.05],[10,.05],[40,.01]],(n,a)=>({
 q:`<p>${n} independent features are tested daily with the limit ${r(a)}. Nothing has moved. How many red features do you expect on average each day?</p>`,a:n*a,
 w:[[1-(1-a)**n,'That is the probability that at least one is red.'],[a,'That is for one feature.']],
 h:'Number times probability.',s:`<p>$${n}\\times${r(a)}=${r(n*a)}$. So a single red feature is no news. Look at size, importance and duration.</p>`}));

group('From data to a tested change');
mcq('The right past','features:idea','For a training row from 1 March, which value of the feature "purchases in 30 days" is correct?',[
 ['The newest value known on 1 March, not older than allowed',1,'Right. That is a point-in-time join.'],
 ['The value of today',0,'It contains the future.'],
 ['The average of all values',0,'It contains the future too.'],
 ['The next value after 1 March, because it is the most exact one',0,'Nobody knew it on that day.']],
 'What did the system know at that moment?','Otherwise the test looks excellent and live operation disappoints. This is called leakage.');
multiq('Going back in time','dvc:two','You want exactly the data of release v2 back. What belongs to it?',[
 ['git checkout v2 brings back the pointer',1],['dvc checkout fetches the matching data',1],['dvc pull, if the files are not on this computer',1],['Training the model again',0],['Deleting the remote storage',0]],
 'Two systems, two steps. And where do the files lie?','Git knows only the pointer. DVC then puts the right files in place, if necessary from the remote storage.');
multiq('A weak workflow','ci:parts','A workflow runs on every push to any branch. On a small hosted machine it trains a large language model with a million documents, writes report.md and ends. There are no tests. What is wrong?',[
 ['The machine is far too small for this training',1],['Every push starts an expensive run',1],['The report is never sent to the pull request',1],['Without tests, this is not really continuous integration',1],['The company server has a different operating system than the runner',0]],
 'Go through event, machine, steps and result.','The runner is its own computer, so the company server does not matter. Better: quick tests on hosted machines, training only when needed on your own runner, and a comment with the report.');
mcq('Expensive training','lifecycle:two','Training costs 2 million dollars and takes a month. Which pattern fits?',[
 ['Deploy model: train once and move the tested file on',1,'Right. Repeating it in each environment would be absurd.'],
 ['Deploy code: train again in each environment',0,'That is the default for cheap training.'],
 ['No staging, straight to production',0,'With such an expensive model, testing is especially important.'],
 ['Train by hand in production',0,'Nobody could trace it afterwards.']],
 'What would have to be repeated?','The code around the model still goes through all environments. Only the weights are not created again.');
mcq('The best of 200','tuning:lucky','You try 200 settings, and the best has 0.93 on the validation data. On the test data it has 0.90. What is the most likely explanation?',[
 ['The best of many was partly lucky',1,'Right. That is what the untouched test set is for.'],
 ['The test data is broken',0,'Possible, but the simple explanation comes first.'],
 ['Drift',0,'Both sets come from the same time.'],
 ['The model has forgotten something',0,'Its weights are the same.']],
 'What happens if you throw 200 coins and take the best series?','Report 0.90. Choosing again after looking at the test set would turn it into a second validation set.');

group('Operation');
mcq('Same number, different news','monitoring:percentiles','The median latency is 80 milliseconds, the 99th percentile 4 seconds. What does it mean?',[
 ['Most are served quickly, one in a hundred waits very long',1,'Right. With many requests a day, these are many people.'],
 ['All wait 4 seconds, some a little more, some a little less',0,'Half are finished after 80 milliseconds.'],
 ['The measurement is wrong',0,'Such a long tail is common.'],
 ['The average is 4 seconds',0,'It is much lower.']],
 'Who is described by the 99th percentile?','Look at traces of exactly these slow requests. Often they share something, such as a cold start or a large input.');
mcq('Restart loop','k8s:probes','A service loads its model for 60 seconds. The liveness probe begins after 10 seconds. The pod is restarted again and again. Why?',[
 ['The probe thinks the program is dead, although it is still loading',1,'Right. Give it time to start, or use a startup probe.'],
 ['Too little traffic',0,'Requests do not matter here.'],
 ['The model is bad and must be trained again',0,'It has not answered a single question yet.'],
 ['The service has no address',0,'That does not lead to restarts.']],
 'Which probe restarts, and when does it ask for the first time?','Readiness would only hold back requests. Liveness kills. That is why it must begin late enough.');
multiq('Security for the management','security:seven','Which topics belong at the top of a list of dangers for models in a bank?',[
 ['Data of unknown origin',1],['Model files that many people may change',1],['An open interface without login and limit',1],['Notebooks with a dark background',0],['Too many tests',0]],
 'Where can somebody get in or change something?','Origin, registry with few rights, and a protected interface. These three close most doors.');
mcq('The same accuracy','fairness:table','A model is 88 per cent right in both groups. Does this prove that it is fair?',[
 ['No. In one group it may miss the good cases, in the other it may let bad ones through',1,'Right. Look at both kinds of errors for each group.'],
 ['Yes, the numbers are equal',0,'The errors behind them can be quite different.'],
 ['Yes, if the column "group" was removed from the training data before the training',0,'Proxies remain, and it says nothing about the errors.'],
 ['No, because fairness cannot be measured',0,'There are several measures. One has to choose.']],
 'What does accuracy hide?','Hit rate and false alarms for each group, with the number of cases. Only then can you judge.');

group('Language models');
mcq('Not suited','llm-build:need','For which task is a large language model the worst choice?',[
 ['Warnings from the vibration values of a truck, 100 times a second',1,'Right. These are numbers, and it has to be fast.'],
 ['Summarising customer letters',0,'This is what it is good at.'],
 ['Explaining a contract, with the contract in the prompt',0,'It fits well, with a check against the source.'],
 ['Sorting free texts by subject',0,'It fits well, perhaps with a small model.']],
 'Language or measured values?','For sensors and tables, small classical models are faster, cheaper and more reliable.');
multiq('Cheaper within a month','llm-prod:levers','The cost of a paid language model rises faster than the income. What helps within a month?',[
 ['Tracing which function uses how many tokens',1],['Removing expensive functions that hardly anybody uses',1],['Storing answers to repeated questions',1],['Training a foundation model of your own',0],['Buying your own graphics cards for the model of the supplier',0]],
 'What works without training, and with the model of somebody else?','You cannot get the weights of a closed model, so your own cards do not help. Measure, remove and store come first.');
multiq('The same everywhere','llm-build:same','What stays the same when a team moves from classical models to language models?',[
 ['Data, model and operation people work together and own the result to the end',1],['There are versions, stages and a way back',1],['Accuracy can be read from one number as before',0],['Prompts play no part',0],['A small ordinary computer is enough for tests',0]],
 'What is about people and habits, and what about technology?','The way of working stays. Testing, cost, security and hardware change.');

group('The whole system');
mcq('Five minutes','revision:example','Events arrive all day. Each must be judged within five minutes. Which structure fits best?',[
 ['Events into Kafka, a stream job asks a model service with several copies',1,'Right. It is fast enough and can grow.'],
 ['A batch job each night',0,'It comes many hours too late.'],
 ['A notebook that somebody starts every five minutes on a strong machine in the office',0,'And at night, and on holiday?'],
 ['A larger graphics card in one single server',0,'If it fails, nothing works any more.']],
 'How fast, how many, and what if one part fails?','The queue holds back peaks, the copies share the work, and the service can be released separately.');
mcq('Two truths','data:cdc','Sales and finance name different revenue figures, and both feed the forecast. What helps most in the long run?',[
 ['One agreed definition as a feature that both use',1,'Right. Define once, use everywhere.'],
 ['A deeper neural network',0,'It learns the contradiction as well.'],
 ['Use both and take the average of the two numbers',0,'The mixture belongs to nobody.'],
 ['Forecast more often',0,'Then you are wrong more often.']],
 'Is the problem in the model or in the data?','The first step is a conversation, not a tool. Then the common definition goes into the feature store or a common table.');

// ---- in the text
mc('gap','A model has 0.94 in the test and 0.81 live, from the very first hour. Which step of the way do you suspect?',[
 ['Features: skew or leakage',1,'Right. The world has not had time to move yet.'],
 ['Renewing: drift',0,'Drift needs time.'],
 ['Release: too few copies',0,'This makes it slow, not wrong.'],
 ['Watching: too few metrics',0,'They showed the problem and did not cause it.']],
 'What is different from the first hour on?','Compute the same rows once the training way and once the live way, and compare them column by column.');
nm('scatter',[[.9,100],[.8,64],[.5,400]],(p,n)=>({
 q:`<p>A share of ${r(p)} was measured with ${n} cases. How large is its typical scatter?</p>`,a:Math.sqrt(p*(1-p)/n),tol:.0015,
 w:[[p*(1-p)/n,'Take the square root as well.'],[Math.sqrt(p*(1-p)),'Divide by the number of cases first.'],[p/Math.sqrt(n),'Inside stands p times (1 minus p).']],
 h:'Root of p times (1 minus p) divided by n.',s:`<p>$\\sqrt{${r(p)}\\times${r(1-p)}/${n}}=${r(Math.sqrt(p*(1-p)/n))}$. Differences smaller than about twice this can easily be chance.</p>`}));
mc('mode','A shop wants to send every customer three suggestions by email on Monday morning. What do you take?',[
 ['A batch job on Sunday night',1,'Right. Nobody waits, and it can be repeated if something fails.'],
 ['A real-time API with ten copies',0,'For whom should it be ready at every second?'],
 ['A stream with Kafka',0,'There are no events that must be judged at once.'],
 ['Federated learning',0,'The shop already has the data.']],
 'Who is waiting for the answer?','Always take the simplest way that is fast enough.');
mc('back1','The latest commit on main is public and faulty. Which command is right?',[
 ['git revert',1,'Right. A new commit takes it back, and everybody can follow.'],
 ['git reset --hard and a forced push',0,'You would change the history of all the others.'],
 ['git stash',0,'It puts aside work that is not committed.'],
 ['git fetch',0,'It only gets news.']],
 'Have others already fetched the commit?','For shared history: go forward, not backward. For a model, the label in the registry jumps back as well.');
mc('order1','Users complain about nonsense since this morning. You see a new release at 08:00 and a drift alarm at 08:05. What is the best order?',[
 ['Go back to the old version, then examine, then report and add a test',1,'Right. The alarm is probably a consequence of the release.'],
 ['Retrain, then wait',0,'It takes long, and the cause may be a mistake in the code.'],
 ['Examine first until the cause is certain, then decide what to do',0,'Meanwhile the users keep getting nonsense.'],
 ['Switch off the drift alarm',0,'It has just done its work.']],
 'What stops the damage fastest?','If the old version is healthy too, the case is solved for the users. The search can then be done in peace.');
mc('lesson','In an interview you mention Knight Capital. Which sentence shows best that you have understood it?',[
 ['"I check automatically that every server runs the same version, and can go back in minutes."',1,'Right. A lesson that you apply yourself.'],
 ['"They lost a lot of money."',0,'This is true, but where is the lesson?'],
 ['"With machine learning it would not have happened." And then you explain a model of your own.',0,'It had nothing to do with the kind of model.'],
 ['"One should never release software."',0,'Rare, large releases are even more dangerous.']],
 'Which sentence is about your own work?','Case, cause, consequence for you. Three sentences are enough.');
mc('names','A program runs for 20 seconds each hour. Prometheus visits every 30 seconds and often finds nobody. What fits?',[
 ['The program pushes its numbers to a station that Prometheus visits',1,'Right. The Pushgateway keeps the last numbers until Prometheus comes.'],
 ['The program draws its own picture in Grafana',0,'Grafana draws numbers that others have stored.'],
 ['Jaeger follows the program',0,'Jaeger shows the way of single requests, not regular numbers.'],
 ['The program runs inside cAdvisor',0,'cAdvisor only reports what containers use.']],
 'Who visits whom, and who has already gone?','<p>Prometheus asks. Whoever is gone before the visit must leave the numbers somewhere.</p>');
};
