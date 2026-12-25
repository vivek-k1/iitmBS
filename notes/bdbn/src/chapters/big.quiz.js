module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{
const G=3.055;                       // billion letters

nm('curve',[[100,1000,21],[10,2000,14],[50,500,20]],(s,e,y)=>{const n=Math.log2(s*1e6/e),h=y/n;return{
 q:`<p>A price falls from ${s} million dollars to ${e.toLocaleString('en-GB')} dollars in ${y} years. How often did it have to halve, in years? Give one decimal place.</p>`,
 a:+h.toFixed(3),tol:.03,
 w:[[+(y/(s*1e6/e)).toFixed(3),'That divides the years by the whole factor. Halving is a power of two, not a multiple.'],[+(n/y).toFixed(3),'That is halvings per year. The question asks for years per halving.'],[+(y/Math.log10(s*1e6/e)).toFixed(3),'You used powers of ten instead of halvings.']],
 h:'How many times must you halve to get from the first price to the second?',
 s:`<p>The factor is ${(s*1e6/e).toLocaleString('en-GB')}, and $\\log_2$ of it is ${r(n)} halvings. Over ${y} years that is one halving every ${r(h)} years.</p>`}});

mc('size',`At a coverage of 30, roughly how much raw data does one human genome produce, if each letter read costs two bytes?`,
[['About 180 gigabytes',1,'Right. Coverage times genome times two bytes.'],
 ['About 760 megabytes',0,'That is the finished text at two bits a letter, not the reads behind it.'],
 ['About 6 gigabytes',0,'That would be one byte a letter at a coverage of two.'],
 ['About 18 terabytes',0,'A hundred times too large. Check the powers of ten.']],
'Coverage times genome length times bytes for each letter.',
`<p>$30\\cdot${G}\\cdot10^9\\cdot2$ bytes is about 183 gigabytes, before compression.</p>`);

mc('proj','Which project is the right one to cite for ordinary human variation rather than one reference sequence?',
[['The 1000 Genomes Project',1,'Right. Many healthy people from several populations.'],
 ['The Human Genome Project',0,'That produced the reference itself, from very few people.'],
 ['The Human Proteome Map',0,'That measures proteins across tissues, not variation between people.'],
 ['The GWAS Catalog',0,'That collects published associations; it does not sequence anyone.']],
'Which one deliberately sequenced many different people?',
'The Human Genome Project gave one reference. The 1000 Genomes Project catalogued how people differ from it. The UK Biobank then linked such variation to health records at a much larger scale.');

nm('dim',[[20000,0.05],[1000000,0.05],[20000,0.01]],(m0,al)=>({
 q:`<p>${m0.toLocaleString('en-GB')} genes are tested, and not one of them has any effect. At a threshold of ${al}, how many come out significant on average?</p>`,
 a:Math.round(m0*al),tol:.4,
 w:[[0,'Under the null the p values are spread evenly, so a fixed share always falls below the threshold.'],[Math.round(m0*al*al),'You applied the threshold twice.'],[Math.round(al*m0/2),'No halving: the share below the threshold is the threshold itself.']],
 h:'Under the null the p value is spread evenly between 0 and 1.',
 s:`<p>$${al}\\cdot${m0}$ gives ${Math.round(m0*al).toLocaleString('en-GB')} false alarms on average.</p>`}));

group('Compute');
num('Packed genome','text',[[3.055],[0.012],[23]],g=>({
 q:`<p>A genome has ${g} billion letters. Stored with two bits a letter, how many megabytes is that? One megabyte is a million bytes.</p>`,
 a:+(g*1e9*2/8/1e6).toFixed(3),tol:.5,
 w:[[+(g*1e9*2/1e6).toFixed(3),'Those are bits. Eight bits make a byte.'],[+(g*1e9/1e6).toFixed(3),'That is one byte a letter.'],[+(g*1e9*4/8/1e6).toFixed(3),'Four letters need two bits, not four.']],
 h:'How many letters fit into one byte?',
 s:`<p>$${g}\\cdot10^9\\cdot2/8$ is about ${r(g*1e9*2/8/1e6,0)} megabytes.</p>`}));

num('A cohort on disc','raw',[[30,100000],[40,500000],[15,2000]],(c,n)=>{const t=c*G*1e9*2*n/4/1e15;return{
 q:`<p>A study sequences ${n.toLocaleString('en-GB')} people at a coverage of ${c}. Each letter read costs two bytes, and compression makes the files four times smaller. How many petabytes is that? Take the genome as ${G} billion letters.</p>`,
 a:+t.toFixed(3),tol:.02,
 w:[[+(t*4).toFixed(3),'You left out the compression.'],[+(t/2).toFixed(3),'One byte a letter, not two.'],[+(c*G*1e9*2/4/1e15).toFixed(3),'That is one person. Multiply by the cohort.']],
 h:'Coverage times genome times bytes times people, then divided by the compression.',
 s:`<p>$${c}\\cdot${G}\\cdot10^9\\cdot2\\cdot${n}/4$ bytes, which is about ${r(t)} petabytes.</p>`}});

num('How deep can you go','raw',[[1,50000],[2,120000]],(pb,n)=>{const c=pb*1e15*4/(n*G*1e9*2);return{
 q:`<p>You have ${pb} petabyte${pb>1?'s':''} of storage and ${n.toLocaleString('en-GB')} people to sequence, at two bytes a letter with fourfold compression. What coverage can you afford? Take the genome as ${G} billion letters.</p>`,
 a:+c.toFixed(3),tol:.05,
 w:[[+(c/4).toFixed(3),'The compression works in your favour: it raises the coverage you can afford.'],[+(c*2).toFixed(3),'Each letter read costs two bytes, not one.'],[+(pb*1e15/(n*G*1e9)).toFixed(3),'You left out both the two bytes and the compression.']],
 h:'Turn the storage equation round and solve for the coverage.',
 s:`<p>$${pb}\\cdot10^{15}\\cdot4/(${n}\\cdot${G}\\cdot10^9\\cdot2)$ gives a coverage of about ${r(c,1)}.</p>`}});

num('Correcting the threshold','wide',[[20000],[1000000],[500000]],m0=>({
 q:`<p>${m0.toLocaleString('en-GB')} tests are run and the overall error rate is to stay at 0.05. Dividing the threshold by the number of tests, what threshold must each single test meet? Give the answer multiplied by a million.</p>`,
 a:+(1e6*0.05/m0).toFixed(3),tol:.02,
 w:[[+(1e6*0.05*m0).toFixed(3),'Multiplying makes the test easier, not stricter.'],[+(1e6*0.05/Math.sqrt(m0)).toFixed(3),'Divide by the number of tests, not by its root.'],[+(1e6/m0).toFixed(3),'You left the 0.05 out.']],
 h:'Divide 0.05 by the number of tests, then multiply by a million.',
 s:`<p>$0.05/${m0}$, multiplied by a million, is ${r(1e6*0.05/m0)}.</p>`}));

group('Understand');
mcq('Faster than Moore','curve','Sequencing prices fell faster than computing prices. What does that imply for a laboratory?',
[['The bottleneck moves from making data to storing and reading it',1,'Right. The cheap part became the measurement.'],
 ['Computers became useless for biology',0,'The opposite: more data needs more computing.'],
 ['Sequencing is now free',0,'It is cheap, not free, and the analysis costs more than the run.'],
 ['Storage also became a hundred thousand times cheaper',0,'Storage followed the slower curve, which is the whole problem.']],
'Which cost fell faster, and which did not?',
'When data gets cheaper faster than the means of handling it, the scarce resource becomes analysis: storage, compute and the time of whoever interprets the result.');

mcq('What is actually big','text','A genome fits on a compact disc. Why is biological data still called big?',
[['The measurements behind the genome, and the number of samples, are far larger',1,'Right. Repetition and many kinds of measurement.'],
 ['Because DNA molecules are physically large',0,'Physical size has nothing to do with file size.'],
 ['Because every letter needs a byte',0,'Two bits is enough for four letters.'],
 ['Because genomes differ greatly in length between people',0,'Human genomes differ by a tiny fraction of their length.']],
'Compare the finished text with the raw reads.',
'Coverage multiplies the text by tens, quality values double it again, and a cohort multiplies it by thousands. Images and clinical records then arrive on top.');

multiq('Trouble with many layers','layers2','Which of these genuinely make multi-omics data hard?',
[['More features than samples, so models overfit',1],
 ['Layers that correlate only loosely with one another',1],
 ['The same tissue differing between morning and evening',1],
 ['There are always more samples than features',0],
 ['Bulk measurements averaging over mixed cell types',1],
 ['Each omics layer uses the same units, so they cannot be told apart',0]],
'Think about the shape of the table and about what an average hides.',
'Wide tables, loosely coupled layers, variation in space and time, and averaging over mixtures are the four real problems. Samples almost never outnumber features, and the units differ between layers rather than matching.');

mcq('Averaging','average','Why did single-cell methods become important?',
[['A bulk measurement divides a rare cell type away',1,'Right. The average hides the minority.'],
 ['Bulk measurements are less accurate for each molecule',0,'Bulk measurements are usually more accurate per molecule, not less.'],
 ['Single cells are cheaper to measure',0,'They are more expensive, which is why bulk was used for so long.'],
 ['Only single cells give the DNA sequence',0,'Bulk sequencing gives the genome perfectly well.']],
'What happens to a signal carried by one cell in a thousand?',
'Average a thousand cells and a signal from one of them is diluted a thousandfold. Single-cell and spatial methods keep the cells apart so such a signal survives.');

mcq('Reading a claim','real','A paper reports 400 genes associated with a disease. What do you ask first?',
[['How many genes were tested, and what correction was used',1,'Right. 400 of 20,000 at 0.05 is what noise alone gives.'],
 ['Whether the authors used a neural network',0,'The method matters less than the number of tests.'],
 ['Whether the genes are on the same chromosome',0,'That is a later question, not the first one.'],
 ['How large the effect sizes are',0,'Worth asking, but only after you know the result is not noise.']],
'Compare 400 with five per cent of the genes in a human.',
'Twenty thousand genes at a threshold of 0.05 produce about a thousand false alarms. Without correction, 400 hits is fewer than chance would give.');
};
