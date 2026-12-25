const mem={
 mix:'Above one, it grows. It stops before everyone is ill.',
 net:'Hubs lower the threshold. Vaccinate a friend.',
 gpl:'People meet at places at times. Fold two ways.',
 use:'Components for risk, centrality for targets, edge counts for timing.'};
module.exports={mem,
sheet:[['Well mixed',[
 ['SIR','infection and recovery rates','\\dot s=-\\beta si,\\ \\dot i=\\beta si-\\gamma i','mix','sir'],
 ['Basic reproduction number','cases from one case','R_0=\\beta/\\gamma','mix','sir'],
 ['Final size','share infected by the end','z=1-e^{-R_0z}','mix','final'],
 ['Herd immunity','immune share that stops growth','1-1/R_0','mix','final']]],
 ['On a network',[
 ['Threshold','transmission chance per contact','T_c=\\tfrac{\\langle k\\rangle}{\\langle k^2\\rangle-\\langle k\\rangle}','net','hetero'],
 ['People projection','same place, same time','G_P','gpl','proj'],
 ['Location projection','same visitor','G_L','gpl','proj'],
 ['Targets','centrality in the static projections','\\hat G_P,\\ \\hat G_L','use','table']]]],
mistakes:['Confusing the herd immunity threshold with the final size.','Joining people who visited a place at different times.','Using the location projection to choose whom to vaccinate.','Forgetting that hubs lower the epidemic threshold.','Trusting a static projection for the order of infection.'],
map:['Spreading on a network',[
 ['l','Well mixed','mix',[['SIR','sir'],['final size','final'],['what mixing hides','limits']]],
 ['l','Contact networks','net',[['heterogeneity','hetero'],['whom to vaccinate','target']]],
 ['r','People and places','gpl',[['bipartite','bip'],['projections','proj']]],
 ['r','Policy','use',[['question and graph','table']]],
 ['r','Real cases','cases',[['three situations','real'],['interview','interview']]]]]};
