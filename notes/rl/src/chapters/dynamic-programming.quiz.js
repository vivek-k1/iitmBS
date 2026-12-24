// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),par=x=>x<0?`(${r(x)})`:r(x),mx=(a,b)=>`\\max(${r(a)},\\ ${r(b)})`;
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});

group('Evaluation');
num('One evaluation update','update',[[.6,2,5,-1,10,.9],[.5,0,4,1,-2,.5],[.8,-1,6,3,0,1]],(w,a,x,b,y,g)=>{const q1=a+g*x,q2=b+g*y,v=w*q1+(1-w)*q2;return{
 q:`<p>The policy goes left with probability $${w}$ and right otherwise. Left pays $${a}$ and leads to X, now valued at $${x}$. Right pays $${b}$ and leads to Y, now valued at $${y}$. With $\\gamma=${g}$, what is the new value of the state after one policy evaluation update?</p>`,a:v,
 w:[[Math.max(q1,q2),'That is the value iteration update. Policy evaluation averages over the policy.'],[(q1+q2)/2,'The policy does not go both ways equally often.'],[w*(a+x)+(1-w)*(b+y),'You forgot to discount the next values.']],
 h:'Average over the policy, not the best action.',s:`<p>Left: $${r(q1)}$, right: $${r(q2)}$. The new value is $${w}\\times${par(q1)}+${r(1-w)}\\times${par(q2)}=${r(v)}$.</p>`}});
num('Two tables','tables',[[1,2,.5],[0,10,.9],[3,4,.5]],(a,b,g)=>({
 q:`<p>A leads to B and pays $${a}$. B leads to the end and pays $${b}$. All values start at $0$ and $\\gamma=${g}$. With two tables, what is A worth after two sweeps?</p>`,a:a+g*b,
 w:[[a,'That is after one sweep, when A still saw 0 for B.'],[a+b,'You forgot the discount.'],[a+g*(b+g*a),'B leads to the end, not back to A.']],
 h:'What is B worth after the first sweep?',s:`<p>After sweep 1: A is $${a}$ and B is $${b}$. In sweep 2, A sees the new B: $${a}+${g}\\times${b}=${r(a+g*b)}$.</p>`}));
multiq('Requirements','model','What does dynamic programming need?',[
 ['The probabilities of all next states and rewards',1],['Many episodes of experience',0],['An update of every state again and again',1],['A discount below 1 in every problem',0]],
 'Does the agent have to act?','It plans with the model and needs no experience. Every state must keep being updated. A discount of 1 is fine when the episodes are sure to end.');

group('Improvement and policy iteration');
mcq('Improvement test','change','A state is worth 3 under the current policy. The action values there are 3, 4 and 2. What do you know?',[
 ['Switching to the second action here gives a policy that is at least as good everywhere.',1,'Taking it once is already better, so taking it every time is too.'],
 ['Switching to the second action here gives the optimal policy.',0,'It is an improvement, but later rounds may improve more.'],
 ['Switching may make other states worse.',0,'The improvement theorem rules this out.'],
 ['The third action should be tried first.',0,'It is worse than what the policy does now.']],
 'Compare each action value with the value of the state.','$q_\\pi(s,a)=4>3=v_\\pi(s)$, so the theorem applies: no state gets worse, and this one gets better.');
mcq('When it stops','piloop','Policy iteration improves the policy, and no action changes. Why may it stop?',[
 ['The values have changed by less than the chosen threshold.',0,'That is the test inside evaluation, not the one for the policy.'],
 ['The policy is greedy for its own values, which is what the optimality equation asks.',1,'Then its values are the optimal ones.'],
 ['All policies have been tried.',0,'It needs only a few rounds, out of a huge number of policies.'],
 ['Another round might make the policy worse.',0,'Improvement never makes it worse. There is just nothing left to gain.']],
 'Which equation holds when the greedy policy is the same as the current one?','If improvement changes nothing, $v_\\pi(s)=\\max_a q_\\pi(s,a)$ in every state. Only the optimal values satisfy this.');

group('Value iteration');
{const G=[[.8,4,.5,6,.7,-5,.4,-3,.9],[.7,10,.9,6,.5,0,.1,2,.8],[.9,3,.2,5,.6,-2,.3,0,.5]];
num('A second sweep','viupdate',G,(p,a,q,b,c,x,d,y,g)=>{const h1=Math.max(a,b),c1=Math.max(x,y),qa=a+g*(p*h1+(1-p)*c1),qb=b+g*(q*h1+(1-q)*c1);return{
 q:`<p>There are two states, High and Low. All values start at $0$, $\\gamma=${g}$, and you use two tables. What is High worth after two sweeps of value iteration?</p>`+tbl(['State','Action','Reward','Chance of High next'],[['High','A',m0(a),p],['High','B',m0(b),q],['Low','C',m0(x),c],['Low','D',m0(y),d]]),a:Math.max(qa,qb),
 w:[[h1,'That is after one sweep.'],[Math.min(qa,qb),'That is the other action. Value iteration takes the larger.'],[(qa+qb)/2,'Take the best action, not the average.'],[Math.max(a+p*h1+(1-p)*c1,b+q*h1+(1-q)*c1),'You forgot the discount.'],[Math.max(a+g*p*h1,b+g*q*h1),'The next state can also be Low, which has a value too.']],
 h:'After the first sweep, each state is worth its best reward.',s:`<p>Sweep 1: High $${h1}$, Low $${c1}$. Sweep 2 for High: A gives $${a}+${g}\\,(${p}\\times${h1}+${r(1-p)}\\times${par(c1)})=${r(qa)}$ and B gives $${b}+${g}\\,(${q}\\times${h1}+${r(1-q)}\\times${par(c1)})=${r(qb)}$. The larger is $${r(Math.max(qa,qb))}$.</p>`}});}
num('Counting work','accuracy',[[4,3,4,10],[10,4,20,50],[6,2,9,15]],(n,k,e,v)=>({
 q:`<p>A problem has $${n}$ states. Policy iteration needs $${k}$ rounds with $${e}$ evaluation sweeps each. Value iteration needs $${v}$ sweeps. How many single-state value updates does value iteration save? Do not count the improvement steps.</p>`,a:n*(k*e-v),
 w:[[k*e-v,'You counted sweeps. Every sweep updates all states.'],[n*v,'That is what value iteration needs. Compare it with policy iteration.'],[n*k*e,'That is what policy iteration needs. Subtract value iteration.'],[v-k,'Rounds and sweeps are not the same amount of work.']],
 h:'Each sweep updates every state once.',s:`<p>Policy iteration: $${k}\\times${e}\\times${n}=${k*e*n}$. Value iteration: $${v}\\times${n}=${v*n}$. It saves $${n*(k*e-v)}$, even though it needs more sweeps than policy iteration needs rounds.</p>`}));
mcq('Two algorithms','accuracy','Which comparison is right?',[
 ['Value iteration needs fewer sweeps, but each one contains a full evaluation.',0,'It is the other way round: many sweeps, each cheap.'],
 ['Only policy iteration finds an optimal policy.',0,'Both do.'],
 ['Policy iteration needs few rounds, and each round contains many sweeps.',1,'Value iteration needs many sweeps, each on its own.'],
 ['Value iteration works for huge state spaces, policy iteration does not.',0,'Both go through all states, so both suffer when there are too many.']],
 'What does one round of each method contain?','Policy iteration: few, expensive rounds. Value iteration: many, cheap sweeps. It is also simpler, because it stores only values.');

group('Beyond full sweeps');
mcq('Real-time DP','async','What does real-time dynamic programming take from the agent’s experience?',[
 ['Which states to update',1,'The update itself still uses the model.'],
 ['The next state used in each update',0,'It averages over all next states, not just the one that occurred.'],
 ['The transition probabilities',0,'It must know them beforehand.'],
 ['The discount',0,'The discount is part of the problem.']],
 'It still needs the model. For what?','It runs the policy to see which states matter, and then does the usual value iteration update there. Q-learning goes further and samples the next state as well.');
multiq('One pattern','gpi','Which are examples of generalised policy iteration?',[
 ['Policy iteration',1],['Value iteration',1],['Asynchronous dynamic programming',1],['Evaluating one fixed policy',0]],
 'Which of them both evaluate and improve?','The pattern is evaluation and improvement working together, in any proportion. Evaluation alone never changes the policy.');

// ---- in the text
nm('curse',[[10,3],[20,5],[8,2]],(n,k)=>({
 q:`<p>A robot is described by $${n}$ yes-or-no readings. You add $${k}$ more. By what factor does the number of states grow?</p>`,a:2**k,
 w:[[k,'Each reading multiplies the number of states. It does not add to it.'],[2*k,'Each extra reading doubles the number again.'],[(n+k)/n,'That is how much the list of readings grows, not the number of states.'],[k*k,'Each reading has two possible values.']],
 h:'What does one more yes-or-no reading do?',s:`<p>Each reading doubles the number of states, so it grows by $2^{${k}}=${2**k}$, from ${(2**n).toLocaleString('en')} to ${(2**(n+k)).toLocaleString('en')}.</p>`}));
nm('grid4',[[[0,-1.75,-2,-1.75]],[[-1.75,-2,-2,-2]],[[0,-2.4,-2.9,-2.9]]],L=>{const t=L.reduce((a,b)=>a+b)/4;return{
 q:`<p>In the grid above, the four moves from some cell lead to cells with these current values. Every move pays $-1$, the policy is random, and there is no discount. What is the new value of the cell?</p>`+tbl(['Up','Right','Down','Left'],[L.map(m0)]),a:-1+t,
 w:[[t,'You left out the reward of −1.'],[-1+Math.max(...L),'The policy moves at random, so average the four.'],[-1+4*t,'Take the average, not the sum.'],[-4+4*t,'Divide by four: every move has probability one quarter.']],
 h:'Reward plus the average of the four values.',s:`<p>$-1+\\tfrac14(${L.map(par).join('+')})=${r(-1+t)}$</p>`}});
nm('which',[[0,4,.5],[1,10,.9],[2,5,.8]],(a,b,g)=>({
 q:`<p>A leads to B and pays $${a}$. B leads to the end and pays $${b}$. All values start at $0$ and $\\gamma=${g}$. You use one table and update B first, then A. What is A worth after one sweep?</p>`,a:a+g*b,
 w:[[a,'That would be right with two tables, or if A came first. Here A already sees the new value of B.'],[a+b,'You forgot the discount.'],[b,'That is the value of B.']],
 h:'What does the table say for B when you get to A?',s:`<p>B becomes $${b}$. Then A becomes $${a}+${g}\\times${b}=${r(a+g*b)}$, which is already final. With two tables this takes two sweeps.</p>`}));
multi('theorem','You improve a policy greedily. What is guaranteed?',[
 ['No state is worth less than before.',1],['At least one state is worth more than before.',0],['If no state is worth more, the policy was already optimal.',1],['The new policy is optimal.',0]],
 'Think of a policy that is already the best.','Improvement never hurts, but if the policy is already optimal there is nothing to gain. One improvement step usually is not enough to reach the best policy.');
mc('ties','In some state, the action values are 4, 4 and 2, and the policy takes the second action. What should the improvement step do there?',[
 ['Switch to the first action, because it comes first.',0,'That is no better, and it counts as a change. Without need, the algorithm would have to go another round.'],
 ['Pick one of the first two at random.',0,'The policy could then switch back and forth, and the stopping test might keep failing.'],
 ['Keep the second action.',1,'It is already one of the best.'],
 ['Take both, half the time each.',0,'Just as good, but it changes the policy for no gain.']],
 'Is there anything to gain?','Keep the current action if it is among the best. Then “no action changed” is a safe sign that the policy is optimal.');
nm('viupdate',[[1.5,4,0,5,.9],[3,2,1,6,.5],[-1,10,2,5,.8]],(a,x,b,y,g)=>{const p=a+g*x,q=b+g*y;return{
 q:`<p>One action pays $${a}$ and leads to a state now valued at $${x}$. The other pays $${b}$ and leads to a state now valued at $${y}$. With $\\gamma=${g}$, what is the new value after one value iteration update?</p>`,a:Math.max(p,q),
 w:[[Math.min(p,q),'That is the worse of the two actions.'],[(p+q)/2,'That would be evaluation of a random policy. Here you take the best.'],[Math.max(a,b),'You left out the values of the next states.'],[Math.max(a+x,b+y),'You forgot the discount.']],
 h:'Compute both actions and take the larger.',s:`<p>$${mx(p,q)}=${r(Math.max(p,q))}$</p>`}});
nm('accuracy',[[10,.5,3],[20,.9,2],[8,.5,4]],(e,g,k)=>({
 q:`<p>With $\\gamma=${g}$, the largest error is now $${e}$. After $${k}$ more sweeps of value iteration, how large can it be at most?</p>`,a:e*g**k,
 w:[[e*g,'That is after one sweep.'],[e*g*k,'The error is multiplied by the discount in every sweep.'],[e*(1-g)**k,'The share that is left is the discount itself.']],
 h:'Every sweep multiplies the bound by the discount.',s:`<p>$${e}\\times${g}^{${k}}=${r(e*g**k)}$</p>`}));
mc('async','You update states one at a time in a random order. When does this still converge to the right values?',[
 ['Only if every state is updated equally often.',0,'Some may be updated much more often than others.'],
 ['If every state keeps being updated.',1,'The order and the frequency are free.'],
 ['Only if you go backwards from the goal.',0,'That is faster, but not required.'],
 ['Never, because full sweeps are needed.',0,'Full sweeps are only one way to do it.']],
 'What would go wrong if one state were forgotten?','A forgotten state keeps its starting value, and every state that leads to it inherits the error. Apart from that, any order works.');
mc('gpi','Policy iteration has just finished evaluating a policy that is not yet optimal. What is true now?',[
 ['The policy is greedy for its values.',0,'Then there would be nothing to improve, and it would be optimal.'],
 ['The values belong to the policy, but the policy is not greedy for them.',1,'So the next step is to improve.'],
 ['The values are those of the best policy.',0,'They belong to the current policy, which is not the best.'],
 ['Neither step has anything left to do.',0,'That is only true at the optimum.']],
 'Which of the two conditions does evaluation establish?','Evaluation makes the values fit the policy. If the policy were also greedy for them, both conditions would hold and it would be optimal.');

// real cases and interview
mc('lesson',"Why can the table be computed on the ground, long before the flight?",[["Because every encounter is the same",0,"They are all different. That is why the table covers all states."],["Because dynamic programming needs a model, not experience",1,"It plans for every state in advance."],["Because pilots do not like to wait",0,"True, but it does not explain why it is possible."],["Because the actions are known before the flight",0,"The table knows the best action for each state, not which states will occur."]],"What does the agent have to do while the values are computed?","Nothing at all. With the model, the values of all states can be computed first. In the air only a look into the table is left.");
mc('first',"“When would you use dynamic programming today?” Which beginning is strongest?",[["“Never, deep learning has replaced it.”",0,"Where a model exists and the state is small, it is still hard to beat."],["“When I have a trustworthy model and few enough states. Then it gives the best policy without any trial.”",1,"Two conditions and the benefit."],["“For all reinforcement learning problems.”",0,"Most lack a model or have too many states."],["“When I want to use recursion.”",0,"That is a way to program it, not a reason."]],"What must be given before it can start?","A model and a manageable number of states. Then no learning method can do better, because the answer is computed and not estimated.");
};
