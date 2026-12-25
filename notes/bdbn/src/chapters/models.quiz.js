module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{
const pois=(k,l)=>{let f=1;for(let i=2;i<=k;i++)f*=i;return Math.exp(-l)*Math.pow(l,k)/f};

nm('erq',[[1000,0.004],[500,0.01],[2000,0.0015]],(n,p)=>({
 q:`<p>A random network $G(n,p)$ has ${n.toLocaleString('en-GB')} nodes and $p=${p}$. What is the expected average degree? Give two decimal places.</p>`,
 a:+(p*(n-1)).toFixed(3),tol:.006,
 w:[[+(p*n*(n-1)/2).toFixed(3),'That is the expected number of edges.'],[+(p*(n-1)/2).toFixed(3),'Each node has n − 1 chances to be joined.'],[p,'That is the chance for one pair, which is also the expected clustering.']],
 h:'Each node has n − 1 possible partners, each joined with probability p.',
 s:`<p>$\\langle k\\rangle=p(n-1)=${p}\\cdot${n-1}=${r(p*(n-1),2)}$.</p>`}));

mc('wsq','In a Watts–Strogatz network with no rewiring at all, which node properties are the same for every node?',
[['Degree, clustering, betweenness and closeness',1,'Right. Every node of the ring looks the same.'],
 ['Degree only',0,'The ring is symmetric, so every property is shared.'],
 ['Degree and clustering, but not betweenness',0,'Every node also lies on the same number of shortest paths.'],
 ['None of them',0,'Before rewiring the ring is perfectly regular.']],
'Can you tell any node of the ring from any other?',
'Before rewiring, the ring looks identical from every node, so any property defined by the structure takes the same value everywhere.');

nm('paq',[[[2,4,7,1,5,8,3],5],[[3,3,6,2],2],[[1,1,2,4,8],4]],(d,i)=>{const t=d.reduce((a,b)=>a+b,0);return{
 q:`<p>Under preferential attachment, existing nodes have degrees ${d.join(', ')}. With what probability does the next link go to the node of degree ${d[i]}? Give three decimal places.</p>`,
 a:+(d[i]/t).toFixed(3),tol:.002,
 w:[[+(1/d.length).toFixed(3),'That would be attachment at random, ignoring degree.'],[+(d[i]/Math.max(...d)).toFixed(3),'Divide by the sum of all degrees.'],[+((1/d[i])/d.reduce((a,b)=>a+1/b,0)).toFixed(3),'That favours small degrees, the opposite of the rule.']],
 h:'Degree over the sum of all degrees.',
 s:`<p>The degrees add to ${t}, so $p=${d[i]}/${t}=${r(d[i]/t,3)}$.</p>`}});

group('Compute');
num('Edges of a random network','recipe',[[100,0.05],[1000,0.002],[50,0.2]],(n,p)=>({
 q:`<p>How many edges does $G(n,p)$ with $n=${n}$ and $p=${p}$ have on average?</p>`,
 a:+(p*n*(n-1)/2).toFixed(3),tol:.5,
 w:[[+(p*n*(n-1)).toFixed(3),'Each pair is counted once.'],[+(p*n).toFixed(3),'There are n(n − 1)/2 pairs, not n.'],[+(p*n*n/2).toFixed(3),'There are n − 1 partners per node, not n.']],
 h:'Number of pairs times the chance for each.',
 s:`<p>$${p}\\cdot\\binom{${n}}{2}=${r(p*n*(n-1)/2,1)}$.</p>`}));

num('A Poisson degree','poisson',[[4,2],[2,3],[10,5]],(k,l)=>({
 q:`<p>In a large random network with average degree ${l}, what fraction of nodes has degree exactly ${k}? Give four decimal places.</p>`,
 a:+pois(k,l).toFixed(4),tol:.0006,
 w:[[+(Math.pow(l,k)*Math.exp(-l)).toFixed(4),'Divide by k factorial.'],[+(1/(l+1)).toFixed(4),'The distribution is Poisson, not flat.'],[+(Math.exp(-l)).toFixed(4),'That is the share with degree 0.']],
 h:'Use the Poisson formula with mean equal to the average degree.',
 s:`<p>$e^{-${l}}\\,${l}^{${k}}/${k}!=${r(pois(k,l),4)}$.</p>`}));

num('Above the threshold','giant',[[2],[3],[1.5]],c=>{let S=.5;for(let i=0;i<500;i++)S=1-Math.exp(-c*S);return{
 q:`<p>The share $S$ of nodes in the giant component of a large random network solves $S=1-e^{-\\langle k\\rangle S}$. With an average degree of ${c}, what is $S$? Give three decimal places.</p>`,
 a:+S.toFixed(3),tol:.003,
 w:[[+(1-Math.exp(-c)).toFixed(3),'That plugs in S = 1 on the right. Iterate until it settles.'],[+(1-1/c).toFixed(3),'That is not the equation.'],[0,'Above an average degree of 1 a giant exists.']],
 h:'Start from S = 0.5 and keep putting the result back into the right side.',
 s:`<p>Iterating gives $S\\approx${r(S,3)}$.</p>`}});

group('Understand');
mcq('Matching the edge count','recipe','You want random networks with exactly as many edges as a real one. Which model?',
[['G(n, m)',1,'Right. You fix m directly.'],['G(n, p)',0,'The number of edges varies from draw to draw.'],['Both',0,'Only one fixes the edge count exactly.'],['Neither',0,'G(n, m) does exactly this.']],
'In which model is the number of edges a parameter?',
'G(n, m) draws exactly m edges. G(n, p) gives the right number only on average.');

mcq('Scaling a power law','scale','The degrees of a power-law network with exponent 3.3 are all multiplied by 3. What distribution do the new values follow?',
[['A power law with the same exponent',1,'Right. That is what scale-free means.'],['A normal distribution',0,'Multiplying cannot change the shape of the tail.'],['A binomial distribution',0,'Nothing random is added.'],['A uniform distribution',0,'The values are still heavily skewed.']],
'What does k^−γ become when k is replaced by k/3?',
'$(k/3)^{-\\gamma}=3^{\\gamma}k^{-\\gamma}$: the same power law multiplied by a constant. A power law has no characteristic scale.');

multiq('Attack and failure','robust','Which statements about scale-free networks are true?',
[['Removing random nodes barely affects connectivity',1],['Removing the hubs fragments them quickly',1],['They have short average path lengths',1],['They are more robust to targeted attack than random networks',0],['Their degree distribution peaks at the average',0]],
'What does a random removal usually hit, and what does a targeted one hit?',
'Random removals mostly strike the many minor nodes. Targeted ones strike the few hubs that hold the network together. The distribution has no peak at the average; it is a falling tail.');

mcq('Clustering in a random network','poisson','A random network has 5,000 nodes and average degree 10. What is its expected clustering coefficient?',
[['About 0.002',1,'Right. It equals p, about 10/4999.'],['About 0.5',0,'That would need a very dense or very ordered network.'],['About 0.1',0,'That is 1 over the average degree.'],['Exactly 0',0,'Some triangles form by chance.']],
'Two neighbours of a node are joined with the same probability as any other pair.',
'In a random network clustering equals p = 10/4999 ≈ 0.002. Real networks of that size usually have clustering a hundred times higher.');
};
