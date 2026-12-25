const D=require('../dna.js');
module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{
nm('kq',[[12,4],[50,10],[100,3],[13,5]],(n,k)=>({
 q:`<p>How many k-mers, counting repeats, does a sequence of ${n} letters have for $k=${k}$?</p>`,
 a:n-k+1,tol:.01,w:[[n-k,'The first window starts at position 1, the last at n − k + 1.'],[n,'The window cannot run past the end.'],[Math.floor(n/k),'Windows overlap; they slide one letter at a time.']].filter(x=>x[0]!==n-k+1),
 h:'n − k + 1.',s:`<p>$${n}-${k}+1=${n-k+1}$.</p>`}));
mc('hamq','In an overlap graph, what does a solution of the assembly problem correspond to?',
[['A path through every node exactly once',1,'Right. A Hamiltonian path.'],['A path through every edge exactly once',0,'That is an Euler path, used in the next chapter.'],['The shortest path between two nodes',0,'Every read must be used.'],['A spanning tree',0,'The answer is a single path, a string.']],
'Nodes are k-mers. What must the string use?','Each k-mer must appear once in the string, so the path visits every node once: a Hamiltonian path.');

group('Compute');
num('Possible k-mers','def',[[3],[5],[10]],k=>({q:`<p>How many different k-mers over A, C, G and T exist for $k=${k}$?</p>`,a:Math.pow(4,k),tol:.01,w:[[4*k,'Each position has four choices, multiplied.'],[Math.pow(k,4),'Four to the power k, not k to the power four.']].filter(x=>x[0]!==Math.pow(4,k)),h:'Four choices at each of k positions.',s:`<p>$4^{${k}}=${Math.pow(4,k)}$.</p>`}));
num('Length from k-mers','graph',[[16,3],[40,5],[98,4]],(N,k)=>({q:`<p>A Hamiltonian path uses ${N} k-mers with $k=${k}$. How long is the string it spells?</p>`,a:N+k-1,tol:.01,w:[[N*k,'k-mers overlap by k − 1 letters.'],[N,'The first k-mer adds k letters, every other one adds one.']],h:'k letters for the first, then one per k-mer.',s:`<p>$${N}+${k}-1=${N+k-1}$.</p>`}));
num('Uncovered share','cover',[[1],[3],[5]],c=>({q:`<p>Reads are placed at random at coverage $c=${c}$. Roughly what share of the genome is not read at all? Give three decimal places.</p>`,a:+Math.exp(-c).toFixed(3),tol:.0015,w:[[+(1/c).toFixed(3),'The share falls exponentially, not as 1/c.'],[+(1-Math.exp(-c)).toFixed(3),'That is the share covered.']].filter(x=>Math.abs(x[0]-Math.exp(-c))>.002),h:'e to the minus c.',s:`<p>$e^{-${c}}=${r(Math.exp(-c),3)}$.</p>`}));
num('Pairwise comparisons','hard',[[1000],[100000],[1000000]],n=>({q:`<p>Building an overlap graph compares every read with every other. About how many ordered comparisons are needed for ${n.toLocaleString('en-GB')} reads? Give the answer in millions.</p>`,a:+(n*(n-1)/1e6).toFixed(3),tol:Math.max(.002,n*(n-1)/1e6*0.001),w:[[+(n/1e6).toFixed(3),'Every pair, not every read.']],h:'n(n − 1).',s:`<p>$${n}\\cdot${n-1}=${n*(n-1)}$ comparisons, which is ${r(n*(n-1)/1e6,3)} million.</p>`}));

group('Understand');
multiq('Why assembly is hard','trouble','Which of these make genome assembly hard?',
[['Reads are short',1],['There are very many reads',1],['Some reads contain errors',1],['Repeats longer than a read',1],['DNA has only four letters, so reads cannot be compared',0]],
'Think about what an assembler cannot know from a read.','Short reads, huge numbers, errors and repeats all make it hard. Four letters are no obstacle to comparison.');
multiq('Overlap edges','graph','For 3-mers, which pairs are joined by an arrow from the first to the second in an overlap graph?',
[['CAT to ATT',1],['TTA to TAC',1],['ACG to CGA',1],['ATT to CAT',0],['GCA to ACG',0]],
'The last two letters of the first must be the first two of the second.','CAT→ATT, TTA→TAC and ACG→CGA overlap in two letters. ATT ends in TT, not CA; GCA ends in CA, not AC.');
};
