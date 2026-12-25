const mem={
 recon:'Reconstruction is the first step to any model.',
 tf:'Genes make factors, factors switch genes.',
 levels:'Edge, motif, module, network.',
 infer:'Correlation flows through middlemen; prune triangles.',
 bool:'Two repressors switch; three in a ring tick.',
 ppi:'Bind, pull down, or predict from genomes.',
 signal:'Connectivity, causal, stoichiometric: more knowledge each time.'};
module.exports={mem,
sheet:[['Regulation',[
 ['Possible edges','directed, self-loops included','n^2','tf','graph'],
 ['Mutual information','from correlation, normal data','I=-\\tfrac12\\ln(1-r^2)','infer','mi'],
 ['Triangle rule','drop the weakest edge of each triangle','\\min(I_{ab},I_{bc},I_{ac})','infer','mi'],
 ['Boolean update','next state from regulators','x_i(t{+}1)=f_i(\\cdot)','bool','rules'],
 ['State space','genes on or off','2^n','bool','rules']]],
 ['Proteins and signals',[
 ['Experimental','two-hybrid, pull-down with mass spectrometry','\\text{Y2H, AP-MS}','ppi','detect'],
 ['Computational','fusion, neighbourhood, profiles, co-evolution','\\text{in silico}','ppi','detect'],
 ['Cascade gain','stages multiply','g^{s}','signal','trans']]]],
mistakes:['Reading a strong correlation as a direct regulatory edge.','Forgetting self-loops when counting possible edges.','Taking a cycle from synchronous updating as biology.','Treating a two-hybrid hit as proof of interaction in the cell.','Adding the gains of cascade stages instead of multiplying them.'],
map:['Regulation and interaction',[
 ['l','Reconstruction','recon',[['parts to a map','what']]],
 ['l','Gene regulation','tf',[['factors','factors'],['as a graph','graph']]],
 ['l','Structure','levels',[['four levels','layers']]],
 ['l','Inference','infer',[['the goal','goal'],['mutual information','mi']]],
 ['r','Boolean networks','bool',[['attractors','rules']]],
 ['r','Proteins','ppi',[['meanings','kinds'],['finding them','detect']]],
 ['r','Signalling','signal',[['cascades','trans'],['against metabolism','vs'],['three maps','reps']]]]]};
