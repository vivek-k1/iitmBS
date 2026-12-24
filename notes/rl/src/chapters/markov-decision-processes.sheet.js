// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 back:'Solve the last choice first.',
 index:'Act at $t$, get paid at $t+1$.',
 markov:'Now is enough. The past adds nothing.',
 tuple:'Where am I, what can I do, what comes next, what does it pay.',
 sums:'Add up whatever you do not care about.',
 reward:'Say what you want, not how to get it.',
 return:'The first reward is free. Every later step costs one more $\\gamma$.',
 series:'A steady 1 for ever is worth one over the impatience, $1-\\gamma$.',
 recursion:'Reward now, plus $\\gamma$ times the rest.',
 tail:'Count the rewards before the tail. That is the power of $\\gamma$.',
 v:'Follow the policy from here.',
 q:'The first move is yours, then follow the policy.',
 vq:'To get $v$, average over your own choices. To get $q$, average over what the world does.',
 optimal:'Many best policies, one best value.'};
module.exports={mem,
sheet:[
 ['The model',[
  ['Markov property','choosing a state','P(\\cdot\\mid S_t,A_t)=P(\\cdot\\mid\\text{all the past})','markov','markov'],
  ['Next state','from the joint table','p(s^\\prime\\mid s,a)=\\sum_r p(s^\\prime,r\\mid s,a)','sums','tuple'],
  ['Expected reward','from the joint table','r(s,a)=\\sum_{s^\\prime,r}r\\,p(s^\\prime,r\\mid s,a)','sums','tuple']]],
 ['Returns',[
  ['Return','what to maximise','G_t=\\sum_{k\\ge0}\\gamma^kR_{t+k+1}','return','discount'],
  ['Recursion','compute from the end','G_t=R_{t+1}+\\gamma\\,G_{t+1}','recursion','backwards'],
  ['Constant reward $c$','goes on for ever','\\dfrac{c}{1-\\gamma}','series','discount'],
  ['Constant tail','after $k$ rewards','\\gamma^k\\,\\dfrac{c}{1-\\gamma}','tail','backwards']]],
 ['Values',[
  ['State value','compare states','v_\\pi(s)=\\mathbb E_\\pi[G_t\\mid S_t=s]','v','statevalue'],
  ['Action value','compare actions','q_\\pi(s,a)=\\mathbb E_\\pi[G_t\\mid S_t=s,A_t=a]','q','actionvalue'],
  ['$v$ from $q$','needs the policy','v_\\pi(s)=\\sum_a\\pi(a\\mid s)\\,q_\\pi(s,a)','vq','vq'],
  ['$q$ from $v$','needs the model','q_\\pi(s,a)=\\sum_{s^\\prime,r}p\\,[r+\\gamma v_\\pi(s^\\prime)]','vq','vq'],
  ['Optimal policy','solving the MDP','v_{\\pi_*}(s)\\ge v_\\pi(s)\\ \\text{ for all }s,\\pi','optimal','ordering']]]],
mistakes:[
 'The reward for the action at time $t$ is $R_{t+1}$. Some papers write $R_t$, so read the definition first.',
 'With $\\gamma=0$ it is still an MDP, because the action still decides the next state.',
 'Use $\\gamma=1$ only when the episode is sure to end.',
 'A value without a policy means nothing, unless it is the optimal value.',
 'The step into the terminal state still pays. After it, everything is 0.',
 'Adding a constant to every reward can change the best policy in an episodic task.',
 'The Markov property must hold for every state and every history.',
 'Optimal policies can be random where actions tie.'],
map:['Markov decision processes',[
 ['l','Delayed rewards','delayed',[['a sequence of choices','delayed'],['my action picks my next problem','delayed'],['solve the last choice first','distance']]],
 ['l','The model','mdp',[['paid one step later: $R_{t+1}$','steps'],['Markov: now is enough','markov'],['states, actions, $p$, $r$','tuple'],['policy: $\\pi(a\\mid s)$','policies']]],
 ['l','Set it up','setup',[['a state that is enough','stateact'],['reward what, not how','rewards'],['control ends, environment starts','boundary']]],
 ['r','Return','returns',[['$G_t=\\sum\\gamma^kR_{t+k+1}$','discount'],['$G_t=R_{t+1}+\\gamma G_{t+1}$','backwards'],['constant reward: $c/(1-\\gamma)$','discount']]],
 ['r','Values','values',[['$v_\\pi$: follow the policy','statevalue'],['$q_\\pi$: first action given','actionvalue'],['$v$ from $q$: average','vq'],['estimate: average returns','experience']]],
 ['r','Best policy','optimal',[['at least as good everywhere','ordering'],['many policies, one $v_*$','many'],['next: Bellman equations','many']]]]]};
