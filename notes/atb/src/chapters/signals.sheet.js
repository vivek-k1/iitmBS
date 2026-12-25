const mem={
 message:'From receptor to transcription factor, no node twice.',
 weights:'The likeliest path has the smallest sum of negative logarithms.',
 paths:'Any length is easy, exactly k nodes is hard.',
 colour:'Different colours mean different nodes.',
 table:'Remember colours, not nodes.',
 trials:'One round is a gamble, many rounds are nearly certain.',
 cases:'Whoever knows the path can interrupt it.'};
module.exports={mem,
sheet:[['Weights',[
 ['Logistic regression','probability of an edge from clues','\\tfrac1{1+e^{-(\\beta_0+\\sum\\beta_ix_i)}}','weights','logistic'],
 ['Probability of a path','edges independent','\\prod p_i','weights','logs'],
 ['Negative logarithm','best path is the smallest','\\sum-\\ln p_i','weights','logs']]],
 ['Colour coding',[
 ['Colourful with k colours','path with k nodes','\\tfrac{k!}{k^k}>e^{-k}','colour','luck'],
 ['Colourful with x colours','x at least k','\\tfrac{x!}{(x-k)!\\,x^k}','colour','more'],
 ['Recurrence','over sets of colours','\\min_u W(u,X\\setminus c(v))+w(u,v)','table','state'],
 ['Size of the table','n nodes','n\\cdot2^k','table','cost'],
 ['Time of one round','m edges','O(2^k\\cdot m)','table','cost'],
 ['Number of rounds','error at most epsilon','\\tfrac{\\ln\\varepsilon}{\\ln(1-p)}\\le e^k\\ln\\tfrac1\\varepsilon','trials','enough']]]],
mistakes:['Counting edges where nodes are meant.','Multiplying as many probabilities as there are nodes. A path has one edge fewer.','Looking for the largest sum of negative logarithms.','Using fewer colours than nodes: then no path is colourful.','Storing sets of nodes in the table and losing the whole advantage.'],
map:['Paths in networks',[
 ['l','The message','message',[['receptor to nucleus','sense'],['a graph','net']]],
 ['l','Edges','weights',[['noisy data','noise'],['logistic regression','logistic'],['sums','logs']]],
 ['l','The search','paths',[['easy version','easy'],['hard version','hard']]],
 ['r','Colours','colour',[['paint first','idea'],['the chance','luck'],['more colours','more']]],
 ['r','The table','table',[['sets of colours','state'],['the cost','cost'],['the rounds','enough']]],
 ['r','Real cases','cases',[['yeast','yeast'],['imatinib','imatinib'],['interview','asked']]]]]};
