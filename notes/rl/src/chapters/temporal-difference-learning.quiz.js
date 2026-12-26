// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),par=x=>x<0?`(${r(x)})`:r(x),avg=L=>L.reduce((a,b)=>a+b)/L.length;
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});
// data: episodes as lists of [state, reward], always A before B
const show=D=>tbl(['Episode','What happened'],D.map((E,i)=>[i+1,E.map(([s,w])=>`${s} <span class="nb">(reward ${m0(w)})</span>`).join(', ')+', end']));
const DATA=[[[[['A',1],['B',2]],[['A',3],['B',0]],[['A',2],['B',0]],[['A',2],['B',2]],[['B',3]],[['B',3]],[['B',2]],[['B',0]]],.8],[[[['A',0],['B',1]],[['A',1],['B',0]],[['A',0],['B',0]],[['A',1],['B',0]],[['B',1]],[['B',1]],[['B',1]],[['B',0]]],.9],[[[['A',0],['B',4]],[['A',2],['B',0]],[['B',2]],[['B',6]]],.5]];
const stats=(D,g)=>{const rb=D.flat().filter(z=>z[0]==='B').map(z=>z[1]),ra=D.flat().filter(z=>z[0]==='A').map(z=>z[1]),B=avg(rb),ret=D.filter(E=>E[0][0]==='A').map(E=>E[0][1]+g*E[1][1]);return{rb,ra,B,A:avg(ra)+g*B,mc:avg(ret),ret}};

group('The update');
num('One TD update','td0',[[5,7,4,.1,.9],[2,-1,0,.5,.8],[10,6,3,.2,.5]],(v,n,w,a,g)=>{const t=w+g*n;return{
 q:`<p>$V(s)=${v}$ and $V(s')=${n}$. The agent goes from $s$ to $s'$ and gets $${w}$. With $\\alpha=${a}$ and $\\gamma=${g}$, what is the new $V(s)$?</p>`,a:v+a*(t-v),
 w:[[t,'That is the target. Move only part of the way towards it.'],[v+a*t,'Subtract the old value inside the brackets.'],[v+a*(w+g*(n-v)),'The discount belongs to the next value only.'],[a*(t-v),'That is the change. Add it to the old value.'],[n+a*(t-n),'The state that is left gets updated, not the one that is reached.'],[v+a*(w+n-v),'You forgot the discount.']],
 h:'First the target, then the error, then a step.',s:`<p>Target: $${w}+${g}\\times${par(n)}=${r(t)}$. Error: $${r(t)}-${v}=${r(t-v)}$. New value: $${v}+${a}\\times${par(t-v)}=${r(v+a*(t-v))}$.</p>`}});
num('The last step','td0',[[3,8,.5,.9],[4,-6,.1,.9],[0,10,.2,.8]],(v,w,a,g)=>({
 q:`<p>$V(s)=${v}$. The next step ends the episode with a reward of $${w}$. With $\\alpha=${a}$ and $\\gamma=${g}$, what is the new $V(s)$?</p>`,a:v+a*(w-v),
 w:[[v+a*(w+g*v-v),'A terminal state is worth 0. There is nothing to add after the reward.'],[w,'That is the target. Move only part of the way.'],[v+a*(g*w-v),'The next reward is not discounted.'],[v+a*w,'Subtract the old value inside the brackets.']],
 h:'What is a terminal state worth?',s:`<p>The target is just the reward: $${v}+${a}\\,(${w}-${v})=${r(v+a*(w-v))}$.</p>`}));
mcq('The TD error','td0','Which of these is the TD error?',[
 ['$R_{t+1}+\\gamma V(S_{t+1})-V(S_t)$',1,'The prediction one step later, minus the prediction before.'],
 ['$R_{t+1}+\\gamma\\,[V(S_{t+1})-V(S_t)]$',0,'The old value is not discounted.'],
 ['$R_{t+1}+\\gamma V(S_t)-V(S_t)$',0,'The guess must be about the next state.'],
 ['$G_t-V(S_t)$',0,'That is the Monte Carlo error. It is known only at the end.']],
 'Two predictions of the same return, made at different times.','Both $R_{t+1}+\\gamma V(S_{t+1})$ and $V(S_t)$ predict the return from $S_t$. The first was made one step later and has seen one real reward.');

group('Properties');
multiq('What TD can do','nowait','What is true of TD(0) but not of Monte Carlo?',[
 ['It can learn from a task that never ends.',1],['It learns before the outcome is known.',1],['It needs no model.',0],['It uses the estimate of the next state.',1]],
 'Which of these do the two methods share?','Neither needs a model. TD updates after each step from the next estimate, so it needs no end.');
mcq('Bias and noise','noise','Compared with a full return, what is the TD target like?',[
 ['It varies less, but it is biased while the values are wrong.',1,'One random step instead of many, and one guess.'],
 ['It varies more, but it is unbiased.',0,'It is the full return that varies more and is unbiased.'],
 ['It is the same thing, computed faster.',0,'It contains an estimate, which the return does not.'],
 ['It is exact as soon as the reward is known.',0,'The estimate of the next state may still be wrong.']],
 'How many random events does each target depend on?','The return depends on everything that happens until the end. The TD target depends on one step and on the current estimate.');

group('Fixed data');
num('TD on fixed data','tdfit',DATA,(D,g)=>{const z=stats(D,g);return{
 q:`<p>These episodes are shown to TD(0) again and again until nothing changes. $\\gamma=${g}$. What is $V(A)$?</p>`+show(D),a:z.A,
 w:[[z.mc,'That is the Monte Carlo answer, the average return from A.'],[z.B,'That is the value of B.'],[avg(z.ra),'Add the discounted value of B.'],[avg(z.ra)+z.B,'You forgot the discount.']],
 h:'A always leads to B. Average the rewards on the way, then add what B is worth.',s:`<p>$V(B)=${r(z.B)}$, the average of $${z.rb.join(',')}$. The average reward from A to B is $${r(avg(z.ra))}$. So $V(A)=${r(avg(z.ra))}+${g}\\times${r(z.B)}=${r(z.A)}$. Monte Carlo would give $${r(z.mc)}$.</p>`}});
mcq('Names of the two answers','tdfit','“With fixed data, Monte Carlo converges to the certainty-equivalence estimate.” What is wrong?',[
 ['Nothing.',0,'It is a common mix-up.'],
 ['It is TD that ends there. Monte Carlo ends at the least-squares fit to the returns.',1,'Each method has its own answer.'],
 ['Monte Carlo does not converge.',0,'It does, to the average returns.'],
 ['Certainty equivalence needs a known model.',0,'It uses a model estimated from the data, and TD never even writes it down.']],
 'Which method behaves as if it had built a model?','TD: the exact values of the model estimated from the data. Monte Carlo: the average of the observed returns, which is the best least-squares fit.');
mcq('Same answer','eight','For which state do the two methods always agree on fixed data?',[
 ['A state that always leads straight to the end',1,'There is no next value to guess.'],
 ['The state that was visited most often',0,'Many visits help, but the two answers can still differ.'],
 ['The starting state',0,'It is usually far from the end, so there is a lot to guess.'],
 ['They never agree.',0,'In the example with eight episodes they agree on B.']],
 'When does the TD target contain no guess?','Then the return is just the reward, and both methods average the same rewards.');

// ---- in the text
mc('drive','You expect 30 minutes in total. Then it rains, and you expect 40. The trip takes 43. With a step size of 1, what does TD change the first prediction to?',[
 ['40',1,'TD moves towards the next prediction, not the outcome.'],
 ['43',0,'That is what Monte Carlo would do, once you are home.'],
 ['30',0,'The new prediction differs, so there is something to learn.'],
 ['35',0,'That would be halfway. A step size of 1 goes all the way.']],
 'Which number is known first?','It becomes 40, as soon as you see the rain. Monte Carlo would change it to 43, but only at the end.');
nm('td0',[[1,3,0,.5,1],[6,4,1,.1,.5],[0,2,-1,.5,.9]],(v,n,w,a,g)=>{const d=w+g*n-v;return{
 q:`<p>$V(s)=${v}$, $V(s')=${n}$, the reward on the way is $${w}$, and $\\gamma=${g}$. What is the TD error?</p>`,a:d,
 w:[[w+g*n,'That is the target. Subtract the old value.'],[-d,'Turn it around: new prediction minus old one.'],[w+g*(n-v),'The discount belongs to the next value only.'],[n-v,'You left out the reward and the discount.']],
 h:'New prediction minus old prediction.',s:`<p>$${w}+${g}\\times${n}-${v}=${r(d)}$. ${d>0?'Things went better than expected, so the value goes up.':'Things went worse than expected, so the value goes down.'}</p>`}});
nm('sum',[[2,3,1,4,1],[5,1,0,6,.5],[1,4,2,0,.5]],(a,b,x,y,g)=>{const d0=x+g*b-a,d1=y-b,G=x+g*y;return{
 q:`<p>An episode goes from A to B with reward $${x}$, and then ends with reward $${y}$. $V(A)=${a}$, $V(B)=${b}$ and $\\gamma=${g}$. The TD error at A is $${r(d0)}$ and the one at B is $${r(d1)}$. What is the Monte Carlo error at A?</p>`,a:d0+g*d1,
 w:[[d0+d1,'Discount the second error.'],[G,'That is the return. Subtract the value of A.'],[d0,'The second error counts as well.'],[a-G,'Turn it around: return minus value.']],
 h:'Add the TD errors, each discounted by how much later it comes.',s:`<p>$${r(d0)}+${g}\\times${par(d1)}=${r(d0+g*d1)}$. Check: the return is $${x}+${g}\\times${y}=${r(G)}$, and $${r(G)}-${a}=${r(G-a)}$.</p>`}});
mc('race','All five estimates start at 0.5. After the first episode with TD, only the estimate for A has changed, from 0.5 to 0.45. What happened?',[
 ['The walk ended on the left.',1,'The last step from A had a target of 0.'],
 ['The walk ended on the right.',0,'Then the estimate for E would have gone up.'],
 ['A was the only cell visited.',0,'The walk starts at C, so it passed through other cells.'],
 ['The step size was 0.',0,'Then nothing would change.']],
 'What is the TD error between two cells that both hold 0.5?','Between two cells the error is $0+0.5-0.5=0$. Only the last step teaches something: $0-0.5=-0.5$, and with a step size of 0.1 the estimate for A drops by 0.05.');
nm('eight',[[2,1,6,3],[1,1,4,1],[4,1,6,5]],(a,k,b,j)=>{const B=(k+j)/(a+b);return{
 q:`<p>From A, the agent always goes to B with reward $0$. There were $${a}$ episodes from A, of which $${k}$ ended with a reward of $1$ and the others with $0$. There were $${b}$ more episodes from B, of which $${j}$ paid $1$. There is no discount. What does TD end up with for $V(A)$?</p>`,a:B,
 w:[[k/a,'That is the Monte Carlo answer: the average return from A.'],[j/b,'Episodes that started in A also passed through B. Count them too.'],[(k/a+j/b)/2,'Do not average the two groups. Count all visits to B.']],
 h:'A always leads to B, so what is B worth?',s:`<p>B paid $1$ in $${k+j}$ of $${a+b}$ visits, so $V(B)=${r(B)}$, and $V(A)=0+${r(B)}$. Monte Carlo gives $${k}/${a}=${r(k/a)}$.</p>`}});
nm('tdfit',[[[1,0],[0,1],[1,0]],[[2,2],[0,4]],[[0,1],[3,1],[0,1]]].map(x=>[x]),L=>{const p=avg(L.map(z=>z[0])),n=L.length,b=avg(L.map(z=>z[1]));return{
 q:`<p>State A leads to B or to the end. In the data, A led to B $${n}$ times, with rewards $${L.map(z=>z[0]).join(',\\ ')}$, and $${n}$ times straight to the end, with rewards $${L.map(z=>z[1]).join(',\\ ')}$. $V(B)=4$ and there is no discount. What does TD end up with for $V(A)$?</p>`,a:.5*(p+4)+.5*b,
 w:[[p+4,'That is only the case where A leads to B.'],[p+b+4,'Weight the two cases by how often they happened.'],[.5*(p+b),'Add the value of B in the cases that lead there.']],
 h:'Each case happened half the time.',s:`<p>To B: average reward $${r(p)}$ plus $4$. To the end: average reward $${r(b)}$. Half each: $${r(.5*(p+4)+.5*b)}$.</p>`}});
mc('grid2','Which method uses samples and also the current estimate of the next state?',[
 ['Dynamic programming',0,'It uses estimates, but it averages over all outcomes with the model.'],
 ['Monte Carlo',0,'It uses samples, but no estimates.'],
 ['Temporal-difference learning',1,'One real step, then a guess.'],
 ['Exhaustive search',0,'It uses neither: it follows every branch to the end.']],
 'Go through both questions for each method.','TD answers yes twice: it samples and it bootstraps.');

// real cases and interview
mc('lesson',"A trip pays 10 and ends at a place worth 20. Staying near the station is worth 32 for the driver. There is no discount. Is the trip a good idea for this driver?",[["Yes, because 10 is more than 0",0,"The driver also gives up the good place."],["No, because 10 + 20 is less than 32",1,"The TD error is −2."],["Yes, because the place is worth 20",0,"Compare it with the place the driver is leaving."],["That cannot be said without a model",0,"The values are all you need."]],"Reward plus next value, minus the value now.","$10+20-32=-2$. The trip is a little worse than waiting for the next one. If nobody else is near the passenger, the company may still choose it for other reasons.");
mc('first',"“What is the main idea of temporal-difference learning?” Which beginning is strongest?",[["“It updates V with alpha times delta.”",0,"A formula without an idea."],["“You do not have to wait for the outcome. The next prediction already knows more than the last one.”",1,"This is the idea behind the formula."],["“It is better than Monte Carlo.”",0,"Not always, and it explains nothing."],["“It is used in the brain.”",0,"Interesting, but only as a second sentence."]],"What can you do before the episode is over?","First the idea, then the formula, then the price: the next prediction may be wrong.");
// worked problems: the same kind with a twist
nm('p_one',[[4,-1,10,.5,.8],[6,2,0,.1,.9],[-2,1,4,.25,.5]],(v,rw,n,a,g)=>{const t=rw+g*n,y=v+a*(t-v);return{
 q:`<p>$V(s)=${v}$ and $V(s^\\prime)=${n}$. The reward is $${rw}$, $\\alpha=${a}$ and $\\gamma=${g}$. What is the new $V(s)$?</p>`,a:y,
 w:[[t,'That is the target. Move only a part of the way.'],[v+a*(rw+n-v),'You left out the discount.'],[v+a*t,'Subtract the old value inside the bracket.'],[v-a*(t-v),'Move towards the target, not away from it.']],
 h:'Target first, then error, then a small step.',s:`<p>Target $${rw}+${g}\\times${n}=${r(t)}$, error $${r(t-v)}$, new value $${v}+${a}\\times${par(t-v)}=${r(y)}$.</p>`}});
nm('p_episodes',[[.5,1,10],[.5,.5,8],[.2,1,5]],(a,g,b)=>{const c1=a*b,b2=a*g*c1,c2=c1+a*(b-c1),b3=b2+a*(g*c2-b2);return{
 q:`<p>The same three states A, B, C with values $0$ at the start. Now $\\alpha=${a}$, $\\gamma=${g}$, and the goal pays $${b}$. What is $V(B)$ after the third episode?</p>`,a:b3,
 w:[[b2,'That is the value after the second episode.'],[c2,'That is the value of C after the second episode.'],[b2+a*(g*(c2+a*(b-c2))-b2),'B is updated before C. Use the value of C from the episode before.']],
 h:'Make a table with one row per episode. In each row B comes before C.',s:`<p>After episode 1: $V(C)=${r(c1)}$. After episode 2: $V(B)=${r(b2)}$ and $V(C)=${r(c2)}$. In episode 3: $V(B)=${r(b2)}+${a}(${g}\\times${r(c2)}-${r(b2)})=${r(b3)}$.</p>`}});
nm('p_batch',[[3,2,3,.8,0],[1,2,1,.5,0],[3,2,3,.8,1]],(n,x,last,g,mc)=>{/* n times A,x,B,0 ; once A,0,B,1 ; B,1 ; B,0 ; B,1 ; B,last */const vb=(1+1+0+1+last)/(n+5),ra=n*x/(n+1),td=ra+g*vb,m=(n*x+g)/(n+1);return{
 q:`<p>${n===1?'One episode is':'Three episodes are'} A, ${x}, B, 0. The others are A, 0, B, 1, then B, 1, then B, 0, then B, 1, then B, ${last}. $\\gamma=${g}$. What is $V(A)$ with ${mc?'first-visit Monte Carlo':'batch TD(0)'}?</p>`,a:mc?m:td,
 w:[[mc?td:m,mc?'That is what batch TD(0) finds.':'That is what Monte Carlo finds.'],[ra,'That is only the average reward of A.'],[vb,'That is the value of B.']],
 h:mc?'Average the returns of the episodes that begin in A.':'Average reward of A, plus the discounted value of B from all episodes.',s:mc?`<p>The returns of A are $${x}$ (${n} times) and $${g}$. Their average is $${r(m)}$.</p>`:`<p>B was visited $${n+5}$ times, so $V(B)=${r(vb)}$. A has the average reward $${r(ra)}$. So $V(A)=${r(ra)}+${g}\\times${r(vb)}=${r(td)}$.</p>`}});
nm('p_model',[[3,1,2,4],[1,3,0,8],[4,1,5,0]],(m,n,x,y)=>{const p=m/(m+n),v=p*(x+y)+(1-p)*0;return{
 q:`<p>State B was left $${m+n}$ times. It went to A $${m}$ times, always with reward $${x}$, and to the end $${n}$ times, always with reward $0$. The value of A in the fitted model is $${y}$. There is no discount. What does batch TD(0) say about B?</p>`,a:v,
 w:[[x+y,'B does not always go to A.'],[p*x,'Add the value of A as well.'],[(1-p)*(x+y),'You used the probability of the other branch.']],
 h:'Estimate the probability from the counts. Then use the Bellman equation.',s:`<p>$p(A\\mid B)=${m}/${m+n}=${r(p)}$, so $V(B)=${r(p)}\\,(${x}+${y})=${r(v)}$.</p>`}});
mc('p_mctd','Statement: batch Monte Carlo converges to the certainty-equivalence estimate. Reason: Monte Carlo fits the values as closely as possible to the returns that were seen. What is correct?',[
 ['Both are true, and the reason explains the statement.',0,'Fitting the returns is not the same as fitting a model.'],['The statement is true and the reason is false.',0,'It is the other way round.'],['The statement is false and the reason is true.',1,'Batch TD(0) finds the certainty-equivalence estimate.'],['Both are false.',0,'The reason describes Monte Carlo correctly.']],
 'Which method uses the transitions between states?','Monte Carlo minimises the squared error on the returns. Batch TD(0) finds the values of the model that fits the transitions best.');
};
