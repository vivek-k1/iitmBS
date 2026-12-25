const mem={
 part:'Two proteins can share a module and nothing else.',
 free:'One zero more: whoever sinks below zero begins anew.',
 matrix:'Points for what happens more often than by chance.',
 gaps:'The first letter of a gap is dear, the others are cheap.',
 signif:'How many hits like this would luck deliver?',
 cases:'An alignment shows a difference, not its cause.'};
module.exports={mem,
sheet:[['Local alignment',[
 ['Smith-Waterman recurrence','zeros at the border','\\max\\{0,\\ \\uparrow-\\sigma,\\ \\leftarrow-\\sigma,\\ \\nwarrow+\\delta\\}','free','zero'],
 ['Result','anywhere in the table','\\max_{i,j}s_{i,j}','free','differences'],
 ['Fitting alignment','short text inside a long one','\\text{ends of the long text free}','free','between']]],
 ['Costs',[
 ['Substitution matrix','BLOSUM62, rounded','2\\log_2\\tfrac{\\text{observed}}{\\text{expected}}','matrix','blosum'],
 ['Affine gap costs','gap of length k','\\sigma+\\varepsilon(k-1)','gaps','affine'],
 ['Open a gap','from middle to a gap level','-\\sigma','gaps','levels'],
 ['Extend a gap','stay in the level','-\\varepsilon','gaps','levels']]],
 ['Meaning',[
 ['E-value','hits expected by chance','K\\,m\\,n\\,e^{-\\lambda S}','signif','evalue'],
 ['Database twice as large','same score','E\\to2E','signif','evalue']]]],
mistakes:['Starting the way back at the corner in a local alignment.','Letting the way back run on beyond a zero.','Charging the extension for the first letter of the gap although opening already pays for it.','Reading the E-value as a probability or as similarity.','Using a local alignment when mistakes cost nothing.'],
map:['Local alignment',[
 ['l','Parts','part',[['modules','domain'],['too many pairs','naive']]],
 ['l','The zero','free',[['free taxi','zero'],['three differences','differences'],['in between','between']]],
 ['l','Matrices','matrix',[['twins and strangers','blosum'],['which one','which']]],
 ['r','Gaps','gaps',[['open and extend','affine'],['three levels','levels']]],
 ['r','Luck?','signif',[['E-value','evalue'],['BLAST','blast']]],
 ['r','Real cases','cases',[['a stolen gene','sis'],['twelve letters','furin'],['interview','asked']]]]]};
