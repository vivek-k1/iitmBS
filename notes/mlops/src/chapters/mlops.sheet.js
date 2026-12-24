const mem={
 define:'Models, code and data: MLOps keeps all three in step.',
 trace:'If a regulator asks, name the data, the model version and the code.',
 drift:'Software stays as it was built. A model ages with its data.',
 plus:'MLOps is DevOps plus data, models and experiments.',
 areas:'Data, versions, experiments, serving, watching, trust.',
 loop:'Machines run the loop. People choose, retrain and promote.',
 champ:'A new model starts as a challenger and earns its promotion.',
 cases:'Check the rollout, the data, the real error, and your own users.',
 incident:'Ask what changed before you change anything.',
 frame:'Impact, version, change, safe action, prevention.'};
module.exports={mem,
sheet:[['The idea',[
 ['What MLOps manages','any ML system','\\text{models}+\\text{code}+\\text{data}','define','define'],
 ['Traceability','regulated decisions','\\text{decision}\\to(\\text{data},\\text{model},\\text{code})','trace','trace'],
 ['Why DevOps is not enough','data keeps moving','\\text{same code},\\ \\text{new data}\\Rightarrow\\text{new behaviour}','drift','cars']]],
 ['The field',[
 ['What MLOps adds','artifacts, versions, deployment, monitoring','\\text{DevOps}+\\text{data}+\\text{models}+\\text{experiments}','plus','compare'],
 ['Six areas','map a tool to its job','\\text{data},\\ \\text{versions},\\ \\text{dev},\\ \\text{serving},\\ \\text{monitoring},\\ \\text{trust}','areas','areas'],
 ['Life cycle','a model in production','\\text{train}\\to\\text{publish}\\to\\text{score}\\to\\text{monitor}\\to\\text{retrain}','loop','practice'],
 ['Champion and challenger','promoting a new model','\\text{share }s\\text{ of traffic to the challenger}','champ','split']]],
 ['When it goes wrong',[
 ['First question','any incident','\\text{what changed: code, data, world or load?}','incident','oncall'],
 ['Lessons from real cases','before trusting a model','\\text{rollout},\\ \\text{data},\\ \\text{real error},\\ \\text{own users}','cases','cases'],
 ['Answering about an incident','interviews and real life','\\text{impact}\\to\\text{version}\\to\\text{change}\\to\\text{act}\\to\\text{prevent}','frame','frame']]]],
mistakes:['Treating a notebook as a record of what ran in production.','Promoting a retrained model straight to production without a comparison.','Thinking MLOps replaces DevOps. It builds on it.','Judging a challenger on a few hundred requests.','Retraining at once when a drift alert fires, before checking that the data is not broken.'],
map:['MLOps',[
 ['l','Why','why',[['models, code and data','define'],['all three layers change','layers'],['trace every decision','trace']]],
 ['l','DevOps and MLOps','devops',[['deterministic cars','cars'],['extra artifacts','compare'],['continuous training','compare']]],
 ['l','Workflow','workflow',[['track, package, manage','steps'],['real time or batch','deploy']]],
 ['r','Landscape','landscape',[['the model is a small box','debt'],['six areas and tools','areas']]],
 ['r','Real cases','cases',[['Knight Capital: rollout','knight'],['FICO: inputs moved','fico'],['Zillow: market moved','zillow'],['on call: what changed?','oncall'],['interview answers','asked']]],
 ['r','Life cycle','loop',[['nine steps','practice'],['three human decisions','practice'],['champion and challenger','split']]]]]};
