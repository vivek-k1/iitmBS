const mem={
 skew:'Written twice means computed twice, and once wrong.',
 store:'Define once, use for training and for serving.',
 not:'One team and batch only: a shared function is enough.',
 view:'Entity is the who, feature is the what, timestamp is the when.',
 pit:'Take the newest value, but never from after the event.',
 leak:'Too good to be true? Look for the future in the features.',
 mat:'Tables are copied in by a job. Streams are pushed.',
 star:'Things become entities. Events are summed into features.',
 vector:'Known key: feature store. Similar meaning: vector database.',
 cases:'Rewritten code, lost months, costly memory, leaked futures.'};
module.exports={mem,
sheet:[['Why',[
 ['Training-serving skew','bad from the first hour','x_{\\text{train}}\\neq x_{\\text{serve}}\\Rightarrow\\text{silent errors}','skew','skew'],
 ['Feature store','several teams or live models','\\text{one definition}\\to\\text{offline and online}','store','def'],
 ['When not','small team, batch only','\\text{shared function}','not','not']]],
 ['Feast',[
 ['Feature view','describing features','\\text{entity}+\\text{features}+\\text{source with timestamp}','view','concepts'],
 ['Point-in-time join','building training data','t-\\text{TTL}\\le\\text{timestamp}\\le t','pit','idea'],
 ['Leakage','a test that looks too good','\\text{test}\\gg\\text{live}','leak','leak'],
 ['Fill the online store','live predictions','\\text{worst age}=\\text{interval}+\\text{run time}','mat','mat']]],
 ['Design',[
 ['From a star of tables','modelling a business','\\text{dimensions}\\to\\text{entities},\\ \\text{facts}\\to\\text{features}','star','star'],
 ['Which store','key or similarity','\\text{key}\\to\\text{features}\\quad\\text{meaning}\\to\\text{vectors}','vector','vdb'],
 ['Lessons from companies','before you build one','\\text{skew},\\ \\text{time},\\ \\text{cost},\\ \\text{leakage}','cases','cases']]]],
mistakes:['Joining training examples with the newest value of a feature.','Writing the serving code a second time from memory.','Expecting new table rows to appear online without a job.','Calling a single event a feature.','Introducing a feature store for one small batch model.'],
map:['Feature store',[
 ['l','Problem','why',[['skew','skew'],['two definitions','dup'],['lineage','lineage']]],
 ['l','What it does','benefits',[['one place for features','def'],['when not to use it','not']]],
 ['l','Feast','feast',[['entity, view, source','concepts'],['definitions in code','code']]],
 ['r','Time','pit',[['point-in-time join','idea'],['leakage','leak']]],
 ['r','Serving','stores',[['offline and online','two'],['materialise or push','mat']]],
 ['r','Design and cases','design',[['star to features','star'],['vector database','vdb'],['Gojek, Airbnb, DoorDash','gojek'],['interview answers','asked']]]]]};
