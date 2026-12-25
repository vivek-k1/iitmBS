const mem={
 idea:'Diseases share genes, so diseases form a network.',
 some:'Disorders and genes, folded two ways.',
 where:'Essential genes are hubs. Disease genes are not.',
 dream:'No answer key: score modules with evidence they never saw.'};
module.exports={mem,
sheet:[['The diseasome',[
 ['Bipartite graph','disorders and genes, edges only between kinds','1284\\ \\text{disorders},\\ 1777\\ \\text{genes}','some','bip'],
 ['Disease network','disorders sharing a gene','516\\ \\text{in the giant, against}\\ 643\\pm16','some','found'],
 ['Gene network','genes sharing a disorder','903\\ \\text{of}\\ 1377\\ \\text{in the giant}','some','found'],
 ['Essential and disease','overlap of the two sets','398\\ \\text{of}\\ 1777','where','periphery']]],
 ['Scoring modules',[
 ['Conductance','edges leaving over the smaller volume','\\phi(S)=\\tfrac{\\text{cut}}{\\min(\\mathrm{vol}\\,S,\\ \\mathrm{vol}\\,\\bar S)}','dream','measures'],
 ['CoreScore','outgoing over internal edges','\\tfrac{\\text{out}(v)}{\\text{in}(v)}','dream','core'],
 ['Persistence','drop edges, recluster, keep what stays','1\\%\\times100','dream','core']]]],
mistakes:['Treating the diseasome as a hypergraph or joining disorders directly.','Expecting disease genes to be hubs.','Dividing conductance by the larger volume.','Inverting the CoreScore.','Judging disease modules by modularity alone.'],
map:['Disease networks',[
 ['l','The idea','idea',[['few single causes','few']]],
 ['l','The diseasome','some',[['bipartite','bip'],['projections','proj'],['findings','found']]],
 ['r','Disease genes','where',[['periphery','periphery'],['modules','modules']]],
 ['r','Finding modules','dream',[['the challenge','challenge'],['measures','measures'],['cores','core']]],
 ['r','Real cases','cases',[['three uses','real'],['interview','interview']]]]]};
