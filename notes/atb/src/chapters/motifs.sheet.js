const mem={
 switch:'A short word, a long text, and not always the same.',
 profile:'Count, divide, and the most frequent letter wins.',
 scan:'Multiply the shares, and never let a 0 decide.',
 search:'Search the word, not the places.',
 cases:'A motif says what a changed letter has created.'};
module.exports={mem,
sheet:[['Describing a motif',[
 ['Profile','count divided by the number of words','\\text{Count}[b][j]/t','profile','count'],
 ['Score','everything that is not the consensus','\\sum_j(t-\\max_b\\text{Count}[b][j])','profile','score'],
 ['Entropy of a column','0 for one letter, 2 for all four','-\\sum_bp_b\\log_2p_b','profile','entropy'],
 ['Height in the logo','information of the column','2-H','profile','logo']]],
 ['Searching with it',[
 ['Probability of a word','places are independent','\\prod_j\\text{Profile}[w_j][j]','scan','prob'],
 ['Pseudocounts','add 1 to every count','\\frac{c_b+1}{t+4}','scan','zero']]],
 ['Searching for it',[
 ['All sets of places','t sequences of length n','(n-k+1)^t','search','brute'],
 ['Distance of a word','best window of each sequence','\\sum_i\\min_w d(p,w)','search','median'],
 ['Time of the median string','all words','4^k\\cdot n\\cdot t\\cdot k','search','median']]]],
mistakes:['Adding the shares instead of multiplying them.','Dividing by t instead of t + 4 when using pseudocounts.','Taking the height in the logo for the entropy itself.','Taking the consensus for a word that must occur in the data.','Scanning only one strand.'],
map:['Motifs and profiles',[
 ['l','The question','switch',[['the protein that reads','tf'],['why it is hard','hard']]],
 ['l','Profile','profile',[['count','count'],['score','score'],['entropy','entropy'],['logo','logo']]],
 ['l','Searching with it','scan',[['probability','prob'],['zeros','zero']]],
 ['r','Searching for it','search',[['all places','brute'],['median string','median'],['greedy','greedy']]],
 ['r','In use','cases',[['evening element','evening'],['tuberculosis','dosr'],['one letter','tert'],['interview','asked']]]]]};
