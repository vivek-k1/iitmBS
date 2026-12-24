const mem={
 denoise:'BERT reads, GPT writes, BART repairs.',
 noise:'One mark, any number of words.',
 whole:'BART pays for every word, BERT only for the holes.',
 ask:'The task is just more text.',
 webtext:'GPT-2 is GPT with ten times the weights and text that somebody liked.',
 shown:'Weak at every task, but better with every size.',
 cases:'Fluent is not the same as faithful.'};
module.exports={mem,
sheet:[['BART',[
 ['Denoising','plain text is enough','\\text{damaged}\\to\\text{original}','denoise','halves'],
 ['Loss','over the whole output','-\\tfrac1T\\sum_t\\ln p(x_t)','whole','every'],
 ['Hidden spans','length 0, 1 or more','\\text{one }[M]\\text{ for each span}','noise','spans']]],
 ['GPT-2',[
 ['Task in the input','zero-shot, no training step','P(\\text{output}\\mid\\text{input},\\text{task})','ask','condition'],
 ['Largest size','1.56 billion weights','48\\text{ layers},\\ d=1600','webtext','sizes'],
 ['Weights in the layers','roughly','12\\,d^2\\,n_{\\text{layers}}','webtext','sizes'],
 ['Correct accusations','rare cases, many false alarms','\\tfrac{\\text{found}}{\\text{found}+\\text{false alarms}}','cases','staged']]]],
mistakes:['Averaging the loss of BART only over the hidden places.','Thinking that each [M] of BART is exactly one token.','Believing that a prompt changes the weights.','Taking a high ROUGE value as proof that nothing was invented.','Saying that GPT-2 was already good at translating and summarising.'],
map:['BART and GPT-2',[
 ['l','Repairing','denoise',[['two halves','halves']]],
 ['l','Damage','noise',[['five kinds','five'],['spans','spans'],['what works best','best']]],
 ['l','Loss','whole',[['every word','every']]],
 ['r','Asking','ask',[['task as text','condition'],['why it works','why']]],
 ['r','GPT-2','webtext',[['liked pages','karma'],['four sizes','sizes'],['results','mixed']]],
 ['r','In practice','cases',[['invented headlines','headlines'],['staged release','staged'],['interview answers','asked']]]]]};
