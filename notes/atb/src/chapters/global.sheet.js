const mem={
 why:'First put in the gaps, then compare.',
 score:'Points for matches, a price for every mistake.',
 table:'Three ways lead into each cell, the best one wins.',
 back:'Begin at the end and follow the arrows.',
 graph:'The best way to here is the best way to a neighbour plus one step.',
 cases:'Equal scores need a convention.'};
module.exports={mem,
sheet:[['Score',[
 ['Score of an alignment','mismatch and gap prices','\\#m-\\mu\\,\\#x-\\sigma\\,\\#g','score','penalty'],
 ['Longest common subsequence','no penalties','\\mu=\\sigma=0','score','lcs'],
 ['Edit distance','smallest number of changes','\\min,\\ 0/1/1','cases','diff']]],
 ['Table',[
 ['Recurrence','linear gap costs','\\max\\{s_{i-1,j}-\\sigma,\\ s_{i,j-1}-\\sigma,\\ s_{i-1,j-1}+\\delta\\}','table','last'],
 ['Border','empty text against i letters','s_{i,0}=-i\\sigma','table','edge'],
 ['Number of cells','lengths n and m','(n+1)(m+1)','table','edge'],
 ['Time and memory','with all arrows','O(nm)','graph','time']]],
 ['Paths',[
 ['Backtracking','from the corner','(n,m)\\to(0,0)','back','arrows'],
 ['Longest path in a DAG','topological order','s_b=\\max_{a\\to b}\\{s_a+w(a,b)\\}','graph','dag']]]],
mistakes:['Filling the border with zeros in a global alignment with gap costs.','Adding the penalty instead of subtracting it.','Taking the smallest of the three candidates.','Looking for the answer at the largest number in the table instead of in the corner.','Mixing up "up" and "left" when writing the gaps.'],
map:['Global alignment',[
 ['l','Why','why',[['similar text','family'],['three kinds of columns','align']]],
 ['l','Points','score',[['only matches','lcs'],['prices','penalty']]],
 ['l','The table','table',[['last column','last'],['the border','edge']]],
 ['r','Way back','back',[['arrows','arrows'],['ties','ties']]],
 ['r','As a graph','graph',[['Manhattan','manhattan'],['any DAG','dag'],['time','time']]],
 ['r','In use','cases',[['two names','cftr'],['Git and spelling','diff'],['interview','asked']]]]]};
