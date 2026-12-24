const mem={
 score:'BPE likes the popular pair, WordPiece the inseparable one.',
 match:'Take the longest piece that fits, then go on.',
 uni:'Fewer pieces, fewer factors, larger product.',
 prune:'Start with too much and drop what nobody misses.',
 sp:'The space is a letter too.',
 compare:'Rules, longest piece, best way.',
 cases:'A good vocabulary saves length first, quality second.'};
module.exports={mem,
sheet:[['Building',[
 ['WordPiece score','merge the largest','\\tfrac{\\text{count}(ab)}{\\text{count}(a)\\,\\text{count}(b)}','score','problem'],
 ['Unigram','remove the least missed','\\text{large}\\to\\text{small}','prune','remove'],
 ['Letters for each token','longer is cheaper','\\tfrac{\\text{letters}}{\\text{tokens}}','cases','llama']]],
 ['Cutting',[
 ['WordPiece','## inside a word','\\text{longest entry first}','match','longest'],
 ['Probability of a cut','pieces are independent','\\prod_i p(x_i)','uni','many'],
 ['Viterbi','best way to each place','B(j)=\\max_{i\\lt j}[B(i)+\\ln p(x_{i+1..j})]','uni','viterbi'],
 ['Ways to cut n letters','if every part is allowed','2^{n-1}','uni','viterbi'],
 ['SentencePiece','space as a sign','\\text{space}\\to\\_','sp','stream']]]],
mistakes:['Adding the counts in the denominator instead of multiplying them.','Forgetting to weight the words by how often they occur.','Cutting "players" into play, ##er, ##s.','Taking the smaller sum in Viterbi because it looks larger without the minus.','Calling SentencePiece a method of its own.'],
map:['More tokenizers',[
 ['l','WordPiece','score',[['close, not frequent','problem'],['longest piece','longest'],['## and [UNK]','hash']]],
 ['l','Unigram','uni',[['many cuts','many'],['Viterbi','viterbi']]],
 ['l','Shrinking','prune',[['drop pieces','remove'],['the circle','em']]],
 ['r','SentencePiece','sp',[['space as a sign','stream'],['random cuts','regular']]],
 ['r','Comparison','compare',[['three methods','table'],['real vocabularies','real']]],
 ['r','In practice','cases',[['medicine','medicine'],['Llama 3','llama'],['interview answers','asked']]]]]};
