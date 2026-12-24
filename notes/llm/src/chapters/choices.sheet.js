const mem={
 families:'Read, repair or continue: continuing won.',
 knobs:'Same skeleton, other knobs.',
 optim:'AdamW keeps two diaries for each weight.',
 ffn:'Three tables, two thirds of the width.',
 moe:'Store all experts, ask only two.',
 norms:'LayerNorm moves and scales, RMSNorm only scales.',
 cases:'One paper is a hint, others must find it too.'};
module.exports={mem,
sheet:[['Inside a layer',[
 ['SwiGLU','a gate for each value','\\text{Swish}(hW_1)\\odot(hW_2)','ffn','curves'],
 ['Inner width','same number of weights','\\tfrac83\\,d','ffn','eight'],
 ['RMSNorm','learned scale, positive epsilon','\\gamma_i h_i\\big/\\sqrt{\\tfrac1d\\sum_k h_k^2+\\varepsilon}','norms','rms'],
 ['Norm before','deep models','x+F(\\text{LN}(x))','norms','where'],
 ['Experts','store and use','E\\,p\\quad\\text{and}\\quad k\\,p','moe','router']]],
 ['Optimiser',[
 ['AdamW','numbers for each weight','1+2','optim','memory'],
 ['Lion','only the sign, numbers for each weight','1+1','optim','memory'],
 ['Adafactor','for a table a by b','a+b\\text{ instead of }a\\,b','optim','memory']]]],
mistakes:['Comparing SwiGLU and ReLU with the same inner width.','Taking the root of the sum instead of the mean in RMSNorm.','Thinking that more experts make each token more expensive.','Forgetting the states of the optimiser when estimating memory.','Judging a trick from a single run.'],
map:['Design choices',[
 ['l','Families','families',[['three kinds','kinds'],['why decoders','why']]],
 ['l','Optimiser','optim',[['memory','memory']]],
 ['l','Feed-forward','ffn',[['bend and gate','curves'],['8/3','eight']]],
 ['r','Experts','moe',[['router','router'],['price','price']]],
 ['r','Norm','norms',[['only the size','rms'],['before or after','where']]],
 ['r','In practice','cases',[['nobody knows why','benevolence'],['Kimi K2','kimi'],['interview answers','asked']]]]]};
