const mem={
 squeeze:'Turn, sort, take the last column.',
 back:'The third A at the back is the third A at the front.',
 find:'Search from behind, and the block shrinks.',
 fm:'Store little, compute the rest on the way.',
 cases:'Finding the place is easy, judging the difference is hard.'};
const {fix,deep}=require('../dollar.js');Object.keys(mem).forEach(k=>mem[k]=fix(mem[k]));
module.exports={mem,
sheet:[['Transform',[
 ['Burrows-Wheeler transform','last column of the sorted rotations','\\text{BWT}_i=T[\\text{SA}_i-1]','squeeze','rotations'],
 ['Sizes','text of n signs, end sign included','n\\ \\text{signs},\\ n\\times n\\ \\text{matrix}','squeeze','whyruns'],
 ['Run-length encoding','after the transform','AAAA\\to A4','squeeze','runs'],
 ['First column','all signs in order','\\text{sort}(\\text{BWT})','back','firstcol'],
 ['First-last property','same letter, same number','k\\text{-th}\\leftrightarrow k\\text{-th}','back','property']]],
 ['Search',[
 ['Backward search','from the last letter of the pattern','C(c)+\\text{Count}_c(\\cdot)','backward','formula'],
 ['Number of hits','0 if bottom is above top','\\text{bottom}-\\text{top}+1','backward','formula'],
 ['Time','independent of the text length','O(m)','backward','formula'],
 ['FM-index','BWT, checkpoints, sparse positions','\\approx1\\ \\text{GB for a human genome}','fm','checkpoints'],
 ['Seeds','at most d differences','d+1\\ \\text{parts}','fm','mismatch']]]],
mistakes:deep(['Forgetting the $ or sorting it behind the letters.','Reading the first instead of the last column.','Taking the wrong one of several equal letters on the way back.','Searching the pattern from front to back.','Believing that the transform itself is shorter than the text.']),
map:['Burrows–Wheeler',[
 ['l','Transform','squeeze',[['runs','runs'],['turn and sort','rotations'],['why runs appear','whyruns']]],
 ['l','Way back','back',[['two columns','firstcol'],['first-last','property'],['backwards','invert']]],
 ['l','Search','backward',[['a shrinking block','block'],['with counts','formula']]],
 ['r','Index','fm',[['where','where'],['checkpoints','checkpoints'],['differences','mismatch']]],
 ['r','Real cases','cases',[['Bowtie','bowtie'],['one in 16124','xiap'],['pangenome','pangenome']]],
 ['r','Interview','interview',[['strong answers','asked'],['a small project','project']]]]]};
