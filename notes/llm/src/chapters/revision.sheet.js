const mem={
 thread:'Cut, look up, ask, turn, score, hide, mix, think, choose.',
 patterns:'Score and mix. Hide. Keep a road. Share. Store or compute. Know your training.',
 counting:'Twelve d squared for each layer, plus the table of words.',
 which:'Read with an encoder, write with a decoder, look up facts.',
 pairs:'Name the one difference.',
 design:'Begin with the task and 100 real examples.',
 stories:'What happened, why, and what I do differently.'};
const s=(c,i)=>c+':'+i,g=(c,k)=>require('./'+c+'.sheet.js').mem[k];
module.exports={mem,
sheet:[['The network',[
 ['Attention','every word with every word','\\text{softmax}\\big(QK^\\top/\\sqrt{d_k}\\big)V',g('attention','qkv'),s('attention','form')],
 ['Feed-forward','each word alone','\\max(0,zW_1+b_1)W_2+b_2',g('encoder','ffn'),s('encoder','two')],
 ['Causal mask','decoder','T(T+1)/2\\ \\text{allowed}',g('decoder','mask'),s('decoder','counting')],
 ['Layer today','pre-norm','x+F(\\text{Norm}(x))',g('stack','residual'),s('stack','postpre')],
 ['Weights','n layers','12d^2n+|V|d','counting',s('revision','blocks')]]],
 ['Learning and writing',[
 ['Loss','next word','-\\tfrac1T\\sum_t\\ln p_t',g('gpt','lm'),s('gpt','loss')],
 ['Perplexity','easier to read','e^{\\mathcal L}',g('gpt','ppl'),s('gpt','meaning')],
 ['Temperature','before the softmax','u_i/\\tau',g('decoding','knobs'),s('decoding','temp')],
 ['BERT','chosen words','15\\%:\\ 80,10,10',g('bert','mlm'),s('bert','howmany')]]],
 ['Tokens and data',[
 ['BPE','next merge','\\arg\\max\\ \\text{count}(ab)',g('bpe','merge'),s('bpe','algo')],
 ['WordPiece','next merge','\\tfrac{\\text{count}(ab)}{\\text{count}(a)\\text{count}(b)}',g('wordpiece','score'),s('wordpiece','problem')],
 ['Training cost','N weights, D tokens','6ND,\\ D=20N',g('scaling','split'),s('scaling','rule')],
 ['Similar texts','sets of pieces','|A\\cap B|/|A\\cup B|',g('datasets','copies'),s('datasets','jaccard')],
 ['Same drawer','b bands of r','1-(1-J^r)^b',g('datasets','bands'),s('datasets','lsh')]]],
 ['Long and fast',[
 ['Window','w on each side, c = 2w+1','cT-w(w+1)',g('sparse','local'),s('sparse','window')],
 ['Cache','bytes for each token','2\\,n\\,G\\,d_{\\text{head}}\\,b',g('kv','size'),s('kv','mqa')],
 ['RoPE','turn, only the distance counts','R_m^\\top R_n=R_{n-m}',g('rope','rotate'),s('rope','idea')],
 ['ALiBi','slope of head k','-m_k(i-j),\\ m_k=2^{-8k/n}',g('alibi','penalty'),s('alibi','rule')]]],
 ['Beyond the course',[
 ['LoRA','rank r','W+BA,\\ 2dr\\ \\text{numbers}',g('assistant','lora'),s('assistant','lowrank')],
 ['Judge','points of two answers','\\sigma(r_a-r_b)',g('assistant','prefer'),s('assistant','judge')],
 ['Experts','the best k','\\sum g_iE_i(x)',g('today','experts'),s('today','router')]]]],
mistakes:['Hiding the future after the softmax.','Forgetting the root or using d instead of the width of a head.','Counting the feed-forward layers as quadratic in the length.','Taking temperature 0 for a guarantee of the same answer.','Comparing perplexities of models with different vocabularies.','Counting only the active weights when planning memory.'],
map:['The whole course',[
 ['l','Transformer','attention:form',[['heads','encoder:split'],['masks','decoder:minus'],['positions','stack:formula'],['residuals','stack:plus']]],
 ['l','Language models','gpt:loss',[['decoding','decoding:table'],['BERT','bert:gap'],['BART','bart-gpt2:halves'],['T5','t5:sentinel']]],
 ['l','Tokens','bpe:algo',[['WordPiece','wordpiece:problem'],['Unigram','wordpiece:remove'],['price','bpe:tax']]],
 ['r','At scale','scaling:rule',[['choices','choices:overview'],['cleaning','webdata:five'],['duplicates','datasets:lsh']]],
 ['r','Long and fast','sparse:table',[['FlashAttention','flash:merge'],['cache','kv:formula'],['RoPE','rope:idea'],['ALiBi','alibi:rule']]],
 ['r','Beyond','assistant:sft',[['rewards','assistant:judge'],['experts','today:router'],['notes','today:linear']]]]]};
