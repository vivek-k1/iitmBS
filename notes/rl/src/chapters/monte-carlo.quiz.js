// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),par=x=>x<0?`(${r(x)})`:r(x),avg=L=>L.reduce((a,b)=>a+b)/L.length;
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});
// an episode is a list of [state, reward]; returns after every visit to state x, in order
const rets=(E,x,g)=>{let G=0;const o=[];for(let i=E.length-1;i>=0;i--){G=E[i][1]+g*G;if(E[i][0]===x)o.unshift(G)}return o};
const show=D=>tbl(['Episode','What happened'],D.map((E,i)=>[i+1,E.map(([s,w])=>`${s} <span class="nb">(reward ${m0(w)})</span>`).join(', ')+', end']));

group('Estimating values');
const D=[[[['B',-1],['B',2]],[['A',2],['B',3],['A',1]],[['B',4]]],[[['A',1],['B',2],['B',3]],[['B',6]]],[[['B',0],['A',4],['B',2]],[['A',1]],[['B',10]]]];
num('First visit','visits',D.map(x=>[x]),L=>{const R=L.map(E=>rets(E,'B',1)).filter(z=>z.length),f=R.map(z=>z[0]),e=R.flat();return{
 q:`<p>You observe these episodes. There is no discount. What is the first-visit estimate for state B?</p>`+show(L),a:avg(f),
 w:[[avg(e),'That is the every-visit estimate. Use one return per episode.'],[avg(L.map(E=>(E.find(z=>z[0]==='B')||[0,0])[1])),'You averaged the next rewards. Use the whole return, up to the end of the episode.'],[f.reduce((a,b)=>a+b)/L.length,'Leave out episodes that never visit B.']],
 h:'In each episode, add up everything from the first B to the end.',s:`<p>The first-visit returns are $${f.join(',\\ ')}$. Their average is $${r(avg(f))}$.</p>`}});
const F=[[[['A',4],['B',2],['A',6],['C',6]],[['A',3],['C',8]],[['A',7],['C',6]]],[[['A',0],['A',10]],[['A',5],['B',10]]],[[['A',1],['B',1],['A',1]],[['B',2],['A',4]]]],Gm=[.9,.5,.5];
num('Every visit with a discount','visits',F.map((x,i)=>[x,Gm[i]]),(L,g)=>{const R=L.map(E=>rets(E,'A',g)).filter(z=>z.length),e=R.flat(),f=R.map(z=>z[0]),u=L.map(E=>rets(E,'A',1)).flat();return{
 q:`<p>With $\\gamma=${g}$, what is the every-visit estimate for state A?</p>`+show(L),a:avg(e),
 w:[[avg(f),'That is the first-visit estimate. Use the later visits too.'],[avg(u),'You left out the discount.'],[e.reduce((a,b)=>a+b)/L.length,'Divide by the number of visits, not by the number of episodes.']],
 h:'Walk back through each episode, carrying the return.',s:`<p>The returns after the visits to A are $${e.map(x=>r(x)).join(',\\ ')}$. Their average is $${r(avg(e))}$.</p>`}});
mcq('When it cannot be used','incremental','For which task is Monte Carlo not suitable as it stands?',[
 ['Playing chess against a program',0,'Games end, so every return is known.'],
 ['Keeping the temperature of a machine right, day and night, without end',1,'There is never an end at which the return is known.'],
 ['Finding the way out of a maze',0,'Each trip ends at the exit.'],
 ['A card game whose probabilities nobody knows',0,'That is where it shines: it needs only episodes.']],
 'What must be known before the update can be made?','Monte Carlo needs complete returns, so episodes have to end. Temporal-difference learning does not have this problem.');
num('Constant step size','incremental',[[0,.5,[4,8]],[10,.1,[20,0]],[2,.2,[7,2]]],(V,a,L)=>{const x=V+a*(L[0]-V),y=x+a*(L[1]-x);return{
 q:`<p>The estimate for a state is $${V}$. The next two returns are $${L[0]}$ and $${L[1]}$. With a constant step size of $${a}$, what is the estimate after both updates?</p>`,a:y,
 w:[[x,'That is after the first return.'],[avg(L),'That is the plain average. A constant step size keeps part of the old estimate.'],[V+a*(L[1]-V),'The second update starts from the result of the first.']],
 h:'Do the two updates one after the other.',s:`<p>First $${V}+${a}\\,(${L[0]}-${V})=${r(x)}$, then $${r(x)}+${a}\\,(${L[1]}-${r(x)})=${r(y)}$.</p>`}});

group('Finding a policy');
mcq('Exploring starts','starts','What do exploring starts guarantee?',[
 ['Every pair of state and action is tried again and again.',1,'So even actions the policy never takes get a return.'],
 ['Every episode ends quickly.',0,'The length of an episode does not depend on that.'],
 ['The policy itself becomes random.',0,'The policy can stay deterministic. Only the first step is random.'],
 ['The starting state is always the same.',0,'It is the opposite: it is drawn at random.']],
 'Which step of the episode is random?','The first state and action are random, and after that the policy is followed. Every pair is then sampled for as long as learning goes on.');
mcq('What epsilon-greedy control finds','soft','With a fixed epsilon, which policy does Monte Carlo control move towards?',[
 ['The optimal policy',0,'It has to keep exploring, and the optimal policy need not.'],
 ['The best among the policies that explore this much',1,'Improvement works, but only within this group.'],
 ['The random policy',0,'It takes the best-looking action most of the time.'],
 ['The greedy policy for state values',0,'It uses action values, because it has no model.']],
 'Which policies can it reach at all?','Being epsilon-greedy never makes an epsilon-soft policy worse, so it climbs to the best epsilon-soft policy. To reach the optimal one, epsilon has to shrink.');
mcq('Learning order','loop','Why may Monte Carlo control improve the policy after a single episode?',[
 ['Because one episode gives the exact values.',0,'One episode gives one noisy sample for each visited pair.'],
 ['Because the model corrects the errors.',0,'There is no model.'],
 ['Because the values do not have to be exact for the policy to get better.',1,'Evaluation and improvement can be mixed in any proportion.'],
 ['Because the policy never changes.',0,'It changes whenever the best-looking action changes.']],
 'Think of value iteration.','This is generalised policy iteration: a little evaluation, a little improvement, again and again.');

group('Compared with other methods');
multiq('Sampling and bootstrapping','backups','Which statements are true?',[
 ['Monte Carlo samples and does not bootstrap.',1],['Dynamic programming bootstraps and does not sample.',1],['Temporal-difference learning does both.',1],['Monte Carlo needs the transition probabilities.',0]],
 'Ask two questions: one outcome or all? And does the update use another estimate?','Monte Carlo uses complete sampled returns. Dynamic programming averages over all outcomes and uses the values of the next states. Temporal-difference learning samples one step and uses the next value.');
mcq('Independent estimates','tradeoff','You care about the value of a single state in a huge game. What makes Monte Carlo attractive?',[
 ['It needs fewer steps per episode.',0,'It has to play every episode to its end.'],
 ['You can start every episode there and ignore all other states.',1,'The estimate does not depend on the values of other states.'],
 ['Its returns do not vary.',0,'They can vary a lot. That is its main weakness.'],
 ['It uses the values of the next states.',0,'That would be bootstrapping, which it does not do.']],
 'What does the update for one state depend on?','Without bootstrapping, each state is estimated on its own. Dynamic programming would have to work out the values of the other states too.');

// ---- in the text
nm('sample',[[[4,0,0,0]],[[10,2,6]],[[-1,3,-1,5,4]]],L=>({
 q:`<p>You start in the same state again and again and follow the same policy. The returns are $${L.join(',\\ ')}$. What is the Monte Carlo estimate of its value?</p>`,a:avg(L),
 w:[[L.reduce((a,b)=>a+b),'Take the average, not the sum.'],[Math.max(...L),'The value is an average over what happens, not the best case.'],[L[L.length-1],'That is only the last return.']],
 h:'The value is an expected return.',s:`<p>$${L.map(par).join('+')}=${L.reduce((a,b)=>a+b)}$, divided by $${L.length}$ gives $${r(avg(L))}$. You did not need to know a single probability.</p>`}));
nm('returns',[[[2,0,6],.5],[[-1,-1,10],.9],[[1,4,2],.5]],(L,g)=>{const b=L[1]+g*L[2],a=L[0]+g*b;return{
 q:`<p>An episode passes through A, B and C and then ends. The rewards after them are $${L.join(',\\ ')}$, and $\\gamma=${g}$. Which return does this episode add for state B?</p>`,a:b,
 w:[[a,'That is the return for A. The reward after A comes before B.'],[L[1]+L[2],'You forgot the discount.'],[L[1],'That is only the next reward. Go on to the end of the episode.'],[L[2],'That is the return for C.']],
 h:'Start at the end: C, then B.',s:`<p>For C the return is $${L[2]}$. For B it is $${L[1]}+${g}\\times${L[2]}=${r(b)}$. For A it is $${L[0]}+${g}\\times${r(b)}=${r(a)}$.</p>`}});
nm('visits',[[[[['s',1],['s',1]],[['s',5]]]],[[[['s',2],['s',4]],[['s',3]],[['s',6]]]],[[[['s',1],['s',1],['s',1]],[['s',2]]]]],L=>{const R=L.map(E=>rets(E,'s',1)),e=R.flat(),f=R.map(z=>z[0]);return{
 q:`<p>There is no discount. What is the every-visit estimate for state s?</p>`+show(L),a:avg(e),
 w:[[avg(f),'That is the first-visit estimate.'],[e.reduce((a,b)=>a+b)/L.length,'Divide by the number of visits, not the number of episodes.'],[avg(L.flat().map(z=>z[1])),'You averaged the rewards. Average the returns.']],
 h:'List the return after every visit, then average.',s:`<p>The returns are $${e.join(',\\ ')}$, so the estimate is $${r(avg(e))}$. First-visit would use only $${f.join(',\\ ')}$ and give $${r(avg(f))}$.</p>`}});
mc('which','With a single episode per estimate, first-visit is right on average and every-visit is not. Why can every-visit still have the smaller typical error?',[
 ['Because it becomes unbiased after many tries.',0,'More tries do not remove the bias. More episodes per estimate do.'],
 ['Because its estimates vary less from try to try.',1,'The error has two parts: being off on average, and varying.'],
 ['Because it uses the model.',0,'Neither of them does.'],
 ['Because it ignores long episodes.',0,'It uses them, together with their later visits.']],
 'What makes up the error of a single estimate?','An estimate that is a little too low every time can be closer to the truth than one that is right on average but swings widely.');
nm('incremental',[[4,3,8],[10,9,0],[2,1,5]],(V,n,G)=>({
 q:`<p>A state has had $${n}$ return${n>1?'s':''} so far, with an average of $${V}$. The next return is $${G}$. What is the new average?</p>`,a:V+(G-V)/(n+1),
 w:[[(V+G)/2,'The old average stands for several returns, so it weighs more.'],[V+(G-V)/n,'Count the new return as well.'],[G,'One return does not replace all the earlier ones.']],
 h:'The step size is one over the number of returns, including the new one.',s:`<p>$${V}+\\tfrac1{${n+1}}(${G}-${V})=${r(V+(G-V)/(n+1))}$</p>`}));
mc('whyq','You have exact state values, but no model. Why is that not enough to act well?',[
 ['State values ignore later rewards.',0,'They include all of them.'],
 ['You do not know which action leads to which state.',1,'So you cannot tell which action reaches the good states.'],
 ['State values change with every step.',0,'For a fixed policy they do not change.'],
 ['There are too many states.',0,'That may be a problem too, but not the one here.']],
 'What do you need for a look one step ahead?','Choosing the best action from $v$ takes $p(s\',r\\mid s,a)$. Action values already contain that step, so you can compare them directly.');
nm('soft',[[.2,4],[.1,5],[.4,2]],(e,k)=>({
 q:`<p>A state has $${k}$ actions and the policy is epsilon-greedy with $\\varepsilon=${e}$. One action looks best. What is the probability of taking it?</p>`,a:1-e+e/k,
 w:[[1-e,'When it explores, it can also pick the best action by chance.'],[e/k,'That is the probability of each of the other actions.'],[1-e/k,'All the other actions get a share, not only one.']],
 h:'It is taken on purpose, and sometimes by chance.',s:`<p>$1-${e}+${e}/${k}=${r(1-e+e/k)}$. Every other action gets $${e}/${k}=${r(e/k)}$.</p>`}));
mc('learncliff','No move slips in this grid. Why does the agent with $\\varepsilon=0.2$ still learn to stay away from the edge?',[
 ['It has not found the shorter path.',0,'It walks there often enough while exploring.'],
 ['Its own random moves sometimes take it over the edge.',1,'The returns it averages include those falls.'],
 ['The reward along the edge is lower.',0,'Every ordinary move pays −1, wherever it is.'],
 ['The discount makes long paths better.',0,'It does the opposite: it makes a late goal worth less.']],
 'Which returns does it average for the cells at the edge?','It learns the values of the policy it follows, exploration included. For that policy the edge is dangerous. An agent that never explores could walk there safely.');
mc('backups','What does Monte Carlo use in place of the values of the next states?',[
 ['The rewards that really followed, up to the end of the episode',1,'That is why it has to wait for the end.'],
 ['The average over all possible next states',0,'That is what dynamic programming does, with the model.'],
 ['The immediate reward only',0,'That would ignore the future.'],
 ['The value of the best action',0,'That would be a guess again, which is bootstrapping.']],
 'Is there a guess in the update?','The return contains no estimate at all, only rewards that were received. So wrong values elsewhere do no harm.');

// real cases and interview
mc('lesson',"Ulam lays out 100 games and wins 30. How sure can he be that the chance is about 30 %?",[["Completely, 100 games are enough",0,"Another 100 games would give a different number."],["Within about 9 points either way, with 95 % confidence",1,"Two standard errors: twice the root of 0.3 times 0.7 divided by 100."],["Not at all, chance tells us nothing",0,"It does, and the error can even be estimated."],["Within 1 point",0,"For that he would need about 8,000 games."]],"The standard error is the root of p(1 − p)/n.","$\\sqrt{0.3\\times0.7/100}\\approx0.046$, so two standard errors are about 9 points. The error shrinks with the root of the number of games: ten times more exact takes a hundred times as many.");
mc('first',"“How would you estimate the value of a state without a model?” Which beginning is strongest?",[["“I would use a neural network.”",0,"What would it learn from? That is the question."],["“I would play many episodes from there and average the returns.”",1,"Simple, correct, and a good start for everything else."],["“That is impossible without a model.”",0,"It is possible, and this is what the chapter is about."],["“I would ask an expert.”",0,"The expert would have to guess as well."]],"What is a value?","A value is an average return. So sample returns and average them. After that you can talk about noise, long episodes and TD learning.");
// worked problems: the same kind with a twist
{const E=[[['A',2],['B',1],['A',3]],[['B',4],['A',1]],[['A',0],['A',2],['B',1]]];
const ret=(e,i)=>e.slice(i).reduce((s,x)=>s+x[1],0);
nm('p_visit',[['A',0],['A',1],['B',0]],(S,first)=>{const L=E.flatMap(e=>{const I=e.map((x,i)=>x[0]===S?i:-1).filter(i=>i>=0);return(first?I.slice(0,1):I).map(i=>ret(e,i))}),y=L.reduce((a,b)=>a+b)/L.length,M=E.flatMap(e=>{const I=e.map((x,i)=>x[0]===S?i:-1).filter(i=>i>=0);return(first?I:I.slice(0,1)).map(i=>ret(e,i))}),z=M.reduce((a,b)=>a+b)/M.length,R=E.flat().filter(x=>x[0]===S).map(x=>x[1]);return{
 q:`<p>Three episodes: A, 2, B, 1, A, 3. Then B, 4, A, 1. Then A, 0, A, 2, B, 1. There is no discount. What is $V(${S})$ with ${first?'first visits':'every visit'}?</p>`,a:y,
 w:[[z,first?'That uses every visit.':'That uses first visits only.'],[R.reduce((a,b)=>a+b)/R.length,'You averaged the rewards. Add everything up to the end of the episode.'],[L.reduce((a,b)=>a+b)/3,'Divide by the number of returns, not by the number of episodes.']],
 h:'Write down the return for each visit that counts.',s:`<p>The returns are $${L.join(',\\ ')}$, and their average is $${r(y)}$.</p>`}});}
nm('p_discount',[[[5,0,4],.5,1],[[2,3,10],.9,2],[[1,1,1,16],.5,1]],(R,g,k)=>{let G=0;const L=R.map(()=>0);for(let i=R.length-1;i>=0;i--)L[i]=G=R[i]+g*G;const y=(L[0]+L[k])/2;return{
 q:`<p>One episode has the rewards $${R.join(',\\ ')}$, and $\\gamma=${g}$. State S was visited at the start and again just before reward number $${k+1}$. What is the every-visit estimate?</p>`,a:y,
 w:[[L[0],'That is the first-visit estimate.'],[L[k],'That is the return of the second visit only.'],[L[0]+L[k],'Take the average of the two returns.']],
 h:'Work from the back. Each return is the reward plus the discounted next return.',s:`<p>From the back the returns are $${L.map(x=>r(x)).reverse().join(',\\ ')}$. The two visits have $${r(L[0])}$ and $${r(L[k])}$, so the estimate is $${r(y)}$.</p>`}});
nm('p_ten',[[4,1],[6,2],[9,1]],(n,c)=>{const y=c*(n+1)/2;return{
 q:`<p>The same single state, but every step pays $${c}$. You see one episode with $${n}$ steps. By how much is the first-visit estimate above the every-visit estimate?</p>`,a:c*n-y,
 w:[[c*n,'That is the first-visit estimate.'],...(y!==c*n-y?[[y,'That is the every-visit estimate.']]:[]),[0,'The two agree only for an episode with one step.']],
 h:'The returns of the visits are n, n − 1, …, 1 times the reward.',s:`<p>First visit: $${c*n}$. Every visit: $${c}\\times${n+1}/2=${r(y)}$. The difference is $${r(c*n-y)}$.</p>`}});
nm('p_goal',[[[3,1],.9,10],[[2,4],.5,16],[[1,2],.8,5]],(D,g,b)=>{const L=D.map(d=>b*g**(d-1)),y=(L[0]+L[1])/2;return{
 q:`<p>Only the step into the goal pays, and it pays $${b}$. A cell was visited in two episodes, once $${D[0]}$ and once $${D[1]}$ steps before the goal was reached${Math.min(...D)===1?' (1 means that the next step enters the goal)':''}. With $\\gamma=${g}$, what is the estimate?</p>`,a:y,
 w:[[g*y,'One factor too many. The first reward after the visit has no discount.'],[b,'The prize has to be discounted.'],[b*g**((D[0]+D[1])/2-1),'Average the returns, not the distances.']],
 h:'A distance of d steps gives the discount to the power d − 1.',s:`<p>The returns are $${L.map(x=>r(x)).join('$ and $')}$. Their average is $${r(y)}$.</p>`}});
multi('p_which','One episode goes A, C, C, D, end, and there is a fifth state B and a sixth state E. Which statements are true for first-visit Monte Carlo?',[
 ['The value of C gets exactly one new return.',1,''],['The value of B is updated too, because it lies next to A.',0,'Only visited states are updated.'],['Nothing can be updated before the episode has ended.',1,''],['The value of D gets the return after its visit.',1,''],['C gets two new returns.',0,'That would be every-visit Monte Carlo.']],
 'Which states occurred, and how often does each one count?','A, C and D were visited. With first visits, each of them gets one return, and the returns are known only at the end.');
mc('p_compare2','A method averages over all next states with their probabilities, and it uses its own estimates of their values. Which one is it?',[
 ['Monte Carlo',0,'It follows one branch and uses no estimates.'],['TD(0)',0,'It uses estimates, but it follows only one branch.'],['Dynamic programming',1,'Full backups and bootstrapping, so it needs a model.'],['SARSA',0,'It follows the one transition that it has seen.']],
 'Full backup or sample backup?','Only dynamic programming knows the probabilities, so only it can average over all next states.');
};
