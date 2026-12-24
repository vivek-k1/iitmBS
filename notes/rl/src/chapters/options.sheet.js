// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 triple:'Where to start, what to do, when to stop.',
 time:'If $k$ steps have passed, discount $k$ times.',
 interrupt:'Do not finish out of habit.',
 intra:'Still running? Its own value. Stopped? The best one.',
 order:'More freedom never makes it worse.'};
module.exports={mem,
sheet:[
 ['Options',[
  ['Option','three parts','o=\\langle\\mathcal I,\\pi_o,\\beta\\rangle','triple','triple'],
  ['Single action','as an option','\\beta(s)=1\\text{ everywhere}','triple','primitive'],
  ['Reward of an option','lasts $k$ steps','R_o=\\sum_{i=1}^{k}\\gamma^{i-1}R_{t+i}','time','smdp'],
  ['Bellman equation','over options','v_*(s)=\\max_o\\mathbb E[R_o+\\gamma^kv_*(S_{t+k})]','time','smdp'],
  ['Model of an option','discount inside','p(s^\\prime\\mid s,o)=\\sum_k\\gamma^k\\Pr(s^\\prime,k)','time','model']]],
 ['Learning',[
  ['SMDP Q-learning','once per option','\\delta=R_o+\\gamma^k\\max_{o^\\prime}Q(s^\\prime,o^\\prime)-Q(s,o)','time','smdpq'],
  ['Stop early','if this is true','Q(s,o)<\\max_{o^\\prime}Q(s,o^\\prime)','interrupt','interrupt'],
  ['Next value inside','','U=(1-\\beta)\\,Q(s^\\prime,o)+\\beta\\max_{o^\\prime}Q(s^\\prime,o^\\prime)','intra','intra'],
  ['Intra-option','after every step','\\delta=R+\\gamma\\,U(s^\\prime,o)-Q(s,o)','intra','intra']]],
 ['What is best',[
  ['Three kinds','','v_{\\text{recursive}}\\le v_{\\text{hierarchical}}\\le v_{\\text{flat}}','order','kinds']]]],
mistakes:[
 'The next value gets $\\gamma^k$, not $\\gamma$. The first reward gets no discount.',
 'The rewards inside the option are discounted too.',
 'Inside an option it is one step, so there is only one $\\gamma$.',
 'If the option goes on, use its own value, not the maximum.',
 'If the option ends the episode, there is no next value.',
 'The average duration is not enough to compute a value.',
 'A set of actions is not one of the three parts.',
 'Only Markov options can learn from the middle of a run.'],
map:['Options',[
 ['l','Skills','skills',[['fewer decisions','gains'],['use them again','gains'],['look for bottlenecks','where']]],
 ['l','An option','option',[['start, policy, stop','triple'],['reacts, unlike a list','closed'],['Markov or not','markov']]],
 ['l','Time','time',[['discount every step','smdp'],['duration and end together','duration'],['model','model']]],
 ['r','SMDP Q-learning','learning',[['one update per option','smdpq'],['good and bad options','rooms'],['stop early','interrupt']]],
 ['r','Intra-option','inside',[['one update per step','lessons'],['goes on or stops','intra'],['others learn too','pupils']]],
 ['r','Kinds of best','best',[['each part alone','kinds'],['whole trip','kinds'],['no parts at all','kinds']]]]]};
