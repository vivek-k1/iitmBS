const mem={
 chem:'A cell is a list of reactions with fixed proportions.',
 recon:'Genome, enzymes, reactions, then curation.',
 reps:'Drop ATP and friends, or glycolysis takes two steps.',
 stoich:'Rows are metabolites, columns reactions. dx/dt = S v.',
 fba:'Steady state, bounds and an objective: a linear programme.'};
module.exports={mem,
sheet:[['The matrix',[
 ['Stoichiometric matrix','produced positive, consumed negative','S_{m\\times n}','stoich','S'],
 ['Dynamics','concentrations change by the fluxes','\\tfrac{dx}{dt}=S\\,v','stoich','S'],
 ['Steady state','nothing builds up','S\\,v=0','stoich','steady'],
 ['Flux balance','maximise within bounds','\\max c^\\top v,\\ S v=0,\\ v_{\\min}\\le v\\le v_{\\max}','fba','lp']]],
 ['Graphs',[
 ['Substrate graph','metabolites, joined through reactions','\\text{reactant}\\to\\text{product}','reps','kinds'],
 ['Reaction graph','reactions sharing a metabolite','R_i - R_j','reps','kinds'],
 ['Bipartite graph','metabolites and reactions','m\\to R\\to m','reps','kinds'],
 ['Currency','ATP, ADP, NAD(H), H₂O, H⁺, phosphate','\\text{remove or handle}','reps','currency']]]],
mistakes:['Leaving currency metabolites in a substrate graph and trusting its paths.','Getting the sign of a consumed metabolite wrong in S.','Reading S v = 0 as zero flux.','Expecting flux balance analysis to give concentrations.','Forgetting that the optimum depends on the objective.'],
map:['Metabolic networks',[
 ['l','Reactions','chem',[['written down','list']]],
 ['l','Reconstruction','recon',[['from genome to model','steps']]],
 ['l','Graphs','reps',[['four kinds','kinds'],['currency','currency']]],
 ['r','The matrix','stoich',[['S','S'],['steady state','steady']]],
 ['r','Flux balance','fba',[['the programme','lp'],['graphs or constraints','graph']]],
 ['r','Real cases','cases',[['three uses','real'],['interview','interview']]]]]};
