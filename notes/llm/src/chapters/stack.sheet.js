const mem={
 position:'Add the place to the word.',
 sines:'Even is sine, odd is cosine, and later pairs turn slower.',
 offset:'A step is a turn, wherever you start.',
 residual:'Keep a road open that nothing multiplies.',
 norm:'Batch compares examples. Layer looks only at itself.',
 place:'Pre-norm keeps the main road free.',
 whole:'Attend, add, normalise, think, add, normalise.',
 cases:'Watch the numbers inside, not only the loss.'};
module.exports={mem,
sheet:[['Order',[
 ['Input with position','at the very beginning','h_j=x_j+p_j','position','need'],
 ['Even entries','pair number i','\\sin(j/10000^{2i/d})','sines','formula'],
 ['Odd entries','pair number i','\\cos(j/10000^{2i/d})','sines','formula'],
 ['Distance','depends only on the difference','\\textstyle\\sum_i(2-2\\cos\\omega_i(j-k))','offset','dist']]],
 ['Depth',[
 ['Shortcut','around every part','y=x+F(x)','residual','plus'],
 ['Its derivative','a path that never fades','I+\\tfrac{\\partial F}{\\partial x}','residual','plus'],
 ['Normalising','then scale and shift','\\hat x=\\tfrac{x-\\mu}{\\sqrt{\\sigma^2+\\epsilon}}','norm','what'],
 ['Weights of one normalisation','gamma and beta','2\\,d_{\\text{model}}','norm','what'],
 ['Post-norm','original, needs warm-up','\\text{LN}(x+F(x))','place','postpre'],
 ['Pre-norm','most later models','x+F(\\text{LN}(x))','place','postpre']]]],
mistakes:['Computing sine and cosine in degrees.','Confusing the number of the pair with the number of the entry.','Mixing up rows and columns when normalising.','Dividing the variance by $n-1$ where $n$ is asked for, or the other way round.','Attaching the position instead of adding it.'],
map:['A deep stack',[
 ['l','Positions','position',[['why','need'],['ideas','candidates']]],
 ['l','Sine and cosine','sines',[['formula','formula'],['clocks','clock']]],
 ['l','Distance','offset',[['near and far','dist'],['a step is a turn','rotate']]],
 ['r','Shortcuts','residual',[['fading','fade'],['add the input','plus']]],
 ['r','Normalising','norm',[['batch or layer','bnln'],['before or after','postpre'],['warm-up','warmup']]],
 ['r','The whole','whole',[['one example','path'],['learned or chosen','learned'],['OPT-175B','opt'],['interview answers','asked']]]]]};
