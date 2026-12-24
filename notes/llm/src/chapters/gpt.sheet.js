const mem={
 raw:'Learn the language once, learn the task quickly.',
 lm:'The next word is the label, and it is free.',
 ppl:'Perplexity: among how many equal words would you be guessing?',
 gpt1:'A decoder without a partner to consult.',
 train:'The last place has read everything, so ask it.',
 cases:'To predict well, you must notice what matters.'};
module.exports={mem,
sheet:[['Language model',[
 ['Probability of a text','chain rule','\\prod_t P(x_t\\mid x_{<t})','lm','prob'],
 ['Counting','only the last word','P(b\\mid a)=\\tfrac{\\text{count}(ab)}{\\text{count}(a)}','lm','count'],
 ['Loss','average over all places','-\\tfrac1T\\sum_t\\ln p_t','ppl','loss'],
 ['Perplexity','smaller is better','e^{\\mathcal L}','ppl','meaning']]],
 ['GPT',[
 ['Tokens and positions','both learned','(|V|+T)\\,d','gpt1','params'],
 ['One block','attention and feed-forward, no biases','4d^2+8d^2=12d^2','gpt1','params'],
 ['Predictions in a piece','without start token','T-1','train','pre'],
 ['Fine-tuning','read at the last place','\\text{softmax}(h_{\\text{last}}W_y)','train','fine']]]],
mistakes:['Comparing perplexities of models with different tokenizers.','Forgetting to divide by the number of tokens.','Counting the tied output matrix twice.','Counting T predictions where the first token cannot be predicted.','Reading the answer from the first place of a causal model.'],
map:['GPT',[
 ['l','Raw text','raw',[['one model per task','costly'],['two stages','twostage']]],
 ['l','Language model','lm',[['probability of a text','prob'],['counting','count']]],
 ['l','Perplexity','ppl',[['loss','loss'],['what it means','meaning']]],
 ['r','GPT-1','gpt1',[['three ways to cut','three'],['twelve blocks','blocks'],['117 million','params']]],
 ['r','Training','train',[['pre-training','pre'],['fine-tuning','fine'],['rare words','rare']]],
 ['r','In practice','cases',[['the mood number','unit'],['code completion','copilot'],['interview answers','asked']]]]]};
