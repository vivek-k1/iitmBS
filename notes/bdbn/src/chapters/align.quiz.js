const A=require('../align.js');
module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{
nm('affq',[[7,-2,-0.5],[3,-3,-1],[5,-4,-0.5],[10,-1,-0.25]],(n,o,e)=>({
 q:`<p>With an affine penalty, opening a gap costs ${o} and each further gap position ${e}. What does a single gap of length ${n} cost?</p>`,a:+(o+(n-1)*e).toFixed(3),tol:.006,
 w:[[+(o+n*e).toFixed(3),'The opening position is already paid for: n − 1 extensions.'],[+(n*o).toFixed(3),'Only the first position costs the opening penalty.'],[+(n*e).toFixed(3),'Add the opening penalty.']].filter(x=>Math.abs(x[0]-(o+(n-1)*e))>.01),
 h:'o + (n − 1)e.',s:`<p>$${o}+${n-1}\\cdot(${e})=${r(o+(n-1)*e,2)}$.</p>`}));
nm('nwq',[['GA','GTA'],['ACT','AT'],['TAC','TC'],['CAT','CT']],(v,w)=>{const T=A.alTable(v,w,{m:1,x:1,g:2});return{
 q:`<p>Align ${v} and ${w} globally with match +1, mismatch −1 and gap −2. What is the best score?</p>`,a:T.best,tol:.01,
 w:[[Math.min(v.length,w.length),'One gap is needed; it costs 2.'],[T.best-2,'Look for the alignment with a single gap.'],[T.best+2,'Every gap position costs 2.']].filter(x=>x[0]!==T.best),
 h:'Fill the table, or find the alignment with one gap.',s:`<p>${A.alAll(v,w,T)[0].join(' over ')} scores ${T.best}.</p>`}});
mc('swq','In local alignment, where does the traceback start and stop?',
[['At the highest cell, stopping at the first zero',1,'Right.'],['At the bottom-right cell, stopping at the top-left',0,'That is global alignment.'],['At the highest cell, stopping at the top-left',0,'It stops as soon as it meets a zero.'],['At the first zero, stopping at the highest cell',0,'It runs backwards from the best cell.']],
'What does the zero floor mean?','The best local stretch ends at the highest cell and starts where the score last restarted from zero.');

group('Compute');
num('Score an alignment','matrix',[['ATGGCGT','ATG-AGT',0],['GATTACA','GA-TACA',0],['ACGT','TCGA',0]],(a,b)=>{const t=[...a].reduce((s,c,i)=>s+(c==='-'||b[i]==='-'?0:c===b[i]?1:-1),0);return{q:`<p>Score this alignment with +1 for a match, −1 for a mismatch and 0 for a gap:</p><p class="mono">${a}<br>${b}</p>`,a:t,tol:.01,w:[[t+[...a].filter((c,i)=>c==='-'||b[i]==='-').length,'Gaps score 0 here.'],[[...a].filter((c,i)=>c===b[i]).length,'Subtract the mismatches.']].filter(x=>x[0]!==t),h:'Add column by column.',s:`<p>${[...a].map((c,i)=>c==='-'||b[i]==='-'?'0':c===b[i]?'+1':'−1').join(' ')} = ${t}.</p>`}});
num('Matrix score','matrix',[['CT','TT'],['AG','GG'],['CA','TG']],(a,b)=>{const M={C:{C:2,T:1,A:-1,G:-1},T:{C:1,T:2,A:-1,G:-1},A:{C:-1,T:-1,A:2,G:1},G:{C:-1,T:-1,A:1,G:2}},t=M[a[0]][b[0]]+M[a[1]][b[1]];return{q:`<p>With the purine and pyrimidine matrix on this page, what is the score of aligning ${a} over ${b} without gaps?</p>`,a:t,tol:.01,w:[[[...a].filter((c,i)=>c===b[i]).length*2-[...a].filter((c,i)=>c!==b[i]).length,'Within purines or within pyrimidines a change scores +1, not −1.']].filter(x=>x[0]!==t),h:'Look up each column.',s:`<p>${M[a[0]][b[0]]} + ${M[a[1]][b[1]]} = ${t}.</p>`}});
num('First row','fill',[[-2,5],[-10,3],[-3,6]],(g,j)=>({q:`<p>In a global table with gap penalty ${g}, what is the value in the first row at column ${j} (the empty prefix is column 0)?</p>`,a:g*j,tol:.01,w:[[0,'That is the local alignment border.'],[g*(j+1),'Column 0 holds 0.']],h:'j gaps against nothing.',s:`<p>$${j}\\cdot(${g})=${g*j}$.</p>`}));

group('Understand');
multiq('Uses of alignment','uses','What is alignment used for?',[['Finding mutations',1],['Searching a database with a query',1],['Finding conserved regions',1],['Measuring the concentration of a protein',0]],'Think of comparing letters.','Mutations, database search and conserved regions all come from comparing sequences; concentrations do not.');
multiq('Gap penalties','gaps','Which statements are true?',[['Constant gap penalties are rarely used in practice',1],['A gap penalty of zero means gaps are free',1],['Affine gaps favour one long gap over several short ones',1],['Affine gaps only work for sequences of equal length',0]],'What does each penalty reward?','Constant penalties are rare; zero means free; affine penalties reward one block. They work for any lengths.');
};
