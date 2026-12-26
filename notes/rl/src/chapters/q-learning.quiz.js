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
// worked problems: the same kind with a twist
nm('p_q',[[10,5,12,.9,10.58],[5,0,10,.5,5],[2,4,5,.8,4.4]],(q,rw,m,g,n)=>{const t=rw+g*m,k=q===5?1:0;return k?{
 q:`<p>$Q(s,a)=5$, the reward is $0$, $\\gamma=0.5$ and the new value is again exactly $5$, although $\\alpha=0.3$. How large is the largest value in $s^\\prime$?</p>`,a:10,
 w:[[5,'Discount it first: the target must equal the old value.'],[2.5,'You multiplied by the discount. Divide by it.']],
 h:'No change means that the error is 0.',s:'<p>The target must be $5$: $0+0.5m=5$, so $m=10$.</p>'}:{
 q:`<p>$Q(s,a)=${q}$, the reward is $${rw}$, the largest value in $s^\\prime$ is $${m}$, and $\\gamma=${g}$. After the update the value is $${n}$. What was $\\alpha$?</p>`,a:(n-q)/(t-q),
 w:[[n-q,'That is how far the value moved. Divide by the error.'],[(n-q)/t,'Divide by the error, not by the target.']],
 h:'Step size = change of the value ÷ TD error.',s:`<p>The error is $${rw}+${g}\\times${m}-${q}=${r(t-q)}$. The value moved by $${r(n-q)}$, so $\\alpha=${r((n-q)/(t-q))}$.</p>`}});
nm('p_same',[[.25,8,20],[.1,30,10],[.6,5,15]],(a,q,t)=>({
 q:`<p>Write the update as a mix. With $\\alpha=${a}$, the old value is $${q}$ and the target is $${t}$. What is the new value?</p>`,a:(1-a)*q+a*t,
 w:[[a*q+(1-a)*t,'You swapped the weights. The target gets the step size.'],[(q+t)/2,'The two count equally only for a step size of one half.'],[q+a*t,'The old value keeps only the weight one minus the step size.']],
 h:'(1 − α) × old + α × target.',s:`<p>$${r(1-a)}\\times${q}+${a}\\times${t}=${r((1-a)*q+a*t)}$</p>`}));
mc('p_behave','An agent learns with Q-learning from the recorded games of a beginner. The beginner tried every move in every position many times. What does it learn, with suitable step sizes?',[
 ['The values of the beginner’s play',0,'The maximum in the target replaces the beginner’s next move.'],['The values of the best play',1,'The records only have to contain every move often enough.'],['Nothing, since it never acts itself',0,'Q-learning is off-policy. The data may come from anybody.'],['The best play, but only with importance ratios',0,'The target contains no action of the beginner, so no ratio is needed.']],
 'Whose action stands in the target?','The behaviour only decides which entries are updated. The target always belongs to the greedy policy.');
multi('p_onoff','Which methods are on-policy, when they are used in the usual way?',[
 ['SARSA',1,''],['DQN',0,'It learns from old steps in a buffer and takes a maximum.'],['Expected SARSA with its own policy',1,''],['Double Q-learning',0,'Its target uses a greedy action.'],['On-policy Monte Carlo control',1,'']],
 'Does the target belong to the policy that acts?','On-policy methods judge the policy that chooses the actions. The other two learn about a greedy policy while they explore.');
nm('p_expected',[[[0,4,8,0],.4,0],[[5,5,1],.3,0],[[10,0],.5,0]],(q,e)=>{const n=q.length,m=Math.max(...q),s=q.reduce((a,b)=>a+b),y=(1-e)*m+e*s/n;return{
 q:`<p>In $s^\\prime$ the values are $${q.join(',\\ ')}$. The policy is epsilon-greedy with $\\varepsilon=${e}$ and splits ties equally. What does Expected SARSA put behind $\\gamma$?</p>`,a:y,
 w:[[m,'That is what Q-learning uses.'],[s/n,'That would be the average under a random policy.'],[(1-e)*m,'The random part also earns something.']],
 h:'(1 − ε) × best value + ε × plain average.',s:`<p>$${r(1-e)}\\times${m}+${e}\\times\\tfrac{${s}}{${n}}=${r(y)}$</p>`}});
// two tables
nm('p_lucky',[[[5,9],[5,6],.2],[[4,6,8],[4,5,5],.3],[[3,1],[1,2],.4]],(E,V,e)=>{const n=E.length,k=E.indexOf(Math.max(...E)),m=L=>L.reduce((a,b)=>a+b)/n,y=(1-e)*(E[k]-V[k])+e*(m(E)-m(V)),bv=Math.max(...V);return{
 q:`<p>The estimates are $${E.join(',\\ ')}$ and the true values $${V.join(',\\ ')}$. The policy is epsilon-greedy with $\\varepsilon=${e}$. By how much does the agent overestimate the value of its choice?</p>`,a:y,
 w:[[E[k]-V[k],'The random part of the policy counts as well.'],...(bv!==V[k]?[[(1-e)*(E[k]-bv)+e*(m(E)-m(V)),'The agent chooses by its estimates, not by the true values.']]:[]),[(1-e)*(E[k]-V[k]),'Add the random part.']],
 h:'Same probabilities, two sets of values. Then subtract.',s:`<p>The agent prefers action ${k+1}. Believed: $${r(1-e)}\\times${E[k]}+${e}\\times${r(m(E),3)}=${r((1-e)*E[k]+e*m(E),3)}$. True: $${r(1-e)}\\times${V[k]}+${e}\\times${r(m(V),3)}=${r((1-e)*V[k]+e*m(V),3)}$. Difference: $${r(y,3)}$.</p>`}});
nm('p_double',[[[3,8,5],[6,2,7],1,.5],[[9,4,1],[5,6,8],0,.9],[[2,3,7],[4,9,1],2,1]],(A,B,rw,g)=>{const i=A.indexOf(Math.max(...A)),y=rw+g*B[i];return{
 q:`<p>In $s^\\prime$, $Q_1$ has the values $${A.join(',\\ ')}$ and $Q_2$ has $${B.join(',\\ ')}$. The reward is $${rw}$ and $\\gamma=${g}$. What is the target for $Q_1$?</p>`,a:y,
 w:[[rw+g*Math.max(...A),'That is plain Q-learning with the first table.'],[rw+g*Math.max(...B),'The second table must not choose. It only judges.'],[rw+g*A[B.indexOf(Math.max(...B))],'That is the target for the second table.']],
 h:'The first table chooses the action, the second one gives its value.',s:`<p>$Q_1$ chooses action ${i+1}, and $Q_2$ gives it $${B[i]}$. The target is $${rw}+${g}\\times${B[i]}=${r(y)}$.</p>`}});
nm('p_dexp',[[[1,9],[4,2],.2],[[5,2,3],[1,4,7],.3],[[0,6],[8,3],.5]],(A,B,e)=>{const n=A.length,i=A.indexOf(Math.max(...A)),m=B.reduce((a,b)=>a+b)/n,y=(1-e)*B[i]+e*m;return{
 q:`<p>$Q_1$ has the values $${A.join(',\\ ')}$ and $Q_2$ has $${B.join(',\\ ')}$ in $s^\\prime$. $\\varepsilon=${e}$. Which average does Double Expected SARSA put into the target for $Q_1$?</p>`,a:y,
 w:[[B[i],'That is Double Q-learning. The other actions have a probability too.'],[(1-e)*Math.max(...B)+e*m,'The first table decides which action is the best.'],[(1-e)*A[i]+e*A.reduce((a,b)=>a+b)/n,'Take the values from the second table.']],
 h:'Probabilities from the first table, values from the second.',s:`<p>Action ${i+1} is the best in $Q_1$. So $${r(1-e)}\\times${B[i]}+${e}\\times${r(m,3)}=${r(y,3)}$.</p>`}});
multi('p_half','What is true for Double Q-learning?',[
 ['Each step updates only one of the two tables.',1,''],['It needs twice as many steps in the environment for every update.',0,'One step gives one update, as before.'],['Choosing and judging the best action are done by different tables.',1,''],['It guarantees that the estimates are exactly right.',0,'They can be a little too low for a while.'],['The behaviour may use the sum of both tables.',1,'']],
 'What do the two tables do in one step?','One table chooses, the other judges, and a coin decides which one is updated.');
};
