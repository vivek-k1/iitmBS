const mem={
 names:'Ask what a tool is for, then the name follows.',
 scenes:'Does it remove the cause, in the time there is, with what is there?',
 thread:'Fix it, compute it, try it, test it, release it, watch it, renew it.',
 patterns:'Label, small first, way back, reference, number of cases, largest part.',
 which:'Take the simplest thing that is good enough.',
 pairs:'Name the one difference.',
 commands:'First the pointer, then the data. First build, then run.',
 design:'Begin with the decision, not with the model.',
 stories:'What happened, why, and what I do differently.'};
const s=(c,i)=>c+':'+i,g=(c,k)=>require('./'+c+'.sheet.js').mem[k];
module.exports={mem,
sheet:[['Data and features',[
 ['Model','what it depends on','\\text{code}+\\text{data}+\\text{settings}',g('dvc','why'),s('dvc','worse')],
 ['Point-in-time join','training data','t-\\text{TTL}\\le\\text{timestamp}\\le t',g('features','pit'),s('features','idea')],
 ['PSI','size of a shift','\\sum(p_i-q_i)\\ln\\tfrac{p_i}{q_i}',g('drift','psi'),s('drift','formula')],
 ['KS test','shift without groups','\\max_x|F_{\\text{old}}-F_{\\text{new}}|',g('drift','tests'),s('drift','ks')]]],
 ['Trying and testing',[
 ['Scatter of a share','gate, groups, best of many','\\sqrt{p(1-p)/n}',g('ci','gate'),s('revision','chance')],
 ['At least one false alarm','many tests','1-(1-\\alpha)^n',"One minus the chance that all stay green.",s('drift','many')]]],
 ['Serving',[
 ['Requests under way','how many copies','L=\\lambda\\,W',g('optimisation','queue'),s('optimisation','little')],
 ['Autoscaler','traffic changes','\\lceil n\\cdot u/u^*\\rceil',g('k8s','hpa'),s('k8s','hpa')],
 ['Many parts','one slow service','1-(1-p)^n',g('monitoring','tail'),s('monitoring','fanout')],
 ['Gain of a repair','before you begin','t\\,\\big((1-p)+p/s\\big)',g('optimisation','measure'),s('optimisation','guess')],
 ['Error budget','release or repair?','(1-\\text{goal})\\times\\text{requests}',"What the goal allows to go wrong.",s('monitoring','slo')]]],
 ['Trust',[
 ['Equal opportunity','missed chances','P(\\hat Y=1\\mid Y=1)\\ \\text{equal}',"Whoever deserves a yes gets it equally often.",s('fairness','three')],
 ['SHAP','reasons for one case','f(x)=\\phi_0+\\textstyle\\sum_i\\phi_i',g('explain','shap'),s('explain','sum')],
 ['Differential privacy','published counts','\\text{noise scale}=1/\\varepsilon',g('beyond','secret'),s('beyond','dp')]]],
 ['Language models',[
 ['LoRA','small addition','r(d_{\\text{in}}+d_{\\text{out}})',"Two narrow tables instead of one large one.",s('llm-build','lora')],
 ['Saving interval','long training','\\sqrt{2CM}',g('llm-build','compute'),s('llm-build','ckpt')],
 ['The bill','every month','n\\,(t_{\\text{in}}p_{\\text{in}}+t_{\\text{out}}p_{\\text{out}})',g('llm-prod','cost'),s('llm-prod','bill')]]],
 ['Orders to know',[
 ['Incident','something is broken','\\text{go back}\\to\\text{examine}\\to\\text{prevent}',g('monitoring','order'),s('monitoring','order')],
 ['Drift alarm','before retraining','\\text{broken?}\\to\\text{harmful?}\\to\\text{lasting?}',g('drift','react'),s('drift','steps')],
 ['Leaked key','a secret in Git','\\text{revoke}\\to\\text{check logs}\\to\\text{clean}',g('git','secret'),s('git','leaked')]]]],
mistakes:['Beginning with the model and not with the decision.','Retraining before the cause is known.','Believing a number without its number of cases.','Releasing to everybody at once.','Having a way back that nobody has ever tried.','Writing the same feature twice.'],
map:['The whole course',[
 ['l','Data','data:sources',[['kinds of sources','data:types'],['versions','dvc:pointer'],['features','features:feast'],['drift','drift:move']]],
 ['l','Building','ci:idea',[['Git','git:areas'],['tests','ci:three'],['experiments','lifecycle:tracking'],['tuning','tuning:grid']]],
 ['l','Serving','serving:modes',[['Docker','serving:docker'],['Kubernetes','k8s:objects'],['release','k8s:release'],['faster','optimisation:smaller']]],
 ['r','Watching','monitoring:pillars',[['percentiles','monitoring:four'],['traces','monitoring:which'],['silent errors','monitoring:models']]],
 ['r','Trust','security:attacks',[['attacks','security:list'],['fairness','fairness:measure'],['law','fairness:law'],['reasons','explain:shap']]],
 ['r','LLMs and more','llm-build:stages',[['fine-tuning','llm-build:finetune'],['serving','llm-prod:serving'],['protection','llm-prod:safe'],['private learning','beyond:fed']]]]]};
