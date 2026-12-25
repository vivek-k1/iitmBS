const mem={
 why:'Many differences, long ago.',
 fits:'Three sums: the two larger ones are equal.',
 limb:'Detour minus direct way, halved, the smallest counts.',
 build:'Cut off a leaf, solve the rest, put it back.',
 clock:'Join the closest, half the distance is the age.',
 cases:'A tree needs a date to become a calendar.'};
module.exports={mem,
sheet:[['Trees',[
 ['Edges without a root','n leaves','2n-3','why','words'],
 ['Edges with a root','n leaves','2n-2','why','words'],
 ['Corrected distance','share p of different letters','-\\tfrac34\\ln(1-\\tfrac43p)','why','hidden']]],
 ['Exact trees',[
 ['Four-point condition','the two larger sums are equal','D_{ij}+D_{kl}\\le D_{ik}+D_{jl}=D_{il}+D_{jk}','fits','four'],
 ['Limb','smallest value over all pairs','\\min_{i,k}\\tfrac12(D_{ij}+D_{jk}-D_{ik})','limb','detour'],
 ['Place of the leaf','bald matrix','D_{ik}=D_{in}+D_{nk}','build','bald'],
 ['Squared error','matrix D, tree d','\\sum_{i<j}(d_{ij}-D_{ij})^2','build','noise']]],
 ['With a clock',[
 ['Ultrametric','for any three species','\\text{the two larger ones are equal}','clock','ultra'],
 ['Age of a new node','UPGMA','D_{ij}/2','clock','upgma'],
 ['Distance of a new group','sizes count','\\frac{|C_i|D_{im}+|C_j|D_{jm}}{|C_i|+|C_j|}','clock','upgma']]]],
mistakes:['Forgetting the factor one half in the limb or in the age.','Taking the largest instead of the smallest value for the limb.','Averaging without the sizes of the groups in UPGMA.','Confusing the formulas for trees with and without a root.','Believing that the closest species must be the neighbour.'],
map:['Trees from distances',[
 ['l','Distances','why',[['differences','relatives'],['hidden changes','hidden'],['words','words']]],
 ['l','Does a tree fit?','fits',[['additive','additive'],['three sums','four']]],
 ['l','Limb','limb',[['the detour','detour']]],
 ['r','Build','build',[['bald and trimmed','bald'],['noise','noise']]],
 ['r','Clock','clock',[['ultrametric','ultra'],['UPGMA','upgma'],['fast runners','broken']]],
 ['r','In use','cases',[['HIV','hiv'],['hospital','hospital'],['interview','asked']]]]]};
