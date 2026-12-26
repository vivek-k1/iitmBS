// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),par=x=>x<0?`(${r(x)})`:r(x),nz=(x,a)=>Math.abs(x-a)<.0006?NaN:x;
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});

group('Policies and scores');
multiq('Why learn the policy directly','reasons','What speaks for learning the policy directly?',[
 ['It can handle continuous actions.',1],['It can learn a policy that is random on purpose.',1],['The policy may be simpler than the values.',1],['It always finds the best policy.',0]],
 'Three of them are advantages. One is a promise nobody can keep.','Gradient methods climb the nearest hill. It need not be the highest one. And the formula of your policy may not be able to express the best policy at all.');
num('Softmax probability','softmax',[[[1,0]],[[2,1]],[[0,3]]],h=>{const p=1/(1+Math.exp(h[1]-h[0]));return{
 q:`<p>Two actions A and B have the preferences $${h[0]}$ and $${h[1]}$. What is the probability of A? Give two decimals.</p>`,a:p,
 w:[[1-p,'That is the probability of B.'],[h[0]/(h[0]+h[1]),'Use the exponentials of the preferences.']],
 h:'Only the difference of the preferences matters.',s:`<p>$1/(1+e^{-(${h[0]}-${h[1]})})=${r(p)}$.</p>`}});
mcq('Signs of an update','score','A softmax policy has three actions. You take the first one, and the reward is below the baseline. What happens to the preferences?',[
 ['The first goes down, the other two go up',1,'What one loses, the others gain.'],
 ['The first goes down, the others stay',0,'The slope has a part for every preference.'],
 ['All go down',0,'The changes always add up to 0.'],
 ['The first goes up, the others go down',0,'That happens if the reward is above the baseline.']],
 'What sign does the reward minus the baseline have?','The factor is negative. For the action taken, the score is $1-\\pi$, which is positive, so it goes down. For the others the score is $-\\pi$, so they go up.');
num('Update of another action','score',[[.2,5,2,.1],[.3,1,4,.5],[.1,-2,-6,.2]],(p,R,b,al)=>({
 q:`<p>A softmax policy takes action A and gets the reward $${R}$. The baseline is $${b}$ and $\\alpha=${al}$. Action C has probability $${p}$. By how much does the preference of C change?</p>`,a:-al*(R-b)*p,
 w:[[al*(R-b)*p,'For actions not taken, the score is negative.'],[al*(R-b)*(1-p),'That would be the change if C had been taken.'],[-al*R*p,'Subtract the baseline.']],
 h:'C was not taken. What is its score?',s:`<p>$-${al}\\times(${R}-${par(b)})\\times${p}=${r(-al*(R-b)*p)}$.</p>`}));

group('Baseline');
multiq('Allowed baselines','rules','Which baselines keep the average update right?',[
 ['The average of all earlier rewards',1],['A rough guess of the value of the state',1],['The number 1,000',1],['The value of the action that was taken',0]],
 'Which of them depends on the action?','Only dependence on the action does harm. A baseline of 1,000 is correct on average, but it makes the updates terribly noisy. So allowed does not mean useful.');
mcq('What a baseline changes','free','What does a good baseline change?',[
 ['The average direction of the update',0,'It stays exactly the same.'],
 ['The noise of the updates',1,'This is why learning gets faster.'],
 ['It removes the bias of the estimate',0,'There was none.'],
 ['It makes sure that the best policy is found',0,'Nothing makes sure of that.']],
 'Look at the sum that is 0.','What you subtract has the average 0. If the baseline is near the usual reward, most of the noise disappears with it.');
mcq('Larger steps for good rewards','rules','To learn faster, you use a step size of 0.2 for positive rewards and 0.1 for negative ones. Is this a good idea?',[
 ['Yes, good news should count more',0,'It distorts the slope.'],
 ['No, the updates no longer follow the slope',1,'It is as if positive rewards came twice as often as they do.'],
 ['Yes, as long as both are small',0,'The distortion stays, however small they are.'],
 ['It makes no difference',0,'The average update changes.']],
 'What happens to the average of the updates?','The step size may change with time or with the policy. If it depends on the reward, the average update is no longer proportional to the slope.');

group('Continuous actions');
num('Move the centre','gaussupdate',[[2,1,4,4,1,.1],[0,1,1.5,3,1,.1],[5,2,3,2,6,.05]],(mu,s,a,R,b,al)=>({
 q:`<p>A policy draws actions from a normal distribution with centre $${mu}$ and width $${s}$. It draws $${a}$ and gets $${R}$. The baseline is $${b}$. With $\\alpha=${al}$ and the update from the text, what is the new centre?</p>`,a:mu+al*(R-b)*(a-mu),
 w:[[mu-al*(R-b)*(a-mu),'Check the sign: better than usual means towards the action.'],[mu+al*R*(a-mu),'Subtract the baseline.'],[mu+al*(R-b)*a,'Use the distance from the centre.']],
 h:'Reward minus baseline, times action minus centre.',s:`<p>$${mu}+${al}\\times(${R}-${b})\\times(${a}-${mu})=${r(mu+al*(R-b)*(a-mu))}$.</p>`}));

group('Whole episodes');
multiq('The theorem','statement','What do you need to use the policy gradient theorem with samples?',[
 ['The slope of the policy',1],['Episodes played with the current policy',1],['The slope of the state distribution',0],['The transition probabilities',0]],
 'What is missing in the formula?','The slope of the state distribution does not appear, and the model drops out. Following the policy gives the states in the right proportions.');
num('A path of two decisions','states',[[.4,.5,10],[.2,.9,20],[.5,.1,8]],(p,q,R)=>({
 q:`<p>With probability $p=${p}$ the agent enters a second state, and there it succeeds with probability $q=${q}$ and gets $${R}$. Everything else gives 0. What is the slope of the performance with respect to $q$?</p>`,a:R*p,
 w:[[nz(R*p*q,R*p),'That is the performance itself.'],[nz(R*q,R*p),'That is the slope with respect to p.'],[R,'The second decision matters only if you get there.']],
 h:'Write the performance as a product.',s:`<p>$J=${R}\\,p\\,q$. Its slope with respect to $q$ is $${R}\\times${p}=${r(R*p)}$. The share of episodes that get there appears as a factor.</p>`}));
num('REINFORCE with features','algorithm',[[.7,1,[2,-1],10,4,.02],[.4,0,[1,3],6,8,.1],[.9,1,[4,1],3,5,.5]],(p,a,x,G,b,al)=>{const d=al*(G-b)*(a-p);return{
 q:`<p>A policy has two actions, 1 and 0. In this state action 1 has probability $${p}$, and the features are $(${x.join(',\\ ')})$. The agent takes action ${a}, the return is $${G}$ and the baseline $${b}$. With $\\alpha=${al}$ and $\\gamma=1$, by how much does the first weight change?</p>`,a:d*x[0],
 w:[[nz(-d*x[0],d*x[0]),'Check the sign of the score.'],[nz(d,d*x[0]),'Multiply by the feature.'],[nz(al*G*(a-p)*x[0],d*x[0]),'Subtract the baseline.']],
 h:'The score is action minus probability, times the features.',s:`<p>$${al}\\times(${G}-${b})\\times(${a}-${p})\\times${par(x[0])}=${r(d*x[0],4)}$.</p>`}});
mcq('Why it is noisy','noise','Why does REINFORCE learn slowly in long episodes?',[
 ['The return adds up many random rewards',1,'All this noise multiplies the update.'],
 ['The return is a biased estimate',0,'It is right on average.'],
 ['The theorem holds only for short episodes',0,'It holds for any length.'],
 ['The score gets too small',0,'The score does not depend on the length of the episode.']],
 'What does the return consist of?','Each update uses one sampled return. The more random rewards and actions it contains, the more it varies from episode to episode.');

// ---- in the text
mc('direct','In the corridor, why can an epsilon-greedy agent not learn the best policy?',[
 ['It does not explore enough',0,'More exploring does not help either. It lacks the right kind of policy.'],
 ['It can only prefer one action strongly, never go right with 59%',1,'One action always gets 1 − ε/2, the other ε/2.'],
 ['It needs more memory',0,'The problem is not memory.'],
 ['Its values never settle down',0,'Even with settled values it would still choose one action almost always.']],
 'Which probabilities can it produce with epsilon 0.1?','With epsilon 0.1 it goes right with 0.95 or with 0.05. The best policy lies in between. A policy with adjustable probabilities can reach it.');
mc('policies','You add 5 to all preferences of a softmax policy. What happens?',[
 ['All probabilities grow',0,'They always add up to 1.'],
 ['Nothing',1,'Only the differences count.'],
 ['The policy gets closer to greedy',0,'That happens if you multiply the preferences.'],
 ['The policy gets closer to random',0,'That happens if you divide them.']],
 'Put a factor of e⁵ in front of everything.','Every exponential is multiplied by $e^5$, above and below the line. It cancels.');
nm('score',[[.5,4,.1],[.8,10,.05],[.25,-2,.4]],(p,R,al)=>({
 q:`<p>A softmax policy takes an action that has probability $${p}$ and preference 0. The reward is $${R}$, there is no baseline, and $\\alpha=${al}$. What is the new preference of this action?</p>`,a:al*R*(1-p),
 w:[[nz(al*R*p,al*R*(1-p)),'For the action taken, the score is 1 minus its probability.'],[al*R,'Multiply by the score.'],[-al*R*p,'That is the change for an action not taken.']],
 h:'The score of the action taken is $1-\\pi$.',s:`<p>$${al}\\times${par(R)}\\times(1-${p})=${r(al*R*(1-p))}$.</p>`}));
nm('baseline',[[[-1,-5],-3,0],[[10,11],10.5,0],[[2,6],4,1]],(q,b,i)=>{const a=(q[i]-b)*.5;return{
 q:`<p>Two actions always pay $${q[0]}$ and $${q[1]}$, and both have probability 0.5 (softmax). The baseline is $${b}$. The agent takes the ${i?'second':'first'} action. What is the estimate of the slope for its own preference, without the step size?</p>`,a,
 w:[[q[i]*.5,'Subtract the baseline.'],[nz(-a,a),'It was the action taken, so the score is positive.'],[nz(q[i]-b,a),'Multiply by the score.']],
 h:'Reward minus baseline, times the score.',s:`<p>$(${q[i]}-${par(b)})\\times(1-0.5)=${r(a)}$. ${a>0?'It goes up, because it did better than usual.':'It goes down, because it did worse than usual.'} Without the baseline it would be $${r(q[i]*.5)}$.</p>`}});
mc('gauss','The policy has centre 0 and width 1. It draws the action 2.5 and gets a reward far above the baseline. What happens?',[
 ['The centre moves right and the curve gets wider',1,'A good surprise: the good action was far outside.'],
 ['The centre moves right and the curve gets narrower',0,'It gets narrower if the good action was near the centre.'],
 ['The centre moves left and the curve gets wider',0,'Good actions pull the centre towards themselves.'],
 ['Only the centre moves',0,'The width changes too, unless the distance equals the width.']],
 'Is 2.5 further away than the width?','The centre moves towards 2.5. The squared distance 6.25 is larger than the squared width 1, so the width grows. It is worth looking further out.');
mc('theorem','The states you visit depend on the policy. What does the theorem say about the slope of the state distribution?',[
 ['It must be estimated from samples',0,'You do not need it at all.'],
 ['It does not appear in the slope of the performance',1,'This is the surprising part, and it is exact.'],
 ['It is small and can be ignored',0,'Nothing is ignored. The formula is exact.'],
 ['It is 0, because the environment is fixed',0,'The distribution does change with the policy. Only the slope is not needed.']],
 'Which slopes appear in the formula?','Only $\\nabla\\pi$ appears. The effect on later states is already contained in $q_\\pi$ and in $\\mu$.');
nm('reinforce',[[[1,2,3],1,.5],[[0,0,10],0,.9],[[-1,-1,5],1,1]],(w,t,g)=>{let G=0;for(let k=2;k>=t;k--)G=w[k]+g*G;const all=w[0]+g*w[1]+g*g*w[2];return{
 q:`<p>An episode has the rewards $${w.join(',\\ ')}$, and $\\gamma=${g}$. Which return multiplies the score of the ${['first','second'][t]} action?</p>`,a:G,
 w:[[w[t],'That is only the next reward.'],[nz(all,G),'Rewards from before the action do not count.'],[nz(w.slice(t).reduce((a,b)=>a+b,0),G),'You forgot the discount.']],
 h:'Only what came after this action counts.',s:`<p>${t?`From the second action on: $${w[1]}+${g}\\times${w[2]}=${r(G)}$.`:`$${w[0]}+${g}\\times${w[1]}+${r(g*g)}\\times${w[2]}=${r(G)}$.`}</p>`}});

// real cases and interview
mc('lesson',"The old system had hardly ever shown a certain video, but those who saw it liked it. What does the weight do?",[["It makes these few examples count less",0,"The old probability is below the line."],["It makes these few examples count more",1,"A small old probability gives a large ratio."],["It removes them as outliers",0,"They are the most informative ones."],["It has no effect on rare videos",0,"It matters most for them."]],"New probability divided by old probability.","The ratio repairs the taste of the old system. The price is more noise, because a few examples get large weights. That is why such weights are often limited.");
mc('first',"“Why does your policy gradient not learn?” Which beginning is strongest?",[["“I would use a larger network.”",0,"Rarely the first cause."],["“I would first check the sign, the returns and whether the entropy of the policy has collapsed.”",1,"Three quick checks for the three usual faults."],["“Policy gradients simply do not work.”",0,"They do, but errors in the program are hard to see."],["“I would train for a week.”",0,"With a wrong sign that makes it worse."]],"What are the cheapest checks?","A wrong sign, returns from the wrong step, or a policy that became certain too early. Each can be seen in a minute.");
// worked problems: the same kind with a twist
nm('p_bern',[[.2,1,3,.02,0],[.6,0,2,.1,0],[.25,1,-2,.1,1]],(t,a,rw,al,rho)=>{const g=(a-t)/(t*(1-t)),A=t+al*rw*g,B=t+al*rw*(a-t),y=rho?B:A;return{
 q:`<p>$\\theta=${t}$ is the probability of action 1. The agent takes action $${a}$ and gets $${rw}$. ${rho?`The rule is $\\theta\\leftarrow\\theta+\\rho\\,R\\,(a-\\theta)$ with $\\rho=${al}$.`:`The step size is $\\alpha=${al}$, with $\\nabla\\ln\\pi$ and no baseline.`} What is the new $\\theta$? Give three decimals.</p>`,a:y,tol:.0011,
 w:[[rho?A:B,rho?'You used the full gradient of the logarithm.':'That is the rule with ρ. Here the denominator stays.'],[2*t-y,'Check the sign.'],[1-y,'That is the probability of action 0.']],
 h:rho?'Reward × (action − θ) × step size.':'The gradient is 1/θ for action 1 and −1/(1 − θ) for action 0.',s:rho?`<p>$${t}+${al}\\times${par(rw)}\\times(${a}-${t})=${f3(y)}$</p>`:`<p>$\\nabla\\ln\\pi=${r(g,3)}$, so $${t}+${al}\\times${rw}\\times${par(+g.toFixed(3))}=${f3(y)}$.</p>`}});
nm('p_soft2',[[4,4,.1,0],[2,6,.5,1],[5,-10,.1,0]],(n,rw,a,own)=>{const p=1/n,y=own?a*rw*(1-p):-a*rw*p;return{
 q:`<p>$${n}$ arms have equal preferences. Arm 1 is pulled and pays $${rw}$. $\\alpha=${a}$, no baseline. By how much does the preference of arm ${own?1:2} change?</p>`,a:y,
 w:[[own?-a*rw*p:a*rw*(1-p),own?'That is the change of an arm that was not pulled.':'That is the change of the arm that was pulled.'],[0,'All preferences change.'],[a*rw,'Multiply by the gradient of the logarithm.']],
 h:own?'Pulled arm: factor 1 − π.':'Other arms: factor −π.',s:`<p>Every arm has the probability $${r(p)}$. Change: $${a}\\times${par(rw)}\\times(${own?`1-${r(p)}`:`-${r(p)}`})=${r(y)}$.</p>`}});
nm('p_gauss2',[[2,1,4,2,0],[5,2,1,3,1],[0,.5,1,2,0]],(m,s,a,rw,b)=>{const y=(rw-b)*(a-m)/s**2;return{
 q:`<p>$\\mu=${m}$ and $\\sigma=${s}$. The agent tried $a=${a}$ and got $${rw}$. ${b?`The baseline is $${b}$.`:'There is no baseline.'} What is the gradient estimate for $\\mu$?</p>`,a:y,
 w:[[(rw-b)*(a-m)/s,'Divide by the square of σ.'],[(a-m)/s**2,'Multiply by the reward, minus the baseline.'],[-y,'The mean moves towards a good action.'],...(b?[[rw*(a-m)/s**2,'Subtract the baseline from the reward.']]:[])],
 h:'(Reward − baseline) × (a − μ) ÷ σ².',s:`<p>$${b?`(${rw}-${b})`:rw}\\times\\dfrac{${a}-${m}}{${r(s*s)}}=${r(y)}$</p>`}});
mc('p_sign','A softmax policy takes action 2 of three. The reward is above the baseline. What happens to the preferences?',[
 ['All three rise.',0,'The changes add up to 0, so they cannot all rise.'],['Only the one of action 2 rises, the others stay.',0,'The others fall, because their factor is −π.'],['The one of action 2 rises, the other two fall.',1,'Better than usual: the chosen action gains, the others lose.'],['The one of action 2 falls, the other two rise.',0,'That happens when the reward is below the baseline.']],
 'Sign of (R − b), times 1 − π for the chosen one and −π for the others.','$R-b>0$. The factor is positive for the chosen action and negative for the others.');
nm('p_free',[[.5,8,4],[.25,20,4],[.8,5,10]],(p,x,y)=>{const g=p*(1-p)*(x-y);return{
 q:`<p>Two actions with probabilities $${p}$ and $${r(1-p)}$ pay $${x}$ and $${y}$. The policy is softmax. What is the average gradient for $\\theta_1$, with any baseline?</p>`,a:g,
 w:[[p*(1-p)*x,'Action 2 contributes as well, with a minus sign.'],[(1-p)*x,'That is one sample. Weight it with its probability and add the other one.'],[p*x+(1-p)*y,'That is the average reward.']],
 h:'Probability × reward × gradient, added over both actions.',s:`<p>$${p}\\times${x}\\times${r(1-p)}+${r(1-p)}\\times${y}\\times(-${p})=${r(g)}$. A baseline adds $-b\\,(${r(p*(1-p))}-${r(p*(1-p))})=0$.</p>`}});
nm('p_vector',[[8,5,[2,-1],.01],[3,7,[3,4],.1],[6,0,[0,-5],.02]],(G,b,v,a)=>{const n=Math.hypot(...v),y=Math.abs(a*(G-b))*n;return{
 q:`<p>$G=${G}$, $b=${b}$, $\\nabla\\ln\\pi=(${v.join(',\\,')})$ and $\\alpha=${a}$. How long is the step vector? Give four decimals.</p>`,a:y,tol:.0006,
 w:[[y/10,'Check the decimal point.'],[a*G*n,'Subtract the baseline first.'],...(G<b?[[-y,'A length is never negative.']]:[]),[Math.abs(a*(G-b)*(v[0]+v[1])),'Use the root of the squares, not the sum.']],
 h:'|α (G − b)| × length of the gradient vector.',s:`<p>$${a}\\times${par(G-b)}=${r(a*(G-b))}$, and the vector has the length $${r(n,3)}$. Together: $${y.toFixed(4)}$.</p>`}});
nm('p_logistic',[[[1,0],[0,3],1,4,.5],[[0,0],[2,1],0,2,.1],[[0,0],[1,-1],1,-6,.1]],(th,x,a,G,al)=>{const z=th[0]*x[0]+th[1]*x[1],P=1/(1+Math.exp(-z)),y=z+al*G*(a-P)*(x[0]**2+x[1]**2);return{
 q:`<p>$\\theta=(${th.join(',')})$ and $x=(${x.join(',')})$. The agent takes action $${a}$, the return is $${G}$ and $\\alpha=${al}$. What is $\\theta^{\\top}x$ after the update?</p>`,a:y,
 w:[[z,'That is the value before the update.'],[z+al*G*(a-P),'The step contains x, and the product with x brings it in once more.'],[1/(1+Math.exp(-y)),'That is the new probability of action 1.']],
 h:'New θ = θ + α G (a − P) x. Then multiply by x.',s:`<p>$\\theta^{\\top}x=${z}$, so $P=0.5$. The change of $\\theta$ is $${r(al*G*(a-P))}\\times(${x.join(',')})$. So the product becomes $${r(al*G*(a-P))}\\times${x[0]**2+x[1]**2}=${r(y)}$.</p>`}});
mc('p_form','Why is $\\sum_a\\nabla\\pi(a\\mid s)$ always $0$?',[
 ['Because the optimal policy is deterministic',0,'It holds for every policy.'],['Because the probabilities of all actions add up to 1',1,'The gradient of a constant is 0.'],['Because the gradient of a logarithm is 0',0,'Single gradients are not 0.'],['Because the baseline removes it',0,'It is the other way round: this is why a baseline is allowed.']],
 'What is the sum of π over all actions?','$\\sum_a\\pi(a\\mid s)=1$ for every parameter. So its gradient is $0$, and any factor that does not depend on the action can be put in front.');
multi('p_why2','REINFORCE has not found the best policy. Which reasons are possible?',[
 ['It stopped in a local optimum.',1,''],['The policy class cannot express the best policy.',1,''],['It was stopped too early.',1,''],['It used a baseline that depends only on the state.',0,'Such a baseline does not change the average direction.'],['The step size grew with the reward.',1,'Then the average step is no longer the gradient.']],
 'What can go wrong in climbing a hill with noisy steps?','A baseline that depends on the state is harmless on average. The others can keep the policy away from the optimum.');
};
