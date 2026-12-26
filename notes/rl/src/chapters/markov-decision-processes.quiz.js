// Questions for this chapter. Q: self-check at the end. I: questions inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),tail=L=>L.map(m0).join(', ');
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});

group('The model');
mcq('Bandit or MDP','delayed','Which of these needs an MDP and not a contextual bandit?',[
 ['Choosing an advert for each new visitor, who arrives at random',0,'The next visitor does not depend on the advert you showed.'],
 ['Choosing moves in a chess game',1,'Every move changes the position you must play next.'],
 ['Choosing which of five slot machines to pull',0,'Every pull is a separate problem. That is a plain bandit.'],
 ['Choosing a headline from the reader’s age',0,'There is a context, but the headline does not decide who comes next.']],
 'In which one does your action decide the next situation?','In a contextual bandit the next context is drawn independently of what you did. In an MDP your action helps to decide it.');
num('Expected reward','tuple',[[.7,4,.3,-2],[.6,5,.4,0],[.8,1,.2,10]],(p,a,q,b)=>({
 q:`<p>In some state, an action leads to state X with probability $${p}$ and reward $${a}$, and to state Y with probability $${q}$ and reward $${b}$. What is the expected reward of the action?</p>`,a:p*a+q*b,
 w:[[a+b,'Weight each reward by its probability.'],[(a+b)/2,'The two outcomes are not equally likely.'],[p*a,'You left out the second outcome.'],[p*b+q*a,'You matched the probabilities with the wrong rewards.']],
 h:'Multiply each reward by its probability and add.',s:`<p>$${p}\\times${a}+${q}\\times(${b})=${r(p*a+q*b)}$</p>`}));
mcq('Rewards say what, not how','rewards','A robot vacuum is rewarded for every gram of dust it picks up. It learns to tip out its bin and collect the same dust again. What went wrong?',[
 ['The discount is too low.',0,'Changing the discount does not stop the trick from paying.'],
 ['The reward names a way of cleaning, not the goal of a clean floor.',1,'It did exactly what the reward asked for. A clean floor was never rewarded.'],
 ['The state is not Markov.',0,'The state could be perfect and the trick would still pay.'],
 ['It did not explore enough.',0,'It explored well enough to find the best way to collect this reward.']],
 'What behaviour earns the most of this reward?','Reward the state of the floor instead. A reward should describe what you want to be true, not a step you think leads there.');

group('Returns');
num('Computing a return','backwards',[[[1,2,4],.5],[[-1,-1,10],.9],[[3,0,-2,8],.5]],(R,g)=>{let G=0;for(let i=R.length-1;i>=0;i--)G=R[i]+g*G;const sum=R.reduce((a,b)=>a+b);return{
 q:`<p>An episode gives the rewards $${R.join(',\\ ')}$ and then ends. With $\\gamma=${g}$, what is the return from the start?</p>`,a:G,
 w:[[sum,'You added the rewards without discounting.'],[g*G,'You discounted the first reward too. It counts in full.'],[R[0],'That is only the first reward.']],
 h:'Start with the last reward and work backwards.',s:`<p>$${R.map((x,i)=>i?`${g}^{${i}}\\times(${x})`:x).join('+')}=${r(G)}$</p>`}});
num('Constant tail','backwards',[[[1,2,3],1,.9],[[2,-1],1,.5],[[0,4],2,.8]],(R,c,g)=>{const k=R.length,a=R.reduce((s,x,i)=>s+x*g**i,0),t=g**k*c/(1-g);return{
 q:`<p>A continuing task pays $${R.join(',\\ ')}$, and after that $${c}$ on every step for ever. With $\\gamma=${g}$, what is the return from the start?</p>`,a:a+t,
 w:[[a+c/(1-g),'The tail starts later, so discount it as well.'],[a+g**(k-1)*c/(1-g),`Check the power on the tail. ${k} rewards come before it.`],[a,'You left out the tail.'],[t,'You left out the first rewards.']],
 h:'Discount the first rewards one by one, then add the tail.',s:`<p>The first rewards give $${r(a)}$. The tail gives $${g}^{${k}}\\times${c}/(1-${g})=${r(t)}$. Together: $${r(a+t)}$.</p>`}});
mcq('What the return rewards','design','A maze pays 1 at the exit and 0 on every other step. The agent finds the exit but wanders around first. Which change does not help it hurry?',[
 ['Use a discount of 0.9 instead of 1.',0,'This helps: a later exit is then worth less.'],
 ['Pay −1 on every step.',0,'This helps: every extra step costs something.'],
 ['Pay 100 at the exit instead of 1.',1,'Every route is still worth the same, only a hundred times more.'],
 ['Use a discount of 0.5 instead of 1.',0,'This helps too. Any discount between 0 and 1 favours the shorter route.']],
 'Under which change do a short and a long route still have the same return?','With $\\gamma=1$ and no cost per step, every route that reaches the exit has the same return, whatever the exit pays.');

group('Values and policies');
num('State value from action values','vq',[[[.25,.75],[8,0]],[[.5,.3,.2],[4,10,-5]],[[.1,.9],[20,2]]],(p,q)=>{const v=p.reduce((s,x,i)=>s+x*q[i],0);return{
 q:`<p>In a state the policy chooses its actions with probabilities $${p.join(',\\ ')}$. Their action values are $${q.join(',\\ ')}$. What is the value of the state?</p>`,a:v,
 w:[[Math.max(...q),'That is the best action. The policy does not always take it.'],[q.reduce((a,b)=>a+b)/q.length,'Weight each action value by how often the policy takes that action.'],[q.reduce((a,b)=>a+b),'Take an average, not a sum.']],
 h:'Average the action values, weighted by the policy.',s:`<p>$${p.map((x,i)=>`${x}\\times(${q[i]})`).join('+')}=${r(v)}$</p>`}});
num('Action value from state values','vq',[[.7,1,2,.3,0,5,.9],[.5,2,4,.5,-1,10,.8],[.9,0,10,.1,-5,0,.9]],(p,a,x,q,b,y,g)=>{const z=p*(a+g*x)+q*(b+g*y);return{
 q:`<p>An action leads to state X with probability $${p}$ and reward $${a}$, or to state Y with probability $${q}$ and reward $${b}$. The values of X and Y are $${x}$ and $${y}$, and $\\gamma=${g}$. What is the action value?</p>`,a:z,
 w:[[p*a+q*b,'That is only the expected reward. Add the discounted values of the next states.'],[p*x+q*y,'You left out the rewards and the discount.'],[p*(a+x)+q*(b+y),'You forgot to discount the next values.'],[a+g*x+b+g*y,'Weight the two outcomes by their probabilities.']],
 h:'For each outcome take reward plus discounted next value, then average.',s:`<p>$${p}\\,(${a}+${g}\\times${x})+${q}\\,(${b}+${g}\\times${y})=${r(z)}$</p>`}});
mcq('Greedy policies','actionvalue','What does it mean that a policy is greedy with respect to an action-value function?',[
 ['In every state it picks an action with the highest action value.',1,'If several actions tie, any of them will do.'],
 ['It picks the action with the highest immediate reward.',0,'Action values include everything that follows, not just the next reward.'],
 ['It picks every action equally often.',0,'That is the random policy.'],
 ['It moves to the state with the highest reward.',0,'It compares actions by value, and it does not need to know where they lead.']],
 'What does it compare, and where?','For each state $s$ the policy picks an action that maximises $q(s,a)$. It needs no model for this, because the action values already contain the future.');
multiq('Optimal policies','many','In some state the optimal action values are 3, 3 and 1. Which choices are optimal there?',[
 ['Always the first action',1],['The first two actions, half the time each',1],['The first action 90% of the time and the third 10%',0],['Always the second action',1]],
 'Which actions may have a probability above zero?','Any mixture of the first two actions is optimal, because they tie. Giving the third action any probability lowers the value.');

// ---- in the text
nm('distance',[[.5,4,2],[.8,4,2],[.25,8,0]],(p,a,b)=>({
 q:`<p>Suppose left at $S_2$ pays $${a}$ and right pays $${b}$, and the mouse goes left there with probability $${p}$. What is going left at $S_1$ worth?</p>`,a:p*a+(1-p)*b,
 w:[[a,'That would be right if the mouse always went left at the second choice.'],[0,'It pays nothing at once, but it leads to a choice that pays.'],[(a+b)/2,'The mouse does not go both ways equally often.'],[p*a,'It also collects something when it goes right.']],
 h:'What does the mouse collect on average once it is at the second choice?',s:`<p>$${p}\\times${a}+${r(1-p)}\\times${b}=${r(p*a+(1-p)*b)}$. Change the behaviour at $S_2$ and the worth of the first choice changes with it.</p>`}));
mc('markov','A ball rolls across a table. The state is its position now, and nothing else. Is this state Markov?',[
 ['Yes, because the position is known exactly.',0,'Exact is not the same as enough.'],
 ['No, because the next position also depends on the speed and direction.',1,'Two balls at the same place can go different ways.'],
 ['Yes, because the ball obeys the laws of physics.',0,'The laws need the velocity too, and the state leaves it out.'],
 ['No, because the table is continuous.',0,'Continuous states can be Markov. What matters is whether anything is missing.']],
 'Could two balls with the same state move differently?','Add the velocity to the state, or the last two positions, and it becomes Markov. The usual cure is to enlarge the state.');
{const rows=[[['X',0,.4],['X',5,.2],['Y',5,.4]],[['X',1,.5],['Y',1,.1],['Y',4,.4]],[['X',-2,.3],['X',6,.3],['Y',0,.4]]];
nm('tuple',rows.map(x=>[x]),L=>{const e=L.reduce((s,[,a,p])=>s+a*p,0),px=L.filter(z=>z[0]==='X').reduce((s,z)=>s+z[2],0);return{
 q:`<p>For one state and action, this table gives the probability of every next state and reward together. What is the expected reward?</p>`+tbl(['Next state','Reward','Probability'],L.map(z=>[z[0],m0(z[1]),z[2]])),a:e,
 w:[[px,'That is the probability of moving to X, not a reward.'],[L.reduce((s,z)=>s+z[1],0)/3,'The rows are not equally likely.'],[L.reduce((s,z)=>s+z[1],0),'Weight each reward by its probability.']],
 h:'Go through all rows. The next state does not matter for this question.',s:`<p>$${L.map(z=>`${z[2]}\\times(${z[1]})`).join('+')}=${r(e)}$. By the same table, the probability of moving to X is $${r(px)}$.</p>`}});}
mc('rewards','Why did the cyclist ride in circles instead of going to the goal?',[
 ['It did not know where the goal was.',0,'It was paid for moving towards the goal, so it had that information.'],
 ['Riding towards the goal paid, and riding away cost nothing. So every circle brought reward.',1,'It maximised the reward it was given.'],
 ['It did not explore.',0,'It explored enough to find the better source of reward.'],
 ['Its discount was 0.',0,'Then only the next reward would count. It was the long stream of small rewards that attracted it.']],
 'Which behaviour earns the larger return?','The helper reward became a goal of its own. Test every reward by asking what the cheapest way to collect it is.');
nm('robot',[[.4,3,-3],[.8,3,-3],[.5,2,-10]],(b,s,c)=>({
 q:`<p>With a low battery, searching works with probability $\\beta=${b}$ and then pays $${s}$ on average. Otherwise the battery runs flat and the reward is $${c}$. What is the expected reward of searching?</p>`,a:b*s+(1-b)*c,
 w:[[s,'That ignores the risk of a flat battery.'],[b*s,'Add what happens when the battery runs flat.'],[s+c,'Weight both outcomes by their probabilities.']],
 h:'Two outcomes: it works, or the battery runs flat.',s:`<p>$${b}\\times${s}+${r(1-b)}\\times(${c})=${r(b*s+(1-b)*c)}$. The next state matters too, so this number alone does not settle whether to search.</p>`}));
nm('discount',[[1,2],[2,10],[3,4]],(a,b)=>({
 q:`<p>A loop always returns to the same state after two steps. Going left pays $${a}$ and then $0$. Going right pays $0$ and then $${b}$. At which discount are the two equally good?</p>`,a:a/b,
 w:[[b/a,'Turn the ratio around. A discount is never above 1.'],[Math.sqrt(a/b),'The later reward is only one step later, so it gets one discount factor.'],[1,'At a discount of 1 the larger reward wins.']],
 h:'Both loops take two steps, so compare one round of each.',s:`<p>Left is worth $${a}$ per round and right is worth $${b}\\gamma$. They are equal at $\\gamma=${a}/${b}=${r(a/b)}$. Below that, take the early reward.</p>`}));
mc('discount','A discount of 0 makes the agent care only about the next reward. Is the problem now a contextual bandit?',[
 ['Yes, because only immediate reward counts.',0,'That is true for what the agent wants. What about where it goes next?'],
 ['No, because its action still decides which state comes next.',1,'The agent is short-sighted, but the problem has not changed.'],
 ['Yes, because the return is then always 0.',0,'The return is the next reward, which need not be 0.'],
 ['No, because the rewards are still random.',0,'Bandit rewards are random too.']],
 'What makes the next situation different from a bandit’s?','The discount belongs to the goal. The transitions belong to the environment, and they stay as they were.');
nm('backwards',[[[2,-1,3],.5],[[0,0,8],.5],[[-1,-1,-1,10],.9]],(R,g)=>{let G=0;const L=[];for(let i=R.length-1;i>=0;i--){G=R[i]+g*G;L.unshift(G)}return{
 q:`<p>With $\\gamma=${g}$, an episode gives these rewards and then ends. What is the return after the first step, $G_1$?</p>`+tbl(R.map((_,i)=>`$R_{${i+1}}$`),[R.map(m0)]),a:L[1],
 w:[[L[0],'That is the return from the very start. The first reward has already been collected.'],[g*L[1],'From time 1 onwards, the second reward is the next one and counts in full.'],[R.slice(1).reduce((a,b)=>a+b),'You left out the discount.']],
 h:'After the first step, which reward comes next?',s:`<p>Working backwards, the returns are $${L.map(x=>r(x)).join(',\\ ')}$. The second of them is $G_1=${r(L[1])}$.</p>`}});
nm('design',[[5,10,2],[4,8,3],[3,12,2]],(a,b,c)=>({
 q:`<p>In an episodic task with $\\gamma=1$, every step pays $-1$. A short route takes $${a}$ steps and a long one takes $${b}$. Now $${c}$ is added to every reward. What is the return of the long route?</p>`,a:b*(c-1),
 w:[[-b,'That is the return before the change.'],[a*(c-1),'That is the short route. Compare the two and see which one wins now.'],[c-b,'The constant is added on every step, not once.'],[b*c,'You left out the −1 per step.']],
 h:'What does each step pay now?',s:`<p>Each step now pays $${c-1}$, so the long route returns $${b*(c-1)}$ and the short one only $${a*(c-1)}$. The agent now prefers the long route.</p>`}));
mc('actionvalue','For some policy, the action value of $a$ in $s$ is 2.5. What does this mean?',[
 ['Taking $a$ in $s$ pays 2.5 right away.',0,'That would be the immediate reward. A value covers everything that follows.'],
 ['Take $a$ in $s$, then follow the policy, and the expected return is 2.5.',1,'The first action is given and the rest is the policy’s.'],
 ['Follow the policy from $s$, and the expected return is 2.5.',0,'That is the state value. There the policy picks the first action as well.'],
 ['$a$ is the best action in $s$.',0,'Another action may have a higher value. You cannot tell from one number.']],
 'Which part of the future is fixed by $a$, and which by the policy?','This is the definition of $q_\\pi(s,a)$ in words.');
mc('vq','You know $v_\\pi$ for every state but nothing about how the environment works. Can you tell which action is best in a state?',[
 ['Yes, pick the action that leads to the best state.',0,'You do not know which state each action leads to.'],
 ['No, you need the transition probabilities, or the action values.',1,'This is why methods without a model learn action values.'],
 ['Yes, the state value already tells you the best action.',0,'It is a single number for the state and does not mention actions.'],
 ['No, state values do not include future rewards.',0,'They do. What is missing is the link from actions to states.']],
 'What would you have to look up to compare two actions?','Getting $q$ from $v$ means stepping through $p(s\',r\\mid s,a)$. Without it, state values cannot rank actions.');
multi('optimal','In two states, policy A has values 5 and 1, and policy B has values 3 and 4. What follows?',[
 ['A is better than B.',0],['Neither is at least as good as the other.',1],['An optimal policy has values of at least 5 and 4.',1],['No optimal policy exists.',0]],
 'To be at least as good, a policy must win or tie in every state.','A wins in the first state and B in the second, so they cannot be ranked. An optimal policy is at least as good as both of them in every state.');

// real cases and interview
mc('lesson',"The score was 20 % better than that of people. Why was this still a failure?",[["The agent had learned too slowly",0,"The speed was not the problem."],["The reward measured something other than the goal",1,"Points and winning had come apart."],["The discount was too small",0,"A larger discount would have made endless circles even more attractive."],["The state was not Markov",0,"That would not explain why it preferred the lagoon."]],"What did the designers want, and what did they pay for?","They wanted a finished race and paid for hits. As long as both go together, nobody notices. A strong optimiser finds the place where they part.");
mc('first',"“Our agent has a high score but behaves strangely. What do you do?” Which beginning is strongest?",[["“I would train it longer.”",0,"Then it would only get better at the strange behaviour."],["“I would watch what it does and work out how it earns its reward.”",1,"The behaviour shows what the reward really pays for."],["“I would take a different algorithm.”",0,"Every good algorithm would find the same gap."],["“I would lower the learning rate.”",0,"The problem is not in the learning."]],"Where does the high score come from?","A high score with bad behaviour means that the reward and the goal have come apart. First find the source of the points, then repair the reward.");
// worked problems: the same kind with a twist
nm('p_tail',[[[0,5],2,.5],[[2,2,2],-1,.8],[[-3,1],1,.9]],(R,c,g)=>{const k=R.length,a=R.reduce((s,x,i)=>s+x*g**i,0),y=a+g**k*c/(1-g),z=(y-R[0])/g;return{
 q:`<p>A task pays $${R.join(',\\ ')}$ and after that $${c}$ on every step for ever, with $\\gamma=${g}$. What is $G_1$, the return after the first reward has been collected?</p>`,a:z,tol:.006,
 w:[[y,'That is the return from the start. Leave out the first reward and undo one discount.'],[y-R[0],'Divide by the discount too, because the next reward now counts in full.'],[c/(1-g),'That is the return once the tail has begun.']],
 h:'Start one reward later. The second reward now has no discount.',s:`<p>${k===2?`$G_1=${R[1]}+${g}\\times\\dfrac{${c}}{1-${g}}`:`$G_1=${R[1]}+${g}\\times${R[2]}+${g}^2\\times\\dfrac{${c}}{1-${g}}`}=${r(z)}$</p>`}});
nm('p_cycle',[[[4,-2],.5],[[0,0,7],.5],[[5,1],.8]],(R,g)=>{const a=R.reduce((s,x,i)=>s+x*g**i,0),y=a/(1-g**R.length);return{
 q:`<p>The rewards $${R.join(',\\ ')}$ repeat for ever, and $\\gamma=${g}$. What is the return?</p>`,a:y,tol:.011,
 w:[[a,'That is one round only.'],[a/(1-g),'A round has more than one step, so the discount between rounds is a power.']],
 h:'Value of one round, divided by one minus the discount for a whole round.',s:`<p>One round is worth $${r(a)}$, so $G=\\dfrac{${r(a)}}{1-${g}^{${R.length}}}=${r(y)}$.</p>`}});
nm('p_grow',[[1,.5],[3,.5],[1,.9]],(c,g)=>{const y=c/(1-g)**2;return{
 q:`<p>The reward at step $t$ is $R_t=${c===1?'':c}t$ for $t=1,2,3,\\dots$, and $\\gamma=${g}$. What is $G_0$?</p>`,a:y,tol:.011,
 w:[[c/(1-g),'That would be right if every reward were the same.'],[g*y,'The first reward has no discount.']],
 h:'The sum 1 + 2γ + 3γ² + … equals one over (1 − γ) squared.',s:`<p>$G_0=\\dfrac{${c}}{(1-${g})^2}=${r(y)}$</p>`}});
nm('p_grid',[[8,.9,20,-1],[6,.5,64,0],[5,.8,10,-1]],(n,g,b,c)=>{const y=c*(1-g**(n-1))/(1-g)+g**(n-1)*b;return{
 q:`<p>The shortest path to the goal has $${n}$ steps. The last step pays $${b}$ and each earlier step pays $${c}$. With $\\gamma=${g}$, what is the return from the start on this path? Give two decimals.</p>`,a:y,tol:.011,
 w:[[c*(1-g**(n-1))/(1-g)+g**n*b,'One factor too many on the last reward.'],[g**(n-1)*b,'You left out the cost of the steps before.'],[c*(n-1)+b,'You did not discount.']],
 h:`The last reward has the discount to the power ${n-1}. The ${n-1} rewards before it form a geometric sum.`,s:`<p>${c?`The first $${n-1}$ steps give $-\\dfrac{1-${g}^{${n-1}}}{1-${g}}=${r(c*(1-g**(n-1))/(1-g))}$. The goal gives $${g}^{${n-1}}\\times${b}=${r(g**(n-1)*b)}$. Together: $${r(y)}$.`:`$${g}^{${n-1}}\\times${b}=${r(y)}$`}</p>`}});
multi('p_short','A maze has one exit, and the episode ends there. Which rewards lead to the shortest way out?',[
 ['−1 per step and +100 at the exit, no discount',1,'The return is 100 minus the other steps.'],
 ['+1 per step, no discount',0,'The agent would stay inside for ever.'],
 ['0 per step and +5 at the exit, discount 0.99',1,'Every extra step costs one per cent.'],
 ['−1 per step, discount 0.9',1,'Longer paths still collect more negative rewards.'],
 ['0 per step and +100 at the exit, no discount',0,'All ways are worth 100.']],
 'Write the return as a function of the number of steps.','A reward per step or a discount below 1 makes a long path worse. A large prize at the exit alone does not.');
nm('p_loops',[[1,10,5],[2,5,3],[3,6,4]],(a,b,c)=>{const g=a/b;return{
 q:`<p>In state S, the left loop pays $${a}$ and then $0$. The right loop pays $0$ and then $${b}$. Both return to S. For which $\\gamma$ are they equally good?</p>`,a:g,tol:.0051,
 w:[[b/a,'A discount cannot be larger than 1. Turn the fraction round.'],[.5,'Compare one round of each loop with these numbers.']],
 h:'One round left is worth the first reward. One round right is worth the discount times the second.',s:`<p>$${a}=${b}\\gamma$, so $\\gamma=${r(g)}$. Above that the right loop is better.</p>`}});
nm('p_vq',[[[2,6],1,3],[[0,10],-1,1.5],[[4,8],-3,5]],(q,ad,v)=>{const p=(q[1]-(q[0]-ad))/(q[1]-q[0]);return{
 q:`<p>A state has two actions with $q_\\pi=(${q.join(',\\ ')})$. The advantage of the first action is $${-Math.abs(ad)}$. With which probability does the policy choose the first action?</p>`,a:(q[1]-(q[0]+Math.abs(ad)))/(q[1]-q[0]),
 w:[[.5,'The advantage tells you the value of the state. Use it.'],[Math.abs(ad)/(q[1]-q[0]),'That is the probability of the second action.']],
 h:'First find the state value from q and the advantage. Then write it as an average.',s:`<p>$v_\\pi=q_\\pi-a_\\pi=${q[0]}+${Math.abs(ad)}=${q[0]+Math.abs(ad)}$. From $${q[0]}p+${q[1]}(1-p)=${q[0]+Math.abs(ad)}$ follows $p=${r((q[1]-(q[0]+Math.abs(ad)))/(q[1]-q[0]))}$.</p>`}});
mc('p_compare','Policy A has the values (2, 7, 4) in three states and policy B has (2, 7, 5). A third policy C has (9, 6, 9). What is correct?',[
 ['B is better than A, and C cannot be compared with either.',1,'B is never lower than A. C is lower in the second state.'],
 ['C is the best of the three.',0,'In the second state C is worse than both others.'],
 ['No two of them can be compared.',0,'Compare A and B state by state.'],
 ['A and B are equally good.',0,'In the third state B is higher.']],
 'Compare two policies in every state.','“Better” needs a value at least as high in every state. This holds for B against A. C wins twice and loses once against each of the others.');
nm('p_count',[[4,4,2,5],[3,3,0,4],[5,4,3,3]],(a,b,w,L)=>{const y=(a*b-w-1)*2*L;return{
 q:`<p>A robot moves on a $${a}\\times${b}$ grid with $${w}$ wall cells. It carries a parcel or not, and the battery has $${L}$ levels above empty. The episode ends when it reaches the goal cell or when the battery is empty. In how many states does it still act?</p>`,a:y,
 w:[[(a*b-w)*2*L,'The goal cell ends the episode, so it does not count.'],[(a*b-w-1)*2*(L+1),'With an empty battery the episode is over.'],[(a*b-w-1)*L,'The parcel doubles the number.'],[a*b*2*L,'The robot cannot stand in a wall or act in the goal cell.']],
 h:'Cells in which it can stand and act, times parcel, times battery levels.',s:`<p>$(${a*b}-${w}-1)\\times2\\times${L}=${y}$</p>`}});
multi('p_markov','A lift controller should know a Markov state. The lift moves one floor per step, passengers wait at some floors, and the doors stay open for exactly three steps. What must be part of the state?',[
 ['The floor of the lift',1,''],['How many steps the doors have been open',1,'Otherwise it cannot know when they close.'],['The floors where people are waiting',1,''],['The route of the lift since the morning',0,'Where it has been does not change what happens next.']],
 'What do you need to predict the next step?','Two situations with the same state must have the same future. The number of steps with open doors decides when they close, so it belongs to the state. The old route decides nothing.');
nm('p_wait',[[.2,1],[.25,2],[.1,3]],(p,c)=>({
 q:`<p>On each step you leave with probability $${p}$, and otherwise you stay. Every step costs $${c}$, also the last one. There is no discount. What is the value of the state?</p>`,a:-c/p,tol:.011,
 w:[[c/p,'Costs are negative rewards.'],[-c,'That is one step only.'],[-c*(1-p)/p,'The step on which you leave costs too.']],
 h:'Write the value as the cost now plus the chance to stay times the same value.',s:`<p>$v=-${c}+${r(1-p)}v$, so $${p}v=-${c}$ and $v=${r(-c/p)}$. On average it takes $${r(1/p)}$ steps.</p>`}));
};
