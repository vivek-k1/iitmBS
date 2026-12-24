module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{

group('Compute');
num('Cost of the two patterns','choose',[[40,12,3],[500,4,3],[8000,2,3]],(c,n,e)=>({
 q:`<p>One training costs ${c} euros. With deploy code, each of ${n} releases a year trains once in each of ${e} environments. With deploy model it trains once per release. How many euros a year does deploy code cost more?</p>`,a:c*n*e-c*n,
 w:[[c*n*e,'That is the full cost of deploy code. Subtract the other pattern.'],[c*n,'That is the cost of deploy model.'],[c*(e-1),'That is the difference for a single release.']],
 h:'Compute both costs, then subtract.',s:`<p>Deploy code: $${c}\\times${n}\\times${e}=${c*n*e}$. Deploy model: $${c}\\times${n}=${c*n}$. The difference is ${c*n*(e-1)} euros. ${c*n*(e-1)<5000?'That is little compared with the manual work it saves.':'For such sums it is worth thinking about a smaller training in staging.'} In practice development and staging often train on a sample, which makes the difference smaller.</p>`}));
num('Runs in a grid','run',[[2,4,3],[3,5,2],[4,3,3]],(a,b,c)=>({
 q:`<p>You try every combination of ${a} criteria, ${b} depths and ${c} leaf sizes, and each combination with 5 random seeds. How many runs does the experiment contain?</p>`,a:a*b*c*5,
 w:[[a*b*c,'Each combination runs with 5 seeds.'],[(a+b+c)*5,'Combinations are multiplied, not added.']],
 h:'Multiply the numbers of choices.',s:`<p>$${a}\\times${b}\\times${c}\\times5=${a*b*c*5}$ runs. Nobody keeps that many results in the head. This is what tracking is for.</p>`}));

group('Understand');
multiq('Three environments','three','Which statements describe the environments correctly?',[
 ['Development allows quick changes and has looser rules',1],['Staging imitates production, also in its load',1],['Production is the best place for first experiments',0],['Staging needs no tests, because development has some',0]],
 'Where does an error cost least?','Errors should be found where they are cheap. Staging exists to show those that appear only under realistic conditions.');
mcq('What travels?','two','In the pattern deploy code, what moves from development to production?',[
 ['The training code, and production trains its own model',1,'Right. The model is born where it is used.'],
 ['The trained model file',0,'That is the other pattern.'],
 ['The production data',0,'The data stays in production.'],
 ['The notebook with its outputs',0,'Notebooks are for trying. Tested code moves on.']],
 'The name says it.','Code is reviewed, tested and moved. Each environment runs it on its own data.');
multiq('Weak points of moving the model','two','What are disadvantages of the pattern deploy model?',[
 ['New training has to be started and moved by hand',1],['Development needs access to production data',1],['It is harder to repeat the training',1],['It needs more training runs than deploy code',0],['It cannot be used for large models',0]],
 'Where does training happen?','Training happens in development, so the real data has to come there, and automatic training in production is missing. It needs fewer training runs, which is why it suits large models.');
mcq('Four parts of MLflow','parts','You want to compare the accuracy of 60 runs with their settings. Which part of MLflow do you need?',[
 ['Tracking',1,'Right. It stores parameters and metrics of each run.'],
 ['Projects',0,'They describe how code is run again.'],
 ['Models',0,'That is the format in which a model is saved.'],
 ['The Model Registry',0,'It manages versions of chosen models, not all tries.']],
 'Which part is the lab book?','Tracking records every run. The registry begins where a run has won.');
multiq('From run to release','parts','You want to package the code of a run so that others can repeat it, save the model in a standard format, and control which version goes live. Which parts of MLflow do you need?',[
 ['Projects',1],['Models',1],['The Model Registry',1],['A separate MLflow server for each user',0]],
 'Three wishes, three parts.','Projects package code and environment, Models define the format, and the registry manages versions. One shared server is better than many.');
mcq('Metric or parameter?','run','Which of these is a metric?',[
 ['The loss after each epoch',1,'Right. It is measured, and it can change during the run.'],
 ['The learning rate',0,'You set it, so it is a parameter.'],
 ['The number of layers',0,'You set it as well.'],
 ['The plot of the confusion matrix',0,'A file is an artifact.']],
 'Set or measured?','Parameters go in, metrics come out, and files are artifacts.');
mcq('Aliases','alias','Why should a service load <code>models:/churn@champion</code> and not <code>models:/churn/7</code>?',[
 ['A new release then needs no change in the service',1,'Right. Only the label moves.'],
 ['Version numbers are deleted after a week',0,'They stay.'],
 ['The alias makes predictions faster',0,'It is only a name.'],
 ['MLflow cannot load a version by its number',0,'It can. It is useful when you want to look at an old model.']],
 'What would you have to change for version 8?','The alias separates the decision which model is live from the code that uses it.');

group('Real situations');
mcq('The audit','law','A bank must show, for any loan decision of the last five years, which model made it and how that model was trained. What helps most?',[
 ['Store the model version with every prediction, and in every run the commit and the data version',1,'Right. The chain from the decision to the data is complete.'],
 ['Keep the newest model very accurate',0,'Accuracy does not explain an old decision.'],
 ['Save all notebooks in a shared folder',0,'They do not say which one made the model.'],
 ['Train the model again when somebody asks',0,'A new training gives a different model on different data.']],
 'Start from the decision and walk back.','Every step back needs a stored link: prediction, version, run, commit, data.');
mcq('A large model with sensitive approval','choose','A hospital buys a model that a public authority has tested and approved. Which pattern fits?',[
 ['Deploy model, because exactly the approved file must run',1,'Right. A newly trained model would not be the approved one.'],
 ['Deploy code, so that each hospital trains it again',0,'Then each hospital would run a model that nobody approved.'],
 ['Neither, models cannot be used in hospitals',0,'They are in use there, with approval.'],
 ['Train it in staging and approve it later',0,'Approval comes before use.']],
 'What exactly was approved?','If the file itself is approved, the file has to move unchanged. A fingerprint such as a hash proves that it is the same.');
multiq('A flattering chatbot','gpt4o','A new chatbot has better numbers in every evaluation. Two experienced testers say that it feels wrong, but they cannot say why. What is sensible?',[
 ['Stop the release and look for a way to measure the feeling',1],['Release it to a small group first and read real conversations',1],['Keep the old version ready to return',1],['Ignore the testers, because only numbers count',0]],
 'What do your evaluations not measure?','An evaluation finds only what it asks for. Human doubt is a hint that a question is missing. Stopping, or a small release with a prepared way back, limits the damage.');
mcq('Back to the old model','alias','You move the alias champion back to version 7, but the service still gives the answers of version 8. Why?',[
 ['The service loaded the model at its start and still has version 8 in memory',1,'Right. It must load the model again.'],
 ['An alias can be moved only once',0,'It can be moved as often as you like.'],
 ['Version 7 was deleted when version 8 went live',0,'Old versions stay in the registry.'],
 ['The accuracy of version 7 is too low',0,'The registry does not judge that.']],
 'When does a service read the model?','Moving the label changes what will be loaded next. A restart or a regular check for a new version brings it into the running service.');
mcq('A useful model from the internet','hub','You find a promising model file in pickle format from an unknown author. What do you do?',[
 ['Do not open it. Look for a known publisher or a format such as safetensors',1,'Right. Opening a pickle file can already run code.'],
 ['Open it on your work computer, because loading only reads numbers',0,'Loading a pickle file can run any program.'],
 ['Rename it to .safetensors',0,'A new name does not change the content.'],
 ['Load it on the production server, which has a firewall',0,'There it could do the most harm.']],
 'What may happen while the file is loading?','Pickle can hold instructions, not only numbers. Origin and format matter more than the promised accuracy.');

// ---- in the text
mc('lost','Three months after a training you must build exactly the same model again. You have the code and the settings. What else do you need?',[
 ['The version of the data, the random seed and the versions of the packages',1,'Right. All of them influence the result.'],
 ['A faster computer',0,'Speed does not change what is learned.'],
 ['The accuracy of the old model',0,'You need it to compare, not to build.'],
 ['The e-mail in which you reported the result',0,'It does not contain the data.']],
 'What can change the result although the code is the same?','Code, data, settings, randomness and environment together determine a model. A tracking tool stores them at the moment of training.');
mc('pattern','A weather service trains a small model every night. The training data may be read only in production. Which pattern fits?',[
 ['Deploy code',1,'Right. Training is frequent and cheap, and the data stays where it is.'],
 ['Deploy model',0,'Then somebody would have to train and move a file every night, and development would need the data.'],
 ['Both are equally good',0,'Look at the frequency and at the access to the data.'],
 ['No environments are needed for small models',0,'Small models can be wrong too.']],
 'How often is it trained, and where is the data?','Automatic training next to the protected data is the strength of deploy code.');
mc('signature','A client sends the columns of a request with one column missing. The model was saved with a signature. What happens with MLflow?',[
 ['The request is refused with an error that names the problem',1,'Right. An error is better than a wrong answer.'],
 ['MLflow fills the column with zeros',0,'It does not invent values.'],
 ['The model gives a less certain answer',0,'It is not even asked.'],
 ['Nothing, a signature is only documentation',0,'MLflow checks it before each prediction.']],
 'What is a contract good for?','The signature lists names and types. A missing column breaks the contract, so the request fails early and visibly.');
nm('rollback',[[1200,.03,.01,45],[300,.08,.02,120],[5000,.015,.005,30]],(n,b,g,t)=>({
 q:`<p>A service answers ${n} requests a minute. The new version is wrong in ${r(b*100)} per cent of the cases, the old one in ${r(g*100)} per cent. You need ${t} minutes to go back. How many additional wrong answers does this cause?</p>`,a:n*t*(b-g),
 w:[[n*t*b,'Some of these would have been wrong with the old version too.'],[n*(b-g),'That is one minute.']],
 h:'Only the difference between the two versions counts.',s:`<p>$${n}\\times${t}\\times(${r(b)}-${r(g)})=${r(n*t*(b-g))}$. If moving a label takes one minute, it is only ${r(n*(b-g))}.</p>`}));
mc('chain','You know that version 12 is live. How do you find the data it was trained on?',[
 ['Version 12 belongs to a run, the run stores the commit, and the commit holds the pointer to the data',1,'Right. Each tool knows the next step.'],
 ['By looking at the newest file in the data folder',0,'It has probably changed since.'],
 ['By asking the model',0,'A model does not store its training rows in a readable way.'],
 ['By training with several data versions until the accuracy matches',0,'That is guessing.']],
 'Go backwards, one tool after the other.','Registry, tracking, Git, DVC: four stored links lead from the live model to its data.');
nm('cost',[[30.84,16000],[7,16000],[1.46,8000]],(h,g)=>({
 q:`<p>A training needs ${h} million hours of graphics card time. It runs on ${g} cards at the same time, all the time. How many days does it take?</p>`,a:h*1e6/g/24,tol:.06,
 w:[[h*1e6/g,'These are hours. Convert them to days.'],[h*1e6/24,'That is the time on a single card.']],
 h:'Divide by the number of cards, then by 24.',s:`<p>$${h}\\times10^6/${g}\\approx${r(h*1e6/g,1)}$ hours, which is about ${r(h*1e6/g/24,1)} days. Nobody wants to pay for that three times. So the model moves, not the training.</p>`}));
mc('first','An interviewer asks: "How do you manage the models of a team?" Which answer is strongest?',[
 ['"Every run is tracked with its code and data version, the winners go into a registry, and the service loads the one with the alias champion."',1,'Right. It covers the experiments, the versions and the release.'],
 ['"We put the date into the file name."',0,'A date says nothing about data, settings or approval.'],
 ['"The best model is on my computer."',0,'Then the team depends on one computer.'],
 ['"We always use the newest model."',0,'The newest is not always the best, and you need a way back.']],
 'Which answer also tells you how to go back?','Tracking, registry and alias answer three questions: how was it made, which versions exist, and which one is live.');
};
