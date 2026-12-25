module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{

mc('celltype','A skin cell and a nerve cell from the same person are sequenced and their RNA is measured. What do you expect?',
[['Nearly the same genome, clearly different transcriptomes',1,'Right. One genome, many transcriptomes.'],
 ['Different genomes, nearly the same transcriptome',0,'The other way round. The genome is inherited once.'],
 ['Different genomes and different transcriptomes',0,'Apart from rare somatic mutations the genome is the same.'],
 ['Nearly the same genome and nearly the same transcriptome',0,'Then the two cells could not do different jobs.']],
'Which layer is inherited once, and which one depends on what the cell is doing?',
'Every cell carries the same instructions. Which of them are being read is what makes a cell a skin cell.');

mc('method','Which method belongs to which layer? Chromosome conformation capture is used for',
[['epigenomics',1,'Right. It measures how the DNA is folded, a mark on top of the sequence.'],
 ['transcriptomics',0,'That is RNA-seq, microarrays or quantitative PCR.'],
 ['metabolomics',0,'That is mass spectrometry, chromatography or magnetic resonance.'],
 ['fluxomics',0,'That is labelled carbon or flux balance analysis.']],
'What does folding change: the letters, or how they are read?',
'Capture methods measure which parts of a chromosome are near each other, which changes how genes are read without changing the sequence.');

multi('integ','A promoter gains a methyl mark. Which measurements change?',
[['The amount of RNA from that gene',1],
 ['The epigenomic mark itself',1],
 ['The amount of the protein, after a delay',1],
 ['The DNA sequence of the gene',0],
 ['Possibly some metabolites, if the protein is an enzyme',1]],
'Walk down the chain and ask what each layer is measuring.',
'A mark on the promoter changes how much message is made, and therefore how much protein and possibly the chemistry downstream. The letters of the gene never change.');

group('Compute');
num('Shrunk by noise','disagree',[[0.90,0.64],[0.95,0.50],[0.80,0.81]],(rho,rel)=>{const o=rho*rel;return{
 q:`<p>Two quantities are truly correlated at ${rho}. Each is measured with reliability ${rel}. What correlation would you report? Give three decimal places.</p>`,
 a:+o.toFixed(3),tol:.004,
 w:[[+(rho*Math.sqrt(rel)).toFixed(3),'The root applies to the product of the two reliabilities, and both are the same here.'],[+(rho*rel*rel).toFixed(3),'You multiplied by the reliability twice over.'],[rho,'Noise does not leave a correlation alone; it shrinks it.']],
 h:'The observed correlation is the true one times the root of the product of the two reliabilities.',
 s:`<p>$\\sqrt{${rel}\\cdot${rel}}=${rel}$, so the reported correlation is $${rho}\\cdot${rel}$, which is ${r(o,3)}.</p>`}});

num('Variation explained','disagree',[[0.92,0.64],[0.95,0.70]],(rho,rel)=>{const v=100*(rho*rel)**2;return{
 q:`<p>A true correlation of ${rho} is measured with reliability ${rel} on both sides. What percentage of the variation would you report as explained? Give one decimal place.</p>`,
 a:+v.toFixed(3),tol:.08,
 w:[[+(100*rho*rho).toFixed(3),'That is the true share. The question asks what you would report.'],[+(100*rho*rel).toFixed(3),'Square the observed correlation to get the share.'],[+(100*(rho*rho)*rel).toFixed(3),'Shrink the correlation first, then square it.']],
 h:'Shrink the correlation, then square it.',
 s:`<p>Observed correlation $${rho}\\cdot${rel}=${r(rho*rel,3)}$, squared and in per cent that is ${r(v,1)}.</p>`}});

num('Reliability needed','disagree',[[0.92,35],[0.90,50],[0.95,64]],(rho,want)=>{const rel=Math.sqrt(want/100)/rho;return{
 q:`<p>The true correlation is ${rho} and you want to report ${want} per cent of the variation as explained. How reliable must each measurement be? Give three decimal places.</p>`,
 a:+rel.toFixed(3),tol:.005,
 w:[[+(want/100/rho).toFixed(3),'Take the root of the share first: that gives the observed correlation.'],[+(Math.sqrt(want/100)/(rho*rho)).toFixed(3),'Divide by the correlation, not by its square.'],[+(want/100).toFixed(3),'That ignores the true correlation entirely.']],
 h:'Work backwards: share, then observed correlation, then reliability.',
 s:`<p>$\\sqrt{${want}/100}=${r(Math.sqrt(want/100),3)}$ is the observed correlation, and dividing by ${rho} gives a reliability of ${r(rel,3)}.</p>`}});

group('Understand');
mcq('Pick the layer','six','A tumour has no mutation in any known driver gene, yet one of them makes no protein at all. Where do you look next?',
[['The epigenome, for a mark that silences the gene',1,'Right. Silencing needs no change in the letters.'],
 ['The genome again, with deeper coverage',0,'Worth doing, but it is not the only way a gene goes quiet.'],
 ['The fluxome, for a slower pathway',0,'That is downstream of the problem, not its cause.'],
 ['Nowhere: with no mutation there is nothing to find',0,'Silencing without mutation is common in tumours.']],
'How can a gene be switched off without changing its sequence?',
'Methylation of a promoter switches a gene off while leaving the sequence intact. Transcriptomics shows the gene is quiet, epigenomics shows why.');

mcq('What fluxomics adds','six','Transcriptomics already shows that the pathway genes are expressed. Why measure flux as well?',
[['Expression says the machinery exists, not how fast it runs',1,'Right. Amount and rate are different questions.'],
 ['Flux measurements are cheaper',0,'They are considerably harder, which is why they are rarer.'],
 ['Flux replaces the need for metabolite measurements',0,'Flux is usually inferred with the help of metabolite data.'],
 ['Expression data cannot be trusted',0,'It can; it just answers a different question.']],
'What is the difference between an amount and a rate?',
'An enzyme can be abundant and idle for want of substrate, or scarce and working flat out. Yield depends on the rate, which is what flux measures.');

multiq('Hard to measure','hard','Why is proteomics harder than genomics?',
[['Proteins cannot be copied the way DNA can be amplified',1],
 ['Abundances span many orders of magnitude',1],
 ['Proteins are detected as fragments, so rare ones are missed',1],
 ['There are fewer proteins than genes, so the problem is easier',0],
 ['Protein amounts depend on the cell type and the moment',1]],
'What can you do with DNA that you cannot do with a protein?',
'No amplification, a huge dynamic range, detection through fragments and dependence on context all make coverage the central problem of proteomics.');

mcq('Reading the gap','disagree','RNA explains about a third of the variation in protein levels in mammalian data, but over eighty-five per cent in a noise-corrected reanalysis. What follows?',
[['Both regulation after transcription and measurement noise are real, and the gap is smaller than it looks',1,'Right. Noise shrinks every correlation.'],
 ['The mammalian measurements were fabricated',0,'Nothing of the sort: they were simply noisy.'],
 ['RNA predicts protein perfectly for any single gene',0,'Even at eighty-five per cent across genes, a single gene can be far off.'],
 ['Correlation between layers is meaningless',0,'It is meaningful once you know the reliability of each measurement.']],
'What does unreliable measurement always do to a correlation?',
'Noise drags correlations towards zero, so part of the reported gap is an artefact. Regulation after transcription still exists; it is just not the whole story.');
};
