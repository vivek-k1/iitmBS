const mem={
 quality:'Choose with benchmarks, decide with your own questions, check before sending.',
 host:'Protection, dependence, behaviour, cost.',
 serving:'Memory in blocks, and boarding at every stop.',
 cost:'Measure, remove, store, shorten, and only then shrink.',
 watch:'Record what the model really received.',
 safe:'Assume that it will be fooled, and give it few rights.',
 cases:'The company answers for what the bot says.'};
module.exports={mem,
sheet:[['Quality',[
 ['Judging','choice of a model','\\text{benchmark}\\to\\text{own test}\\to\\text{people}','quality','three'],
 ['Two trainings','pairs or preferences','\\text{SFT: ideal answer},\\ \\text{DPO: better of two}','quality','better'],
 ['Checking layer','a mistake is expensive','\\text{supported, contradicted, not in the source}','quality','verify']]],
 ['Operation',[
 ['Rent or own','before you begin','\\text{tokens}\\times\\text{price}\\ \\text{or}\\ \\text{hours}\\times\\text{card}','host','where'],
 ['KV cache','memory for each user','\\text{tokens}\\times\\text{bytes per token}','serving','kv'],
 ['Continuous batching','many users','\\text{place free}\\to\\text{next request}','serving','batching'],
 ['The bill','every month','n\\,(t_{\\text{in}}p_{\\text{in}}+t_{\\text{out}}p_{\\text{out}})','cost','bill']]],
 ['Safety',[
 ['Trace','a wrong answer','\\text{search}\\to\\text{prompt}\\to\\text{model}\\to\\text{check}','watch','trace'],
 ['Prompt injection','text from outside','\\text{content}\\neq\\text{order}','safe','inject'],
 ['Layers','every assistant','\\text{rights}\\to\\text{input}\\to\\text{output}\\to\\text{person}','safe','layers']]]],
mistakes:['Choosing a model only by a public ranking.','Relying on one filter against injection.','Giving an assistant more rights than it needs.','Lowering the cost without measuring the quality.','Recording only the user\'s text and not the full prompt.','Offering no way to a human.'],
map:['LLMs in production',[
 ['l','Good answers','quality',[['three judges','three'],['five means','better'],['check the answer','verify']]],
 ['l','Rent or own','host',[['four questions','where'],['silent changes','silent']]],
 ['l','Serving','serving',[['two speeds','speed'],['KV cache','kv'],['batching','batching']]],
 ['r','Cost','cost',[['the bill','bill'],['levers','levers']]],
 ['r','Watch and protect','safe',[['traces','trace'],['injection','inject'],['layers','layers'],['prejudice','fairness']]],
 ['r','Real cases','cases',[['Air Canada','aircanada'],['Microsoft','echoleak'],['Klarna','klarna'],['loans','loans'],['interview answers','asked']]]]]};
