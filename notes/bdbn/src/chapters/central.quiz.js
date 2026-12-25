const N=require('../net.js');
const G=(E,o)=>N.ngBuild(E.map(e=>[''+e[0],''+e[1]]),o);
module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{

nm('closeq',[[[1,2,2,1,2,2]],[[1,1,2,2,3]],[[1,1,1,1,1]],[[2,1,3,2,1,2,3]]],ds=>{const s=ds.reduce((a,b)=>a+b,0),n=ds.length+1;return{
 q:`<p>A node's distances to the ${n-1} other nodes of a connected graph are ${ds.join(', ')}. What is its closeness centrality? Give three decimal places.</p>`,
 a:+((n-1)/s).toFixed(3),tol:.002,
 w:[[+(s/(n-1)).toFixed(3),'That is the average distance. Closeness is its reciprocal.'],[+(1/s).toFixed(3),'Multiply by the number of other nodes, n − 1.'],[+(n/s).toFixed(3),'There are n − 1 other nodes, not n.']],
 h:'The reciprocal of the mean distance to everyone else.',
 s:`<p>The distances add to ${s} over ${n-1} nodes, so $C_C=${n-1}/${s}=${r((n-1)/s,3)}$.</p>`}});

nm('btwq',[[[[1,2],[2,3],[3,4],[4,5]],3,'a path 1–2–3–4–5'],[[[1,2],[1,3],[1,4],[1,5]],1,'a star with centre 1 and leaves 2 to 5'],[[[1,2],[2,3],[3,4],[4,1]],2,'a square 1–2–3–4–1'],[[[1,2],[2,3],[3,4],[4,5],[5,6]],3,'a path 1–2–3–4–5–6']],(E,k,nm2)=>{
 const g=G(E),b=N.ngBetw(g)[g.idx[''+k]];return{
 q:`<p>In ${nm2}, what is the betweenness centrality of node ${k}, counting each pair once and without normalising? Give two decimal places.</p>`,
 a:+b.toFixed(3),tol:.006,
 w:[[+(2*b).toFixed(3),'Each unordered pair is counted once, not twice.'],[N.ngDeg(g,g.idx[''+k]),'That is the degree.'],[+(b/((g.n-1)*(g.n-2)/2)).toFixed(3),'That is the normalised value. The question asks for the raw sum.']],
 h:'List the pairs of other nodes whose shortest paths pass through it, and for each count the share of paths.',
 s:`<p>Adding the share of shortest paths through node ${k} over every pair of the other nodes gives ${r(b,2)}.</p>`}});

nm('prq',[[0.85,4,[0.2,0.3,0.1],[2,3,1]],[0.85,5,[0.4,0.1],[4,2]],[0.5,4,[0.25,0.25,0.25],[1,2,3]]],(d,n,pr,ko)=>{
 const v=(1-d)/n+d*pr.reduce((a,p,i)=>a+p/ko[i],0);return{
 q:`<p>A network has ${n} pages and damping ${d}. Page X is linked from ${pr.length} pages with PageRank ${pr.join(', ')} and out-degrees ${ko.join(', ')}. What is the PageRank of X after one update? Give four decimal places.</p>`,
 a:+v.toFixed(4),tol:.0006,
 w:[[+(d*pr.reduce((a,p,i)=>a+p/ko[i],0)).toFixed(4),'You left out the random jump, (1 − d)/n.'],[+((1-d)/n+d*pr.reduce((a,b)=>a+b,0)).toFixed(4),'Each page shares its score among all its out-links.'],[+((1-d)+d*pr.reduce((a,p,i)=>a+p/ko[i],0)).toFixed(4),'The jump term is divided by the number of pages.']],
 h:'Jump term plus the damped sum of each linking page\u2019s score divided by its out-degree.',
 s:`<p>$${r((1-d)/n,4)}+${d}\\cdot(${pr.map((p,i)=>p+'/'+ko[i]).join('+')})=${r(v,4)}$.</p>`}});

group('Compute');
num('Degree centrality','deg',[[5,11],[3,7],[12,40]],(k,n)=>({
 q:`<p>A node has ${k} neighbours in a network of ${n} nodes. What is its normalised degree centrality? Give three decimal places.</p>`,
 a:+(k/(n-1)).toFixed(3),tol:.002,
 w:[[+(k/n).toFixed(3),'Normalise by the n − 1 other nodes.'],[k,'That is the raw degree.'],[+(k/(n*(n-1)/2)).toFixed(3),'Divide by the possible neighbours of one node, not by all pairs.']],
 h:'Share of the other nodes it touches.',
 s:`<p>$${k}/${n-1}=${r(k/(n-1),3)}$.</p>`}));

num('Betweenness of a star centre','bdef',[[6],[10],[25]],n=>({
 q:`<p>A star has a centre and ${n-1} leaves. What is the betweenness of the centre, counting each pair once?</p>`,
 a:(n-1)*(n-2)/2,tol:.1,
 w:[[(n-1)*(n-2),'Each unordered pair of leaves counts once.'],[n-1,'That is its degree. Count pairs of leaves.'],[n*(n-1)/2,'Pairs that include the centre do not count.']],
 h:'Every pair of leaves has exactly one shortest path, through the centre.',
 s:`<p>$\\binom{${n-1}}{2}=${(n-1)*(n-2)/2}$ pairs of leaves, each contributing 1.</p>`}));

num('Closeness from a list','close',[[[1,1,1,2,2,3]],[[1,2,2,3,3,4,4]]],ds=>{const n=ds.length+1,s=ds.reduce((a,b)=>a+b,0);return{
 q:`<p>A node's distances to everyone else are ${ds.join(', ')}. What is its mean distance? Give three decimal places.</p>`,
 a:+(s/(n-1)).toFixed(3),tol:.002,
 w:[[+((n-1)/s).toFixed(3),'That is closeness, the reciprocal.'],[+(s/n).toFixed(3),'Divide by the number of other nodes.'],[Math.max(...ds),'That is the largest distance, its eccentricity.']],
 h:'Add the distances and divide by how many there are.',
 s:`<p>$${s}/${n-1}=${r(s/(n-1),3)}$.</p>`}});

group('Understand');
mcq('Lengthen the paths','bdef','You may remove one node to increase the characteristic path length as much as possible. Which centrality picks it?',
[['Betweenness',1,'Right. It counts the routes that pass through the node.'],['Degree',0,'A hub of leaves can go without lengthening other routes.'],['Closeness',0,'Being near everything is not the same as being needed by others.'],['Eigenvector',0,'That rewards neighbours of hubs, not bridges.']],
'Which measure counts shortest paths between other nodes?',
'Betweenness measures how many shortest paths need the node. Removing the top one forces the most pairs onto longer routes.');

mcq('Same degree, different score','evc','Two proteins have degree 3. One is joined to three hubs, the other to three proteins of degree 1. Which measure separates them?',
[['Eigenvector centrality',1,'Right. Neighbours are weighted by their own score.'],['Degree centrality',0,'It gives both the same score.'],['Clustering coefficient',0,'That asks whether the neighbours know each other, not how important they are.'],['Density',0,'A property of the whole network.']],
'Which measure gives more credit for a well-connected neighbour?',
'Eigenvector centrality adds up the neighbours\u2019 scores, so links to hubs are worth more than links to leaves.');

multiq('The random jump','pr','Why does PageRank include a jump to a random page?',
[['So that dead-end pages do not trap or leak the score',1],['So that the walk can reach every page from every page',1],['So that a unique stationary distribution exists',1],['So that pages with more out-links score higher',0],['So that the result no longer depends on the links',0]],
'What happens to a surfer on a page with no out-links?',
'The jump makes the walk irreducible: no dead end, no closed loop, and a single stationary distribution. The links still decide most of the score.');

mcq('A broker','choose','A protein has degree 4 and the highest betweenness in its network. What does that suggest?',
[['It connects modules that are otherwise poorly connected',1,'Right. High betweenness without high degree marks a bridge.'],['It is the largest hub',0,'Its degree is modest.'],['Its neighbours are all joined to each other',0,'That would make it redundant, giving low betweenness.'],['It has no effect if removed',0,'Removing a bridge cuts or lengthens many routes.']],
'How can a node with few neighbours lie on many shortest paths?',
'Few links but many routes means it sits between groups. Bridges like this are often more disruptive to lose than their degree suggests.');
};
