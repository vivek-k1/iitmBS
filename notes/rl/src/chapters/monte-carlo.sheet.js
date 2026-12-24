// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 sample:'Cannot compute the average? Take samples.',
 back:'Start at the end and carry $G$ backwards.',
 visits:'First visit: one return per episode. Every visit: all of them.',
 run:'Old estimate, plus a step towards the return you saw.',
 q:'Without a model, learn $q$. It tells you what to do.',
 starts:'Not tried, not learned.',
 soft:'Every action keeps a small share of the chance.',
 control:'Play, average, improve, repeat.',
 axes:'Planning goes wide. Monte Carlo goes deep.'};
module.exports={mem,
sheet:[
 ['Estimate values',[
  ['Return, backwards','after the episode','G\\leftarrow R_{t+1}+\\gamma\\,G','back','returns'],
  ['Average','store counts and returns','V(s)=\\dfrac1{N(s)}\\sum_i G_i','sample','returns'],
  ['Running average','no list of returns','V\\leftarrow V+\\alpha\\,[\\,G_t-V\\,]','run','incremental'],
  ['Plain average','step size','\\alpha=1/N(S_t)','run','incremental']]],
 ['Find a policy',[
  ['Action values','one per state and action','Q(s,a)\\leftarrow Q(s,a)+\\alpha\\,[\\,G_t-Q(s,a)\\,]','q','whyq'],
  ['Epsilon-soft','$k$ actions','\\pi(a\\mid s)\\ge\\varepsilon/k','soft','soft'],
  ['Epsilon-greedy','best action','1-\\varepsilon+\\varepsilon/k','soft','soft'],
  ['Improve','after each episode','\\pi\\leftarrow\\varepsilon\\text{-greedy for }Q','control','loop']]]],
mistakes:[
 'Every-visit divides by the number of visits, first-visit by the number of episodes that reached the state.',
 'Compute returns backwards. Summing forwards invites mistakes.',
 'First-visit is unbiased. That does not mean its error is smaller.',
 'Monte Carlo never uses the estimate of another state.',
 'It needs episodes that end.',
 'A state that is never visited keeps its starting value.',
 'State values are not enough to choose actions without a model.',
 'Epsilon-greedy control finds the best policy that explores, not the best of all.'],
map:['Monte Carlo',[
 ['l','The idea','nomodel',[['sampling is easy','sample'],['average the returns','idea'],['no model, no Bellman','idea']]],
 ['l','Estimate','predict',[['walk backwards with $G$','returns'],['first visit: unbiased','which'],['every visit: more returns','visits'],['both converge','which']]],
 ['l','Update','running',[['$V+\\alpha[G-V]$','incremental'],['only after the episode','incremental']]],
 ['r','Explore','explore',[['learn $q$, not $v$','whyq'],['exploring starts','starts'],['epsilon-soft policies','soft']]],
 ['r','Control','control',[['play, average, improve','loop'],['no exploration: stuck','learncliff'],['exploring makes the edge risky','learncliff']]],
 ['r','Compare','compare',[['deep, not wide','backups'],['samples: noisy','tradeoff'],['no bootstrapping','backups'],['must wait for the end','tradeoff']]]]]};
