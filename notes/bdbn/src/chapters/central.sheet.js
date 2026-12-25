const mem={
 why:'Important for what? Each measure answers a different question.',
 local:'Degree counts neighbours. Closeness inverts the mean distance.',
 between:'Add up the share of shortest paths that pass through the node.',
 eigen:'A link to a hub is worth more. PageRank adds a random jump.',
 choose:'Few links, many routes: a bridge.'};
module.exports={mem,
sheet:[['Measures',[
 ['Degree centrality','share of other nodes touched','\\tfrac{k_i}{n-1}','local','deg'],
 ['Closeness','reciprocal of the mean distance','C_C(i)=\\tfrac{n-1}{\\sum_j d_{ij}}','local','close'],
 ['Betweenness','share of shortest paths through k','C_B(k)=\\sum_{i\\ne k\\ne j}\\tfrac{\\sigma_{ij}(k)}{\\sigma_{ij}}','between','bdef'],
 ['Eigenvector','sum of neighbours\u2019 scores','A\\,x=\\lambda\\,x','eigen','evc'],
 ['PageRank','damped walk with a random jump','\\mathrm{PR}(i)=\\tfrac{1-d}{n}+d\\sum_{j\\to i}\\tfrac{\\mathrm{PR}(j)}{k^{\\text{out}}_j}','eigen','pr']]],
 ['Special cases',[
 ['Star centre','one route for every pair of leaves','C_B=\\binom{n-1}{2}','between','bdef'],
 ['Two routes','each carries half the traffic','\\tfrac12\\ \\text{each}','between','bdef'],
 ['Usual damping','PageRank','d=0.85','eigen','pr']]]],
mistakes:['Using the mean distance as closeness instead of its reciprocal.','Counting each pair twice in an undirected betweenness.','Forgetting the random jump term in a PageRank update.','Dividing a page\u2019s score among all pages rather than among its out-links.','Assuming the node with the highest degree also has the highest betweenness.'],
map:['Who matters in a network',[
 ['l','Many meanings','why',[['five answers','many']]],
 ['l','Counting and reaching','local',[['degree','deg'],['closeness','close']]],
 ['l','On the routes','between',[['betweenness','bdef']]],
 ['r','Near the important','eigen',[['eigenvector','evc'],['PageRank','pr']]],
 ['r','Choosing','choose',[['which for what','table']]],
 ['r','Real cases','cases',[['three uses','real'],['interview','interview']]]]]};
