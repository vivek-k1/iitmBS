const mem={
 why:'Read it directly, or let a second tool describe it.',
 shap:'All orders, average gain, and the sum is right.',
 lime:'Go close, make copies, draw a straight line.',
 trust:'It explains the model, not the world.',
 cases:'Ask what the model really looks at.'};
module.exports={mem,
sheet:[['Kinds',[
 ['Local','one case','\\text{why this answer?}','why','words'],
 ['Global','the whole model','\\text{mean}\\,|\\phi_i|','shap','global'],
 ['Counterfactual','a person wants to act','\\text{smallest change that turns the answer}','trust','audience']]],
 ['Methods',[
 ['Linear model','readable from the start','w_i(x_i-\\bar x_i)','glass','simple'],
 ['SHAP','exact sum, trees','f(x)=\\phi_0+\\textstyle\\sum_i\\phi_i','shap','sum'],
 ['Shapley value','share of one feature','\\text{average gain over all orders}','shap','game'],
 ['LIME','quick look at one case','\\text{copies}\\to\\text{weights}\\to\\text{line}','lime','idea']]],
 ['Checks',[
 ['Stability','before you show it','\\text{same result in several runs?}','lime','limits'],
 ['Trap','surprising favourite feature','\\text{test where the trap is missing}','trust','wrong'],
 ['Cause','somebody wants to act on it','\\text{explanation}\\neq\\text{cause}','trust','cause']]]],
mistakes:['Reading a part as a fixed weight.','Taking an explanation for a cause.','Showing a single LIME run as the truth.','Averaging SHAP values without absolute values.','Overlooking that related features share the credit.','Explaining a black box although a small tree would do.'],
map:['Explaining models',[
 ['l','Why','why',[['four reasons','reasons'],['two pairs of words','words']]],
 ['l','Readable models','glass',[['trees and sums','simple'],['simple first','first-simple']]],
 ['l','SHAP','shap',[['the game','game'],['the sum','sum'],['whole model','global'],['the price','cost']]],
 ['r','LIME','lime',[['idea','idea'],['limits','limits'],['comparison','compare']]],
 ['r','Limits','trust',[['no causes','cause'],['wrong reasons','wrong'],['for whom?','audience']]],
 ['r','Real cases','cases',[['pneumonia','asthma'],['X-rays','xray'],['the phone contract','credit'],['interview answers','asked']]]]]};
