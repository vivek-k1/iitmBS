module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{
nm('n2q',[[5],[12],[20],[100]],n=>({
 q:`<p>How many possible directed regulatory edges are there among ${n} genes, self-loops included?</p>`,
 a:n*n,tol:.01,w:[[n*(n-1),'That leaves out the self-loops.'],[n*(n-1)/2,'Edges are directed, and self-loops count.'],[2*n,'Every ordered pair is possible.']],
 h:'Every ordered pair, including a gene with itself.',s:`<p>$${n}^2=${n*n}$.</p>`}));

nm('miq',[[0.6],[0.8],[0.9],[0.3]],c=>({
 q:`<p>Two genes have correlation $r=${c}$ across many conditions. Assuming normal data, what is their mutual information in nats? Give three decimal places.</p>`,
 a:+(-0.5*Math.log(1-c*c)).toFixed(3),tol:.0015,
 w:[[+(-Math.log(1-c*c)).toFixed(3),'Remember the factor one half.'],[+(-0.5*Math.log(1-c)).toFixed(3),'Use r squared.'],[+(-0.5*Math.log2(1-c*c)).toFixed(3),'That is in bits; use the natural logarithm.']],
 h:'I = −½ ln(1 − r²).',s:`<p>$-\\tfrac12\\ln(1-${c}^2)=-\\tfrac12\\ln(${r(1-c*c,4)})=${r(-0.5*Math.log(1-c*c),3)}$.</p>`}));

mc('repq','Which representation of a signalling network carries the most information?',
[['Stoichiometric',1,'Right. It writes every step as a balanced reaction.'],['Causal',0,'It adds direction and sign, but not the reactions.'],['Connectivity',0,'It says only who interacts.'],['All carry the same',0,'Each needs more knowledge than the last.']],
'Which one could you turn into a matrix S?','Connectivity, then causal (direction and sign), then stoichiometric (balanced reactions, so matrix methods apply).');

group('Compute');
num('Cascade gain','trans',[[3,10],[4,5],[2,100]],(s,g)=>({
 q:`<p>A cascade has ${s} stages after the receptor, and each active molecule activates ${g} molecules of the next stage. Starting from one active receptor, how many molecules are active at the last stage?</p>`,
 a:Math.pow(g,s),tol:.01,w:[[g*s,'Gain multiplies at each stage; it does not add.'],[Math.pow(g,s+1),'Count the stages after the receptor only.'],[Math.pow(s,g),'Gain to the power of the stages, not the other way.']],
 h:'Multiply by the gain once per stage.',s:`<p>$${g}^${s}=${Math.pow(g,s)}$.</p>`}));

num('Boolean state space','rules',[[3],[10],[20]],n=>({
 q:`<p>A Boolean network has ${n} genes. How many states can it be in?</p>`,
 a:Math.pow(2,n),tol:.01,w:[[2*n,'Each gene doubles the number of states.'],[n*n,'Each gene is on or off, independently.'],[Math.pow(2,n)-1,'All-off is a state too.']],
 h:'Each gene is on or off.',s:`<p>$2^{${n}}=${Math.pow(2,n)}$.</p>`}));

group('Understand');
multiq('Indirect edges','mi','Which pairs would correlate in expression even without a direct edge between them?',
[['A factor and the target of its target',1],['Two targets of the same factor',1],['Two genes regulated by unrelated factors, with independent regulators',0],['A gene and an unrelated gene in another pathway',0]],
'Think of a path of length two.','Correlation flows along paths: through a middleman (A to B to D), and from a shared cause (B and C both driven by A).');

multiq('Finding protein interactions','detect','Which are computational ways to predict that two proteins interact?',
[['Their domains are fused in another species',1],['Their genes are neighbours across many genomes',1],['They are present or absent together across species',1],['Yeast two-hybrid',0],['Affinity purification with mass spectrometry',0]],
'Which of these need no laboratory?','Domain fusion, conserved neighbourhood, phylogenetic profiles and co-evolution are computational; two-hybrid and affinity purification are experiments.');

mcq('Attractors','rules','Two genes repress each other. Where does such a switch settle?',
[['In one of two stable states, one gene on and the other off',1,'Right. That is a switch.'],['In a single state with both on',0,'Each represses the other.'],['It always oscillates',0,'A ring of three repressors oscillates; two make a switch.'],['It never settles',0,'With few states it must repeat.']],
'What happens if A is on and B is off?','A on keeps B off, and B off keeps A on: a stable state. The reverse is the other one.');
};
