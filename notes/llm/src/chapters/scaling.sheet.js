const mem={
 power:'Ten times the size, always the same factor.',
 both:'Two brakes: loosen the stronger one.',
 compute:'Six times weights times tokens.',
 split:'Four times the budget, twice of each.',
 beyond:'The loss slides, the scores seem to jump.',
 cases:'Ask what a rule minimises before you use it.'};
module.exports={mem,
sheet:[['Laws',[
 ['Only the size grows','unlimited text','L=(8.8\\cdot10^{13}/N)^{0.076}','power','law'],
 ['Size and text','the larger term is the brake','\\left[(\\tfrac{N_c}{N})^{0.8}+\\tfrac{D_c}{D}\\right]^{0.095}','both','kaplan'],
 ['Ten times as much','factor for the loss','10^{-0.076}=0.84,\\ 10^{-0.095}=0.80','power','law']]],
 ['Planning',[
 ['Computing time','training','C\\approx6ND','compute','six'],
 ['Best split','for a fixed training budget','N\\propto\\sqrt C,\\ D\\propto\\sqrt C','split','equal'],
 ['Size from budget','20 tokens for each weight','N=\\sqrt{C/120}','split','rule'],
 ['Whole life','with U tokens in use','6ND+2NU','cases','llama'],
 ['All parts right','n steps, each with p','p^n','beyond','jumps']]]],
mistakes:['Subtracting the same amount for each step instead of multiplying by the same factor.','Applying the law to the loss on the training text.','Putting four times the budget completely into size.','Using the rule of 20 tokens although the model is used heavily.','Copying a formula without checking it against its own rule.'],
map:['Scaling laws',[
 ['l','Power law','power',[['why at all','question'],['same factor','law']]],
 ['l','Two brakes','both',[['weights and text','kaplan'],['limits','limits']]],
 ['l','Computing','compute',[['6ND','six']]],
 ['r','Best split','split',[['both equally','equal'],['size from budget','rule']]],
 ['r','Beyond the loss','beyond',[['jumps','jumps'],['walls','walls']]],
 ['r','In practice','cases',[['Chinchilla','chinchilla'],['a wrong formula','mismatch'],['Llama 3','llama'],['interview answers','asked']]]]]};
