module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{
const ed=(n,m)=>n*(m+1)+m*(n+1)+n*m;
nm('gridq',[[4,3],[5,5],[6,2],[10,8]],(n,m)=>({
 q:`<p>Two sequences have lengths ${n} and ${m}. How many edges has their alignment grid, diagonals included?</p>`,a:ed(n,m),tol:.01,
 w:[[n*(m+1)+m*(n+1),'Add the nm diagonals.'],[(n+1)*(m+1),'That is the number of nodes.'],[3*n*m,'Edges along the last row and column have no diagonal partner.']].filter(x=>x[0]!==ed(n,m)),
 h:'n(m + 1) + m(n + 1) + nm.',s:`<p>$${n}\\cdot${m+1}+${m}\\cdot${n+1}+${n}\\cdot${m}=${ed(n,m)}$.</p>`}));
mc('tourq','The junction to the west has best score 7, and the street from it has 3 sights. The junction to the north has best score 9, and the street from it has 0. What is the best score at this junction?',
[['10',1,'Right: max(7 + 3, 9 + 0).'],['9',0,'Add the street weights: 7 + 3 = 10 beats 9 + 0.'],['12',0,'Each route arrives by one street only.'],['19',0,'Take the larger, do not add both.']],
'Compare 7 + 3 with 9 + 0.','max(7 + 3, 9 + 0) = 10.');

group('Compute');
num('Grid nodes','steps',[[4,3],[100,100],[8,5]],(n,m)=>({q:`<p>How many nodes has the alignment grid of two sequences of lengths ${n} and ${m}?</p>`,a:(n+1)*(m+1),tol:.01,w:[[n*m,'Add one row and one column for the empty prefixes.'],[(n+1)+(m+1),'Rows times columns.']],h:'(n + 1)(m + 1).',s:`<p>$${n+1}\\cdot${m+1}=${(n+1)*(m+1)}$.</p>`}));
num('Routes in a city','city',[[3,3],[4,4],[5,3]],(a,b)=>{let c=1;for(let i=1;i<=b;i++)c=c*(a+i)/i;c=Math.round(c);return{q:`<p>A tourist crosses a grid of ${a} blocks east and ${b} blocks south, moving only east or south. How many routes are there?</p>`,a:c,tol:.01,w:[[a*b,'Count orderings of the moves.'],[Math.pow(2,a+b),'The numbers of east and south moves are fixed.']].filter(x=>x[0]!==c),h:'Choose which of the a + b moves go south.',s:`<p>$\\binom{${a+b}}{${b}}=${c}$.</p>`}});
group('Understand');
multiq('Dynamic programming','dp','Which statements about filling the grid are true?',[['Each cell needs only already-filled neighbours',1],['The work grows as the product of the lengths',1],['Remembering the winning arrow allows a traceback',1],['It must try every path',0],['Greedy choices give the same result',0]],'What does one cell need?','Each cell uses its north, west and north-west neighbours; there are (n + 1)(m + 1) cells; arrows give the traceback. Greedy can fail.');
mcq('Steps and gaps','steps','In the grid with sequence v down the side and w along the top, what does a step south mean?',[['A letter of v against a gap',1,'Right.'],['A letter of w against a gap',0,'That is a step east.'],['Two letters lined up',0,'That is a diagonal.'],['A mismatch',0,'Mismatches are diagonals too.']],'Which index moves?','Moving south advances in v only, so a letter of v faces a gap.');
};
