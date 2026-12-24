// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 nstep:'$n$ real rewards, then one guess, discounted $n$ times.',
 lambda:'Every step longer gets $\\lambda$ times the weight. The end takes the rest.',
 trace:'A visit lights it up, every step makes it fade by $\\gamma\\lambda$.',
 share:'One error for everybody, each in proportion to its trace.',
 views:'Forward explains it, backward computes it.',
 maze:'One step teaches the last pair. Traces teach the path.',
 cut:'Explore, and Q-learning cuts the trace.'};
module.exports={mem,
sheet:[
 ['Returns',[
  ['$n$-step return','','\\sum_{k=1}^{n}\\gamma^{k-1}R_{t+k}+\\gamma^nV(S_{t+n})','nstep','between'],
  ['Lambda return','','G_t^\\lambda=(1-\\lambda)\\sum_{n\\ge1}\\lambda^{n-1}G_t^{(n)}','lambda','mix'],
  ['Weight of the full return','$N$ steps left','\\lambda^{N-1}','lambda','tail'],
  ['From the back','','G_t^\\lambda=R_{t+1}+\\gamma[(1-\\lambda)V(S_{t+1})+\\lambda G_{t+1}^\\lambda]','lambda','recursion']]],
 ['Traces',[
  ['Fade','every step, all states','e(s)\\leftarrow\\gamma\\lambda\\,e(s)','trace','credit'],
  ['Accumulating','at a visit','e(s)\\leftarrow e(s)+1','trace','kinds'],
  ['Replacing','at a visit','e(s)\\leftarrow1','trace','kinds'],
  ['Update','all states','V(s)\\leftarrow V(s)+\\alpha\\,\\delta\\,e(s)','share','steps'],
  ['Why it works','changes applied at the end','G_t^\\lambda-V(S_t)=\\sum_{k\\ge t}(\\gamma\\lambda)^{k-t}\\delta_k','views','same']]]],
mistakes:[
 'The guess is the value of the state after $n$ steps, not of the next state.',
 'It is discounted by $\\gamma^n$, not by $\\gamma$.',
 'The first weight is $1-\\lambda$. The exponent is $n-1$, not $n$.',
 'The full return has no factor $1-\\lambda$.',
 'Traces fade by $\\gamma\\lambda$, not by $\\lambda$ alone.',
 'Every trace starts at 0 in every episode.',
 '$\\lambda=0$ is TD. $\\lambda=1$ is Monte Carlo, if the changes wait until the end.',
 'The two views agree exactly only if the changes are applied at the end.'],
map:['Many steps and traces',[
 ['l','$n$-step return','moresteps',[['$n$ rewards, then a guess','between'],['guess counts only $\\gamma^n$','gain'],['wait $n$ steps','gain']]],
 ['l','How many steps','howmany',[['short: slow, biased','middle'],['long: noisy','middle'],['the middle is best','middle']]],
 ['l','Lambda return','lambda',[['mix of all lengths','mix'],['$\\lambda=0$: TD','tail'],['$\\lambda=1$: Monte Carlo','tail']]],
 ['r','Traces','traces',[['fade by $\\gamma\\lambda$','credit'],['accumulating: add 1','kinds'],['replacing: set to 1','kinds']]],
 ['r','TD($\\lambda$)','tdlambda',[['one error, shared','steps'],['same as the forward view','same'],['no waiting','mconline']]],
 ['r','Control','control',[['a trace per pair','sarsal'],['the whole path learns','sarsal'],['Q-learning: cut it','qlambda']]]]]};
