const mem={
 why:'Compare the order of the blocks, not the letters.',
 revs:'Flip a stretch: order and signs both turn.',
 breaks:'Count what is not yet in order.',
 graph:'Two colours, count the cycles.',
 cases:'245 against 140: the model broke.'};
module.exports={mem,
sheet:[['Counting',[
 ['Adjacency','difference of one, sentinels included','\\pi_{i+1}-\\pi_i=1','breaks','adj'],
 ['The two add up','always n + 1 pairs','\\mathrm{adj}(P)+\\mathrm{br}(P)=n+1','breaks','adj'],
 ['Breakpoint theorem','a reversal cuts in two places','d(P)\\ge\\mathrm{br}(P)/2','breaks','theorem'],
 ['Greedy','block by block, at most two reversals each','\\le 2n-2','revs','greedy']]],
 ['The graph',[
 ['Points','head and tail of each block','2n','graph','ends'],
 ['2-break distance','exact, not a bound','d(P,Q)=\\mathrm{blocks}-\\mathrm{cycles}','graph','twobreak']]]],
mistakes:['Forgetting the sentinels 0 and n + 1, so the ends are never counted.','Calling a pair of inverted blocks a breakpoint: the difference decides, not the sign.','Reporting the breakpoint bound as the distance.','Taking the number of points in the breakpoint graph for the number of blocks.','Comparing two published distances that used different block thresholds.'],
map:['Genome rearrangements',[
 ['l','Blocks','why',[['synteny blocks','blocks'],['why they last','slow']]],
 ['l','Reversals','revs',[['the move','rev'],['greedy','greedy']]],
 ['l','Counting','breaks',[['adjacencies','adj'],['the bound','theorem']]],
 ['r','The graph','graph',[['block ends','ends'],['2-breaks','twobreak']]],
 ['r','In use','cases',[['fragile regions','fragile'],['tumours','tumour'],['interview','asked']]]]]};
