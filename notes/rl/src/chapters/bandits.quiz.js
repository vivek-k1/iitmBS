// Questions for this chapter. Q: self-check at the end. I: questions inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
group('Estimating values');
num('Sample averages','incremental',[[3,4,8],[2,3,6],[5,4,0],[1,9,6]],(q,n,x)=>{const y=q+(x-q)/(n+1);return{
 q:`<p>An arm has been pulled $${n}$ times and its sample average is $${q}$. The next reward is $${x}$. What is the new estimate?</p>`,a:y,
 w:[[q+(x-q)/n,`You divided by ${n}. Count the current pull as well, so the step size is 1/${n+1}.`],[(q+x)/2,'You averaged the two numbers. The old estimate already stands for several rewards.'],[x,'That is the new reward. The old rewards still count.']],
 h:'The step size is one over the number of pulls, counting this one.',s:`<p>This is pull ${n+1}, so $${q}+\\tfrac1{${n+1}}(${x}-${q})=${r(y)}$.</p>`}});
num('Constant step size','constant',[[.1,3],[.2,2],[.4,2],[.3,2]],(a,k)=>{const y=a*(1-a)**k;return{
 q:`<p>An arm is updated with a constant step size of $${a}$. How much weight does the estimate give to the reward that came $${k}$ pulls before the latest one? Give three decimals.</p>`,a:y,tol:.0011,
 w:[[(1-a)**k,'You have the decay. Multiply by the step size too.'],[a*(1-a)**(k-1),`One factor is missing. That reward has been followed by ${k} later updates.`],[a*(1-a)**(k+1),'One factor too many. The latest reward has no decay at all.'],[a**k,'The weight shrinks by one minus the step size, not by the step size.']],
 h:'The latest reward has weight equal to the step size. Each later update multiplies an older weight by one minus the step size.',s:`<p>$${a}\\times(1-${a})^{${k}}=${f3(y)}$</p>`}});
Q.push({type:'mc',topic:'Drifting problems',link:'constant',vars:[{q:'<p>The true value of an arm changes slowly, and the arm has been pulled 1,000 times. Which step size follows it best?</p>',o:[
 ['One over the number of pulls',0,'The next reward would move the estimate by only a thousandth of the error, so it can hardly follow.'],
 ['A constant such as 0.1',1,'Recent rewards keep their influence, so the estimate follows the drift.'],
 ['One over the square of the number of pulls',0,'These steps shrink even faster, and they are too small to reach the true value even when nothing drifts.'],
 ['Zero, since the estimate is already good',0,'A zero step size stops learning, so the estimate falls behind as soon as the value moves.']],h:'How large is each step after 1,000 pulls?',s:'<p>With sample averages the step size is now $1/1000$. A constant step size never shrinks. It breaks the second convergence condition, and on a drifting problem that is what you want.</p>'}]});

group('Exploring');
num('Epsilon-greedy with ties','eps',[[[2,5,5,1],.1],[[3,3,1,0,2],.2],[[4,4,4,1],.3],[[0,7,2,7,1],.25]],(q,e)=>{const k=q.length,m=Math.max(...q),g=q.filter(x=>x===m).length,i=q.indexOf(m)+1,y=(1-e)/g+e/k;return{
 q:`<p>The estimates are $(${q.join(',\\,')})$. The agent is epsilon-greedy with $\\varepsilon=${e}$, ties are broken at random, and the random draw covers all arms. What is the probability of choosing arm $${i}$? Give three decimals.</p>`,a:y,tol:.0011,
 w:[[1-e+e/k,`That treats arm ${i} as the only greedy arm. ${g} arms tie, so they share the greedy part.`],[(1-e)/g,'You left out the random draw, which can also land on this arm.'],[e/k,'That is the probability for an arm that is not greedy.'],[1-e,'The tied arms share this, and the random draw adds a little to each.']],
 h:'Split the greedy part between the tied arms, then add this arm’s share of the random draw.',s:`<p>${g} arms tie at the top, so $\\dfrac{1-${e}}{${g}}+\\dfrac{${e}}{${k}}=${f3(y)}$.</p>`}});
{const traces=[[[1,-1],[2,1],[2,-2],[2,2],[3,0]],[[3,2],[3,-4],[1,1],[4,0],[1,3]],[[2,1],[1,0],[2,3],[4,-1],[2,-2]]];
 Q.push({type:'multi',topic:'Spotting exploration',link:'eps',vars:traces.map(tr=>{const S=[0,0,0,0],N=[0,0,0,0],q=()=>S.map((s,i)=>N[i]?s/N[i]:0);const ok=[],why=[];
  tr.forEach(([a,x])=>{const e=q(),m=Math.max(...e);ok.push(e[a-1]<m?1:0);why.push([`(${e.map(z=>r(z,2)).join(', ')})`.replace(/-/g,'−'),e.map((z,i)=>z===m?i+1:0).filter(Boolean).join(', '),a,e[a-1]<m?'definitely':'possibly']);S[a-1]+=x;N[a-1]++});
  return{q:`<p>Four arms, sample averages, all estimates start at $0$. The agent is epsilon-greedy. At which steps was the choice definitely random?</p>`+tbl(['Step','Arm','Reward'],tr.map(([a,x],i)=>[i+1,a,String(x).replace('-','−')])),
   o:tr.map((_,i)=>[`Step ${i+1}`,ok[i]]),h:'Write down the estimates just before each step. A choice is definitely random only if a different arm had a higher estimate.',s:tbl(['Step','Estimates before','Greedy arms','Chosen','Random?'],why.map((w,i)=>[i+1,...w]))}})})}
num('Softmax','softmax',[[3,1,1],[2,1,.5],[4,1,2],[1,0,2]],(x,y,t)=>{const p=1/(1+Math.exp(-(x-y)/t));return{
 q:`<p>Two arms have estimates $${x}$ and $${y}$. With softmax at temperature $${t}$, what is the probability of choosing the first arm? Give three decimals.</p>`,a:p,tol:.0011,
 w:[...(y?[[x/(x+y),'You used the estimates directly. Put them through the exponential first.']]:[]),...(t!==1?[[1/(1+Math.exp(-(x-y))),'You left out the temperature. Divide each estimate by it first.'],[1/(1+Math.exp(-(x-y)*t)),'You multiplied by the temperature. Divide by it.']]:[]),[1-p,'That is the second arm’s probability.'],[1,'That would be the greedy choice. Softmax leaves some probability for the other arm.']],
 h:'With two arms this is one over one plus e to the minus (difference ÷ temperature).',s:`<p>$\\dfrac{1}{1+e^{-(${x}-${y})/${t}}}=\\dfrac{1}{1+e^{-${r((x-y)/t)}}}=${f3(p)}$</p>`}});

group('Measuring success');
num('Regret','regret',[[[.7,.7,.4],[5,3,2]],[[.9,.6,.5],[6,3,1]],[[.2,.8,.5],[4,10,6]],[[.6,.3,.6],[7,5,8]]],(m,n)=>{const b=Math.max(...m),y=m.reduce((s,v,i)=>s+n[i]*(b-v),0),tot=m.reduce((s,v,i)=>s+n[i]*v,0),T=n.reduce((a,c)=>a+c);return{
 q:`<p>Three arms have true values $${m[0]}$, $${m[1]}$ and $${m[2]}$. They were pulled $${n[0]}$, $${n[1]}$ and $${n[2]}$ times. What is the expected regret?</p>`,a:y,
 w:[[tot,'That is the expected reward collected. Regret is how far it falls short of always playing the best arm.'],[T*b,'That is what the best arm alone would earn. Subtract what these pulls earn.'],[y/T,'That is the regret per pull. Add it up over all pulls.'],[m.reduce((s,v)=>s+b-v,0),'You added the gaps once each. Multiply each gap by its number of pulls.']],
 h:'For each arm, multiply its number of pulls by its gap to the best true value.',s:`<p>The best true value is $${b}$, so the regret is $${m.map((v,i)=>`${n[i]}(${r(b-v)})`).join('+')}=${r(y)}$.</p>`}});
Q.push({type:'mc',topic:'PAC guarantee',link:'pac',vars:[{q:'<p>A PAC method runs with tolerance $0.1$ and failure probability $0.05$. It returns an arm with true value $0.72$. The best arm has true value $0.80$. What can you say?</p>',o:[
 ['It failed, because it did not return the best arm.',0,'PAC never promises the best arm, only one close enough to it.'],
 ['This run succeeded, because the arm is within the tolerance.',1,'The arm is 0.08 below the best, and up to 0.1 is allowed.'],
 ['It failed, because 0.08 is more than 0.05.',0,'The 0.05 is a probability of failure, not a distance between values.'],
 ['It had low regret.',0,'PAC says nothing about the reward lost while sampling.']],h:'Which of the two numbers is a distance, and which is a probability?',s:'<p>The arm needs a true value above $0.80-0.1=0.70$, and $0.72$ is. Over many runs, at most $5\\%$ may miss this mark.</p>'}]});

group('Better methods');
{const L=(t,n,c)=>c*Math.sqrt(Math.log(t)/n);
 Q.push({type:'mc',topic:'Upper confidence bounds',link:'ucb',vars:[[[.6,.4,.5],[16,4,30],1],[[1.2,1,.3],[10,8,2],1],[[2.0,1.7,1.1],[12,5,3],1],[[.9,.8,.2],[20,18,12],2]].map(([q,n,c])=>{const t=n.reduce((a,b)=>a+b),b=n.map(x=>L(t,x,c)),s=q.map((x,i)=>x+b[i]),k=s.indexOf(Math.max(...s)),g=q.indexOf(Math.max(...q)),u=b.indexOf(Math.max(...b));
  return{q:`<p>After $${t}$ plays, which arm does the upper-confidence rule with $c=${c}$ choose?</p>`+tbl(['Arm','Estimate','Pulls'],q.map((x,i)=>[i+1,x,n[i]])),
   o:q.map((_,i)=>[`Arm ${i+1}`,i===k?1:0,i===k?(k===g?'Its estimate is high enough to win even though its bonus is smaller.':'Its bonus more than makes up for the lower estimate.'):i===g?'It has the highest estimate, so greedy would choose it. Add the bonuses before you compare.':i===u?'It has the largest bonus, but its estimate is too low for that to be enough.':'Work out estimate plus bonus for every arm and compare.']),
   h:`The bonus is c × √(ln t ÷ pulls), and here ln ${t} = ${Math.log(t).toFixed(3)}.`,s:tbl(['Arm','Estimate','Bonus','Score'],q.map((x,i)=>[i+1,x,f3(b[i]),f3(s[i])]))+`<p>Arm ${k+1} has the highest score.</p>`}})})}
num('Value of context','context',[[10,20,90,80,.7],[4,8,9,2,.5],[30,10,20,60,.6],[1,5,6,2,.25]],(a,b,c,d,p)=>{const q=+(1-p).toFixed(2),x=p*a+q*c,y=p*b+q*d,z=p*Math.max(a,b)+q*Math.max(c,d),m=Math.max(x,y);return{
 q:`<p>Two actions are worth $${a}$ and $${b}$ in case A, and $${c}$ and $${d}$ in case B. Case A occurs with probability $${p}$. How much more per step does an agent earn if it can see the case?</p>`,a:z-m,
 w:[[z,'That is what it earns when it sees the case. Subtract the best it can do without seeing it.'],[m,'That is the best it can do without seeing the case. Compare it with choosing the best action in each case.'],[z-Math.min(x,y),'You compared with the worse fixed action. Without context it would still pick the better one.']],
 h:'Find the best single action first. Then find the average when the best action is chosen in each case.',s:`<p>Always action 1: $${r(x)}$. Always action 2: $${r(y)}$. The best action in each case: $${p}\\times${Math.max(a,b)}+${q}\\times${Math.max(c,d)}=${r(z)}$. The difference is $${r(z)}-${r(m)}=${r(z-m)}$.</p>`}});


// ---- in the text
nm('bandit',[[.7,.8],[.9,.5],[.6,.75]],(p,c)=>({
 q:`<p>A worn-out machine works in only $${Math.round(c*100)}\\%$ of rounds. When it works, it pays $1$ with probability $${p}$ and $0$ otherwise. When it does not work, it pays $0$. What is the true value of this arm?</p>`,a:p*c,
 w:[[p,'That is its value in the rounds when it works.'],[c,'That is how often it works, not what it pays.'],[(p+c)/2,'Multiply the two probabilities. Do not average them.']],
 h:'Average over the two cases: working and not working.',s:`<p>$${c}\\times${p}+${r(1-c)}\\times0=${r(p*c)}$. The true value is an average over everything that can happen when you pull the arm.</p>`}));
nm('incremental',[[3,2,3],[2,2,3],[4,1.5,2]],(n,q,m)=>{const x=m*(n+1)-n*q;return{
 q:`<p>Arm A has a sample average of $${q}$ from $${n}$ pulls. Arm B has an average of $${m}$. Arm A is pulled once more. Which reward would bring arm A exactly level with arm B?</p>`,a:x,
 w:[[m,`A reward of ${m} pulls the average towards ${m} but does not reach it.`],[m*n-n*q,'Count the new pull as well when you divide.'],[m+(m-q),'The old average stands for several rewards, so it takes more than that.']],
 h:'Write the new average as a sum of rewards over the new number of pulls.',s:`<p>We need $\\dfrac{${r(n*q)}+x}{${n+1}}=${m}$, so $x=${r(m*(n+1))}-${r(n*q)}=${r(x)}$. Any larger reward puts arm A ahead.</p>`}});
nm('initial',[[.1,10],[.2,5],[.5,4]],(a,n)=>{const y=(1-a)**n;return{
 q:`<p>With a constant step size of $${a}$, how much weight does the starting estimate still have after $${n}$ rewards? Give three decimals.</p>`,a:y,tol:.0011,
 w:[[0,'That is true for sample averages. With a constant step size some of it always remains.'],[a*y,'That form is for a reward. The starting estimate was never multiplied by the step size.'],[1-y,'That is the weight of all the rewards together.'],[(1-a)**(n-1),'One factor is missing. Every reward shrinks the old weight once.']],
 h:'Each update multiplies the old estimate by one minus the step size.',s:`<p>$(1-${a})^{${n}}=${f3(y)}$</p>`}});
mc('greedy','Rewards are 0 or 1 and both estimates start at 0. Arm 1 was pulled once and paid 0. Arm 2 has paid 1 once. Can a greedy agent with sample averages ever return to arm 1?',[
 ['Yes, once arm 2 has paid 0 often enough.',0,'The average of arm 2 shrinks, but one success keeps it above 0 for ever.'],
 ['No, because the estimate of arm 2 always stays above 0.',1,'It can get small, but never as small as the frozen 0 of arm 1.'],
 ['Yes, at the next tie.',0,'A tie would need the estimate of arm 2 to be exactly 0.'],
 ['No, because arm 1 is the worse arm.',0,'We do not know that. A single pull says very little.']],
 'What is the smallest value the average of arm 2 can take?','After $n$ pulls the average of arm 2 is at least $1/n$, which is positive. Arm 1 stays at $0$ because it is never pulled again.');
{const pulls=[[[1,2],[2,1],[3,4],[3,2],[2,2],[1,2]],[[1,3],[2,0],[3,1],[2,4],[1,1],[3,5]]];
nm('eps',[[pulls[0],.3,3],[pulls[0],.3,1],[pulls[1],.15,3]],(P,e,i)=>{const S=[0,0,0],N=[0,0,0];P.forEach(([a,x])=>{S[a-1]+=x;N[a-1]++});const q=S.map((x,j)=>x/N[j]),m=Math.max(...q),g=q[i-1]===m,y=g?1-e+e/3:e/3;return{
 q:`<p>Three arms, sample averages, $\\varepsilon=${e}$, and the random draw covers all arms. These six pulls have been made. What is the probability of choosing arm $${i}$ next?</p>`+tbl(['Pull',...P.map((_,j)=>j+1)],[['Arm',...P.map(x=>x[0])],['Reward',...P.map(x=>x[1])]]),a:y,
 w:g?[[1-e,'Add the chance that the random draw lands on this arm.'],[e/3,'This arm has the highest average, so it also gets the greedy part.'],[1/3,'The arms are not equally likely once the estimates differ.']]:[[e,'The random draw is shared by all three arms.'],[e/2,'The random draw covers the greedy arm too, so divide by three.'],[1-e+e/3,'That is for the greedy arm. Work out the averages again.'],[0,'It is not greedy, but the random draw can still land on it.']],
 h:'Work out the three averages first. Is this arm the greedy one?',s:`<p>The averages are $${q.map(x=>r(x)).join(',\\ ')}$. Arm $${i}$ is ${g?'the greedy arm':'not greedy'}, so its probability is $${g?`1-${e}+${e}/3`:`${e}/3`}=${r(y)}$.</p>`}});}
nm('fault',[[[.9,.5,.4],.1],[[.8,.2,.5],.2],[[.6,.3,.3,.4],.25]],(p,e)=>{const b=Math.max(...p),m=p.reduce((a,x)=>a+x)/p.length,y=(1-e)*b+e*m;return{
 q:`<p>${p.length===3?'Three':'Four'} arms have true values $${p.join(',\\ ')}$. A faulty wire interferes: with probability $${e}$ it ignores your choice and pulls an arm at random, from all of them. You always choose the best arm. What is your average reward?</p>`,a:y,
 w:[[b,'That ignores the fault.'],[(1-e)*b,'The faulty pulls still pay something.'],[m,'That would be the average if the wire failed every time.'],[(1-e)*m+e*b,'You swapped the two cases.']],
 h:'Average over two cases: the wire works, or it picks a random arm.',s:`<p>$(1-${e})\\times${b}+${e}\\times${r(m)}=${r(y)}$. This is the same calculation as for an epsilon-greedy agent that knows the best arm.</p>`}});
nm('softmax',[[[2,1,8],2],[[3,1,6],1],[[5,4,1],3]],(w,i)=>{const T=w.reduce((a,x)=>a+x),y=w[i-1]/T,L=x=>x===1?'0':`\\ln ${x}`;return{
 q:`<p>Three arms have estimates $${w.map(L).join(',\\ ')}$. With softmax at temperature $1$, what is the probability of choosing arm $${i}$? Give three decimals.</p>`,a:y,tol:.0011,
 w:[[1/3,'The arms are equally likely only when the estimates are equal.'],[Math.log(w[i-1])/w.reduce((a,x)=>a+Math.log(x),0),'You used the estimates directly. Put them through the exponential first.'],[w[i-1]/(T-w[i-1]),'Divide by the sum over all arms, this one included.']],
 h:'The exponential undoes the logarithm, so you need no calculator for the weights.',s:`<p>The weights are $${w.join(',\\ ')}$, and they add up to $${T}$. The probability is $${w[i-1]}/${T}=${f3(y)}$.</p>`}});
multi('softmax','Which are good reasons to prefer softmax to epsilon-greedy?',[
 ['Clearly bad arms are tried less often.',1],['It needs no tuning, and you can cool it as fast as you like.',0],['It separates arms whose estimates are close to the top.',1],['It never explores.',0]],
 'Which of these would the demo above confirm?','Softmax gives probability according to the estimates, so bad arms get little and close rivals are told apart. It still needs a careful cooling schedule: cooled too fast, it freezes onto whichever arm looks best at that moment.');
mc('optimistic','An agent uses optimistic starting values and acts greedily. After 5,000 steps the best arm changes. What happens?',[
 ['It notices soon, because optimism keeps it exploring.',0,'The optimism was used up long ago, in the first pulls of each arm.'],
 ['It probably keeps playing its old favourite.',1,'Nothing pushes it to try the other arms any more.'],
 ['It starts again from the optimistic values.',0,'Starting values are used once, at the start.'],
 ['It plays all arms equally from then on.',0,'It is greedy, so it plays the arm with the highest estimate.']],
 'When does the push to explore end?','Optimism drives exploration only at the beginning. For a changing task you need exploration that continues, such as a small $\\varepsilon$.');
nm('testbed',[[4,2,.2],[10,3,.1],[5,2,.25]],(k,m,e)=>{const y=1-e+e*m/k;return{
 q:`<p>A bandit has $${k}$ arms, and $${m}$ of them share the highest true value. An epsilon-greedy agent with $\\varepsilon=${e}$ has learned the values perfectly. How often does it play a best arm?</p>`,a:y,
 w:[[1-e,'The random draw also lands on a best arm some of the time.'],[1-e+e/k,`The random draw can land on any of the ${m} best arms, not just one.`],[1,'It keeps exploring, so some pulls still go to worse arms.'],[e*m/k,'Add the greedy part.']],
 h:'Greedy steps always hit a best arm. How often does a random step?',s:`<p>$1-${e}+${e}\\times\\tfrac{${m}}{${k}}=${r(y)}$</p>`}});
mc('regret','Why does epsilon-greedy with a fixed $\\varepsilon$ end up with more regret than UCB1 when the true values do not change?',[
 ['It never finds the best arm.',0,'It does find it, since every arm is tried again and again.'],
 ['It goes on playing worse arms at a constant rate.',1,'A constant loss per step adds up to a straight line. UCB1 tries worse arms less and less often.'],
 ['UCB1 never plays a worse arm.',0,'It does, but only about as often as the logarithm of the number of plays.'],
 ['Its estimates do not converge.',0,'They do converge. Knowing the values does not stop it from exploring.']],
 'What does each method do after it has learned the values?','With fixed $\\varepsilon$, each step has the same chance of a wasted pull, so regret grows in proportion to $T$. For UCB1 it grows like $\\ln T$.');
multi('pac','An algorithm guarantees tolerance 0.1 and failure probability 0.05. Which statements follow?',[
 ['With probability at least 0.95, the arm it returns is within 0.1 of the best.',1],['With probability exactly 0.95, it returns the best arm.',0],['In some runs it may return an arm that is more than 0.1 below the best.',1],['It loses little reward while sampling.',0]],
 'The guarantee is an inequality about the arm returned at the end.','PAC gives a lower limit on the success probability, not an exact value. Failure is allowed in up to $5\\%$ of runs, and nothing is promised about the sampling phase.');
mc('ucb','Which score has the shape of an upper confidence bound?',[
 ['$Q_t(a)+c\\,\\sqrt{N_t(a)/\\ln t}$',0,'This bonus grows with every pull, so the agent would favour the arms it knows best.'],
 ['$Q_t(a)+c\\,\\ln t/N_t(a)$',0,'The parts are in the right places, but the square root is missing. Uncertainty shrinks like one over the square root of the number of pulls.'],
 ['$Q_t(a)+c\\,\\sqrt{\\ln N_t(a)/t}$',0,'This bonus dies out for every arm as time passes, even for one that is hardly ever tried.'],
 ['$Q_t(a)+c\\,\\sqrt{\\ln t/N_t(a)}$',1,'Few pulls give a large bonus, and waiting makes it grow slowly.']],
 'The bonus must shrink when the arm is pulled and grow when it is ignored.','Time goes on top, inside the logarithm. Pulls go below. The square root covers both.');
mc('ucb','There are 10,000 arms and a budget of 10,000 pulls. Half the arms are good. Why does UCB1 do badly here?',[
 ['Its constant is too small.',0,'The constant plays no part yet. Look at what UCB1 does first.'],
 ['It spends the whole budget trying each arm once.',1,'Untried arms always come first, so it never gets to use what it has learned.'],
 ['It locks onto the first arm.',0,'Greedy does that. UCB1 insists on every untried arm.'],
 ['Its bonus is random.',0,'UCB1 uses no random numbers in choosing.']],
 'What does UCB1 do with an arm that was never tried?','About half of those pulls go to bad arms. Epsilon-greedy finds a good arm within a few tries and then stays with good arms most of the time.');
nm('thompson',[[3,1],[2,6],[7,2]],(s,f)=>({
 q:`<p>An arm that pays $0$ or $1$ starts with the belief $\\text{Beta}(1,1)$. It then pays $1$ in $${s}$ pulls and $0$ in $${f}$. The mean of $\\text{Beta}(\\alpha,\\beta)$ is $\\alpha/(\\alpha+\\beta)$. What is the mean of the new belief?</p>`,a:(s+1)/(s+f+2),
 w:[[s/(s+f),'That is the sample average. The starting belief counts as one success and one failure.'],[(f+1)/(s+f+2),'You swapped the two counts. Successes raise the first parameter.']],
 h:'Add the successes to the first parameter and the failures to the second.',s:`<p>The belief is now $\\text{Beta}(${s+1},${f+1})$, with mean $${s+1}/${s+f+2}=${f3((s+1)/(s+f+2))}$.</p>`}));
nm('median',[[16],[5],[12]],k=>{const c=[k];while(c[c.length-1]>1)c.push(Math.ceil(c[c.length-1]/2));return{
 q:`<p>Median elimination starts with $${k}$ arms and keeps the better half after each round, rounded up. How many rounds does it need?</p>`,a:c.length-1,
 w:[[k-1,'That would be removing one arm per round. It removes half of them.'],[k/2,'Half the arms go in the first round alone. Keep halving.'],[c.length,'Count the rounds, not the numbers of arms you pass through.']],
 h:'Write down the number of arms left after each round until one remains.',s:`<p>$${c.join('\\to')}$, which takes $${c.length-1}$ rounds.</p>`}});
mc('linucb','What does LinUCB do with the context features?',[
 ['It uses them to predict each arm’s reward and how uncertain that prediction is.',1,'The features appear in both terms of the score.'],
 ['It uses them to pick an arm at random.',0,'The choice is not random. It takes the highest score.'],
 ['It ignores them after the first round.',0,'Every decision depends on the context that has just arrived.'],
 ['It keeps a separate bandit for every reader.',0,'That is what features avoid. Similar readers share what was learned.']],
 'Look for $x_t$ in the formula.','The first term, $\\hat\\theta_a^{\\top}x_t$, is the predicted reward. The second, $\\sqrt{x_t^{\\top}A_a^{-1}x_t}$, measures how unfamiliar this context is for the arm.');

// real cases and interview
mc('lesson',"Why did the recorded stories have to be chosen at random?",[["So that readers were not bored",0,"It was about the test, not about the readers."],["Otherwise the records would favour the stories that the old method liked",1,"Then a new method could not be judged fairly."],["Because bandits always choose at random",0,"LinUCB uses no random numbers at all."],["To get more clicks",0,"Random stories get fewer clicks. That is the price."]],"What would the records look like if an old method had chosen?","An old method shows some stories to some readers only. Then the clicks reflect its taste. A random choice treats all stories alike, so matching records are a fair sample.");
mc('first',"“How would you choose between ten versions of a banner?” Which beginning is strongest?",[["“I would use Thompson sampling, because it is the best bandit method.”",0,"A method before the question is clear. And no method is best everywhere."],["“First I would ask what counts as success, how many visitors there are and how long the banner will run.”",1,"These three decide between a test and a bandit."],["“I would show all ten equally often for ever.”",0,"Then you never use what you have learned."],["“I would let the design team decide.”",0,"That avoids the question."]],"What do you need to know before you choose a method?","With many visitors and a long life, a clean test is worth it. With little time and many versions, a bandit wastes fewer visitors.");
};
