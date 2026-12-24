const mem={
 desired:'Write down the wish. Kubernetes repairs the difference.',
 four:'A Deployment runs Pods on Nodes, a Service finds them.',
 probes:'Not live: restart. Not ready: no requests.',
 hpa:'Twice the target, twice the copies.',
 release:'Rolling replaces, blue-green switches, canary tests, shadow only watches.',
 people:'Machines measure, people decide.',
 options:'One small service needs no cluster.',
 cases:'Test at real size, roll out in stages, keep a second way in.'};
module.exports={mem,
sheet:[['The cluster',[
 ['The principle','always','\\text{wanted}-\\text{real}\\to\\text{action}','desired','desired'],
 ['Four objects','every service','\\text{Service}\\to\\text{Pods of a Deployment}\\to\\text{Nodes}','four','four'],
 ['Probes','models that load slowly','\\text{liveness: restart}\\quad\\text{readiness: requests}','probes','probes'],
 ['Autoscaler','traffic changes','n\'=\\lceil n\\cdot u/u^*\\rceil','hpa','hpa']]],
 ['Releases',[
 ['Rolling update','ordinary change','\\text{new ready}\\to\\text{old removed}','release','rolling'],
 ['Canary and shadow','a new model','\\text{few users}\\qquad\\text{only copies}','release','ways'],
 ['Pipeline','every change','\\text{tests}\\to\\text{approval}\\to\\text{staging}\\to\\text{approval}\\to\\text{production}','people','nine']]],
 ['The place',[
 ['Without a cluster','one service','\\text{serverless},\\ \\text{managed},\\ \\text{on the device}','options','where']]]],
mistakes:['Calling a Pod by its own address.','A liveness probe that kills a model while it is loading.','No memory limit, or one smaller than the model.','Believing that more Pods always mean more throughput.','Thinking that a passed probe means good predictions.','Rolling out a change to all clusters at once.'],
map:['Kubernetes',[
 ['l','Why','why',[['three at night','night'],['the wish','desired']]],
 ['l','Building blocks','objects',[['four words','four'],['the file','yaml'],['commands','commands']]],
 ['l','Health','health',[['probes','probes'],['requests, limits','requests']]],
 ['r','Scaling','scale',[['the autoscaler','hpa'],['its limits','slowparts']]],
 ['r','Releases','release',[['rolling','rolling'],['canary, shadow','ways'],['nine steps','nine'],['do you need it?','where']]],
 ['r','Real cases','cases',[['OpenAI','openai'],['Reddit','reddit'],['interview answers','asked']]]]]};
