const mem={
 limit:'Computable is not the same as known.',
 penalty:'Score minus slope times distance. Each step costs a factor.',
 heads:'Eight slopes from a half to 1/256: near-sighted to far-sighted.',
 nope:'The mask gives the position away, but only in a decoder.',
 compare:'Old methods change the input, new ones the score.',
 cases:'What fits in is not always used.'};
module.exports={mem,
sheet:[['The penalty',[
 ['Score','word i asks word j, j at most i','e_{ij}=\\frac{q_i\\cdot k_j}{\\sqrt{d_k}}-m(i-j)','penalty','rule'],
 ['Factor on the raw weight','before dividing by the sum','e^{-m(i-j)}','penalty','factor'],
 ['Slope of head k','n heads, a power of two','m_k=2^{-8k/n}','heads','slopes'],
 ['Range of a head','90 % of the weight, equal scores','\\approx2.3/m','heads','slopes']]],
 ['No positions',[
 ['Average at place p','first word 1, others 0','1/p','nope','leak']]],
 ['Longer texts',[
 ['More scores','T becomes c times T','c^2','limit','why'],
 ['Learned table','one row for each place','T_{\\max}\\cdot d','compare','sidebyside']]]],
mistakes:['Adding the penalty instead of subtracting it.','Using 2 to the power of −k with a number of heads other than 8.','Giving the word itself a distance of 1.','Applying the penalty after the softmax.','Taking good perplexity as proof that distant facts are used.','Removing positions from a finished model.'],
map:['ALiBi',[
 ['l','Beyond training','limit',[['the cost','why'],['the test','test']]],
 ['l','The penalty','penalty',[['the rule','rule'],['a factor','factor']]],
 ['l','The heads','heads',[['slopes','slopes'],['why it holds','works']]],
 ['r','No positions','nope',[['the mask helps','leak'],['longer sums','sums']]],
 ['r','All methods','compare',[['side by side','sidebyside'],['used today','now']]],
 ['r','In practice','cases',[['two winners','twoteams'],['lost in the middle','middle'],['interview answers','asked']]]]]};
