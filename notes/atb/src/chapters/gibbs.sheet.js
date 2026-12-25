const mem={
 luck:'Begin at random, often enough.',
 random:'Profile from all, then all words anew.',
 gibbs:'One out, profile from the rest, draw a new one.',
 compare:'One run says nothing. Count the successes.',
 cases:'Faint patterns need chance.'};
module.exports={mem,
sheet:[['Randomised search',[
 ['Round','profile with pseudocounts, then the best window everywhere','\\text{Motifs}\\to\\text{Profile}\\to\\text{Motifs}','random','steps'],
 ['End','the score cannot fall for ever','\\text{Score}\\ \\text{unchanged}','random','stop']]],
 ['Gibbs sampling',[
 ['Profile','from the other t − 1 words','t-1','gibbs','one'],
 ['Draw','proportional to the value','\\Pr(j)\\propto\\Pr(w_j\\mid P)','gibbs','one'],
 ['Free parameters','motif of length l','3l','gibbs','one']]],
 ['Many runs',[
 ['At least one success','p per run, n runs','1-(1-p)^n','compare','count']]]],
mistakes:['Taking the best window in Gibbs instead of drawing one.','Building the profile from all words in Gibbs, instead of leaving one out.','Reporting the last set instead of the best one.','Trusting a single run.','Forgetting the pseudocounts, so that one zero decides everything.'],
map:['Randomised motif search',[
 ['l','Why chance','luck',[['the greedy way','greedy'],['a random start','why']]],
 ['l','All at once','random',[['three steps','steps'],['why it ends','stop']]],
 ['l','One at a time','gibbs',[['leave one out','one'],['why draw','why-draw'],['the difference','diff']]],
 ['r','Comparison','compare',[['counting hits','count'],['in practice','advice']]],
 ['r','In use','cases',[['faint signals','lawrence'],['MEME','meme'],['interview','asked']]]]]};
