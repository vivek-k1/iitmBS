const mem={
 hidden:'You see the rolls, not the die.',
 model:'Two tables: how to move, what to emit.',
 viterbi:'Best path: maximum, then walk back.',
 forward:'All paths: the same table with a sum.',
 uses:'A family becomes a model.'};
module.exports={mem,
sheet:[['The model',[
 ['Joint probability','one run with one history','P(x,\\pi)=a_{0\\pi_1}\\prod e_{\\pi_t}(x_t)a_{\\pi_t\\pi_{t+1}}','model','parts'],
 ['Expected stay','from one transition','1/(1-a_{ii})','uses','limits']]],
 ['The three algorithms',[
 ['Viterbi','the most probable history','v_j(t)=e_j(x_t)\\max_i v_i(t-1)a_{ij}','viterbi','idea'],
 ['Forward','the probability of the data','f_j(t)=e_j(x_t)\\sum_i f_i(t-1)a_{ij}','forward','sum'],
 ['Posterior','certainty at one place','P(\\pi_t=i\\mid x)=\\frac{f_i(t)b_i(t)}{P(x)}','forward','post'],
 ['Cost','columns times states squared','O(nk^2)','viterbi','idea']]]],
mistakes:['Taking the Viterbi probability for the probability of the data: it is one path, not the sum.','Multiplying probabilities instead of adding logarithms, so everything becomes zero.','Expecting the posterior labels to form a legal path through the model.','Expecting a plain model to give a state a typical length other than geometric.','Using parameters trained on another organism without checking.'],
map:['Hidden Markov models',[
 ['l','The question','hidden',[['the casino','casino'],['CG islands','dna']]],
 ['l','The model','model',[['two tables','parts'],['logarithms','why-log']]],
 ['l','Best path','viterbi',[['the table','idea'],['what it is not','read']]],
 ['r','All paths','forward',[['forward','sum'],['posterior','post']]],
 ['r','In use','uses',[['islands','islands'],['profile models','profile'],['genes','genes'],['limits','limits'],['interview','asked']]]]]};
