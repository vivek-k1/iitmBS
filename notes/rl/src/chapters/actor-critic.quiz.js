// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),par=x=>x<0?`(${r(x)})`:r(x),nz=(x,a)=>Math.abs(x-a)<.0006?NaN:x,cl=(x,e)=>Math.max(1-e,Math.min(1+e,x));
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});

group('Actor and critic');
mcq('Who is who','roles','What belongs to the actor?',[
 ['The policy and its weights $\\theta$',1,'It chooses the actions.'],
 ['The value function and its weights $\\mathbf w$',0,'That is the critic.'],
 ['The reward',0,'The reward comes from the environment.'],
 ['The TD error',0,'The critic computes it, and both learn from it.']],
 'Who acts?','The actor is the policy. The critic is the value function, and it is needed only for learning.');
num('Actor update','onestep',[[4,3,5,.9,.5,.1],[-1,2,0,.5,.2,.5],[0,10,8,1,.75,.2]],(R,v,n,g,p,al)=>{const d=R+g*n-v;return{
 q:`<p>The critic gives the state the value $${v}$ and the next one $${n}$. The reward is $${R}$ and $\\gamma=${g}$. The softmax policy took this action with probability $${p}$. With $\\alpha_\\theta=${al}$, by how much does the preference of this action change?</p>`,a:al*d*(1-p),
 w:[[nz(al*d,al*d*(1-p)),'Multiply by the score, 1 minus the probability.'],[nz(al*d*p,al*d*(1-p)),'For the action taken, the score is 1 minus its probability.'],[nz(al*R*(1-p),al*d*(1-p)),'Use the TD error, not the reward.']],
 h:'First the TD error, then the score.',s:`<p>$\\delta=${R}+${g}\\times${n}-${v}=${r(d)}$. Change: $${al}\\times${par(d)}\\times${r(1-p)}=${r(al*d*(1-p),4)}$.</p>`}});
num('The last step','onestep',[[5,2,7],[-1,-4,3],[0,1.5,2]],(R,v,t)=>({
 q:`<p>The episode ends with reward $${R}$. The critic’s value of the last state is $${v}$, and by accident its table has $${t}$ for the end. What is the TD error for $\\gamma=1$?</p>`,a:R-v,
 w:[[R+t-v,'The value of the end is 0, whatever the table says.'],[R,'Subtract the value of the state.']],
 h:'What comes after the end?',s:`<p>$${R}+0-${par(v)}=${r(R-v)}$.</p>`}));
multiq('No learning','onestep','The TD error of a step is exactly 0. What happens?',[
 ['The critic does not change.',1],['The actor does not change.',1],['The action becomes less likely.',0],['The critic must be perfect.',0]],
 'Both updates contain the TD error as a factor.','Things went exactly as expected, so nothing changes. That can also happen by chance with a critic that is wrong.');

group('Noise and bias');
mcq('Where the bias comes from','trade','One-step actor-critic is biased, REINFORCE with a baseline is not. What causes the bias?',[
 ['Subtracting the critic’s value of the state',0,'That is a baseline. It causes no bias.'],
 ['Using the critic’s value of the next state instead of the real rest',1,'If this value is wrong, so is the update.'],
 ['Learning after every step',0,'The timing alone causes no bias.'],
 ['The random actions of the actor',0,'They cause noise, not bias.']],
 'The critic is used twice. Which use matters?','As a baseline the critic is harmless, even if it is wrong. As a stand-in for the rest of the return, its errors get into the update.');
num('Several steps','between',[[[1,2],10,[3,5],.5],[[0,4],2,[1,1],.9],[[-1,-1],5,[2,4],1]],(w,v,c,g)=>{const G2=w[1]+g*v,G1=w[0]+g*G2;return{
 q:`<p>A worker plays two steps with rewards $${w.join(',\\ ')}$. The critic gives the state after them the value $${v}$, and the first state $${c[0]}$. With $\\gamma=${g}$, what is the signal for the first action?</p>`,a:G1-c[0],
 w:[[G1,'Subtract the critic’s value of the first state.'],[nz(w[0]+g*w[1]-c[0],G1-c[0]),'The episode is not over. Add the value of the last state.'],[nz(w[0]+g*w[1]+g*v-c[0],G1-c[0]),'The last value is two steps away.']],
 h:'Go backwards from the last value.',s:`<p>$${w[1]}+${g}\\times${v}=${r(G2)}$, then $${w[0]}+${g}\\times${par(G2)}=${r(G1)}$. Minus $${c[0]}$ gives $${r(G1-c[0])}$.</p>`}});
mcq('Speeds','speeds','Why should the critic learn faster than the actor?',[
 ['It has more weights',0,'The number of weights is not the point.'],
 ['It must keep up with the policy it judges',1,'Otherwise it judges a policy that no longer exists.'],
 ['The actor needs no learning at all',0,'Then the policy would never improve.'],
 ['It makes the noise larger',0,'That would be a disadvantage.']],
 'What do the values of the critic belong to?','The critic learns the values of the current policy. With every change of the policy they change too, so it has to follow quickly.');

group('Advantage and workers');
mcq('Bad news in good rewards','sample','An action gets the reward 10, and yet the actor makes it less likely. How can that be?',[
 ['This is an error in the program',0,'It can be perfectly right.'],
 ['The critic expected even more',1,'The TD error is negative.'],
 ['The step size is too small',0,'The step size does not change the sign.'],
 ['Actors do not like large rewards',0,'Only the comparison counts.']],
 'What does the actor compare with?','If the critic expected 15 from this state, 10 is disappointing. The advantage is negative.');
multiq('A3C','async','What is true about A3C?',[
 ['Many workers play at the same time',1],['A worker may send a gradient that belongs to old weights',1],['It needs a replay buffer',0],['Every worker waits for the slowest one',0]],
 'Two of them describe other methods.','A3C does not wait, so gradients may be out of date. The different workers replace the replay buffer. Waiting for all is A2C.');

group('Continuous actions');
num('One DPG step','slope',[[[1.2,.8],3,.005],[[2,-1],-4,.1],[[1,2],3,.01]],(x,d,al)=>({
 q:`<p>In a state, the action of the policy changes with its weights by $(${x.join(',\\ ')})$. The critic’s slope at this action is $${d}$. With $\\alpha=${al}$, by how much does the first weight change?</p>`,a:al*d*x[0],
 w:[[al*d,'Multiply by how the weight changes the action.'],[-al*d*x[0],'You climb, so the sign is plus.'],[nz(al*x[0],al*d*x[0]),'Multiply by the slope of the critic.']],
 h:'Chain rule: two slopes and the step size.',s:`<p>$${al}\\times${par(d)}\\times${par(x[0])}=${r(al*d*x[0],4)}$.</p>`}));
multiq('What DDPG uses','ddpg','What belongs to DDPG?',[
 ['A replay buffer',1],['Slowly moving copies of actor and critic',1],['Noise added to the action',1],['An epsilon-greedy choice among all actions',0]],
 'Can you list all actions?','With continuous actions there is no list to choose from. Noise takes over the exploring. The rest comes from deep Q-networks.');

group('Careful steps');
num('Clipped or not','ppo',[[1.5,2],[.7,2],[.5,-2],[1.5,-2]],(q,A)=>{const a=Math.min(q*A,cl(q,.2)*A);return{
 q:`<p>In PPO with $\\epsilon=0.2$, a sample has the ratio $${q}$ and the advantage $${A}$. What is the clipped objective?</p>`,a,
 w:[[nz(q*A,a),'Compare it with the clipped value and take the smaller one.'],[nz(cl(q,.2)*A,a),'Take the smaller of both values.']],
 h:'Compute both values and take the smaller one.',s:`<p>Without clipping: $${r(q*A)}$. With the ratio clipped to $${cl(q,.2)}$: $${r(cl(q,.2)*A)}$. The smaller one is $${r(a)}$.</p>`}});
mcq('Why limit the change','far','Why is a large bad update worse in reinforcement learning than in supervised learning?',[
 ['The bad policy then collects the next data',1,'So the mistake feeds itself.'],
 ['The networks are larger',0,'They are often smaller.'],
 ['There are no gradients to repair it',0,'There are, but they come from bad data.'],
 ['The rewards are always noisy',0,'Noise alone is not the reason.']],
 'Where do the next examples come from?','In supervised learning the data stay the same. Here they come from the policy itself.');
mcq('TRPO and PPO','trpo','What do TRPO and PPO have in common?',[
 ['Both limit how much the policy changes in one update',1,'One with a hard limit, the other by clipping.'],
 ['Both use one exact action per state',0,'Both use policies with probabilities.'],
 ['Both need a replay buffer with old data',0,'Both work with fresh data of the current policy.'],
 ['Both do without a critic',0,'They need estimates of the advantage.']],
 'What was the problem to solve?','They want to improve the policy without going too far. TRPO sets a limit on the KL divergence. PPO removes the gain beyond a small change.');

// ---- in the text
nm('onestep',[[2,5,4,.5],[-1,3,6,.9],[0,-2,-4,.5]],(R,v,n,g)=>({
 q:`<p>The critic says $\\hat v(S)=${v}$ and $\\hat v(S')=${n}$. The reward is $${R}$ and $\\gamma=${g}$. What is the TD error?</p>`,a:R+g*n-v,
 w:[[R+g*n,'Subtract the value of the state.'],[R,'That is only the reward.'],[v-R-g*n,'It is target minus prediction.'],[g===1?NaN:R+n-v,'You forgot the discount.']],
 h:'Reward, plus the next value, minus this value.',s:`<p>$${R}+${g}\\times${par(n)}-${par(v)}=${r(R+g*n-v)}$. ${R+g*n-v>0?'Better than expected: the action becomes more likely.':'Worse than expected: the action becomes less likely.'}</p>`}));
mc('trade','The rewards get much noisier. Which method suffers more?',[
 ['One-step actor-critic, because it uses the critic',0,'The critic averages much of the noise away.'],
 ['REINFORCE, because the return adds up the noise of all rewards',1,'The TD error contains only one noisy reward.'],
 ['Both the same',0,'Count the random rewards in each signal.'],
 ['Neither, because the noise has the average 0',0,'It is right on average, but each update is worse.']],
 'How many random rewards does each signal contain?','An episode of 50 steps puts 50 noisy rewards into the first return, but only one into each TD error.');
mc('advantage','What is the main price A2C pays for never using old weights?',[
 ['It needs a replay buffer',0,'It does not.'],['The fast workers have to wait for the slowest',1,'The coordinator updates only when all are done.'],
 ['Its gradients are biased',0,'They belong exactly to the current weights.'],['It can use only one worker',0,'It can use many.']],
 'What does the coordinator do?','One combined update when all have finished. If one worker is slow, the others stand idle.');
nm('deterministic',[[1.5,3,5],[4,3,5],[1,2,0]],(a,c,b)=>({
 q:`<p>The critic gives the value $${b?b+'-':'-'}(a-${c})^2$ to the action $a$. The actor’s action is $${a}$. What is the slope at this point?</p>`,a:-2*(a-c),
 w:[[2*(a-c),'Mind the minus in front of the bracket.'],[nz(b-(a-c)**2,-2*(a-c)),'That is the value, not the slope.'],[-(a-c),'The derivative of a square brings a factor of 2.']],
 h:'Derive with respect to a.',s:`<p>$-2\\,(${a}-${c})=${r(-2*(a-c))}$. So the action is moved ${a<c?'up':'down'}, towards $${c}$.</p>`}));
mc('clip','A bad action has become more likely by mistake, with a ratio of 1.5. What does PPO do?',[
 ['Nothing, because 1.5 is outside the clip range',0,'Clipping removes gains, never losses.'],
 ['It pushes the action down with full force',1,'The minimum picks the value without clipping.'],
 ['It pushes the action up',0,'The advantage is negative.'],
 ['It pushes with a force limited to 1.2',0,'The minimum is the value without clipping, −1.5.']],
 'Compute both values for the advantage −1 and take the smaller.','Without clipping the value is −1.5, with clipping −1.2. The smaller one is −1.5, and there the slope is not 0. So the mistake gets corrected.');

// real cases and interview
mc('lesson',"Why may the critic be slow, but not the actor?",[["The critic has less to compute",0,"It was the much larger network."],["The critic is needed only during training, the actor in every step on the machine",1,"So only the actor has to keep the time."],["The critic learns with a smaller step size",0,"That has nothing to do with speed."],["The actor has no weights",0,"It has, but few enough to be fast."]],"What runs on the real reactor?","On the reactor only the policy runs. Everything that helps to judge it can stay in the computer centre.");
mc('first',"“Why does an actor need a critic?” Which beginning is strongest?",[["“Because two networks are better than one.”",0,"That is no reason."],["“So that it learns after every step whether things went better than expected, instead of waiting for a noisy total.”",1,"It gives the gain in time and in noise."],["“Because otherwise the actor cannot choose an action.”",0,"It can. The critic is needed only for learning."],["“The critic makes the actor unbiased.”",0,"It is the other way round: the critic brings bias."]],"What does REINFORCE have to put up with?","Without a critic, the actor waits for the end and gets all the noise. The price of the critic is a bias as long as it is wrong.");
// worked problems: the same kind with a twist
nm('p_acstep',[[2,0,3,.5,.4,2,0],[1,6,-2,.5,.1,4,1],[5,3,0,1,.5,2,0]],(v,n,rw,g,a,k,own)=>{const d=rw+g*n-v,p=1/k,y=own?a*d*(1-p):-a*d*p;return{
 q:`<p>$\\hat v(S)=${v}$, $\\hat v(S^\\prime)=${n}$, the reward is $${rw}$, $\\gamma=${g}$ and $\\alpha_\\theta=${a}$. The softmax policy has $${k}$ actions with equal preferences. By how much does the preference of ${own?'the action that was taken':'an action that was not taken'} change?</p>`,a:y,
 w:[[own?-a*d*p:a*d*(1-p),own?'That is for an action that was not taken.':'That is for the action that was taken.'],[d,'That is the TD error.'],[a*d,'Multiply by the gradient of the logarithm.']],
 h:'TD error, then step size × error × (1 − π) or (−π).',s:`<p>$\\delta=${rw}+${g}\\times${n}-${v}=${r(d)}$. Change: $${a}\\times${par(d)}\\times(${own?`1-${r(p)}`:`-${r(p)}`})=${r(y)}$.</p>`}});
mc('p_which2','What makes a method with a learned value an actor-critic method, in the strict sense?',[
 ['The value is subtracted as a baseline.',0,'REINFORCE with a baseline does this as well.'],['The value of a later state is part of the target.',1,'The critic then replaces the rest of the return.'],['It uses two step sizes.',0,'REINFORCE with a baseline also has two.'],['The policy has probabilities.',0,'All policy gradient methods here have them, except DPG.']],
 'Where does bootstrapping happen?','With only a baseline, the target is the full return. The critic judges only when its value for a later state enters the target.');
multi('p_order2','Which orders are possible for one round? (1) update the critic, (2) update the actor, (3) act and observe, (4) compute the error.',[
 ['3, 1, 4, 2',1,'The better critic judges.'],['3, 4, 1, 2',1,'One error for both.'],['1, 2, 3, 4',0,'There is nothing to learn from before the first step.'],['3, 2, 4, 1',0,'The actor needs the error first.'],['3, 4, 2, 1',1,'One error for both, the actor goes first.']],
 'What does each step need?','(3) gives the data, and (2) needs the error from (4). The place of (1) is free, as long as it follows (3).');
nm('p_adv',[[[1,3],[2,2],6,.5,0],[[4,0],[5,1],2,.5,0],[[0,10],[1,4],0,.9,1]],(R,V,L,g,end)=>{const G2=R[1]+g*(end?0:L),G1=R[0]+g*G2,y=G1-V[0],o=R[0]+g*V[1]-V[0];return{
 q:`<p>Two steps with the rewards $${R.join(',\\ ')}$. The critic gives the two states $${V.join(',\\ ')}$. ${end?'After the second step the episode ends.':`The state after them has the value $${L}$.`} $\\gamma=${g}$. What is the signal for the first step, with both real rewards?</p>`,a:y,
 w:[[o,'That is the one-step error.'],[G1,'Subtract the critic’s value of the first state.'],...(end?[]:[[R[0]+g*R[1]-V[0],'Add the value of the last state, discounted twice.']])],
 h:'From the back: value, reward, reward. Then subtract the value of the first state.',s:`<p>$${R[1]}${end?'':`+${g}\\times${L}`}=${r(G2)}$, then $${R[0]}+${g}\\times${r(G2)}=${r(G1)}$, minus $${V[0]}$ gives $${r(y)}$.</p>`}});
multi('p_trade2','What is the effect of replacing the return $G_t$ by the TD target $R+\\gamma\\hat v(S^\\prime)$?',[
 ['The variance of the gradient falls.',1,''],['The variance of the gradient rises.',0,'There is less chance in one step than in many.'],['A bias can appear.',1,'The critic is only an estimate.'],['The agent can learn after every step.',1,''],['The policy becomes deterministic.',0,'This has nothing to do with the target.']],
 'One random step instead of many, but with an estimate in it.','Less noise and faster updates, paid for with a possible bias.');
mc('p_workers','Why do A3C and A2C work without a replay buffer?',[
 ['They use a target network instead.',0,'The buffer and the target network solve different problems.'],['Several workers in different situations give a mixture of steps.',1,'So the steps of one update are not alike.'],['Their networks are small.',0,'The size does not matter here.'],['They do not use a critic.',0,'The “AC” stands for actor-critic.']],
 'What does the buffer do for DQN?','The buffer mixes old steps so that they are not alike. Many workers at different places give the same effect with fresh steps.');
nm('p_dpg',[[[2,1],4,.01,[1,0],0],[[-1,3],2,.1,[0,1],1],[[.5,2],-4,.05,[2,2],1]],(m,q,a,th,i)=>{const y=th[i]+a*m[i]*q;return{
 q:`<p>$\\nabla_\\theta\\mu_\\theta(s)=(${m.join(',\\,')})$, $\\nabla_a\\hat q=${q}$ at the action of the actor, $\\theta=(${th.join(',\\,')})$ and $\\alpha=${a}$. What is weight number $${i+1}$ after one DPG step?</p>`,a:y,
 w:[[th[i]-a*m[i]*q,'The actor climbs. Add the step.'],[th[i]+a*m[i],'Multiply by the slope of the critic.'],[a*m[i]*q,'That is the change. Add it to the old weight.']],
 h:'Old weight + step size × slope of the actor × slope of the critic.',s:`<p>$${th[i]}+${a}\\times${par(m[i])}\\times${par(q)}=${r(y)}$</p>`}});
nm('p_slow',[[.01,5,3],[.1,-1,2],[.005,10,0]],(t,o,c)=>({
 q:`<p>The online weight is $${o}$, the slow copy has $${c}$, and $\\tau=${t}$. What is the copy after one update? Give three decimals.</p>`,a:t*o+(1-t)*c,tol:.0011,
 w:[[(1-t)*o+t*c,'You swapped the weights. τ belongs to the online weight.'],[o,'That would be a full copy.'],[c+t*o,'The old value keeps only the share 1 − τ.']],
 h:'τ × online + (1 − τ) × copy.',s:`<p>$${t}\\times${par(o)}+${r(1-t,3)}\\times${c}=${f3(t*o+(1-t)*c)}$</p>`}));
multi('p_ddpg','A DDPG agent learns badly. Which of these are typical reasons?',[
 ['The step sizes or the noise are badly chosen.',1,'DDPG is sensitive to such numbers.'],['The critic’s values are too high.',1,'The actor looks for the action that the critic likes best, mistakes included.'],['Nobody added noise to the actions.',1,'Then it hardly explores.'],['The actions are continuous.',0,'This is what it was made for.'],['The dynamics of the environment cannot be differentiated.',0,'They are never differentiated.']],
 'Think of tuning, overestimation and exploration.','DDPG needs careful tuning and noise, and it shares the optimism of Q-learning.');
nm('p_clip',[[.5,.55,3,.2],[.2,.1,4,.2],[.5,.8,1,.1]],(o,n,A,e)=>{const q=n/o,c=Math.min(1+e,Math.max(1-e,q)),y=Math.min(q*A,c*A);return{
 q:`<p>The old probability of an action was $${o}$, the new one is $${n}$. The advantage is $${A}$ and $\\epsilon=${e}$. What does PPO count for this sample?</p>`,a:y,
 w:[[c*A,'PPO takes the smaller of the two numbers.'],[q*A,'The ratio is above the limit, so it is clipped.'],[q,'That is the ratio. Multiply by the advantage.'],[A,'Multiply by the ratio.']],
 h:'Ratio, clipped ratio, both times the advantage. Then the smaller one.',s:`<p>Ratio $${r(q)}$, clipped $${r(c)}$. $\\min(${r(q*A)},\\ ${r(c*A)})=${r(y)}$.</p>`}});
};
