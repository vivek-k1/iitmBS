// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 policies:'Few actions: softmax. Continuous actions: bell curve.',
 log:'Reward times score: how good it was, times how to do it more often.',
 baseline:'Better than usual goes up, worse than usual goes down.',
 gauss:'The centre follows good actions. The width follows good surprises.',
 theorem:'Only the policy gets a slope. The world does not.',
 reinforce:'Play it out, then push each action by what came after it.'};
module.exports={mem,
sheet:[
 ['Policies and scores',[
  ['Softmax','any preferences $h$','\\pi(a)=e^{h(a)}/\\sum_be^{h(b)}','policies','softmax'],
  ['Score, softmax','action $A$ was taken','1-\\pi(A)\\text{ for }A,\\;\\;-\\pi(b)\\text{ for others}','log','score'],
  ['Score, two actions','$A$ is 1 or 0','(A-p)\\,\\mathbf x(s)','log','algorithm'],
  ['Score, bell curve','centre','(A-\\mu)/\\sigma^2','gauss','gaussupdate']]],
 ['Updates',[
  ['Log trick','','\\nabla J=\\mathbb E_\\pi[R\\,\\nabla\\ln\\pi(A)]','log','log'],
  ['With a baseline','','\\theta\\leftarrow\\theta+\\alpha\\,(R-b)\\,\\nabla\\ln\\pi(A)','baseline','reference'],
  ['Why it is free','','\\sum_ab\\,\\nabla\\pi(a)=b\\,\\nabla1=0','baseline','free'],
  ['Theorem','without a discount','\\nabla J\\propto\\sum_s\\mu(s)\\sum_aq_\\pi(s,a)\\,\\nabla\\pi(a\\mid s)','theorem','statement'],
  ['REINFORCE','after each episode','\\theta\\leftarrow\\theta+\\alpha\\,\\gamma^t(G_t-b)\\,\\nabla\\ln\\pi(A_t\\mid S_t)','reinforce','algorithm']]]],
mistakes:[
 'You climb, so the sign is plus.',
 'Preferences are not values. Only their differences count.',
 'After an update all preferences change, not only that of the action taken.',
 'The baseline must not depend on the action. It may depend on the state.',
 'A good baseline lowers the noise, a bad one can raise it. Neither causes a bias.',
 'Compute the update with the old average reward. Only then add the new reward to it.',
 'The theorem needs no slope of the state distribution, and no model.',
 'REINFORCE uses the return from step $t$ on, not only the next reward.'],
map:['Policy gradients',[
 ['l','Why','direct',[['no values needed','skip'],['continuous actions','reasons'],['best policy may be random','random']]],
 ['l','Policies','policies',[['softmax','softmax'],['bell curve','gaussian']]],
 ['l','Log trick','trick',[['climb the performance','climb'],['reward × score','log'],['softmax score','score']]],
 ['r','Baseline','baseline',[['better than usual?','reference'],['same average, less noise','free'],['not on the action','rules']]],
 ['r','Theorem','theorem',[['share of time in each state','statement'],['no slope of the states','statement'],['no model','statement']]],
 ['r','REINFORCE','reinforce',[['play a whole episode','algorithm'],['return × score','algorithm'],['noisy','noise']]]]]};
