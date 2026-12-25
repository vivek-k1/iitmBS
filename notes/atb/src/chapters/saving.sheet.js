const mem={
 memory:'For the score two columns are enough, for the path they are not.',
 middle:'From the front plus from the back: the largest sum lies on the way.',
 divide:'Half the area remains, then half of that: together at most twice.',
 many:'What all relatives have kept is important.',
 greedy:'Once a gap, always a gap.',
 cases:'Fill the table only where it is needed.'};
module.exports={mem,
sheet:[['Two sequences',[
 ['Score only','keep two columns','O(n)\\ \\text{memory}','memory','twocolumns'],
 ['Middle node','best crossing of the middle column','\\max_i\\,\\text{fromSource}(i)+\\text{toSink}(i)','middle','node'],
 ['Divide and conquer (Hirschberg)','total time','nm+\\tfrac{nm}2+\\dots\\le2nm','divide','double']]],
 ['Many sequences',[
 ['Cells of the exact table','t sequences of length n','(n+1)^t','many','cube'],
 ['Ways into a cell','letter or gap in each','2^t-1','many','cube'],
 ['Sum of pairs','pairs in a column','\\tfrac{t(t-1)}2','many','sp'],
 ['Progressive alignment','most similar pair first','\\text{pair}\\to\\text{profile}\\to\\dots','greedy','progressive']]]],
mistakes:['Believing that two columns also give the alignment.','Computing toSink from the front.','Expecting the time to grow with each round of dividing. It shrinks by half.','Counting 2 to the power t ways and forgetting to leave out the column of gaps.','Beginning a progressive alignment with the most different pair.'],
map:['Saving',[
 ['l','Memory','memory',[['40 gigabytes','size'],['two columns','twocolumns']]],
 ['l','Middle node','middle',[['front plus back','node']]],
 ['l','Divide','divide',[['again and again','recursion'],['at most twice','double']]],
 ['r','Many sequences','many',[['faint becomes clear','whymany'],['the cube','cube'],['scoring','sp']]],
 ['r','Step by step','greedy',[['progressive','progressive'],['old gaps stay','once']]],
 ['r','In use','cases',[['minimap2','minimap'],['AlphaFold','alphafold'],['interview','asked']]]]]};
