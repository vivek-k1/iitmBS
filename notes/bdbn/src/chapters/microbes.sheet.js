const mem={
 why:'Most microbes need their neighbours to grow.',
 model:'One network per species, one shared medium.',
 scope:'A reaction fires only when all its reactants are there.',
 paths:'Scope says what; pathways say how, up to size β.',
 msi:'Share of my stuck reactions a partner unlocks.'};
module.exports={mem,
sheet:[['Search',[
 ['Firing rule','all reactants present','r\\ \\text{fires}\\iff R(r)\\subseteq\\text{pool}','scope','bfs'],
 ['Scope','what the seeds reach','\\text{seeds}\\to\\text{pool}','scope','bfs'],
 ['Stuck','in the genome, never fires','\\text{not in scope}','scope','bfs'],
 ['Pathways','minimal sets that make a target','|P|\\le\\beta','scope','paths']]],
 ['Support',[
 ['Support index','help B gives A','1-\\frac{\\text{stuck}_{A\\mid A\\cup B}}{\\text{stuck}_{A\\mid A}}','msi','index'],
 ['Range','none to all unlocked','0\\le\\text{MSI}\\le1','msi','index'],
 ['Direction','not symmetric','\\text{MSI}_{A\\mid B}\\ne\\text{MSI}_{B\\mid A}','msi','index']]]],
mistakes:['Firing a reaction when only one reactant is present.','Treating the support index as symmetric.','Dividing by stuck reactions together instead of alone.','Forgetting to include currency metabolites in the seeds.','Reading reachability as flux.'],
map:['Microbial communities',[
 ['l','Why','why',[['the gut','gut']]],
 ['l','Joining networks','model',[['shared medium','medium'],['graphs or constraints','choice']]],
 ['l','Reachability','scope',[['guided search','bfs'],['pathways','paths']]],
 ['r','Support','msi',[['the index','index'],['does it predict','test']]],
 ['r','Real cases','cases',[['after antibiotics','rab'],['co-cultures','industry']]],
 ['r','Interview','interview',[]]]]};
