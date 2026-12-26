// Everything that belongs to one site. key: short prefix for what the browser remembers (theme, progress), different for every site.
module.exports={
 name:'Reinforcement Learning',key:'rl',
 desc:'Interactive notes for reinforcement learning, week by week, with demos and a self-check in every chapter, interview questions, real cases and a cheat sheet.',
 intro:'This agent knows nothing at first and learns by trying. You can do the same: run the methods, change the numbers, answer the questions.',
 links:[['Chapters','#chapters'],['Cheat sheet','cheat-all.html'],['Interview','interview.html'],['Advanced','advanced.html'],['Formula cards','revision.html#drill']],
 // week, and what belongs to it: a chapter, or slug:place|name for a part of one
 // weeks as in the lectures: there are none for weeks 10 and 12
 weeks:[[1,['introduction','bandits']],[2,['markov-decision-processes']],[3,['bellman-equations','dynamic-programming']],[4,['dynamic-programming:vi|Value iteration|Evaluate and improve in one update, and update in any order.','monte-carlo']],[5,['temporal-difference-learning','sarsa','q-learning','off-policy-learning']],[6,['eligibility-traces','q-learning:bias|Double Q-learning|Why the maximum is too high, and two tables that repair it.']],[7,['function-approximation','deep-q-networks']],[8,['policy-gradients']],[9,['policy-gradients:reinforce|REINFORCE|The Monte Carlo policy gradient, as a full algorithm.','actor-critic']],[11,['options','monte-carlo-tree-search']]],
 // column widths of the printed cheat sheet of the whole course
 cheat:'.62fr 1.5fr 1.05fr',
 // the game below the grid world, drawn by src/game.js into #game
 play:{title:'Four machines, forty pulls',text:'Four machines, forty pulls. One machine pays more than the others on average. Find it, and collect as much as you can on the way.'}};
