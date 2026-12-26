const m=s=>require('./'+s+'.sheet.js').mem;
module.exports={mem:{chain4:'Problems, cause, question, concept, learning: each one hands on the next.',whole:'No idea without a cause, no concept without a price, no test without "we were wrong if".',own:'First write, then compare.',mix:'What is possible, what is shown; what is built, what is used.'},
sheet:[['Understand',[
 ['Everyday things','four questions','=can I? where? which? did it?',m('things').words,'things:afford'],
 ['Interview','last time, not next time','=open, neutral, wait',m('observe').ask,'observe:open2'],
 ['Persona','many real ones in one','=goal, today, obstacle',m('persona').person,'persona:what'],
 ['Journey','steps above, faces below','=repair the lowest point first',m('journey').build,'journey:build']]],
['Analyze',[
 ['Cause','why, and backwards','=therefore … therefore …',m('whys').chain,'whys:chain'],
 ['ENV','the conflict','=element, variable, two values',m('conflict').env,'conflict:three3'],
 ['How might we','from cause to idea','=whom and what fixed, how open',m('hmw').width,'hmw:width']]],
['Solve',[
 ['Ideas','first alone','=many, silently, no judgement',m('ideas').silent,'ideas:silent'],
 ['Separate','two opposite values','=in space, in time, by condition, whole and part',m('triz').separate,'triz:separate'],
 ['Concept','one leads','=benefit and price',m('concept').tradeoff,'concept:give']]],
['Test and go on',[
 ['Prototype','a question','=we were wrong if …',m('prototype').ask3,'prototype:ask3'],
 ['Test','five, repair, five others','=be silent, watch',m('testing').many,'testing:five'],
 ['Number','goal and guard rail','\\frac{p_B-p_A}{p_A}',m('data').metric,'data:good2'],
 ['Three lenses','before you build','=wanted, possible, viable',m('business').lenses,'business:dfv']]]],
mistakes:['Jumping from the persona to the app.','Naming a symptom as the cause.','Hiding the solution in the question.','Presenting a concept without a price.','Measuring that it runs instead of whether it helps.'],
map:['Design thinking',[['l','Empathize','chain4',[['interview','observe:open2'],['persona','persona:what'],['journey','journey:build']]],['l','Analyze','whole',[['why','whys:chain'],['conflict','conflict:three3'],['how might we','hmw:question']]],['r','Solve','whole',[['ideas','ideas:silent'],['TRIZ','triz:list'],['concept','concept:lead']]],['r','Test','whole',[['prototype','prototype:kinds'],['with users','testing:aloud'],['next round','iterate:object']]],['r','Make it happen','mix',[['project','project:critical'],['people','market:aarrr'],['business','business:breakeven'],['limits','limits:other']]]]]};
