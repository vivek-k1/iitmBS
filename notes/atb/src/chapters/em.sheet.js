const mem={
 like:'Which explanation makes what I saw most likely?',
 hidden:'Easy if you knew, so pretend you half know.',
 steps:'E weighs the possibilities, M estimates with the weights.',
 motif:'The place is hidden, the profile is learned.',
 family:'What is hidden, what is learned, what would be easy?',
 cases:'Shares instead of throwing data away.'};
module.exports={mem,
sheet:[['Likelihood',[
 ['Log likelihood','a sum over the data','\\sum_i\\log p(x_i\\mid\\theta)','like','log'],
 ['Coin','heads divided by tosses','\\hat\\theta=h/n','like','coin'],
 ['Exponential','mean','\\hat\\theta=\\bar x','like','known'],
 ['Variance, known mean','divide by n','\\tfrac1n\\sum(x_i-\\mu)^2','like','known']]],
 ['EM',[
 ['E-step','shares of the hidden possibilities','r_{ik}=\\frac{\\pi_kp_k(x_i)}{\\sum_j\\pi_jp_j(x_i)}','steps','estep'],
 ['M-step, coin','weighted heads over weighted tosses','\\frac{\\sum_ir_ih_i}{\\sum_ir_i(h_i+t_i)}','steps','mstep'],
 ['Guarantee','never falls','\\log L\\ \\text{up}','steps','up']]],
 ['For motifs',[
 ['Hidden','the place of the site','\\text{position}','motif','where'],
 ['Free parameters','motif of length l','3l','motif','params']]]],
mistakes:['Taking the likelihood for a probability of the parameters.','Changing the parameters in the E-step.','Averaging the shares instead of using them as weights.','Starting two components with the same values.','Trusting a huge likelihood that comes from a collapsed component.'],
map:['Likelihood and EM',[
 ['l','Likelihood','like',[['the coin','coin'],['logarithm','log'],['what it gives','known']]],
 ['l','Hidden data','hidden',[['two coins','twocoins'],['the circle','chicken']]],
 ['l','The two steps','steps',[['E-step','estep'],['M-step','mstep'],['never worse','up']]],
 ['r','Motifs','motif',[['the hidden place','where'],['parameters','params']]],
 ['r','The family','family',[['same questions','same']]],
 ['r','In use','cases',[['reads and genes','rna'],['history','history'],['interview','asked']]]]]};
