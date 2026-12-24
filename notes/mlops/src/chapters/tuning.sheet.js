const mem={
 hyper:'Training learns the parameters, validation chooses the hyperparameters.',
 random:'Random search tries more values of the setting that matters.',
 log:'Settings in powers of ten need a logarithmic scale.',
 bayes:'Few expensive runs: search with a memory. Many machines: search at random.',
 halving:'Many short tries, few long ones.',
 lucky:'The best of many is partly the luckiest.',
 plan:'Baseline, wide and random, narrow and clever, one test.',
 cases:'Whoever looks at the test set often is tuning on it.'};
module.exports={mem,
sheet:[['Searching',[
 ['The task','a setting cannot be learned','\\lambda^*=\\arg\\max_\\lambda\\ \\text{score}_{\\text{validation}}','hyper','hyper'],
 ['Grid','one or two settings','\\text{runs}=n_1\\times\\dots\\times n_d','random','grid'],
 ['Random','many settings, many machines','n\\ \\text{runs}\\to n\\ \\text{values of each setting}','random','random'],
 ['Bayesian','few expensive runs','\\text{guess}+\\text{uncertainty}\\to\\text{next run}','bayes','bayes'],
 ['Scale','learning rate, penalties','\\log_{10}\\lambda\\ \\text{drawn evenly}','log','log']]],
 ['Saving time',[
 ['Early stopping','long trainings','\\text{no progress for }p\\text{ rounds}\\to\\text{stop}','halving','early'],
 ['Successive halving','many settings','27\\cdot1+9\\cdot3+3\\cdot9+1\\cdot27','halving','halving']]],
 ['An honest result',[
 ['Three sets','always','\\text{training}\\to\\text{validation}\\to\\text{test, once}','lucky','three'],
 ['Cross-validation','little data','\\bar s=\\tfrac15\\sum_{i=1}^{5}s_i','lucky','cv']]]],
mistakes:['Reporting the validation result of the best run as the expected accuracy.','Looking at the test set again and again.','Searching a learning rate on a linear scale.','A grid with five settings.','Stopping runs so early that slow starters have no chance.','Tuning for weeks when the data is the problem.'],
map:['Hyperparameter tuning',[
 ['l','The problem','what',[['not learned','hyper'],['simple or complex','between']]],
 ['l','Blind search','blind',[['grid','grid'],['random','random'],['logarithmic scale','log']]],
 ['l','With a memory','informed',[['Bayesian','bayes'],['Optuna','optuna'],['which one when','methods']]],
 ['r','Stop early','stop',[['halving','halving'],['slow starters','slow']]],
 ['r','An honest result','honest',[['the luckiest','lucky'],['three sets','three'],['cross-validation','cv']]],
 ['r','Practice and cases','cases',[['a plan','plan'],['ImageNet','imagenet'],['interview answers','asked']]]]]};
