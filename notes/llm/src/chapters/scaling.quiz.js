const S=require('./scaling.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const e=x=>{const k=Math.floor(Math.log10(x)+1e-9),m=+(x/10**k).toPrecision(3);return m===1?`10^{${k}}`:`${m}\\cdot10^{${k}}`};
group('Compute');
num('The loss of a model','kaplan',[[1e8,1e8],[1e9,1e10],[1e10,1e10]],(N,D)=>{const a=(8.8e13/N)**.8,b=5.4e13/D;return{
 q:`<p>$L=\\left[(N_c/N)^{0.8}+D_c/D\\right]^{0.095}$ with $N_c=8.8\\cdot10^{13}$ and $D_c=5.4\\cdot10^{13}$. What is the loss for $N=${e(N)}$ and $D=${e(D)}$?</p>`,a:S.scK(N,D),tol:.011,
 w:[[a**.095,'The text term is missing.'],[b**.095,'The model term is missing.'],[(8.8e13/N+b)**.095,'The first term needs the power 0.8.']],
 h:'Compute both terms, add them, then take the power 0.095.',s:`<p>Model term ${Math.round(a)}, text term ${Math.round(b)}. Together ${Math.round(a+b)}, and to the power 0.095 this is ${r(S.scK(N,D),3)}.</p>`}});
num('Computing time','six',[[7e9,1e12],[1.3e10,1e12],[8e9,1.5e13]],(N,D)=>({
 q:`<p>A model with ${N/1e9} billion weights reads ${D/1e9} billion tokens. How many times $10^{22}$ operations is that?</p>`,a:6*N*D/1e22,tol:.06,
 w:[[2*N*D/1e22,'That is only the way forwards.'],[N*D/1e22,'The factor 6 is missing.']],
 h:'Six times weights times tokens.',s:`<p>$6\\cdot${e(N)}\\cdot${e(D)}=${r(6*N*D/1e22)}\\cdot10^{22}$.</p>`}));
num('From budget to size','rule',[[3e22],[4.8e23],[1.08e23]],C=>{const N=Math.sqrt(C/120);return{
 q:`<p>You have $${e(C)}$ operations and want 20 tokens for each weight. How many billion weights?</p>`,a:N/1e9,tol:.11,
 w:[[Math.sqrt(C/6)/1e9,'With 20 tokens for each weight, 120 stands below the fraction line.'],[20*N/1e9,'That is the number of tokens.']],
 h:'Six times twenty is 120.',s:`<p>$\\sqrt{C/120}$ gives $${e(N)}$, so ${r(N/1e9,1)} billion.</p>`}});
group('Understand');
mcq('The shape','law','A model gets 10 times larger, and the loss falls from 3.00 to 2.52. What does the law expect for the next factor of 10?',[
 ['2.12',1,'Right. Again times 0.84.'],['2.04',0,'You subtracted 0.48 again. The factor stays the same, not the difference.'],['2.52, nothing more happens',0,'The line goes on.'],['0.252',0,'The loss does not become ten times smaller.']],
 'What stays the same from step to step?','In absolute numbers, each step brings less.');
mcq('Same steps, different text','limits','Two equal models are trained for the same number of steps, each reading 270 million tokens. A has 1 million different tokens, B has 1 billion. What do you expect?',[
 ['A has the lower loss in training, B on new text',1,'Right. A memorises, B learns.'],['A is better in both',0,'On new text, memorising does not help.'],['B is better in both',0,'On the text it has read 270 times, A is better.'],['Both are the same',0,'The number of steps is, the text is not.']],
 'How often does A read each token?','The scaling law speaks only about the loss on new text.');
multiq('Limits of the law','limits','Which statements are correct?',[
 ['It predicts the loss on new text of the same kind',1],['Outside the measured range it is a guess',1],['It promises the same loss on medical texts if you train on novels',0],['It predicts the loss on the training text',0],['It says exactly when a model learns to add',0]],
 'What was measured?','The loss is an average. Single abilities can behave quite differently.');
mcq('Twice the size','equal','You make a model three times as large. What must you do with the text to stay at the best point?',[
 ['Three times as much',1,'Right. Both in the same proportion.'],['Leave it the same',0,'That was the mistake of the early large models.'],['Nine times as much',0,'Then the computing time would grow 27 times.'],['A third',0,'Larger models need more, not less.']],
 'What was the finding of the study with 400 models?','The computing time then grows nine times.');
mcq('A jump in the plot','jumps','A plot shows: small models solve 0 per cent of the tasks, large ones 60 per cent. What do you check first?',[
 ['Whether the score only counts completely correct answers',1,'Right. Then a steady gain in each step can look like a jump.'],['Whether the axis is wrong',0,'Possible, but the way of counting is the more likely reason.'],['Nothing, large models simply awake',0,'First look for a simple explanation.'],['Whether the small models were trained at all',0,'Their loss would show that.']],
 'What happens with a product of many probabilities?','A measure that gives points for parts often shows a smooth curve.');
mcq('Better text','walls','Two teams have the same budget. One uses carefully cleaned text. What happens to its line in the plot?',[
 ['It lies lower along its whole length',1,'Right. The same budget brings a lower loss.'],['It becomes steeper by itself',0,'The slope hardly depends on it.'],['It ends earlier',0,'Only if the cleaning leaves too little text.'],['Nothing changes',0,'Quality matters a lot.']],
 'What do the two models have in common, and what not?','But compare both on the same new text.');
group('Real situations');
mcq('A formula from the internet','mismatch','You find a formula for the loss in a well-known paper. The paper also says that the best model has 20 tokens for each weight. What do you do before using it?',[
 ['Insert numbers and check whether the formula gives the same rule',1,'Right. It takes five minutes and has uncovered a real mistake.'],['Use it. The paper is cited thousands of times',0,'That was true of the wrong formula as well.'],['Look for a paper with more citations',0,'It would probably contain the same formula.'],['Measure everything yourself',0,'Usually too expensive, and not necessary.']],
 'What can you test without any training?','Many cited it, few computed with it.');
mcq('Used a million times','llama','Your assistant for a bank will answer millions of questions a day. Two models are equally good: one with 30 billion weights at the best point of training, one with 12 billion that needs twice the training. Which one?',[
 ['The one with 12 billion',1,'Right. Each answer costs less than half, every day.'],['The one with 30 billion, its training was cheaper',0,'Training is paid once, use every day.'],['Whichever is newer',0,'That says nothing about cost.'],['Both together',0,'Then you pay twice.']],
 'Which part of the cost grows with the number of users?','If the model were used only once for a study, the answer would be the other way round.');
mcq('More labels?','walls','Error of a classifier: 20 per cent with 1000 examples, 14 with 2000, 9.8 with 4000. Somebody offers 4000 more labels. What do you expect?',[
 ['About 6.9 per cent, if the line goes on',1,'Right. Each doubling multiplies the error by 0.7.'],['5.6 per cent',0,'You subtracted. The factor stays the same.'],['No change',0,'Nothing suggests that the end is reached.'],['0 per cent',0,'The error never reaches zero this way.']],
 'By which factor does the error fall from step to step?','Write the prediction down before the labels arrive, then compare.');
mcq('Twice the text, same money','equal','A colleague wants to feed a finished plan with twice as much text, without more computing time. What must give way?',[
 ['The model must have half as many weights',1,'Right. Weights times tokens stays the same.'],['Nothing',0,'More tokens mean more operations.'],['The learning rate',0,'It does not change the amount of computing.'],['The vocabulary',0,'It hardly matters here.']],
 'C = 6ND.','Whether this is better depends on which side of the lowest point you are.');
nm('factor',[[3.2,.076],[2.8,.095],[4,.076]],(L,a)=>({
 q:`<p>The loss is ${r(L)}. The exponent is ${a}. What is the loss after ten times as much?</p>`,a:L*10**-a,tol:.006,
 w:[[L-a,'The exponent belongs to the power of ten.'],[L/10,'The loss falls much more slowly.'],[L*10**a,'The loss falls, it does not rise.']],h:'Multiply by $10^{-\\text{exponent}}$.',s:`<p>$${r(L)}\\cdot10^{-${a}}=${r(L*10**-a)}$.</p>`}));
nm('kaplan',[[1e10,1e9],[1e9,1e8],[1e8,1e9]],(N,D)=>{const a=(8.8e13/N)**.8,b=5.4e13/D;return{
 q:`<p>$N=${e(N)}$ weights and $D=${e(D)}$ tokens. How large is the model term $(8.8\\cdot10^{13}/N)^{0.8}$ in per cent of the sum of both terms?</p>`,a:100*a/(a+b),tol:.6,
 w:[[100*b/(a+b),'That is the share of the text.'],[100*a/b,'Divide by the sum.']],h:'The text term is $5.4\\cdot10^{13}/D$.',s:`<p>Model ${Math.round(a)}, text ${Math.round(b)}. The share is ${r(100*a/(a+b),1)} per cent, so the ${a>b?'model':'text'} is the stronger brake.</p>`}});
mc('memorise','A tiny data set is read 1000 times. The loss in training is nearly 0. What does the scaling law say about it?',[
 ['Nothing. It describes the loss on new text',1,'Right. And that one will be high.'],['That the model is excellent',0,'It has memorised.'],['That the model is too small',0,'It was large enough to memorise everything.']],
 'Which loss does the law mean?','This is why every project keeps some text away from training.');
nm('flops',[[7e10,1.4e12],[7e9,2e12],[1.75e11,3e11]],(N,D)=>({
 q:`<p>${N/1e9} billion weights, ${D/1e9} billion tokens. How many times $10^{23}$ operations does training need?</p>`,a:6*N*D/1e23,tol:.06,
 w:[[N*D/1e23,'Six operations for each weight and token.'],[2*N*D/1e23,'The way back is missing.']],h:'$6ND$',s:`<p>$6\\cdot${e(N)}\\cdot${e(D)}=${r(6*N*D/1e23)}\\cdot10^{23}$.</p>`}));
nm('four',[[9],[16],[25]],k=>({
 q:`<p>You get ${k} times the computing time and split it in the best way. By which factor does the text grow?</p>`,a:Math.sqrt(k),tol:.01,
 w:[[k,'Then nothing would be left for the size.'],[k/2,'The factors are multiplied, so take the root.']],h:'Weights times tokens must grow by this factor, both equally.',s:`<p>$\\sqrt{${k}}=${Math.sqrt(k)}$, and the model grows by the same factor.</p>`}));
nm('size',[[1.2e24],[7.5e22],[1.92e22]],C=>({
 q:`<p>The budget is $${e(C)}$ operations. How many billion weights, with 20 tokens for each?</p>`,a:Math.sqrt(C/120)/1e9,tol:.11,
 w:[[Math.sqrt(C/6)/1e9,'Do not forget the 20 tokens.'],[C/120/1e9,'Take the root.']],h:'Root of C/120.',s:`<p>$C/120=${e(C/120)}$. The root is $${e(Math.sqrt(C/120))}$, so ${r(Math.sqrt(C/120)/1e9,1)} billion.</p>`}));
nm('digits',[[.8,4],[.9,8],[.7,3]],(p,n)=>({
 q:`<p>Each of ${n} digits is right with probability ${r(p)}, independently of the others. How often is the whole number right?</p>`,a:p**n,tol:.006,
 w:[[p,'All of them must be right.'],[p/n,'Multiply the probabilities.'],[p*n,'Raise to a power instead of multiplying by the number.']],h:'Product of all.',s:`<p>$${r(p)}^{${n}}=${r(p**n,3)}$.</p>`}));
mc('goal','A small model has read 1000 tokens for each weight. Which statement is fair?',[
 ['That is far beyond the best point for training, but sensible if it is used a lot',1,'Right. The goal decides.'],['A beginner\'s mistake',0,'Not with many users.'],['It has certainly memorised everything',0,'Not if the text was hardly repeated.']],
 'Which costs does the rule of 20 contain?','Always ask what was minimised before you apply a rule.');
mc('first','"How large should our model be?" Which beginning is strongest?',[
 ['"That depends on three things: the budget for training, the good text we have, and how often it will be used. May I ask about the use first?"',1,'Right. The use can turn the answer around.'],['"As large as possible."',0,'Then text or money will be missing.'],['"70 billion, like Chinchilla."',0,'That fitted another budget.'],['"Twenty tokens for each weight."',0,'A ratio is not yet a size, and use is missing.']],
 'What does the answer depend on?','Often the best size is that of a finished model that is good enough.');
};
