module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const hm=h=>`${String(Math.floor(h)).padStart(2,'0')}:${h%1?'30':'00'}`;

group('Compute');
num('Two ways to average','skew',[[[400,300,350],10],[[250,500],8],[[600,450,300,450],12]],(v,n)=>{const s=v.reduce((a,b)=>a+b,0);return{
 q:`<p>In the last ${n} days a customer ordered on ${v.length} days and spent ${v.join(', ')}. Training uses the average over days with an order. Serving divides by all ${n} days. How large is the difference between the two values?</p>`,a:s/v.length-s/n,tol:.06,
 w:[[s/v.length,'That is the training value. Subtract the serving value.'],[s/n,'That is the serving value. Subtract it from the training value.']],
 h:'Compute both averages, then subtract.',s:`<p>The sum is ${s}. Training: $${s}/${v.length}=${r(s/v.length,1)}$. Serving: $${s}/${n}\\approx${r(s/n,1)}$. The difference is about ${r(s/v.length-s/n,1)}, although both are called average daily spend.</p>`}});
num('Too old or not','idea',[[[[8,14],[10,17],[15,20]],12.5,3],[[[6,3],[9,5],[12,8]],11.5,4],[[[7,21],[11,25],[18,30]],16,6]],(F,t,ttl)=>{const k=F.filter(([h])=>h<=t&&t-h<=ttl).at(-1)[1];return{
 q:`<p>A feature has the value ${F.map(([h,v])=>`${v} from ${hm(h)}`).join(', ')}. An event happens at ${hm(t)}, and the time to live is ${ttl} hours. Which value does a point-in-time join return?</p>`,a:k,
 w:[[F.at(-1)[1],'That row was written after the event.'],[F[0][1],'There is a newer row that is still before the event.']],
 h:'First remove all rows after the event, then take the newest.',s:`<p>The row from ${hm(F.at(-1)[0])} lies after the event. The newest one before it is from ${hm(F.filter(([h])=>h<=t).at(-1)[0])}, which is ${r(t-F.filter(([h])=>h<=t).at(-1)[0])} hours old and within the limit. So the value is ${k}.</p>`}});

group('Understand');
mcq('The registry','concepts','What is the job of the registry in Feast?',[
 ['It holds the definitions of entities, feature views and sources',1,'Right. It is the catalogue that everybody shares.'],
 ['It holds the feature values for live requests',0,'That is the online store.'],
 ['It holds trained models',0,'That is a model registry, a different system.'],
 ['It computes the features',0,'Transformations usually happen outside Feast.']],
 'What does feast apply write?','feast apply stores the definitions. Values are in the offline and online stores.');
mcq('Different clocks','idea','Orders are aggregated every hour, weather every 15 minutes. You need both as features for one model. What do you do?',[
 ['Two feature views, joined point in time for each event',1,'Right. Each feature keeps its own rhythm.'],
 ['Round all timestamps to full hours',0,'You lose detail, and a rounded time can lie in the future.'],
 ['Use only the hourly data',0,'You throw away information without need.'],
 ['Join on equal timestamps',0,'Events almost never happen at exactly the time of a row.']],
 'Does the join need equal timestamps?','The join looks for the newest row at or before the event, separately in each view. Different intervals are no problem.');
multiq('Ways into the store','mat','Which statements about filling the online store are true?',[
 ['Values from tables are copied by a scheduled job',1],['Events from a stream are pushed when they arrive',1],['Writing the same event twice should not change the result',1],['Changes in the source table appear online immediately',0],['The online store keeps the full history',0]],
 'Who moves the data?','Batch sources are materialised on demand, streams are pushed. The online store holds the latest value per entity only.');
mcq('Empty after the job','mat','You run the materialisation and it reports success, but online values are empty. The data is from last week, and the job covered the last two hours. What is wrong?',[
 ['The time window does not contain the timestamps of the data',1,'Right. The job had nothing to copy.'],
 ['The online store is too slow',0,'Slow would mean late, not empty.'],
 ['The model must be trained again',0,'The model is not involved.'],
 ['The feature view has too many columns',0,'That does not empty the values.']],
 'Which rows did the job look at?','The job copies rows inside its window. Give it a start time before the oldest row that you need.');
mcq('Star of tables','star','A shop has an event table PurchaseEvent and the tables Customer, Product and Channel. How do you model this in Feast?',[
 ['Aggregate the events into a feature view and make the three tables entities',1,'Right. Things become entities, summed events become features.'],
 ['Make PurchaseEvent an entity and the three tables features',0,'It is the other way round.'],
 ['Load all four tables unchanged as feature views',0,'Single events are not features.'],
 ['Join everything into one table without a timestamp',0,'Without time, no correct join with past events is possible.']],
 'Which tables hold things, and which one holds events?','Dimensions are the entities with their keys. Facts are aggregated over time windows, and the result is the feature view.');
mcq('Two forecasts of revenue','agree','Sales and finance forecast revenue, and their numbers never match because they define revenue differently. What helps most?',[
 ['Agree on one definition and serve it to both from the feature store',1,'Right. The disagreement is about meaning.'],
 ['Train a deeper network on both sources',0,'It would learn from two targets that contradict each other.'],
 ['Take the average of both forecasts',0,'The average of two definitions is a third one that nobody uses.'],
 ['Retrain both models every night',0,'Fresh models of different things still differ.']],
 'Is the problem the model or the word?','A common definition gives one source of truth. After that a simple model may already be enough.');
multiq('Forgetting a person','lineage','A user has the right to have his data deleted. What must you do in the feature store?',[
 ['Delete his key from the offline store',1],['Delete his key from the online store',1],['Keep values no longer than the policy allows',1],['Rename the feature view',0]],
 'Where are copies of his values?','Values exist in both stores. A time to live that follows the policy keeps new ones from staying too long, but it does not replace the deletion.');
mcq('Search in documents','vdb','A support assistant must find manual pages that match a question in meaning. Which store does this?',[
 ['A vector database',1,'Right. It compares embeddings.'],
 ['An online feature store',0,'It looks up values by a known key.'],
 ['A registry of features',0,'It lists definitions.'],
 ['A data mart',0,'It serves reports of one team.']],
 'Is there a key to look up?','A question has no key. The search needs similarity, so the texts are stored as embeddings.');

group('Real situations');
mcq('Good test, bad start','skew','A new model was excellent in the test. In production it is bad from the first hour. The users are the same as before. What do you check first?',[
 ['Whether live features equal the offline features for the same rows',1,'Right. Bad from the first hour points to skew.'],
 ['Whether the world has changed since yesterday',0,'Drift usually needs time.'],
 ['Whether the model needs more layers',0,'The same model was excellent with the offline values.'],
 ['Whether to collect a year of new data',0,'First find out whether the old data reaches the model correctly.']],
 'What differs between the test and production if the users do not?','Log the live inputs, compute the same rows offline and compare them. A difference shows you the feature that is computed in two ways.');
mcq('A feature that knows the answer','leak','A model predicts whether a patient has an infection. Its strongest feature is "antibiotic given". What is the danger?',[
 ['The antibiotic is given because a doctor already suspects the infection',1,'Right. At the time when the warning is useful, the value is still empty.'],
 ['Antibiotics are rare, so the feature is weak',0,'It is the strongest feature here.'],
 ['The feature is not a number',0,'Yes and no can be coded easily.'],
 ['There is no danger, since the test result is good',0,'That is the trap. The test contains the treatment too.']],
 'What came first, the suspicion or the prediction?','The feature is a consequence of what you want to predict. Use only values that exist before anyone suspects something.');
mcq('Slow every morning','mat','Each morning at 6:00 the lookup of features becomes slow for half an hour. At 6:00 a job writes all features again. What helps?',[
 ['Write only changed values and spread the work over time',1,'Right. The store then has capacity for reading.'],
 ['Train a smaller model',0,'The slow part is the lookup.'],
 ['Switch the job off',0,'Then the values become old.'],
 ['Set the time to live to one minute',0,'Then almost all values are empty.']],
 'Who else uses the store at 6:00?','The bulk write competes with live reads. An incremental job writes less, and frequent keys can be loaded into a cache before users arrive.');

// ---- in the text
multi('pains','Which of these problems does a feature store address?',[
 ['Training and serving compute a feature differently',1],['Three teams build the same feature three times',1],['Nobody knows how a value was computed two years ago',1],['The model has too few layers',0],['The labels are wrong',0]],
 'Think of skew, duplication and lineage.','A feature store gives one definition, a catalogue and a history. It does not repair a weak model or wrong labels.');
mc('need','Which team gains most from a feature store?',[
 ['Four teams that share customer features, two of them with live models',1,'Right. Reuse and live serving both matter here.'],
 ['One student with a dataset and a notebook',0,'There is nothing to share and nothing to serve.'],
 ['A team of two with one model that runs once a month',0,'A shared function is enough.'],
 ['A team that sends plain text to a hosted language model',0,'There are hardly any features to store.']],
 'Where are features needed twice?','The benefit grows with the number of teams and with live use. For small batch projects the extra system costs more than it brings.');
nm('pit',[[[[9,3],[10,5],[11,6]],10.5,2],[[[6,12],[8,15],[13,19]],12.5,6],[[[14,2],[16,7],[17,9]],16.5,4]],(F,t,ttl)=>{const g=F.filter(([h])=>h<=t).at(-1);return{
 q:`<p>A driver's row for trips today was written at ${F.map(([h,v])=>`${hm(h)} (value ${v})`).join(', ')}. A trip starts at ${hm(t)}. The time to live is ${ttl} hours. Which value belongs into the training example?</p>`,a:g[1],
 w:[[F.at(-1)[1],'That row did not exist yet when the trip started.'],[F[0][1],'A newer row was already there.']],
 h:'Which rows existed at the start of the trip?',s:`<p>At ${hm(t)} the newest existing row was the one from ${hm(g[0])}, with the value ${g[1]}. It is ${r(t-g[0])} hours old, which the time to live allows.</p>`}});
nm('fresh',[[6,.5],[24,2],[1,.25]],(T,d)=>({
 q:`<p>A job copies the latest values into the online store every ${T} ${T===1?'hour':'hours'}. It reads the source at its start and needs ${r(d)} hours until the values are online. How old, in hours, can an online value be at worst?</p>`,a:T+d,
 w:[[T,'The new values arrive only when the next run has finished.'],[T/2,'That is a typical age, without the run time. The question asks for the worst case.'],[T-d,'The run time makes values older, not younger.']],
 h:'Take the moment just before the next run finishes.',s:`<p>A run reads the source at its start. Its values stay online until the next run is finished, which is $${T}+${r(d)}=${r(T+d)}$ hours later. If the model needs fresher values, run the job more often or push events from a stream.</p>`}));
nm('memory',[[20,150,8],[5,400,8],[50,60,8]],(E,f,b)=>({
 q:`<p>An online store keeps ${f} features of ${b} bytes for each of ${E} million users in memory. How many gigabytes is that? Take a billion bytes as one gigabyte and ignore keys and overhead.</p>`,a:E*1e6*f*b/1e9,
 w:[[E*f/1000,'Each value takes 8 bytes.'],[E*b/1000,'That is a single feature.']],
 h:'Users times features times bytes.',s:`<p>$${E}\\times10^6\\times${f}\\times${b}=${r(E*f*b/1000)}\\times10^9$ bytes, so ${r(E*f*b/1000)} gigabytes. Keys, copies for safety and overhead come on top. Features that are rarely read can live on disk.</p>`}));
mc('first','An interviewer asks: "How would you check that your training data contains no future information?" Which answer is strongest?',[
 ['"For each feature I ask when its value became known, I join by time, and I split training and test by date."',1,'Right. It covers the features, the join and the test.'],
 ['"I shuffle the data well before I split it."',0,'Shuffling mixes past and future and can hide the leak.'],
 ['"I remove the feature with the highest importance."',0,'It may be a perfectly honest feature.'],
 ['"The accuracy is high, so the data must be fine."',0,'Very high accuracy is a typical sign of leakage.']],
 'Which answer mentions time?','Leakage is a question of time. Every feature needs a moment when it became known, and the test must lie after the training period.');
};
