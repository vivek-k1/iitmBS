const mem={
 measure:'Measure, repair the largest part, measure again.',
 smaller:'Fewer bits, fewer weights, a smaller student, a better plan.',
 batch:'Groups buy throughput and pay with waiting.',
 queue:'More users than capacity only make the queue longer.',
 log:'One line of JSON, a trace number, no person.',
 debug:'Shadow, sample, replay.',
 cases:'Even logs need protection and a budget.'};
module.exports={mem,
sheet:[['Faster',[
 ['Gain of a repair','before you begin','t\'=t\\,\\big((1-p)+p/s\\big)','measure','guess'],
 ['Quantisation','large weights','w\\approx s\\cdot q,\\ q\\ \\text{with 8 bits}','smaller','quant'],
 ['Pruning','many tiny weights','|w|\\ \\text{small}\\to0','smaller','prune'],
 ['Distillation','the model is far too large','\\text{teacher}\\to\\text{student}','smaller','distil'],
 ['Groups','graphics card, many requests','t(n)=a+b\\,n','batch','group']]],
 ['Under load',[
 ['Little\'s law','mean time inside, same boundary for occupancy and throughput','W=L/\\lambda','queue','little'],
 ['Mean wait','steady M/M/1, before service','W_q=S\\frac{u}{1-u}','queue','curve']]],
 ['Logs',[
 ['A log line','every prediction','\\text{event},\\ \\text{trace},\\ \\text{version},\\ \\text{time},\\ \\text{score}','log','line'],
 ['Volume','the bill','\\text{rate}\\times\\text{bytes}\\times86400\\times\\text{sample}','log','cost'],
 ['Errors in production','cannot be repeated','\\text{shadow},\\ \\text{sample},\\ \\text{replay}','debug','three']]]],
mistakes:['Improving a part that takes 5 per cent of the time.','Rounding the weights without testing the accuracy again.','Testing a service with one request at a time.','Planning for 95 per cent use.','A cache without the model version in its key.','Complete inputs or passwords in the log.'],
map:['Faster inference and logs',[
 ['l','Measure','measure',[['the wrong repair','guess'],['bottlenecks','where']]],
 ['l','Smaller model','smaller',[['fewer bits','quant'],['fewer weights','prune'],['a student','distil']]],
 ['l','More at once','batching',[['groups','group'],['cache','cache']]],
 ['r','Under load','load',[['Little\'s law','little'],['load tests','test'],['refuse','limit']]],
 ['r','Logs','logs',[['a good line','line'],['privacy','private'],['costs','cost'],['shadow and replay','three']]],
 ['r','Real cases','cases',[['Llama on a phone','llama'],['Twitter','twitter'],['interview answers','asked']]]]]};
