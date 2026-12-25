const mem={
 what:'A count depends on abundance, length and depth. Only one of those is biology.',
 norm:'TPM divides by length first, so every sample adds to a million.',
 diff:'Size and certainty are two questions. A volcano plot asks both.',
 cells:'Bulk measures the mixture. Proportions alone can fake a change.'};
module.exports={mem,
sheet:[['Normalising',[
 ['Counts per million','share of the library','\\mathrm{CPM}_i=10^6\\tfrac{c_i}{\\sum_j c_j}','norm','depth'],
 ['RPKM','depth first, then length','\\mathrm{RPKM}_i=\\tfrac{c_i}{(\\sum_j c_j/10^6)\\,\\ell_i}','norm','length'],
 ['TPM','length first, then share out a million','\\mathrm{TPM}_i=10^6\\tfrac{c_i/\\ell_i}{\\sum_j c_j/\\ell_j}','norm','length'],
 ['Why TPM','the totals match in every sample','\\textstyle\\sum_i\\mathrm{TPM}_i=10^6','norm','length']]],
 ['Comparing',[
 ['Fold change','how large, on a log scale','\\log_2\\tfrac{\\text{after}}{\\text{before}}','diff','fold'],
 ['Volcano plot','size across, certainty up','(\\log_2 \\mathrm{FC},\\,-\\log_{10}p)','diff','fold'],
 ['False discovery rate','share of the reported list that is wrong','\\mathbb{E}\\big[\\tfrac{\\text{false}}{\\text{reported}}\\big]','diff','many']]],
 ['Mixtures',[
 ['Bulk reading','the mean, weighted by how common each type is','\\sum_t w_t\\,e_t','cells','mix'],
 ['Composition change','proportions alone move the average','w_t\\ \\text{changes},\\ e_t\\ \\text{does not}','cells','mix']]]],
mistakes:['Comparing raw counts between samples sequenced to different depths.','Ranking genes within a sample by count, which just ranks them by length.','Reading a bulk difference as a change in behaviour when it is a change in composition.','Choosing genes by fold change alone, or by p value alone.','Treating the false discovery rate as a promise that nothing on the list is wrong.'],
map:['Measuring expression',[
 ['l','What and how','what',[['why not the genome','why'],['three methods','how']]],
 ['l','Making it comparable','norm',[['depth','depth'],['length','length']]],
 ['r','What changed','diff',[['fold change and p','fold'],['many tests again','many']]],
 ['r','Mixtures','cells',[['what an average hides','mix'],['single cells','single']]],
 ['r','Real cases','cases',[['three results','real'],['interview','interview']]]]]};
