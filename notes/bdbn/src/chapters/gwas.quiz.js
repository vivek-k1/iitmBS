const T=require('../stat.js');
module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{

nm('or',[[1200,800,1000,1000],[600,400,500,500],[900,1100,800,1200]],(a,b,c,d)=>({
 q:`<p>Among the cases the risk allele is counted ${a} times and the other ${b} times. Among the controls, ${c} and ${d}. What is the odds ratio? Give three decimal places.</p>`,
 a:+((a*d)/(b*c)).toFixed(3),tol:.004,
 w:[[+((a*c)/(b*d)).toFixed(3),'Cross-multiply: the two diagonals, not the two rows.'],[+((a/(a+b))/(c/(c+d))).toFixed(3),'That is the ratio of frequencies, not of odds.'],[+((b*c)/(a*d)).toFixed(3),'That is the odds ratio upside down.']],
 h:'Multiply along both diagonals and divide.',
 s:`<p>$\\tfrac{${a}\\cdot${d}}{${b}\\cdot${c}}=${r((a*d)/(b*c),3)}$.</p>`}));

mc('line','A chip measures five million variants, but the field still uses a threshold of 5 times 10 to the minus 8. Why not divide by five million?',
[['Because neighbouring variants are inherited together, so only about a million vary independently',1,'Right. The correction uses independent tests.'],
 ['Because 5 times 10 to the minus 8 is a historical convention with no reasoning behind it',0,'It is a Bonferroni correction with a specific denominator.'],
 ['Because five million tests would make the threshold less strict',0,'More tests always make a Bonferroni threshold stricter, not looser.'],
 ['Because only a million variants are ever associated with anything',0,'How many are associated has nothing to do with the correction.']],
'How many of the tests are really independent of one another?',
'Variants in a block are correlated, so testing five million of them is not five million independent chances. About a million independent common variants is the usual estimate, and 0.05 divided by a million is 5 times 10 to the minus 8.');

mc('strat','Cases were recruited in one city and controls in another, and the two have different ancestry. What happens?',
[['Variants whose frequency differs between the populations look associated with the disease',1,'Right. That is population stratification.'],
 ['Nothing, as long as the sample is large',0,'A larger sample makes the false signal more significant, not less.'],
 ['Only variants inside genes are affected',0,'Frequency differences between populations are everywhere in the genome.'],
 ['The odds ratios shrink towards one',0,'They are inflated, not shrunk.']],
'What else differs between the two groups besides the disease?',
'Ancestry differs, and allele frequencies differ with ancestry for reasons of history. Every such variant then separates cases from controls. The fixes are matching, principal components as covariates, or a mixed model.');

group('Compute');
num('From counts to a p value','table',[[1200,800,1000,1000],[1050,950,1000,1000],[2300,1700,2000,2000]],(a,b,c,d)=>{
 const x=T.stChiTab(a,b,c,d);return{
 q:`<p>A table has ${a} and ${b} allele counts in the cases, ${c} and ${d} in the controls. What is the test statistic? Give two decimal places.</p>`,
 a:+x.toFixed(3),tol:.02,
 w:[[+(T.stChiTab(a,c,b,d)).toFixed(3),'You swapped a column for a row.'],[+((a*d)/(b*c)).toFixed(3),'That is the odds ratio, not the test statistic.'],[+(x/2).toFixed(3),'Check the squared difference of the diagonals.']],
 h:'Difference of the diagonals, squared, times the total, over the four margins.',
 s:`<p>$\\tfrac{${a+b+c+d}\\cdot(${a}\\cdot${d}-${b}\\cdot${c})^2}{${a+b}\\cdot${c+d}\\cdot${a+c}\\cdot${b+d}}=${r(x,2)}$.</p>`}});

num('How strict is the line','line',[[1000000],[500000],[2000000]],k=>({
 q:`<p>With ${k.toLocaleString('en-GB')} independent variants and an overall error rate of 0.05, what threshold must each test meet? Give the answer multiplied by ten to the eighth.</p>`,
 a:+(1e8*0.05/k).toFixed(3),tol:.02,
 w:[[+(1e8*0.05*k).toFixed(3),'Dividing makes the test stricter; multiplying makes it absurd.'],[+(1e8/k).toFixed(3),'The 0.05 belongs in the numerator.'],[+(1e8*0.05/Math.sqrt(k)).toFixed(3),'Divide by the number of tests, not its root.']],
 h:'Divide 0.05 by the number of independent tests.',
 s:`<p>$0.05/${k}=${(0.05/k).toExponential(1)}$, which multiplied by $10^8$ is ${r(1e8*0.05/k,2)}.</p>`}));

num('Frequencies to counts','table',[[0.6,0.5,1000],[0.55,0.5,4000],[0.42,0.38,2500]],(f1,f0,n)=>{
 const a=Math.round(2*n*f1),b=2*n-a,c=Math.round(2*n*f0),d=2*n-c;const or=(a*d)/(b*c);return{
 q:`<p>The risk allele has frequency ${f1} in ${n.toLocaleString('en-GB')} cases and ${f0} in ${n.toLocaleString('en-GB')} controls. Each person carries two copies. What is the odds ratio? Give three decimal places.</p>`,
 a:+or.toFixed(3),tol:.006,
 w:[[+(f1/f0).toFixed(3),'That is the ratio of frequencies. Odds are a frequency divided by one minus itself.'],[+(1/or).toFixed(3),'That is the odds ratio upside down.'],[+((1-f1)/(1-f0)).toFixed(3),'You compared the other allele, and not as odds.']],
 h:'Odds are the frequency divided by one minus the frequency. The number of people cancels.',
 s:`<p>Odds in cases $${f1}/${r(1-f1,2)}$, in controls $${f0}/${r(1-f0,2)}$, and the ratio is ${r(or,3)}.</p>`}});

group('Understand');
mcq('Reading a Manhattan plot','line','A region shows a tower of points above the line rather than a single point. What does that suggest?',
[['A real signal, because neighbouring variants in the block carry it too',1,'Right. A lone point is more often an artefact.'],
 ['An artefact, because real signals are single variants',0,'The opposite: isolation is the warning sign.'],
 ['That the region has more variants than others',0,'Density varies, but it does not make a tower above the line.'],
 ['That several independent diseases map there',0,'Possible but far less likely than one signal shared across a block.']],
'Why would neighbours of a causal variant also show a signal?',
'Variants near each other are inherited together, so the signal is shared across the block. A single significant point with unremarkable neighbours usually means a genotyping problem.');

mcq('Underpowered','power','A study of 500 people finds nothing. What can be concluded?',
[['Very little: a small study usually cannot see effects of the size GWAS finds',1,'Right. Absence of evidence, not evidence of absence.'],
 ['That no variant affects the trait',0,'The study could not have seen them even if they exist.'],
 ['That the trait is not genetic',0,'Heritability is a separate question from what one small study can detect.'],
 ['That the threshold should be relaxed for small studies',0,'Relaxing it would fill the result with false alarms.']],
'What effect size would 500 people be able to detect at 5 times 10 to the minus 8?',
'Typical effects are odds ratios near 1.1, and detecting those at a genome-wide threshold needs tens of thousands of people. A null result from 500 constrains almost nothing.');

multiq('Before you believe a hit','strat','Which checks belong before interpreting a strong association?',
[['Are cases and controls matched for ancestry, or corrected for it',1],
 ['Does the signal replicate in an independent cohort',1],
 ['Do neighbouring variants support it',1],
 ['Is the gene nearest the hit already known for the disease',0],
 ['Does the overall distribution of test statistics look inflated',1]],
'Which of these could reveal a false positive, and which is just a nice story?',
'Ancestry, replication, the block around the hit and genomic inflation all catch false positives. Whether the nearest gene has a plausible story is the easiest way to talk yourself into believing an artefact.');

mcq('Not in a gene','noncoding','Most GWAS hits lie outside protein-coding sequence. What does that mean for follow-up?',
[['The variant probably changes regulation, and the gene affected need not be the nearest one',1,'Right, which is why expression data is the usual next step.'],
 ['The hit should be discarded as noise',0,'Non-coding hits are the normal case, not noise.'],
 ['The variant must be in a sequencing error region',0,'Nothing about a non-coding position implies an artefact.'],
 ['The nearest gene is certainly the causal gene',0,'Regulatory elements often act on genes far away.']],
'What else does a genome contain besides protein-coding sequence?',
'Most of the genome regulates when and where genes are read. A regulatory variant can act on a gene far from it, so the follow-up is fine-mapping plus expression evidence in the relevant tissue.');
};
