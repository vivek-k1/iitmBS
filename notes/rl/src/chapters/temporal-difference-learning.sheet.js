// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 guess:'Do not wait for the end. The next prediction already knows more.',
 td:'Target: real reward plus discounted guess.',
 delta:'What I think now, minus what I thought before.',
 sum:'All the small surprises add up to the big one.',
 trade:'Monte Carlo: right on average, but noisy. TD: steady, but leans on a guess.',
 batch:'Monte Carlo fits the returns. TD fits a model.',
 recipe:'Count, average, solve.',
 place:'Samples like Monte Carlo, guesses like dynamic programming.'};
module.exports={mem,
sheet:[
 ['The update',[
  ['TD(0)','after every step','V(S_t)\\leftarrow V(S_t)+\\alpha\\,\\delta_t','td','td0'],
  ['TD error','surprise of one step','\\delta_t=R_{t+1}+\\gamma V(S_{t+1})-V(S_t)','delta','td0'],
  ['Last step','next state terminal','\\delta_t=R_{t+1}-V(S_t)','td','td0'],
  ['Monte Carlo error','values fixed in the episode','G_t-V(S_t)=\\sum_{k\\ge0}\\gamma^k\\delta_{t+k}','sum','sum']]],
 ['Fixed data, repeated',[
  ['Monte Carlo ends at','least squares','V(s)=\\text{average return from }s','batch','mcfit'],
  ['Estimated transitions','count','\\hat p(s^\\prime\\mid s)=\\dfrac{\\text{moves }s\\to s^\\prime}{\\text{moves out of }s}','recipe','tdfit'],
  ['Estimated rewards','average','\\hat r(s,s^\\prime)=\\text{mean reward on }s\\to s^\\prime','recipe','tdfit'],
  ['TD ends at','certainty equivalence','V(s)=\\sum_{s^\\prime}\\hat p\\,[\\hat r+\\gamma V(s^\\prime)]','batch','tdfit']]]],
mistakes:[
 'Update the state you left, not the one you reached.',
 'The discount belongs to the next value only.',
 'A terminal state is worth 0, whatever a table says.',
 'The action does not appear in the update, but it must come from the policy you evaluate.',
 'Certainty equivalence is the TD answer, least squares the Monte Carlo answer. Do not swap them.',
 'For a state that leads straight to the end, both answers are the same.',
 'In fixed-data questions, watch the discount: it is often not 1.',
 'TD is biased while the values are wrong, but its target varies less.'],
map:['Temporal-difference learning',[
 ['l','The idea','guess',[['use the next prediction','drive'],['one sample, one guess','sampleguess']]],
 ['l','The update','update',[['$R_{t+1}+\\gamma V(S_{t+1})$','td0'],['error $\\delta_t$: the surprise','td0'],['errors add up to $G_t-V$','sum']]],
 ['l','Why it helps','why',[['learns during the episode','nowait'],['works without an end','nowait'],['less noise, some bias','noise']]],
 ['r','Same data','batch',[['Monte Carlo: average return','eight'],['TD: value through B','eight']]],
 ['r','What they fit','fits',[['least squares','mcfit'],['certainty equivalence','tdfit'],['count, average, solve','tdfit']]],
 ['r','Where it sits','place',[['samples and bootstraps','grid2'],['next: action values','grid2']]]]]};
