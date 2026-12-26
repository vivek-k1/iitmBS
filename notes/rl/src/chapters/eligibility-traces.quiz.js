// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),par=x=>x<0?`(${r(x)})`:r(x),sum=L=>L.reduce((a,b)=>a+b,0);
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});
const trace=(P,d,x,rep)=>P.split('').reduce((e,c)=>c===x?(rep?1:d*e+1):d*e,0);
const steps=(P,d,x,rep)=>{let e=0;return P.split('').map(c=>r(e=c===x?(rep?1:d*e+1):d*e,4)).join(',\\ ')};

group('Many steps');
num('A three-step return','between',[[[1,2,0],5,.5],[[0,-1,4],10,.9],[[2,0,1],-3,.8]],(w,v,g)=>{const s=w[0]+g*w[1]+g*g*w[2];return{
 q:`<p>The next three rewards are $${w.join(',\\ ')}$. The state reached after them has value $${v}$. With $\\gamma=${g}$, what is the three-step return?</p>`,a:s+g**3*v,
 w:[[s,'Add the value of the state you have reached.'],[s+g*v,'The value is three steps away, so it is discounted three times.'],[s+g*g*v,'The value is discounted once more than the last reward.'],[sum(w)+v,'You forgot the discount.']],
 h:'Three rewards, then the value, discounted three times.',s:`<p>Rewards: $${w[0]}+${g}\\times${par(w[1])}+${r(g*g)}\\times${w[2]}=${r(s)}$. Value: $${r(g**3)}\\times${par(v)}=${r(g**3*v)}$. Together $${r(s+g**3*v)}$.</p>`}});
mcq('The two-step error','between','Which is the error of a two-step update of $V(S_t)$?',[
 ['$R_{t+1}+\\gamma V(S_{t+1})-V(S_t)$',0,'That is the one-step error.'],
 ['$R_{t+1}+\\gamma R_{t+2}+\\gamma^2V(S_{t+2})-V(S_t)$',1,'Two rewards, then the value after two steps.'],
 ['$R_{t+1}+\\gamma R_{t+2}+\\gamma^2V(S_{t+1})-V(S_t)$',0,'The value belongs to the wrong state. The reward after it has been counted already.'],
 ['$R_{t+1}+\\gamma R_{t+2}+\\gamma V(S_{t+2})-V(S_t)$',0,'The value is two steps away, so gamma is needed twice.']],
 'Where are you after two rewards?','The target is the two-step return. The error is the target minus the old value.');
multiq('Why more than one step','gain','What do you gain by using more than one step?',[
 ['With a discount below 1, wrong values do less harm, because they count only $\\gamma^n$.',1],['Rewards reach earlier states sooner.',1],['The targets become less noisy.',0],['You need less memory.',0]],
 'Two of them are the price, turned round.','The targets become noisier, because more random rewards enter. And you have to remember the last $n$ steps.');

group('The mixture');
num('Lambda return','tail',[[[1,2,3],.2],[[4,0,8],.5],[[10,5,-2],.9]],(G,l)=>{const w=[1-l,(1-l)*l,l*l];const a=sum(w.map((x,i)=>x*G[i]));return{
 q:`<p>Three steps are left in the episode. The one-step return is $${G[0]}$, the two-step return $${G[1]}$ and the full return $${G[2]}$. What is the lambda return for $\\lambda=${l}$?</p>`,a,
 w:[[(1-l)*(G[0]+l*G[1]+l*l*G[2]),'The full return takes all the remaining weight. It has no factor 1 − λ.'],[sum(G)/3,'The weights are not equal.'],[l*G[0]+l*l*G[1]+(1-l-l*l)*G[2],'The first weight is 1 − λ.'],[G[0]+l*G[1]+l*l*G[2],'The weights must add up to 1.']],
 h:'The weights are 1 − λ, then (1 − λ)λ, and the rest.',s:`<p>Weights: $${w.map(x=>r(x)).join(',\\ ')}$. Together they make 1. Sum: $${w.map((x,i)=>`${r(x)}\\times${par(G[i])}`).join('+')}=${r(a)}$.</p>`}});
mcq('The last guess','tail','With $N$ steps left, which weight does the return with $N-1$ real rewards get?',[
 ['$(1-\\lambda)\\lambda^{N-2}$',1,'Put N minus 1 in for n in the weight of the n-step return.'],
 ['$(1-\\lambda)\\lambda^{N-1}$',0,'The exponent is one less than the number of rewards.'],
 ['$\\lambda^{N-1}$',0,'That is the weight of the full return.'],
 ['$\\lambda^{N-2}$',0,'Only the full return has no factor 1 minus lambda.']],
 'The return with $n$ rewards has weight $(1-\\lambda)\\lambda^{n-1}$.','This is the longest return that still contains a guess. After it comes the full return, with the rest of the weight, $\\lambda^{N-1}$.');
num('One step of the recursion','recursion',[[1,4,2,.9,.5],[0,10,5,.8,.25],[-1,2,6,1,.9]],(w,v,G,g,l)=>{const x=(1-l)*v+l*G;return{
 q:`<p>The reward is $${w}$ and $V(S_{t+1})=${v}$. The lambda return of the next state is $${G}$. With $\\gamma=${g}$ and $\\lambda=${l}$, what is the lambda return now?</p>`,a:w+g*x,
 w:[[w+g*(l*v+(1-l)*G),'The guess gets 1 − λ, the longer return gets λ.'],[w+g*v,'That is the one-step return.'],[w+g*G,'Part of the weight stops at the guess.'],[w+g*l*x===w+g*x?NaN:w+g*l*x,'Discount the mixture by γ only.']],
 h:'Mix the guess and the longer return first.',s:`<p>Mixture: $${r(1-l)}\\times${v}+${l}\\times${G}=${r(x)}$. Then $${w}+${g}\\times${r(x)}=${r(w+g*x)}$.</p>`}});

group('Traces');
num('Accumulating trace','credit',[['ABAAC',.5,'A'],['ABBC',.8,'B'],['ACAB',.6,'A']],(P,d,x)=>({
 q:`<p>An episode visits ${P.split('').join(', ')} and then ends. Traces accumulate and $\\gamma\\lambda=${d}$. What is the trace of ${x} in the last update?</p>`,a:trace(P,d,x),
 w:[[trace(P,d,x)*d,'The last update happens before the trace fades again.'],[trace(P,d,x,1),'That is the replacing trace.'],[P.split('').filter(c=>c===x).length,'The trace fades between the visits.']],
 h:'Fade first, then add 1 if the state is visited.',s:`<p>The trace of ${x} at each step: $${steps(P,d,x)}$.</p>`}));
num('Replacing trace','kinds',[['ABBC',.8,'B'],['AABCB',.5,'A'],['CACBB',.9,'C']],(P,d,x)=>({
 q:`<p>An episode visits ${P.split('').join(', ')} and then ends. Traces are replacing and $\\gamma\\lambda=${d}$. What is the trace of ${x} in the last update?</p>`,a:trace(P,d,x,1),
 w:[[trace(P,d,x),'That is the accumulating trace.'],[1,'It has faded since the last visit.'],[trace(P,d,x,1)*d,'The last update happens before the trace fades again.']],
 h:'Only the last visit matters.',s:`<p>The trace of ${x} at each step: $${steps(P,d,x,1)}$.</p>`}));
num('Growing trace','kinds',[[.8,2],[.9,3],[.7,2.5]],(d,L)=>{let e=0,k=0;while(e<=L){e=d*e+1;k++}return{
 q:`<p>A state is visited in every step. Traces accumulate and $\\gamma\\lambda=${d}$. At which visit does its trace become larger than $${L}$ for the first time?</p>`,a:k,
 w:[[k-1,'Check it: the trace is not above the limit yet.'],[Math.floor(L)+1===k?NaN:Math.floor(L)+1,'The trace fades between the visits, so it takes longer.']],
 h:'Start with 1. Each time multiply and add 1.',s:`<p>The trace at each visit: $${steps('A'.repeat(k),d,'A')}$. It is above $${L}$ at visit ${k}. It can never pass $1/(1-${d})=${r(1/(1-d))}$.</p>`}});
multiq('True or false','steps','Which statements about traces are true?',[
 ['They are set to 0 at the start of every episode.',1],['A state not yet visited in this episode is not updated.',1],['A trace stores the rewards of a state.',0],['The state visited last always has the largest accumulating trace.',0]],
 'Think of a state that was visited many times in a loop.','A trace is one number that says how much a state shares in the current error. It stores no rewards. A state visited again and again can have a larger trace than the last one.');
mcq('Lambda equal to one','mconline','What do traces with $\\lambda=1$ offer over ordinary Monte Carlo?',[
 ['Less noisy targets',0,'They aim at the same return.'],
 ['Updates during the episode, without storing it',1,'Every error is passed on at once.'],
 ['No need to visit all states',0,'States that are never visited are still not learned.'],
 ['The best error on every problem',0,'Usually a value in between is better.']],
 'What does Monte Carlo have to wait for?','The traces pass every new error back to all earlier states. If the changes were applied at the end, the result would be exactly Monte Carlo.');

// ---- in the text
nm('nstep',[[[2,1],4,.5],[[0,3],-2,.9],[[-1,0],10,.8]],(w,v,g)=>({
 q:`<p>The next two rewards are $${w.join(',\\ ')}$, and the state after them has value $${v}$. With $\\gamma=${g}$, what is the two-step return?</p>`,a:w[0]+g*w[1]+g*g*v,
 w:[[w[0]+g*w[1]+g*v,'The value is two steps away, so discount it twice.'],[w[0]+g*w[1],'Add the value of the state you have reached.'],[w[0]+w[1]+v,'You forgot the discount.'],[w[0]+g*v,'You left out the second reward.']],
 h:'Two rewards, then the value, discounted twice.',s:`<p>$${w[0]}+${g}\\times${w[1]}+${r(g*g)}\\times${par(v)}=${r(w[0]+g*w[1]+g*g*v)}$.</p>`}));
mc('middle','Why are very many steps worse than a few in the random walk, although they rely less on guesses?',[
 ['The return is biased',0,'With all steps it has no bias at all.'],
 ['The outcome of a long random walk is very noisy',1,'After ten episodes the noise has not averaged out.'],
 ['The rewards are discounted too strongly',0,'There is no discount in this example.'],
 ['The end of the episode is never reached',0,'It always is.']],
 'What do you learn from one walk that ends with +1?','From almost anywhere the walk can end with +1 or −1. A single result says little, and ten episodes are not enough to average out the noise. The value of a state a few steps ahead already contains many past walks.');
nm('tail',[[.5,4],[.8,3],[.9,6]],(l,N)=>({
 q:`<p>An episode has $${N}$ steps left and $\\lambda=${l}$. What is the weight of the full return?</p>`,a:l**(N-1),
 w:[[(1-l)*l**(N-1),'The full return also takes the weights of all longer returns.'],[l**N,'The exponent is one less than the number of steps left.'],[1-l,'That is the weight of the one-step return.']],
 h:'It takes what the shorter returns leave.',s:`<p>$\\lambda^{N-1}=${l}^{${N-1}}=${r(l**(N-1),4)}$.</p>`}));
nm('trace',[['ABA',.5,'A'],['AAB',.8,'A'],['ABB',.6,'B']],(P,d,x)=>({
 q:`<p>The agent visits ${P.split('').join(', ')}. Traces accumulate, start at 0, and $\\gamma\\lambda=${d}$. What is the trace of ${x} right after the last visit?</p>`,a:trace(P,d,x),
 w:[[P.split('').filter(c=>c===x).length,'The trace fades in every step.'],[trace(P,d,x,1),'That is the replacing trace.']],
 h:'In every step: fade, then add 1 for the visited state.',s:`<p>The trace of ${x} at each step: $${steps(P,d,x)}$.</p>`}));
nm('same',[[[2,-1,4],1,.5],[[0,0,10],.9,1],[[1,3,-2],.8,.5]],(d,g,l)=>{const c=g*l;return{
 q:`<p>From the first visit of a state to the end, the TD errors are $${d.join(',\\ ')}$. The state is visited only once, $\\gamma=${g}$ and $\\lambda=${l}$. By how much does the lambda return differ from the value of the state?</p>`,a:d[0]+c*d[1]+c*c*d[2],
 w:[[sum(d),'Later errors arrive with a faded trace.'],[d[0],'That is one-step TD. The later errors count too.'],[l===1||g===1?NaN:d[0]+l*d[1]+l*l*d[2],'Traces fade by γ times λ.'],[(1-l)*(d[0]+l*d[1]+l*l*d[2])||NaN,'These are errors, not returns. Their weights are the faded trace.']],
 h:'Multiply each error by the trace at that time.',s:`<p>$\\gamma\\lambda=${r(c)}$. So $${d[0]}+${r(c)}\\times${par(d[1])}+${r(c*c)}\\times${par(d[2])}=${r(d[0]+c*d[1]+c*c*d[2])}$.</p>`}});
nm('pairs',[[16,1],[16,10],[7,12]],(T,n)=>({
 q:`<p>All values are 0 and only the goal pays. The first episode reaches the goal after ${T} steps and never visits a pair twice. How many pairs does ${n===1?'one-step SARSA':n+'-step SARSA'} change?</p>`,a:Math.min(T,n),
 w:[[T===Math.min(T,n)?NaN:T,'Only pairs whose target contains the goal are changed.'],[n>T?n:NaN,'The episode has fewer steps than that.'],[n-1>0&&n<=T?n-1:NaN,'Count the last pair too. It gets the reward directly.']],
 h:'Which targets contain the reward?',s:`<p>A pair changes if the reward lies within the next ${n===1?'step':n+' steps'}. ${n>T?`The episode has only ${T} steps, so all ${T} pairs change.`:`That is true for the last ${n===1?'pair':n+' pairs'}.`} With traces, all ${T} would change, the early ones less.</p>`}));
mc('cut','The agent explores in step 5 of an episode. Why does Q-learning with traces forget the traces of steps 1 to 4?',[
 ['To save memory',0,'The table of traces keeps its size.'],
 ['Because the greedy policy would not have gone this way',1,'What follows says nothing about its values.'],
 ['Because the values of steps 1 to 4 are already right',0,'They may be far from right.'],
 ['Because exploring always leads to bad rewards',0,'It can lead to better ones too.']],
 'Whose values does Q-learning learn?','The values are about acting greedily from now on. After an exploring step, the rewards belong to a different path. The exploring step itself gets a new trace, because $Q(s,a)$ holds for any first action.');

// real cases and interview
mc('lesson',"In TD-Gammon all rewards are 0 until the end. What do the traces move back during the game?",[["Nothing, they wait for the end",0,"Then it would be Monte Carlo."],["The changes in the prediction from move to move",1,"If the outlook gets better, the earlier positions get some of the credit."],["The numbers on the dice",0,"They belong to the environment."],["The moves of the opponent",0,"These only change the position."]],"What is the TD error if the reward is 0?","Without a reward, the error is the change in the estimate. Each such change is shared with the earlier positions, less with older ones.");
mc('first',"“When would you look several steps ahead instead of one?” Which beginning is strongest?",[["“Always, more is better.”",0,"Long returns are noisy."],["“When rewards come late, because one step carries the news back too slowly.”",1,"It names the situation and the reason."],["“Never, one step is simpler.”",0,"Simple, but often very slow."],["“When the network is large.”",0,"That is not what decides it."]],"What is slow about one step?","Late rewards speak for more steps, noisy rewards for fewer. The best number lies in between and is found by testing.");
// worked problems: the same kind with a twist
nm('p_nstep',[[[1,3,2],[4,6],.5,2,2],[[0,0,8],[1,5],.9,1,2],[[4,-2,1],[3,7],1,5,2]],(R,V,g,v,n)=>{const G=R[0]+g*R[1]+g*g*V[1];return{
 q:`<p>The next rewards are $${R.join(',\\ ')}$. The values of the next two states are $${V.join(',\\ ')}$, and $V(S_t)=${v}$. With $\\gamma=${g}$, what is the TD error of the two-step return?</p>`,a:G-v,
 w:[[G,'That is the return. Subtract the current value.'],[R[0]+g*V[0]-v,'That is the one-step error.'],[R[0]+g*R[1]+g*V[1]-v,'The value needs two discounts.'],[R[0]+g*R[1]+g*g*V[0]-v,'Use the value of the state after two steps.']],
 h:'Two rewards, then the value of the second next state with two discounts.',s:`<p>$G^{(2)}=${R[0]}+${g}\\times${par(R[1])}+${r(g*g)}\\times${V[1]}=${r(G)}$, and $${r(G)}-${v}=${r(G-v)}$.</p>`}});
nm('p_lam',[[[4,8,6],.5],[[10,0,5],.4],[[2,2,12],.9]],(G,l)=>{const w=[1-l,(1-l)*l,l*l],y=G.reduce((s,x,i)=>s+x*w[i],0);return{
 q:`<p>An episode ends after three steps. Its returns are $G^{(1)}=${G[0]}$, $G^{(2)}=${G[1]}$ and $G^{(3)}=${G[2]}$, which is the full return. What is the lambda return for $\\lambda=${l}$?</p>`,a:y,
 w:[[G[0]*w[0]+G[1]*w[1]+G[2]*(1-l)*l*l,'The weights must add up to 1. The full return gets all that is left.'],[(G[0]+G[1]+G[2])/3,'The returns do not have equal weights.'],[G[2],'That holds only when lambda is 1.']],
 h:'Weights: 1 − λ, then (1 − λ)λ, and the rest is λ².',s:`<p>The weights are $${w.map(x=>r(x,3)).join(',\\ ')}$. The sum is $${r(y,3)}$.</p>`}});
nm('p_geo',[[6,.5,.5],[20,.9,.5],[8,.8,.75]],(c,q,l)=>{const y=(1-l)*c/(1-l*q);return{
 q:`<p>$G^{(n)}=${c}\\times${q}^{\\,n-1}$ for all $n$, and $\\lambda=${l}$. What is the lambda return?</p>`,a:y,
 w:[[c/(1-l*q),'Multiply by one minus lambda.'],[(1-l)*c/(1-l),'The returns shrink too. Put both powers together.'],[c,'That is the one-step return.']],
 h:'(1 − λ) × first return ÷ (1 − λ × ratio).',s:`<p>$\\dfrac{${r(1-l)}\\times${c}}{1-${r(l*q,3)}}=${r(y)}$</p>`}});
nm('p_trace',[['ABAC',.5,1,'A',0],['ABAC',.5,1,'A',1],['AABB',.9,1,'B',0]],(S,l,g,X,rep)=>{const run=R=>{let e=0;for(const c of S){e*=l*g;if(c===X)e=R?1:e+1}return e},y=run(rep),z=run(!rep);return{
 q:`<p>The agent visits ${S.split('').join(', ')} and then reaches the end. $\\gamma\\lambda=${l}$. What is the trace of ${X} at the last update, with ${rep?'replacing':'accumulating'} traces?</p>`,a:y,
 w:[[z,rep?'That is the accumulating trace.':'That is the replacing trace.'],...(X===S[S.length-1]?[]:[[y/l,'Let the trace fade once more for the last visit.']]),[S.split('').filter(c=>c===X).length,'Older visits count less.']],
 h:'Shrink all traces at each visit, then add 1 to (or set to 1) the visited state.',s:`<p>${S.split('').reduce(([e,L],c)=>{e*=l*g;if(c===X)e=rep?1:e+1;return[e,[...L,`$${r(e,3)}$`]]},[0,[]])[1].join(', then ')}.</p>`}});
nm('p_credit',[[.5,2,4,3],[.8,.5,10,2],[.9,1,-5,2]],(gl,a10,d,k)=>{const a=a10/10,y=a*d*gl**k;return{
 q:`<p>A state was visited once, $${k}$ steps before the current one. $\\gamma\\lambda=${gl}$ and $\\alpha=${a}$. The current TD error is $${d}$. By how much does the value of this state change? Give three decimals.</p>`,a:y,tol:.0011,
 w:[[a*d,'That is the change of the current state. This one has a smaller trace.'],[d*gl**k,'Multiply by the step size.'],[a*d*gl**(k-1),`The trace has faded ${k} times.`]],
 h:'Step size × error × trace.',s:`<p>The trace is $${gl}^{${k}}=${r(gl**k,3)}$, so the change is $${a}\\times${par(d)}\\times${r(gl**k,3)}=${f3(y)}$.</p>`}});
nm('p_chance',[[.5,.5,1.2],[.6,.9,2],[.3,.9,3]],(p,l,c)=>{const e=n=>l*(1-l**n)/(1-l);let n=1;while(e(n)<=c&&n<60)n++;const ok=n<60,y=ok?p**(n-1):0;return{
 q:`<p>The same chain, but staying has the probability $${p}$ and $\\lambda=${l}$. With which probability is the trace of $s_0$ above $${c}$ at the end?${ok?' Give three decimals.':''}</p>`,a:y,tol:.0011,
 w:[[p**n,'The first visit is certain. It needs one stay less.'],...(ok?[]:[[p,'Look at the largest value that the trace can reach.']])],
 h:'Write down the trace after 1, 2, 3, … visits and one more fading.',s:ok?`<p>After $n$ visits the trace at the end is ${[1,2,3,4].slice(0,Math.max(n,2)).map(k=>`$${r(e(k),3)}$`).join(', ')}. So $n\\ge${n}$ is needed, and that has the probability $${p}^{${n-1}}=${f3(y)}$.</p>`:`<p>Even after endless visits the trace is only $${l}\\times\\dfrac{1}{1-${l}}=${r(l/(1-l))}$ at the end. So it never gets above $${c}$, and the probability is $0$.</p>`}});
nm('p_path',[[12,4],[5,8],[20,1]],(T,n)=>({
 q:`<p>A path to the goal has $${T}$ steps without repeats. All values are $0$, and only the last step pays. How many pairs change after the first episode with $${n}$-step SARSA?</p>`,a:Math.min(T,n),
 w:[[T===Math.min(T,n)?n:T,T<n?'There are only as many pairs as steps.':'That would be Monte Carlo.'],[Math.max(T-n,0)||-1,'These are the pairs that do not change.']],
 h:'A pair changes if the goal is at most n steps ahead.',s:`<p>The last $${n}$ steps, but not more than the path has: $\\min(${T},${n})=${Math.min(T,n)}$.</p>`}));
multi('p_judge2','Which statements about TD(λ) are true?',[
 ['With λ = 0 it is TD(0).',1,''],['A larger λ gives more weight to longer returns.',1,''],['It needs a model.',0,'It uses only steps that were taken.'],['A state that was visited long ago gets the same credit as the last one.',0,'Its trace has faded, unless λ and γ are both 1.'],['With accumulating traces a trace can be larger than 1.',1,'']],
 'Think of the two views: weights of returns, and traces of states.','λ moves between the one-step return and the full return. Several visits add up in an accumulating trace.');
};
