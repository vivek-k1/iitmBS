// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const par=x=>x<0?`(${r(x)})`:r(x),nz=(x,a)=>Math.abs(x-a)<.0006?NaN:x;
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});

group('Planning now');
mcq('Goal of rollouts','try','What do rollouts estimate?',[
 ['The best possible value of every state',0,'They look only at the current state, and they follow a fixed policy.'],
 ['The value of each action in the current state, if the simple policy plays afterwards',1,'Just enough to choose one action.'],
 ['The probabilities of the environment',0,'They use a simulator but do not learn it.'],
 ['The value of the simple policy in all states',0,'Only the current state counts.']],
 'What is needed for one decision?','They give $q_\\pi(s,a)$ for the current state and the simple policy, and nothing else. After the move they are thrown away.');
num('Cutting short','gain',[[.9,1,10],[.5,2,3],[.8,1,5]],(g,R,K)=>{const a=g**K*R/(1-g);return{
 q:`<p>No reward is larger than $${R}$ in size, and $\\gamma=${g}$. Every simulation is stopped after $${K}$ steps. By how much can a return be wrong at most?</p>`,a,
 w:[[nz(g**K*R,a),'More than one reward is missing. Add them all up.'],[nz(R/(1-g),a),`The missing rewards begin only after ${K} steps.`]],
 h:'All rewards after the cut, each as large as possible.',s:`<p>$${g}^{${K}}\\times${R}/(1-${g})=${r(a)}$.</p>`}});
mcq('More of the same','limit','Plain rollouts with a random policy choose a losing move. You use a hundred times as many simulations. What happens?',[
 ['The mistake must disappear',0,'Only the noise disappears.'],
 ['It may even choose the losing move more often',1,'If the move is best against a random opponent, it now sees this clearly.'],
 ['It now plays perfectly',0,'It still assumes a random opponent.'],
 ['The averages grow a hundred times',0,'Averages do not grow with the number.']],
 'What exactly gets more accurate?','More simulations give a more exact value for the wrong question: how good is this move if everybody plays at random afterwards?');

group('The tree');
mcq('The order','steps','What is the right order of the four steps?',[
 ['Selection, expansion, simulation, backup',1,'Down, add, play, report back.'],
 ['Expansion, selection, simulation, backup',0,'First find the place where something can be added.'],
 ['Selection, simulation, expansion, backup',0,'The simulation starts from the new node.'],
 ['Simulation, backup, selection, expansion',0,'A round starts at the root.']],
 'Follow one simulation from the root.','Go down the tree, add a node, play to the end from there, and carry the result back up.');
num('Backup of two steps','byhand',[[[0,1],10,.5,4,3,'upper'],[[1,2],10,.9,7,4,'upper'],[[2,-1],5,1,3,1,'upper']],(w,G,g,q,n)=>{const l=w[1]+g*G,u=w[0]+g*l,a=q+(u-q)/(n+1);return{
 q:`<p>A path from the root has the rewards $${w.join(',\\ ')}$, and then the simulation returns $${G}$. The action at the root had $${n}$ visit${n>1?'s':''} and the average $${q}$. With $\\gamma=${g}$, what is its new average?</p>`,a,
 w:[[nz(q+(u-q)/n,a),'First add the new visit, then divide.'],[nz(u,a),'That is the new return. Average it with the old ones.'],[nz(q+(G-q)/(n+1),a),'Add the rewards on the path.'],[nz(q+(l-q)/(n+1),a),'There is one more step up to the root.']],
 h:'Go up one step at a time.',s:`<p>Lower step: $${w[1]}+${g}\\times${G}=${r(l)}$. Upper step: $${w[0]}+${g}\\times${r(l)}=${r(u)}$. Average: $${q}+(${r(u)}-${q})/${n+1}=${r(a)}$.</p>`}});
multiq('What is stored','idea','What does the tree store for its nodes?',[
 ['How often each action was tried',1],['The average return of each action',1],['Every state of every simulation',0],['The probabilities of the environment',0]],
 'Which numbers does the selection need?','Visits and averages. Of each simulation, at most one new node is kept.');

group('UCT');
num('Score','rule',[[.5,20,4,1],[.3,50,2,.5],[.7,100,40,2]],(q,N,n,c)=>{const a=q+c*Math.sqrt(Math.log(N)/n);return{
 q:`<p>A node has $${N}$ visits. One of its actions has the average $${q}$ from $${n}$ visits. What is its score $Q+c\\sqrt{\\ln N(s)/N(s,a)}$ for $c=${c}$? Round to three decimals.</p>`,a,
 w:[[nz(c*Math.sqrt(Math.log(N)/n),a),'Add the average.'],[nz(q+c*Math.log(N)/n,a),'You forgot the square root.'],[nz(q+c*Math.sqrt(Math.log10(N)/n),a),'Use the natural logarithm.'],[nz(q+c*Math.sqrt(Math.log(n)/N),a),'The visits of the action belong below.']],
 h:'Logarithm, divide, root, times c, plus average.',s:`<p>$${q}+${c}\\times\\sqrt{${r(Math.log(N))}/${n}}=${r(a)}$.</p>`}});
mcq('What UCT changes','rule','Which step does UCT belong to?',[
 ['Selection',1,'It is a rule for going down the tree.'],['Expansion',0,'There an untried action is added.'],['Simulation',0,'There the simple policy plays.'],['Backup',0,'There the averages are updated.']],
 'Where do you choose between known branches?','UCT is a tree policy. It treats every node as a bandit.');
multiq('Properties','uneven','What is true about tree search with UCT?',[
 ['You can stop at any time and get an answer',1],['It needs no knowledge of the game except its rules',1],['All branches grow equally deep',0],['It prefers promising branches',1]],
 'Think of the picture after 100 rounds.','The tree is uneven on purpose. Good branches get more visits and grow deeper.');
mcq('No bonus','constant','What can go wrong with $c=0$?',[
 ['A good move that lost its first simulation may never be tried again',1,'Without a bonus nobody gives it a second chance.'],
 ['All moves are tried equally often',0,'That happens with a very large constant.'],
 ['The averages cannot be computed',0,'They do not need the bonus.'],
 ['The tree no longer grows',0,'It grows, but perhaps in the wrong place.']],
 'What does a greedy bandit do?','With one bad result its average is low, and the greedy search stays with the others.');

group('The move');
mcq('A lucky branch','final','At the root, move A has the average 0.62 from 900 visits, move B has 0.70 from 5 visits. Which is the safer choice?',[
 ['B, because of the higher average',0,'Five simulations are not much evidence.'],
 ['A, because of the many visits',1,'Its average is reliable.'],
 ['Both the same',0,'Look at the number of visits.'],
 ['Neither, start again',0,'There is a good answer already.']],
 'How sure is each average?','The most visited move is robust. The average of B may be pure luck.');
mcq('After the move','keep','You made a move and your opponent answered. What do you do with the tree?',[
 ['Throw all of it away',0,'A part of it is still right.'],
 ['Keep the part below the new position',1,'Its node becomes the new root.'],
 ['Keep all of it, with the old root',0,'The old position will not come back.'],
 ['Keep only the simulations',0,'They were never stored.']],
 'Which nodes can still be reached?','Everything below the new position can be reused, with all its visits and averages.');

// ---- in the text
mc('rollouts','You use exact values of the simple policy instead of rollouts, and always take the best action. What is certain?',[
 ['You play perfectly',0,'You are only one step ahead of the simple policy.'],
 ['You are at least as good as the simple policy',1,'This is policy improvement.'],
 ['You are better in every state',0,'You may be equally good, for example if it is already perfect.'],
 ['Nothing at all',0,'With exact values there is a guarantee.']],
 'Which theorem is about acting greedily on the values of a policy?','Taking the best action by $q_\\pi$ can never be worse than following $\\pi$. With noisy averages, this is only roughly true.');
nm('tree',[[4,1,10,.9,3],[0,2,5,.5,1],[6,0,10,1,4]],(q,R,G,g,n)=>{const t=R+g*G,a=q+(t-q)/(n+1);return{
 q:`<p>An action in the tree has $${n}$ visit${n>1?'s':''} and the average $${q}$. Now a simulation returns $${G}$ from the state after it, and the step itself brought the reward $${R}$. With $\\gamma=${g}$, what is the new average?</p>`,a,
 w:[[nz(q+(t-q)/n,a),'Add the visit first, then divide by the new number.'],[nz(q+(G-q)/(n+1),a),'Add the reward of the step and discount.'],[nz(t,a),'That is the return. Now update the average.']],
 h:'Return first, then the running average.',s:`<p>Return: $${R}+${g}\\times${G}=${r(t)}$. New average: $${q}+(${r(t)}-${q})/${n+1}=${r(a)}$.</p>`}});
mc('uct','A node has been visited 10 times: action A 6 times with the average 0.6, B 3 times with 0.4, C once with 0.2. Which one does UCT take with $c=1$?',[
 ['A',0,'Its score is 0.6 + 0.62 = 1.22.'],['B',0,'Its score is 0.4 + 0.88 = 1.28.'],['C',1,'Its score is 0.2 + 1.52 = 1.72.'],['An action chosen at random',0,'UCT computes a score for each and takes the highest.']],
 'The natural logarithm of 10 is 2.303.','C has hardly been tried, so its bonus is large. With $c=0.2$ the scores would be 0.72, 0.58 and 0.50, and A would win.');
mc('play','Your program should win, so it counts a win as 1 and a loss as 0. At the nodes where the opponent moves, it also picks the branch with the highest number. What is wrong?',[
 ['Nothing, one number is enough',0,'Whom does the opponent want to win?'],
 ['It imagines an opponent who helps',1,'There, the result has to be counted from the opponent’s view.'],
 ['Losses must count −10',0,'The size is not the problem.'],
 ['Opponents may not be simulated',0,'They must be, or you cannot plan.']],
 'Whose view counts at the opponent’s nodes?','The search would expect the opponent to choose the moves that are best for you, and it would be far too optimistic.');

// real cases and interview
mc('lesson',"Why is the tree search left out when the system is used?",[["It gives worse decisions than the network",0,"During training it is the teacher."],["An encoder must decide quickly, and the network has already learned from the search",1,"Most of its knowledge is in the network by then."],["Because the rules of video are unknown",0,"The model for the search was learned."],["Because MuZero has no policy",0,"It has one, and it is what is used in the end."]],"Compare the time for one decision with 200 simulations and with one pass through a network.","200 simulations per frame would be too slow for a service like this. The policy network answers at once and has learned to imitate the search.");
mc('first',"“How would you write a program for a new board game?” Which beginning is strongest?",[["“I would train a deep network on ten million games.”",0,"Where would the games come from? And that is a big first step."],["“I would program the rules and start with plain tree search. It needs no other knowledge.”",1,"It gives a playing program soon, and a measure for everything later."],["“I would list all positions.”",0,"For most games there are far too many."],["“I would ask good players for rules.”",0,"Possible, but slow, and hard for a new game."]],"What do you have for a new game?","You have the rules, so you have a simulator. That is enough for a first opponent. After that a learned network can guide the search.");
// worked problems: the same kind with a twist
mc('p_four','A round of tree search has just added a new node. What happens next?',[
 ['The numbers on the path are updated.',0,'First a result is needed.'],['A simple policy plays on from there to the end.',1,'Its result is then carried back up.'],['The best child of the root is chosen as the move.',0,'That happens when all rounds are over.'],['Selection starts again at the root.',0,'First come the simulation and the backup.']],
 'Selection, expansion, …','The order is selection, expansion, simulation, backup.');
{const f=(Q,N,c)=>{const n=N.reduce((a,b)=>a+b);return Q.map((q,i)=>q+c*Math.sqrt(Math.log(n)/N[i]))};
nm('p_uct',[[[.5,.4],[30,10],.5],[[.7,.6],[8,2],.2],[[3,2.5],[15,5],1]],(q,N,c)=>{const n=N[0]+N[1],s=f(q,N,c),y=Math.max(...s),k=s.indexOf(y);return{
 q:`<p>Two actions have the averages $${q.join(',\\ ')}$ and the visits $${N.join(',\\ ')}$. The rule is $Q+c\\sqrt{\\ln N(s)/N(s,a)}$ with $c=${c}$. What is the score of the action that is selected? Give two decimals.</p>`,a:y,tol:.011,
 w:[[s[1-k],'That is the other action. The larger score wins.'],[q[k],'Add the bonus.'],[q[k]+c*Math.log(n)/N[k],'Take the square root.']],
 h:`N(s) = ${n} and ln ${n} = ${Math.log(n).toFixed(3)}.`,s:`<p>Scores: $${q[0]}+${r(s[0]-q[0],3)}=${r(s[0],3)}$ and $${q[1]}+${r(s[1]-q[1],3)}=${r(s[1],3)}$. Action ${k+1} is selected.</p>`}});}
nm('p_back2',[[1,2,8,1,4,2],[0,3,6,.5,3,3],[2,0,4,1,9,5]],(r1,r2,G,g,n,q)=>{const l=r2+g*G,u=r1+g*l,y=q+(u-q)/(n+1);return{
 q:`<p>The rewards on the way down were $${r1}$ and $${r2}$, the simulation returned $${G}$, and $\\gamma=${g}$. The upper action had $N=${n}$ and $Q=${q}$. What is its new average?</p>`,a:y,
 w:[[q+(l-q)/(n+1),'That uses the return of the lower action. Add the upper reward.'],[u,'That is the return of this round. Put it into the average.'],[q+(u-q)/n,'Count the new visit as well.']],
 h:'Return from the back, then the running average with N + 1.',s:`<p>Lower return: $${r2}+${g}\\times${G}=${r(l)}$. Upper return: $${r1}+${g}\\times${r(l)}=${r(u)}$. New average: $${q}+\\dfrac{${r(u)}-${q}}{${n+1}}=${r(y)}$.</p>`}});
nm('p_roll',[[5,20,10],[3,100,50],[18,10,8]],(a,n,k)=>({
 q:`<p>There are $${a}$ actions, and each one gets $${n}$ simulations of at most $${k}$ steps, counting the first action. A game lasts $10$ moves. How many simulated steps are needed at most for the whole game?</p>`,a:a*n*k*10,tol:.5,
 w:[[a*n*k,'That is for one move. The agent plans again before every move.'],[n*k*10,'Every action gets its own simulations.']],
 h:'Actions × simulations × steps × moves.',s:`<p>$${a}\\times${n}\\times${k}\\times10=${a*n*k*10}$</p>`}));
nm('p_cut',[[.5,1,.1],[.9,2,1],[.8,1,.05]],(g,R,e)=>{const y=Math.ceil(Math.log(e*(1-g)/R)/Math.log(g)-1e-9);return{
 q:`<p>No reward is larger than $${R}$ in size, and $\\gamma=${g}$. After how many steps can you stop a simulation so that the mistake is at most $${e}$? Give the smallest whole number.</p>`,a:y,tol:.4,
 w:[[Math.ceil(Math.log(e/R)/Math.log(g)),'The rest is a whole series of rewards. Divide by 1 − γ.'],[y-1,'Round up, not down.']],
 h:'γ to the power k, times the largest reward, divided by (1 − γ), must be at most the allowed mistake.',s:`<p>$\\dfrac{${g}^k\\times${R}}{1-${g}}\\le${e}$ gives $${g}^k\\le${r(e*(1-g)/R,4)}$, so $k\\ge${r(Math.log(e*(1-g)/R)/Math.log(g))}$ and $k=${y}$.</p>`}});
mc('p_count2','An action at the root has 3 visits and the average 0.9. Another one has 400 visits and the average 0.7. Time is up. Which one do you take?',[
 ['The first one, because its average is higher.',0,'Three simulations say very little.'],['The second one, because its value is well known and good.',1,'Tree search also spent most of its time there for a reason.'],['Either, the difference is small.',0,'The difference in reliability is large.'],['A random one.',0,'You have information, so use it.']],
 'How sure are you of each average?','Many visits mean that the action kept looking good while others were tried. The most visited action is the usual choice.');
multi('p_treejudge','What describes Monte Carlo tree search?',[
 ['It plans when it is time to move.',1,''],['It stores all states of its simulations.',0,'Only the nodes near the root are stored.'],['Its tree is deeper where the moves look promising.',1,''],['It works without knowledge about good and bad positions.',1,'The rules are enough.'],['It needs the exact transition probabilities.',0,'A simulator that gives samples is enough.']],
 'Aheuristic, anytime, asymmetric.','It needs only a simulator, it can stop at any time, and it looks deeper where it pays off.');
};
