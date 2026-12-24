// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 model:'No model, no dynamic programming.',
 eval:'Old values on the right, new value on the left, repeat.',
 sweep:'With two tables, news travels one step per sweep.',
 order:'With one table, start next to the goal.',
 improve:'Better once, better always.',
 theorem:'Never worse. If nothing gets better, you are done.',
 pi:'Evaluate, improve, repeat until no action changes.',
 vi:'Evaluate one step, take the best, all in one line.',
 once:'Keep values on the way. Read the policy at the end.',
 shrink:'Every sweep leaves at most a share $\\gamma$ of the error.',
 compare:'Policy iteration: few rounds, each expensive. Value iteration: many sweeps, each cheap.',
 async:'Any order, but forget no state.',
 gpi:'Two steps that disturb each other, and agree only at the best policy.'};
module.exports={mem,
sheet:[
 ['Updates',[
  ['Policy evaluation','values of a given policy','v_{k+1}(s)=\\sum_a\\pi(a\\mid s)\\sum_{s^\\prime,r}p\\,[r+\\gamma v_k(s^\\prime)]','eval','update'],
  ['Greedy improvement','after evaluation','\\pi^\\prime(s)=\\arg\\max_a\\sum_{s^\\prime,r}p\\,[r+\\gamma v_\\pi(s^\\prime)]','improve','theorem'],
  ['Value iteration','best values directly','v_{k+1}(s)=\\max_a\\sum_{s^\\prime,r}p\\,[r+\\gamma v_k(s^\\prime)]','vi','viupdate'],
  ['Policy at the end','value iteration','\\pi(s)=\\arg\\max_a\\sum_{s^\\prime,r}p\\,[r+\\gamma v(s^\\prime)]','once','viupdate']]],
 ['Tests and guarantees',[
  ['Switch the action if','one state','q_\\pi(s,a)>v_\\pi(s)','improve','change'],
  ['Improvement theorem','greedy policy $\\pi^\\prime$','v_{\\pi^\\prime}(s)\\ge v_\\pi(s)\\ \\text{ for all }s','theorem','theorem'],
  ['Policy iteration stops','ties: keep the old action','\\pi^\\prime=\\pi','pi','piloop'],
  ['Sweeps stop','you choose $\\theta$','\\max_s|v_{k+1}(s)-v_k(s)|<\\theta','eval','stop'],
  ['Error after $k$ sweeps','needs $\\gamma<1$','\\text{error}_k\\le\\gamma^k\\,\\text{error}_0','shrink','accuracy']]]],
mistakes:[
 'On this sheet, $p$ is short for $p(s^\\prime,r\\mid s,a)$.',
 'Terminal states start at 0 and are never updated.',
 'If nothing is said about the order, use two tables. The numbers after a sweep differ, the final answer does not.',
 'Improvement gives “at least as good”, never a promise of “better”.',
 'Value iteration does not update a stored policy after every value.',
 'More sweeps does not mean more work. Count the updates of single states.',
 'Real-time dynamic programming samples which states to update, not the update itself.',
 'With $\\gamma=1$ and no end, the values need not converge.'],
map:['Dynamic programming',[
 ['l','What it needs','needs',[['a full model','model'],['all states: can be too many','curse']]],
 ['l','Evaluate','evaluate',[['equation becomes update','update'],['sweep until it settles','stop'],['one table or two','tables'],['start next to the goal','which']]],
 ['l','Improve','improve',[['test: $q_\\pi(s,a)>v_\\pi(s)$','change'],['greedy is never worse','theorem'],['nothing better: optimal','theorem']]],
 ['r','Policy iteration','pi',[['evaluate, improve, repeat','piloop'],['few rounds','piloop'],['keep the old action in a tie','ties']]],
 ['r','Value iteration','vi',[['max inside the update','viupdate'],['policy read at the end','viupdate'],['error shrinks by $\\gamma$','accuracy']]],
 ['r','Go faster','faster',[['any order, forget no state','async'],['only visited states','async'],['one pattern behind all','gpi']]]]]};
