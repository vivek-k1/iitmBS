const mem={
 why:'A model is the ruler you measure a real network against.',
 er:'Random: Poisson degrees, clustering p, and a giant above an average degree of 1.',
 ws:'A few shortcuts shorten paths long before they spoil clustering.',
 ba:'Growth plus preferential attachment gives hubs and an exponent of 3.',
 tails:'Robust to accident, fragile to attack.'};
module.exports={mem,
sheet:[['Random networks',[
 ['Average degree','n − 1 chances of p','\\langle k\\rangle=p(n-1)','er','poisson'],
 ['Expected edges','pairs times p','p\\binom n2','er','recipe'],
 ['Degree distribution','Poisson for large sparse networks','P(k)=e^{-\\langle k\\rangle}\\tfrac{\\langle k\\rangle^k}{k!}','er','poisson'],
 ['Clustering','same as any pair','C=p','er','poisson'],
 ['Giant component','appears at average degree 1','S=1-e^{-\\langle k\\rangle S}','er','giant'],
 ['Path length','grows slowly','\\ell\\sim\\log n','er','poisson']]],
 ['Small world and scale-free',[
 ['Small world','short paths, high clustering','\\ell\\approx\\ell_{\\text{rand}},\\ C\\gg C_{\\text{rand}}','ws','rewire'],
 ['Power law','a straight line on log-log axes','P(k)\\sim k^{-\\gamma}','ba','hubs'],
 ['Attachment','in proportion to degree','p_i=\\tfrac{k_i}{\\sum_j k_j}','ba','pa'],
 ['Ultra-small','for 2 < γ < 3','\\ell\\sim\\log\\log n','ba','scale']]]],
mistakes:['Using G(n, p) when the edge count must match the real network.','Expecting hubs in a random network.','Reading a straight-looking log-log plot as proof of a power law.','Forgetting that preferential attachment needs growth.','Treating clustering of 0.2 as low without a random baseline.'],
map:['Three recipes',[
 ['l','Why models','why',[['a ruler','ruler']]],
 ['l','Random','er',[['two recipes','recipe'],['Poisson','poisson'],['giant component','giant']]],
 ['l','Small world','ws',[['the ring','lattice'],['rewiring','rewire']]],
 ['r','Scale-free','ba',[['hubs','hubs'],['rich get richer','pa'],['no scale','scale']]],
 ['r','Heavy tails','tails',[['extremes','extreme'],['attack and failure','robust']]],
 ['r','Real cases','cases',[['baselines','real'],['interview','interview']]]]]};
