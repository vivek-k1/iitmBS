const mem={
 choose:'The model offers probabilities. You pick the rule.',
 greedy:'The best first token can lead to a worse text.',
 loops:'Always the most likely word: always the same circle.',
 knobs:'Temperature bends, top-k counts, top-p adds up.',
 which:'One right answer: search. Many good ones: draw.',
 cases:'Test what an answer must contain, not its exact words.'};
module.exports={mem,
sheet:[['Search',[
 ['All texts','impossible in practice','|V|^L','choose','all'],
 ['Greedy search','fast, may loop','\\arg\\max_i P(i)','greedy','best'],
 ['Beam search','candidates in each step','k\\cdot|V|','greedy','beam'],
 ['Fair comparison','texts of different length','\\tfrac1L\\sum_t\\ln p_t','greedy','length']]],
 ['Drawing',[
 ['Temperature','below 1 less variety, above 1 more','\\tfrac{e^{u_i/\\tau}}{\\sum_j e^{u_j/\\tau}}','knobs','temp'],
 ['Top-k','a fixed number','\\tfrac{p_i}{p_1+\\cdots+p_k}','knobs','topk'],
 ['Top-p','smallest set that reaches p','p_1+\\cdots+p_n\\ge p','knobs','topp']]]],
mistakes:['Multiplying by the temperature instead of dividing.','Leaving out the token that reaches the limit in top-p.','Forgetting to make the rest add up to 1 again.','Believing that beam search always finds the best text.','Expecting identical answers at temperature 0.'],
map:['Decoding',[
 ['l','The choice','choose',[['a distribution','dist'],['all texts','all']]],
 ['l','Search','greedy',[['greedy','best'],['beam','beam'],['fair lengths','length']]],
 ['l','Loops','loops',[['people surprise','surprise'],['roll the dice','sample']]],
 ['r','Knobs','knobs',[['temperature','temp'],['top-k','topk'],['top-p','topp']]],
 ['r','Which when?','which',[['overview','table'],['how to decide','setting']]],
 ['r','Measured','cases',[['stuck in a loop','degen'],['80 answers at 0','zero'],['interview answers','asked']]]]]};
