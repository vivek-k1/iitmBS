module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{
const tpm=(c,l)=>{const rate=c.map((x,i)=>x/l[i]),s=rate.reduce((a,b)=>a+b,0);return rate.map(x=>x/s*1e6)};

nm('tpm',[[400,2.0],[1200,0.5],[3000,1.0]],(c,l)=>{const C=[400,1200,50,3000],L=[2.0,0.5,5.0,1.0];
 const i=C.indexOf(c),v=tpm(C,L)[i];return{
 q:`<p>Four genes have counts 400, 1200, 50 and 3000 on lengths 2.0, 0.5, 5.0 and 1.0 kilobases. What is the TPM of the gene with ${c.toLocaleString('en-GB')} counts and length ${l.toFixed(1)}?</p>`,
 a:+v.toFixed(0),tol:2,
 w:[[+(c/(C.reduce((a,b)=>a+b,0))*1e6).toFixed(0),'That is counts per million: it ignores the length.'],[+(c/(C.reduce((a,b)=>a+b,0)/1e6)/l).toFixed(0),'That is RPKM: you divided by depth before length.'],[+(c/l).toFixed(0),'That is the rate, before scaling to a million.']],
 h:'Divide each count by its length first, then share out a million in proportion.',
 s:`<p>The rates are ${C.map((x,k)=>r(x/L[k],0)).join(', ')}, adding to ${r(C.reduce((a,b,k)=>a+b/L[k],0)-C[0]+C[0]/L[0],0)}. This gene's share of a million is ${r(v,0)}.</p>`}});

mc('vol','A gene changes by twenty per cent with a very small p value, and another doubles with a p value of 0.2. Which goes on the list?',
[['Possibly the first, probably neither on its own: size and certainty are different questions',1,'Right. You need both, and a reason why the size matters.'],
 ['The second, because doubling is a big change',0,'A large change measured badly is not evidence of anything.'],
 ['The first, because a small p value settles it',0,'A tiny but certain change may be biologically irrelevant.'],
 ['Both, since each passes one test',0,'Passing one of two thresholds is what the two thresholds exist to prevent.']],
'What does a p value say, and what does a fold change say?',
'A p value says how sure you are that something changed; a fold change says by how much. A volcano plot exists because you have to read the two together, and because what counts as a meaningful size depends on the biology.');

mc('mixq','Two tumours differ in hundreds of immune genes. What is the first alternative explanation?',
[['One tumour simply contains more immune cells',1,'Right. Composition, not behaviour.'],
 ['The immune genes are longer than average',0,'Length is divided out by TPM and affects both samples alike.'],
 ['The immune genes were sequenced more deeply',0,'Depth applies to the whole library, not to a set of genes.'],
 ['Immune genes are known to be noisy',0,'Not a general property, and it would not produce a consistent shift.']],
'What exactly does a bulk measurement average over?',
'Bulk expression is the mean over the cells present, weighted by how common each type is. A change in proportions produces exactly the same signal as a change in behaviour, and bulk data cannot separate them.');

group('Compute');
num('Counts per million','depth',[[1200,8e6],[340,2.4e6],[95000,41e6]],(c,tot)=>({
 q:`<p>A gene has ${c.toLocaleString('en-GB')} reads in a library of ${(tot/1e6).toFixed(1)} million reads. What is its value in counts per million?</p>`,
 a:+(c/tot*1e6).toFixed(3),tol:.05,
 w:[[+(tot/c).toFixed(3),'That is the formula upside down.'],[+(c/tot).toFixed(3),'You forgot the million.'],[+(c*1e6).toFixed(3),'Divide by the library size first.']],
 h:'Share of the library, times a million.',
 s:`<p>$${c}/${tot}\\cdot10^6=${r(c/tot*1e6,1)}$.</p>`}));

num('RPKM','length',[[1200,8e6,0.5],[400,8e6,2.0],[3000,12e6,1.4]],(c,tot,l)=>({
 q:`<p>A gene of ${l.toFixed(1)} kilobases has ${c.toLocaleString('en-GB')} reads in a library of ${(tot/1e6).toFixed(1)} million. What is its RPKM?</p>`,
 a:+(c/(tot/1e6)/l).toFixed(3),tol:.1,
 w:[[+(c/(tot/1e6)).toFixed(3),'That is counts per million: the length is still to be divided out.'],[+(c/(tot/1e6)*l).toFixed(3),'Longer genes collect more reads, so divide by the length.'],[+(c/l).toFixed(3),'The library size has to come into it.']],
 h:'Counts per million, then divided by the length in kilobases.',
 s:`<p>$${c}/${tot/1e6}/${l}=${r(c/(tot/1e6)/l,1)}$.</p>`}));

num('TPM from three genes','length',[[[300,900,600],[1.5,0.6,3.0],0],[[120,480,60],[2.0,1.0,0.5],1]],(C,L,i)=>{
 const rate=C.map((c,k)=>c/L[k]),s=rate.reduce((a,b)=>a+b,0),v=rate[i]/s*1e6;return{
 q:`<p>Three genes have counts ${C.join(', ')} on lengths ${L.map(x=>x.toFixed(1)).join(', ')} kilobases. What is the TPM of gene ${i+1}?</p>`,
 a:+v.toFixed(0),tol:2,
 w:[[+(C[i]/C.reduce((a,b)=>a+b,0)*1e6).toFixed(0),'That ignores the lengths.'],[+(rate[i]).toFixed(0),'That is the rate before scaling to a million.'],[+(C[i]/L[i]/C.reduce((a,b)=>a+b,0)*1e6).toFixed(0),'Divide by the sum of the rates, not by the sum of the counts.']],
 h:'Rates first, then each rate as a share of their total, times a million.',
 s:`<p>Rates ${rate.map(x=>r(x,0)).join(', ')}, total ${r(s,0)}. Gene ${i+1} takes ${r(v,0)} of the million.</p>`}});

num('Hidden in the average','mix',[[0.05,200,4],[0.2,150,10],[0.02,500,2]],(sh,a,b)=>{const bulk=sh*a+(1-sh)*b;return{
 q:`<p>A gene sits at ${a} in one cell type and ${b} in every other cell. That type makes up ${(100*sh).toFixed(0)} per cent of the tissue. What does a bulk measurement read? Give one decimal place.</p>`,
 a:+bulk.toFixed(3),tol:.05,
 w:[[a,'That is the value inside the loud cells, not the average over the tissue.'],[+((a+b)/2).toFixed(3),'The average has to be weighted by how common each type is.'],[+(sh*a).toFixed(3),'The other cells contribute too.']],
 h:'Weight each value by the share of cells that has it.',
 s:`<p>$${sh}\\cdot${a}+${r(1-sh,2)}\\cdot${b}=${r(bulk,1)}$.</p>`}});

group('Understand');
mcq('Why TPM','length','Why do TPM values add up to the same total in every sample, while RPKM values do not?',
[['TPM divides by the total of the length-corrected rates, so the scaling happens last',1,'Right, and that is the whole difference.'],
 ['TPM uses a different definition of gene length',0,'Both use the same length.'],
 ['RPKM is computed from raw reads and TPM from mapped reads',0,'Both start from mapped counts.'],
 ['TPM corrects for GC content as well',0,'Neither measure does that.']],
'In which order does each measure divide by depth and by length?',
'RPKM divides by depth first, so the length correction afterwards changes the total. TPM corrects length first and then shares out exactly a million, so every sample sums to a million and a value is a share.');

mcq('Two libraries','depth','A gene has 10,000 reads in sample A and 5,000 in sample B. What is the first thing to check?',
[['The library sizes of the two samples',1,'Right. Depth doubles every count.'],
 ['The length of the gene',0,'The same gene has the same length in both samples.'],
 ['Whether the gene has introns',0,'Not what makes raw counts incomparable between samples.'],
 ['The GC content of the reads',0,'A second-order effect compared with depth.']],
'What would happen to every count if one sample were sequenced twice as deeply?',
'Raw counts scale with depth, so a twofold difference in library size produces a twofold difference in every gene. Normalise first, compare afterwards.');

multiq('When single cell','single','For which questions is single-cell RNA-seq the right tool rather than bulk?',
[['Which cell type responds to the drug',1],
 ['Finding a population that makes up two per cent of the tissue',1],
 ['Whether the difference between samples is composition or behaviour',1],
 ['Measuring a lowly expressed gene as accurately as possible',0],
 ['Running two hundred patient samples on a small budget',0]],
'What does keeping the cells apart buy, and what does it cost?',
'Single cell answers which cells, finds rare populations and separates composition from behaviour. It costs depth per cell and money per sample, so for accurate measurement of one gene across many samples bulk is still better.');

mcq('False discovery rate','many','Reporting 300 genes at a false discovery rate of 0.05 means what?',
[['About 15 of the 300 are expected to be wrong',1,'Right: a share of the list, not a chance of any error.'],
 ['There is a 5 per cent chance that any gene on the list is wrong overall',0,'That is the family-wise error rate, which is a stricter promise.'],
 ['Each gene has a p value below 0.05',0,'The cut-off used is usually far smaller than 0.05.'],
 ['At most 15 genes really changed',0,'It says how many on the list are wrong, not how many are real.']],
'What exactly is the rate a share of?',
'The false discovery rate controls the share of mistakes among the genes you report. It is a weaker promise than allowing no error at all, and a more useful one when you expect many real changes.');
};
