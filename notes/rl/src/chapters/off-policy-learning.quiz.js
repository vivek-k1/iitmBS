// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),par=x=>x<0?`(${r(x)})`:r(x),sum=L=>L.reduce((a,b)=>a+b,0),prod=L=>L.reduce((a,b)=>a*b,1);
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});
const row=(t,L)=>[t,...L.map(m0)];

group('Policies and weights');
mcq('Coverage with four actions','cover',`In a state with four actions, the target takes one of them with probability $\\pi(a\\mid s)=0.3$. What must hold for the behaviour probability $\\mu(a\\mid s)$?`,[
 ['It is at least 0.3.',0,'The ratio corrects any difference. It only has to be positive.'],
 ['It is above 0 and below 1.',1,'Above 0 for this action, and below 1 because the target uses others too.'],
 ['It is above 0, and it may be 1.',0,'With 1, the other actions would never be tried. The target needs some of them.'],
 ['Nothing, any value will do.',0,'With 0 there would be no data about this action.']],
 'What does the target do with the remaining 0.7?','The target takes this action, so $\\mu$ must be above 0. It also takes at least one other action, which $\\mu$ must try as well. So $\\mu$ cannot be 1 here.');
num('Reweight a table','weight',[[[.5,.5],[.2,.8],[10,3]],[[.9,.1],[.5,.5],[4,-6]],[[.2,.8],[.5,.5],[5,10]]],(p,u,f)=>({
 q:`<p>The behaviour takes action B. What is the importance sampling ratio times the reward of this sample?</p>`+tbl(['','A','B'],[row('Target',p),row('Behaviour',u),row('Reward',f)]),a:p[1]/u[1]*f[1],
 w:[[u[1]/p[1]*f[1],'It is target over behaviour.'],[f[1],'That is the reward without the ratio.'],[p[0]/u[0]*f[1],'That is the ratio of action A.'],[p[1]*f[1],'Divide by the behaviour probability too.']],
 h:'Target over behaviour, for the action that was taken.',s:`<p>Ratio: $${p[1]}/${u[1]}=${r(p[1]/u[1])}$. Times the reward: $${r(p[1]/u[1])}\\times${par(f[1])}=${r(p[1]/u[1]*f[1])}$.</p>`}));
mcq('Why no model is needed','product','Why does the weight of an episode contain no transition probabilities?',[
 ['They are assumed to be equal to 1.',0,'They can be anything.'],
 ['They are the same under both policies, so they cancel.',1,'The environment reacts to the action, not to the policy that chose it.'],
 ['They are estimated from the data first.',0,'Nothing has to be estimated.'],
 ['Off-policy learning works only in deterministic environments.',0,'It works in any environment.']],
 'Write the probability of the episode under each policy.','Both products contain the same factors $p(s\'\\mid s,a)$. In the fraction they cancel, and only the two policies remain.');
num('Greedy target with a tie','control',[[[5,5,2],3],[[1,4,4,4],4],[[7,7,0,3,1],5]],(q,k)=>{const M=Math.max(...q),g=q.filter(x=>x===M).length;return{
 q:`<p>The values in a state are $${q.join(',\\ ')}$. The target is greedy and splits ties evenly. The behaviour takes every action with the same probability. What is the ratio of a sample with one of the best actions?</p>`,a:k/g,
 w:[[k,'The target splits its probability among the best actions.'],[g/k,'It is target over behaviour.'],[1,'The behaviour takes this action less often than the target.'],[1/g,'That is the target probability. Divide by the behaviour probability.']],
 h:'How many best actions are there?',s:`<p>The target takes this action with probability $1/${g}$, the behaviour with $1/${k}$. The ratio is $${k}/${g}=${r(k/g)}$.</p>`}});

group('Averages');
num('Ordinary estimate','divide',[[[4,2,0],[10,4,6]],[[8,0,0,1],[3,9,5,1]],[[.5,2,1.5],[6,1,4]]],(w,g)=>{const t=sum(w.map((x,i)=>x*g[i])),W=sum(w);return{
 q:`<p>What is the ordinary importance sampling estimate?</p>`+tbl(['Episode',...w.map((_,i)=>i+1)],[row('Weight',w),row('Return',g)]),a:t/w.length,
 w:[[t/W,'That is the weighted estimate. Divide by the number of episodes.'],[t/(w.filter(x=>x).length)===t/w.length?NaN:t/w.filter(x=>x).length,'Episodes with weight 0 count in the number of episodes.'],[sum(g)/g.length,'That ignores the weights.'],[t,'Divide by the number of episodes.']],
 h:'All episodes count in the number, also those with weight 0.',s:`<p>Weighted sum: $${w.map((x,i)=>`${x}\\times${g[i]}`).join('+')}=${r(t)}$. Divided by $${w.length}$: $${r(t/w.length)}$. The weighted estimate would be $${r(t/W)}$.</p>`}});
multiq('Ordinary and weighted','compare','Which statements are true?',[
 ['The ordinary estimate is right on average.',1],
 ['The weighted estimate can be larger than every return seen.',0],
 ['The bias of the weighted estimate disappears with more data.',1],
 ['The ordinary estimate is always the more accurate one, because it is unbiased.',0]],
 'Being right on average is not the same as being close.','The weighted estimate is an average of returns with positive weights, so it stays in their range. Its bias fades. The ordinary estimate has no bias, but its spread can be enormous.');
mcq('The first estimate','compare','Weighted importance sampling has seen one episode so far, with weight 6 and return 5. What is the estimate?',[
 ['30',0,'That is the ordinary estimate, 6 times 5 divided by 1.'],
 ['5',1,'The weight cancels: 30/6.'],
 ['0.83',0,'Do not divide the return by the weight.'],
 ['It cannot be computed from one episode.',0,'It can, if the weight is not 0.']],
 'Divide the weighted sum by the sum of the weights.','$6\\times5/6=5$. Whatever the weight, the first estimate equals the first return with a weight above 0. This is where its bias comes from.');

group('The algorithm');
num('Running weighted average','update',[[8,6,4,12],[5,3,1,1],[0,2,2,-3]],(q,c,w,g)=>({
 q:`<p>So far $Q=${q}$ and the sum of the weights is $C=${c}$. A return $G=${g}$ with weight $W=${w}$ arrives. What is the new $Q$?</p>`,a:q+w/(c+w)*(g-q),
 w:[[q+w/c*(g-q),'Add W to C first, then divide.'],[q+1/(c+w)*(g-q)===q+w/(c+w)*(g-q)?NaN:q+1/(c+w)*(g-q),'The step size is W/C, not 1/C.'],[q+w*(g-q),'Divide the weight by the sum of the weights.'],[(q+w*g)/(c+w),'The old value stands for C weights, not for one.']],
 h:'First update C.',s:`<p>$C$ becomes $${c}+${w}=${c+w}$. The new value is $${q}+\\tfrac{${w}}{${c+w}}\\,(${g}-${q})=${r(q+w/(c+w)*(g-q))}$.</p>`}));
num('Weight for an action value','backwards',[[[.6,.3],[.9,.5],[.2,.4]],[[1,.5],[1,.25],[1,.5]],[[.8,.4],[.3,.6],[.5,.2]]],(...L)=>{const q=L.map(x=>x[0]/x[1]);return{
 q:`<p>An episode has three steps. Which weight does the return get when $Q$ of the first state and action is updated?</p>`+tbl(['Step','1','2','3'],[row('Target probability',L.map(x=>x[0])),row('Behaviour probability',L.map(x=>x[1]))]),a:q[1]*q[2],
 w:[[prod(q),'That is the weight for the state value. For an action value, the first action is given.'],[q[0],'It is the later actions that need a correction.'],[1/(q[1]*q[2])===q[1]*q[2]?NaN:1/(q[1]*q[2]),'It is target over behaviour.'],[q[1]+q[2],'Multiply the ratios.']],
 h:'Is the first action part of the question or part of the answer?',s:`<p>The first action is given. The ratios of steps 2 and 3 are $${r(q[1])}$ and $${r(q[2])}$, and the weight is their product: $${r(q[1]*q[2])}$.</p>`}});
mcq('What a greedy target learns','control','The target is greedy. In an episode of ten steps, the behaviour takes a non-greedy action in step 7 and greedy actions everywhere else. Which steps are used to update action values?',[
 ['All ten',0,'Before step 7 the weight is 0.'],
 ['Only step 7',0,'The steps after it are fine too.'],
 ['Steps 7 to 10',1,'Step 7 is still updated, because its own action is given.'],
 ['Steps 1 to 6',0,'These are the ones that are lost.']],
 'Go backwards. When does the weight become 0?','From step 10 back to step 7 the weight is above 0. It is multiplied by 0 only after the update of step 7. Steps 1 to 6 are not used.');

group('Which methods need it');
multiq('Off-policy without ratios','which','Which updates can learn off-policy without importance sampling?',[['Q-learning',1],['Monte Carlo',0],['Expected SARSA with the target policy in the average',1],['SARSA',0]],
 'Look for actions in the target that the behaviour has picked.','Q-learning computes a maximum and Expected SARSA an average. SARSA uses a sampled next action. Monte Carlo uses all later actions.');
num('One off-policy TD step','which',[[2,1,4,.5,.1,.8,.4],[0,-1,5,.8,.5,.3,.6],[3,0,3,1,.2,1,.25]],(v,w,n,g,a,p,u)=>{const d=w+g*n-v;return{
 q:`<p>$V(s)=${v}$, the reward is $${w}$, the next state is worth $${n}$, $\\gamma=${g}$ and $\\alpha=${a}$. The target takes this action with probability $${p}$, the behaviour with $${u}$. What is the new $V(s)$?</p>`,a:v+a*p/u*d,
 w:[[d?v+a*d:NaN,'That is the update without the ratio.'],[d?v+a*u/p*d:NaN,'It is target over behaviour.'],[v+a*(p/u*(w+g*n)-v),'Here the ratio multiplies the whole error, as in the chapter.']],
 h:'First the TD error, then the ratio.',s:`<p>TD error: $${w}+${g}\\times${n}-${v}=${r(d)}$. Ratio: $${p}/${u}=${r(p/u)}$. New value: $${v}+${a}\\times${r(p/u)}\\times${par(d)}=${r(v+a*p/u*d)}$.</p>`}});

// ---- in the text
mc('cover','The target policy never takes action C. The behaviour policy never takes it either. Is that a problem?',[
 ['Yes, every action must be tried',0,'Only those that the target might take.'],
 ['No, coverage asks only for the actions of the target',1,'For C, both probabilities are 0, and that is fine.'],
 ['Yes, because the ratio would be 0/0',0,'No sample contains C, so this ratio is never computed.'],
 ['It depends on the reward of C',0,'The reward of C plays no role for this target.']],
 'Which actions influence the value of the target?','The value of the target depends only on what the target does. If you want to learn the best policy, things change: then every action has to be tried.');
nm('weight',[[.6,.2,5],[.1,.5,20],[1,.25,-2]],(p,u,f)=>({
 q:`<p>The target takes an action with probability $${p}$, the behaviour with $${u}$. A sample with this action has reward $${f}$. With which value does the sample enter the average for the target?</p>`,a:p/u*f,
 w:[[f,'Multiply by the ratio.'],[u/p*f,'It is target over behaviour.'],[p*f,'Divide by the behaviour probability as well.']],
 h:'Does the target take this action more often or less often?',s:`<p>The ratio is $${p}/${u}=${r(p/u)}$, so the sample counts as $${r(p/u)}\\times${par(f)}=${r(p/u*f)}$.</p>`}));
nm('product',[[[.5,.25],[.6,.3],[.4,.8]],[[.9,.3],[.2,.4],[.5,.5]],[[1,.5],[0,.5],[1,.5]]],(...L)=>{const q=L.map(x=>x[0]/x[1]);return{
 q:`<p>What is the weight of this episode?</p>`+tbl(['Step','1','2','3'],[row('Target probability',L.map(x=>x[0])),row('Behaviour probability',L.map(x=>x[1]))]),a:prod(q),
 w:[[sum(q),'Multiply the ratios.'],[sum(q)/3,'Multiply the ratios, do not average them.'],[prod(q)?1/prod(q):NaN,'It is target over behaviour.'],[prod(L.map(x=>x[0]))||NaN,'Divide by the behaviour probabilities as well.']],
 h:'One ratio per step, then multiply.',s:`<p>$${q.map(x=>r(x)).join('\\times')}=${r(prod(q))}$.${prod(q)?'':' The target would never have done step 2, so the episode does not count.'}</p>`}});
nm('average',[[[3,0,1],[4,9,8]],[[2,2,0,1],[5,1,7,8]],[[6,.5,.5],[1,3,5]]],(w,g)=>{const s=sum(w.map((x,i)=>x*g[i])),W=sum(w);return{
 q:`<p>What is the weighted importance sampling estimate?</p>`+tbl(['Episode',...w.map((_,i)=>i+1)],[row('Weight',w),row('Return',g)]),a:s/W,
 w:[[s/w.length,'That is the ordinary estimate. Divide by the sum of the weights.'],[sum(g)/g.length,'That ignores the weights.'],[s,'Divide by the sum of the weights.']],
 h:'Divide by the sum of the weights.',s:`<p>Weighted sum: $${w.map((x,i)=>`${x}\\times${g[i]}`).join('+')}=${r(s)}$. Sum of the weights: $${r(W)}$. Estimate: $${r(s)}/${r(W)}=${r(s/W)}$. The ordinary estimate would be $${r(s/w.length)}$.</p>`}});
mc('jumps','A learner has an ordinary estimate of 0.8 after 100,000 episodes, and it has hardly moved for a long time. Has it converged?',[
 ['Yes, 100,000 episodes are plenty',0,'Not if the variance is infinite.'],
 ['No, one rare episode with a huge weight can still push it up',1,'Between two such episodes it drifts down slowly and looks calm.'],
 ['Yes, the true value must be 0.8',0,'The true value is 1.'],
 ['No, ordinary importance sampling is wrong on average',0,'It is right on average. The average includes the rare jumps.']],
 'What happens when an episode goes left 20 times and then earns the reward?','Such an episode has weight $2^{20}$, about a million. It adds about 10 to an average over 100,000 episodes. A calm estimate only means that nothing rare has happened lately.');
mc('back','What would happen if you changed the weight before updating $Q(s,a)$?',[
 ['Nothing, the order does not matter',0,'Try it with an action that the target never takes.'],
 ['Actions that the target never takes would never get a value',1,'Their ratio is 0, so their update would have weight 0.'],
 ['The return would be wrong',0,'The return does not depend on the weight.'],
 ['The algorithm would become on-policy',0,'It would still use data of the behaviour.']],
 'What is the ratio of an action that a greedy target rejects?','For control this is fatal. An action that is not greedy now could never prove that it is better. Its value $q(s,a)$ is about what comes after $a$, so the choice of $a$ needs no correction.');
mc('need','Why does Q-learning need no importance sampling?',[
 ['Because its behaviour equals its target',0,'It explores while it learns about the greedy policy.'],
 ['Because the only action chosen by the behaviour is the one being valued',1,'The next action is not sampled, the maximum is computed.'],
 ['Because it uses a table',0,'So does off-policy Monte Carlo.'],
 ['Because its rewards do not depend on the action',0,'They do, and the action is given.']],
 'Which actions appear in its update, and who chose them?','$Q(s,a)$ is about a given action. The reward and the next state come from the environment. After that comes a maximum, which is not a sample of the behaviour.');

// real cases and interview
mc('lesson',"An evaluation uses 1000 patients. One has a weight of 90, ninety have a weight of 1, and all others have 0. The effective sample size is the squared sum of the weights divided by the sum of the squared weights. What is it, roughly?",[["1000",0,"Most of them have weight 0 and say nothing."],["91",0,"That counts everybody with a weight above 0 alike."],["4",1,"180 squared is 32,400, divided by 8,190."],["90",0,"That is the largest weight."]],"The sum of the weights is 180. The sum of the squares is 8,100 + 90.","$180^2/8190\\approx4$. The result is about as uncertain as an average over four patients, although 1000 were in the study.");
mc('first',"“The estimate from old data says that the new policy is 20 % better. Shall we launch it?” Which beginning is strongest?",[["“Yes, 20 % is a lot.”",0,"The size says nothing about how sure it is."],["“How many of the old cases really support this number?”",1,"This asks for the effective sample size."],["“No, off-policy estimates are always wrong.”",0,"They can be very useful, if the data fit."],["“Yes, if the model is large enough.”",0,"The size of the model does not help here."]],"What can hide behind a good average?","First ask how many cases carry the estimate, then what the records do not contain, then plan a small test.");
// worked problems: the same kind with a twist
multi('p_cover','The target policy chooses between actions 1 and 2, each with probability 0.5, and never takes action 3. Which behaviour policies can be used?',[
 ['0.2, 0.2, 0.6',1,'Actions 1 and 2 both occur.'],['0.5, 0.5, 0',1,'It is the same policy.'],['1, 0, 0',0,'Action 2 is never tried.'],['0.01, 0.98, 0.01',1,'It is allowed, although the ratio for action 1 is 50.'],['0, 0.5, 0.5',0,'Action 1 is never tried.']],
 'Every action that the target can take needs a positive probability.','Only actions 1 and 2 have to be covered. Small probabilities are allowed, but they give large ratios and noisy estimates.');
nm('p_product',[[.75,.5,[1,1,0],8],[.6,.5,[1,0],5],[.9,.6,[1,1],4]],(p,m,A,G)=>{const w=A.reduce((s,a)=>s*(a?p/m:(1-p)/(1-m)),1);return{
 q:`<p>The target chooses left with $${p}$ and the behaviour with $${m}$. The only other action is right. An episode is ${A.map(a=>a?'left':'right').join(', ')}, with the return $${G}$. What does this episode add to the sum of ordinary importance sampling?</p>`,a:w*G,
 w:[[w,'That is the weight. Multiply it by the return.'],[G,'Weight the return with the ratios.'],[G/w,'You turned the ratios round. The target stands on top.']],
 h:'One ratio per step. Multiply them, then multiply by the return.',s:`<p>The ratios are $${A.map(a=>r(a?p/m:(1-p)/(1-m),3)).join(',\\ ')}$. Their product is $${r(w,3)}$, and $${r(w,3)}\\times${G}=${r(w*G)}$.</p>`}});
nm('p_average',[[[2,.5,0],[4,6,9],1],[[3,1],[2,10],1],[[2,.5,0],[4,6,9],0]],(W,G,wt)=>{const s=W.reduce((a,w,i)=>a+w*G[i],0),d=W.reduce((a,b)=>a+b);return{
 q:`<p>The episodes have the weights $${W.join(',\\ ')}$ and the returns $${G.join(',\\ ')}$. What is the ${wt?'weighted':'ordinary'} estimate?</p>`,a:s/(wt?d:W.length),
 w:[[s/(wt?W.length:d),wt?'That is the ordinary estimate.':'That is the weighted estimate.'],[G.reduce((a,b)=>a+b)/G.length,'You ignored the weights.'],[s,'Divide the sum.']],
 h:wt?'Divide by the sum of the weights.':'Divide by the number of episodes.',s:`<p>The weighted sum is $${r(s)}$. Divided by $${r(wt?d:W.length)}$ this gives $${r(s/(wt?d:W.length))}$.</p>`}});
mc('p_need','You update $Q(s,a)$ with the target $r+\\gamma\\sum_{a^\\prime}\\pi(a^\\prime\\mid s^\\prime)Q(s^\\prime,a^\\prime)$. The data come from another policy. Which ratio do you need?',[
 ['The product of all ratios until the end',0,'The target does not contain the rest of the episode.'],['The ratio of the action $a$',0,'The value of exactly this action is updated, so its probability does not matter.'],['The ratio of the action taken in $s^\\prime$',0,'The target does not use that action. It averages.'],['None',1,'No action of the behaviour stands in the target.']],
 'Which random action of the other policy influences the target?','The average over $a^\\prime$ is computed with the target policy. So nothing has to be corrected.');
};
