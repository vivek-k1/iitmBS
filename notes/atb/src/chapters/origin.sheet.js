const mem={
 problem:'A hidden message becomes a problem when you say how to recognise it.',
 count:'One pass, one table: word and count.',
 chance:'Frequent compared with what? Divide by 4 for each letter.',
 strands:'A word and its reverse complement are one signal.',
 skew:'G up, C down, and the origin lies in the valley.',
 fuzzy:'Give a point to the word and to all its neighbours.',
 cases:'Frequency is a clue, biology gives the reason.'};
module.exports={mem,
sheet:[['Words',[
 ['Number of k-mers','text of n letters, overlaps count','n-k+1','count','kmers'],
 ['Frequent words','hash table, one pass','O(n\\cdot k)','count','frequent'],
 ['Expected count','a given word in a random text','\\tfrac{n-k+1}{4^k}','chance','expected'],
 ['Clump','at least t times within L letters','(k,L,t)','strands','clump']]],
 ['Strands and skew',[
 ['GC skew','running difference','\\#G-\\#C','skew','walk'],
 ['Origin of replication','all places with the smallest value','\\arg\\min_i\\text{skew}_i','skew','walk'],
 ['Both strands','add the two counts','c(w)+c(\\overline w)','strands','pair']]],
 ['Mismatches',[
 ['Hamming distance','words of equal length','\\#\\{i:p_i\\ne q_i\\}','fuzzy','hamming'],
 ['Neighbourhood','at most d mismatches','\\sum_{i=0}^{d}\\tbinom ki3^i','fuzzy','hood']]]],
mistakes:['Forgetting the +1 in n−k+1.','Not counting overlapping occurrences.','Beginning the skew at 1 instead of 0, so that every place is off by one.','Returning only one of several lowest places.','Calling the best of many words surprising without correcting for the search.'],
map:['The origin',[
 ['l','The question','problem',[['copying','replication'],['a clear problem','question']]],
 ['l','Counting','count',[['windows','kmers'],['one pass','frequent']]],
 ['l','Chance','chance',[['expected count','expected'],['many words','many']]],
 ['r','Strands','strands',[['two words, one signal','pair'],['clumps','clump']]],
 ['r','Skew','skew',[['why','reason'],['G up, C down','walk'],['then count','then']]],
 ['r','Mismatches','fuzzy',[['Hamming','hamming'],['neighbours','hood'],['in practice','orifinder']]]]]};
