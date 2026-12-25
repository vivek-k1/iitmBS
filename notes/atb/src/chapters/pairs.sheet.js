const mem={
 coverage:'Letters read divided by letters there, and e to the minus C stays dry.',
 errors:'One wrong letter spoils up to k words, and wrong words are rare.',
 contigs:'Return only what every solution shares.',
 pairs:'Two words and the distance between them.',
 paired:'Glue only if both halves agree.',
 long:'A read longer than the repeat needs no trick.',
 cases:'Odd coverage often means a foreign guest.'};
module.exports={mem,
sheet:[['Coverage',[
 ['Coverage','N reads of length L','C=NL/G','coverage','depth'],
 ['Share not read','even, independent reads','e^{-C}','coverage','dry'],
 ['Number of islands','while clearly above 1','N e^{-C}','coverage','dry'],
 ['Coverage of words','word inside the read','C\\,\\tfrac{L-k+1}{L}','coverage','kcover']]],
 ['Errors and quality',[
 ['Spoiled words','one wrong letter','\\le k','errors','spoiled'],
 ['Bubble and tip','error in the middle, at the end','\\text{joins again},\\ \\text{dead end}','errors','spoiled'],
 ['Genome size from the k-mer spectrum','correct words, position of the hill','\\tfrac{\\#\\text{words}}{C_k}','errors','rare'],
 ['N50','contigs from long to short','\\sum\\ge\\tfrac12\\,\\text{total}','contigs','n50']]],
 ['Pairs',[
 ['Paired words','distance d between the parts','L-(2k+d)+1','pairs','kd'],
 ['Paired de Bruijn graph','both parts move','(p_1|p_2)\\to(s_1|s_2)','paired','labels'],
 ['Shift of the second text','must agree in the overlap','k+d','paired','spell']]]],
mistakes:['Taking 1× for complete: 37 per cent are missing.','Computing N50 as the average or the median of the contigs.','Counting the distance d from the beginning of the first word instead of from its end.','Removing every bubble, also real differences.','Judging an assembly by N50 alone.'],
map:['Real data',[
 ['l','Coverage','coverage',[['how often','depth'],['dry places','dry'],['words','kcover']]],
 ['l','Errors','errors',[['bubbles and tips','spoiled'],['rare words','rare'],['real differences','careful']]],
 ['l','Contigs','contigs',[['what is certain','certain'],['N50','n50']]],
 ['r','Pairs','pairs',[['both ends','mate'],['the model','kd']]],
 ['r','Paired graph','paired',[['two names','labels'],['spelling','spell'],['scaffolds','inexact'],['long reads','hifi']]],
 ['r','Real cases','cases',[['missing 8 per cent','t2t'],['water bear','tardigrade'],['interview','asked']]]]]};
