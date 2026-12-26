// Questions for this chapter. Q: self-check at the end. I: questions inside the text, placed by {{Q:key}}.
module.exports=({Q,group,num,add,mc,multi,nm,r,f3,tbl})=>{
group('Foundations');
Q.push({type:'mc',topic:'Two kinds of feedback',link:'feedback',vars:[{q:'<p>Which of these is evaluative feedback?</p>',o:[
 ['“The correct label for this photo is cat.”',0,'This gives the right answer whatever you said, so it is instructive.'],
 ['“That move was worth 7 points.”',1,'It judges the move you made. It does not say whether a better one existed.'],
 ['“An expert would have moved the knight.”',0,'This names the correct action, so it is instructive.'],
 ['“The training set has 7 classes.”',0,'This says nothing about any action you took.']],h:'Ask whether the message depends on what you did.',s:'<p>Evaluative feedback depends on the action taken and says how good it was. Instructive feedback names the correct action, whatever you did.</p>'}]});
Q.push({type:'mc',topic:'Reward and value',link:'value',vars:[{q:'<p>State A pays 5 now, and nothing follows it. State B pays 0 now, and the next four states each pay 3. Add rewards up without discounting. Which statement is true?</p>',o:[
 ['A has the higher reward and the higher value.',0,'A does pay more now, but value counts everything that follows.'],
 ['A has the higher reward, B has the higher value.',1,'Reward is what arrives now. Value is the total from here on: 5 for A and 12 for B.'],
 ['B has the higher reward and the higher value.',0,'B pays nothing now, so its reward is the lower one.'],
 ['They are equal, because reward and value mean the same.',0,'Reward is immediate. Value predicts the total still to come.']],h:'Work out the total from each state onwards.',s:'<p>The value of A is $5$. The value of B is $0+4\\times3=12$. A good agent heads for B.</p>'}]});
num('Temporal-difference update','td',[[.5,.9,.2],[.4,.8,.1],[.7,.3,.25],[.6,.2,.3]],(v,w,a)=>{const x=v+a*(w-v);return{
 q:`<p>A position has value $${v}$. A greedy move leads to a position with value $${w}$. The step size is $${a}$. What is the new value of the first position?</p>`,a:x,
 w:[[w,'You jumped all the way to the later value. Move only a fraction of the way.'],[v-a*(w-v),'The sign is reversed. The error is the later value minus the earlier one.'],[v+a*w,'You added a fraction of the later value. Add a fraction of the difference.'],[w+a*(v-w),'You moved the later value. It is the earlier one that gets updated.'],[a*(w-v),'That is the change. Add it to the old value.']],
 h:'New value = old value + step size × (later value − old value).',s:`<p>$${v}+${a}\\,(${w}-${v})=${r(x)}$</p>`}});
Q.push({type:'mc',topic:'Monte Carlo and temporal difference',link:'td',vars:[{q:'<p>A game is still running. Why can the temporal-difference player already update a value, while MENACE cannot?</p>',o:[
 ['It knows the rules, so it can see who will win.',0,'It uses the rules only to list legal moves. It never works out who will win.'],
 ['It uses the value of the next position as its target.',1,'Learning from a later estimate is bootstrapping. MENACE needs the final result.'],
 ['It has a model of the opponent.',0,'It has none. With respect to the opponent it is model-free.'],
 ['It plays faster.',0,'Speed is not the point. What matters is the target of the update.']],h:'What does each method move its estimate towards?',s:'<p>MENACE moves beads according to the final outcome, so it must wait for one. The temporal-difference target is $V(S_{t+1})$, which exists after every move.</p>'}]});


group('Using what you know');
Q.push({type:'mc',topic:'Elements of an RL system',link:'elements',vars:[{q:'<p>You want to copy exactly how an agent behaves. Which single element do you need?</p>',o:[
 ['Its policy',1,'The policy maps every state to an action, so nothing else is needed to behave the same way.'],
 ['Its value function',0,'Values can guide a policy, but you would still need the rule that turns them into actions.'],
 ['The reward signal',0,'That says what the goal is, not what the agent does.'],
 ['A model of the environment',0,'That predicts what happens next, not what the agent chooses.']],h:'Which element maps states to actions?',s:'<p>The policy ($\\pi$) alone determines behaviour. Rewards and values are used to improve it.</p>'}]});
Q.push({type:'mc',topic:'Classical methods for games',link:'ttt',vars:[{q:'<p>Your opponent often makes mistakes. Why might a minimax player win fewer games than a learning player?</p>',o:[
 ['It assumes the opponent never makes a mistake.',1,'So it avoids risky positions that would in fact win against this opponent.'],
 ['It does not know the rules.',0,'Minimax needs the full rules and uses them.'],
 ['It moves at random some of the time.',0,'Minimax does not explore.'],
 ['It loses more often.',0,'In tic-tac-toe it never loses. The problem is the wins it misses.']],h:'What does minimax take for granted about the other side?',s:'<p>Minimax is safe against everyone and exploits no one. A learning player finds out where this opponent is weak.</p>'}]});
Q.push({type:'mc',topic:'Exploratory moves',link:'td',vars:[{q:'<p>A position has value $0.5$. The tic-tac-toe player tries an exploratory move and reaches a position with value $0.2$. The step size is $0.1$. What is the new value of the first position?</p>',o:[
 ['$0.47$',0,'That would be right after a greedy move. This one was exploratory.'],
 ['$0.5$',1,'This player does not update after an exploratory move.'],
 ['$0.2$',0,'Even after a greedy move the value would move only a fraction of the way.'],
 ['$0.53$',0,'The later value is lower, so an update could not raise the first one.']],h:'After which moves does this player learn?',s:'<p>The value stays at $0.5$. The player made the move to see something new, not because it believed in it, so the result says nothing about how good the first position is under greedy play.</p>'}]});
num('Repeated updates','td',[[.5,.9,.5],[.4,.8,.25],[.6,.1,.2]],(v,w,a)=>{const x=v+a*(w-v),y=x+a*(w-x);return{
 q:`<p>A position has value $${v}$, and a greedy move leads to a position with value $${w}$. The same move is made in two games, and the later value does not change. With step size $${a}$, what is the first value after both updates?</p>`,a:y,
 w:[[x,'That is the value after one update. Apply it once more.'],[v+2*a*(w-v),'The second error is smaller than the first, so the second step is smaller too.'],[w,'The value gets closer each time, but it does not arrive.']],
 h:'Work out the first update, then use its result as the old value.',s:`<p>First update: $${v}+${a}\\,(${w}-${v})=${r(x)}$. Second update: $${r(x)}+${a}\\,(${w}-${r(x)})=${r(y)}$.</p>`}});
Q.push({type:'mc',topic:'Methods without values',link:'evolution',vars:[{q:'<p>An evolutionary method plays 100 games with one fixed policy and wins 60. What has it learned about a single move in those games?</p>',o:[
 ['Nothing. It only knows how good the whole policy is.',1,'Every move shares the credit, even moves that never came up.'],
 ['That the move wins 60% of the time.',0,'The 60% belongs to the policy, not to any one move.'],
 ['That the last move of each win was good.',0,'It does not look inside the games.'],
 ['The value of each position it visited.',0,'That is what a value-function method would learn.']],h:'What does it look at when a game ends?',s:'<p>It uses only the final results. A value-function method would use the same 100 games to judge every position it passed through.</p>'}]});

// ---- in the text
mc('paradigm','Someone says: “RL uses no labelled examples, so it is unsupervised learning.” What is wrong with this?',[
 ['Nothing is wrong. Both learn without labels.',0,'Having no labels is not enough. Look at what each one tries to achieve.'],
 ['RL does use labels, because a reward is a label.',0,'A label names the correct output. A reward only scores the output you chose.'],
 ['RL maximises reward, while unsupervised learning looks for structure.',1,'The goals differ, so RL counts as a third paradigm.'],
 ['Unsupervised learning needs exploration too.',0,'It is given its data. It never has to act to get more.']],
 'Compare the goals, not the data.','The first half of the sentence is true and the conclusion is false. RL has a reward to maximise, and unsupervised learning has nothing of the kind.');
mc('interface','A cleaning robot has a small program that watches the battery and decides when to recharge. Take that program as the agent. What is its environment?',[
 ['The room only',0,'The program does not control the wheels or the battery directly, so they lie outside it too.'],
 ['The room and the rest of the robot',1,'Everything the program cannot control absolutely is environment, including the robot around it.'],
 ['The battery only',0,'The battery is one part. The state also depends on the rest of the robot and the room.'],
 ['Nothing, since the agent is inside the robot',0,'An agent can be a component. Its environment starts where its control ends.']],
 'Where does the program’s absolute control end?','The boundary is a boundary of control, not a physical one. An agent can sit inside a larger machine.');
mc('dilemma','Suppose you face several slot machines, and each one always pays exactly the same amount. Is exploration still needed?',[
 ['No, because one pull of the best machine shows its value.',0,'True, but you do not know which machine is best until you have tried the others.'],
 ['Yes, because a machine you never tried is still unknown.',1,'Exploration is about missing information. Noise only makes more of it necessary.'],
 ['Yes, because the rewards might be negative.',0,'The sign of the rewards does not matter here.'],
 ['No, exploration is only for noisy rewards.',0,'Noise means a machine needs several tries. Without noise it still needs one.']],
 'What do you know about a machine before you pull it?','With fixed payouts one pull per machine is enough, but that one pull is still exploration.');
nm('menace',[[[2,2,2],0,'won'],[[3,2,1],0,'lost'],[[4,1,2],2,'won']],(b,i,e)=>{const c=['red','blue','green'],T=b.reduce((a,x)=>a+x),d=e==='won'?1:-1,a=(b[i]+d)/(T+d);return{
 q:`<p>A box holds $${b[0]}$ red, $${b[1]}$ blue and $${b[2]}$ green beads. A ${c[i]} bead is drawn and the game is ${e}. What is the probability of drawing ${c[i]} from this box next time?</p>`,a,
 w:[[b[i]/T,'That is the probability before the update.'],[(b[i]+d)/T,'The total number of beads changes too.'],...(e==='won'?[[(b[i]+2)/(T+2),'One of the two beads is the one you drew. The box gains only one.']]:[])],
 h:e==='won'?'The drawn bead goes back with one more of the same colour.':'The drawn bead is thrown away.',s:`<p>The box now has $${b[i]+d}$ ${c[i]} beads out of $${T+d}$, so the probability is $${b[i]+d}/${T+d}=${f3(a)}$.</p>`}});
add('fork',{type:'num',vars:[{q:'<p>Five moves have been played, X moved first, and it is O’s turn. Both sides play as well as they can from here. How many moves will the whole game have?</p><div class="bd" role="img" aria-label="Top row X, empty, X. Middle row O, X, empty. Bottom row O, empty, empty.">'+['X','','X','O','X','','O','',''].map(x=>`<i class="${x}">${x}</i>`).join('')+'</div>',a:7,
 w:[[6,'Move 6 is O’s, and O has no winning move here.'],[9,'The game ends before the board is full. Count X’s threats.'],[8,'X can win on its very next turn. Which move number is that?'],[2,'That is how many moves are left. Add the five already played.'],[5,'That is how many moves have been played so far.']],
 h:'X threatens to win in two places. How many can O block?',s:'<p>X threatens the top middle and the bottom right. O can block only one of them on move $6$, and X wins on the other at move $7$. This is how you can tell a position is won before the game ends.</p>'}]});
nm('td',[[.5,.8,.2],[.4,.9,.1],[.7,.3,.25]],(v,w,a)=>{const n=v+a*(w-v);return{
 q:`<p>A greedy move leads from a position with value $${v}$ to one with value $${w}$. After the update the first value is $${r(n)}$. What was the step size?</p>`,a,
 w:[[n-v,'That is the change. Divide it by the error.'],[(n-v)/w,'Divide the change by the error, not by the later value.'],[w-v,'That is the error. What fraction of it was applied?'],[n/v,'Work with differences here, not with a ratio of values.']],
 h:'Change = step size × error.',s:`<p>The change is $${r(n)}-${v}=${r(n-v)}$ and the error is $${w}-${v}=${r(w-v)}$. Their ratio is $${a}$.</p>`}});
mc('model','The trained player looks at the board that each of its moves would produce. In what sense is it still model-free?',[
 ['It has no model of the opponent.',1,'It knows what its own move does, but nothing about how the opponent will reply.'],
 ['It does not know which moves are legal.',0,'It is told the legal moves.'],
 ['It stores its values in a table.',0,'How values are stored has nothing to do with having a model.'],
 ['It moves at random some of the time.',0,'Exploring is separate from having a model.']],
 'Which part of the environment can it not predict?','The rules give it the board after its own move. The next state it will face also depends on the opponent, and it never predicts that.');
mc('brain','The monkey has learned that the light predicts juice. This time the light comes on and no juice follows. What is the temporal-difference error at the moment the juice was due?',[
 ['Positive',0,'It would be positive if more arrived than was predicted.'],
 ['Zero',0,'It would be zero if the juice had arrived as predicted.'],
 ['Negative',1,'Less arrived than was predicted, which matches the dip in dopamine.'],
 ['It cannot be defined without a reward',0,'No juice is a reward of zero, so the error is defined.']],
 'The error is what arrived minus what was predicted.','The prediction was high and the outcome was nothing, so the error is negative.');

// real cases and interview
mc('lesson',"Why did the boxes for the last moves hold fewer beads?",[["To save beads",0,"He had enough of them. Think about what one bead changes."],["So that a result changes the last moves more than the first ones",1,"One bead out of few is a large share."],["Because there are no choices left at the end",0,"There are fewer, but the choice can still lose the game."],["So that the machine explores more at the end",0,"It is the other way round: with few beads it settles quickly."]],"What share of a box is one bead?","The end of a game says most about the last moves. With few beads they learn fast, and the early moves learn slowly. This is a simple answer to the question of who gets the credit.");
mc('first',"“What is reinforcement learning?” Which beginning is strongest?",[["“It is the third kind of machine learning, after supervised and unsupervised learning.”",0,"True, but it does not say what is special about it."],["“An agent learns from the consequences of its own actions, and those actions also decide what it sees next.”",1,"This names both features that make it different."],["“It is what AlphaGo used to win at Go.”",0,"A nice example, but no explanation."],["“It uses neural networks to maximise a reward.”",0,"It does not need a neural network."]],"What do the other kinds of learning not have?","Consequences instead of answers, and data that depend on the own behaviour. An example such as Go fits well as the second sentence.");
// worked problems: the same kind with a twist
mc('p_reason','Statement: an RL agent has to explore. Reason: a reward tells only how good the chosen action was. What is correct?',[
 ['Both are true, and the reason explains the statement.',1,'Nothing is said about the actions it did not take, so it has to try them.'],
 ['Both are true, but the reason does not explain the statement.',0,'Put “because” between them. The sentence makes sense.'],
 ['The statement is true and the reason is false.',0,'This is what evaluative feedback means, so the reason is true.'],
 ['The statement is false and the reason is true.',0,'Without exploring it never learns about the other actions.']],
 'Judge each sentence alone first. Then read them with “because”.','A label would tell you about every action at once. A reward speaks about one action only. That is why the agent must try the others.');
mc('p_length','X started and moves next. The board is, row by row: X O X, empty O empty, empty X O. Both play as well as they can. After how many moves in total does the game end?',[
 ['After 7 moves, with a win for X.',0,'Look for a line that X can finish now. There is none.'],
 ['After 8 moves, with a win for O.',0,'X can close the only open line of O in time.'],
 ['After 9 moves, with a draw.',1,'Nobody can force a win, so the board fills up.'],
 ['After 3 moves, with a draw.',0,'Three moves are still to come. The length counts all moves from the start.']],
 'Count the marks first. Then look for lines that can still be won.','Six moves have been made, so three cells are free: middle left, middle right and bottom left. The only line that is still open for O is the middle row. X takes middle left, which closes it and threatens the left column. O blocks at bottom left, and X fills the last cell.');
nm('p_tdchain',[[.5,.1],[.5,.4],[.6,.5]],(v,a)=>{const b=v+a*(1-v),y=v+a*(b-v);return{
 q:`<p>All positions start at $${v}$, and a win has the value $1$. The step size is $${a}$. The same game is played twice: A, then B, then a win, all greedy. What is $V(A)$ after the second game? Give three decimals.</p>`,a:y,tol:.0011,
 w:[[v,'That is the value after the first game. In the second game B has already changed.'],[b,'That is the value of B after the first game.'],[v+a*(b-v)*2,'Only one of the two games moves A.']],
 h:'Find the new value of B after game 1. Then move A towards it.',s:`<p>After game 1, $V(B)=${v}+${a}(1-${v})=${r(b,3)}$. In game 2, $V(A)=${v}+${a}(${r(b,3)}-${v})=${f3(y)}$.</p>`}});
};
