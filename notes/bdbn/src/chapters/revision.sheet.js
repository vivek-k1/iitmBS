const m=s=>require('./'+s+'.sheet.js').mem;
module.exports={mem:{
 patterns:'Five moves: choose, compare, build, fill, learn.',
 choose:'Match the question to the method, and know what to watch for.',
 traps:'Self-loops, sentinels, weights and bias.',
 mixed:'Name the topic first, then the method.'},
sheet:[['Choose what counts',[
 ['Centrality','five meanings of important','C_D,\\ C_B,\\ C_C,\\ x_i,\\ PR',m('central').choose,'central:table'],
 ['Modularity','inside against chance','Q=\\sum_c(e_c/m-(d_c/2m)^2)',m('communities').quality,'communities:q'],
 ['Embedding','encoder, similarity, decoder, loss','\\mathbf z_u^\\top\\mathbf z_v\\approx s(u,v)',m('embed').learn,'embed:encdec']]],
 ['Compare with chance',[
 ['Random network','giant component above degree 1','\\langle k\\rangle>1',m('models').er,'models:giant'],
 ['Motif z-score','real against rewired','z=(N-\\mu)/\\sigma',m('motifs').count,'motifs:z'],
 ['Genome-wide','one million tests','p<5\\times10^{-8}',m('gwas').thresh,'gwas:line']]],
 ['Build the right graph',[
 ['de Bruijn','k-mers as edges','\\text{Euler path}',m('debruijn').idea,'debruijn:edges'],
 ['Metabolism','drop currency, or go bipartite','S\\,v=0',m('metabolic').reps,'metabolic:currency'],
 ['Spread','people and places','\\text{GPL}\\to\\text{projections}',m('spread').gpl,'spread:bip']]],
 ['Fill a table',[
 ['Tourist','best neighbour plus street','s_{i,j}=\\max(\\dots)',m('grid').tour,'grid:dp'],
 ['Global','corner to corner','D(i,j)=\\max\\{\\nwarrow{+}s,\\uparrow{+}g,\\leftarrow{+}g\\}',m('align').nw,'align:fill'],
 ['Local','floor at zero','\\max(0,\\dots)',m('align').sw,'align:floor']]],
 ['Learn vectors',[
 ['Eigenmaps','smallest non-zero','L\\mathbf y=\\lambda D\\mathbf y',m('factor').eigmap,'factor:min'],
 ['DeepWalk','walks as sentences','-\\log P(v\\mid\\mathbf z_u)',m('walks').words,'walks:skip'],
 ['GCN','average with neighbours','\\tilde D^{-1/2}\\tilde A\\tilde D^{-1/2}F\\Theta',m('filters').gcn,'filters:derive']]]],
mistakes:['Forgetting self-loops in GCN degrees, or the empty prefix in an alignment table.','Using library edge weights when the network is meant to be unweighted.','Counting n − k instead of n − k + 1 k-mers.','Reading a famous protein\u2019s degree as biology.','Reporting a random-split score for a question about new nodes.'],
map:['Everything',[
 ['l','Biology as data','big:curve',[['omics','omics:flow'],['sequencing','seq:par'],['association','gwas:table'],['expression','expr:fold']]],
 ['l','Networks','graphs:what',[['centrality','central:table'],['models','models:recipe'],['modules','communities:q'],['motifs','motifs:z'],['spread','spread:bip']]],
 ['l','In the cell','metabolic:S',[['metabolism','metabolic:currency'],['communities of microbes','microbes:bfs'],['regulation','grn:mi']]],
 ['r','Sequences','assembly:graph',[['de Bruijn','debruijn:edges'],['grid','grid:dp'],['alignment','align:fill']]],
 ['r','Learning','embed:encdec',[['factorisation','factor:min'],['walks','walks:skip'],['GNNs','filters:derive'],['drugs','drugs:mpnn']]],
 ['r','Beyond','today:leak',[['attention','attention:qkv'],['real data','data:hubs']]]]]};
