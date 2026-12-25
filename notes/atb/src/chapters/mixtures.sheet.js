const mem={
 soft:'Shares instead of decisions.',
 bell:'Frequent times fitting, divided by the sum.',
 em:'E: whose is it? M: what are they like?',
 versions:'Every width and every weight is one more thing to learn.',
 traps:'Too narrow is not better.',
 cases:'The model tells how sure it is.'};
module.exports={mem,
sheet:[['Soft k-means',[
 ['Share','stiffness β','\\frac{e^{-\\beta d_k}}{\\sum_je^{-\\beta d_j}}','soft','stiff'],
 ['New centre','weighted mean','\\frac{\\sum_xr_k(x)x}{\\sum_xr_k(x)}','soft','weighted']]],
 ['Mixture',[
 ['Bell curve','mean, variance','\\frac1{\\sqrt{2\\pi\\sigma^2}}e^{-(x-\\mu)^2/(2\\sigma^2)}','bell','normal'],
 ['Density','weights add up to 1','\\sum_k\\pi_kN(x;\\mu_k,\\sigma_k^2)','bell','normal'],
 ['Share (E-step)','Bayes','\\frac{\\pi_kN_k(x)}{\\sum_j\\pi_jN_j(x)}','bell','bayes']]],
 ['M-step',[
 ['Mean','n_k is the sum of the shares','\\frac1{n_k}\\sum_ir_{ik}x_i','em','mstep'],
 ['Variance','with the new mean','\\frac1{n_k}\\sum_ir_{ik}(x_i-\\mu_k)^2','em','mstep'],
 ['Weight','mean share','n_k/n','em','mstep']]],
 ['Size of the model',[
 ['Own width in each direction','K groups, D dimensions','2KD+K-1','versions','count'],
 ['Full covariance','symmetric matrix','KD+K\\tfrac{D(D+1)}2+K-1','versions','count'],
 ['BIC','p parameters, the smallest wins','p\\ln n-2\\log L','traps','bic']]]],
mistakes:['Dividing the weighted sum by the number of points instead of the sum of the shares.','Squaring a variance that is already a square.','Forgetting the weights of the groups in the share.','Not checking whether the plain or the squared distance is meant.','Confusing the E-step with the M-step.','Taking a huge likelihood for a good sign.'],
map:['Gaussian mixtures',[
 ['l','Soft','soft',[['in between','between'],['stiffness','stiff'],['weighted centres','weighted']]],
 ['l','The model','bell',[['bell curves','normal'],['which group?','bayes']]],
 ['l','EM','em',[['E-step','estep'],['M-step','mstep'],['likelihood','climb']]],
 ['r','Versions','versions',[['three versions','three'],['parameters','count'],['counts','other']]],
 ['r','Traps','traps',[['start','starts'],['collapse','collapse'],['how many','bic']]],
 ['r','In use','cases',[['crabs','crabs'],['genotypes','genotypes'],['the odd one','odd'],['interview','asked']]]]]};
