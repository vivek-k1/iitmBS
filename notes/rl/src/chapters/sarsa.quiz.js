// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),par=x=>x<0?`(${r(x)})`:r(x),names=['up','right','down','left'];
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});

group('The update');
num('A full update','rule',[[4,1,[2,6,-1],0,.5,.9],[-2,-1,[0,-4,3],1,.1,.5],[10,5,[8,2,4],2,.2,.8]],(q,w,L,i,a,g)=>{const t=w+g*L[i],M=Math.max(...L);return{
 q:`<p>$Q(s,a)=${q}$, the reward is $${w}$, $\\alpha=${a}$ and $\\gamma=${g}$. In the next state, the agent picks action ${'ABC'[i]}. What is the new $Q(s,a)$?</p>`+tbl(['Action in the next state','A','B','C'],[['Value',...L.map(m0)]]),a:q+a*(t-q),
 w:[[q+a*(w+g*M-q),'You used the best action. SARSA uses the one that is picked.'],[t,'That is the target. Move only part of the way.'],[q+a*t,'Subtract the old value inside the brackets.'],[q+a*(w+L[i]-q),'You forgot the discount.'],[q+a*(w+g*(L.reduce((x,y)=>x+y)/3)-q),'Do not average the next actions. Use the one that is picked.']],
 h:'Which action will the agent really take next?',s:`<p>Target: $${w}+${g}\\times${par(L[i])}=${r(t)}$. New value: $${q}+${a}\\,(${r(t)}-${par(q)})=${r(q+a*(t-q))}$.</p>`}});
num('Two steps in a row','rule',[[0,0,2,6,.5,.5],[1,2,0,10,.5,.9],[4,0,-1,8,.1,.5]],(x,y,w1,w2,a,g)=>{const nx=x+a*(w1+g*y-x),ny=y+a*(w2-y);return{
 q:`<p>An episode visits the pair $(s_1,a_1)$ with value $${x}$ and then $(s_2,a_2)$ with value $${y}$. The rewards are $${w1}$ and $${w2}$, and then the episode ends. $\\alpha=${a}$, $\\gamma=${g}$. What is $Q(s_1,a_1)$ after the episode?</p>`,a:nx,
 w:[[x+a*(w1+g*ny-x),'The first update happens before the second one. It still sees the old value of the second pair.'],[x+a*(w1+g*w2-x),'That uses the real return. SARSA uses the current value of the next pair.'],[ny,'That is the value of the second pair.'],[x+a*(w1-x),'Add the discounted value of the next pair.']],
 h:'Do the updates in the order in which they happen.',s:`<p>$${x}+${a}\\,(${w1}+${g}\\times${y}-${x})=${r(nx)}$. Only then does the second pair change, from $${y}$ to $${r(ny)}$. The first pair will notice in the next episode.</p>`}});
mcq('Spot the mistake','commit','Someone writes the loop like this: act, observe, pick the next action, set state and action to the new ones, then update $Q(S,A)$. What goes wrong?',[
 ['Nothing, this is SARSA.',0,'Look at which state and action the pair stands for when the update is made.'],
 ['It updates the next pair instead of the one that earned the reward.',1,'By then the old pair has been overwritten.'],
 ['It has turned into Q-learning.',0,'There is no maximum anywhere.'],
 ['It explores too little.',0,'The way it picks actions has not changed.']],
 'What do $S$ and $A$ mean at the moment of the update?','The update must come before the pair is replaced. Otherwise the reward is credited to the wrong pair, and the right one never changes.');
num('How likely is a target?','loop',[[.2,4],[.3,3],[.1,5]],(e,k)=>({
 q:`<p>In the next state there are $${k}$ actions, and one of them is clearly the best. The agent is epsilon-greedy with $\\varepsilon=${e}$. How likely is it that the SARSA target uses the best action?</p>`,a:1-e+e/k,
 w:[[1-e,'The random choice can also hit the best action.'],[e/k,'That is the chance for each of the other actions.'],[1,'SARSA uses the action it picks, and that is sometimes a random one.']],
 h:'The target uses whatever the agent picks.',s:`<p>$1-${e}+${e}/${k}=${r(1-e+e/k)}$. In the remaining cases the target uses a worse action.</p>`}));

group('What it learns');
multiq('Describe SARSA','onpolicy','Which describe SARSA?',[['On-policy',1],['Off-policy',0],['It finds a policy (control)',1],['It only evaluates a given policy (prediction)',0]],
 'Whose values does it learn, and does the policy change?','It learns the values of the policy it follows, and that policy improves all the time because it is epsilon-greedy for the current values.');
mcq('Bad cells','onpolicy','A corridor passes next to cells that cost −100. The agent learns with SARSA and a constant epsilon. There is a slightly longer way around. What does it learn?',[
 ['To take the longer way, if the risk of a random step costs more than the extra moves',1,'It weighs its own mistakes against the detour.'],
 ['To take the corridor, because it is shorter',0,'That would be right for an agent that never takes random steps.'],
 ['To stand still',0,'Then it never reaches the goal and keeps paying.'],
 ['To switch between the two at random',0,'Its greedy choice settles on the better one.']],
 'Which returns does it see for the cells next to the bad ones?','The values contain the average cost of its own random steps. Next to the bad cells this cost is high.');
multiq('Reaching the optimal policy','glie','What does SARSA need to converge to the optimal policy?',[['Every pair is tried again and again, without end.',1],['The policy becomes greedy in the end.',1],['Suitable step sizes',1],['A model of the environment',0]],
 'Think of what a constant epsilon spoils.','Endless trying makes all estimates right, and becoming greedy removes the cost of exploring. A model is never needed.');
mcq('Bumping into a wall','commit','An agent bumps into a wall, so the next state is the same state. Why can it matter that SARSA picks the next action before the update?',[
 ['The update may change which action is best in this very state.',1,'Picking again afterwards could give another action than the one in the target.'],
 ['The reward is not known yet.',0,'The reward comes with the next state, before both.'],
 ['The state might become terminal.',0,'A wall does not end the episode.'],
 ['It does not matter in any state.',0,'It does when the state repeats.']],
 'Which values does the update change?','The update changes a value of the state the agent is still in. SARSA commits to the action it used in the target.');

// ---- in the text
nm('rule',[[2,1,4,.5,1],[5,0,10,.1,.9],[1,-1,2,.5,.5]],(q,w,n,a,g)=>({
 q:`<p>$Q(s,a)=${q}$. The agent gets $${w}$, lands in $s'$ and picks an action worth $${n}$. The best action there is worth $${n+3}$. With $\\alpha=${a}$ and $\\gamma=${g}$, what is the new $Q(s,a)$?</p>`,a:q+a*(w+g*n-q),
 w:[[q+a*(w+g*(n+3)-q),'SARSA uses the action that is picked, not the best one.'],[w+g*n,'That is the target. Move only part of the way.'],[q+a*(w+n-q),'You forgot the discount.']],
 h:'Use the action it picked.',s:`<p>$${q}+${a}\\,(${w}+${g}\\times${n}-${q})=${r(q+a*(w+g*n-q))}$</p>`}));
mc('commit','When does SARSA pick the action for the next state?',[
 ['Before it updates the value of the last pair',1,'The update needs it.'],
 ['After the update',0,'Then the target could not contain it.'],
 ['Twice, before and after, and it uses the second one',0,'Then it would learn about one action and take another.'],
 ['At the end of the episode',0,'It updates after every step.']],
 'What does the target contain?','The value of the next pair is part of the target, so the action must be known. The agent then really takes that action.');
mc('during','On the cliff grid, SARSA without any exploration still finds the goal, while Monte Carlo gets stuck at a wall. Why?',[
 ['SARSA is lucky more often.',0,'It works in every run here, for a reason.'],
 ['Each bump lowers the value of bumping, so soon another action looks better.',1,'It learns while the episode is still running.'],
 ['SARSA knows where the goal is.',0,'It has no model either.'],
 ['SARSA skips episodes that get stuck.',0,'It learns from them, step by step.']],
 'When does each of them update?','All values start at 0, and every bump pays −1. After a bump, that action falls below the ones not tried yet. Monte Carlo has to wait for an end that never comes.');
mc('onpolicy','SARSA with a constant epsilon leaves the edge of the cliff. Is that a mistake?',[
 ['Yes, the edge is always the best path.',0,'For an agent that takes random steps it is not.'],
 ['No, it is the better policy for an agent that keeps exploring.',1,'Fewer falls make up for the extra moves.'],
 ['Yes, it needs more episodes.',0,'More episodes do not change this.'],
 ['No, because both paths have the same length.',0,'The edge is two moves shorter.']],
 'Which policy does it evaluate?','It learns the values of what it does, random steps included. If you switch exploration off afterwards, the edge would be better. SARSA does not plan for that.');
mc('glie','Epsilon is halved after every step: 0.5, 0.25, 0.125 and so on. What is the problem?',[
 ['The policy never becomes greedy.',0,'It does, and very quickly.'],
 ['The agent explores only about once in total, so many actions are hardly ever tried.',1,'The sum of all these chances is only 1.'],
 ['Epsilon becomes negative.',0,'It stays above 0.'],
 ['There is no problem.',0,'One of the two conditions fails.']],
 'Add up the chances of exploring.','$0.5+0.25+0.125+\\cdots=1$. An action that looks bad early may never be tried again. The policy becomes greedy, but not everything is tried without end.');

// real cases and interview
mc('lesson',"The players learn with SARSA and keep exploring a little. Whose values do they learn?",[["Those of a perfect team",0,"That would be the aim of Q-learning."],["Those of the way they really play, including the random passes",1,"SARSA is on-policy."],["Those of the other team",0,"The other team is part of the environment."],["Those of the rules written by hand",0,"These were only used for comparison."]],"Which next action does the target contain?","SARSA uses the action that is really taken next, also when it is a random one. So the values belong to the exploring policy.");
mc('first',"“What is the difference between SARSA and Q-learning?” Which beginning is strongest?",[["“SARSA is on-policy, Q-learning is off-policy.”",0,"Correct, but it needs one more sentence to mean something."],["“SARSA uses the action it will really take next, Q-learning the best one. So SARSA counts its own mistakes.”",1,"It gives the difference and its consequence."],["“SARSA is older and simpler.”",0,"Q-learning is in fact the older one."],["“SARSA has five letters.”",0,"That is where the name comes from, no more."]],"Look at the target of each.","One word changes in the target, and a different path along the cliff follows from it.");
// worked problems: the same kind with a twist
nm('p_sarsa',[[[2,8,5],2,.1,0],[[2,8,5],2,.1,1],[[4,0,1],0,.3,1]],(q,k,e,ex)=>{const n=q.length,m=Math.max(...q),ev=(1-e)*m+e*q.reduce((a,b)=>a+b)/n,al=.5,g=.9,Q0=4,rw=1,t=rw+g*(ex?ev:q[k]),y=Q0+al*(t-Q0),z=Q0+al*(rw+g*(ex?q[k]:m)-Q0);return{
 q:`<p>$Q(s,a)=4$, the reward is $1$, $\\alpha=0.5$ and $\\gamma=0.9$. In $s^\\prime$ the values are $${q.join(',\\ ')}$. The policy is epsilon-greedy with $\\varepsilon=${e}$, and it has chosen action $${k+1}$. What is the new $Q(s,a)$ with ${ex?'Expected SARSA':'SARSA'}?</p>`,a:y,
 w:[[z,ex?'That is SARSA, with the action that was chosen.':'That is Q-learning, with the largest value.'],[t,'That is the target. Move only half of the way.'],[Q0+al*(rw+g*q.reduce((a,b)=>a+b)/n-Q0),'The actions are not equally likely.']],
 h:ex?'First the average value in the next state, under the policy.':'Use the value of the action that was chosen.',s:`<p>${ex?`The average in $s^\\prime$ is $${r(1-e)}\\times${m}+${e}\\times${f3(q.reduce((a,b)=>a+b)/n)}=${r(ev)}$. `:''}Target $1+0.9\\times${r(ex?ev:q[k])}=${r(t)}$. New value $4+0.5(${r(t)}-4)=${r(y)}$.</p>`}});
mc('p_bug','A program does this in every step: take A, see R and S′, set $Q(S,A)\\leftarrow Q(S,A)+\\alpha[R+\\gamma\\max_a Q(S^\\prime,a)-Q(S,A)]$, choose the next action with epsilon-greedy, move on. What is it?',[
 ['SARSA',0,'The target would need the action that is chosen next.'],['Q-learning',1,'The maximum stands in the target, and the behaviour explores.'],['Expected SARSA',0,'The target would need an average over the actions.'],['Monte Carlo control',0,'It updates after each step and not at the end.']],
 'Which action stands in the target?','The target uses the best action, whatever is chosen afterwards. So it is Q-learning.');
nm('p_edge',[[.1,4,100,3],[.2,4,50,2],[.04,4,100,5]],(e,k,c,n)=>{const y=n*e/k*c;return{
 q:`<p>A path runs $${n}$ steps along a pit. The policy is epsilon-greedy with $\\varepsilon=${e}$ and four directions, and one of them leads into the pit, which costs $${c}$. About how much does the edge cost on average, if you add the expected loss of the $${n}$ steps?</p>`,a:y,
 w:[[n*e*c,'Only one of the four random directions leads into the pit.'],[e/k*c,'That is the loss for one step.'],[c,'The agent does not always fall.']],
 h:'Steps × ε/4 × cost of a fall.',s:`<p>$${n}\\times\\tfrac{${e}}{4}\\times${c}=${r(y)}$. A detour that costs less than this is better for an agent that keeps exploring.</p>`}});
mc('p_order','When does SARSA choose the action $A^\\prime$ that stands in its target?',[
 ['After the update, and then it takes it',0,'The update already needs the value of this action.'],['Before the update, and then it takes the same action',1,'It commits first and learns from what it will really do.'],['Before the update, but it chooses again before it acts',0,'Then the target would belong to an action that is not taken.'],['It never chooses, it takes the maximum',0,'That is Q-learning.']],
 'What does the target contain?','The five letters are $S,A,R,S^\\prime,A^\\prime$. All five are known before the update.');
};
