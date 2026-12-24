module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{

group('Compute');
num('Champion and challenger traffic','compare',[[0.2,5000,3],[0.1,8000,2],[0.25,1200,4]],(s,R,d)=>({
 q:`<p>A service gets ${R} requests a day. The challenger receives ${r(s*100)} per cent of them for ${d} days. How many requests does the challenger score?</p>`,a:s*R*d,
 w:[[s*R,'That is one day. Multiply by the number of days.'],[(1-s)*R*d,'That is the champion\'s share.'],[R*d,'That is all requests, champion and challenger together.']],
 h:'Share times requests per day times days.',s:`<p>$${s}\\times${R}\\times${d}=${r(s*R*d)}$ requests.</p>`}));

num('Length of a comparison','split',[[6000,200],[6000,500],[9000,300]],(n,d)=>({
 q:`<p>A fair comparison needs ${n} requests for the challenger. It receives ${d} a day. How many days must the test run?</p>`,a:n/d,
 w:[[2*n/d,'Only the challenger is the bottleneck here. The champion gets the larger share.'],[n*d,'Divide, do not multiply.']],
 h:'Requests needed divided by requests per day.',s:`<p>$${n}/${d}=${r(n/d)}$ days. A small traffic share is safe for users but makes the test slow.</p>`}));

group('Understand');
mcq('DevOps and MLOps','loop','Which step of the data science life cycle does not need MLOps, so that ordinary DevOps practice is enough?',[
 ['Feature engineering',1,'Right. It is pipeline code, versioned and tested like any other code.'],
 ['Bias detection',0,'Bias is a property of a learned model. Only MLOps monitors it.'],
 ['Model training and selection',0,'Training and choosing among experiments is the heart of MLOps.'],
 ['Champion and challenger evaluation',0,'Comparing model versions on live traffic is an MLOps experiment.'],
 ['Label drift detection',0,'Drift is about data a model learned from, so it is MLOps.']],
 'Which step is plain code that does not depend on a learned model?','Feature engineering is data and pipeline code. The other steps exist only because a learned model is involved.');
multiq('What MLOps manages','define','Which of these does MLOps manage?',[
 ['ML models',1],['Data-engineering code',1],['Kubernetes configuration files',1],['Only small data, since big data cannot be versioned',0],['Only the architecture of a large language model, not the model itself',0]],
 'The definition names models, their code and their data. Configuration is code too.','Models, the code around them and the data they rely on are all in scope, at any size. Infrastructure configuration is versioned code. A large language model is a model like any other.');
mcq('Monitoring','compare','What does MLOps monitor that DevOps usually does not?',[
 ['Accuracy, data drift, bias and explainability',1,'Right. These exist only for learned systems.'],
 ['Uptime and logs',0,'DevOps already monitors these.'],
 ['Build times',0,'That is a software delivery metric.'],
 ['Disk usage',0,'Infrastructure monitoring belongs to DevOps.']],
 'Think of what can go wrong with a model that is up and running fine.','A model can be up, fast and wrong. Accuracy, drift, bias and explainability are the extra signals.');
mcq('Traceability','trace','A regulator asks a bank why a loan was rejected eight months ago. What must the bank be able to show?',[
 ['The input data, the model version and the code and parameters that ran then',1,'Right. All of it must be traced to that one decision.'],
 ['The current model and its accuracy on today\'s test set',0,'Today\'s model may not be the one that decided.'],
 ['The Jupyter notebook the data scientist used',0,'A notebook is not a reliable record of what ran in production.'],
 ['Only the final decision, accepted or rejected',0,'A decision without its inputs and model cannot be explained.']],
 'What would you need to rerun that exact decision?','The bank must trace the decision to its data inputs, the model version and the code and parameters that ran at that time.');
mcq('Deployment','deploy','A credit model approves instalment loans while a shopper waits at the counter of a phone shop. How must it run?',[
 ['In real time, answering within seconds',1,'Right. The shopper will not wait a day.'],
 ['As a nightly batch job',0,'That suits a home loan, which takes days anyway.'],
 ['Only on a data scientist\'s laptop',0,'That is not a production deployment.'],
 ['Retrained for every request',0,'Retraining is far too slow and not needed.']],
 'How long will the customer wait?','The same kind of model can run in real time for a phone at the counter and in a batch for a home loan. The use case decides.');
multiq('Human decisions','practice','In the life cycle of a production model, which steps keep a person in the loop?',[
 ['The final choice of the model',1],['The decision to retrain and publish a challenger',1],['Promoting the challenger to champion',1],['Recording the outputs of scoring',0],['Publishing the model as an API',0]],
 'Three decisions are kept for people. The rest can be automated.','A person chooses the model, decides to retrain and approves the promotion. Publishing and recording are automated.');
mcq('Quantisation','areas','Is quantising a large language model to make it cheaper to serve part of MLOps?',[
 ['Yes, it is an inference optimisation under deployment and monitoring',1,'Right. Choosing, testing and versioning the smaller model is operations work.'],
 ['No, it is model research only',0,'It changes how a model is served and must be tested and versioned.'],
 ['No, MLOps does not cover language models',0,'MLOps covers every kind of model.'],
 ['Only if the model is retrained afterwards',0,'Quantisation usually needs no retraining.']],
 'Where does making inference cheaper and faster sit in the six areas?','Quantisation trades a little accuracy for less memory and faster inference. It sits in deployment and optimisation, and the quantised model is a new version to track.');

group('Real situations');
mcq('Drift alert','oncall','A drift alert fires at 14:10. One input field is suddenly empty in 38 per cent of requests. The team that owns this field released at 14:05. What do you do first?',[
 ['Tell the owning team and serve a fallback value or the last good feature',1,'Right. The data is broken, so repair the data.'],
 ['Retrain the model on the newest data',0,'That teaches the model from broken data.'],
 ['Roll back the model',0,'The model did not change. The old version would read the same empty field.'],
 ['Raise the number of replicas',0,'Load is not the problem.']],
 'What changed five minutes before the alert?','The field broke upstream. A fallback protects users while the owners repair it. Retraining or changing the model would not bring the field back.');
mcq('Fraud model in a shopping season','fico','During a festival sale your fraud model flags three times as many payments. Confirmed fraud has not risen, and nothing was released. What is the best first step?',[
 ['Raise the decision threshold for now and watch confirmed fraud',1,'Right. It is quick, can be undone, and gives time to retrain.'],
 ['Switch the fraud model off',0,'Then real fraud passes unchecked.'],
 ['Do nothing, since no code has changed',0,'Honest customers are being refused right now.'],
 ['Promote a new model today without a comparison',0,'An untested model is a second risk on top of the first.']],
 'Which action helps today and can be reversed tomorrow?','The inputs moved because people shop differently. A temporary threshold limits the harm, as FICO did in 2020. Retraining follows, with a proper comparison.');
multiq('Knight Capital','knight','Which measures would have made the Knight Capital loss less likely?',[
 ['An automated rollout that treats all servers the same',1],['A check that every server runs the same version',1],['Alerts that reach a person who must act',1],['A more accurate prediction model',0],['Retraining every night',0]],
 'Was there a model in this story?','One of eight servers kept old code, nobody checked, and 97 automatic emails that named the error went unread. These are failures of deployment and alerting, not of a model.');
mcq('Buying a model','sepsis','A vendor offers a model with excellent results at other hospitals. What should your hospital do before using it on patients?',[
 ['Test it on its own past patients and choose the alarm threshold from that',1,'Right. Performance does not travel by itself.'],
 ['Trust it, since hundreds of hospitals already use it',0,'So was the sepsis model. Wide use is not evidence.'],
 ['Reject every model it did not build itself',0,'A bought model can be fine if it is tested.'],
 ['Ask the vendor for a higher accuracy figure',0,'That figure would still describe other patients.']],
 'Whose patients were in the vendor\'s test?','The same sepsis model caught 33 per cent of cases in one health system and 86 per cent in another, where the alarm threshold was also lower. Only a test on your own data tells you which you will get.');

// ---- in the text
nm('sepsis',[[1000,.07,.33,.83],[1000,.07,.86,.81],[1000,.02,.33,.83]],(N,p,se,sp)=>{const tp=N*p*se,fp=N*(1-p)*(1-sp);return{
 q:`<p>A ward has ${N} patients, and ${r(p*100)} per cent develop sepsis. The model catches ${r(se*100)} per cent of the sick. Of the healthy, ${r((1-sp)*100)} per cent get a false alarm. What share of all alarms is right? Give a number between 0 and 1.</p>`,a:tp/(tp+fp),
 w:[[se,'That is the share of sick patients who are caught, not the share of alarms that are right.'],[p,'That is how common sepsis is.'],[fp/(tp+fp),'That is the share of false alarms.']],
 h:'Count the right alarms and the false alarms separately.',s:`<p>Right alarms: ${r(N*p)} sick patients times $${r(se)}$ gives $${r(tp,1)}$. False alarms: ${r(N*(1-p))} healthy patients times $${r(1-sp)}$ gives $${r(fp,1)}$. So the share is $${r(tp,1)}/(${r(tp,1)}+${r(fp,1)})\\approx${r(tp/(tp+fp),2)}$. When a disease is rare, most alarms are false even if few healthy patients trigger one.</p>`}});
mc('first','An interviewer says: "Your recommendation model got worse overnight. What do you do?" Which opening is strongest?',[
 ['"Who is affected, which version is serving, and what changed since yesterday?"',1,'Right. It sets the size of the problem and starts the diagnosis.'],
 ['"I would retrain it with more data."',0,'You do not know the cause yet. It may be a release or a broken field.'],
 ['"I would try a bigger model."',0,'The same model was fine yesterday.'],
 ['"I would check the paper it is based on."',0,'Nothing in the method changed overnight.']],
 'Which answer would still be right whatever the cause turns out to be?','A sudden change points to a release, a data problem or an event. Impact, version and recent changes come first. The action follows from the cause.');
mc('pains','A team ships one large bundle containing the code, the model and every library. Another team ships the code and a container definition, and the model file separately. What does the second approach make easier?',[
 ['Updating the model without rebuilding the environment',1,'Right. Environment and model change independently.'],
 ['Avoiding version control',0,'Both approaches still need versions.'],
 ['Running without any dependencies',0,'The dependencies are still there, in the container.'],
 ['Making the model more accurate',0,'Packaging does not change accuracy.']],
 'What can change without touching the other part?','With the environment separate, a new model version can be placed into the same verified environment.');
mc('compare','Which artifact does DevOps usually not version, while MLOps must?',[
 ['The training data',1,'Right. A model depends on the exact data it learned from.'],
 ['The source code',0,'Both version code.'],
 ['Infrastructure scripts',0,'DevOps versions these as infrastructure as code.'],
 ['Release binaries',0,'DevOps already versions builds.']],
 'Which ingredient of a model is not code?','Data, models, hyperparameters and experiments are the extra artifacts.');
multi('deploy','Which belong to the three key steps of the MLOps workflow?',[
 ['Tracking model runs with data, parameters and results',1],['Packaging ML code for different environments',1],['Managing model artifacts and their deployment',1],['Writing the model in a faster language',0]],
 'Track, package, manage.','Tracking runs, packaging code and managing artifacts are the three steps.');
mc('loop','A model is in production. After monitoring flags drift, what happens to the newly trained model?',[
 ['It is published as a challenger and compared with the champion',1,'Right. It must earn its promotion.'],
 ['It replaces the champion at once',0,'Promotion comes after evidence and a human decision.'],
 ['It is deleted if accuracy is above 90 per cent',0,'There is no such rule.'],
 ['It is used only for batch scoring',0,'Its role does not depend on batch or online.']],
 'Does a new model go straight to production?','A retrained model starts as a challenger. Only after a comparison and a person\'s approval does it become the champion, and the old one is kept as a previous version.');
};
