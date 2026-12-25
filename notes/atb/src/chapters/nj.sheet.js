const mem={
 trap:'Far from one or far from all?',
 star:'n minus 2 times the distance, minus both totals. The smallest wins.',
 lengths:'Share the distance: who is farther out gets more.',
 whole:'Correct, join, shorten, repeat.',
 doubt:'Draw the columns again and see what stays.',
 cases:'Copies with mistakes have family trees.'};
module.exports={mem,
sheet:[['Choice of the pair',[
 ['Total distance','sum of the row','T_i=\\sum_kD_{ik}','star','formula'],
 ['Corrected matrix','take the smallest entry','D^*_{ij}=(n-2)D_{ij}-T_i-T_j','star','formula'],
 ['Other form','same choice','D_{ij}-\\frac{T_i+T_j}{n-2}','star','formula']]],
 ['New node',[
 ['Correction','difference of the totals','\\Delta=\\frac{T_i-T_j}{n-2}','lengths','delta'],
 ['Limbs','together the distance','\\tfrac12(D_{ij}\\pm\\Delta)','lengths','delta'],
 ['New distances','limbs taken off','D_{km}=\\tfrac12(D_{ki}+D_{kj}-D_{ij})','lengths','reduce']]],
 ['The tree',[
 ['Rounds','until two nodes are left','n-2','whole','rounds'],
 ['Time','all pairs in each round','O(n^3)','whole','promise'],
 ['Bootstrap support','share of the resampled trees','\\frac{\\#\\text{trees with the branch}}{\\#\\text{trees}}','doubt','bootstrap']]]],
mistakes:['Joining the smallest entry of D instead of the corrected matrix.','Using n instead of n minus 2.','Giving the longer limb to the species with the smaller total.','Taking the plain average for the new distances, as in UPGMA.','Computing the next corrected matrix from the old one.','Reading the bootstrap as the probability of truth.'],
map:['Neighbour joining',[
 ['l','The trap','trap',[['a long limb','long'],['be fair','fair']]],
 ['l','Corrected matrix','star',[['the formula','formula']]],
 ['l','New node','lengths',[['two limbs','delta'],['new distances','reduce']]],
 ['r','Whole method','whole',[['rounds','rounds'],['what it promises','promise']]],
 ['r','Doubt','doubt',[['bootstrap','bootstrap'],['the root','outgroup']]],
 ['r','In use','cases',[['an alibi','libya'],['manuscripts','chaucer'],['interview','asked']]]]]};
