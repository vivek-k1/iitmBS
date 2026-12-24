// Everything that belongs to one site. key: short prefix for what the browser remembers (theme, progress), different for every site.
module.exports={
 name:'Reinforcement Learning',key:'rl',
 desc:'Interactive notes for reinforcement learning, with demos, real cases, interview questions and a self-check in every chapter.',
 intro:'This agent knows nothing at first and learns by trying. You can do the same: run the methods, change the numbers, answer the questions.',
 links:[['Chapters','#chapters'],['Cheat sheet','revision.html#cheat'],['Formula cards','revision.html#drill']],
 // column widths of the printed cheat sheet of the whole course
 cheat:'.62fr 1.5fr 1.05fr',
 // the game below the grid world, drawn by src/game.js into #game
 play:{title:'Four machines, forty pulls',text:'Four machines, forty pulls. One machine pays more than the others on average. Find it, and collect as much as you can on the way.'}};
