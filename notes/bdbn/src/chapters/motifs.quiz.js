module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{

nm('zq',[[40,7,3],[70,11,4],[203,47,12],[1812,300,40]],(a,mu,sd)=>({
 q:`<p>A pattern occurs ${a} times in a real network and ${mu} ± ${sd} times in randomised versions. What is its z score? Give one decimal place.</p>`,
 a:+((a-mu)/sd).toFixed(3),tol:.06,
 w:[[+(a/mu).toFixed(3),'That is a ratio. The z score measures distance in standard deviations.'],[a-mu,'Divide the difference by the spread.'],[+((a-mu)/(sd*sd)).toFixed(3),'Divide by the standard deviation, not the variance.']],
 h:'Difference from the random mean, in units of the random spread.',
 s:`<p>$(${a}-${mu})/${sd}=${r((a-mu)/sd,1)}$.</p>`}));

mc('censq','A complete graph on 10 nodes is tested for triangle motifs against degree-preserving random networks. What is the result?',
[['No pattern can be a motif: the only network with those degrees is the original',1,'Right. The random ensemble has no spread.'],
 ['The triangle is a strong motif, since there are 120 of them',0,'Being common is not enough; the random networks have 120 too.'],
 ['The four-node cycle is a motif instead',0,'Every pattern is counted the same in the original and the random versions.'],
 ['The triangle is an anti-motif',0,'Real and random counts are equal.']],
'Can any edge be switched in a complete graph?',
'Every pair is already joined, so no switch is possible and every random network is the original. With nothing to differ from, no subgraph can be over-represented.');

nm('pdiq',[[6,12,20],[10,40,90],[8,30,56]],(lost,after,before)=>({
 q:`<p>Before node v is removed, ${before} ordered pairs of the other nodes can reach each other. Afterwards ${before-lost} still can. What is v's pairwise disconnectivity index? Give three decimal places.</p>`,
 a:+(lost/before).toFixed(3),tol:.002,
 w:[[+((before-lost)/before).toFixed(3),'That is the share still connected.'],[lost,'Divide by the number of pairs connected before.'],[+(lost/(before-lost)).toFixed(3),'Divide by the pairs connected before, not after.']],
 h:'Pairs that lost their connection, over pairs that had one.',
 s:`<p>$${lost}/${before}=${r(lost/before,3)}$.</p>`}));

group('Compute');
num('Counting triples','census',[[10],[30],[100]],n=>({
 q:`<p>A census of three-node subgraphs looks at every set of three nodes. How many sets is that for ${n} nodes?</p>`,
 a:n*(n-1)*(n-2)/6,tol:.1,
 w:[[n*(n-1)*(n-2),'The order of the three does not matter: divide by 3! = 6.'],[n*(n-1)/2,'That counts pairs, not triples.'],[n*n*n,'Nodes cannot repeat, and order does not matter.']],
 h:'n choose 3.',
 s:`<p>$\\binom{${n}}{3}=${n*(n-1)*(n-2)/6}$.</p>`}));

num('Spread of the ensemble','z',[[40,10],[25,4],[90,6]],(a,z)=>({
 q:`<p>A pattern appears ${a} times in the real network, with a z score of ${z}. The random networks average 10. What is the standard deviation of the random counts? Give two decimal places.</p>`,
 a:+((a-10)/z).toFixed(3),tol:.01,
 w:[[+(z/(a-10)).toFixed(3),'Turn the formula round correctly: σ = (N_real − mean)/Z.'],[+((a-10)*z).toFixed(3),'Divide by the z score.'],[+(a/z).toFixed(3),'Subtract the random mean first.']],
 h:'Rearrange the z score for the standard deviation.',
 s:`<p>$\\sigma=(${a}-10)/${z}=${r((a-10)/z,2)}$.</p>`}));

group('Understand');
multiq('What to keep','keep','Which properties should degree-preserving random networks share with the real one?',
[['Number of nodes',1],['Number of edges',1],['Every node\u2019s degree',1],['Betweenness centrality',0],['The count of the pattern being tested',0]],
'Keep what you are not testing.',
'Nodes, edges and degrees are kept so that only the wiring differs. Keeping the pattern count would make the test pointless, and betweenness changes as soon as edges move.');

mcq('Switching edges','config','What advantage does edge switching have over the configuration model?',
[['It never creates self-loops or duplicate edges, and keeps each degree exactly',1,'Right. Bad switches are simply skipped.'],
 ['It changes the degree distribution to a Poisson one',0,'Both methods keep the degrees.'],
 ['It needs no repetition',0,'Many switches are needed to scramble a network.'],
 ['It keeps the number of motifs fixed',0,'That would defeat the purpose.']],
'What can go wrong when stubs are paired at random?',
'Random pairing of stubs can join a node to itself or join the same pair twice. Switching rejects such moves, so the result is always a simple graph with the original in- and out-degrees.');

mcq('What the feed-forward loop does','ffl','In a coherent feed-forward loop where Z needs both X and Y, what happens to a very brief pulse of X?',
[['It is ignored, because Y does not build up in time',1,'Right. The loop filters out short signals.'],
 ['It is amplified',0,'Nothing in the loop amplifies.'],
 ['Z responds immediately',0,'Z has to wait for Y.'],
 ['Z switches on and stays on',0,'Without a persistent signal it never switches on.']],
'What must happen before Z can respond?',
'Z needs Y, and Y needs time to accumulate under X. A pulse shorter than that delay ends before Z can respond, so only persistent signals get through.');

mcq('A bi-fan','family','Which pattern is a bi-fan?',
[['Two regulators each controlling the same two targets',1,'Right. Four nodes, four arrows.'],
 ['One regulator controlling two targets',0,'That is a fan-out of three nodes.'],
 ['A regulator reaching a target through two intermediates',0,'That is the bi-parallel.'],
 ['Three genes in a cycle',0,'That is a feedback loop.']],
'Bi- means two of something.',
'In a bi-fan, regulators X and Y both act on targets Z and W. It is a motif in regulatory and neuronal networks.');
};
