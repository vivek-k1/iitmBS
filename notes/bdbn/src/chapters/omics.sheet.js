const mem={
 dogma:'One genome per person. Everything after it depends on the cell.',
 layers:'Name the molecule and you have named the layer.',
 multi:'Noise shrinks a correlation. It never inflates one.'};
module.exports={mem,
sheet:[['The layers',[
 ['Genomics','all the DNA, same in every cell','\\text{DNA}','dogma','six'],
 ['Epigenomics','marks on top of the letters','\\text{methyl, histone, folding}','layers','six'],
 ['Transcriptomics','which genes are being read now','\\text{RNA}','dogma','six'],
 ['Proteomics','which proteins, where, and modified how','\\text{protein}','layers','six'],
 ['Metabolomics','small molecules, under one kilodalton','<1\\ \\text{kDa}','layers','six'],
 ['Fluxomics','rates rather than amounts','v\\ \\text{through a reaction}','layers','six']]],
 ['Across layers',[
 ['Shrinking by noise','what you observe, given reliabilities','\\rho_{\\text{obs}}=\\rho\\sqrt{r_1r_2}','multi','disagree'],
 ['Variation explained','square the correlation you observed','R^2=\\rho_{\\text{obs}}^2','multi','disagree'],
 ['RNA against protein','across genes, in mammalian data','R^2\\approx\\tfrac13\\ \\text{to}\\ \\tfrac23','multi','disagree']]]],
mistakes:['Treating a transcriptome as if it described the person rather than one tissue at one moment.','Expecting protein to follow RNA for a single gene.','Reading a low correlation as biology before checking how noisy the measurements are.','Choosing a layer by what is cheap rather than by what could hold the answer.','Calling a change epigenetic when the letters have in fact changed.'],
map:['Six kinds of measurement',[
 ['l','The chain','dogma',[['where each layer sits','flow'],['one genome, many transcriptomes','flow']]],
 ['l','The layers','layers',[['what each measures','six'],['why proteins are hard','hard']]],
 ['r','Together','multi',[['why integrate','why'],['why they disagree','disagree'],['disturb one layer','change']]],
 ['r','Real cases','cases',[['choosing the measurement','real'],['interview','interview']]]]]};
