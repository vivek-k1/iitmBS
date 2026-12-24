// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 both:'One TD error, two pupils.',
 trade:'Wait and get noise, or guess and get bias.',
 advantage:'Better than expected? Then do it more often.',
 slope:'Do not ask how good the action is. Ask which way is up.',
 clip:'Beyond the clip there is nothing more to gain.'};
module.exports={mem,
sheet:[
 ['Actor and critic',[
  ['TD error','value of the end is 0','\\delta=R+\\gamma\\,\\hat v(S^\\prime)-\\hat v(S)','both','onestep'],
  ['Critic','learns faster','\\mathbf w\\leftarrow\\mathbf w+\\alpha_w\\,\\delta\\,\\nabla\\hat v(S)','both','onestep'],
  ['Actor','','\\theta\\leftarrow\\theta+\\alpha_\\theta\\,\\delta\\,\\nabla\\ln\\pi(A\\mid S)','both','onestep'],
  ['Several steps','from the back','G\\leftarrow R+\\gamma G,\\;\\;\\text{signal}=G-\\hat v(S)','trade','between'],
  ['Advantage','perfect critic','\\mathbb E[\\delta\\mid s,a]=q_\\pi(s,a)-v_\\pi(s)','advantage','sample']]],
 ['Methods of today',[
  ['DPG','','\\theta\\leftarrow\\theta+\\alpha\\,\\nabla_a\\hat q(s,a)\\,\\nabla_\\theta\\mu_\\theta(s)','slope','slope'],
  ['DDPG target','slow copies','y=R+\\gamma\\,\\hat q(S^\\prime,\\mu_{\\theta^\\prime}(S^\\prime);\\mathbf w^\\prime)','slope','ddpg'],
  ['Ratio','','\\rho=\\pi_{\\text{new}}(a\\mid s)/\\pi_{\\text{old}}(a\\mid s)','clip','ratio'],
  ['PPO','$\\epsilon$ about 0.2','\\min(\\rho\\hat A,\\;\\text{clip}(\\rho,1\\pm\\epsilon)\\,\\hat A)','clip','ppo']]]],
mistakes:[
 'The critic uses the slope of the value, the actor the slope of $\\ln\\pi$.',
 'The value of the end of an episode is 0, whatever the critic says.',
 'A positive reward can still mean a negative TD error.',
 'The baseline causes no bias. Putting the critic in place of the return does.',
 'The critic should learn faster than the actor, not slower.',
 'A3C does not wait and may use old weights. A2C waits.',
 'In DPG the slope is taken at the action of the policy, not at the noisy action.',
 'In PPO the clipping never hides a loss, only further gains.'],
map:['Actor-critic methods',[
 ['l','Two parts','actorcritic',[['actor: the policy','roles'],['critic: the values','roles'],['same TD error for both','onestep']]],
 ['l','Trade','noise',[['less noise, some bias','trade'],['a few steps: in between','between'],['critic learns faster','speeds']]],
 ['l','Advantage','advantage',[['TD error is a sample','sample'],['A3C: no waiting','async'],['A2C: all together','sync']]],
 ['r','DPG and DDPG','deterministic',[['one exact action','slope'],['climb the critic','slope'],['noise to explore','explore']]],
 ['r','TRPO','careful',[['limit the change','far'],['hard limit','trpo']]],
 ['r','PPO','careful',[['clip the ratio','ppo'],['use data several times','reuse']]]]]};
