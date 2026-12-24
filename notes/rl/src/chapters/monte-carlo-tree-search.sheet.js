// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 now:'You need one good move, not a plan for everything.',
 rollout:'One step cleverer than the simple policy.',
 steps:'Go down, add one, play on, report back.',
 uct:'Good so far, plus not seen enough.'};
module.exports={mem,
sheet:[
 ['Rollouts',[
  ['Estimate','average of returns','\\hat q(s,a)=\\tfrac1n\\sum_{i=1}^nG_i\\approx q_\\pi(s,a)','rollout','try'],
  ['Choice','then start again','a=\\arg\\max_a\\hat q(s,a)','rollout','gain'],
  ['Cut after $K$ steps','largest error','\\gamma^KR_{\\max}/(1-\\gamma)','rollout','gain']]],
 ['Tree search',[
  ['Four steps','in this order','\\text{select, expand, simulate, back up}','steps','steps'],
  ['Return on the way up','','G\\leftarrow R+\\gamma G','steps','byhand'],
  ['Visits and average','$N$ first','Q\\leftarrow Q+\\tfrac{1}{N}(G-Q)','steps','byhand'],
  ['UCT','only for selection','Q(s,a)+c\\sqrt{\\ln N(s)/N(s,a)}','uct','rule'],
  ['UCT, other form','same rule','Q(s,a)+2c\\sqrt{2\\ln N(s)/N(s,a)}','uct','rule'],
  ['Final move','or highest $Q$','a=\\arg\\max_aN(s_0,a)','now','final']]]],
mistakes:[
 'UCT changes only the selection. The other steps stay the same.',
 'The bonus is added. The visits of the action are below, those of the node above.',
 'An action that was never tried comes first.',
 'Increase $N$ before you update the average.',
 'The tree is uneven, not symmetric.',
 'The states of a simulation are not stored, only the one new node.',
 'More rollouts remove the noise, not the mistakes of the simple policy.',
 'With two players, count from the view of the one who chooses.'],
map:['Tree search',[
 ['l','Plan now','now',[['only this state','moment'],['needs a simulator','simulator']]],
 ['l','Rollouts','rollouts',[['try, average, choose','try'],['better than the simple policy','gain'],['the opponent is too weak','limit']]],
 ['l','Four steps','growing',[['select, expand','steps'],['simulate, back up','steps'],['update averages','byhand']]],
 ['r','UCT','uct',[['average plus bonus','rule'],['a constant to tune','constant'],['uneven tree','uneven']]],
 ['r','The move','play',[['most visits','final'],['keep the subtree','keep'],['two views','two']]],
 ['r','Beyond','uses',[['learned networks','networks'],['comparison','compare']]]]]};
