const mem={
 base:'Knowledge comes from pre-training, the habit of answering from examples.',
 lora:'Freeze the large one, train two thin ones. B starts at zero.',
 prefer:'Comparing is easier than writing. Keep the judge on a leash.',
 reason:'Strengthen what is better than its group.',
 cases:'A judge is always somebody\'s taste.'};
module.exports={mem,
sheet:[['Fine-tuning',[
 ['Loss','A: tokens of the answer','-\\frac1{|A|}\\sum_{t\\in A}\\log p(x_t\\mid x_{<t})','base','sft'],
 ['LoRA','rank r','W+\\frac{\\alpha}{r}BA','lora','lowrank'],
 ['Numbers trained','square matrix, width d','2dr\\ \\text{instead of}\\ d^2','lora','lowrank']]],
 ['Preferences',[
 ['Who wins','points of the judge','P(a\\succ b)=\\sigma(r_a-r_b)','prefer','judge'],
 ['Goal of RLHF','β: how tight the leash is','\\mathbb E[r]-\\beta\\,\\mathrm{KL}(\\pi\\|\\pi_{\\text{ref}})','prefer','rlhf'],
 ['DPO','Δ: gain against the reference','-\\log\\sigma\\big(\\beta(\\Delta_c-\\Delta_w)\\big)','prefer','dpo']]],
 ['Reasoning',[
 ['Relative reward advantage','population standard deviation s','\\begin{cases}(r_i-\\bar r)/s,&amp; s>0\\\\0,&amp; s=0\\end{cases}','reason','checkable'],
 ['Majority of three','wrong ones agree','p^3+3p^2(1-p)','reason','vote']]]],
mistakes:['Computing the loss on the question too.','Forgetting the end token.','Counting only one of the two LoRA matrices.','Taking the points of the judge for the true quality.','Teaching changing facts by fine-tuning.','Expecting voting to help when the most frequent answer is wrong.'],
map:['Assistant',[
 ['l','Examples','base',[['it continues','continue'],['fine-tuning','sft']]],
 ['l','LoRA','lora',[['thin matrices','lowrank'],['three details','start'],['is it enough?','enough']]],
 ['l','Comparisons','prefer',[['the judge','judge'],['the leash','rlhf'],['DPO','dpo']]],
 ['r','Reasoning','reason',[['checkable rewards','checkable'],['what came out','r1'],['voting','vote']]],
 ['r','In practice','cases',[['small beats large','small'],['the flatterer','praise'],['interview answers','asked']]]]]};
