const mem={
 cost:'Twice as long, four times the table.',
 local:'Neighbours only, minus the corners.',
 block:'n small squares instead of one large one.',
 hash:'Same direction, same drawer.',
 lowrank:'Summarise the keys, or move the brackets.',
 overview:'Ask each method what it leaves out.',
 cases:'Long context helps where the signal lies far away.'};
module.exports={mem,
sheet:[['Exact counts',[
 ['Operations for the table','one head','T^2(2d-1)','cost','square'],
 ['Memory of the scores','h heads, b bytes','h\\,T^2\\,b','cost','layers'],
 ['Window with edges','c odd, w on each side','cT-w(w+1)','local','window'],
 ['Blocks','n blocks, any order','n(T/n)^2=T^2/n','block','cut']]],
 ['Time',[
 ['Full','every pair','O(T^2d)','cost','square'],
 ['Window and g global','grows with the length','O((c+g)Td)','local','far'],
 ['Reformer','Q = K','O(T\\log T)','hash','reformer'],
 ['Linformer','keys to k summaries','O(kTd)','lowrank','linformer'],
 ['Performer','other brackets','\\frac{Q^{\\prime}(K^{\\prime\\top}V)}{Q^{\\prime}(K^{\\prime\\top}\\mathbf 1)}:\\ O(rTd)','lowrank','performer'],
 ['Drawer','b drawers','\\operatorname{argmax}([xR;-xR])','hash','reformer']]]],
mistakes:['Forgetting the corners in the window.','Calling block attention with a fixed number of blocks linear.','Counting only the multiplications when additions are asked for too.','Doubling the feed-forward network by four.','Thinking that equal cost means equal result.'],
map:['Sparse attention',[
 ['l','The cost','cost',[['square','square'],['heads and layers','layers']]],
 ['l','Neighbours','local',[['window','window'],['far away','far']]],
 ['l','Blocks','block',[['cutting','cut'],['orders','order']]],
 ['r','Drawers','hash',[['Reformer','reformer']]],
 ['r','Summaries','lowrank',[['Linformer','linformer'],['Performer','performer'],['side by side','table']]],
 ['r','In practice','cases',[['DNA','dna'],['DeepSeek','deepseek'],['interview answers','asked']]]]]};
