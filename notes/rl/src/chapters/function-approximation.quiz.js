// Questions for this chapter. Q: self-check at the end. The rest sit inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
const m0=x=>String(r(x)).replace('-','−'),par=x=>x<0?`(${r(x)})`:r(x),dot=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0),vec=L=>`(${L.map(x=>r(x)).join(',\\ ')})`,terms=(a,b)=>a.map((x,i)=>`${par(x)}\\times${par(b[i])}`).join('+');
const mcq=(topic,link,q,o,h,s)=>Q.push({type:'mc',topic,link,vars:[{q:`<p>${q}</p>`,o,h,s:`<p>${s}</p>`}]});
const multiq=(topic,link,q,o,h,s)=>Q.push({type:'multi',topic,link,vars:[{q:`<p>${q} Tick all that apply.</p>`,o,h,s:`<p>${s}</p>`}]});
const row=(t,L)=>[t,...L.map(m0)],nz=(x,a)=>Math.abs(x-a)<.006?NaN:x;

group('Features and values');
multiq('Linear or not','linearin','Which of these are linear function approximation?',[
 ['$w_1+w_2s+w_3s^3$',1],['$w_1\\cos(s)+w_2\\sin(s)$',1],['$w_1\\,s^{w_2}$',0],['$w_1w_2\\,s$',0]],
 'Look only at the weights.','In the first two, every weight appears once, multiplied by some function of $s$. In the last two, a weight is in the exponent, or two weights are multiplied.');
num('One update, another state','semi',[[[1,1,1,1],-3,-2],[[1,1,1,1],2,3],[[1,1,1,1],5,-1]],(x,w,s)=>{const y=[1,s,s*s,s**3],a=.1*w*dot(x,y);return{
 q:`<p>The features of a state $s$ are $1,\\ s,\\ s^2,\\ s^3$. All weights start at 0. The agent leaves state $s=1$ with reward $${w}$, and $\\alpha=0.1$. After one TD update, what is the value of state $s=${s}$?</p>`,a,
 w:[[.1*w,'That is one weight. Multiply by the features and add.'],[0,'This state was not visited, but its value has changed anyway.'],[.4*w,'That is the new value of the state that was updated.']],
 h:'All values are 0 at first, so the error is the reward.',s:`<p>The error is $${w}$ and the features of $s=1$ are all 1. So every weight becomes $${r(.1*w)}$. The features of $s=${s}$ are $${vec(y)}$ with the sum $${dot(x,y)}$. The value is $${par(.1*w)}\\times${par(dot(x,y))}=${r(a)}$.</p>`}});
num('Q-learning with one list per action','control',[[[[1,-1,2],[0,2,1],[2,-2,0]],[1,2,3],0,3,[1,2,0],1,.1],[[[1,0,1],[2,1,0],[0,1,-1]],[1,1,2],1,1,[2,0,1],.5,.1],[[[0,1,0],[1,1,1],[2,0,-1]],[2,1,0],2,-1,[1,3,1],.8,.5]],(M,x,i,w,y,g,al)=>{const q=M.map(k=>dot(k,x)),n=M.map(k=>dot(k,y)),b=Math.max(...n),d=w+g*b-q[i],a=q[i]+al*d*dot(x,x);return{
 q:`<p>Each action has its own list of weights. The state has features $${vec(x)}$ and the next one $${vec(y)}$. The agent takes action ${'ABC'[i]} and gets $${w}$. With $\\gamma=${g}$, what is the TD error of Q-learning?</p>`+tbl(['Weights','1','2','3'],M.map((k,j)=>row('ABC'[j],k))),a:d,
 w:[[nz(w+g*b,d),'That is the target. Subtract the prediction.'],[nz(w+g*n[i]-q[i],d),'Take the best action in the next state.'],[nz(w+g*b-Math.max(...q),d),'Subtract the value of the action that was taken.'],[g===1?NaN:nz(w+b-q[i],d),'You forgot the discount.']],
 h:'First the values of all three actions in the next state.',s:`<p>In the next state the actions are worth $${n.map(z=>r(z)).join(',\\ ')}$. Target: $${w}+${g}\\times${par(b)}=${r(w+g*b)}$. The prediction for ${'ABC'[i]} is $${r(q[i])}$. The error is $${r(d)}$. Only the weights of ${'ABC'[i]} change, by $\\alpha\\times${par(d)}\\times${vec(x)}$.</p>`}});

group('Semi-gradient');
multiq('What is held fixed','semi','Which parts of the TD error are treated as fixed numbers in a semi-gradient update?',[['The reward $R$',1],['The next value $\\gamma\\hat v(S^\\prime,\\mathbf w)$',1],['The prediction $\\hat v(S,\\mathbf w)$',0]],
 'Which part should move?','The whole target is held fixed. Only the prediction is moved towards it.');
mcq('A true gradient','semi','Which method makes true gradient steps for its squared error?',[
 ['Monte Carlo with function approximation',1,'The return does not depend on the weights.'],
 ['One-step TD',0,'Its target contains the weights.'],['SARSA',0,'Its target contains the weights.'],['Q-learning',0,'Its target contains the weights.']],
 'Whose target does not contain the weights?','If the target does not depend on the weights, nothing is left out. TD, SARSA and Q-learning, as taught here, treat their target as fixed, although it contains the weights. That is why they are called semi-gradient methods.');
num('The last step','tdupdate',[[[1,2],[2,1],2,.1],[[.5,-1],[4,1],3,.5],[[3,0],[1,5],-1,.2]],(w,x,R,al)=>{const v=dot(w,x);return{
 q:`<p>The weights are $${vec(w)}$ and the state has features $${vec(x)}$. The agent gets $${R}$ and the episode ends. With $\\gamma=0.9$ and $\\alpha=${al}$, what is the new first weight?</p>`,a:w[0]+al*(R-v)*x[0],
 w:[[nz(w[0]-al*(R-v)*x[0],w[0]+al*(R-v)*x[0]),'The sign is plus.'],[nz(w[0]+al*(R-v),w[0]+al*(R-v)*x[0]),'Multiply by the feature.'],[nz(w[0]+al*(R+.9*v-v)*x[0],w[0]+al*(R-v)*x[0]),'After the last step there is no next value.']],
 h:'What is the target when the episode ends?',s:`<p>Prediction: $${terms(w,x)}=${r(v)}$. The target is the reward, so the error is $${R}-${par(v)}=${r(R-v)}$. New weight: $${w[0]}+${al}\\times${par(R-v)}\\times${x[0]}=${r(w[0]+al*(R-v)*x[0])}$.</p>`}});

group('Tiles');
num('Shared tiles','shared',[[4,3,2,.1],[8,5,-4,.05],[3,1,6,.2]],(n,k,d,al)=>({
 q:`<p>Tile coding uses ${n} tilings. Two states share ${k===1?'one tile':k+' tiles'}. The first one is updated with error $${d}$ and step size $${al}$ per weight. By how much does the value of the second one change?</p>`,a:al*d*k,
 w:[[al*d*n,'That is the change of the state itself.'],[k===1?NaN:al*d,'That is the change of one weight.'],[0,'Shared tiles carry the change over.'],[al*d*k/n,'The step size is given per weight already.']],
 h:'Each shared weight carries over its change.',s:`<p>Each active weight changes by $${al}\\times${par(d)}=${r(al*d)}$. The second state uses ${k===1?'one':k} of them: $${r(al*d*k)}$.</p>`}));
mcq('Trouble at the border','aggregate','You cut the space into the cells of one grid. For which pair of states does “close states have similar values” fail?',[
 ['Two close states in the middle of a cell',0,'They share the same value.'],
 ['Two close states in the same cell, near its border',0,'They still share the same value.'],
 ['Two close states on different sides of a border',1,'They share nothing, although they are nearly the same.'],
 ['It never fails',0,'It does, at every border.']],
 'Which pairs share a weight?','Inside a cell all states have one common value. Across the border the values are learned separately. Several shifted grids repair this.');
mcq('Circles or tiles','coarse','What do several complete tilings guarantee that circles placed anywhere do not?',[
 ['The same number of active features in every state',1,'One tile per tiling.'],
 ['Fewer weights',0,'That depends on their number and size.'],
 ['A correct value function',0,'No choice of features can promise this.'],
 ['That updates never change other states',0,'They should change nearby states.']],
 'How many circles can a state lie in?','With circles, some states lie in many and some in none. With tilings it is always one tile each, which also makes the step size easy to choose.');

group('Stability');
num('Step size for tilings','many',[[8,.5,2,6],[10,.2,1,11],[16,.25,0,8]],(n,c,v,T)=>({
 q:`<p>There are ${n} tilings. An update should move the prediction ${c===.5?'half':c===.25?'a quarter':'a fifth'} of the way to the target. Which step size per weight do you need?</p>`,a:c/n,
 w:[[c,'All active weights move at once, so the prediction would move much further.'],[1/n,'That would jump all the way to the target.'],[c*n,'More tilings need smaller steps.']],
 h:'How many weights move?',s:`<p>${n} weights move together, so each gets $${c}/${n}=${r(c/n,4)}$. For example, the prediction would go from ${v} to ${r(v+c*(T-v))} if the target is ${T}.</p>`}));
mcq('Breaking the triad','three','Which combination can explode, even with a small step size?',[
 ['Linear features, Monte Carlo targets, any data',0,'There is no bootstrapping, so the target cannot run away.'],
 ['A table, Q-learning, data from another policy',0,'No weights are shared.'],
 ['Linear features, TD targets, data from the policy itself',0,'This is known to settle down.'],
 ['Linear features, TD targets, data from another policy',1,'All three parts are there.']],
 'Look for shared weights, own guesses and foreign data.','Only the last one has all three. In the example with two states, the data contained A but not B.');

// ---- in the text
mc('general','You update the value of one state in a table with 10,000 states. How many values change?',[
 ['One',1,'This is why a table learns nothing about similar states.'],
 ['All of them',0,'The entries are independent.'],
 ['Only those of similar states',0,'A table does not know which states are similar.'],
 ['It depends on the step size',0,'The step size decides how much, not how many.']],
 'What does a table know about similar states?','Exactly one. If you want the others to benefit, they have to share something with this state.');
nm('linear',[[[.5,-.2,.3],[1,2,3]],[[2,0,-1],[3,7,2]],[[1,4,-2],[0,1,1]]],(w,x)=>({
 q:`<p>The weights are $${vec(w)}$ and a state has the features $${vec(x)}$. What is its value?</p>`,a:dot(w,x),
 w:[[nz(w.reduce((a,b)=>a+b,0),dot(w,x)),'Multiply each weight by its feature first.'],[nz(x.reduce((a,b)=>a+b,0),dot(w,x)),'You left out the weights.']],
 h:'Multiply pair by pair, then add.',s:`<p>$${terms(w,x)}=${r(dot(w,x))}$.</p>`}));
mc('actions','Each action has its own list of weights. The agent takes action A in a state and updates. What changes?',[
 ['The values of all actions in this state',0,'The other actions have their own weights.'],
 ['The value of A in this state only',0,'Other states with the same active features use the same weights.'],
 ['The value of A, in this state and in states with common features',1,'The list of A is shared by all states.'],
 ['Everything',0,'The lists of the other actions stay as they are.']],
 'Which weights change, and who uses them?','Only the weights of A change, and only those whose feature is not 0. Every state with one of these features gets a new value for A.');
nm('update',[[[1,0],[2,1],[0,3],1,.5,.1],[[0,2],[1,1],[1,0],4,.9,.5],[[1,1],[3,1],[2,2],0,.5,.1]],(w,x,y,R,g,al)=>{const v=dot(w,x),n=dot(w,y),d=R+g*n-v,a=w[0]+al*d*x[0];return{
 q:`<p>The weights are $${vec(w)}$. The state has features $${vec(x)}$ and the next one $${vec(y)}$. The reward is $${R}$, $\\gamma=${g}$ and $\\alpha=${al}$. What is the new first weight?</p>`,a,
 w:[[nz(w[0]-al*d*x[0],a),'The sign is plus.'],[nz(w[0]+al*d*y[0],a),'Use the features of the state you are updating.'],[nz(w[0]+al*d,a),'Multiply by the feature.'],[nz(w[0]+al*(R+g*n)*x[0],a),'Subtract the prediction from the target.']],
 h:'Prediction, target, error, then the weight.',s:`<p>Prediction: $${r(v)}$. Next value: $${r(n)}$. Error: $${R}+${g}\\times${par(n)}-${par(v)}=${r(d)}$. New weight: $${w[0]}+${al}\\times${par(d)}\\times${x[0]}=${r(a)}$.</p>`}});
nm('tile',[[[2,2],[3,3],[4,4]],[[4,2],[5,3],[10,6]],[[5,5],[5,5],[5,5]]],(...T)=>{const s=T.map(t=>t[0]*t[1]),d=s.reduce((a,b)=>a+b);return{
 q:`<p>Three tilings have $${T.map(t=>`${t[0]}\\times${t[1]}`).join('$, $')}$ tiles. How many weights are there?</p>`,a:d,
 w:[[3,'That is the number of active features in each state.'],[s.reduce((a,b)=>a*b),'Add the tiles, do not multiply them.'],[nz(Math.max(...s),d),'Count the tiles of all tilings.']],
 h:'One weight per tile.',s:`<p>$${s.join('+')}=${d}$. In every state exactly 3 of the features are 1, one per tiling.</p>`}});
nm('step',[[4,.5,3,5],[5,.1,0,10],[8,.25,2,4]],(n,al,v,T)=>({
 q:`<p>A state has ${n} active features. Its prediction is $${v}$, the target is $${T}$, and the step size is $${al}$ per weight. What is the prediction after one update?</p>`,a:v+al*n*(T-v),
 w:[[v+al*(T-v),`All ${n} weights move, not just one.`],[nz(T,v+al*n*(T-v)),'It would hit the target only if step size times active features were 1.'],[v+al/n*(T-v),`The prediction moves ${n} times as far as one weight.`]],
 h:'How far does one weight move? How many of them move?',s:`<p>Each weight moves by $${al}\\times${T-v}=${r(al*(T-v))}$. Together: $${v}+${n}\\times${r(al*(T-v))}=${r(v+al*n*(T-v))}$.${al*n>1?' That is beyond the target.':''}</p>`}));
mc('triad','In the example with two states, only A is updated and the weight explodes. Which change would <em>not</em> help?',[
 ['Update B as often as A',0,'This helps. B pulls the weight down.'],
 ['Use the full return as the target',0,'This helps. The return is 0, whatever the weight is.'],
 ['Give A and B separate weights',0,'This helps. Raising A would no longer raise B.'],
 ['Use a smaller step size',1,'It only explodes more slowly.']],
 'The error always has the wrong sign. What changes the sign?','With a step size of any size, the target $2\\gamma w$ stays above the prediction $w$. The other three changes each remove one part of the triad.');

// real cases and interview
mc('lesson',"Older comparisons had given the linear methods much less playing time than the network. Why does that matter?",[["It does not, only the result counts",0,"The result depends on the amount of data."],["Then you cannot tell whether the method or the extra data made the difference",1,"Two things changed at once."],["Linear methods learn faster, so they need less",0,"They may, but that has to be measured."],["Networks always need the same time",0,"That is not true, and not the point."]],"What else was different, apart from the method?","A fair comparison changes one thing at a time. The linear method caught up only when it got the same time and good features.");
mc('first',"“Your linear agent does not learn the task. What next?” Which beginning is strongest?",[["“I would replace it with a deep network.”",0,"Perhaps in the end. First find out what is missing."],["“I would check whether the features can tell apart the states in which I would act differently.”",1,"If two such states look the same, no weights can help."],["“I would double the step size.”",0,"That treats a symptom at best."],["“I would train ten times longer.”",0,"If the features are not sufficient, time does not help."]],"What can a linear method not see?","First the features, then the step size, then the amount of data. Only after that the question of a larger model.");
// worked problems: the same kind with a twist
nm('p_lin',[[[1,0,2],[2,1,0],[1,1,1],3,.5,.1,0],[[0,2,-1],[1,1,0],[0,0,2],5,.9,.5,1],[[1,1,1],[0,2,1],[1,0,0],-1,1,.2,1]],(w,x,y,rw,g,a,i)=>{const d=(p,q)=>p.reduce((s,z,k)=>s+z*q[k],0),v=d(w,x),n=d(w,y),dl=rw+g*n-v,z=w[i]+a*dl*x[i];return{
 q:`<p>$\\mathbf w=(${w.join(',')})$, the features of $S$ are $(${x.join(',')})$ and of $S^\\prime$ $(${y.join(',')})$. The reward is $${rw}$, $\\gamma=${g}$ and $\\alpha=${a}$. What is weight number $${i+1}$ after one TD step?</p>`,a:z,
 w:[[w[i]+a*dl,...(x[i]===1?['']:['Multiply the step by the feature.'])],[w[i]+a*dl*y[i],'Use the features of the old state.'],[w[i]-a*dl*x[i],'The step goes towards the target.'],[dl,'That is the TD error.']].filter(q=>q[1]),
 h:'Two values, then the error, then step size × error × feature.',s:`<p>$\\hat v(S)=${r(v)}$, $\\hat v(S^\\prime)=${r(n)}$, $\\delta=${rw}+${g}\\times${par(n)}-${par(v)}=${r(dl)}$. New weight: $${w[i]}+${a}\\times${par(dl)}\\times${x[i]}=${r(z)}$.</p>`}});
nm('p_matrix',[[-4,.05,1,0],[3,.1,0,1],[0,.2,1,1]],(rw,a,act,g)=>{const W=[[1,-1,2],[0,2,1],[2,-2,0]],x=[1,2,3],d=(p,q)=>p.reduce((s,z,k)=>s+z*q[k],0),q0=d(W[act],x),m=g?Math.max(...W.map(w=>d(w,[1,2,0]))):0,dl=rw+m-q0,y=W[act][2]+a*dl*3;return{
 q:`<p>The same matrix and the same two states, but the agent took action $${act+1}$ and got $${rw}$. $\\gamma=${g}$ and $\\alpha=${a}$. What is the third weight of the row that changes?</p>`,a:y,
 w:[[W[act][2],'This weight changes, because its feature is 3.'],[W[act][2]+a*dl,'Multiply by the feature, which is 3.'],[W[act][2]-a*dl*3,'The step goes towards the target.']],
 h:'Row of the action taken: weight + step size × error × feature.',s:`<p>$\\hat q=${q0}$, the target is $${rw}${g?'+4':''}=${rw+m}$, so $\\delta=${dl}$. The weight becomes $${W[act][2]}+${a}\\times${par(dl)}\\times3=${r(y)}$.</p>`}});
nm('p_cubic',[[2,1,10,.1],[1,-1,4,.5],[-1,2,2,.1]],(s,t,rw,a)=>{const f=z=>[1,z,z*z],w=f(s).map(z=>a*rw*z),y=w.reduce((q,z,i)=>q+z*f(t)[i],0);return{
 q:`<p>$\\hat v(s)=w_0+w_1s+w_2s^2$ with all weights $0$. In state $${s}$ the agent gets $${rw}$ and the episode ends. $\\alpha=${a}$. What is $\\hat v(${t})$ after this step?</p>`,a:y,
 w:[[0,'The weights are shared, so other states change as well.'],[a*rw,'Work out the three weights first. Then put in the state.']],
 h:'Weights = step size × error × features of the updated state.',s:`<p>The features of $${s}$ are $(${f(s).join(',')})$, so the weights are $(${w.map(z=>r(z)).join(',\\ ')})$. In $${t}$ this gives $${r(y)}$.</p>`}});
nm('p_circles',[[[1,1,0],0],[[0,1,1],2],[[0,0,0],3]],(c,a)=>{const y=1+2-2+c[0]+c[1]-c[2]+3*a;return{
 q:`<p>The same weights $(1,2,-1,1,1,-1,3)$. A state at $(1,2)$ lies in ${c.map((z,i)=>z?'circle '+(i+1):'').filter(Boolean).join(' and ')||'none of the circles'}. What is the value of the action with number $${a}$?</p>`,a:y,
 w:[[y-1,'The first feature is always 1. Add its weight.'],...(a?[[y-3*a,'Add the part for the action.']]:[[y+3,'The number of this action is 0, so it adds nothing.']])],
 h:'Weights times features: constant, position, circles, action.',s:`<p>$1+2\\times1-1\\times2+${c[0]}+${c[1]}-${c[2]}+3\\times${a}=${y}$</p>`}});
nm('p_tiles',[[[2,2],[3,3],[4,4]],[[5,4],[10,10],[2,3]],[[8,8],[8,8],[8,8],[8,8]]].map(x=>[x]),(G)=>{const y=G.reduce((s,[a,b])=>s+a*b,0);return{
 q:`<p>${G.length===3?'Three':'Four'} shifted grids with $${G.map(([a,b])=>`${a}\\times${b}`).join('$, $')}$ tiles are used as input of a network with $4$ actions. How many inputs does the network need?</p>`,a:y,
 w:[[G.length,'That is how many inputs are 1 at the same time.'],[y*4,'The actions are outputs, not inputs.'],[G.reduce((s,[a,b])=>s*a*b,1),'Add the grids. Do not multiply them.']],
 h:'One input per tile of each grid.',s:`<p>$${G.map(([a,b])=>a*b).join('+')}=${y}$. Only $${G.length}$ of them are $1$ for any state.</p>`}});
mc('p_semi','Why is the method called “semi”-gradient?',[
 ['It uses only half of the data.',0,'It uses every step.'],['It treats the target as fixed, although the target depends on the weights too.',1,'Only the prediction is differentiated.'],['The step size is halved.',0,'The half only cancels the 2 from the square.'],['It works only for linear functions.',0,'It is used with neural networks as well.']],
 'Which part of the error contains the weights but is not differentiated?','$\\gamma\\,\\hat v(S^\\prime,\\mathbf w)$ contains the weights. The full gradient would include it, the semi-gradient does not.');
mc('p_border','What do several shifted grids change, compared with one grid of the same tile size?',[
 ['The feature vector gets shorter.',0,'It gets longer, one entry for each tile of each grid.'],['Close states share at least some tiles, even when a border lies between them in one grid.',1,'So an update of one also moves the other.'],['Every state gets its own value.',0,'States that share all tiles still have the same value.'],['No states share weights any more.',0,'Sharing is the purpose of the grids.']],
 'What happens at the border of one of the grids?','With several grids the borders lie in different places. Two close states are separated in one grid but together in the others.');
};
