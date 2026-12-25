const mem={
 genes:'Same curve, perhaps the same task.',
 centre:'The mean is the best centre for squared distances.',
 lloyd:'Assign, average, repeat.',
 start:'Far away, but by lot.',
 limits:'Round, equally wide, equally large, or it goes wrong.',
 cases:'Groups give ideas, not proofs.'};
module.exports={mem,
sheet:[['Groups',[
 ['Log ratio','changes up and down alike','\\log_2\\frac{\\text{now}}{\\text{before}}','genes','scale'],
 ['Mean squared error','nearest centre','\\frac1n\\sum_x\\min_k\\lVert x-c_k\\rVert^2','centre','error'],
 ['New centre','n points in the group','c_k=\\frac1{n_k}\\sum_{x\\in k}x','centre','gravity'],
 ['Time for one round','n points, k centres, m dimensions','O(nkm)','lloyd','stops']]],
 ['Start and number',[
 ['k-means++','chance of the next centre','\\propto\\min_k\\lVert x-c_k\\rVert^2','start','plus'],
 ['Error for k = n','no criterion for k','0','limits','howmany']]],
 ['Tree of groups',[
 ['Single linkage','closest points','\\min d(x,y)','limits','linkage'],
 ['Complete linkage','farthest points','\\max d(x,y)','limits','linkage'],
 ['Average linkage','as in UPGMA','\\text{mean }d(x,y)','limits','linkage']]]],
mistakes:['Taking the smallest error as the criterion for k.','Forgetting to count the last round, in which nothing changes.','Mixing units without scaling.','Trusting a single start.','Treating the groups as proven because the program found them.'],
map:['K-means',[
 ['l','Data','genes',[['a gene is a point','vector'],['log ratios','scale'],['what is good','good']]],
 ['l','Centre','centre',[['squared error','error'],['the mean','gravity']]],
 ['l','Method','lloyd',[['two steps','egg'],['why it ends','stops']]],
 ['r','Start','start',[['stuck','local'],['k-means++','plus']]],
 ['r','Limits','limits',[['how many','howmany'],['which shape','shape'],['tree of groups','linkage']]],
 ['r','In use','cases',[['yeast','yeast'],['breast cancer','breast'],['colours','colours'],['interview','asked']]]]]};
