const mem={
 sanger:'Length is position. Shortest band first.',
 ngs:'Short reads are cheap and accurate. Long reads cross repeats.',
 shotgun:'Average coverage says nothing about the places read zero times.'};
module.exports={mem,
sheet:[['Coverage',[
 ['Coverage','letters read, over the length of the genome','C=\\tfrac{N\\,L}{G}','shotgun','cover'],
 ['Reads needed','turn the coverage round','N=\\tfrac{C\\,G}{L}','shotgun','cover'],
 ['Unread share','the Poisson chance of being missed','e^{-C}','shotgun','cover'],
 ['Letters never read','the share, applied to the genome','G\\,e^{-C}','shotgun','cover'],
 ['Expected gaps','one behind each read that ends in a hole','N\\,e^{-C}','shotgun','cover'],
 ['Depth for a target','solve the share for the coverage','C=-\\ln(\\text{share})','shotgun','cover']]],
 ['The machines',[
 ['Sanger','chains stopped at random by a broken letter','\\text{length}\\to\\text{position}','sanger','chain'],
 ['Short reads','millions at once, a few hundred letters','\\text{cheap, accurate}','ngs','par'],
 ['Long reads','one molecule, no copying step first','\\text{spans repeats}','ngs','long'],
 ['Repeat rule','a read must reach out of the repeat','L>R','ngs','repeat']]]],
mistakes:['Reading an average coverage as a guarantee that everywhere was read.','Forgetting that the sequence you measure is the copy, not the template.','Expecting more of the same short reads to resolve a long repeat.','Confusing read length with the number of reads.','Treating Illumina and nanopore as interchangeable when the question is about structure.'],
map:['Reading a genome',[
 ['l','One at a time','sanger',[['the broken letter','chain']]],
 ['l','Millions at once','ngs',[['what parallelism bought','par'],['long reads','long'],['repeats','repeat']]],
 ['r','Shotgun','shotgun',[['coverage','cover'],['gaps left behind','cover']]],
 ['r','Real cases','cases',[['choosing a machine','real'],['interview','interview']]]]]};
