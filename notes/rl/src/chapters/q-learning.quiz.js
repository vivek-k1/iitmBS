// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),par=x=>x<0?`(${r(x)})`:r(x),MX=L=>Math.max(...L),avg=L=>L.reduce((a,b)=>a+b)/L.length;
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});
const row=(t,L)=>[t,...L.map(m0)];

group('The update');
num('A Q-learning update','max',[[[6,8,7],1,[5,9,4],3,.1,.95],[[1,0,2],0,[-1,-3,-2],4,.5,.9],[[4,10,3],2,[2,2,6],-1,.2,.5]],(q,i,n,w,a,g)=>{const t=w+g*MX(n);return{
 q:`<p>The agent takes action ${'ABC'[i]} in $s$, gets $${w}$ and lands in $s'$. With $\\alpha=${a}$ and $\\gamma=${g}$, what is the new value of ${'ABC'[i]} in $s$?</p>`+tbl(['State','A','B','C'],[row('s',q),row('s′',n)]),a:q[i]+a*(t-q[i]),
 w:[[q[i]+a*(w+g*MX(q)-q[i]),'The maximum is over the next state, not over the current one.'],[t,'That is the target. Move only part of the way.'],[q[i]+a*(w+g*avg(n)-q[i]),'Take the best next action, not the average.'],[q[i]+a*(w+MX(n)-q[i]),'You forgot the discount.'],[q[i]+a*(w+g*n[i]-q[i]),'The best action in the next state need not be the same action.']],
 h:'Look for the largest value in the row of the next state.',s:`<p>The largest value in $s'$ is $${MX(n)}$. Target: $${w}+${g}\\times${par(MX(n))}=${r(t)}$. New value: $${q[i]}+${a}\\,(${r(t)}-${q[i]})=${r(q[i]+a*(t-q[i]))}$.</p>`}});
multiq('Spot the update','form','Which of these is the Q-learning update?',[
 [`$Q(S,A)\\leftarrow Q(S,A)+\\alpha[R+\\gamma\\max_a Q(S',a)-Q(S,A)]$`,1],
 [`$Q(S,A)\\leftarrow(1-\\alpha)Q(S,A)+\\alpha[R+\\gamma\\max_a Q(S',a)]$`,1],
 [`$Q(S,A)\\leftarrow Q(S,A)+\\alpha[R+\\gamma Q(S',A')-Q(S,A)]$`,0],
 ['$Q(S,A)\\leftarrow Q(S,A)+\\alpha[R+\\gamma\\max_a Q(S,a)-Q(S,A)]$',0]],
 'Two of them are the same thing.','The second is the first one, rearranged. The third is SARSA. The fourth takes the maximum in the wrong state.');
num('Expected SARSA','average',[[4,1,[4,0],[.75,.25],.5,.2],[3,2,[2,5,1],[.1,.8,.1],.9,.5],[0,-1,[10,-10],[.9,.1],.8,.1]],(q,w,n,p,g,a)=>{const e=p.reduce((t,x,i)=>t+x*n[i],0),t=w+g*e;return{
 q:`<p>$Q(s,a)=${q}$, the reward is $${w}$, $\\alpha=${a}$ and $\\gamma=${g}$. What is the new $Q(s,a)$ with Expected SARSA?</p>`+tbl(['Next action',...n.map((_,i)=>'ABC'[i])],[row('Value',n),row('Probability',p)]),a:q+a*(t-q),
 w:[[q+a*(w+g*MX(n)-q),'That is Q-learning. Average over the policy instead.'],[t,'That is the target. Move only part of the way.'],[q+a*(w+g*avg(n)-q),'Weight the values by their probabilities.'],[q+a*(w+e-q),'You forgot the discount.']],
 h:'First average the next values, weighted by the policy.',s:`<p>Average: $${p.map((x,i)=>`${x}\\times${par(n[i])}`).join('+')}=${r(e)}$. Target: $${w}+${g}\\times${par(e)}=${r(t)}$. New value: $${q}+${a}\\,(${r(t)}-${q})=${r(q+a*(t-q))}$.</p>`}});

group('Behaviour and learning');
mcq('What the behaviour may be','any','Every state can be reached from every other. Which behaviour can Q-learning use and still find the optimal values?',[
 ['Always the action that looks best, with no exploration',0,'Actions that look bad early may never be tried again.'],
 ['Every action with the same probability',1,'It is slow, but it tries everything for ever.'],
 ['Only epsilon-greedy',0,'That is the usual choice, but not the only one.'],
 ['Only the optimal policy itself',0,'Then you would not need to learn, and the other actions would never be tried.']],
 'Which one keeps trying every action?','The update always uses the maximum, so the behaviour does not enter it. It only has to visit every pair of state and action again and again. If all states can be reached, pure chance does that.');
multiq('On-policy or off-policy','behave','Which of these methods are off-policy as they are normally used?',[['SARSA',0],['Q-learning',1],['Double Q-learning',1],['Expected SARSA with its own epsilon-greedy policy in the sum',0]],
 'Whose values are learned?','Both kinds of Q-learning learn about the greedy policy while they explore. SARSA and Expected SARSA learn about the policy that they follow.');
mcq('Reward during learning','sideby','On the cliff, Q-learning learns the best path but collects less reward than SARSA while learning. How can that be?',[
 ['Its values are wrong.',0,'They are right, for a policy that does not explore.'],
 ['Its greedy path is best only if no random steps are taken, and it does take them.',1,'Next to the edge, they are expensive.'],
 ['It learns more slowly.',0,'It finds its path at least as fast.'],
 ['SARSA uses a smaller epsilon.',0,'Both use the same one.']],
 'Which policy does it learn, and which does it follow?','It learns about the greedy policy and follows an epsilon-greedy one. Along the edge the difference between the two is a fall.');
mcq('When both act greedily','max','Suppose SARSA and Q-learning both always act greedily. How do their updates compare?',[
 ['They use the same target, but can still drift apart in a state that repeats.',1,'SARSA has already fixed its next action before the update.'],
 ['SARSA still avoids the cliff.',0,'Without exploration there is no risk to avoid.'],
 ['They have nothing in common.',0,'If the action picked is the best one, the targets are equal.'],
 ['They are the same algorithm in every detail.',0,'Almost. Look at the moment at which the next action is chosen.']],
 'When does each of them choose the next action?','The target is the same maximum. But if the agent stays in the same state, the update may change which action is best. SARSA is already committed, Q-learning chooses afterwards.');

group('Optimism');
num('Bias of a maximum','lucky',[[3],[4],[5]],n=>({
 q:`<p>In a state there are $${n}$ actions, all truly worth $0$. Each estimate is $+1$ or $-1$ with equal chance, independently. What is the expected value of the largest estimate?</p>`,a:1-2*.5**n,
 w:[[0,'That is the true value. The maximum of noisy estimates is higher.'],[1,'Sometimes all of them are −1.'],[.5,'That is the result for two actions.'],[1-.5**n,'In the remaining case the maximum is −1, not 0.']],
 h:'When is the largest estimate −1?',s:`<p>All are $-1$ with probability $${r(.5**n,4)}$. So the maximum is $+1$ with probability $${r(1-.5**n,4)}$, and on average $${r(1-.5**n,4)}-${r(.5**n,4)}=${r(1-2*.5**n)}$. More actions mean more bias.</p>`}));
num('Double Q-learning','tables',[[[1,4,3],[6,2,5],4,1,.9,.5],[[7,0,2],[1,9,3],2,0,.5,.1],[[2,3,8],[4,6,5],1,-1,.8,.2]],(a,b,q,w,g,al)=>{const i=a.indexOf(MX(a)),t=w+g*b[i];return{
 q:`<p>The coin says: update $Q_1$. $Q_1(s,a)=${q}$, the reward is $${w}$, $\\alpha=${al}$ and $\\gamma=${g}$. What is the new $Q_1(s,a)$?</p>`+tbl(['In the next state','A','B','C'],[row('Table 1',a),row('Table 2',b)]),a:q+al*(t-q),
 w:[[q+al*(w+g*MX(a)-q),'That is plain Q-learning. Table 2 must give the value.'],[q+al*(w+g*MX(b)-q),'Table 2 must not choose. It only judges the action chosen by table 1.'],[t,'That is the target. Move only part of the way.'],[q+al*(w+g*a[b.indexOf(MX(b))]-q),'The roles are swapped. The table that is updated chooses.']],
 h:'Table 1 chooses the action. Table 2 says what it is worth.',s:`<p>Table 1 chooses ${'ABC'[i]}. Table 2 says it is worth $${b[i]}$. Target: $${w}+${g}\\times${b[i]}=${r(t)}$. New value: $${q}+${al}\\,(${r(t)}-${q})=${r(q+al*(t-q))}$.</p>`}});

// ---- in the text
nm('max',[[[2,5,1],3,0,.5,1],[[0,-1,-4],2,1,.1,.9],[[6,6,2],4,2,.5,.5]],(n,q,w,a,g)=>({
 q:`<p>$Q(s,a)=${q}$ and the reward is $${w}$. The next actions are worth $${n.join(',\\ ')}$, and the agent picks the last one. With $\\alpha=${a}$ and $\\gamma=${g}$, what is the new $Q(s,a)$ with Q-learning?</p>`,a:q+a*(w+g*MX(n)-q),
 w:[[q+a*(w+g*n[2]-q),'That is SARSA. Q-learning does not care which action is picked.'],[w+g*MX(n),'That is the target. Move only part of the way.'],[q+a*(w+MX(n)-q),'You forgot the discount.']],
 h:'What is the best next action worth?',s:`<p>$${q}+${a}\\,(${w}+${g}\\times${par(MX(n))}-${q})=${r(q+a*(w+g*MX(n)-q))}$. The pick of the agent plays no role.</p>`}));
mc('any','Why does Q-learning not have to be told which policy the agent follows?',[
 ['Because its target contains no action of the agent after the first one.',1,'The maximum replaces the next choice.'],
 ['Because it knows the transition probabilities.',0,'It has no model.'],
 ['Because all policies have the same values.',0,'They do not.'],
 ['Because it updates only at the end.',0,'It updates after every step.']],
 'Which random events does the target depend on?','The first action is given, and the reward and the next state come from the environment. After that comes the maximum, which is computed and not chosen by the agent.');
mc('choose','A drone learns in a simulator, where crashes cost nothing. It will then fly without any exploration. Which method fits better?',[
 ['SARSA, because it avoids risk',0,'It would avoid risks that come only from exploring, which will be off.'],
 ['Q-learning, because it learns the policy for flying without exploration',1,'What happens during learning does not matter here.'],
 ['Neither, both need a model',0,'Both learn from samples, and the simulator provides them.'],
 ['Both give the same result with a constant epsilon',0,'On the cliff they clearly do not.']],
 'Which policy will be used in the end?','Learning is free and exploration is switched off later, so the greedy policy is what counts. With real crashes during learning, SARSA would be worth considering.');
nm('average',[[[2,5,1],.3,1,.9],[[4,0],.5,1,.5],[[3,3,9],.3,0,1]],(n,e,w,g)=>{const k=n.length,i=n.indexOf(MX(n)),p=n.map((_,j)=>e/k+(j===i?1-e:0)),E=p.reduce((t,x,j)=>t+x*n[j],0);return{
 q:`<p>The reward is $${w}$ and $\\gamma=${g}$. The next actions are worth $${n.join(',\\ ')}$ and the agent is epsilon-greedy with $\\varepsilon=${e}$. What is the target of Expected SARSA?</p>`,a:w+g*E,
 w:[[w+g*MX(n),'That is the Q-learning target.'],[w+g*((1-e)*MX(n)+e*n.filter((_,j)=>j!==i).reduce((a,b)=>a+b)/(k-1)),'A random step can also hit the best action.'],[w+g*avg(n),'The best action is much more likely than the others.'],[E,'Add the reward and the discount.']],
 h:'What is the probability of each next action?',s:`<p>Probabilities: $${p.map(x=>r(x)).join(',\\ ')}$. Average value: $${r(E)}$. Target: $${w}+${g}\\times${r(E)}=${r(w+g*E)}$.</p>`}});
mc('lucky','All actions in a state are truly worth the same. When is the largest estimate too high on average?',[
 ['Never, because the errors cancel',0,'They cancel in an average, but not in a maximum.'],
 ['Whenever the estimates are right on average but have independent errors',1,'The maximum picks an error that happens to be high.'],
 ['Only if the true value is negative',0,'The sign of the true value does not matter.'],
 ['Only if there are more than ten actions',0,'Two are enough, as the example shows.']],
 'Which of the errors survives a maximum?','High errors are selected and low ones are ignored. The effect grows with the number of actions and with the noise.');
mc('tables','Why does double Q-learning need two tables?',[
 ['To learn twice as fast',0,'Each table gets only half of the samples.'],
 ['So that the errors in choosing an action and in judging it are independent',1,'An action that is lucky in one table is usually not lucky in the other.'],
 ['One is for the behaviour and one for the target policy',0,'The agent acts on both, and both learn about the greedy policy.'],
 ['To store old values as a backup',0,'Both tables are always in use.']],
 'What goes wrong if one table does both jobs?','With one table, a lucky action is chosen because its value is too high, and then that same value is used. The second table gives an independent opinion.');

// real cases and interview
mc('lesson',"The cost was the squared waiting time. What does that change compared with the plain waiting time?",[["Nothing, the best policy stays the same",0,"The square changes how waits are compared."],["Very long waits count much more",1,"One wait of 60 seconds counts as much as four of 30."],["Short waits count more",0,"It is the other way round."],["The problem becomes linear",0,"That has nothing to do with it."]],"Compare one wait of 60 seconds with two of 30.","$60^2=3600$, but $2\\times30^2=1800$. The lifts are pushed to avoid a few people waiting very long, even if the average gets a little worse. The choice of the reward is a decision about fairness.");
mc('first',"“Q-learning learned a good policy in simulation. Are we done?” Which beginning is strongest?",[["“Yes, Q-learning converges to the optimal policy.”",0,"To the best policy for the simulator, under conditions."],["“First I would compare it with the best simple rule and check how well the simulator fits reality.”",1,"These are the two questions behind the lift story."],["“No, we need a larger network.”",0,"That has not been shown."],["“Yes, if the loss is small.”",0,"A small TD error says little about the quality of the policy."]],"What do you compare with, and what did it learn in?","A learned policy has to beat a sensible rule, not chance. And it is only as good as the simulator it comes from.");
};
