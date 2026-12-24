// Memory lines, cheat sheet and mind map of the whole course. Links to other chapters are written chapter:place.
const mem={p1:'Go a part of the way from what you thought to what you saw.',p2:'Reward now, plus the discounted value of what comes next.',p3:'How wrong or how good, times which way.',p4:'Average over what can happen. Take the maximum over what you can choose.'};
module.exports={mem,
sheet:[
 ['1. New = old + step × (target − old)',[
  ['Running average','','Q\\leftarrow Q+\\tfrac1n\\,[R-Q]','Step 1/n: all rewards count the same.','bandits:incremental'],
  ['Monte Carlo','','V(S)\\leftarrow V(S)+\\alpha\\,[G-V(S)]','The target is the whole return.','monte-carlo:incremental'],
  ['TD(0)','','V(S)\\leftarrow V(S)+\\alpha\\,[R+\\gamma V(S^\\prime)-V(S)]','The target contains a guess.','temporal-difference-learning:td0'],
  ['TD($\\lambda$)','','V(s)\\leftarrow V(s)+\\alpha\\,\\delta\\,e(s)','One error teaches all recent states.','eligibility-traces:steps'],
  ['Trace','','e(s)\\leftarrow\\gamma\\lambda\\,e(s),\\;\\;e(S)\\leftarrow e(S)+1','All fade, the visited one gets 1 more.','eligibility-traces:credit']]],
 ['2. Target = reward now + $\\gamma$ × value next',[
  ['SARSA','','R+\\gamma\\,Q(S^\\prime,A^\\prime)','The action you really take.','sarsa:rule'],
  ['Q-learning','','R+\\gamma\\max_aQ(S^\\prime,a)','The best action.','q-learning:max'],
  ['Expected SARSA','','R+\\gamma\\sum_a\\pi(a\\mid S^\\prime)\\,Q(S^\\prime,a)','The average action.','q-learning:average'],
  ['Double Q-learning','','R+\\gamma\\,Q_2(S^\\prime,\\arg\\max_aQ_1(S^\\prime,a))','One chooses, the other judges.','q-learning:tables'],
  ['$n$ steps','','R_{t+1}+\\dots+\\gamma^{n-1}R_{t+n}+\\gamma^nV(S_{t+n})','$n$ rewards, then a guess.','eligibility-traces:between'],
  ['$\\lambda$-return','','(1-\\lambda)\\sum_{n\\ge1}\\lambda^{n-1}G_t^{(n)}','All lengths, each a little less.','eligibility-traces:mix'],
  ['DQN','','R+\\gamma\\max_a\\hat q(S^\\prime,a;\\theta^-)','Q-learning with an old copy.','deep-q-networks:target'],
  ['Double DQN','','R+\\gamma\\,\\hat q(S^\\prime,\\arg\\max_a\\hat q(S^\\prime,a;\\theta);\\theta^-)','New chooses, old judges.','deep-q-networks:judge'],
  ['SMDP Q-learning','','R_o+\\gamma^k\\max_{o^\\prime}Q(s^\\prime,o^\\prime)','$k$ steps, so discount $k$ times.','options:smdpq'],
  ['Intra-option','','R+\\gamma[(1-\\beta)Q(s^\\prime,o)+\\beta\\max_{o^\\prime}Q(s^\\prime,o^\\prime)]','Goes on: its own value. Stops: the best.','options:intra']]],
 ['3. Weights + $\\alpha$ × signal × gradient',[
  ['Linear TD, critic','','\\mathbf w\\leftarrow\\mathbf w+\\alpha\\,\\delta\\,\\mathbf x(S)','Error times features.','function-approximation:tdupdate'],
  ['REINFORCE','','\\theta\\leftarrow\\theta+\\alpha\\,(G-b)\\,\\nabla\\ln\\pi(A\\mid S)','How good, times which way. With a discount, one more factor $\\gamma^t$.','policy-gradients:algorithm'],
  ['Actor','','\\theta\\leftarrow\\theta+\\alpha\\,\\delta\\,\\nabla\\ln\\pi(A\\mid S)','The TD error is the judge.','actor-critic:onestep'],
  ['Softmax score','','1-\\pi(A)\\text{ for }A,\\;-\\pi(b)\\text{ for others}','Chosen up, others down.','policy-gradients:score'],
  ['PPO','','\\min(\\rho\\hat A,\\;\\text{clip}(\\rho,1\\pm\\epsilon)\\,\\hat A)','No gain beyond the clip.','actor-critic:ppo']]],
 ['4. Value = average of [reward + $\\gamma$ × next value]',[
  ['Fixed policy, $v$','','v_\\pi(s)=\\sum_a\\pi(a\\mid s)\\sum_{s^\\prime,r}p\\,[r+\\gamma v_\\pi(s^\\prime)]','Average over actions and chance.','bellman-equations:backup'],
  ['Best policy, $v$','','v_*(s)=\\max_a\\sum_{s^\\prime,r}p\\,[r+\\gamma v_*(s^\\prime)]','Best action, average over chance.','bellman-equations:vstar'],
  ['Best policy, $q$','','q_*(s,a)=\\sum_{s^\\prime,r}p\\,[r+\\gamma\\max_{a^\\prime}q_*(s^\\prime,a^\\prime)]','The maximum moves inside.','bellman-equations:qstar'],
  ['Value iteration','','v_{k+1}(s)=\\max_a\\sum_{s^\\prime,r}p\\,[r+\\gamma v_k(s^\\prime)]','The equation used as an update.','dynamic-programming:viupdate']]],
 ['Building blocks',[
  ['Return','','G_t=R_{t+1}+\\gamma\\,G_{t+1}','Compute it from the end.','markov-decision-processes:backwards'],
  ['Epsilon-greedy','','\\text{best: }1-\\varepsilon+\\varepsilon/k,\\;\\text{other: }\\varepsilon/k','The best gets a random share, too.','bandits:eps'],
  ['UCB, UCT','','Q(s,a)+c\\sqrt{\\ln N(s)/N(s,a)}','Good so far, plus not seen enough.','monte-carlo-tree-search:rule'],
  ['Importance ratio','','\\prod_k\\pi(A_k\\mid S_k)/\\mu(A_k\\mid S_k)','Wanted, divided by done.','off-policy-learning:product'],
  ['Advantage','','a_\\pi(s,a)=q_\\pi(s,a)-v_\\pi(s)','Better than usual?','actor-critic:sample'],
  ['Three kinds of best','','v_{\\text{recursive}}\\le v_{\\text{hierarchical}}\\le v_{\\text{flat}}','More freedom, never worse.','options:kinds']]]],
mistakes:[],
map:['The whole course',[
 ['l','Basics','introduction:',[['Rewards instead of answers','introduction:'],['Bandits: explore or use','bandits:']]],
 ['l','With a model','markov-decision-processes:',[['MDP: states, actions, returns','markov-decision-processes:'],['Bellman: now plus later','bellman-equations:'],['Dynamic programming: sweep','dynamic-programming:']]],
 ['l','Values from samples','monte-carlo:',[['Monte Carlo: wait for the end','monte-carlo:'],['TD: learn from a guess','temporal-difference-learning:'],['Traces: many steps at once','eligibility-traces:'],['Off-policy: weight the data','off-policy-learning:']]],
 ['r','Control','sarsa:',[['SARSA: the next action','sarsa:'],['Q-learning: the best action','q-learning:']]],
 ['r','Large problems','function-approximation:',[['Weights instead of a table','function-approximation:'],['DQN: replay, slow copy','deep-q-networks:'],['Policy gradients: uphill','policy-gradients:'],['Actor-critic: a judge helps','actor-critic:']]],
 ['r','Hierarchy and search','options:',[['Options: skills that last','options:'],['Tree search: think now','monte-carlo-tree-search:']]]]]};
