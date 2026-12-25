const N=require('../net.js'),C=require('../comm.js');
module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{
const Q=(E,part)=>{const g=N.ngBuild(E.map(e=>[''+e[0],''+e[1]]));return C.cmQ(g,g.lab.map(l=>part[+l]))};

nm('qq',[[[[0,1],[1,2],[0,2],[3,4],[4,5],[3,5],[2,3]],[0,0,0,1,1,1],'two triangles joined by one edge, split into the two triangles'],
 [[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[3,4]],[0,0,0,0,1,1,1,1],'two squares joined by one edge, split into the two squares'],
 [[[0,1],[0,2],[1,2],[0,3],[1,3],[2,3],[4,5],[3,4]],[0,0,0,0,1,1],'four fully joined nodes plus a pair, joined by one edge, split into the four and the pair']],(E,p,nm2)=>{const q=Q(E,p);return{
 q:`<p>What is the modularity of ${nm2}? Give three decimal places.</p>`,
 a:+q.toFixed(3),tol:.002,
 w:[[0,'That is the value for everything in one group.'],[+(E.filter(e=>p[e[0]]===p[e[1]]).length/E.length).toFixed(3),'That is only the share of edges inside. Subtract what chance expects.'],[+(q/2).toFixed(3),'Each group contributes its own term; add them.']],
 h:'For each group: edges inside over m, minus the square of its degree sum over 2m.',
 s:`<p>$m=${E.length}$. Adding the two groups\u2019 terms gives $Q=${r(q,3)}$.</p>`}});

mc('linkq','Clusters {A,B} and {C} have pairwise distances A–C = 6 and B–C = 5. What is their distance under complete linkage?',
[['6',1,'Right. Complete linkage takes the farthest pair.'],['5',0,'That is single linkage, the closest pair.'],['5.5',0,'That is average linkage.'],['11',0,'Linkage does not add distances.']],
'Closest, farthest or average pair?',
'Complete linkage uses the maximum distance between members, here 6. Single would use 5 and average 5.5.');

mc('gnq','Why does Girvan–Newman recompute edge betweenness after every removal?',
[['Removing a bridge shifts shortest paths onto the remaining edges',1,'Right. Another bridge may now carry the traffic.'],
 ['To keep the number of edges fixed',0,'Edges are removed and never put back.'],
 ['Because betweenness changes randomly',0,'It is deterministic; it changes because the graph does.'],
 ['It does not need to; one computation is enough',0,'Then a second parallel bridge would never be found.']],
'If two bridges join two groups, what happens to the second when the first is cut?',
'Paths that used the removed edge now go another way, often over a second bridge, whose betweenness jumps. Without recomputing, the method would cut edges inside communities.');

group('Compute');
num('One group\u2019s term','q',[[3,7,7],[6,13,9],[10,40,22]],(Lc,dc,m)=>({
 q:`<p>A network has ${m} edges. One group has ${Lc} edges inside it and a degree sum of ${dc}. What does it contribute to $Q$? Give four decimal places.</p>`,
 a:+(Lc/m-Math.pow(dc/(2*m),2)).toFixed(4),tol:.0006,
 w:[[+(Lc/m).toFixed(4),'You left out what chance expects.'],[+(Lc/m-dc/(2*m)).toFixed(4),'The expected share is squared.'],[+(Lc/(2*m)-Math.pow(dc/(2*m),2)).toFixed(4),'Edges inside are divided by m, not 2m.']],
 h:'Edges inside over m, minus the square of the degree sum over 2m.',
 s:`<p>$${Lc}/${m}-(${dc}/${2*m})^2=${r(Lc/m-Math.pow(dc/(2*m),2),4)}$.</p>`}));

num('Average linkage','hier',[[[6,5],[4,5]],[[3,7],[2,8]],[[10,9,9,8],[]]],(a,b)=>{const v=a.concat(b);return{
 q:`<p>The pairwise distances between the members of two clusters are ${v.join(', ')}. What is the distance between the clusters under average linkage? Give two decimal places.</p>`,
 a:+(v.reduce((s,x)=>s+x,0)/v.length).toFixed(3),tol:.006,
 w:[[Math.min(...v),'That is single linkage.'],[Math.max(...v),'That is complete linkage.'],[v.reduce((s,x)=>s+x,0),'Divide by the number of pairs.']],
 h:'The mean of all pairwise distances.',
 s:`<p>$(${v.join('+')})/${v.length}=${r(v.reduce((s,x)=>s+x,0)/v.length,2)}$.</p>`}});

group('Understand');
mcq('One group','q','What is the modularity of a split that puts every node into a single group?',
[['0',1,'Right. Every edge is inside, and chance expects exactly that.'],['1',0,'The expected share is subtracted.'],['It depends on the network',0,'It is always 0.'],['Negative',0,'Negative values need groups sparser than chance.']],
'With one group, the share inside is 1 and the expected share is 1.',
'$L_c/m=1$ and $(d_c/2m)^2=1$, so $Q=0$ for any network.');

multiq('Limits of modularity','limit','Which statements are true?',
[['It can merge small genuine communities in a large network',1],['Many different splits can score almost the same',1],['The highest-scoring split need not match the real groups',1],['Maximising it exactly is easy for large networks',0],['A higher Q always means a more biological split',0]],
'Think of the resolution limit and of the karate club.',
'The resolution limit, near-degenerate maxima and the karate club\u2019s real split scoring below the best all show that Q is a guide, not the truth. Exact maximisation is computationally hard.');

mcq('Louvain','louvain','Why does the Louvain method give slightly different answers on different runs?',
[['The order in which nodes are visited changes which moves are made',1,'Right. Greedy moves depend on the order.'],['It adds random edges',0,'It never changes the network.'],['It uses a different formula for Q each time',0,'The formula is fixed.'],['It removes edges at random',0,'That is not how it works; it moves nodes between groups.']],
'Is a greedy method order-independent?',
'Each node moves to the best neighbouring group given the current state, so the visiting order matters. Several runs and a consensus over them give a stable answer.');

mcq('Guilt by association','real','An unknown protein falls into a community full of DNA-repair proteins. What is the sound conclusion?',
[['It is a good candidate for a role in DNA repair, to be tested',1,'Right. A hypothesis, not a result.'],['It certainly repairs DNA',0,'Communities are statistical; members can have other roles.'],['Nothing can be said',0,'Function clusters in networks, so the grouping is informative.'],['It must be a hub',0,'Membership says nothing about its degree.']],
'How strong is the evidence from a shared community?',
'Proteins in the same community often share a function, which makes guilt by association a useful first guess. It still needs an experiment.');
};
