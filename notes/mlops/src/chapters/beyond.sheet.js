const mem={
 fed:'The model travels, the data stays, the average returns.',
 secret:'Masks hide the message, noise hides the person.',
 edge:'Small, signed, in stages, and with a way back.',
 clouds:'Containers and open formats keep the door open.',
 truth:'Clear rules, several heads, and the difficult cases first.',
 future:'The easier the building, the more important the checking.',
 cases:'Ask what both copies have in common.'};
module.exports={mem,
sheet:[['Learning without collecting',[
 ['Federated averaging','data must stay where it is','w=\\textstyle\\sum_k n_kw_k\\,/\\sum_k n_k','fed','idea'],
 ['Secure aggregation','the server is curious','\\text{masks cancel in the sum}','secret','secagg'],
 ['Differential privacy','results are published','\\text{noise scale}=1/\\varepsilon','secret','dp'],
 ['Several questions','the same people','\\varepsilon=\\varepsilon_1+\\varepsilon_2+\\dots','secret','dp']]],
 ['Devices and clouds',[
 ['Still on the old model','after d days','(1-p)^d','edge','updates'],
 ['Update of devices','every new model','\\text{sign}\\to1\\%\\to10\\%\\to\\text{all}','edge','updates'],
 ['Portable','several clouds','\\text{container}+\\text{open formats}','clouds','portable']]],
 ['Labels',[
 ['Majority of three','difficult cases','p^3+3p^2(1-p)','truth','majority'],
 ['Active learning','little money for labels','\\text{most uncertain first}','truth','active']]]],
mistakes:['Believing that federated learning is private by itself.','Calling data without names anonymous.','Spending the privacy budget again for each question.','Sending an update to all devices at once.','Keeping all copies in the same account.','Testing only with the difficult cases chosen by the model.'],
map:['Wider view',[
 ['l','Federated learning','fed',[['four steps','idea'],['difficulties','hard']]],
 ['l','Keeping the secret','secret',[['only the sum','secagg'],['privacy budget','dp'],['locked calculation','crypto'],['names','names']]],
 ['l','On the device','edge',[['reasons','why'],['updates','updates'],['offline','offline']]],
 ['r','Several clouds','clouds',[['gain and price','multi'],['portable parts','portable']]],
 ['r','Labels and future','truth',[['labelling','labels'],['majority','majority'],['which first?','active'],['from rules to agents','software']]],
 ['r','Real cases','cases',[['Gboard','gboard'],['71 hospitals','tumour'],['census','census'],['UniSuper','unisuper'],['interview answers','asked']]]]]};
