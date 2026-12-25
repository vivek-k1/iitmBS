const D=require('../dna.js'),A=require('../asm.js');
module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{
nm('dbgq',[['ATGGCAT',3],['GATTACAGATT',3],['CCGTACCGTA',4],['TTAGGCTTAG',3]],(s,k)=>{const G=D.dnGraph(D.dnKmers(s,k));return{
 q:`<p>How many nodes has the de Bruijn graph of the ${k}-mers of ${s}?</p>`,a:G.V.length,tol:.01,
 w:[[s.length-k+1,'That is the number of edges, one per k-mer.'],[s.length-k+2,'Repeated (k − 1)-mers are one node.']].filter(x=>x[0]!==G.V.length),
 h:'Count the distinct (k − 1)-mers.',s:`<p>The distinct ${k-1}-mers are ${G.V.join(', ')}: ${G.V.length} nodes.</p>`}});
mc('balq','In a directed graph, node X has 3 arrows in and 2 out; node Y has 1 in and 2 out; every other node is balanced, and the graph is connected. What exists?',
[['An Eulerian path from Y to X',1,'Right. Nearly balanced: start at the extra out, end at the extra in.'],['An Eulerian cycle',0,'A cycle needs every node balanced.'],['An Eulerian path from X to Y',0,'The start needs one more out than in.'],['No Eulerian path',0,'Two nodes off by one in opposite directions is allowed.']],
'Which node has an extra arrow out?','Y has one more out than in, X one more in than out: an Eulerian path from Y to X.');

group('Compute');
num('Edges in a de Bruijn graph','edges',[['ACGTACGTTG',3],['GGCATTCAGG',4],['TTTTTTTT',3]],(s,k)=>({q:`<p>How many edges has the de Bruijn graph built from all k-mers of ${s}, with $k=${k}$, counting repeats?</p>`,a:s.length-k+1,tol:.01,w:[[D.dnGraph(D.dnKmers(s,k)).V.length,'That is the number of nodes.'],[s.length-k,'There are n − k + 1 k-mers.']].filter(x=>x[0]!==s.length-k+1),h:'One edge per k-mer.',s:`<p>$${s.length}-${k}+1=${s.length-k+1}$ edges.</p>`}));
num('Out of balance','theorem',[['ATCGATCAGTCA'],['GCATTACGGATTC'],['TTACGTACGTT']],s=>{const d=A.asBal(D.dnGraph(D.dnKmers(s,3)).E),n=Object.keys(d).filter(v=>d[v].i!==d[v].o).length;return{q:`<p>In the de Bruijn graph of the 3-mers of ${s}, how many nodes are not balanced?</p>`,a:n,tol:.01,w:[[0,'A linear sequence leaves its first and last (k − 1)-mers out of balance, unless they are the same.']].filter(x=>x[0]!==n),h:'Only the start and end can be off.',s:`<p>${Object.keys(d).filter(v=>d[v].i!==d[v].o).join(' and ')||'none'}: ${n}.</p>`}});

group('Understand');
multiq('Eulerian cycles','theorem','Which degrees are possible for every node of an undirected graph with an Eulerian cycle?',[['2',1],['4',1],['1234567890',1],['3',0],['1',0]],'Each visit enters and leaves.','A cycle enters and leaves each node the same number of times, so every degree is even.');
mcq('Why de Bruijn','idea','Why is the de Bruijn graph better than the overlap graph for short reads?',
[['Finding a path through every edge is fast; through every node is not',1,'Right. Euler paths take linear time.'],['It has more nodes',0,'It usually has fewer.'],['It removes all repeats',0,'Repeats still give several paths.'],['It needs longer reads',0,'It works with short reads.']],
'Compare the two path problems.','An Eulerian path is found in time proportional to the number of edges; no fast algorithm is known for Hamiltonian paths.');
mcq('Raising k','many','What usually happens to the number of strings that fit the reads when k is raised?',
[['It falls, because fewer (k − 1)-mers repeat',1,'Right.'],['It rises',0,'Longer words repeat less often.'],['It stays the same',0,'It depends on repeats shorter than k.'],['It becomes zero',0,'The original always fits.']],
'What makes a node branch?','Branching comes from repeated (k − 1)-mers; longer k-mers repeat less, so fewer walks fit.');
};
