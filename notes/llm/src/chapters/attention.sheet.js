const mem={
 bottleneck:'One vector cannot carry a whole book.',
 lookup:'Compare with every key, take a mix of all values.',
 self:'The neighbours decide what a word means.',
 qkv:'The query asks, the key matches, the value delivers.',
 scale:'Long vectors shout. The root turns the volume down.',
 matrix:'Words times words: twice the text, four times the scores.',
 cases:'A weight shows where it looked, not why it decided.'};
module.exports={mem,
sheet:[['Idea',[
 ['Weights','from scores to shares','\\alpha_i=\\tfrac{e^{e_i}}{\\sum_j e^{e_j}}','lookup','idea'],
 ['Context','a mix instead of one summary','c=\\sum_i\\alpha_i h_i','bottleneck','idea'],
 ['Simplest self-attention','nothing to learn yet','\\text{softmax}_j(x_i\\cdot x_j)','self','simple']]],
 ['Mechanism',[
 ['Three vectors','learned matrices','q=xW_Q,\\ k=xW_K,\\ v=xW_V','qkv','three'],
 ['Attention','the main formula','\\text{softmax}\\!\\left(\\tfrac{QK^\\top}{\\sqrt{d_k}}\\right)V','matrix','form'],
 ['Spread of a score','before scaling','\\text{Var}(q\\cdot k)=d_k','scale','var'],
 ['Own score','reaction of a weight','\\alpha_i(1-\\alpha_i)','scale','sat'],
 ['Other score','reaction of a weight','-\\alpha_i\\alpha_j','scale','sat'],
 ['Size of the scores','for a text of T words','T\\times T','matrix','shapes']]]],
mistakes:['Dividing by $d_k$ instead of its root.','Taking the softmax along the wrong direction.','Mixing the keys instead of the values.','Forgetting special tokens when counting words.','Reading an attention map as a proof.'],
map:['Attention',[
 ['l','Bottleneck','bottleneck',[['recurrent networks','rnn'],['four weak points','four']]],
 ['l','Soft lookup','lookup',[['scores and weights','idea'],['like a dictionary','dict']]],
 ['l','Self-attention','self',[['why neighbours','it'],['simplest version','simple'],['what is missing','limits']]],
 ['r','Query, key, value','qkv',[['three roles','three'],['by hand','hand']]],
 ['r','Scaling','scale',[['variance','var'],['saturation','sat'],['budget of 1','sumzero']]],
 ['r','Matrix form','matrix',[['shapes','shapes'],['in code','code'],['Google Translate','gnmt'],['interview answers','asked']]]]]};
