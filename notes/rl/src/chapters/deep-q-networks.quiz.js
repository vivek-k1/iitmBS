// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),par=x=>x<0?`(${r(x)})`:r(x),nz=(x,a)=>Math.abs(x-a)<.006?NaN:x,im=L=>L.indexOf(Math.max(...L)),mean=L=>L.reduce((a,b)=>a+b)/L.length,list=L=>L.map(x=>`$${r(x)}$`).join(', ');
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});
const row=(t,L)=>[t,...L.map(m0)];

group('The network');
num('A tiny network by hand','learned',[[[3,-3],[3,3],[1,2],[1,2],[-3,0,-1]],[[1,1],[2,-1],[-1,1],[2,1],[1,2,5]],[[1,-2],[0,1],[2,0],[1,1],[4,3,-1]]],(a,b,c,s,o)=>{const p=[a,b,c].map(k=>k[0]*s[0]+k[1]*s[1]),h=p.map(x=>Math.max(0,x)),v=h.reduce((t,x,i)=>t+x*o[i],0);return{
 q:`<p>A network has two inputs, three hidden units and one output for action A. Each hidden unit adds up its weighted inputs, and turns negative sums into 0. The state is $(${s.join(',\\ ')})$. What is the value of A?</p>`+tbl(['Hidden unit','Weight of input 1','Weight of input 2','Weight to the output'],[a,b,c].map((k,i)=>row(i+1,[...k,o[i]]))),a:v,
 w:[[nz(p.reduce((t,x,i)=>t+x*o[i],0),v),'Turn negative sums into 0 first.'],[nz(h.reduce((x,y)=>x+y),v),'Multiply by the weights to the output.']],
 h:'First the three hidden units, then the output.',s:`<p>Sums: ${list(p)}. After removing negative ones: ${list(h)}. Output: $${h.map((x,i)=>`${r(x)}\\times${par(o[i])}`).join('+')}=${r(v)}$.</p>`}});
mcq('The last layer','outputs','Why does the last layer of a Q-network not use a function that squeezes the output between 0 and 1?',[
 ['The errors could not be passed back through it',0,'They could. Hidden layers do this all the time.'],
 ['Values can be any number',1,'With costs they are negative, with many rewards they are large.'],
 ['It would be too slow',0,'The time is not the problem.'],
 ['The outputs must add up to 1',0,'Values are not probabilities.']],
 'What is a value? Which numbers can it be?','A value is an expected return. It can be −100 or 5,000, so the output must not be limited.');

group('Remedies');
mcq('What replay repairs','replay','Which problem does the replay buffer solve?',[
 ['The target moves as fast as the prediction',0,'That is the job of the target network.'],
 ['Steps in a row are too alike',1,'A random batch mixes many situations.'],
 ['The maximum is too high',0,'That is the job of Double DQN.'],
 ['The agent explores too little',0,'Exploring is the job of epsilon.']],
 'What is different about a random batch?','Drawn at random from a large memory, the steps are nearly independent of each other. As a bonus, every step can be used several times.');
multiq('The target network','target','What is true about the target network?',[
 ['It gives the online network a steadier goal',1],['It changes more slowly than the online network',1],['It is trained on its own batches',0],['It makes the replay buffer unnecessary',0]],
 'Where do its weights come from?','Its weights are copied from the online network, all at once or bit by bit. It does nothing about steps that are alike, so DQN uses both remedies.');
mcq('Old steps are fine','replay','Why may DQN learn from steps made by a much older policy?',[
 ['Because Q-learning is off-policy',1,'Its target asks for the best next action, not for the one that was taken.'],
 ['Because the old policy was better',0,'It was usually worse.'],
 ['Because the target network is just as old',0,'The steps may be far older.'],
 ['Because the rewards are stored too',0,'SARSA would have the rewards as well, and still could not do it.']],
 'Would it also work for SARSA?','The reward and the next state come from the environment, whoever acts. The target then takes the maximum, so the next action of the old policy is not needed.');
num('Soft copy','target',[[2,4,.01],[10,0,.05],[-1,1,.1]],(o,n,t)=>({
 q:`<p>A weight of the target network is $${o}$, and the same weight of the online network is $${n}$. What is the target weight after a soft copy with $\\tau=${t}$?</p>`,a:t*n+(1-t)*o,
 w:[[t*o+(1-t)*n,'The small share belongs to the online network.'],[n,'That would be a hard copy.']],
 h:'The copy moves only a tiny bit.',s:`<p>$${t}\\times${par(n)}+${r(1-t)}\\times${par(o)}=${r(t*n+(1-t)*o,4)}$.</p>`}));

group('Double and dueling');
num('Double DQN target','judge',[[1,.9,[2,5,3],[4,1,6]],[0,.5,[7,3,1],[2,8,4]],[-2,.8,[0,1,5],[10,3,5]]],(R,g,o,t)=>{const a=R+g*t[im(o)];return{
 q:`<p>The reward is $${R}$ and $\\gamma=${g}$. What is the target of Double DQN?</p>`+tbl(['Next state','A','B','C'],[row('Online network',o),row('Target network',t)]),a,
 w:[[nz(R+g*Math.max(...t),a),'That is the target of DQN. Let the online network choose.'],[nz(R+g*Math.max(...o),a),'The online network only chooses. The target network judges.'],[nz(R+g*o[im(t)],a),'You swapped the two networks.'],[g===1?NaN:nz(R+t[im(o)],a),'You forgot the discount.']],
 h:'Which action does the online network like best?',s:`<p>The online network chooses ${'ABC'[im(o)]}. The target network gives it $${t[im(o)]}$. So $${R}+${g}\\times${t[im(o)]}=${r(a)}$. DQN would use $${R}+${g}\\times${Math.max(...t)}=${r(R+g*Math.max(...t))}$.</p>`}});
num('A tie in the choice','judge',[[1,.9,[5,5,3],[4,1,6]],[2,.5,[3,8,8],[1,6,2]]],(R,g,o,t)=>{const M=Math.max(...o),I=[0,1,2].filter(i=>o[i]===M),y=I.map(i=>R+g*t[i]);return{
 q:`<p>In the next state two actions tie for the online network, and it picks one of them at random. The reward is $${R}$ and $\\gamma=${g}$. What is the target of Double DQN on average?</p>`+tbl(['Next state','A','B','C'],[row('Online network',o),row('Target network',t)]),a:mean(y),
 w:[[R+g*Math.max(...t),'That is the target of DQN.'],[y[0],'That is right only if the first of the two is picked.'],[y[1],'That is right only if the second of the two is picked.']],
 h:'Work out the target for each of the two, then take the average.',s:`<p>With ${'ABC'[I[0]]} the target is $${r(y[0])}$, with ${'ABC'[I[1]]} it is $${r(y[1])}$. The average is $${r(mean(y))}$. In DQN a tie makes no difference, because the maximum is the same.</p>`}});
num('Dueling, minus the largest','mean',[[3,[2,0,-2,4],0],[5,[1,3],0],[-1,[0,-3,6],1]],(V,A,i)=>{const b=Math.max(...A),q=V+A[i]-b;return{
 q:`<p>In a dueling network $V=${V}$ and the advantages are ${list(A)}. The network subtracts the largest advantage. What is the value of the ${['first','second'][i]} action?</p>`,a:q,
 w:[[nz(V+A[i],q),'Subtract the largest advantage.'],[nz(V+A[i]-mean(A),q),'That is the version with the mean.'],[nz(V-A[i]+b,q),'The advantage is added, not subtracted.']],
 h:'Which advantage is the largest?',s:`<p>$${V}+${par(A[i])}-${b}=${r(q)}$. The best action gets exactly $V=${V}$.</p>`}});
mcq('When dueling helps','why','Where does a dueling network help most?',[
 ['In states where the actions make little difference',1,'Then learning the value of the state is enough.'],
 ['If rewards are very rare',0,'That is a problem of exploring.'],
 ['If the values are too high',0,'That is the job of Double DQN.'],
 ['If there is only one action',0,'Then there is nothing to separate.']],
 'Think of the empty road.','Every step improves the value branch, whatever action was taken. Without the split, the value of each action has to be learned separately.');
multiq('Advantages','advantage','What is true about advantages?',[
 ['Averaged over the policy they are 0',1],['A positive one means the action is better than the policy on average',1],['For the best policy, the best action has a positive advantage',0],['They are the value of the state minus the value of the action',0]],
 'The definition is $q_\\pi(s,a)-v_\\pi(s)$.','For the best policy the value of the state equals the value of the best action. So the best action has advantage 0 and all worse ones are negative.');

// ---- in the text
mc('net','A game has 10 actions. How many outputs does its Q-network have?',[
 ['1',0,'Then you would need one pass per action.'],['10',1,'One value per action, all in one pass.'],['84 × 84',0,'That is the size of the input picture.'],['One per state',0,'There are far too many states. The state is the input.']],
 'State in, …','The state goes in, and one value for each action comes out. The maximum is then easy to take.');
mc('trouble','Why does the target move in Q-learning with a network, but hardly in a table?',[
 ['The rewards of a network are noisier',0,'The rewards come from the environment.'],
 ['Changing the value of one state also changes the next state',1,'They share weights, and they are very similar.'],
 ['A network uses a larger discount',0,'The discount is the same.'],
 ['A table has no maximum in its target',0,'It has the same target.']],
 'What does an update change in a table, and what in a network?','In a table, an update changes one entry, and the next state usually has a different one. In a network similar states move together, so the target moves with the prediction.');
nm('fixes',[[2,.5,3,[4,8,6],[1,10,2]],[-1,.9,0,[5,2,1],[3,4,0]],[0,.8,6,[1,1,9],[5,10,5]]],(R,g,p,o,t)=>{const a=R+g*Math.max(...t)-p;return{
 q:`<p>The reward is $${R}$, $\\gamma=${g}$, and the online network predicts $${p}$ for the action taken. What is the error of DQN?</p>`+tbl(['Next state','A','B','C'],[row('Online network',o),row('Target network',t)]),a,
 w:[[nz(a+p,a),'That is the target. Subtract the prediction.'],[nz(R+g*Math.max(...o)-p,a),'The target comes from the target network.'],[nz(-a,a),'It is target minus prediction.']],
 h:'Which network computes the target?',s:`<p>Target: $${R}+${g}\\times${Math.max(...t)}=${r(a+p)}$. Error: $${r(a+p)}-${p}=${r(a)}$. The values of the online network in the next state are not needed.</p>`}});
nm('step',[[2,.9,5,7],[-10,.99,-4,3],[0,.5,1,8]],(R,g,p,t)=>({
 q:`<p>A stored step ended the episode with reward $${R}$. The prediction was $${p}$, and $\\gamma=${g}$. For the end state the target network gives a largest value of $${t}$. What is the error?</p>`,a:R-p,
 w:[[R+g*t-p,'The episode is over. Whatever the network says about the end state does not count.'],[R,'Subtract the prediction.'],[p-R,'It is target minus prediction.']],
 h:'What comes after the end?',s:`<p>The target is the reward alone. The error is $${R}-${par(p)}=${r(R-p)}$. This is why the memory also stores whether the episode ended.</p>`}));
mc('double','In Double DQN, which network does what?',[
 ['The target network chooses, the online network judges',0,'It is the other way round.'],
 ['The online network chooses, the target network judges',1,'So a lucky error in one is not confirmed by the other.'],
 ['Both choose, and the larger value counts',0,'This would make the values even higher.'],
 ['The target network does both',0,'That is DQN.']],
 'Which network knows the latest about good actions?','The online network knows the latest and picks the action. The target network was not involved in the choice, so it judges more fairly.');
nm('dueling',[[5,[1,3],0],[3,[2,0,-2,4],3],[-2,[6,0,0],1]],(V,A,i)=>{const q=V+A[i]-mean(A);return{
 q:`<p>In a dueling network $V=${V}$ and the advantages are ${list(A)}. The network subtracts the mean. What is the value of the ${['first','second','third','fourth'][i]} action?</p>`,a:q,
 w:[[nz(V+A[i],q),'Subtract the mean advantage.'],[nz(V+A[i]-Math.max(...A),q),'That is the version with the largest advantage.'],[nz(V-A[i]+mean(A),q),'The advantage is added, not subtracted.']],
 h:'Work out the mean first.',s:`<p>The mean is $${r(mean(A))}$. So $${V}+${par(A[i])}-${par(mean(A))}=${r(q)}$. The mean of all action values is $V=${V}$.</p>`}});

// real cases and interview
mc('lesson',"Why were random changes added to the winds in the simulator?",[["To make the training faster",0,"It makes it harder and rather slower."],["So that the network learns to act when the forecast is wrong",1,"Above the ocean the forecast is always a bit wrong."],["Because recorded weather is not allowed",0,"It was used as well."],["To fill the replay buffer",0,"The buffer fills with any steps."]],"What is different in reality?","A network trained on exact winds would trust them. Varying what you do not know exactly is a common way to get from simulation to reality.");
mc('first',"“How do you know that your DQN has learned something?” Which beginning is strongest?",[["“The loss has become small.”",0,"The target may be wrong, and the loss small all the same."],["“I test it without exploring in new episodes, over several runs, against a simple rule.”",1,"This measures what counts."],["“The epsilon has reached its final value.”",0,"That only means that time has passed."],["“One run got a record score.”",0,"One lucky run proves little."]],"What do you want to know: whether it fits its targets, or whether it acts well?","Judge the behaviour and not the loss, over several runs, because single runs differ a lot.");
// worked problems: the same kind with a twist
{const W=[[3,-3],[3,3],[1,2]],O=[[-3,-4],[0,5],[-1,-1]],H=s=>W.map(w=>Math.max(0,w[0]*s[0]+w[1]*s[1]));
nm('p_forward',[[[0,1],1],[[1,0],0],[[2,1],1]],(s,a)=>{const h=H(s),raw=W.map(w=>w[0]*s[0]+w[1]*s[1]),y=h.reduce((q,x,i)=>q+x*O[i][a],0),z=raw.reduce((q,x,i)=>q+x*O[i][a],0);return{
 q:`<p>The same network. What is the value of action $${a+1}$ in the state $(${s.join(',')})$?</p>`,a:y,
 w:[[z,'You forgot ReLU. Negative hidden values become 0.'],[h.reduce((q,x,i)=>q+x*O[i][1-a],0),'That is the other action.'],[Math.max(0,y),'There is no ReLU at the output.']],
 h:'Three hidden values first, negative ones become 0.',s:`<p>Hidden: $(${raw.join(',\\ ')})$ becomes $(${h.join(',\\ ')})$. Action ${a+1}: $${h.map((x,i)=>`${par(O[i][a])}\\times${x}`).join('+')}=${y}$.</p>`}});}
nm('p_size',[[[4,6],[3,3],5],[[84,84],[0,0],18],[[10,10],[6,5],4]],([a,b],[c,d],n)=>{const y=a*b+c*d+n;return{
 q:`<p>${c?`The state is coded by a grid of $${a}\\times${b}$ tiles and by $${c}\\times${d}$ circles.`:`The state is one grey picture with $${a}\\times${b}$ pixels, fed in directly.`} There are $${n}$ actions. How many inputs and outputs does the network have together?</p>`,a:y,
 w:[[a*b+c*d,'Add one output for each action.'],[(a*b+c*d)*n,'The actions are outputs of the same network. Add, do not multiply.'],[a*b+c*d+1,'There is one output for each action, not one in total.']],
 h:'One input per number in the code, one output per action.',s:`<p>$${a*b}${c?`+${c*d}`:''}$ inputs and $${n}$ outputs, together $${y}$.</p>`}});
mc('p_output','In a game all rewards are −1. What happens with a ReLU at the output of the DQN?',[
 ['Nothing, ReLU does not change the order of the actions.',0,'All true values are negative, and ReLU turns all of them into 0.'],['All action values become 0 or more, so the network cannot represent the right values.',1,'Every return is negative here.'],['The network learns faster.',0,'It cannot reach its targets at all.'],['The values become probabilities.',0,'That would need a softmax, and action values are not probabilities.']],
 'Which sign do the returns have?','If every step costs 1, all returns are negative. An output that is never below 0 cannot fit them.');
nm('p_targets',[[[2,9,4],[5,1,6],0,.5,1],[[7,3,1],[2,8,4],3,.9,1],[[7,3,1],[2,8,4],3,.9,0]],(A,B,rw,g,dd)=>{const i=A.indexOf(Math.max(...A)),D=rw+g*B[i],N=rw+g*Math.max(...B),y=dd?D:N;return{
 q:`<p>In $S^\\prime$ the online network says $${A.join(',\\ ')}$ and the target network says $${B.join(',\\ ')}$. The reward is $${rw}$ and $\\gamma=${g}$. What is the target of ${dd?'Double DQN':'DQN'}?</p>`,a:y,
 w:[[dd?N:D,dd?'That is DQN.':'That is Double DQN.'],[rw+g*Math.max(...A),'The online network must not judge its own choice.']],
 h:dd?'Online chooses, target judges.':'The target network does both.',s:dd?`<p>The online network prefers action ${i+1}. The target network gives it $${B[i]}$. So $${rw}+${g}\\times${B[i]}=${r(y)}$.</p>`:`<p>The largest value of the target network is $${Math.max(...B)}$. So $${rw}+${g}\\times${Math.max(...B)}=${r(y)}$.</p>`}});
nm('p_duel',[[4,[1,2,6],2,0],[4,[1,2,6],1,1],[-1,[0,3],0,0]],(V,A,k,mx)=>{const m=A.reduce((a,b)=>a+b)/A.length,M=Math.max(...A),y=V+A[k]-(mx?M:m);return{
 q:`<p>$V=${V}$ and $A=(${A.join(',\\ ')})$. The network subtracts the ${mx?'maximum':'mean'}. What is the value of action $${k+1}$?</p>`,a:y,
 w:[[V+A[k]-(mx?m:M),mx?'You subtracted the mean.':'You subtracted the maximum.'],[V+A[k],'Subtract first.'],[A[k]-(mx?M:m),'Add the value of the state.']],
 h:`State value plus advantage minus the ${mx?'largest':'average'} advantage.`,s:`<p>$${V}+(${A[k]}-${r(mx?M:m)})=${r(y)}$</p>`}});
mc('p_cure','You switch off the target network but keep the replay buffer. What do you expect?',[
 ['Consecutive samples become alike again.',0,'The buffer still mixes them.'],['Learning can become unstable, because each update also moves the target.',1,'The network chases its own output.'],['The agent stops exploring.',0,'Exploration comes from the behaviour policy.'],['The values become too low.',0,'If anything, they tend to be too high.']],
 'What does the target network keep still?','The prediction and the target then come from the same weights. A step towards the target shifts the target as well.');
};
