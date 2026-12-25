const G=require('../glyc.js');
module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{
const Sm=[[-1,0,0],[-1,-1,-1],[2,-2,0],[0,1,-3],[0,0,1]],M=['A','B','C','D','E'];

mc('curq','In a substrate graph of glycolysis with every metabolite kept, why is glucose two steps from pyruvate?',
[['ADP is made by the first reaction and used by the last, so it joins them',1,'Right. A currency metabolite creates a false shortcut.'],
 ['Glycolysis really has two steps',0,'It has ten reactions; the true route is nine steps in this graph.'],
 ['Pyruvate is a reactant of the first reaction',0,'It is only a product, of the last.'],
 ['The graph is undirected',0,'The shortcut appears even with directed edges.']],
'Which molecule is a product of R1 and a reactant of R10?',
'R1 produces ADP and R10 consumes it, so the edges glucose to ADP and ADP to pyruvate exist. Removing currency metabolites restores the real nine-step route.');

nm('sq',[[[3,1,0.5],2],[[2,3,0.5],3],[[4,1,0],2],[[1,3,1],2]],(v,i)=>{const d=Sm[i].reduce((a,s,j)=>a+s*v[j],0);return{
 q:`<p>For R1: A + B → 2C, R2: B + 2C → D, R3: B + 3D → E, the fluxes are $v=(${v.join(',\\ ')})$. What is the rate of change of ${M[i]}? Give two decimal places.</p>`,
 a:+d.toFixed(3),tol:.006,
 w:[[+(-d).toFixed(3),'Check the signs: products are positive, reactants negative.'],[+Sm[i].reduce((a,s,j)=>a+Math.abs(s)*v[j],0).toFixed(3),'Consumption counts as negative.'],[+Sm[i].reduce((a,s,j)=>a+Math.sign(s)*v[j],0).toFixed(3),'Multiply each flux by its stoichiometric coefficient.']],
 h:'Row of S for that metabolite, times the flux vector.',
 s:`<p>Row ${M[i]} is $(${Sm[i].join(',\\ ')})$, and $${Sm[i].map((s,j)=>'('+s+')\\cdot'+v[j]).join('+')}=${r(d,2)}$.</p>`}});

group('Compute');
num('Substrate graph density','kinds',[[0],[1]],k=>{const g=G.mgSubstrate(G.GLY,k?G.CURRENCY:[]);const n=g.nodes.length,und=new Set(g.edges.map(([a,b])=>[a,b].sort().join('|'))).size;return{
 q:`<p>The undirected substrate graph of the ten glycolysis reactions${k?', with currency metabolites removed,':''} has ${n} metabolites and ${und} edges. What is its density? Give three decimal places.</p>`,
 a:+(2*und/(n*(n-1))).toFixed(3),tol:.002,
 w:[[+(und/(n*(n-1))).toFixed(3),'Each pair counts once: 2m over n(n − 1).'],[+(2*und/n).toFixed(3),'That is the average degree.'],[+(und/(n*n)).toFixed(3),'Possible pairs are n(n − 1)/2.']],
 h:'Edges present over pairs possible.',
 s:`<p>$2\\cdot${und}/(${n}\\cdot${n-1})=${r(2*und/(n*(n-1)),3)}$.</p>`}});

num('A balanced intermediate','steady',[[3],[1.5],[4.2]],v3=>({
 q:`<p>In the toy system, D is made by R2 and used three at a time by R3. If $v_3=${v3}$ and D is at steady state, what is $v_2$?</p>`,
 a:+(3*v3).toFixed(3),tol:.02,
 w:[[v3,'R3 uses three D per reaction.'],[+(v3/3).toFixed(3),'That is upside down.'],[+(2*v3).toFixed(3),'R3 consumes three D, not two.']],
 h:'Row D: v2 − 3 v3 = 0.',
 s:`<p>$v_2=3v_3=${r(3*v3,2)}$.</p>`}));

num('A flux bound','lp',[[10,6],[14,6],[8,9]],(up,cap)=>({
 q:`<p>In the small network on this page, biomass needs one B and one C, made from A by R2 and R3. A can be taken up at up to ${up}, and R2 can carry at most ${cap}. What is the maximal biomass flux?</p>`,
 a:Math.min(up/2,cap),tol:.02,
 w:[[up,'Each unit of biomass needs two units of A.'],[Math.max(up/2,cap),'Take the smaller of the two limits.'],[(up+cap)/2,'Use the smaller limit, not an average.']],
 h:'Biomass is limited by half the uptake and by the capacity of R2.',
 s:`<p>$\\min(${up}/2,\\ ${cap})=${Math.min(up/2,cap)}$.</p>`}));

group('Understand');
multiq('Representations','kinds','Which statements about metabolic graphs are true?',
[['A bipartite graph has metabolites and reactions as its two kinds of node',1],['In a reaction graph, two reactions are joined if they share a metabolite',1],['Currency metabolites must be handled to avoid false shortcuts',1],['A substrate graph keeps the stoichiometry exactly',0],['In a bipartite graph metabolites are joined directly to each other',0]],
'Which representation keeps everything, and which loses something?',
'Only the bipartite graph keeps who reacts with whom in which reaction; substrate and reaction graphs project it and lose the stoichiometry.');

mcq('Steady state','steady','What does $S\\,v=0$ express?',
[['Every internal metabolite is made exactly as fast as it is used',1,'Right. Nothing builds up or runs out.'],
 ['All reactions have zero flux',0,'That is one solution, but not what the equation means.'],
 ['The cell is not growing',0,'A steadily growing cell is at steady state.'],
 ['Every reaction is reversible',0,'Directionality is a bound, not this equation.']],
'Read one row of the equation.',
'Each row says production minus consumption of one metabolite is zero. Growth is a flux like any other.');

mcq('Why FBA needs an objective','lp','Why does flux balance analysis need an objective as well as S v = 0 and bounds?',
[['Because many flux vectors satisfy the constraints, and one must be chosen',1,'Right. More reactions than metabolites.'],
 ['Because S is not known',0,'S comes from the reconstruction.'],
 ['Because it solves differential equations',0,'It solves a linear programme at steady state.'],
 ['Because concentrations must be fitted',0,'It uses no concentrations.']],
'How many unknowns and how many equations?',
'With more reactions than metabolites the steady-state equations leave a space of solutions; maximising growth, for example, picks one.');
};
