const mem={
 pieces:'Overlapping shreds from many copies give the text back.',
 overlap:'Pieces as nodes: visit all of them, and that is hard.',
 debruijn:'Pieces as edges: from prefix to suffix, glue equal names.',
 euler:'In equals out, except at the start and the end.',
 several:'A repeat longer than the pieces hides the right way.',
 cases:'An assembly is a proposal. Check its ends.'};
module.exports={mem,
sheet:[['Pieces',[
 ['Composition','all k-mers of a text of length L','L-k+1','pieces','model'],
 ['Overlap graph','k-mers are nodes','\\text{suffix}(a)=\\text{prefix}(b)','overlap','hamilton'],
 ['De Bruijn graph','k-mers are edges','\\text{prefix}\\to\\text{suffix}','debruijn','turn'],
 ['Number of edges','repeats count','L-k+1','debruijn','turn'],
 ['Number of nodes','different words of length k−1','\\le L-k+2','debruijn','turn']]],
 ['Walks',[
 ['Eulerian cycle','connected graph','\\text{in}(v)=\\text{out}(v)','euler','theorem'],
 ['Eulerian path','start and end differ','\\text{out}-\\text{in}=+1,\\ -1','euler','theorem'],
 ["Hierholzer's method",'grow the cycle','O(|E|)','euler','ant'],
 ['Hamiltonian path','every node once','\\text{NP-complete}','overlap','trouble'],
 ['Unique answer','no knot from repeats','k-1>\\text{repeat}','several','longer'],
 ['Universal string','every word of length k once, as a ring','a^k\\ \\text{letters}','cases','array']]]],
mistakes:['Drawing only one edge for a k-mer that occurs several times.','Confusing nodes with k-mers: a node has k−1 letters.','Starting the walk anywhere, although one node has an extra exit.','Forgetting that the graph must be connected.','Calling one of several possible texts "the" genome.'],
map:['Assembly',[
 ['l','Pieces','pieces',[['the newspaper','reads'],['composition','model']]],
 ['l','Overlaps','overlap',[['pieces as nodes','hamilton'],['why it is hard','trouble']]],
 ['l','De Bruijn','debruijn',[['pieces as edges','turn'],['without the genome','unknown']]],
 ['r','Euler','euler',[['balanced nodes','theorem'],['never stuck','ant']]],
 ['r','Several answers','several',[['two genomes','two'],['longer pieces','longer']]],
 ['r','In use','cases',[['an unknown virus','corona'],['all words','array'],['interview','asked']]]]]};
