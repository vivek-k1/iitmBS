module.exports=({group,num,mcq,multiq,nm,mc,multi,r,tbl})=>{

nm('ratioq',[[62,21],[45,15],[50,20]],(a,b)=>({
 q:`<p>Among proteins with more than fifteen partners, ${a} per cent are essential. Among those with at most five, ${b} per cent. How many times as likely is a hub to be essential? Give two decimal places.</p>`,
 a:+(a/b).toFixed(3),tol:.006,
 w:[[a-b,'That is a difference in percentage points, not a ratio.'],[+(b/a).toFixed(3),'That is the ratio the wrong way round.'],[+((a/(100-a))/(b/(100-b))).toFixed(3),'That is an odds ratio. The question asks for a ratio of shares.']],
 h:'Divide one share by the other.',
 s:`<p>$${a}/${b}=${r(a/b,2)}$.</p>`}));

nm('hzq',[[0.03,5],[0.03,20],[0.05,10],[0.02,40]],(q,k)=>{const v=1-Math.pow(1-q,k);return{
 q:`<p>${(100*q).toFixed(0)} per cent of interactions are essential, placed at random. What is the chance that a protein with ${k} interactions owns at least one of them? Give three decimal places.</p>`,
 a:+v.toFixed(3),tol:.002,
 w:[[+Math.min(1,q*k).toFixed(3),'Adding the chances counts overlaps twice. Take one minus the chance of none.'],[+Math.pow(q,k).toFixed(3),'That is the chance that all of them are essential.'],[+Math.pow(1-q,k).toFixed(3),'That is the chance that none is.']],
 h:'Work out the chance that none of the interactions is essential first.',
 s:`<p>$1-(1-${q})^{${k}}=${r(v,3)}$.</p>`}});

nm('imbq',[[0.02],[0.11],[0.05]],f=>({
 q:`<p>${(100*f).toFixed(0)} per cent of an organism's genes are essential. What accuracy, in per cent, does a model reach by calling every gene non-essential?</p>`,
 a:+(100*(1-f)).toFixed(3),tol:.05,
 w:[[100*f,'That is the share it gets wrong.'],[50,'Accuracy depends on how common each class is.'],[0,'It is wrong only on the essential genes.']],
 h:'It is right on every non-essential gene.',
 s:`<p>It is right on the ${r(100*(1-f),0)} per cent that are non-essential, and finds none of the essential ones.</p>`}));

group('Compute');
num('Precision and recall','imb',[[40,10,60],[18,2,30],[90,60,10]],(tp,fp,fn)=>({
 q:`<p>A classifier calls ${tp+fp} genes essential, of which ${tp} really are. It misses ${fn} essential genes. What is its recall, in per cent? Give one decimal place.</p>`,
 a:+(100*tp/(tp+fn)).toFixed(3),tol:.06,
 w:[[+(100*tp/(tp+fp)).toFixed(3),'That is precision: right among the calls.'],[+(100*fn/(tp+fn)).toFixed(3),'That is the share missed.'],[+(100*tp/(tp+fp+fn)).toFixed(3),'Recall divides by all essential genes, not by everything mentioned.']],
 h:'Of all the essential genes, how many were found?',
 s:`<p>$${tp}/(${tp}+${fn})$, which is ${r(100*tp/(tp+fn),1)} per cent.</p>`}));

num('A differential interaction','dna',[[0.5,-0.6],[-0.3,-0.9],[0,0.7]],(a,b)=>({
 q:`<p>A genetic interaction scores ${a} in condition 1 and ${b} in condition 2. What is its value in the differential map, condition 2 minus condition 1?</p>`,
 a:+(b-a).toFixed(3),tol:.02,
 w:[[+(a-b).toFixed(3),'The difference is condition 2 minus condition 1.'],[+(a+b).toFixed(3),'Subtract, do not add.'],[+Math.abs(b-a).toFixed(3),'Keep the sign: it says whether the interaction strengthened or weakened.']],
 h:'Second condition minus first.',
 s:`<p>$${b}-(${a})=${r(b-a,1)}$.</p>`}));

group('Understand');
mcq('Three explanations','hz','Which explanation of centrality–lethality needs no role for network structure?',
[['Essential interactions placed at random, with hubs owning more of them',1,'Right. Degree alone raises the chance.'],
 ['Hubs hold the network together',0,'That explanation is about structure.'],
 ['Hubs belong to essential complexes',0,'That depends on modular structure.'],
 ['Hubs have the highest betweenness',0,'Betweenness is a structural property.']],
'In which story would shuffling the network change nothing?',
'If essential interactions are scattered at random, a protein\u2019s chance of owning one depends only on how many it has. The shape of the network plays no part.');

multiq('Evaluating the predictor','imb','Which practices give an honest picture of an essential-gene predictor?',
[['Reporting precision and recall for the essential class',1],['Leaving out a whole species for testing',1],['Reporting accuracy alone',0],['Using area under a precision–recall curve',1],['Testing on genes from the same network as training',0]],
'Which practices survive a rare positive class, and which leak information?',
'Accuracy is dominated by the common class. Genes from the same network share neighbours, so testing on them leaks information; a held-out species does not.');

mcq('Housekeeping','dna','In a differential epistasis map, what happens to interactions that are present and equal in both conditions?',
[['They cancel out and form the housekeeping map',1,'Right. Present in both, absent from the difference.'],
 ['They are shown with double weight',0,'Subtracting equal values gives zero.'],
 ['They are marked as the response to the condition',0,'The response is what changes.'],
 ['They are removed from both networks',0,'They stay in each network; they vanish only from the difference.']],
'What is a number minus itself?',
'The intersection of the two maps is the stable core. The differential map highlights what changes, which is where the response to the condition lives.');

mcq('Disassortative','jeong','The yeast interaction network is disassortative. What does that mean?',
[['Hubs tend to connect to poorly connected proteins',1,'Right. High degree links to low degree.'],
 ['Hubs connect mostly to other hubs',0,'That is assortative mixing, common in social networks.'],
 ['The network has no hubs',0,'It has hubs; the question is whom they connect to.'],
 ['Edges are placed at random',0,'Random networks have neither tendency.']],
'Do hubs link to each other, or to small nodes?',
'In a disassortative network, high-degree nodes prefer low-degree partners, so hubs are spread out rather than forming a tightly knit core.');
};
