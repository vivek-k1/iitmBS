const mem={
 limits:'Adding positions learns places, not distances.',
 offsets:'Two times T minus one, or two k plus one when clipped.',
 bias:'Shaw changes the key, T5 adds a number to the score.',
 rotate:'Turn both by the same amount, and the angle stays.',
 pairs:'Queries and keys, every layer, no weights.',
 longer:'Squeeze into the known range instead of going beyond it.',
 cases:'Ask which input has never occurred in training.'};
module.exports={mem,
sheet:[['Distances',[
 ['Different offsets','without clipping','2T-1','offsets','table'],
 ['Clipped at k','for any length','2k+1','offsets','clip'],
 ['Pairs with offset k','one diagonal','T-k','offsets','table'],
 ['Shaw','vector in the key','x_iW_Q(x_jW_K+p_{j-i})^\\top','bias','shaw'],
 ['T5','number in the score','x_iAx_j^\\top+r_{j-i}','bias','scalar']]],
 ['Turning',[
 ['Turn by a','two entries x and y','(x\\cos a-y\\sin a,\\ x\\sin a+y\\cos a)','rotate','idea'],
 ['Only the distance','in the product','R_{m\\theta}^\\top R_{n\\theta}=R_{(n-m)\\theta}','rotate','idea'],
 ['Speed of pair i','base 10000','\\theta_i=10000^{-2(i-1)/d}','pairs','speeds'],
 ['Squeezing','trained L, used L\'','m\\cdot L/L^{\\prime}','longer','squeeze']]]],
mistakes:['Mixing up j − i and i − j.','Forgetting the offset 0 and writing 2T or 2k.','Adding the angles of query and key.','Turning the values as well.','Computing with degrees when radians are meant.','Raising the maximum length without any training.'],
map:['RoPE',[
 ['l','Absolute','limits',[['where it starts','shift'],['four terms','four'],['the end','end']]],
 ['l','Offsets','offsets',[['the table','table'],['clipping','clip']]],
 ['l','In the score','bias',[['Shaw','shaw'],['T5','scalar'],['weights','weights']]],
 ['r','Turning','rotate',[['the idea','idea'],['many speeds','speeds'],['four facts','facts']]],
 ['r','Longer texts','longer',[['unknown places','beyond'],['squeezing','squeeze']]],
 ['r','In practice','cases',[['the forum post','forum'],['the base','base'],['interview answers','asked']]]]]};
