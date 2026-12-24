// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 two:'$\\mu$ makes the moves. $\\pi$ is the policy you learn about.',
 cover:'You can only learn about what somebody has tried.',
 weight:'Seen too rarely? Count it more. Seen too often? Count it less.',
 product:'Target over behaviour, once per action. The environment cancels.',
 average:'Ordinary divides by the number, weighted divides by the weights.',
 wild:'One rare episode with a huge weight can ruin an ordinary average.',
 back:'Update first, then change the weight.',
 need:'Correct only the actions that were sampled.'};
module.exports={mem,
sheet:[
 ['Weights',[
  ['Coverage','must hold','\\pi(a\\mid s)>0\\Rightarrow\\mu(a\\mid s)>0','cover','cover'],
  ['One action','ratio','\\rho=\\pi(a\\mid s)/\\mu(a\\mid s)','weight','weight'],
  ['Whole episode','no model needed','\\rho_{t:T-1}=\\prod_{k=t}^{T-1}\\frac{\\pi(A_k\\mid S_k)}{\\mu(A_k\\mid S_k)}','product','product'],
  ['Average ratio','under the behaviour','\\mathbb E_\\mu[\\rho]=1','weight','weight']]],
 ['Estimates',[
  ['Ordinary','unbiased, wild','\\sum_i\\rho_iG_i\\,/\\,n','average','divide'],
  ['Weighted','small bias, calm','\\sum_i\\rho_iG_i\\,/\\sum_i\\rho_i','average','divide'],
  ['Running form','of weighted','C\\leftarrow C+W,\\;\\;Q\\leftarrow Q+\\frac WC[G-Q]','back','update'],
  ['Then the weight','stop at 0','W\\leftarrow W\\,\\pi(a\\mid s)/\\mu(a\\mid s)','back','backwards'],
  ['Greedy target','if $a$ was greedy','W\\leftarrow W/\\mu(a\\mid s)','back','control']]]],
mistakes:[
 'The ratio is target over behaviour, not the other way round.',
 'Coverage does not ask for equal probabilities, and not for a larger $\\mu$.',
 'Episodes with weight 0 still count in $n$ for the ordinary estimate.',
 'If all weights are 0, the weighted estimate is not defined. Keep the old value.',
 'For $q(s,a)$, leave out the ratio of $a$ itself.',
 'Change $W$ after the update of $Q$, not before.',
 'Unbiased does not mean good. The ordinary estimate can have infinite variance.',
 'Q-learning needs no ratios, but it still has to try every action.'],
map:['Off-policy learning',[
 ['l','Two policies','policies',[['behaviour $\\mu$ acts','who'],['target $\\pi$ is learned','who'],['$\\mu$ must cover $\\pi$','cover']]],
 ['l','Importance sampling','reweight',[['weight $\\pi/\\mu$','weight'],['rare samples count more','weight'],['average weight is 1','weight']]],
 ['l','Whole episodes','episodes',[['multiply the ratios','product'],['transitions cancel','product'],['one 0 makes it all 0','zero']]],
 ['r','Two averages','averages',[['ordinary: divide by $n$','divide'],['weighted: divide by $\\sum\\rho$','divide'],['weighted is preferred','compare']]],
 ['r','Algorithm','algorithm',[['go backwards','backwards'],['step size $W/C$','update'],['stop when $W=0$','backwards']]],
 ['r','Who needs ratios','needed',[['Monte Carlo: many','which'],['TD, SARSA: one','which'],['Q-learning: none','which']]]]]};
