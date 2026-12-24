const mem={
 pieces:'Frequent words stay whole, rare ones are built from parts.',
 merge:'Merge the most frequent pair, again and again.',
 apply:'Old rules first, in the order they were learned.',
 bytes:'With 256 bytes, nothing is unknown.',
 cases:'Count tokens in your own language before you count the money.'};
module.exports={mem,
sheet:[['Training',[
 ['Next merge','words weighted by how often they occur','\\arg\\max_{ab}\\ \\text{count}(ab)','merge','algo'],
 ['Size of the vocabulary','without special tokens','\\text{signs}+\\text{merges}','merge','sizes'],
 ['Length of the text','the merge makes f non-overlapping replacements','n-f','merge','sizes'],
 ['GPT-2','bytes, merges, end of text','256+50000+1','bytes','b256']]],
 ['Use',[
 ['New word','fixed result','\\text{letters}\\to\\text{rules in order}','apply','order'],
 ['Size of the table','one row for each token','|V|\\cdot d','pieces','tradeoff'],
 ['Share of a language','tokens for the same content','\\tfrac{\\text{tokens}_{\\text{language}}}{\\text{tokens}_{\\text{English}}}','cases','tax']]]],
mistakes:['Counting each word only once instead of as often as it occurs.','Forgetting the sign for the end of the word.','Leaving old pieces out of the vocabulary after a merge.','Applying the rules in any order.','Overlooking a tie between two pairs.'],
map:['Tokens',[
 ['l','Pieces','pieces',[['numbers, not letters','ids'],['three sizes','three'],['large or small','tradeoff']]],
 ['l','Merging','merge',[['the algorithm','algo'],['two counts','sizes']]],
 ['l','New words','apply',[['rules in order','order'],['why order matters','orderm']]],
 ['r','Bytes','bytes',[['256 signs','b256'],['not the same price','price'],['no spaces','spaces']]],
 ['r','In practice','cases',[['Hindi and Santali','tax'],['untrained tokens','glitch']]],
 ['r','Interview','interview',[['strong answers','asked'],['a small project','project']]]]]};
