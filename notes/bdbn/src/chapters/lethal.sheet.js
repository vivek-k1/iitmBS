const mem={
 hubs:'Hubs are about three times as likely to be essential. A tendency, not a law.',
 why:'Structure, chance or complexes: three stories predict the same curve.',
 predict:'With a rare class, accuracy says nothing. Count the essential genes found.',
 diff:'Subtract one condition from the other. What is left is the response.'};
module.exports={mem,
sheet:[['Centrality and essentiality',[
 ['Yeast result','share essential among few-link and many-link proteins','21\\%\\ \\text{against}\\ 62\\%','hubs','jeong'],
 ['Chance model','at least one essential interaction among k','1-(1-q)^k','why','hz'],
 ['Essential interactions','share in yeast, and genes explained','\\approx3\\%,\\ \\approx43\\%','why','hz']]],
 ['Prediction',[
 ['Accuracy of saying no','with a share f essential','1-f','predict','imb'],
 ['Precision','right among the calls','\\tfrac{TP}{TP+FP}','predict','imb'],
 ['Recall','found among the essential','\\tfrac{TP}{TP+FN}','predict','imb'],
 ['Validation','a whole species held out','\\text{leave one species out}','predict','features']]],
 ['Two conditions',[
 ['Differential map','second minus first','w_2-w_1','diff','dna'],
 ['Housekeeping','present and equal in both','w_1=w_2\\ne0','diff','dna']]]],
mistakes:['Reading centrality–lethality as proof that network structure causes essentiality.','Judging a predictor of a rare class by its accuracy.','Testing on genes from the same network the model was trained on.','Dropping the sign of a differential interaction.','Calling every hub essential.'],
map:['What a network predicts',[
 ['l','The finding','hubs',[['yeast','jeong']]],
 ['l','Why','why',[['structure','robust'],['chance','hz'],['complexes','modules']]],
 ['r','Prediction','predict',[['features','features'],['the trap','imb']]],
 ['r','Two networks','diff',[['differential maps','dna']]],
 ['r','Real cases','cases',[['three uses','real'],['interview','interview']]]]]};
