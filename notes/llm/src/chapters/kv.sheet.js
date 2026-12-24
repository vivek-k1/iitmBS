const mem={
 again:'Keep keys and values, ask only once.',
 size:'Two, layers, heads, width, bytes.',
 phases:'Reading computes, writing fetches.',
 share:'Many questions, one catalogue.',
 paged:'A new page only when the old one is full.',
 cases:'What stays the same goes to the front.'};
module.exports={mem,
sheet:[['Size',[
 ['Bytes for each token','key and value','2\\,n_{\\text{layers}}\\,n_{\\text{heads}}\\,d_{\\text{head}}\\,b','size','formula'],
 ['With G groups','GQA; G = 1 is MQA','2\\,n_{\\text{layers}}\\,G\\,d_{\\text{head}}\\,b','share','mqa'],
 ['Smaller by','factor of sharing','n_{\\text{heads}}/G','share','mqa'],
 ['Empty places','pages of p tokens','\\lceil T/p\\rceil p-T','paged','pages']]],
 ['Work',[
 ['Without a KV cache','question p, answer n','np+\\tfrac{n(n-1)}2','again','waste'],
 ['With a KV cache','one new token a step','p+n-1','again','waste'],
 ['Reading','limited by computing','\\text{all tokens at once}','phases','two'],
 ['Writing','limited by memory','\\text{one token a step}','phases','two']]]],
mistakes:['Forgetting the factor 2 for key and value.','Mixing up 4, 2 and 1 byte.','Mixing megabytes (1,000,000 bytes) and mebibytes (1,048,576 bytes).','Confusing linear KV-cache growth with the quadratic size of an attention score matrix.','Thinking that MQA can be switched on without training.','Putting the date in front of a long constant text.'],
map:['KV cache',[
 ['l','Again and again','again',[['what changes','waste'],['why no queries','why']]],
 ['l','Size','size',[['formula','formula'],['many users','grows']]],
 ['l','Two phases','phases',[['read and write','two']]],
 ['r','Sharing keys','share',[['MQA and GQA','mqa'],['price','price']]],
 ['r','Pages','paged',[['reserved','reserve'],['pages','pages'],['exact or not','exact']]],
 ['r','In practice','cases',[['30000 a day','lmsys'],['prompt cache','prefix'],['interview answers','asked']]]]]};
