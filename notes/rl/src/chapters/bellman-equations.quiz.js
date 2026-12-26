// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),P='s^\\prime',par=x=>x<0?`(${x})`:x;
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});

group('The equation for a policy');
mcq('Building the equation','backup','The policy, the transitions and the rewards are all random. Which equation is right?',[
 [`$v_\\pi(s)=\\sum_a\\pi(a\\mid s)\\sum_{${P},r}p(${P},r\\mid s,a)[r+\\gamma v_\\pi(${P})]$`,1,'One average for the policy, one for the environment.'],
 [`$v_\\pi(s)=\\sum_{${P},r}p(${P},r\\mid s,a)[r+\\gamma v_\\pi(${P})]$`,0,'Which action is this? The average over the policy is missing.'],
 [`$v_\\pi(s)=\\sum_a\\pi(a\\mid s)[r+\\gamma v_\\pi(${P})]$`,0,'The outcome of an action is random too, and it has no average here.'],
 [`$v_\\pi(s)=\\sum_a\\pi(a\\mid s)\\sum_{${P}}[r+\\gamma v_\\pi(${P})]$`,0,'The next states are added up without their probabilities. That is not an average.']],
 'List what is random, and give each of those things a sum with probabilities.','The policy picks the action, then the environment picks the next state and the reward. Each choice is averaged with its own probabilities.');
num('A full step','backup',[[.5,.8,1,10,0,2,5,.9],[.25,.5,0,8,2,1,4,.5],[.7,.6,-1,5,3,0,10,.8]],(w,p,a,x,y,b,z,g)=>{const q1=a+g*(p*x+(1-p)*y),q2=b+g*z,v=w*q1+(1-w)*q2;return{
 q:`<p>The policy goes left with probability $${w}$ and right otherwise. Left pays $${a}$ and leads to X with probability $${p}$ and to Y otherwise. Right pays $${b}$ and always leads to Z. The values of X, Y and Z are $${x}$, $${y}$ and $${z}$, and $\\gamma=${g}$. What is the value of the state?</p>`,a:v,
 w:[[Math.max(q1,q2),'That is the better action. The policy takes both.'],[(q1+q2)/2,'The policy does not take both actions equally often.'],[w*(a+p*x+(1-p)*y)+(1-w)*(b+z),'You forgot to discount the next values.'],[w*a+(1-w)*b,'That is only the expected reward of this step.'],[q1,'That is the action value of going left.'],[q2,'That is the action value of going right.']],
 h:'Work out the value of each action first, then average the two.',s:`<p>Left: $${a}+${g}\\,(${p}\\times${x}+${r(1-p)}\\times${y})=${r(q1)}$. Right: $${b}+${g}\\times${z}=${r(q2)}$. The state: $${w}\\times${par(r(q1))}+${r(1-w)}\\times${par(r(q2))}=${r(v)}$.</p>`}});
num('A corner of the grid','onecell',[[2,4,.8],[-1,3,.9],[6,2,.5]],(x,y,g)=>{const v=(-.5+g*(x+y)/4)/(1-g/2);return{
 q:`<p>An agent in a corner picks each of its four moves equally often. Two moves hit the wall: it stays and gets $-1$. The other two pay $0$ and lead to cells worth $${x}$ and $${y}$. With $\\gamma=${g}$, what is the corner worth?</p>`,a:v,
 w:[[-.5+g*(x+y)/4,'After hitting the wall the agent is still in the corner, so the corner’s own value counts there.'],[g*(x+y)/4/(1-g/2),'You left out the two rewards of −1.'],[g*(x+y)/4,'You left out the two moves into the wall.']],
 h:'Call the unknown value v. Two of the four moves lead back to v.',s:`<p>$v=\\tfrac24(-1+${g}v)+\\tfrac14\\times${g}\\times${par(x)}+\\tfrac14\\times${g}\\times${par(y)}$. Gather the terms: $${r(1-g/2)}\\,v=${r(-.5+g*(x+y)/4)}$, so $v=${r(v)}$.</p>`}});

group('Solving it');
multiq('What kind of equations','linear','Which are true of the Bellman equation for a fixed policy, with a discount below 1?',[
 ['There is one equation for every state.',1],['It is linear in the unknown values.',1],['It has exactly one solution.',1],['It gives the value of the best policy.',0]],
 'Which of these would change if a maximum appeared?','Known numbers multiply the unknown values, so the equations are linear, and a discount below 1 guarantees one solution. The solution belongs to the given policy, which need not be the best.');
num('Loop of two states','system',[[2,4,.5],[1,0,.9],[-1,3,.8]],(a,b,g)=>{const v=(a+g*b)/(1-g*g);return{
 q:`<p>State X pays $${a}$ and always leads to Y. State Y pays $${b}$ and always leads back to X. With $\\gamma=${g}$, what is X worth?</p>`,a:v,
 w:[[(b+g*a)/(1-g*g),'That is the value of Y.'],[a+g*b,'That is only the first round. The loop goes on.'],[(a+b)/(1-g),'The two rewards do not arrive at the same time.'],[(a+g*b)/(1-g),'A round takes two steps, so it is discounted twice.']],
 h:'Write both equations, then put the second into the first.',s:`<p>$v_X=${a}+${g}\\,v_Y$ and $v_Y=${b}+${g}\\,v_X$. So $v_X=${r(a+g*b)}+${r(g*g)}\\,v_X$, which gives $v_X=${r(v)}$.</p>`}});
num('A longer loop','cycle',[[10,5,.9],[5,3,.9],[8,4,.5]],(R,n,g)=>({
 q:`<p>An agent collects $${R}$ on its first step and gets back to the same state after $${n}$ steps in total. The other steps pay $0$. It repeats this for ever, with $\\gamma=${g}$. What is the state worth?</p>`,a:R/(1-g**n),
 w:[[R/(1-g),`That would be right if it collected ${R} on every step.`],[R,'That is only the first round.'],[R/(1-g**(n-1)),`Count again: the next ${R} arrives ${n} steps after the first.`]],
 h:'After one round you are where you started, so the rest is worth the same as before, but discounted.',s:`<p>$v=${R}+${g}^{${n}}v$, so $v=${R}/(1-${r(g**n,5)})=${r(R/(1-g**n))}$.</p>`}));

group('The best policy');
multiq('Recognising optimality','vstar','Which of these are true of the optimal state value?',[
 [`$v_*(s)=\\max_a\\mathbb E[R_{t+1}+\\gamma v_*(S_{t+1})\\mid S_t=s,A_t=a]$`,1],
 ['$v_*(s)=\\max_a q_*(s,a)$',1],
 [`$v_*(s)=\\sum_a\\pi(a\\mid s)\\sum_{${P},r}p(${P},r\\mid s,a)[r+\\gamma v_*(${P})]$ for every policy $\\pi$`,0],
 ['$v_*(s)=\\max_a\\mathbb E[R_{t+1}\\mid S_t=s,A_t=a]$',0]],
 'Look for a maximum over actions and for the future.','The first two say the same thing. The third averages over any policy, good or bad. The fourth forgets everything after the first reward.');
num('Optimal action value','qstar',[[1,[2,6,3],.5],[-1,[4,-2,5],.9],[0,[7,10],.8]],(a,q,g)=>{const M=Math.max(...q),A=q.reduce((x,y)=>x+y)/q.length;return{
 q:`<p>An action pays $${a}$ and always leads to a state whose optimal action values are $${q.join(',\\ ')}$. With $\\gamma=${g}$, what is the optimal value of the action?</p>`,a:a+g*M,
 w:[[a+g*A,'An optimal agent takes the best next action, not an average one.'],[a+M,'You forgot the discount.'],[g*M,'You left out the reward.'],[M,'That is the value of the next state.']],
 h:'What will an optimal agent do in the next state?',s:`<p>$${a}+${g}\\times\\max(${q.join(',')})=${a}+${g}\\times${M}=${r(a+g*M)}$</p>`}});
mcq('Acting without a model','direct','A robot does not know what its actions lead to. Which numbers let it act optimally?',[
 ['The optimal state values',0,'It would have to know which states its actions lead to.'],
 ['The optimal action values',1,'It takes the action with the largest value. The look ahead is already stored in the numbers.'],
 ['The expected reward of every action',0,'That ignores everything after the next reward.'],
 ['The action values of a random policy',0,'They tell it what is best if it behaves randomly afterwards.']],
 'Which numbers already compare actions, with the best behaviour afterwards?','With $q_*$ there is nothing to look ahead for. This is why Q-learning learns action values.');
mcq('Linear or not','nonlinear','Why can you not solve the optimality equations by elimination, as you do for a fixed policy?',[
 ['They have no solution.',0,'They have exactly one when the discount is below 1.'],
 ['There are more unknowns than equations.',0,'There is one equation and one unknown for every state.'],
 ['The maximum makes them non-linear.',1,'Which action is best depends on the values you are looking for.'],
 ['The transition probabilities are unknown.',0,'They are needed for both kinds of equation.']],
 'What is new in them compared with a fixed policy?','Elimination works on sums of unknowns times constants. A maximum is not of that kind, so the equations are solved by repeated updates.');

// ---- in the text
nm('recursion',[[2,.5,10,4,.9],[1,.8,5,0,.5],[-1,.3,20,10,.8]],(a,p,x,y,g)=>({
 q:`<p>From a state, the next reward is always $${a}$. Then the agent lands in X with probability $${p}$ or in Y otherwise. X is worth $${x}$ and Y is worth $${y}$. With $\\gamma=${g}$, what is the state worth?</p>`,a:a+g*(p*x+(1-p)*y),
 w:[[a+p*x+(1-p)*y,'You forgot to discount the value of the next state.'],[g*(p*x+(1-p)*y),'You left out the reward.'],[a+g*(x+y)/2,'X and Y are not equally likely.'],[a+g*x,'It does not always land in X.'],[g*(a+p*x+(1-p)*y),'The next reward counts in full. Only the next value is discounted.']],
 h:'Average the next values, discount the average, and add the reward.',s:`<p>$${a}+${g}\\,(${p}\\times${x}+${r(1-p)}\\times${y})=${r(a+g*(p*x+(1-p)*y))}$</p>`}));
nm('onecell',[[4,2,0,-2,.9],[10,6,3,1,.5],[1,-1,-3,-5,.9]],(u,x,d,l,g)=>{const t=(u+x+d+l)/4;return{
 q:`<p>An agent moves at random. From this cell, every move pays $0$ and works. With $\\gamma=${g}$, what is the cell worth?</p>`+tbl(['Cell above','Right','Below','Left'],[[u,x,d,l].map(m0)]),a:g*t,
 w:[[t,'You forgot the discount.'],[g*4*t,'Take the average of the four, not the sum.'],[g*Math.max(u,x,d,l),'A random agent does not always take the best move.']],
 h:'All four moves are equally likely.',s:`<p>$${g}\\times\\tfrac14(${[u,x,d,l].map(par).join('+')})=${r(g*t)}$</p>`}});
mc('simpler','The environment is fully predictable, but the policy is random. Which part of the equation disappears?',[
 ['The sum over actions',0,'The policy is still random, so you still average over its actions.'],
 ['The sum over next states and rewards',1,'Once the action is chosen, there is only one outcome.'],
 ['Both sums',0,'That needs a deterministic policy as well.'],
 ['The discount',0,'Discounting has nothing to do with chance.']],
 'Which of the two choices no longer needs an average?',`What remains is $v_\\pi(s)=\\sum_a\\pi(a\\mid s)[r+\\gamma v_\\pi(${P})]$. Always ask which thing is certain: the policy or the environment.`);
nm('qpi',[[2,.75,4,8,.5],[0,.5,10,-2,.9],[-1,.2,5,10,.8]],(a,p,x,y,g)=>{const v=p*x+(1-p)*y;return{
 q:`<p>An action pays $${a}$ and always leads to the same state. There the policy takes one action, worth $${x}$, with probability $${p}$, and otherwise another one, worth $${y}$. With $\\gamma=${g}$, what is the first action worth under this policy?</p>`,a:a+g*v,
 w:[[a+g*Math.max(x,y),'The policy does not always take the better action. That would be the optimal value.'],[v,'That is the value of the next state.'],[a+v,'You forgot the discount.'],[a+g*(x+y)/2,'The two actions are not equally likely.']],
 h:'First find the value of the next state.',s:`<p>The next state is worth $${p}\\times${x}+${r(1-p)}\\times${par(y)}=${r(v)}$. The action is worth $${a}+${g}\\times${r(v)}=${r(a+g*v)}$.</p>`}});
nm('selfloop',[[.5,2,4,.9],[.8,-1,10,.5],[.9,0,1,1]],(p,a,b,g)=>{const e=p*a+(1-p)*b;return{
 q:`<p>A state has one action. With probability $${p}$ the agent stays and gets $${a}$. Otherwise the episode ends with a reward of $${b}$. With $\\gamma=${g}$, what is the state worth?</p>`,a:e/(1-g*p),
 w:[[e,'That is only the next reward. If the agent stays, there is more to come.'],[e/(1-g),'It goes on only if the agent stays, so the staying probability belongs in there too.'],[e/(1-p),'You left out the discount.'],[p*a/(1-g*p),'The step that ends the episode pays as well.']],
 h:'Write the value as v on both sides. The terminal state is worth 0.',s:`<p>$v=${p}\\,(${a}+${g}\\,v)+${r(1-p)}\\times${b}=${r(e)}+${r(g*p)}\\,v$. So $v=${r(e)}/${r(1-g*p)}=${r(e/(1-g*p))}$.</p>`}});
nm('system',[[1,2,.5],[0,3,.8],[2,-1,.9]],(a,b,g)=>{const v=(b+g*a)/(1-g*g),x=(a+g*b)/(1-g*g);return{
 q:`<p>Two states depend on each other: $v_1=${a}+${g}\\,v_2$ and $v_2=${b}+${g}\\,v_1$. What is $v_2$?</p>`,a:v,
 w:[[x,'That is the value of the other state.'],[b+g*a,'You put in only the first reward for the first state. It also contains the second value.'],[b,'You left out what follows.']],
 h:'Put the first equation into the second.',s:`<p>$v_2=${b}+${g}\\,(${a}+${g}\\,v_2)=${r(b+g*a)}+${r(g*g)}\\,v_2$. So $v_2=${r(b+g*a)}/${r(1-g*g)}=${r(v)}$.</p>`}});
nm('vstar',[[3,.4,10],[2,.25,6],[5,.6,8]],(a,p,b)=>({
 q:`<p>One action always pays $${a}$. Another pays $${b}$ with probability $${p}$ and otherwise nothing. Both end the episode. What is the optimal value of the state?</p>`,a:Math.max(a,p*b),
 w:[[b,'You can choose the action, but not its outcome.'],[Math.min(a,p*b),'That is the other action. An optimal agent takes the better one.'],[(a+p*b)/2,'An optimal agent does not average over its actions.'],[a+p*b,'It takes only one of the two actions.']],
 h:'Find the expected reward of each action first.',s:`<p>The second action is worth $${p}\\times${b}=${r(p*b)}$. The optimal value is $\\max(${a},\\ ${r(p*b)})=${r(Math.max(a,p*b))}$.</p>`}));
mc('qstar','In the equation for optimal action values, why is the maximum inside, over the next action?',[
 ['Because the first action is already given.',1,'The next free choice comes in the next state.'],
 ['Because the first reward is not discounted.',0,'That is true, but it has nothing to do with the maximum.'],
 ['Because the environment picks the next action.',0,'The environment picks the next state. The agent picks the action there.'],
 ['Because the best outcome of the first action is taken.',0,'Outcomes are averaged. You can never choose them.']],
 'When does the agent get its first free choice?',`In $q_*(s,a)$ you have already committed to $a$. The environment answers, and only in $${P}$ can you choose again.`);
{const S=[[[8,1,.9],[0,10,.9],[3,5,.9]],[[1,4,.5],[2,1,.5],[0,5,.5]],[[-1,10,.8],[4,2,.8],[5,0,.8]]];
nm('lookahead',S.map(x=>[x]),L=>{const z=L.map(([a,x,g])=>a+g*x),M=Math.max(...z),i=z.indexOf(M),hr=z[L.map(t=>t[0]).indexOf(Math.max(...L.map(t=>t[0])))],hv=z[L.map(t=>t[1]).indexOf(Math.max(...L.map(t=>t[1])))],g=L[0][2];return{
 q:`<p>Every action has one certain outcome, and $\\gamma=${g}$. What is this state worth under the best policy?</p>`+tbl(['Action','Reward','Optimal value of the next state'],L.map((t,k)=>['ABC'[k],m0(t[0]),m0(t[1])])),a:M,
 w:[[hr,'You took the action with the highest reward and ignored what follows it.'],[hv,'You took the action with the best next state and ignored the rewards.'],[Math.max(...L.map(t=>t[0]+t[1])),'You forgot the discount.'],[z.reduce((x,y)=>x+y)/3,'Take the best action, not the average.']],
 h:'Compute reward plus discounted next value for all three.',s:`<p>${L.map((t,k)=>`${'ABC'[k]}: $${t[0]}+${g}\\times${t[1]}=${r(z[k])}$`).join(', ')}. The best is ${'ABC'[i]}.</p>`}});}
mc('cliff','With no slipping the best path runs along the edge. Why does it move away when slipping is likely?',[
 ['The rewards have changed.',0,'Every move and every fall still pays the same.'],
 ['Walking along the edge now has a chance of a fall, and the average includes it.',1,'The extra moves cost less than the risk.'],
 ['The agent becomes afraid of risk.',0,'It still only maximises the expected return.'],
 ['The discount becomes smaller.',0,'The two sliders are separate.']],
 'What does the average over the environment contain now?','A move along the edge now leads into the cliff some of the time, so $-20$ enters its average. The longer path costs a few more $-1$ rewards but avoids most of that.');

// real cases and interview
mc('lesson',"How could Romer compare kicking and trying once more, although both pay nothing at once?",[["He asked the coaches",0,"He wanted to check the coaches."],["He looked at the value of the situation each choice leads to",1,"This is the look one step ahead."],["He counted who won in the end",0,"One game contains hundreds of decisions. That would be far too noisy."],["He assumed that kicking is always better",0,"His result says rather the opposite."]],"What comes after the immediate reward?","Reward now plus value next. Because the values already contain the rest of the game, one step is enough.");
mc('first',"“Why do we need the Bellman equation?” Which beginning is strongest?",[["“Because it is the foundation of reinforcement learning.”",0,"That repeats the question."],["“Because a value is a sum over an endless future, and the equation reduces it to one step.”",1,"It names the problem and the solution."],["“Because Richard Bellman proved it in the 1950s.”",0,"History does not explain the use."],["“Because it is linear.”",0,"Only the one for a fixed policy is linear."]],"Which problem does it solve?","Say what is hard without it: adding up the whole future. Then say what it does: it links each value to the next ones.");
// worked problems: the same kind with a twist
mc('p_name','The policy is deterministic. What is $\\sum_{s^\\prime,r}p(s^\\prime,r\\mid s,a)\\,[r+\\gamma\\,q_\\pi(s^\\prime,\\pi(s^\\prime))]$?',[
 ['$v_\\pi(s)$',0,'The action a is still free, so the result depends on it.'],['$q_\\pi(s,a)$',1,'The first action is a, and afterwards the policy decides.'],['$q_*(s,a)$',0,'There is no maximum in it.'],['$v_*(s)$',0,'It has neither a maximum nor a result that depends on the state alone.']],
 'Which letters are free, and who acts after the first step?','$q_\\pi(s^\\prime,\\pi(s^\\prime))$ is $v_\\pi(s^\\prime)$. So this is $\\sum p\\,[r+\\gamma v_\\pi(s^\\prime)]=q_\\pi(s,a)$.');
nm('p_tree',[[.7,4,2,0,2],[.5,6,1,3,8],[.2,10,0,5,5]],(p,a,b,c,d)=>{const q=+(1-p).toFixed(2),L=p*a+q*b,R=p*c+q*d,y=p*L+q*R;return{
 q:`<p>The same maze with other rewards: left fork $${a}$ and $${b}$, right fork $${c}$ and $${d}$ (left, right). The mouse now goes left with probability $${p}$ in every fork. What is the value of the start?</p>`,a:y,
 w:[[(a+b+c+d)/4,'The four ends are not equally likely.'],[L,'That is the value of the left fork.'],[R,'That is the value of the right fork.'],[q*L+p*R,'You swapped left and right at the first fork.']],
 h:'First the two forks, then the start.',s:`<p>Left fork: $${r(L)}$. Right fork: $${r(R)}$. Start: $${p}\\times${r(L)}+${q}\\times${r(R)}=${r(y)}$.</p>`}});
nm('p_loop',[[.5,-2,4,1],[.4,-1,5,.5],[.75,0,8,.8]],(p,c,b,g)=>{const y=(c+(1-p)*g*b)/(1-p*g);return{
 q:`<p>Every step from A has the reward $${c}$. With probability $${p}$ you stay in A, otherwise you go to B, and $v(B)=${b}$. The discount is $${g}$. What is $v(A)$?</p>`,a:y,
 w:[[c+(1-p)*g*b,'Staying in A is worth something too. Put v(A) on both sides.'],...(g<1?[[(c+(1-p)*b)/(1-p),'You left out the discount.']]:[]),[c+g*b,'You do not always reach B on the first step.']],
 h:'Write v(A) as reward plus discounted average of v(A) and v(B). Then solve.',s:`<p>$v(A)=${c}+${g}\\,(${p}\\,v(A)+${r(1-p)}\\times${b})$, so $${r(1-p*g)}\\,v(A)=${r(c+(1-p)*g*b)}$ and $v(A)=${r(y)}$.</p>`}});
nm('p_table',[[1],[.5],[.9]],g=>{const v3=1,v2=1+g*.5,v1=g*.5/(1-g*.5),y=2+g*.5*(v1+v2);return{
 q:`<p>Use the same table with $\\gamma=${g}$. What is $v(s_0)$? Give two decimals.</p>`,a:y,tol:.011,
 w:[[2+g*.5*(g*.5+v2),'The state s₁ can stay where it is. Solve its equation.'],[2+.5*(v1+v2),'Discount the next values.'],[2+g*(v1+v2),'Each of the two next states has probability one half.']],
 h:'Values from the end: s₃, s₂, s₁, then s₀.',s:`<p>$v(s_3)=1$, $v(s_2)=${r(v2)}$, $v(s_1)=${f3(v1)}$, so $v(s_0)=2+${g}\\times0.5\\,(${f3(v1)}+${r(v2)})=${f3(y)}$.</p>`.replace('2+1\\times','2+')}});
nm('p_square',[[-2,-1,1],[-1,-1,2],[-4,-1,1]],(c1,c2,s)=>{const v2=2*c2,v1=c1+2*c2+0*s;const a1=((c1+c2)+v2),y=s===1?a1:a1+v2;return{
 q:`<p>States 1, 2 and 3 lie in a row, and 3 is the end. In each state the agent stays or goes right, both with probability $0.5$. Staying costs $${-c1}$ in state 1 and $1$ in state 2. Going right costs $1$. There is no discount. What is ${s===1?'$v(1)$':'$v(1)+v(2)$'}?</p>`,a:y,
 w:[[-y,'Costs are negative rewards.'],[.5*c1+.5*c2+.5*v2,'You forgot that the agent can still be in state 1 after the step.'],[v2,'That is the value of state 2.']],
 h:'Solve state 2 first. Its equation contains its own value with weight one half.',s:`<p>$v(2)=-1+0.5v(2)$, so $v(2)=-2$. $v(1)=0.5(${c1}+v(1))+0.5(-1-2)$, so $v(1)=${a1}$.${s===2?` The sum is $${y}$.`:''}</p>`}});
nm('p_short2',[[.9,.5],[.9,.8],[.5,.5]],(g,p)=>{const v=-1/(1-g*(1-p));return{
 q:`<p>One state before the end. The step to the end works with probability $${p}$, otherwise you stay. Every try costs $1$, and $\\gamma=${g}$. What is the value of the state? Give two decimals.</p>`,a:v,tol:.011,
 w:[[-1/p,'That is the value without a discount.'],[-1,'That holds if the first try always works.'],[-v,'Costs are negative rewards.']],
 h:'v = −1 + discount × probability of staying × v.',s:`<p>$v=-1+${g}\\times${r(1-p)}\\,v$, so $${r(1-g*(1-p))}\\,v=-1$ and $v=${f3(v)}$.</p>`}});
nm('p_battery',[[10,8,.9,2,.5,-3],[20,15,.8,1,.9,0],[6,4,.5,3,.25,1]],(vh,vl,g,x,p,z)=>{const q=+(1-p).toFixed(2),y=p*(x+g*vh)+q*(z+g*vl);return{
 q:`<p>The optimal values are $v_*(H)=${vh}$ and $v_*(L)=${vl}$, and $\\gamma=${g}$. An action in L pays $${x}$ and leads to H with probability $${p}$. Otherwise it pays $${z}$ and leads to L. What is its $q_*$?</p>`,a:y,tol:.0051,
 w:[[p*x+q*z,'Add the discounted values of the next states.'],[p*(x+vh)+q*(z+vl),'You left out the discount.'],[vl,'That is the value of the best action in L.']],
 h:'For each outcome: reward plus discounted optimal value. Then average.',s:`<p>$${p}(${x}+${g}\\times${vh})+${q}(${z}+${g}\\times${vl})=${r(y)}$. It is ${y<vl?`below $${vl}$, so this is not the best action`:y>vl+1e-9?`above $${vl}$, so something is wrong with the given values`:'equal to the state value'}.</p>`}});
multi('p_third','An MDP is finite. Which statements are true?',[
 ['All optimal policies have the same state values.',1,''],['Every optimal policy is deterministic.',0,'With a tie, any mixture of the best actions is optimal.'],['At least one optimal policy is deterministic.',1,''],['If $q_*$ is known, a best action can be chosen without the transition probabilities.',1,''],['The optimality equations are linear.',0,'The maximum makes them nonlinear.']],
 'What does the maximum allow, and what does it forbid?','The optimal values are unique, the optimal policies need not be. With $q_*$ you only compare the actions in the current state.');
};
