// Mixed questions over all chapters. Links are written chapter:place.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const par=x=>x<0?`(${r(x)})`:r(x),nz=(x,a)=>Math.abs(x-a)<.0006?NaN:x;
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});

group('Find the method');
mcq('Read a target','q-learning:average','Which method has the target $R+\\gamma\\sum_a\\pi(a\\mid S\')\\,Q(S\',a)$?',[
 ['SARSA',0,'SARSA uses one sampled action.'],['Q-learning',0,'Q-learning takes the maximum.'],['Expected SARSA',1,'It averages over the policy.'],['Monte Carlo',0,'Monte Carlo uses no estimate.']],
 'Is there a maximum, a sample or an average?','The sum over the actions, weighted by the policy, is an average. So no single next action is needed.');
mcq('Learning from recordings','q-learning:behave','You have many recorded games of beginners. From these you want to learn the best policy, with a small table and without ratios. What do you use?',[
 ['SARSA',0,'It would learn how good the beginners are.'],['Q-learning',1,'It learns about the best policy from any data that tries everything.'],['REINFORCE',0,'It needs data from its own policy.'],['Policy evaluation',0,'It needs a model, and it finds no policy.']],
 'Who chose the actions in the data?','The data come from another policy, so you need an off-policy method. Q-learning needs no ratios, because its target does not depend on the action taken next.');
mcq('A robot arm','actor-critic:slope','The action is a force, which can be any real number. Which method fits without changes?',[
 ['DQN',0,'It needs one output for each action.'],['An actor with a bell curve, and a critic',1,'The actor gives a number, not a choice from a list.'],['Value iteration',0,'It goes through all actions in a list.'],['UCB',0,'It needs a count for every action.']],
 'Which method does not need a list of actions?','With continuous actions you cannot take the maximum over a list. A policy that produces a number avoids this. If only a certain range is allowed, the number is squeezed into it.');
mcq('A chess clock','monte-carlo-tree-search:moment','You know the rules of a game with far too many positions, and you have ten seconds for each move. Nothing may be learned before the game. What do you do?',[
 ['Policy iteration over all positions',0,'There are far too many.'],['Tree search from the current position',1,'It uses the time exactly where you need it.'],['Q-learning with a table',0,'That would have to happen before the game.'],['Batch TD',0,'You have no data to learn from.']],
 'You need one good move, now.','The rules are a simulator, and you have some time before each move. That is what tree search is made for.');

group('Compute');
num('Three targets','q-learning:max',[[1,.9,[2,5,3],2,.3],[-1,.5,[4,8,0],0,.6],[0,.8,[1,-2,6],1,.3]],(R,g,v,k,e)=>{const M=Math.max(...v),p=v.map(x=>e/3+(x===M?1-e:0)),a=R+g*p.reduce((t,x,i)=>t+x*v[i],0);return{
 q:`<p>A step brings the reward $${R}$. In the next state the three actions have the values $${v.join(',\\ ')}$, and the agent will take the action with value $${v[k]}$. The policy is epsilon-greedy with $\\varepsilon=${e}$, and $\\gamma=${g}$. What is the target of Expected SARSA?</p>`,a,
 w:[[nz(R+g*M,a),'That is the target of Q-learning.'],[nz(R+g*v[k],a),'That is the target of SARSA.'],[nz(R+g*((1-e)*M+e*v.filter(x=>x!==M).reduce((t,x)=>t+x,0)/2),a),'The best action gets a random share, too.']],
 h:'First the probabilities of the three actions.',s:`<p>The best action has probability $1-${e}+${e}/3=${r(1-e+e/3)}$, the others $${r(e/3)}$ each. The average is $${r(p.reduce((t,x,i)=>t+x*v[i],0))}$, so the target is $${R}+${g}\\times${par(p.reduce((t,x,i)=>t+x*v[i],0))}=${r(a)}$.</p>`}});
num('Two steps','eligibility-traces:between',[[[1,2],10,.9],[[0,4],-2,.5],[[-1,-1],5,.8]],(w,v,g)=>{const a=w[0]+g*w[1]+g*g*v;return{
 q:`<p>The rewards of the next two steps are $${w.join(',\\ ')}$. After them, the state has the value $${v}$. With $\\gamma=${g}$, what is the two-step return?</p>`,a,
 w:[[nz(w[0]+g*w[1]+g*v,a),'The value is two steps away.'],[nz(w[0]+g*w[1],a),'Add the value of the state after the two steps.'],[nz(g*w[0]+g*g*w[1]+g**3*v,a),'The first reward gets no discount.']],
 h:'Discounts: none, one, two.',s:`<p>$${w[0]}+${g}\\times${par(w[1])}+${g}^2\\times${par(v)}=${r(a)}$.</p>`}});
num('One Bellman backup','bellman-equations:vstar',[[.9,[[.5,2,10],[.5,0,0]],3,4],[.5,[[.25,8,0],[.75,0,4]],1,2],[1,[[.8,-1,5],[.2,-1,-5]],0,1]],(g,A,R2,v2)=>{const qa=A.reduce((t,[p,x,v])=>t+p*(x+g*v),0),qb=R2+g*v2,a=Math.max(qa,qb);return{
 q:`<p>In a state there are two actions. Action 1 leads with probability $${A[0][0]}$ to a state with value $${A[0][2]}$ and reward $${A[0][1]}$, otherwise to one with value $${A[1][2]}$ and reward $${A[1][1]}$. Action 2 surely brings the reward $${R2}$ and leads to a state with value $${v2}$. With $\\gamma=${g}$, what is one update of value iteration?</p>`,a,
 w:[[nz(Math.min(qa,qb),a),'Take the better action.'],[nz((qa+qb)/2,a),'You choose the action, so take the maximum, not the average.'],[nz(Math.max(...A.map(([p,x,v])=>x+g*v)),a),'You cannot choose what chance does. Average over it.']],
 h:'Average inside each action, then the maximum.',s:`<p>Action 1: $${r(qa)}$. Action 2: $${r(qb)}$. The maximum is $${r(a)}$.</p>`}});
num('Off-policy weight','off-policy-learning:product',[[[[.9,.5],[.5,.25]],10],[[[.2,.5],[1,.5]],5],[[[.6,.3],[.6,.8]],-4]],(P,G)=>{const w=P.reduce((t,[a,b])=>t*a/b,1),a=w*G;return{
 q:`<p>An episode has two steps and the return $${G}$. The target policy would have chosen the actions with probability $${P[0][0]}$ and $${P[1][0]}$, the behaviour policy with $${P[0][1]}$ and $${P[1][1]}$. What is the weighted return $\\rho G$?</p>`,a,
 w:[[nz(G/w,a),'Target policy above, behaviour policy below.'],[nz(P[0][0]*P[1][0]*G,a),'Divide by the probabilities of the behaviour policy.'],[nz(P.reduce((t,[x,y])=>t+x/y,0)*G,a),'Multiply the ratios, do not add them.']],
 h:'One ratio per step.',s:`<p>$\\rho=${P.map(([x,y])=>`\\frac{${x}}{${y}}`).join('\\times')}=${r(w)}$, and $${r(w)}\\times${par(G)}=${r(a)}$.</p>`}});

group('Compare');
multiq('Who guesses','temporal-difference-learning:place','Which methods have an estimate of a later value in their target?',[
 ['TD(0)',1],['Value iteration',1],['Monte Carlo prediction',0],['Q-learning',1],['REINFORCE without a critic',0]],
 'Who can learn before the episode is over, without knowing how it ends?','This is called bootstrapping. Monte Carlo and REINFORCE use the real return.');
mcq('Same trick','deep-q-networks:judge','What do double Q-learning and Double DQN have in common?',[
 ['Two agents learn at the same time',0,'There is only one agent.'],['Choosing the best action and judging it are separated',1,'So the same lucky error does not count twice.'],['The step size is doubled',0,'It stays the same.'],['Every step is used twice',0,'That is the business of the replay buffer.']],
 'What makes the maximum too high?','The maximum picks actions whose values are too high by chance. If another estimate judges the choice, this error mostly disappears.');
mcq('Bias or noise','actor-critic:trade','You go from the TD error to the full return as the signal for the actor. What happens?',[
 ['Less bias, more noise',1,'No guess any more, but all the chance of the episode.'],['More bias, less noise',0,'It is the other way round.'],['Less of both',0,'You always pay with one of them.'],['Nothing, both are the same on average',0,'Only with a perfect critic.']],
 'Where does the guess disappear, and what replaces it?','The full return contains no estimate, so it has no bias. But it adds up the noise of many steps.');
mcq('Old question, new place','monte-carlo-tree-search:rule','Where does the idea of bandits come back in tree search?',[
 ['In the backup',0,'There an average is updated.'],['In the choice of the branch',1,'Every node is a bandit, and UCT adds a bonus for branches that were rarely tried.'],['In the simulation',0,'There a simple policy plays, often at random.'],['In the final move',0,'There nothing is explored any more.']],
 'Where do you have to choose between known and new?','UCT is the upper confidence bound from the bandit chapter, used in every node.');

// ---- in the text
mc('patterns','You see the update $\\;\\theta\\leftarrow\\theta+\\alpha\\,\\delta\\,\\nabla\\ln\\pi(A\\mid S,\\theta)$. What is being learned here?',[
 ['The values of the states',0,'Then the gradient would be that of a value.'],['A policy, judged by the TD error',1,'The gradient of the logarithm of the policy gives it away.'],['A model of the environment',0,'No probabilities of the environment appear.'],['The best action by a maximum',0,'There is no maximum.']],
 'Which gradient is it?','Signal times gradient is the third pattern. The gradient belongs to the policy, and the signal is the TD error. This is the actor of an actor-critic method.');
mc('choose','A small maze, unknown, and the agent has to be careful while it learns, because every fall costs real money. It keeps exploring with a fixed $\\varepsilon$. Which method is the best choice?',[
 ['Q-learning, because it learns the best policy',0,'It walks along the edge and falls whenever it explores there.'],['SARSA, because it takes its own exploring into account',1,'It learns to keep away from the edge.'],['Value iteration',0,'The maze is unknown.'],['A deep Q-network',0,'A small maze needs no network.']],
 'Think of the cliff.','With a fixed epsilon, SARSA learns the values of the policy that really runs, with its random steps. So it chooses the safer way.');
};
