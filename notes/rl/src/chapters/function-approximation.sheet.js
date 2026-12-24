// Memory lines, cheat sheet and mind map of this chapter. {{M:key}} in the text shows the memory line of that key.
const mem={
 general:'A table remembers. Weights generalise.',
 linear:'Bend the features as you like. The weights stay straight.',
 update:'Step size, times error, times input.',
 semi:'Move the guess, not the goal.',
 tile:'Every tiling switches on one tile.',
 step:'More active features, smaller steps.',
 triad:'Shared weights, own guesses, foreign data: drop one and there is a safe way, keep all three and it can explode.'};
module.exports={mem,
sheet:[
 ['Values and weights',[
  ['Linear value','','\\hat v(s,\\mathbf w)=\\mathbf w^{\\top}\\mathbf x(s)=\\sum_iw_i\\,x_i(s)','linear','linear'],
  ['Gradient','linear case','\\nabla\\hat v(s,\\mathbf w)=\\mathbf x(s)','update','descent'],
  ['General update','target $U_t$','\\mathbf w\\leftarrow\\mathbf w+\\alpha\\,[U_t-\\hat v]\\,\\nabla\\hat v','update','descent'],
  ['TD error','next value held fixed','\\delta=R+\\gamma\\,\\mathbf w^{\\top}\\mathbf x(S^\\prime)-\\mathbf w^{\\top}\\mathbf x(S)','semi','tdupdate'],
  ['Linear TD','','\\mathbf w\\leftarrow\\mathbf w+\\alpha\\,\\delta\\,\\mathbf x(S)','update','tdupdate']]],
 ['Tiles',[
  ['Active features','every state','n=\\text{number of tilings}','tile','tile'],
  ['All features','','d=\\text{sum of all tiles}','tile','tile'],
  ['Effect on another state','','\\Delta\\hat v(s^\\prime)=\\alpha\\,\\delta\\,\\mathbf x(s)^{\\top}\\mathbf x(s^\\prime)','general','shared'],
  ['Step size','share $c$ of the error','\\alpha=c/n','step','many']]]],
mistakes:[
 'Linear means linear in the weights, not in the state.',
 'Multiply by the features of the current state, never of the next one.',
 'The update has a plus sign.',
 'A feature that is 0 leaves its weight unchanged, however large the error is.',
 'With one list of weights per action, only the list of the action taken changes.',
 'After the last step the target is the reward, whatever the formula would give for the end.',
 'With $n$ tilings, divide the step size by $n$.',
 'The deadly triad needs all three. Off-policy learning alone is not the problem.'],
map:['Values from features',[
 ['l','Why no table','tables',[['too many states','break'],['nothing seen twice','break'],['similar states should share','generalise']]],
 ['l','Features','features',[['value = weights × features','linear'],['linear in the weights','linearin'],['table: one feature per state','onehot']]],
 ['l','Learning','weights',[['step × error × features','descent'],['target held fixed','semi'],['Monte Carlo: true gradient','semi']]],
 ['r','Tile coding','coding',[['one grid: hard borders','aggregate'],['circles: uneven','coarse'],['shifted grids: one tile each','tile']]],
 ['r','Step size','overshoot',[['$n$ weights move at once','many'],['use $\\alpha/n$','many'],['too large: explodes','many']]],
 ['r','Deadly triad','triad',[['shared weights','three'],['bootstrapping','three'],['off-policy data','three']]]]]};
