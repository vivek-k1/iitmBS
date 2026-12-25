/* Two small programs with their defs and uses; a use is a node or an edge of a decision. */
const PROGRAMS=[
 {name:['Sum of even numbers','Even numbers ka sum'],edges:'1-2, 2-3, 3-4, 3-5, 4-5, 5-2, 2-6',code:['1  read n; s = 0; i = 1','2  while i <= n:','3      if i % 2 == 0:','4          s = s + i','5      i = i + 1','6  print s'],
  vars:{s:[['1','4'],['4','6']],i:[['1','5'],['2-3','2-6','3-4','3-5','4','5']],n:[['1'],['2-3','2-6']]}},
 {name:['Absolute value','Absolute value'],edges:'1-2, 2-3, 2-4, 3-5, 4-5',code:['1  read x; y = 0','2  if x > 0:','3      y = x','   else:','4      y = -x','5  print y'],
  vars:{y:[['1','3','4'],['5']],x:[['1'],['2-3','2-4','3','4']]}}];
if(typeof module!=='undefined')module.exports=PROGRAMS;
