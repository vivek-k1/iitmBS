const mem={
 lab:'Every run writes its own page in the lab book.',
 envs:'Try, rehearse, perform.',
 patterns:'Cheap training: move the code. Expensive training: move the model.',
 run:'You set parameters, you measure metrics, you store artifacts.',
 alias:'Release by moving a label, and go back the same way.',
 chain:'From the live model back to its data in four steps.',
 cases:'Keep the last good version ready, and know where a file comes from.'};
module.exports={mem,
sheet:[['From idea to production',[
 ['Environments','every serious project','\\text{development}\\to\\text{staging}\\to\\text{production}','envs','three'],
 ['Deploy code','the default','\\text{code moves, each environment trains}','patterns','two'],
 ['Deploy model','training is very expensive, or a file is approved','\\text{train once, the file moves}','patterns','choose']]],
 ['MLflow',[
 ['Tracking','every training run','\\text{parameters},\\ \\text{metrics},\\ \\text{artifacts}','run','run'],
 ['Signature','the model is served','\\text{input names and types}\\to\\text{refuse the rest}','run','signature'],
 ['Registry','several versions exist','\\text{models:/churn@champion}','alias','alias'],
 ['Roll back','the new version disappoints','\\text{champion}\\to\\text{previous version}','alias','d-alias']]],
 ['Trace',[
 ['The chain','somebody asks why','\\text{champion}\\to\\text{version}\\to\\text{run}\\to\\text{commit}\\to\\text{data}','chain','who']]]],
mistakes:['Choosing the run with the highest accuracy without looking at speed, groups and data version.','Keeping the same model in two places.','Writing a version number into the service instead of an alias.','Logging parameters but not the data version.','Loading a model file from an unknown source.','Trying the way back for the first time in an emergency.'],
map:['The model life cycle',[
 ['l','The lost model','lost',[['a lab book','which'],['what it gives','habits']]],
 ['l','Environments','envs',[['three places','three'],['what moves','move']]],
 ['l','Patterns','patterns',[['deploy code or model','two'],['which one when','choose']]],
 ['r','MLflow Tracking','tracking',[['runs','run'],['signature','signature'],['choose a winner','pick']]],
 ['r','Registry','registry',[['champion','alias'],['approval','approve'],['the whole chain','who']]],
 ['r','Real cases','cases',[['Llama 3.1','llama'],['GPT-4o','gpt4o'],['interview answers','asked']]]]]};
