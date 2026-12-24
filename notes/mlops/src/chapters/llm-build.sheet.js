const mem={
 stages:'Learn the language, learn the task, then do the work.',
 data:'Clean before training. What is inside can come out.',
 compute:'Root of two times saving time times time between failures.',
 finetune:'Prompt first, then look up, and train last.',
 versions:'No model without its family tree.',
 tests:'Rules for format and facts, judges and people for the rest.',
 cicd:'A tolerance needs enough examples. The weights stay frozen.',
 cases:'Failures are normal, duplicates are expensive, general models catch up.'};
module.exports={mem,
sheet:[['Building',[
 ['Memory','before each start','\\text{billions of weights}\\times\\text{bytes}=\\text{GB}','compute','memory'],
 ['Saving interval','long training','T\\approx\\sqrt{2CM}','compute','ckpt'],
 ['LoRA','small addition to a frozen base','W+AB,\\quad r(d_{\\text{in}}+d_{\\text{out}})','finetune','lora'],
 ['Which way?','from cheap to expensive','\\text{prompt}\\to\\text{look up}\\to\\text{fine-tune}','finetune','need']]],
 ['Testing',[
 ['Scatter of a share','choice of the tolerance','\\sqrt{p(1-p)/n}','cicd','ci'],
 ['Two scores','format and knowledge','\\text{strict}\\ \\text{and}\\ \\text{lenient}','tests','strict'],
 ['Judge','open answers','\\text{rule}\\to\\text{model}\\to\\text{person}','tests','judge']]],
 ['Operating',[
 ['Origin','every fine-tuned model','\\text{base}\\to\\text{data}\\to\\text{prompt}\\to\\text{settings}','versions','lineage'],
 ['Release','two speeds','\\text{base: rarely},\\ \\text{adapter: often}','cicd','cd'],
 ['New facts','during use','\\text{prompt, not weights}','cicd','frozen']]]],
mistakes:['Fine-tuning although a better prompt would do.','Teaching facts that change by training.','A gate with 30 examples and no tolerance.','Measuring only the tuned model and not the original.','Using "latest" as the version of a supplier\'s model.','Believing that the bot learns from conversations.'],
map:['Building LLMs',[
 ['l','Stages and data','stages',[['three stages','life'],['what is new','same'],['web data','gotchas']]],
 ['l','Computing power','compute',[['memory','memory'],['saving the state','ckpt']]],
 ['l','Fine-tuning','finetune',[['is it needed?','need'],['LoRA','lora']]],
 ['r','Versions','versions',[['two ways','two'],['family tree','lineage']]],
 ['r','Tests and release','tests',[['what to test','kinds'],['who marks?','judge'],['CI','ci'],['CD','cd'],['frozen weights','frozen']]],
 ['r','Real cases','cases',[['Meta','meta'],['duplicates','wedding'],['Bloomberg','bloomberg'],['interview answers','asked']]]]]};
