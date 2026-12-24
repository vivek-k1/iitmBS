// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 split:'Reward now, plus $\\gamma$ times the value of where you land.',
 two:'You choose, then the world answers. One average for each.',
 count:'One sum for each thing that is random.',
 qpi:'The world answers first, then the policy chooses.',
 linear:'One state, one equation.',
 self:'Gather the unknown on one side, then divide.',
 cycle:'A loop of $n$ steps divides by $1-\\gamma^n$.',
 vstar:'Take the best over your choices, the average over the world’s.',
 qstar:'$v_*$ picks now. $q_*$ picks next.',
 look:'With $v_*$ look ahead. With $q_*$ just look.'};
module.exports={mem,
sheet:[
 ['For a fixed policy',[
  ['In one line','the idea behind all of them','v_\\pi(s)=\\mathbb E_\\pi[R_{t+1}+\\gamma v_\\pi(S_{t+1})\\mid S_t=s]','split','recursion'],
  ['State values','policy, then environment','v_\\pi(s)=\\sum_a\\pi(a\\mid s)\\sum_{s^\\prime,r}p\\,[r+\\gamma v_\\pi(s^\\prime)]','two','backup'],
  ['Everything certain','no sums left','v_\\pi(s)=r+\\gamma v_\\pi(s^\\prime)','count','simpler'],
  ['Action values','environment, then policy','q_\\pi(s,a)=\\sum_{s^\\prime,r}p\\,[r+\\gamma\\sum_{a^\\prime}\\pi\\,q_\\pi(s^\\prime,a^\\prime)]','qpi','qpi']]],
 ['Solve by hand',[
  ['State that loops','stays with probability $p$','v=\\dfrac{\\text{expected reward}}{1-\\gamma p}\\ \\text{ (else ends)}','self','selfloop'],
  ['Loop of $n$ steps','pays $R$ once, at the start','v=\\dfrac{R}{1-\\gamma^n}','cycle','cycle']]],
 ['For the best policy',[
  ['State values','max outside','v_*(s)=\\max_a\\sum_{s^\\prime,r}p\\,[r+\\gamma v_*(s^\\prime)]','vstar','vstar'],
  ['Action values','max inside','q_*(s,a)=\\sum_{s^\\prime,r}p\\,[r+\\gamma\\max_{a^\\prime}q_*(s^\\prime,a^\\prime)]','qstar','qstar'],
  ['Act from $v_*$','needs the model','\\arg\\max_a\\sum_{s^\\prime,r}p\\,[r+\\gamma v_*(s^\\prime)]','look','lookahead'],
  ['Act from $q_*$','no model','\\arg\\max_a q_*(s,a)','look','direct']]]],
mistakes:[
 'On this sheet, $p$ is short for $p(s^\\prime,r\\mid s,a)$ and $\\pi$ for $\\pi(a^\\prime\\mid s^\\prime)$.',
 'Certain transitions remove the sums over $s^\\prime$ and $r$, not the sum over actions.',
 'Take the maximum over actions, never over random outcomes.',
 'A move into a wall leads back to the same cell, so its own value appears on the right.',
 'A terminal state is worth 0, but the step into it still pays.',
 'Only the equation for a fixed policy is linear.',
 'Being greedy is short-sighted for rewards, but not for $v_*$ or $q_*$.',
 'If two actions tie for the best, both are optimal, and so is any mixture.'],
map:['Bellman equations',[
 ['l','The idea','split',[['split off the first reward','recursion'],['reward now, value next','recursion'],['works because of Markov','recursion']]],
 ['l','For a policy','state',[['average over the policy','backup'],['average over the world','backup'],['one sum per random thing','simpler'],['$q_\\pi$: world first','qpi']]],
 ['l','Solve it','solve',[['one equation per state','linear'],['loops: gather and divide','selfloop'],['pairs: substitute','system'],['cycle: $R/(1-\\gamma^n)$','cycle']]],
 ['r','For the best policy','best',[['average becomes max','vstar'],['only over your own choices','vstar'],['$v_*$: max outside','vstar'],['$q_*$: max inside','qstar']]],
 ['r','Not linear','nonlinear',[['still one solution','nonlinear'],['repeat an update instead','nonlinear']]],
 ['r','Act on it','greedy',[['$v_*$: look one step ahead','lookahead'],['$q_*$: take the largest','direct'],['$q_*$ needs no model','direct'],['risk moves the best path','cliff']]]]]};
