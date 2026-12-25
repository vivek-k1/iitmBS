const mem={
 reads:'Longer than the repeat, or it does not help.',
 pan:'One reference hides what it lacks.',
 fold:'Alignments carry the shape.',
 models:'Ask for the baseline and the split.',
 old:'New data, same algorithms.'};
module.exports={mem,
sheet:[['Sequencing',[
 ['Reads for a coverage','genome times coverage over read length','N=\\frac{Gc}{L}','reads','long'],
 ['Spanning a repeat','only a longer read helps','L>\\text{repeat}','reads','long']]],
 ['Where things stand',[
 ['Pangenome','many genomes as a graph','94\\ \\text{haplotypes},\\ 47\\ \\text{people}','pan','graph'],
 ['Structures','predicted against measured','\\sim10^{3}\\ \\text{more predicted}','fold','gap'],
 ['Genome models','trained on raw sequence','9.3\\cdot10^{12}\\ \\text{bases}','models','dna']]]],
mistakes:['Expecting more coverage of short reads to solve a long repeat.','Forgetting that a variant missing from the reference cannot be found.','Using a predicted structure without its confidence.','Judging a learned model without a baseline and a proper split.','Taking a press release for a result.'],
map:['Bioinformatics today',[
 ['l','Reads','reads',[['long and accurate','long'],['end to end','t2t']]],
 ['l','Pangenomes','pan',[['reference bias','bias'],['a graph','graph']]],
 ['l','Structures','fold',[['the gap','gap'],['alignment inside','align']]],
 ['r','Learned models','models',[['DNA models','dna'],['how to read claims','careful']]],
 ['r','What stays','old',[['the same ideas','same'],['what to be able to do','skill'],['interview','asked']]]]]};
