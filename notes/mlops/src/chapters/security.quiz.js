module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{

group('Compute');
num('Limit against copying','less',[[100,50000],[1000,200000],[20,30000]],(l,n)=>({
 q:`<p>An attacker needs ${n} questions to copy a model. You allow ${l} questions a day for each account. How many days does he need with one account?</p>`,a:n/l,
 w:[[l/n,'Turn the fraction round.'],[n*l,'Divide, do not multiply.']],
 h:'Questions needed divided by questions per day.',s:`<p>$${n}/${l}=${n/l}$ days. With 100 accounts it would take ${r(n/l/100,2)}. So also watch for many new accounts with similar questions.</p>`}));
num('Many small changes','small',[[64,.1,.4],[784,.02,.3],[100,.05,.5]],(n,e,w)=>({
 q:`<p>A linear model has ${n} inputs, and each weight has the size ${r(w)}, some positive and some negative. An attacker changes each input by ${r(e)} in the worst direction. By how much does the score change?</p>`,a:n*e*w,
 w:[[e*w,'That is the effect of a single input.'],[Math.sqrt(n)*e*w,'That is the typical size for random directions.']],
 h:'All effects have the same sign.',s:`<p>$${n}\\times${r(e)}\\times${r(w)}=${r(n*e*w)}$. With random directions, the typical change would be only $\\sqrt{${n}}\\times${r(e)}\\times${r(w)}\\approx${r(Math.sqrt(n)*e*w)}$. The more inputs, the greater the advantage of the attacker.</p>`}));

group('Understand');
multiq('Correct descriptions','list','Which descriptions are correct?',[
 ['Finding out whether the data of a certain patient was used for training: membership inference',1],['Making a model read a red light as orange: evasion',1],['Rebuilding facial features that lead to a match: model inversion',1],['Cloning a model through its API: man in the middle',0],['Feeding false examples into the training: enrichment',0]],
 'Are the names in the last two right?','Cloning through questions is model stealing. False examples in the training are poisoning. The first three match.');
mcq('Damage by poisoning','two','What is the typical effect of poisoned training data?',[
 ['The model gets worse on clean data, or it fails for certain inputs',1,'Right. The aimed kind is hard to see in the average.'],
 ['The server becomes slower',0,'The speed does not depend on the labels.'],
 ['The training always stops with an error',0,'False labels are valid labels for the program.'],
 ['The weights are encrypted',0,'That is a different kind of attack, on the computer.']],
 'What does the model learn from false examples?','It learns what the data says. Random errors lower the general quality, aimed ones only a certain spot.');
multiq('Finding poison','signs','What helps to discover poisoned data?',[
 ['Looking for unusual rows within each class',1],['Testing on a clean test set that nobody else can change',1],['Comparing the share of labels per source with last month',1],['Adding more data from the same source',0],['Looking only at the accuracy on the training data',0]],
 'Which checks use something that the attacker cannot influence?','A clean test set and comparisons with earlier data are independent of the new rows. The model can fit poisoned training data perfectly.');
mcq('Against evasion','defend','You add slightly changed images with their right labels to the training. What is this called, and what is it for?',[
 ['Adversarial training. It makes the model less sensitive to small aimed changes',1,'Right. It works like a vaccination.'],
 ['Poisoning. It harms the model',0,'The labels are right, so the model learns something useful.'],
 ['Quantisation. It makes the model smaller',0,'The number of bits does not change.'],
 ['Membership inference. It finds training rows',0,'Nothing is examined here.']],
 'What does the model learn from these images?','It sees attacked examples in advance. This often costs a little accuracy on normal images.');
mcq('Two safety checks','api','A user has logged in correctly and now calls an address that is only for administrators. Which check is missing?',[
 ['Authorisation: what may this role do?',1,'Right. Knowing who somebody is does not say what he may do.'],
 ['Authentication: who is this?',0,'He has already proved that.'],
 ['Encryption of the connection',0,'It protects against listening, not against too many rights.'],
 ['Rate limiting',0,'A single call is within every limit.']],
 'Two questions: who, and may he?','First comes the identity, then the role. A service without the second check trusts every user with everything.');
multiq('Hardening an endpoint','api','Which measures protect a public model endpoint?',[
 ['A limit of requests per caller',1],['Checking the inputs',1],['A login with short-lived tokens',1],['Detailed error messages with the names of the layers',0],['A new, unusual port instead of a login',0]],
 'What helps an attacker?','Error messages with internals are a gift. An unusual port is found by a simple scan.');
mcq('Protecting the model file','files','How do you make sure that the model you load is exactly the one that was approved?',[
 ['Compare its signature or hash with the stored one',1,'Right. Every changed bit is noticed.'],
 ['Look at its file name',0,'Anybody can give a file this name.'],
 ['Check its size',0,'A changed file can have the same size.'],
 ['Load it and look at whether it works',0,'Loading can already run foreign code.']],
 'Which property changes with every single bit?','A hash shows any change. A signature also proves who released the file.');

group('Real situations');
mcq('Slightly restless','signs','After a refresh of the data the validation accuracy is as before, but the validation loss jumps up and down between the epochs. What do you suspect first?',[
 ['False labels in the new data',1,'Right. The model is very certain and wrong for some rows.'],
 ['A stolen model',0,'Theft does not change the training.'],
 ['Too little memory',0,'Then the training would stop.'],
 ['An attack on the API',0,'The model is not in use yet.']],
 'What does the loss see that the accuracy does not?','The loss punishes confident errors strongly. Compare the new rows with the old ones, source by source.');
mcq('A key was leaked','steal','An API key of a customer was published by mistake. In one night, a million questions arrive with it. What is probably happening?',[
 ['Somebody is copying the model through mass questions',1,'Right. Block the key, and compare the pattern of the questions.'],
 ['The customer is especially interested',0,'A million in one night is not normal use.'],
 ['The training data is being poisoned',0,'Questions do not change a finished model, as long as it does not learn from them.'],
 ['The model has drifted',0,'Drift changes inputs slowly and does not multiply their number.']],
 'What is somebody doing who wants many answers and no particular one?','Make the key invalid first. A limit per key would have stopped it after a short time.');
multiq('Security risks for the head of data','seven','The new head of data asks you for the largest security topics around your models. What do you name?',[
 ['Unknown origin of data makes poisoning possible',1],['Models should be stored encrypted in a registry with few access rights',1],['The service must be protected against probing questions and leaks',1],['Each team should copy data past the central storage to be faster',0],['Automatic new training solves security problems',0]],
 'Which points lower a risk, and which create one?','Copies past the central storage lose the origin and the access control. Automatic training on poisoned data only spreads the poison faster.');
mcq('The angry colleague','threat','An employee with the right to change labels leaves the company after an argument. What should have been in place?',[
 ['Few rights to write, a record of every change, and withdrawal of access on the last day',1,'Right. Then you can see his changes and undo them.'],
 ['A more accurate model',0,'It would learn false labels just as well.'],
 ['A faster graphics card',0,'Then it would learn them faster.'],
 ['Nothing, attacks always come from outside',0,'People inside have the easiest way.']],
 'Who already has the key?','Threat planning also looks inside. A history of the labels makes it possible to go back to the state before.');

// ---- in the text
mc('direction','Why does an aimed change harm a model so much more than a random one of the same size?',[
 ['All small effects have the same sign and add up',1,'Right. With random changes most of them cancel each other.'],
 ['It changes more pixels',0,'Both change all pixels equally strongly.'],
 ['The model recognises that it is attacked',0,'It notices nothing at all.'],
 ['Random changes are always corrected by the camera',0,'No camera is involved here.']],
 'What happens to a hundred small pushes in the same direction?','A hundred small effects of the same sign are a large one. This is why models with many inputs, such as images, are especially easy to fool.');
nm('rows',[[400000000,.01],[1000000,.1],[50000,2]],(n,p)=>({
 q:`<p>A training set has ${n} examples. An attacker controls ${r(p)} per cent of them. How many examples is that?</p>`,a:n*p/100,tol:.6,
 w:[[n*p,'Divide by 100, because it is a percentage.'],[n*(1-p/100),'These are the clean ones.']],
 h:'Per cent means divided by 100.',s:`<p>$${n}\\times${r(p/100,5)}=${r(n*p/100)}$. A tiny share of a huge set is still a large number, and if all of them aim at the same rare word or picture, they can decide what the model learns about it.</p>`}));
nm('price',[[20000,.002],[200000,.001],[5000,.05]],(n,p)=>({
 q:`<p>Building a model cost 300000 euros. A competitor can copy it with ${n} questions at ${p} euros each. What does the copy cost him in euros?</p>`,a:n*p,
 w:[[n/p,'Multiply the number of questions by the price.'],[300000,'He does not have to pay for your work.']],
 h:'Questions times price.',s:`<p>$${n}\\times${p}=${r(n*p)}$ euros. That is ${r(300000/(n*p),0)} times less than the original. Limits, coarse answers and alarms make this way longer and more conspicuous.</p>`}));
mc('door','A data scientist puts a model directly on the internet. There is no login, no limit, and errors show the shapes of the layers. What is the most urgent repair?',[
 ['Login and a limit per caller, and error messages without internals',1,'Right. These three gaps make all other attacks easy.'],
 ['Adversarial training',0,'Useful later. At the moment everybody can use the model freely.'],
 ['A second copy for more speed',0,'Then the attacker gets his answers faster.'],
 ['A watermark',0,'It proves a theft afterwards, but does not prevent it.']],
 'Which attack needs the least effort?','An open door comes before clever methods. After that follow roles, monitoring and coarser answers.');
mc('planning','"If the share of approvals changes by more than 5 points in an hour, we stop the model, use the old rules and call the person on duty." What is this?',[
 ['A part of scenario planning: a prepared answer',1,'Right. It says who does what, and when.'],
 ['Threat modelling',0,'That lists what could happen, not yet the reaction.'],
 ['Differential privacy',0,'That protects single persons in the training data.'],
 ['Model inversion',0,'That is an attack.']],
 'Is it about the danger or about the reaction?','Threat planning finds the dangers. Scenario planning prepares and practises the reaction with clear conditions.');
mc('hash','A dataset is a list of web addresses. How do you notice that a picture behind an address was exchanged?',[
 ['Store a hash of each picture and compare it at each download',1,'Right. A changed picture has a different hash.'],
 ['Check whether the address still answers',0,'A bought domain answers perfectly.'],
 ['Look at the first ten pictures',0,'With millions of pictures you would see nothing.'],
 ['Download faster',0,'The content can already have been changed.']],
 'What depends on the content and not on the address?','The hash was computed when the list was made. If the content is different today, the picture is left out.');
mc('first','An interviewer asks: "How do you secure a machine learning system?" Which answer is strongest?',[
 ['"First the ordinary doors: login, roles, limits, no secrets in code. Then the special ones: origin and checks of data, a clean test set, signed models, coarse answers, and a plan for the bad day."',1,'Right. It has an order and covers both worlds.'],
 ['"With a firewall."',0,'Poisoned data and paid questions pass every firewall.'],
 ['"We keep the model secret, so nobody can attack it."',0,'An attacker needs only its answers.'],
 ['"The security team takes care of that."',0,'They usually know nothing about labels and drift.']],
 'Which answer covers the data as well as the server?','The strong answer begins with the most common mistakes and then adds what is special about models.');
};
