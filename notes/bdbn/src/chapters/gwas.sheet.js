const mem={
 idea:'A million places, the same test at each, chosen before you look.',
 test:'Diagonals for the odds ratio. Margins for the p value.',
 thresh:'0.05 over a million independent variants.',
 traps:'A hit marks a block, not a culprit.'};
module.exports={mem,
sheet:[['One variant',[
 ['Odds ratio','the two diagonals of the table','\\mathrm{OR}=\\tfrac{ad}{bc}','test','table'],
 ['Test statistic','how lopsided the table is','\\chi^2=\\tfrac{n(ad-bc)^2}{(a+b)(c+d)(a+c)(b+d)}','test','table'],
 ['Odds from a frequency','odds, not frequency','\\tfrac{f}{1-f}','test','table']]],
 ['The whole genome',[
 ['Genome-wide line','0.05 over the independent variants','5\\times10^{-8}','thresh','line'],
 ['Manhattan plot','small p values rise','-\\log_{10}p','thresh','line'],
 ['Power','effect and sample size together','\\lambda\\propto N\\,\\delta^2','thresh','power']]],
 ['Going wrong',[
 ['Stratification','ancestry differs, so frequencies differ','\\text{correct by ancestry}','traps','strat'],
 ['Linkage','neighbours carry the same signal','\\text{block, not culprit}','traps','ld'],
 ['Regulatory hits','most variants lie outside genes','\\text{nearest}\\ne\\text{causal}','traps','noncoding']]]],
mistakes:['Reading a p value of 0.003 as a hit when a million tests were run.','Assuming the gene nearest a hit is the causal gene.','Pooling populations without correcting for ancestry.','Taking a null result from a small study as evidence that nothing is there.','Reporting an odds ratio as if it were a ratio of frequencies.'],
map:['Variants and traits',[
 ['l','The question','idea',[['cases against controls','ask']]],
 ['l','One test','test',[['the table','table']]],
 ['l','A million tests','thresh',[['where the line comes from','line'],['why size wins','power']]],
 ['r','Going wrong','traps',[['ancestry','strat'],['blocks','ld'],['outside genes','noncoding']]],
 ['r','What it found','wins',[['four stories','stories']]],
 ['r','Real cases','cases',[['reading a result','real'],['interview','interview']]]]]};
