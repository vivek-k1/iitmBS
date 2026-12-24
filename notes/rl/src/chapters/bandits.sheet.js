// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 average:'The $n$-th reward gets one $n$-th of the say.',
 constant:'A fixed step never stops listening.',
 weights:'Old news fades: one factor $1-\\alpha$ for every later reward.',
 converge:'Enough to get there, small enough to stay.',
 eps:'Everyone holds a lottery ticket worth $\\varepsilon/k$. The greedy arm also gets the rest, $1-\\varepsilon$.',
 softmax:'Hot is random, cold is greedy.',
 optimistic:'Start hopeful, get disappointed, try the next one.',
 gap:'Best minus mine.',
 regret:'How often, times how much worse.',
 pac:'Probably is $1-\\delta$, approximately is $\\varepsilon$.',
 ucb:'Time on top makes you curious. Pulls below make you sure.',
 thompson:'First number for wins, second for losses, and both start at one.',
 median:'Half go home each round.',
 context:'Without context: average, then pick the best. With context: pick the best, then average.',
 linucb:'What I expect, plus how strange this reader is.'};
module.exports={mem,
sheet:[
 ['Learn the value of an arm',[
  ['Sample average','fixed arms','Q_{n+1}=Q_n+\\tfrac1n[R_n-Q_n]','average','incremental'],
  ['Constant step size','drifting arms','Q_{n+1}=Q_n+\\alpha[R_n-Q_n]','constant','constant'],
  ['Weight of reward $R_i$','constant step size','\\alpha(1-\\alpha)^{n-i}','weights','constant'],
  ['Convergence','choosing step sizes','\\sum\\alpha_n=\\infty,\\ \\ \\sum\\alpha_n^2<\\infty','converge','constant']]],
 ['Choose an arm',[
  ['Epsilon-greedy','simple default','\\text{greedy: }1-\\varepsilon+\\tfrac{\\varepsilon}{k}\\quad\\text{other: }\\tfrac{\\varepsilon}{k}','eps','eps'],
  ['Softmax','bad arms are costly','\\pi(a)=\\dfrac{e^{Q(a)/\\tau}}{\\sum_b e^{Q(b)/\\tau}}','softmax','softmax'],
  ['Upper confidence bound','low regret, fixed arms','Q_t(a)+c\\sqrt{\\dfrac{\\ln t}{N_t(a)}}','ucb','ucb'],
  ['Thompson sampling','low regret, rewards 0 or 1','\\text{draw from Beta}(1+\\text{wins},\\,1+\\text{losses})','thompson','thompson']]],
 ['Judge a method',[
  ['Gap','loss of one pull','\\Delta_a=\\mu^*-q_*(a)','gap','regret'],
  ['Regret','loss while learning','\\sum_a\\Delta_a\\,\\mathbb E[N_T(a)]','regret','regret'],
  ['PAC guarantee','naming one arm at the end','P\\big(q_*(\\text{chosen})>\\mu^*-\\varepsilon\\big)\\ge1-\\delta','pac','pac']]],
 ['Use the context',[
  ['Value of context','different cases','\\mathbb E[\\max_a q]\\ \\ge\\ \\max_a\\mathbb E[q]','context','context'],
  ['LinUCB','many readers, features','\\hat\\theta_a^{\\top}x+\\alpha\\sqrt{x^{\\top}A_a^{-1}x}','linucb','linucb']]]],
mistakes:[
 'The step size is one over the pulls of this arm, not over all time steps.',
 'The random draw of epsilon-greedy can land on the greedy arm too, unless the rule says otherwise.',
 'Tied arms share the greedy part equally.',
 'Regret uses the true values, not the rewards that came out.',
 'Regret counts losses on the way. PAC counts only the arm named at the end.',
 'Fixed $\\varepsilon$ gives straight-line regret. UCB1 gives logarithmic regret.',
 'In the confidence bonus, time goes on top inside the logarithm and pulls go below.'],
// branches: [side, title, section, [[leaf, section], ...]]
map:['Bandits',[
 ['l','Learn a value','average',[['average of its rewards','average'],['fixed arms: step $\\tfrac1n$','incremental'],['drifting arms: constant $\\alpha$','constant'],['old rewards fade: $\\alpha(1-\\alpha)^{n-i}$','constant']]],
 ['l','Why explore','greedy',[['one bad pull can hide the best arm','greedy'],['an untried estimate stays frozen','greedy'],['see it happen to 200 learners','d-lock']]],
 ['l','What counts','success',[['right in the end','asym'],['low regret: $\\sum\\Delta_a N_T(a)$','regret'],['PAC: close to the best, most of the time','pac']]],
 ['r','Ways to explore','explore',[['at random: epsilon-greedy','eps'],['by value: softmax','softmax'],['by hope: optimistic start','optimistic'],['by uncertainty: upper bounds','ucb'],['by belief: Thompson sampling','thompson']]],
 ['r','Guarantees','compare',[['fixed $\\varepsilon$: regret grows like $T$','regret'],['UCB1: regret grows like $\\ln T$','ucb'],['median elimination: PAC','median']]],
 ['r','Add context','context',[['learn $Q(s,a)$, not $Q(a)$','context'],['share by features: LinUCB','linucb'],['add sequence: full RL','ladder']]]]]};
