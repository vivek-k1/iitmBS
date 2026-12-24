const mem={
 move:'Who comes? How frequent is each answer? What does it mean?',
 psi:'Difference times log of the ratio, added over all groups.',
 tests:'KS finds the largest gap. Many rows make every gap significant.',
 signs:'Labels are late, so watch inputs, decisions and doubt.',
 react:'Broken? Harmful? Lasting? Only then retrain.',
 cases:'Nobody changed the model, and it still went wrong.'};
module.exports={mem,
sheet:[['Kinds',[
 ['Input drift','other cases arrive','P(X)\\ \\text{changes}','move','three'],
 ['Label drift','answers get rarer or more frequent','P(Y)\\ \\text{changes}','move','three'],
 ['Concept drift','the rules change','P(Y\\mid X)\\ \\text{changes}','move','three']]],
 ['Measures',[
 ['PSI','size of a change, in groups','\\sum(p_i-q_i)\\ln\\tfrac{p_i}{q_i}','psi','formula'],
 ['PSI thresholds','calibrate using stable baseline windows','0.1,\\ 0.25\\ \\text{are conventions}','psi','size'],
 ['KS test','numbers, without groups','\\max_x|F_{\\text{old}}-F_{\\text{new}}|','tests','ks'],
 ['Many features','at least one false alarm','1-(1-\\alpha)^n','tests','many']]],
 ['Reaction',[
 ['Early signs','labels come late','\\text{inputs},\\ \\text{decisions},\\ \\text{certainty}','signs','late'],
 ['After an alarm','always in this order','\\text{broken?}\\to\\text{harmful?}\\to\\text{retrain}','react','steps'],
 ['Window','choice of training data','\\text{short: quick},\\ \\text{long: calm}','react','window']]]],
mistakes:['Retraining on broken data.','Trusting a PSI from 50 rows.','Reading a tiny p-value as a large change.','Comparing each day only with the day before.','Watching only inputs and overlooking concept drift.','Going back to an older model although the world has moved.'],
map:['Drift',[
 ['l','What moves','move',[['why models age','why'],['three kinds','three']]],
 ['l','PSI','psi',[['formula','formula'],['enough rows','size']]],
 ['l','Tests','tests',[['KS','ks'],['tiny but significant','tiny'],['many features','many']]],
 ['r','Early signs','signs',[['late labels','late'],['does it hurt?','harm']]],
 ['r','Reaction','react',[['order of steps','steps'],['window','window'],['when to retrain','when']]],
 ['r','Real cases','cases',[['Instacart','instacart'],['Google Flu Trends','flu'],['sepsis alarms','sepsis'],['interview answers','asked']]]]]};
