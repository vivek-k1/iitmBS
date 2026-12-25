const m=s=>require('./'+s+'.sheet.js').mem;
module.exports={mem:{
 patterns:'Five moves: graph, table, bound, improve, index.',
 choose:'Match the question to the method, and know its cost.',
 traps:'Sentinels, signs, and one off by one.',
 mixed:'Name the topic first, then the method.'},
sheet:[['Build the right graph',[
 ['Assembly','pieces as edges, walk over all of them','\\text{prefix}\\to\\text{suffix}',m('assembly').debruijn,'assembly:debruijn'],
 ['Rearrangements','block ends, red and blue cycles','d=\\mathrm{blocks}-\\mathrm{cycles}',m('rearrange').graph,'rearrange:twobreak']]],
 ['Fill a table',[
 ['Alignment','every pair of prefixes once','s_{i,j}=\\max\\{\\dots\\}',m('global').table,'global:table'],
 ['Parsimony','best cost per letter per node','s_k(v)=\\min_i(s_i(u)+\\delta)',m('parsimony').small,'parsimony:small'],
 ['Viterbi','best history ending here','v_j(t)=e_j(x_t)\\max_i v_i(t-1)a_{ij}',m('hmm').viterbi,'hmm:idea']]],
 ['Count and bound',[
 ['Motif score','the columns that disagree','\\mathrm{Score}(\\mathrm{Motifs})',m('motifs').scan,'motifs:score'],
 ['Breakpoints','a reversal removes at most two','d\\ge\\mathrm{br}(P)/2',m('rearrange').breaks,'rearrange:theorem'],
 ['Branch and bound','drop what cannot fit','\\mathrm{mass}(p)>\\max S',m('peptides').search,'peptides:bb']]],
 ['Guess and improve',[
 ['k-means','assign, move the centres','\\text{until nothing moves}',m('kmeans').lloyd,'kmeans:lloyd'],
 ['EM','shares, then estimate with weights','\\log L\\ \\text{never falls}',m('em').steps,'em:steps'],
 ['Gibbs','one out, draw a new one','\\Pr(j)\\propto\\Pr(w_j\\mid P)',m('gibbs').gibbs,'gibbs:one']]],
 ['Index once',[
 ['Suffix array','sorted suffixes, binary search','O(m\\log n)',m('suffix').array,'suffix:array'],
 ['BWT index','count and place','\\text{last to first}',m('bwt').fm,'bwt:fm']]]],
mistakes:['Forgetting the sentinels: the empty prefix in an alignment table, 0 and n + 1 in a permutation, the dollar in a suffix structure.','Taking a bound for the answer, or a heuristic for an exact method.','Reporting one run of a randomised method.','Mixing up the probability of the best path with the probability of the data.','Giving a score with no null to compare it against.'],
map:['The whole course',[
 ['l','Sequences','global:why',[['alignment','global:table'],['local and gaps','local:part'],['many sequences','saving:many']]],
 ['l','Assembly','assembly:pieces',[['de Bruijn','assembly:debruijn'],['real reads','pairs:coverage'],['long reads','today:long']]],
 ['l','Searching','suffix:search',[['suffix structures','suffix:compact'],['BWT index','bwt:fm']]],
 ['r','Trees and groups','distance:why',[['neighbour joining','nj:star'],['parsimony','parsimony:small'],['k-means','kmeans:lloyd'],['mixtures','mixtures:em']]],
 ['r','Signals','motifs:switch',[['profiles','motifs:profile'],['randomised','gibbs:random'],['EM','em:steps'],['learned models','deepbind:parts']]],
 ['r','Beyond','rearrange:why',[['rearrangements','rearrange:twobreak'],['hidden states','hmm:model'],['today','today:reads']]]]]};
