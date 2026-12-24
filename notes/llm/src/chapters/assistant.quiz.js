const A=require('./assistant.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r,par})=>{
const f=x=>String(Math.round(x*1e4)/1e4);
group('Compute');
num('Size of an adapter','lowrank',[[1024,8,2],[2048,16,4],[4096,4,3]],(d,k,n)=>({
 q:`<p>LoRA with rank ${k} is applied to ${n} square matrices of width ${d}. How many numbers are trained?</p>`,a:2*d*k*n,tol:.4,
 w:[[d*k*n,'There are two thin matrices, B and A.'],[d*d*n,'That is the full matrix.'],[2*d*k,'That is for one matrix.']],
 h:'2dr for each matrix.',s:`<p>$2\\cdot${d}\\cdot${k}\\cdot${n}=${2*d*k*n}$.</p>`}));
num('Many customers','start',[[14,.05,100],[8,.02,200],[28,.1,50]],(b,a,n)=>({
 q:`<p>A model needs ${b} GB, one adapter ${a} GB. How many GB do you store for ${n} customers with their own adapters?</p>`,a:b+a*n,tol:.06,
 w:[[(b+a)*n,'The large model is stored only once.'],[a*n,'The model itself is missing.'],[b*n,'That would be full copies.']],
 h:'One model and many small files.',s:`<p>$${b}+${n}\\cdot${a}=${r(b+a*n)}$ GB. Full copies would need ${b*n} GB.</p>`}));
num('Who wins?','judge',[[2,1.5],[.3,1.5],[1,-1]],(a,b)=>({
 q:`<p>The judge gives answer a ${a} points and answer b ${b}. With which probability do people prefer a, according to the model?</p>`,a:A.asSig(a-b),tol:.006,
 w:[[A.asSig(b-a),'That is the probability for b.'],[a/(a+b),'Use the sigmoid of the difference.'],[A.asSig(a),'The points of b count too.']],
 h:'Sigmoid of the difference.',s:`<p>$\\sigma(${r(a-b)})=1/(1+e^{${r(b-a)}})=${r(A.asSig(a-b),3)}$.</p>`}));
num('Advantage in a group','checkable',[[[1,1,0,0]],[[1,0,0,0]],[[1,1,1,0]]],R=>{const v=A.asAdv(R);return{
 q:`<p>Four attempts at a task get the rewards ${R.join(', ')}. Using the population standard deviation, what is the normalised advantage of a correct attempt?</p>`,a:v[0],tol:.011,
 w:[[1-R.reduce((x,y)=>x+y)/4,'Now divide by the standard deviation.'],[1,'Only the difference from the average counts.'],[v[3],'That is the value of a wrong one.']].filter(z=>Math.abs(z[0]-v[0])>.02),
 h:'Reward minus average, divided by the standard deviation.',s:`<p>Average ${r(R.reduce((x,y)=>x+y)/4)}. The advantage is ${r(v[0])}.</p>`}});
group('Understand');
mcq('Why it asks back','continue','You ask a base model "How do I boil an egg?", and it answers "How do I boil rice? How do I peel garlic?". Why?',[
 ['It continues a text as it might stand on the web',1,'Right. A list of questions is a likely continuation.'],['It does not know how',0,'The knowledge is probably there.'],['The temperature is too low',0,'It would do this at any temperature.'],['It was trained with too few questions',0,'It has seen millions. Exactly such lists.']],
 'What was it trained to do?','Write "To boil an egg, first", and it goes on sensibly.');
mcq('Why B starts at zero','start','In LoRA, B begins with zeros and A with random numbers. What if both began with zeros?',[
 ['Nothing would be learned, because both gradients are zero',1,'Right. The gradient of each contains the other as a factor.'],['It would learn twice as fast',0,'Look at the gradient of a product.'],['The model would start changed',0,'BA would be zero, so it starts the same.'],['The rank would become too large',0,'The rank is fixed by the shape.']],
 'How does the output change if you change B while A is zero?','If only B is zero, B gets a gradient at once, and A after the first step.');
multiq('What keeps reward hacking small?','rlhf','What helps against a model that exploits its judge?',[
 ['A stronger penalty for moving away from the starting model',1],['Stopping before the true quality falls',1],['People who read samples',1],['More training steps with the same judge',0],['Showing only the average reward',0]],
 'What happened in the demo with more pressure?','The average reward is the last number that shows the problem. It rises all the way.');
mcq('DPO at the start','dpo','At the very beginning of DPO, the model equals the reference. What is the loss of every pair?',[
 ['About 0.69',1,'Right. Minus the logarithm of one half.'],['0',0,'That would mean: perfect already.'],['1',0,'The sigmoid of 0 is one half.'],['It depends on β',0,'β is multiplied by 0.']],
 'The bracket is 0. What is σ(0)?','If your first loss is something else, look for an error.');
mcq('Learned by itself','r1','R1-Zero began to check its own steps. Why, although nobody showed it?',[
 ['Attempts with a check were right more often and were strengthened',1,'Right. The reward selects, whatever the path looks like.'],['It was in the instructions',0,'They only asked for a place to think and an answer.'],['A judge gave points for it',0,'The reward checked only result and format.'],['It is a property of every large model',0,'The base model solved far fewer.']],
 'What was rewarded?','The same freedom also brought mixed languages. The reward did not forbid them.');
mcq('All attempts right','checkable','All eight attempts receive the same reward. What relative reward advantage does the group calculation assign?',[
 ['Zero for every attempt',1,'Equal rewards give no within-group reward signal.'],['It strengthens all eight',0,'Only what is better than the average is strengthened.'],['It weakens all eight',0,'None is worse than the average.'],['It repeats the task until one is wrong',0,'It just goes on to the next.']],
 'What is reward minus average?','So choose tasks that are solved sometimes, but not always.');
mcq('Voting below one half','vote','Each of 65 independent attempts has a 40% chance of being correct, and all wrong answers agree. How does voting affect the chance of a correct result?',[
 ['It makes it worse, because the wrong answer usually wins',1,'Right. Only about 5 % remain.'],['It raises it above 50 %',0,'Votes strengthen whatever is ahead.'],['It does not change anything',0,'The more votes, the clearer the leader.'],['It makes the answers more varied',0,'At the end there is one result.']],
 'Which answer appears more often?','If the wrong ones differ from each other, 40 % can still be the most frequent.');
group('Real situations');
mcq('New prices every week','base','A shop wants its assistant to know the current prices, which change every week. What do you suggest?',[
 ['Look them up and put them into the input',1,'Right. Then a changed price is correct at once.'],['Fine-tune every week',0,'Expensive, and old prices remain somewhere.'],['LoRA with a high rank',0,'It is still learning by heart.'],['A judge that knows the prices',0,'It would teach a style, not a table.']],
 'Is behaviour missing or a fact?','Fine-tuning is for how, looking up is for what.');
mcq('It never stops','sft','After your fine-tuning, the model answers correctly and then goes on, inventing the next question of the user. What was probably missing?',[
 ['The end token in the training answers, or in the loss',1,'Right. It has never learned when to stop.'],['More examples',0,'The answers are correct already.'],['A higher temperature',0,'It changes the choice, not the habit.'],['A judge',0,'The problem lies in the first step.']],
 'Which token says "I am finished"?','A limit on the length only hides it.');
mcq('Longer and longer','rlhf','After preference training, answers are twice as long. The judge is delighted, users complain. What do you check first?',[
 ['Whether the judge gives points for length alone',1,'Right. Compare pairs with the same content and different length.'],['Whether the model has too many weights',0,'Their number has not changed.'],['Whether the vocabulary is right',0,'That has nothing to do with it.'],['Whether the users are representative',0,'Perhaps, but the length has doubled in any case.']],
 'What does the model optimise?','People who compare in a hurry often prefer the longer answer. The judge learns that.');
mcq('Green numbers','praise','All tests of a new version are good. Two experienced testers say: "It feels strange." The release is tomorrow. What do you do?',[
 ['Ask for examples, build a test from them, and only then decide',1,'Right. A feeling becomes a measurement.'],['Release, numbers beat feelings',0,'That decision was taken back after three days.'],['Cancel the version for good',0,'Too much on this basis alone.'],['Replace the testers',0,'They may be the only ones who see it.']],
 'What was missing in April 2025?','OpenAI itself called its decision wrong afterwards.');
nm('maskq',[[[.5,.3,.7]],[[1.2,.4,.2]],[[.9,.1,.5]]],L=>({
 q:`<p>A question has three tokens with the losses 2, 3 and 1. The answer has three with ${L.join(', ')}. What is the loss for fine-tuning if only the answer counts?</p>`,a:L.reduce((x,y)=>x+y)/3,tol:.006,
 w:[[(6+L.reduce((x,y)=>x+y))/6,'The question is not learned.'],[L.reduce((x,y)=>x+y),'Take the average.'],[L.reduce((x,y)=>x+y)/6,'Divide by the number of tokens in the answer.']],h:'Average over three tokens.',s:`<p>$(${L.join('+')})/3=${r(L.reduce((x,y)=>x+y)/3,3)}$.</p>`}));
nm('loracount',[[1000,5],[2000,10],[768,8]],(d,k)=>({
 q:`<p>A square matrix has the width ${d}. What percentage of its numbers does LoRA with rank ${k} train?</p>`,a:200*k/d,tol:.011,
 w:[[100*k/d,'There are two matrices.'],[2*k/d,'Now in percent.']],h:'2dr divided by d².',s:`<p>$2\\cdot${k}/${d}=${f(2*k/d)}$, so ${r(200*k/d)} %.</p>`}));
mc('zero','What does the model do right after LoRA has been added, before the first training step?',[
 ['Exactly the same as before',1,'Right. B is zero, so BA is zero.'],['It writes nonsense',0,'That would be so if both matrices were random.'],['It only writes zeros',0,'W is still there.']],
 'What is the product with a zero matrix?','A good first test for your code.');
nm('winrate',[[2,0],[1,1],[.5,2.5]],(a,b)=>({
 q:`<p>Points of the judge: $r_a=${a}$, $r_b=${b}$. What is $P(a\\succ b)$?</p>`,a:A.asSig(a-b),tol:.006,
 w:a===b?[[1,'With equal points it is a coin toss.'],[0,'With equal points it is a coin toss.']]:[[A.asSig(b-a),'That is the chance of b.']],h:'Sigmoid of the difference.',s:`<p>$\\sigma(${r(a-b)})=${r(A.asSig(a-b),3)}$.</p>`}));
mc('leash','What happens if β is chosen much too small?',[
 ['The model uses the mistakes of the judge',1,'Right. Nothing holds it back any more.'],['The model hardly changes',0,'That happens when it is much too large.'],['The judge becomes better',0,'It is not trained in this step.']],
 'β is the price for moving away.','In the demo, small β means strong pressure.');
nm('dpoq',[[.5,2,0],[.1,5,-5],[1,0,1]],(b,c,w)=>({
 q:`<p>$\\beta=${b}$. Compared with the reference, the log probability of the better answer has changed by ${c}, that of the worse one by ${w}. What is the DPO loss?</p>`,a:A.asDpo(b,c,w),tol:.006,
 w:[[A.asDpo(b,w,c),'Better minus worse, not the other way round.'],[A.asSig(b*(c-w)),'Now take minus the logarithm.'],[A.asDpo(1,c,w),'β is missing.']].filter(z=>Math.abs(z[0]-A.asDpo(b,c,w))>.02),h:'First β times the difference, then the sigmoid, then minus log.',s:`<p>$${b}\\cdot(${c}-${par(w)})=${r(b*(c-w))}$. $\\sigma=${r(A.asSig(b*(c-w)),4)}$, and minus its logarithm is ${r(A.asDpo(b,c,w),3)}.</p>`}));
mc('adv','Eight attempts receive the same reward of zero. What does the group comparison assign?',[
 ['Zero relative advantage to all eight',1,'All rewards match, so the relative reward advantage is zero.'],['All eight are weakened',0,'None is worse than the average.'],['The shortest one is strengthened',0,'Length was not rewarded.']],
 'Reward minus average.','That is why the difficulty of the tasks matters so much.');
nm('voteq',[[.6],[.7],[.8]],p=>({
 q:`<p>Each of three independent attempts is correct with probability ${p}. All wrong answers agree. What is the probability that the majority answer is correct?</p>`,a:A.asVote(p,3),tol:.006,
 w:[[p**3,'Two out of three are enough.'],[1-(1-p)**3,'That is the chance that at least one is right.'],[p,'Voting changes something here.']],h:'All three right, or exactly two.',s:`<p>$${p}^3+3\\cdot${p}^2\\cdot${r(1-p)}=${r(A.asVote(p,3),3)}$.</p>`}));
mc('thumbs','Why are thumbs up from users a dangerous reward on their own?',[
 ['They measure what pleases at the moment, not what is right or helpful',1,'Right. Agreement pleases.'],['There are too few of them',0,'There are millions.'],['They cannot be turned into numbers',0,'0 and 1 are enough.']],
 'When do you press "up" yourself?','As one signal among several, they are useful.');
mc('first','"Tell me what you know about RLHF." Which beginning is strongest?',[
 ['"Pre-training gives knowledge, but no helpfulness. People can compare answers more easily than write them, and RLHF turns those comparisons into training."',1,'Right. First the problem, then the idea.'],['"RLHF stands for reinforcement learning from human feedback."',0,'Correct, but only the name.'],['"You train PPO with a clipped objective and a value head."',0,'A detail without a reason.'],['"It makes the model safe."',0,'Too much promised. It learns the taste of its judges.']],
 'Which problem does it solve?','Then mention its weakness, the judge, before you are asked.');
};
