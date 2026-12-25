const mem={
 what:'Common is not enough. A motif is commoner than in random networks.',
 random:'Keep nodes, edges and every degree. Count in standard deviations.',
 count:'Every triple, once. No spread in the ensemble, no motif.',
 why:'X, then Y, then Z: a delay that ignores short pulses.',
 perturb:'Damage is the share of connected pairs that lose each other.'};
module.exports={mem,
sheet:[['Testing a pattern',[
 ['z score','distance from random, in standard deviations','Z=\\tfrac{N_{\\text{real}}-\\langle N_{\\text{rand}}\\rangle}{\\sigma_{\\text{rand}}}','random','z'],
 ['Edge switching','keeps every in- and out-degree','a\\to b,\\ c\\to d\\ \\Rightarrow\\ a\\to d,\\ c\\to b','random','config'],
 ['Triples to inspect','every set of three nodes','\\binom n3','count','census'],
 ['Classes','directed subgraphs of 3, 4 and 5 nodes','16,\\ 218,\\ 9608','what','sub']]],
 ['Patterns and damage',[
 ['Feed-forward loop','direct and indirect control','X\\to Y,\\ X\\to Z,\\ Y\\to Z','what','sub'],
 ['E. coli','feed-forward loops, real against random','40\\ \\text{vs}\\ 7\\pm3','random','z'],
 ['Pairwise disconnectivity','pairs that lose each other','\\tfrac{\\text{pairs lost}}{\\text{pairs connected before}}','perturb','damage']]]],
mistakes:['Calling a pattern a motif because it is frequent, without a random comparison.','Randomising without keeping the degrees.','Dividing by the variance instead of the standard deviation.','Expecting motifs in a complete graph.','Counting ordered triples instead of sets of three.'],
map:['Motifs',[
 ['l','The idea','what',[['sixteen classes','sub']]],
 ['l','Random networks','random',[['what to keep','keep'],['two methods','config'],['the z score','z']]],
 ['l','Counting','count',[['census','census'],['no motif possible','complete']]],
 ['r','Why they exist','why',[['the feed-forward filter','ffl'],['other motifs','family']]],
 ['r','Perturbation','perturb',[['damage','damage']]],
 ['r','Real cases','cases',[['three uses','real'],['interview','interview']]]]]};
