const mem={
 experts:'All weights need memory, only the active ones compute.',
 latent:'Store a short summary, keys and values follow from it.',
 mixed:'A fixed sheet of notes, with a few layers that look back exactly.',
 guess:'Guessing is cheap, checking several costs one pass.',
 read:'Total, active, cache, layers, training, and who measured it.',
 cases:'Ask what a number leaves out.'};
module.exports={mem,
sheet:[['Saving computing',[
 ['Mixture of experts','only the best k','y=\\sum_{i\\in\\text{top }k}g_iE_i(x)','experts','router'],
 ['Active weights','e for each expert, rest b','k\\cdot e+b','experts','router'],
 ['Expected tokens per pass','constant acceptance probability p','\\sum_{i=0}^{k}p^i\\;\\text{(equals }k+1\\text{ if }p=1\\text{)}','guess','draft']]],
 ['Saving memory',[
 ['Summary for a token','MLA','c=hW_{\\text{down}},\\ K=cW_K,\\ V=cW_V','latent','mla'],
 ['Cache in bytes','n numbers, L layers, T tokens','n\\cdot L\\cdot T\\cdot2','latent','mla'],
 ['Notes','fixed size','S_t=S_{t-1}+k_t^\\top v_t,\\ y_t=q_tS_t','mixed','linear']]]],
mistakes:['Planning the memory with the active weights only.','Taking experts for specialists in a subject.','Forgetting the token that the large model always adds.','Expecting worse text from speculative decoding.','Believing that a fixed state keeps every detail.','Taking the price of the last run for the price of the project.'],
map:['Today',[
 ['l','Experts','experts',[['the router','router'],['fair load','balance'],['the price','price']]],
 ['l','Latent attention','latent',[['a short summary','mla']]],
 ['l','Notes','mixed',[['without softmax','linear'],['mixing both','mix']]],
 ['r','Guessing','guess',[['several tokens','draft']]],
 ['r','Reading models','read',[['four models','cards'],['five questions','five']]],
 ['r','In practice','cases',[['5.6 million','million'],['a step back','back'],['interview answers','asked']]]]]};
