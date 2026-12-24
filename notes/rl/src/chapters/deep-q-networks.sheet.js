// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 out:'State in, all action values out.',
 trouble:'The examples are too alike, and the goal keeps running.',
 fixes:'Shuffle the past, freeze the goal.',
 double:'Online chooses, target judges.',
 dueling:'How good is it here, plus how much better is this action than average.'};
module.exports={mem,
sheet:[
 ['DQN',[
  ['Target','from the frozen copy','y=R+\\gamma\\max_a\\hat q(S^\\prime,a;\\theta^-)','fixes','target'],
  ['Last step','the task ends','y=R','fixes','steps'],
  ['Error','','\\delta=y-\\hat q(S,A;\\theta)','fixes','target'],
  ['Hard copy','every so many steps','\\theta^-\\leftarrow\\theta','fixes','target'],
  ['Soft copy','every step, small $\\tau$','\\theta^-\\leftarrow\\tau\\,\\theta+(1-\\tau)\\,\\theta^-','fixes','target']]],
 ['Improvements',[
  ['Double DQN: choose','online','a^*=\\arg\\max_a\\hat q(S^\\prime,a;\\theta)','double','judge'],
  ['Double DQN: judge','target','y=R+\\gamma\\,\\hat q(S^\\prime,a^*;\\theta^-)','double','judge'],
  ['Advantage','','a_\\pi(s,a)=q_\\pi(s,a)-v_\\pi(s)','dueling','advantage'],
  ['Dueling','mean version','Q(s,a)=V(s)+A(s,a)-\\bar A(s)','dueling','branches'],
  ['Mean of the values','mean version','\\bar Q(s)=V(s)','dueling','mean']]]],
mistakes:[
 'Replay cures the similar steps. The target network cures the moving target. Do not swap them.',
 'The target network is copied, never trained.',
 'In Double DQN the online network chooses. The target network only judges.',
 'The advantage is $q-v$, not $v-q$.',
 'The last layer has one linear output per action, not one per state.',
 'If the task ends, the target is the reward alone. A time limit is not such an end.',
 'Replay works because Q-learning is off-policy. Plain SARSA could not use old steps like this.',
 'The remedies make learning more stable. They do not guarantee anything.'],
map:['Deep Q-networks',[
 ['l','The network','network',[['learns the features','learned'],['one output per action','outputs'],['linear last layer','outputs']]],
 ['l','Trouble','trouble',[['steps are alike','alike'],['network forgets','alike'],['target moves','moving']]],
 ['l','Remedies','fixes',[['replay: random batches','replay'],['target network: held still','target'],['no guarantee','pole']]],
 ['r','Algorithm','dqn',[['act, store, draw a batch','steps'],['target, small step, copy','steps'],['Huber: limit the push','huber']]],
 ['r','Double DQN','double',[['maximum is too high','judge'],['online chooses','judge'],['target judges','judge']]],
 ['r','Dueling','dueling',[['value + advantage','branches'],['subtract the mean','mean'],['good if actions hardly matter','why']]]]]};
