// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 rule:'State, action, reward, state, action: the guess is the action I will really take.',
 commit:'Pick it, use it, take it.',
 during:'Every step teaches, even in an episode that goes nowhere.',
 onpolicy:'It knows that it makes mistakes, so it keeps its distance.',
 glie:'Try everything for ever, but be greedy in the end.'};
module.exports={mem,
sheet:[
 ['The update',[
  ['SARSA','after every step','Q(S_t,A_t)\\leftarrow Q(S_t,A_t)+\\alpha\\,\\delta_t','rule','rule'],
  ['TD error','uses the action picked next','\\delta_t=R_{t+1}+\\gamma Q(S_{t+1},A_{t+1})-Q(S_t,A_t)','rule','rule'],
  ['Last step','next state terminal','\\delta_t=R_{t+1}-Q(S_t,A_t)','rule','rule'],
  ['Order','in every step','\\text{act}\\to\\text{pick }A_{t+1}\\to\\text{update}\\to\\text{take }A_{t+1}','commit','commit']]],
 ['The policy',[
  ['Fixed epsilon','ends at','\\text{best policy that explores}','onpolicy','fixed'],
  ['Optimal policy','needs both','N(s,a)\\to\\infty\\ \\text{ and }\\ \\varepsilon_t\\to0','glie','glie']]]],
mistakes:[
 'The next action is picked before the update, not after it.',
 'If the action picked is exploratory, the update still uses it.',
 'In the last step there is no next action. The target is the reward.',
 'Update the pair you came from, before you move on.',
 'If the agent stays in the same state, the update uses the old values.',
 'SARSA does not need a model, and it does not wait for the end.',
 'With a fixed epsilon it does not learn the optimal values.',
 'Shrinking epsilon is not enough. Every pair must still be tried again and again.'],
map:['SARSA',[
 ['l','The idea','idea',[['TD for action values','qinstead'],['S, A, R, S, A','five']]],
 ['l','The update','update',[['target: $R+\\gamma Q(S^\\prime,A^\\prime)$','rule'],['uses the action really picked','rule'],['pick, update, take','commit']]],
 ['l','The algorithm','algorithm',[['epsilon-greedy for $Q$','loop'],['learns during the episode','during']]],
 ['r','On-policy','cautious',[['learns its own policy','onpolicy'],['random steps count','onpolicy'],['keeps away from the cliff','onpolicy']]],
 ['r','Convergence','converge',[['fixed epsilon: best explorer','fixed'],['try everything for ever','glie'],['become greedy in the end','glie']]]]]};
