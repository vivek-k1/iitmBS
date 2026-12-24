const mem={
 t2t:'Text in, text out, even for numbers.',
 span:'Say only what is missing, behind its mark.',
 budget:'A small budget for each run buys many comparisons.',
 arch:'Two halves: twice the weights, not twice the work.',
 found:'Clean beats large, and tricks hardly matter.',
 tune:'Train a narrow side road and leave the motorway alone.',
 mix:'Cap the giants, then train for the one task.',
 cases:'Knowledge in weights has a date that nobody sees.'};
module.exports={mem,
sheet:[['Training',[
 ['Span corruption','15 per cent, spans of 3','\\langle X\\rangle\\ \\text{span}\\ \\langle Y\\rangle\\ \\text{span}\\ \\langle Z\\rangle','span','sentinel'],
 ['Tokens read','starting point','2^{16}\\cdot2^{19}=2^{35}','budget','baseline'],
 ['Mixing rate','tasks of different size','r_m=\\tfrac{\\min(e_m,K)}{\\sum_n\\min(e_n,K)}','mix','rates'],
 ['With temperature','more equal','r_m^{1/T}\\big/\\sum_n r_n^{1/T}','mix','rates']]],
 ['Architecture',[
 ['Cells with a prefix','k tokens see each other','\\tfrac{T(T+1)}2+\\tfrac{k(k-1)}2','arch','prefix'],
 ['12 + 12 against 12','weights, work','2P,\\ M\\quad\\text{and}\\quad P,\\ M','arch','fair'],
 ['Adapter','small width a','2\\,d\\,a','tune','adapter'],
 ['Gradual unfreezing','steps for each layer','\\text{steps}/n_{\\text{layers}}','tune','unfreeze']]]],
mistakes:['Using the same sentinel twice.','Forgetting the closing sentinel.','Adding an output layer for a new task.','Counting the diagonal twice in the mask with a prefix.','Drawing tasks in proportion to their size without a cap.','Changing two things at once and explaining the result with one of them.'],
map:['T5',[
 ['l','Text to text','t2t',[['one form','same'],['fair tests','whyfair']]],
 ['l','Spans','span',[['sentinels','sentinel'],['rules','rules']]],
 ['l','Architecture','arch',[['prefix','prefix'],['weights and work','fair']]],
 ['r','Results','found',[['how to hide','objective'],['clean text','data'],['repetition','repeat']]],
 ['r','Tasks','mix',[['rates','rates'],['mixture, then one','then'],['adapters','adapter']]],
 ['r','In practice','cases',[['knowledge','closed'],['image generators','images'],['interview answers','asked']]]]]};
