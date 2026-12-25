module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{
const G=3.055e9;

mc('gel','On a Sanger gel, which band is read first and why?',
[['The lowest one, because the shortest chain stopped at the first letter',1,'Right. Length is position.'],
 ['The highest one, because it is the complete copy',0,'The longest chain stopped last, so it gives the final letter.'],
 ['The brightest one, because it has the most copies',0,'Brightness says how often a chain stopped there, not where it is.'],
 ['Whichever is in lane A, because the sequence starts with A',0,'The lanes say which letter, not which position.']],
'What does the length of a chain tell you?',
'A chain of length one stopped at the first letter, so the lowest band is position one. Reading upwards spells the new strand from its start.');

mc('tech','Which technology needs no copying of the sample by PCR before reading?',
[['Oxford Nanopore',1,'Right, and the same holds for Pacific Biosciences.'],
 ['Illumina',0,'Illumina amplifies fragments into clusters before reading them.'],
 ['Sanger sequencing',0,'A Sanger reaction amplifies the template as it copies it.'],
 ['Microarrays',0,'Not a sequencing method at all, and the material is usually amplified.']],
'Which method reads a single molecule as it is?',
'Nanopore reads the change in current as one molecule passes through a pore, and Pacific Biosciences watches one molecule being copied. Neither needs the sample amplified first.');

nm('cov',[[10],[2],[30],[1]],C=>{const u=Math.exp(-C);return{
 q:`<p>Reads land at random and the coverage is ${C}. What percentage of the genome is read no times at all? Give two decimal places.</p>`,
 a:+(100*u).toFixed(3),tol:.02,
 w:[[0,'An average of '+C+' does not mean every place was reached.'],[+(100/C).toFixed(3),'The share is not one over the coverage.'],[+(100*(1-u)).toFixed(3),'That is the share that was covered.']],
 h:'The number of reads over one letter is Poisson with mean equal to the coverage.',
 s:`<p>$e^{-${C}}=${r(u,4)}$, which is ${r(100*u,2)} per cent.</p>`}});

group('Compute');
num('Coverage from reads','cover',[[400,150,30],[120,10000,5],[900,100,100]],(n,L,g)=>{const C=n*1e6*L/(g*1e6);return{
 q:`<p>A run gives ${n} million reads of ${L.toLocaleString('en-GB')} letters each, on a genome of ${g} million letters. What is the coverage?</p>`,
 a:+C.toFixed(3),tol:.05,
 w:[[+(n*1e6/(g*1e6)).toFixed(3),'Each read covers more than one letter. Multiply by the read length.'],[+(g*1e6/(n*1e6*L)).toFixed(3),'That is the formula upside down.'],[+(n*L).toFixed(3),'You left the genome out.']],
 h:'Total letters read, divided by the length of the genome.',
 s:`<p>$${n}\\cdot10^6\\cdot${L}/(${g}\\cdot10^6)$ gives a coverage of ${r(C,2)}.</p>`}});

num('Reads needed','cover',[[30,150],[20,10000],[100,100]],(C,L)=>{const N=C*G/L/1e6;return{
 q:`<p>How many million reads of ${L.toLocaleString('en-GB')} letters are needed for a coverage of ${C} on a genome of 3.055 billion letters?</p>`,
 a:+N.toFixed(3),tol:.05,
 w:[[+(C*G/1e6).toFixed(3),'Each read is longer than one letter.'],[+(G/L/1e6).toFixed(3),'That is a coverage of one.'],[+(C*L/1e6).toFixed(3),'The genome has to come into it.']],
 h:'Turn the coverage formula round and solve for the number of reads.',
 s:`<p>$${C}\\cdot3.055\\cdot10^9/${L}$ is about ${r(N,2)} million reads.</p>`}});

num('Gaps left behind','cover',[[5,150],[3,1000],[8,150]],(C,L)=>{const N=C*G/L,g=N*Math.exp(-C)/1000;return{
 q:`<p>A genome of 3.055 billion letters is read at a coverage of ${C} with reads of ${L.toLocaleString('en-GB')} letters. About how many thousand separate gaps are expected?</p>`,
 a:+g.toFixed(3),tol:.5,
 w:[[+(G*Math.exp(-C)/1000).toFixed(3),'That is how many letters go unread, not how many gaps they form.'],[+(N/1000).toFixed(3),'Only the reads that leave a hole behind them count.'],[+(Math.exp(-C)*1000).toFixed(3),'Multiply by the number of reads.']],
 h:'The expected number of gaps is the number of reads times the uncovered share.',
 s:`<p>$N=${C}\\cdot3.055\\cdot10^9/${L}$, and $N\\,e^{-${C}}$ is about ${r(g,1)} thousand gaps.</p>`}});

num('Deep enough','cover',[[1],[0.1],[5]],pc=>{const C=-Math.log(pc/100);return{
 q:`<p>What coverage leaves ${pc} per cent of the genome unread? Give two decimal places.</p>`,
 a:+C.toFixed(3),tol:.02,
 w:[[+(100/pc).toFixed(3),'The relationship is a logarithm, not a reciprocal.'],[+(pc/100).toFixed(3),'That is the share itself.'],[+(Math.log10(100/pc)).toFixed(3),'Natural logarithm, not base ten.']],
 h:'Set the uncovered share equal to the target and take logarithms.',
 s:`<p>$e^{-C}=${pc/100}$ gives $C=-\\ln(${pc/100})$, about ${r(C,2)}.</p>`}});

group('Understand');
mcq('Why so deep','cover','Why run a clinical genome at thirtyfold rather than fivefold coverage?',
[['To outvote sequencing errors at each place, not only to close gaps',1,'Right. Gaps are nearly closed by five; errors are not.'],
 ['Because fivefold leaves a third of the genome unread',0,'That is a coverage of one. Fivefold leaves under one per cent.'],
 ['Because the machine cannot run below thirtyfold',0,'Any depth can be run; it is a choice about cost.'],
 ['Because longer reads need higher coverage',0,'Longer reads need fewer reads, not deeper coverage.']],
'At a coverage of five, how much of the genome is still unread?',
'At fivefold, under one per cent goes unread. The extra depth buys confidence at each place: enough independent reads for the true letter to outvote the machine, and for variants present in only some cells to be seen.');

mcq('Repeats','repeat','A genome has a 5,000-letter repeat. Reads are 300 letters. What goes wrong?',
[['Reads from inside the repeat are identical, so their position is unknown',1,'Right, and the assembly breaks there.'],
 ['The repeat is sequenced at lower coverage',0,'It is sequenced at the same depth; the problem is placing the reads.'],
 ['The repeat has more sequencing errors',0,'Error rates do not depend on whether a sequence repeats.'],
 ['The repeat cannot be amplified',0,'Amplification is not what fails here.']],
'What distinguishes a read from the first copy from a read from the second?',
'Nothing distinguishes them, because the sequence is the same. Only a read long enough to reach unique sequence at both ends can say which copy it came from.');

multiq('Picking a machine','long','For which jobs would you choose long reads?',
[['Assembling a bacterial genome with no reference',1],
 ['Resolving a repeat longer than a short read',1],
 ['Finding large rearrangements',1],
 ['Calling single letters as cheaply as possible in a well-mapped genome',0],
 ['Reading modified bases without a separate treatment',1]],
'Which problems are about structure, and which about single letters?',
'Long reads win wherever structure is the question: assembly without a reference, repeats, rearrangements, phasing and modified bases. For cheap, accurate single-letter calls against a reference, short reads remain the better buy.');

mcq('Which strand','chain','Sanger sequencing reads the strand that the enzyme built. What does that mean for the result?',
[['The sequence you read is the complement of the template, written backwards relative to it',1,'Right. The new strand is the reverse complement of the template.'],
 ['The sequence you read is the template itself',0,'The template is the mould; you measure the copy.'],
 ['The two are identical, so it does not matter',0,'They are complementary, not identical.'],
 ['Only the template can be read by machine',0,'The machine reads what was synthesised.']],
'What is built opposite a template strand?',
'Every method that sequences by synthesis gives you the new strand. Recovering the template means taking the reverse complement, which is why orientation has to be tracked through a whole pipeline.');
};
