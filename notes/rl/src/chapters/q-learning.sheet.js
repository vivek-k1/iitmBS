// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 max:'SARSA: what I will do. Q-learning: what I could do at best.',
 off:'Walk like an explorer, learn like an expert.',
 cliff:'Q-learning learns the best path. SARSA has the better trip while learning.',
 expected:'Why roll the dice when you know the odds?',
 lucky:'The highest estimate is often just the luckiest.',
 double:'One table chooses, the other one judges.'};
module.exports={mem,
sheet:[
 ['The target after $R+\\gamma\\,\\dots$',[
  ['SARSA','the action picked','Q(S^\\prime,A^\\prime)','max','max'],
  ['Q-learning','the best action','\\max_a Q(S^\\prime,a)','max','max'],
  ['Expected SARSA','the average action','\\sum_a\\pi(a\\mid S^\\prime)\\,Q(S^\\prime,a)','expected','average'],
  ['Double Q-learning','when $Q_1$ is updated','Q_2(S^\\prime,\\arg\\max_a Q_1(S^\\prime,a))','double','tables']]],
 ['Facts',[
  ['Q-learning as a mix','same update','Q\\leftarrow(1-\\alpha)Q+\\alpha\\,[R+\\gamma\\max_a Q(S^\\prime,a)]','max','form'],
  ['Behaviour policy','reaches and tries all','\\mu(a\\mid s)>0','off','any'],
  ['Q-learning finds','whatever the behaviour','q_*','off','behave'],
  ['Maximisation bias','noisy, but right on average','\\mathbb E[\\max_a Q(a)]\\ge\\max_a q(a)','lucky','lucky']]]],
mistakes:[
 'The maximum is over the next state, not over the current one.',
 'In the last step all these methods have the same target: the reward.',
 'The behaviour of Q-learning can be random. It does not have to be epsilon-greedy.',
 'If SARSA picks the best action, its update equals that of Q-learning.',
 'The better final policy and the better reward during learning are two different things.',
 'Double Q-learning: the table that is updated chooses, the other one gives the value.',
 'Never take the maximum of the second table. That would use it for both jobs.',
 'Double Q-learning reduces the bias. It does not promise to remove it.'],
map:['Q-learning',[
 ['l','One change','change',[['target uses $\\max_a Q(S^\\prime,a)$','max'],['samples the optimality equation','max'],['no next action needed','max']]],
 ['l','Off-policy','offpolicy',[['behaves: explores','behave'],['learns: greedy policy','behave'],['any behaviour that tries all','any']]],
 ['l','Cliff walking','cliffwalk',[['Q-learning: along the edge','sideby'],['SARSA: safer, more reward','sideby'],['exploration off: Q-learning','choose']]],
 ['r','Expected SARSA','expected',[['average over next actions','average'],['less noise','average'],['greedy average = Q-learning','average']]],
 ['r','Maximisation bias','bias',[['maximum of noisy numbers','lucky'],['too high on average','lucky'],['more actions, more bias','wrongway']]],
 ['r','Double Q-learning','double',[['two tables','tables'],['one chooses, one judges','tables'],['a coin picks the table','tables']]]]]};
