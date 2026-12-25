const mem={
 limit:'Columns alone cannot say "this and that".',
 parts:'Slide, cut, keep the best, combine.',
 pool:'Only how good, never where.',
 learn:'Start at random, nudge towards less error.',
 read:'Change one letter and watch the score.',
 cases:'A score is a hypothesis, not a cause.'};
module.exports={mem,
sheet:[['The model',[
 ['Whole chain','four steps','f(s)=\\mathrm{net}_W(\\mathrm{pool}(\\mathrm{rect}_b(\\mathrm{conv}_M(s))))','parts','chain'],
 ['Rectifier','cut at zero','\\mathrm{rect}_b(v)=\\max(0,v-b)','pool','rect'],
 ['Padding','m − 1 on each side, filled with 0.25','n+m-1\\ \\text{values}','parts','onehot'],
 ['Weights','f filters of m letters','4fm','learn','why-k']]],
 ['Reading it',[
 ['Mutation map','weighted difference','(p(\\hat S)-p(S))\\max(0,p(S),p(\\hat S))','read','mut']]]],
mistakes:['Forgetting the padding, so sites at the ends are missed.','Leaving out the rectifier, which makes the whole model linear.','Expecting max-pooling to notice a second site: only the average does.','Splitting genome data at random into training and test.','Reading a changed score as a cause.'],
map:['Learned binding models',[
 ['l','Limits of a profile','limit',[['independent columns','indep'],['enough data','data']]],
 ['l','The four steps','parts',[['the chain','chain'],['one-hot','onehot']]],
 ['l','Pooling','pool',[['only the best','why'],['the threshold','rect']]],
 ['r','Training','learn',[['nudging','how'],['what filters become','why-k']]],
 ['r','Reading the model','read',[['mutation map','mut'],['one letter','disease']]],
 ['r','In use','cases',[['the scale','scale'],['be careful','careful'],['interview','asked']]]]]};
