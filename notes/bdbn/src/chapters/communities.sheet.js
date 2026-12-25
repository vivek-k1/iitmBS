const mem={
 modules:'Many edges inside, few between.',
 quality:'Share of edges inside, minus the share chance would put there.',
 agg:'Merge the closest pair. Linkage says what closest means for a group.',
 gn:'Cut the edge with the most shortest paths, then recount.',
 greedy:'Fast, slightly different every run, and blind to small groups.'};
module.exports={mem,
sheet:[['Modularity',[
 ['Modularity','observed minus expected, over pairs in one group','Q=\\tfrac{1}{2m}\\sum_{ij}\\big[A_{ij}-\\tfrac{k_ik_j}{2m}\\big]\\delta(g_i,g_j)','quality','q'],
 ['Per group','edges inside, degree sum','\\sum_c\\big[\\tfrac{L_c}{m}-\\big(\\tfrac{d_c}{2m}\\big)^2\\big]','quality','q'],
 ['One group','always','Q=0','quality','q']]],
 ['Methods',[
 ['Single linkage','closest pair of members','\\min d(a,b)','agg','hier'],
 ['Complete linkage','farthest pair of members','\\max d(a,b)','agg','hier'],
 ['Average linkage','mean of all pairs','\\overline{d(a,b)}','agg','hier'],
 ['Girvan–Newman','remove the top edge, recompute','\\arg\\max\\ C_B(e)','gn','steps'],
 ['Louvain','move nodes, then collapse groups','\\Delta Q>0','greedy','louvain']]]],
mistakes:['Counting only the edges inside groups without subtracting the expectation.','Dividing L_c by 2m instead of m.','Computing edge betweenness once and cutting several edges with it.','Treating the highest Q as the true split.','Using weighted and unweighted modularity interchangeably.'],
map:['Communities',[
 ['l','Modules','modules',[['why groups','why']]],
 ['l','Scoring a split','quality',[['modularity','q']]],
 ['l','From the bottom','agg',[['agglomerative','hier']]],
 ['r','From the top','gn',[['Girvan–Newman','steps'],['the karate club','karate']]],
 ['r','Faster, and limits','greedy',[['Louvain','louvain'],['resolution','limit']]],
 ['r','Real cases','cases',[['three uses','real'],['interview','interview']]]]]};
