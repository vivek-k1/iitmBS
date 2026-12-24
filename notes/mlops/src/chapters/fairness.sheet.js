const mem={
 bias:'Collected, labelled, trained, used: bias gets in at every door.',
 measure:'Equal yes, equal hits, or equal hits and false alarms.',
 repair:'Delete the column and the proxy stays.',
 govern:'Fair, private, transparent, and somebody answers for it.',
 law:'Data laws ask for the purpose, the AI Act asks for the danger.',
 cases:'Ask what the label really measures.'};
module.exports={mem,
sheet:[['Measures',[
 ['Demographic parity','labels are doubtful','P(\\hat Y=1\\mid A)\\ \\text{equal}','measure','three'],
 ['Equal opportunity','a missed chance is the harm','P(\\hat Y=1\\mid Y=1,A)\\ \\text{equal}','measure','three'],
 ['Equalised odds','both errors count','\\text{equal hits and equal false alarms}','measure','three'],
 ['Predictive parity','base rates can differ','\\text{PPV}=P(Y=1\\mid\\hat Y=1,A)','measure','conflict']]],
 ['Repair',[
 ['Proxy test','after deleting a column','\\text{other columns}\\to\\text{deleted column?}','repair','proxy'],
 ['Where to act','after the cause is known','\\text{data}\\to\\text{training}\\to\\text{decision}','repair','three-places'],
 ['Small group','before every judgement','\\text{number of cases next to the rate}','repair','few']]],
 ['Rules',[
 ['Highest GDPR fine','European users','\\max(20\\ \\text{million},\\ 4\\%\\ \\text{turnover})','law','gdpr'],
 ['GDPR breach notification','risk exception and high-risk communication apply','\\text{without undue delay, 72 h where feasible}','law','gdpr'],
 ['AI Act','depends on the use','\\text{forbidden, high, limited, minimal}','law','aiact']]]],
mistakes:['Checking only the total accuracy.','Believing that a deleted column makes a model fair.','Judging a group with twelve rows.','Choosing the measure that happens to look good.','Taking a convenient stand-in as the target.','Never looking at the rejected.'],
map:['Fairness and rules',[
 ['l','Where bias comes from','bias',[['learned from the past','what'],['eight kinds','eight']]],
 ['l','Measuring','measure',[['count per group','table'],['three definitions','three'],['the conflict','conflict']]],
 ['l','Repairing','repair',[['proxies','proxy'],['three places','three-places'],['small groups','few']]],
 ['r','Governance','govern',[['four pillars','pillars'],['model card','card'],['people in the loop','human']]],
 ['r','The law','law',[['GDPR and DPDP','gdpr'],['AI Act','aiact']]],
 ['r','Real cases','cases',[['Amazon','amazon'],['health costs','health'],['COMPAS','compas'],['the Netherlands','dutch'],['interview answers','asked']]]]]};
