const mem={
 search:'Prepare the text once, then every question is quick.',
 trie:'Each word in a text is the beginning of a suffix.',
 tree:'Without a fork there is no node.',
 array:'Sort the suffixes, keep only their beginnings.',
 cases:'First sure anchors, then the gaps.'};
const {fix,deep}=require('../dollar.js');Object.keys(mem).forEach(k=>mem[k]=fix(mem[k]));
module.exports={mem,
sheet:[['Tries',[
 ['Brute force search','text n, pattern m','O(n\\cdot m)','search','brute'],
 ['Trie of patterns','fewest and most edges','\\max|p_i|\\ \\dots\\ \\sum|p_i|','trie','patterns'],
 ['Search in a suffix trie','independent of the text length','O(m)','trie','suffixtrie'],
 ['Leaves','n signs with the end sign','n','trie','dollar']]],
 ['Suffix tree',[
 ['Edges of the suffix trie','sum of all label lengths','\\le\\tfrac{n(n+1)}2','compact','count'],
 ['Edges of the suffix tree','every inner node forks','\\le2n-2','compact','compress'],
 ['Children of a node','a different letters','\\le a+1','compact','count'],
 ['Longest repeat','deepest inner node','\\text{depth in letters}','compact','repeats']]],
 ['Suffix array',[
 ['Definition','beginnings in alphabetical order','\\unicode{x24}<A<C<G<T','array','sorted'],
 ['Binary search','all hits side by side','O(m\\log n)','array','binary'],
 ['First entry','the lone end sign','n-1','array','sorted'],
 ['Text from the array','with the count of each letter','\\text{first letters are known}','array','recover']]]],
mistakes:deep(['Forgetting the $, so that a suffix ends inside the tree.','Counting the branch of the lone $ although it is left out, or the other way round.','Confusing nodes with edges. There is one node more.','Beginning to count positions at 1 in one place and at 0 in another.','Sorting the $ to the end of the alphabet.']),
map:['Suffixes',[
 ['l','Search','search',[['reads and genome','reads'],['brute force','brute']]],
 ['l','Tries','trie',[['shared beginnings','patterns'],['all suffixes','suffixtrie'],['the dollar sign','dollar']]],
 ['l','Suffix tree','compact',[['pull chains together','compress'],['counting','count'],['repeats','repeats']]],
 ['r','Suffix array','array',[['a sorted list','sorted'],['halving','binary'],['back to the text','recover']]],
 ['r','In use','cases',[['two strains','mummer'],['a unique word','primer'],['copied text','texts']]],
 ['r','Interview','interview',[['strong answers','asked'],['a small project','project']]]]]};
