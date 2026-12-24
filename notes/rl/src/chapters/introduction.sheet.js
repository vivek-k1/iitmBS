// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 feedback:'A teacher tells you what to do. A reward tells you how it went.',
 value:'Reward is today’s pay. Value is what the job pays from here on.',
 dilemma:'Exploit to earn, explore to learn.',
 menace:'Win, one bead more. Loss, one bead fewer.',
 position:'Value here is the chance of winning from here.',
 td:'Later knows better, so take a step towards it.',
 boot:'Learn a guess from a later guess.'};
module.exports={mem,
sheet:[
 ['Learn from play',[
  ['Temporal-difference update','after every greedy move','V(S_t)\\leftarrow V(S_t)+\\alpha[V(S_{t+1})-V(S_t)]','td','td'],
  ['Shape of every update','all chapters','\\text{old}+\\text{step}\\,[\\text{target}-\\text{old}]','boot','td'],
  ['Value of a position','tic-tac-toe','V(s)=P(\\text{win from }s)','position','vf'],
  ['MENACE','after the game','\\text{win }+1,\\ \\text{draw }0,\\ \\text{loss }-1\\text{ bead}','menace','menace']]]],
mistakes:[
 'RL is not unsupervised learning. It maximises reward instead of looking for structure.',
 'A reward does not say what the right action was, or whether a better one existed.',
 'Actions are chosen by value, not by immediate reward.',
 'The tic-tac-toe player does not update after an exploratory move.',
 'Looking one move ahead with the rules does not make it model-based: it has no model of the opponent.',
 'The environment is everything the agent cannot fully control, even inside the same machine.'],
map:['Learning from rewards',[
 ['l','Feedback','feedback',[['a label says what is right','feedback'],['a reward says how good it was','feedback'],['so you must try things','dilemma']]],
 ['l','Elements','elements',[['policy: what to do','elements'],['reward: what is good now','value'],['value: what is good in the long run','value'],['model: what happens next (optional)','model']]],
 ['l','Where it fits','paradigm',[['a third kind of learning','paradigm'],['roots in animal learning','psych'],['a match in the brain','brain']]],
 ['r','Tic-tac-toe','ttt',[['MENACE waits for the end','menace'],['one value per position','vf'],['update after every greedy move','td'],['train it and play it','play']]],
 ['r','Two ways to learn','td',[['Monte Carlo: from the outcome','menace'],['temporal difference: from the next value','td']]],
 ['r','Other methods','evolution',[['evolution: whole policies','evolution'],['with a model: plan','model'],['without a model: try','model']]]]]};
