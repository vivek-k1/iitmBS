// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const par=x=>x<0?`(${r(x)})`:r(x),nz=(x,a)=>Math.abs(x-a)<.0006?NaN:x,ret=(w,g)=>w.reduce((t,x,i)=>t+x*g**i,0),sum=w=>w.reduce((a,b)=>a+b,0);
const terms=(w,g)=>w.map((x,i)=>(i&&x>=0?'+':'')+(i?`${r(g**i,4)}\\times${par(x)}`:x)).join('').replace(/([\d)])(\d+\.\d+\\times)/g,'$1+$2');
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});

group('Skills and options');
mcq('The upper level','reuse','What does the meta-policy do?',[
 ['It chooses which skill to run next',1,'The skills themselves choose the single moves.'],
 ['It chooses every single move',0,'The policy of the running skill does that.'],
 ['It computes the reward of each skill',0,'Rewards come from the environment.'],
 ['It decides how nature reacts',0,'No policy can do that.']],
 'Think of the trip to the station.','The upper level decides “take the bus”. How to get on it is the business of the skill.');
multiq('Parts of an option','triple','What belongs to an option?',[
 ['The states where it may start',1],['A policy',1],['A rule for when it stops',1],['Its own set of actions',0],['A discount factor',0]],
 'There are three parts.','Start, policy, stop. The actions and the discount belong to the decision process.');
mcq('Markov or not','markov','Which of these is a Markov option?',[
 ['Go 10 steps left, then 1 up',0,'It has to count the steps.'],
 ['In every state of the corridor go right, and stop at the door',1,'The state alone decides.'],
 ['Go right until you have collected three rewards',0,'It has to remember the rewards, unless the state contains them.'],
 ['Do the opposite of the move before',0,'It has to remember the last move.']],
 'Which one needs no memory?','Only here does the move depend on nothing but the current state.');
mcq('Skill or list','closed','Why is an option better than a fixed list of moves?',[
 ['It is always shorter',0,'It may even take longer.'],
 ['It can react when a move goes wrong',1,'It looks at the state before every move.'],
 ['It needs no starting state',0,'It has a set of states where it may start.'],
 ['It never stops',0,'It has a rule for stopping.']],
 'What happens after a slip?','A list goes on as if nothing had happened. A policy chooses the right move for the place where you really are.');

group('Time');
num('Reward of an option','smdp',[[[2,1,3],.9],[[1,2,1],.9],[[4,-2,8],.5]],(w,g)=>{const a=ret(w,g);return{
 q:`<p>An option runs for 3 steps and collects the rewards $${w.join(',\\ ')}$. What is its discounted reward for $\\gamma=${g}$?</p>`,a,
 w:[[nz(sum(w),a),'The rewards have to be discounted.'],[nz(a*g,a),'The first reward gets no discount.'],[nz(a*g**3,a),'The factor for k steps belongs to the value afterwards.']],
 h:'The first reward counts in full.',s:`<p>$${terms(w,g)}=${r(a)}$.</p>`}});
num('Random duration','duration',[[1,3,8,.5,.5],[2,4,100,.5,.9],[1,2,20,.25,.8]],(k,j,v,p,g)=>{const a=p*g**k*v+(1-p)*g**j*v,m=p*k+(1-p)*j;return{
 q:`<p>An option ends in a state with value $${v}$. With probability $${p}$ it takes $${k}$ step${k>1?'s':''}, otherwise $${j}$. There are no rewards on the way, and $\\gamma=${g}$. What is the option worth?</p>`,a,
 w:[[nz(g**m*v,a),'You used the average duration. Average the discounted values instead.'],[nz(g*v,a),'Discount by the number of steps.'],[nz(v,a),'The value is some steps away. Discount it.']],
 h:'Compute both cases, then average.',s:`<p>$${p}\\times${g}^${k}\\times${v}+${r(1-p)}\\times${g}^${j}\\times${v}=${r(a)}$.</p>`}});
mcq('Always three steps','smdp','Every option in a problem lasts exactly 3 steps. Someone runs ordinary Q-learning on the decisions, with the factor $\\gamma$ instead of $\\gamma^3$. What can happen?',[
 ['Nothing, the policies are always the same',0,'A different discount can prefer other options.'],
 ['It may find a different policy',1,'It cares more about the future than it should.'],
 ['The values become negative',0,'The sign comes from the rewards.'],
 ['It does not work with options at all',0,'It works, but it solves a slightly different problem.']],
 'What does the discount influence?','The right factor is $\\gamma^3$ per decision. With $\\gamma$, distant rewards count too much, and that can change which option is best.');

group('Learning');
num('One long update','smdpq',[[[-1,-1],-4,-6,.9,.5],[[0,0,1],3,2,.5,.5],[[2,0],10,4,.8,.1]],(w,q,b,g,al)=>{const k=w.length,R=ret(w,g),t=R+g**k*b,a=q+al*(t-q);return{
 q:`<p>An option collects $${w.join(',\\ ')}$ and ends in a state whose best value is $${b}$. $Q(s,o)=${q}$, $\\gamma=${g}$, $\\alpha=${al}$. What is the new value of $Q(s,o)$?</p>`,a,
 w:[[nz(q+al*(R+g*b-q),a),`The option took ${k} steps, so discount the next value ${k} times.`],[nz(t,a),'That is the target. Go only a part of the way.'],[nz(q+al*(sum(w)+g**k*b-q),a),'Discount the rewards inside the option too.']],
 h:'Reward of the option, then the target, then the update.',s:`<p>Reward: $${r(R,4)}$. Target: $${r(R,4)}+${g}^${k}\\times${par(b)}=${r(t,4)}$. New: $${q}+${al}\\times(${r(t,4)}-${par(q)})=${r(a,4)}$.</p>`}});
mcq('When options hurt','rooms','In the four rooms, options that go to the doors slowed down the search for a goal in a corner. Why?',[
 ['Options have no values',0,'They have values like single moves.'],
 ['They keep taking the agent back to the doors',1,'It rarely stays long enough to reach the corner.'],
 ['The corner cannot be reached at all',0,'The single moves are still allowed.'],
 ['Long actions are never good',0,'With the goal in the middle they helped a lot.']],
 'Where does the agent spend its time?','Options change where the agent explores. That helps only if they lead towards useful places.');
num('Goes on or stops','intra',[[1,.9,4,6,.3],[0,.5,2,10,.5],[-1,.9,5,8,.2]],(R,g,q,b,be)=>{const U=(1-be)*q+be*b,a=R+g*U;return{
 q:`<p>A step brings the reward $${R}$. In the next state the option stops with probability $${be}$. Its own value there is $${q}$, the best value is $${b}$. What is the target of intra-option Q-learning for $\\gamma=${g}$?</p>`,a,
 w:[[nz(R+g*b,a),'The maximum counts only if the option stops.'],[nz(R+g*q,a),'It may also stop here, so mix in the best value.'],[nz(R+g*(be*q+(1-be)*b),a),'You mixed up stopping and going on.'],[nz(U,a),'Add the reward and discount the mixture.']],
 h:'First mix the two values.',s:`<p>Mixture: $${r(1-be)}\\times${q}+${be}\\times${b}=${r(U)}$. Target: $${R}+${g}\\times${r(U)}=${r(a)}$.</p>`}});
multiq('Who learns','pupils','The agent runs option A and moves right in state $s$. Which options can learn from this step with intra-option Q-learning?',[
 ['Option A, if it is Markov',1],['Option B, a Markov option that always moves right in $s$',1],['Option C, a Markov option that always moves up in $s$',0],['Option D, which moves right three times and then up',0]],
 'Who would have done the same in this state, without counting?','A and B would both have moved right. C would not have. D has to count, so its move does not depend on the state alone.');

group('Kinds of best');
mcq('The order','kinds','Which order is always right for the returns?',[
 ['hierarchical ≤ recursive ≤ flat',0,'The recursive policy is one of those that keep to the parts.'],
 ['recursive ≤ hierarchical ≤ flat',1,'Each kind has more freedom than the one before.'],
 ['flat ≤ recursive ≤ hierarchical',0,'The flat policy has no restrictions at all.'],
 ['recursive ≤ flat ≤ hierarchical',0,'The hierarchical policy may not leave out a part.']],
 'Who has the most freedom?','A choice from a larger set can never be worse. The flat policy chooses from all.');
mcq('Skills for later','which','You want skills that you can use in many tasks. Which kind of best do you choose for them?',[
 ['Recursive',1,'Each skill is best on its own, whatever comes next.'],
 ['Hierarchical',0,'These skills are made for one particular task.'],
 ['Flat',0,'There are no separate skills.'],
 ['It makes no difference',0,'Think of the door that suits only one goal.']],
 'Which skill does not depend on the rest of the trip?','The nearest door is the right way out for any destination that you do not know yet.');

// ---- in the text
mc('option','An option is running and gets to a state where $\\beta(s)=0.25$. What happens?',[
 ['It stops with probability 0.25, and otherwise it goes on',1,'That is what the termination condition says.'],
 ['It may start here with probability 0.25',0,'The initiation set says where it may start.'],
 ['It stops after 0.25 steps',0,'It is a probability, not a time.'],
 ['It moves in a random direction with probability 0.25',0,'The policy decides about the moves.']],
 'Which of the three parts is this?','In practice this number is nearly always 0 or 1.');
nm('time',[[3,-1,10,.9],[2,0,20,.5],[2,-1,5,.8]],(k,c,v,g)=>{const R=ret(Array(k).fill(c),g),a=R+g**k*v;return{
 q:`<p>An option always takes $${k}$ steps with reward $${c}$ each. It ends in a state with value $${v}$, and $\\gamma=${g}$. What is it worth?</p>`,a,
 w:[[nz(R+g*v,a),`It is ${k} steps to the next value, not one.`],[nz(k*c+g**k*v,a),'The rewards are discounted too.'],[nz(R+v,a),'The next value has to be discounted.'],[nz(R+g**(k-1)*v,a),`The last reward gets one discount less than the value after it.`]],
 h:'Rewards first, then the value after all steps.',s:`<p>$${r(R,4)}+${g}^${k}\\times${v}=${r(a,4)}$.</p>`}});
nm('learning',[[[1,1],1,.9,.5],[[-1,-1,-1],-2,.9,.5],[[0,8],2,.5,.25]],(w,q,g,al)=>{const R=ret(w,g),a=q+al*(R-q),z=5;return{
 q:`<p>An option collects the rewards $${w.join(',\\ ')}$ and then the episode ends. $Q(s,o)=${q}$, $\\gamma=${g}$ and $\\alpha=${al}$. What is the new value?</p>`,a,
 w:[[nz(R,a),'That is the target. Go only a part of the way.'],[nz(q+al*(sum(w)-q),a),'Discount the rewards inside the option.'],[nz(q+al*(R+g**w.length*q-q),a),'After the end there is no next value.']],
 h:'What is the value after the end?',s:`<p>Target: $${terms(w,g)}=${r(R,4)}$. New: $${q}+${al}\\times(${r(R,4)}-${par(q)})=${r(a,4)}$.</p>`}});
nm('inside',[[1,2.5,3.5,4.2,.9,.15],[.5,3,4,4.5,.9,.1],[-1,-3,-2,0,.9,.5]],(R,q,n,b,g,al)=>{const a=q+al*(R+g*n-q);return{
 q:`<p>In a corridor the option “right” goes from state 2 to state 3 and does not stop there. The reward is $${R}$. For this option, $Q(2)=${q}$ and $Q(3)=${n}$. The best value of all options in state 3 is $${b}$. With $\\gamma=${g}$ and $\\alpha=${al}$, what is the new $Q(2)$?</p>`,a,
 w:[[nz(q+al*(R+g*b-q),a),'The option goes on, so the best value is not available.'],[nz(R+g*n-q,a),'That is the TD error. Now make the update.'],[nz(R+g*n,a),'That is the target.']],
 h:'Does it stop in state 3?',s:`<p>It goes on, so use $${n}$. TD error: $${R}+${g}\\times${par(n)}-${par(q)}=${r(R+g*n-q)}$. New value: $${r(a,4)}$.</p>`}});
mc('best','An agent starts next to the upper door and wants to go to a place right behind the lower door. It leaves by the upper door. Which kind of best is this?',[
 ['Flat',0,'The flat policy would take the lower door.'],['Hierarchical',0,'For the whole trip the lower door is better, and the parts allow it.'],
 ['Recursive',1,'The nearest door is best for “leave the room” alone.'],['All three',0,'Compare the length of the whole trip.']],
 'Which part was solved perfectly, and which was not?','The first part is as short as possible, but the whole trip is not. Only the recursive kind accepts that.');

// real cases and interview
mc('lesson',"The language model gives “pick up the sponge” 0.6 and “go to the table” 0.3. The chances of success from here are 0.1 and 0.9. Which skill runs?",[["Pick up the sponge, because it fits the request best",0,"It would probably fail, for example because no sponge is in reach."],["Go to the table",1,"0.27 is more than 0.06."],["Both at the same time",0,"The robot runs one skill at a time."],["Neither, because both are below 1",0,"The larger product wins."]],"Multiply the two numbers for each skill.","$0.6\\times0.1=0.06$ and $0.3\\times0.9=0.27$. First to the table. From there, picking up the sponge has a better chance.");
mc('first',"“How would you let a robot tidy a kitchen?” Which beginning is strongest?",[["“I would train one network from camera to motors for the whole task.”",0,"The reward would come after thousands of movements. That hardly ever works from scratch."],["“I would split it into skills that can be tested one by one, and then learn or plan their order.”",1,"Short tasks can be learned, and each part can be checked."],["“I would write rules for every situation.”",0,"Kitchens differ too much."],["“That is impossible today.”",0,"Parts of it work already."]],"What makes the task long?","Skills shorten the horizon. In addition you can see which part fails, and repair just that.");
// worked problems: the same kind with a twist
nm('p_oreturn',[[[1,2,1],.9,5],[[0,4],.5,8],[[-1,-1,-1,-1],.5,16]],(R,g,v)=>{const a=R.reduce((s,x,i)=>s+x*g**i,0),k=R.length,y=a+g**k*v;return{
 q:`<p>An option gets the rewards $${R.join(',\\ ')}$ and stops in a state with the best value $${v}$. $\\gamma=${g}$. What is the target for its value? Give two decimals.</p>`,a:y,tol:.011,
 w:[[a,'Add what comes after the option.'],[a+g*v,`The next state is ${k} steps away.`],[R.reduce((s,x)=>s+x,0)+g**k*v,'Discount the rewards inside the option too.']],
 h:'Discounted rewards, then the discount to the power of the number of steps times the value.',s:`<p>Rewards: $${r(a,3)}$. Afterwards: $${g}^{${k}}\\times${v}=${r(g**k*v,3)}$. Together: $${r(y,3)}$.</p>`}});
nm('p_smdp',[[4,3,2,.5,8,.5],[10,2,3,.5,16,.25],[0,-1,2,.9,10,.1]],(q,R,k,g,m,a)=>{const t=R+g**k*m,y=q+a*(t-q);return{
 q:`<p>$Q(s,o)=${q}$. The option took $${k}$ steps and brought the discounted reward $${R}$. The best value in the final state is $${m}$, $\\gamma=${g}$ and $\\alpha=${a}$. What is the new value?</p>`,a:y,
 w:[[q+a*(R+g*m-q),'Discount once for every step of the option.'],[t,'That is the target.'],[q-a*(t-q),'Move towards the target.']],
 h:'Target = reward of the option + γ to the power of its steps × best next value.',s:`<p>Target: $${R}+${r(g**k)}\\times${m}=${r(t)}$. New value: $${q}+${a}\\times${par(t-q)}=${r(y)}$.</p>`}});
nm('p_intra',[[3,4,4.5,.5,0,.9,.1],[2,6,8,0,1,.5,.5],[1,2,6,1,.25,.5,.4]],(q,n,m,rw,b,g,a)=>{const u=(1-b)*n+b*m,d=rw+g*u-q,y=q+a*d;return{
 q:`<p>$Q(s,o)=${q}$, $Q(s^\\prime,o)=${n}$, and the best value in $s^\\prime$ is $${m}$. The reward was $${rw}$, the option stops in $s^\\prime$ with probability $${b}$, $\\gamma=${g}$ and $\\alpha=${a}$. What is the new $Q(s,o)$?</p>`,a:y,
 w:[[q+a*(rw+g*(b===1?n:m)-q),b===1?'The option stops here, so the agent may choose the best one.':b===0?'The option goes on, so the maximum does not count.':'The maximum counts only with the probability of stopping.'],[d,'That is the TD error.'],...(b>0&&b<1?[[q+a*(rw+g*n-q),'It may also stop. Mix the two values.']]:[])],
 h:'Next value: (1 − β) × same option + β × best option.',s:`<p>Next value: $${r(1-b)}\\times${n}+${b}\\times${m}=${r(u)}$. Error: $${rw}+${g}\\times${r(u)}-${q}=${r(d)}$. New value: $${q}+${a}\\times${par(d)}=${r(y)}$.</p>`}});
nm('p_joint',[[.5,.5,1,8,2,8],[.5,.2,1,10,3,40],[.8,.5,2,25,1,5]],(g,p,k1,v1,k2,v2)=>{const q=+(1-p).toFixed(2),y=p*g**k1*v1+q*g**k2*v2,K=p*k1+q*k2;return{
 q:`<p>An option ends after $${k1}$ step${k1>1?'s':''} in a state worth $${v1}$ (probability $${p}$), or after $${k2}$ step${k2>1?'s':''} in a state worth $${v2}$. No rewards on the way, $\\gamma=${g}$. What is it worth?</p>`,a:y,
 w:[[g**K*(p*v1+q*v2),'Do not use the average duration. Discount each outcome with its own time.'],[p*v1+q*v2,'Discount the values.'],[g*(p*v1+q*v2),'The option does not always take one step.']],
 h:'For each outcome: probability × discount to the power of its time × value.',s:`<p>$${p}\\times${g}^{${k1}}\\times${v1}+${q}\\times${g}^{${k2}}\\times${v2}=${r(y)}$</p>`}});
nm('p_fixed',[[3,8,2],[9,16,3],[2,10,1]],(a,b,t)=>{const y=(a/b)**(1/t);return{
 q:`<p>Option A pays $${a}$ and ends the episode. Option B pays nothing and leads, after $${t}$ step${t>1?'s':''}, to a state with value $${b}$. From which $\\gamma$ on is B at least as good as A? Give two decimals.</p>`,a:y,tol:.0061,
 w:[[a/b,...(t>1?['That holds for one step. B takes longer, so take the root.']:['x'])],[b/a,'A discount cannot be larger than 1.']].filter(q=>q[1]!=='x'),
 h:'Set γ to the power of the steps, times the value of B, equal to A.',s:`<p>$\\gamma^{${t}}\\times${b}=${a}$, so $\\gamma=${t===1?`${a}/${b}`:t===2?`\\sqrt{${a}/${b}}`:`\\sqrt[${t}]{${a}/${b}}`}=${r(y)}$.</p>`}});
multi('p_memory','Which options need a memory, so that they are not Markov?',[
 ['Go to the door and stop there.',0,'The position tells everything.'],['Take five steps north and stop.',1,'It has to count.'],['Go left on every second step, otherwise wait.',1,'It has to remember what it did last.'],['A single action that always stops afterwards.',0,'It is the simplest Markov option.'],['Go downhill until the ground is flat.',0,'The place and its slope are enough.']],
 'Could two runs do different things in the same state?','Counting steps and alternating need a memory. The others look only at the current state.');
nm('p_doors',[[[3,8],[9,2],'r'],[[5,7],[6,1],'h'],[[2,6],[3,9],'r']],([a1,b1],[a2,b2],k)=>{const rec=a1<=b1?a1+a2:b1+b2,h=Math.min(a1+a2,b1+b2),y=k==='r'?rec:h;return{
 q:`<p>The start is $${a1}$ steps from door A and $${b1}$ from door B. The goal is $${a2}$ steps behind A and $${b2}$ behind B. Same hierarchy. How many steps does the ${k==='r'?'recursively':'hierarchically'} optimal policy need?</p>`,a:y,
 w:[[k==='r'?h:rec,k==='r'?'That is the best way through both parts. Here each part looks only at itself.':'That is what you get when each part looks only at itself.'],[Math.min(a1,b1),'That is only the first part.'],[Math.max(a1+a2,b1+b2),'Take the other door.']],
 h:k==='r'?'The first part takes the nearest door.':'Compare the total way through both doors.',s:`<p>Through A: $${a1}+${a2}=${a1+a2}$. Through B: $${b1}+${b2}=${b1+b2}$. ${k==='r'?`The nearest door is ${a1<=b1?'A':'B'}, so`:'The smaller total is'} $${y}$.</p>`}});
mc('p_hrl','A hierarchy forbids a shortcut. After endless training with perfect values, which order of total reward is certain?',[
 ['flat ≤ hierarchical ≤ recursive',0,'More freedom can never make the best result worse.'],['recursive ≤ hierarchical ≤ flat',1,'Each step to the right removes a restriction.'],['All three are equal.',0,'With a forbidden shortcut they differ.'],['hierarchical ≤ recursive ≤ flat',0,'The hierarchical one is the best of all policies that fit the hierarchy, and the recursive one fits it too.']],
 'Which policy has the most freedom?','The flat one may do anything. The hierarchical one is the best within the hierarchy. The recursive one also has to solve each part without looking ahead.');
};
