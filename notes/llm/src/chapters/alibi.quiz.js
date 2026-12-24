const A=require('./alibi.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r,par})=>{
group('Compute');
num('A score with a penalty','rule',[[6,2,1.5,.25],[9,4,2,.125],[5,1,.8,.5]],(i,j,s,m)=>({
 q:`<p>Word ${i} asks word ${j}. The score without positions is ${s}, the slope of the head is $m=${m}$. What is the score with ALiBi?</p>`,a:s-m*(i-j),tol:.006,
 w:[[s+m*(i-j),'The penalty is subtracted. Distant words must lose.'],[s-m*j,'The distance counts, not the place of the key.'],[s*Math.exp(-m*(i-j)),'The penalty is subtracted from the score. The factor acts on the weight after the exponential.']],
 h:'First the distance, then times the slope.',s:`<p>Distance ${i-j}. $${s}-${m}\\cdot${i-j}=${r(s-m*(i-j),3)}$.</p>`}));
num('Two words after the softmax','factor',[[1,1,2,.5],[2,1,4,.25],[1,1.5,8,.125]],(a,b,d,m)=>{const x=Math.exp(a),y=Math.exp(b-m*d),p=y/(x+y);return{
 q:`<p>A word sees only two: itself with score ${a} and one at a distance of ${d} with score ${b}. The slope is ${m}. What weight does the distant word get?</p>`,a:p,tol:.006,
 w:[[Math.exp(b)/(Math.exp(a)+Math.exp(b)),'The penalty is missing.'],[1-p,'That is the weight of the word itself.']],
 h:'Subtract the penalty first, then apply the softmax.',s:`<p>Score of the distant word: $${b}-${m}\\cdot${d}=${r(b-m*d)}$. Weight: $e^{${r(b-m*d)}}$ divided by the sum with $e^{${a}}$ gives ${r(p,3)}.</p>`}});
num('Slope of a head','slopes',[[8,3],[16,4],[4,2],[8,6]],(n,k)=>({
 q:`<p>A layer has ${n} heads. What is the slope of head ${k}?</p>`,a:A.alSlope(k,n),tol:.0004,
 w:[[2**(-k),`That is right only for 8 heads.`],[-8*k/n,'That is the exponent. Take 2 to the power of it.'],[2**(8*k/n),'The exponent is negative.']],
 h:'Two to the power of minus 8k/n.',s:`<p>$2^{-8\\cdot${k}/${n}}=2^{${r(-8*k/n)}}=${r(A.alSlope(k,n),4)}$.</p>`}));
num('Cost of longer training','why',[[1000,4000],[512,2048],[2000,16000]],(a,b)=>({
 q:`<p>Instead of ${a} tokens, a text now has ${b}. By which factor do the attention scores of one text grow?</p>`,a:(b/a)**2,tol:.01,
 w:[[b/a,'Every token looks at every other one, so square it.']],h:'How many pairs are there?',s:`<p>$(${b}/${a})^2=${(b/a)**2}$.</p>`}));
group('Understand');
mcq('Same quality at 512','test','At the training length, all four methods have nearly the same perplexity. What does this say about longer texts?',[
 ['Nothing. It has to be measured there',1,'Right. The differences appear only beyond the training length.'],['All will be equally good there',0,'Look at the first demo again.'],['The one with the most weights will win',0,'The one without weights held out longest.'],['None will work',0,'ALiBi even improved.']],
 'What did the curves do after 512?','A test must cover the situation in which the model will be used.');
mcq('Doubling the slope','factor','You double all slopes. What happens?',[
 ['Every head looks less far',1,'Right. The weight falls faster with distance.'],['Every head looks further',0,'A steeper slope costs more for each step.'],['Only the scores of the word itself change',0,'Its distance is 0, so it pays nothing.'],['Nothing, the softmax cancels it',0,'Only a constant for all words would cancel.']],
 'What does one step away cost?','The factor for each step goes from e to the minus m to its square.');
multiq('What ALiBi needs','works','What is true for ALiBi?',[
 ['It has no learned numbers for positions',1],['It acts in every layer',1],['The slope differs between heads',1],['It adds a vector to every word',0],['It forbids words beyond a certain distance',0]],
 'Look at the list and at the formula.','It is a soft window. A high score can still win against a distance.');
mcq('Why several slopes?','slopes','What would be lost if all heads had the slope one half?',[
 ['Links over long distances',1,'Right. After 20 steps the factor is e to the minus 10.'],['The order of near words',0,'It would still be visible.'],['The causal mask',0,'It is independent of the slope.'],['Nothing, the heads are averaged anyway',0,'Each head has its own task.']],
 'What is the weight 20 steps away?','The flat heads keep the long view open.');
mcq('Remove positions later','leak','A colleague removes the sine and cosine vectors from a finished decoder to save time: "NoPE works well, there is a paper". What do you say?',[
 ['It works only if the model was trained without them',1,'Right. This one expects them in its input.'],['Fine, if the model is a decoder',0,'The paper trained from scratch.'],['Fine, for short texts',0,'The inputs are unfamiliar for every length.'],['It is impossible, the shapes do not fit',0,'The sum is just omitted. The code runs, and that is the trap.']],
 'What did the model learn to expect?','A method belongs to the training, not only to the use.');
mcq('Order in an encoder','leak','Can BERT do without a position encoding?',[
 ['No. Every word sees all others, so nothing distinguishes the places',1,'Right. Without a mask, no hint about the order remains.'],['Yes, as well as a decoder',0,'In a decoder, the mask helps.'],['Yes, because of the residual connections',0,'They carry content, not places.'],['No, because it has too few layers',0,'More layers would not change it.']],
 'How many words does the first one see, how many the last?','Swap two words, and the outputs are just swapped too.');
mcq('A context of 16000 with few weights','sidebyside','Which method needs the most learned numbers for a context of 16000 tokens?',[
 ['A learned table with one vector for each position',1,'Right. 16000 times the model width.'],['T5',0,'A few dozen for each head.'],['ALiBi',0,'None at all.'],['RoPE',0,'None at all.']],
 'Which one grows with the length?','With a width of 768 this makes about 12 million.');
mcq('What good perplexity shows','works','A model with ALiBi has a low perplexity on 16000 tokens. What does this prove?',[
 ['That it does not break down on long texts',1,'Right, and no more than that.'],['That it finds a fact on page 1',0,'Most tokens can be predicted from nearby words.'],['That it has understood the text',0,'That is not what is measured.'],['That RoPE would be worse at everything',0,'Falcon found otherwise for its tasks.']],
 'Which words help most in predicting the next one?','For distant facts you need a test of its own.');
group('Real situations');
mcq('Twenty contracts','middle','Your tool sends 20 contracts with a question to the model. Often it overlooks the right one, although it is there. What do you try first?',[
 ['Send only the few contracts that fit best, the best one first or last',1,'Right. Fewer distractions and a better place.'],['Buy a model with a longer context',0,'The contracts already fit in.'],['Raise the temperature',0,'It makes answers more random, not more attentive.'],['Send all of them twice',0,'It costs double and pushes much into the middle.']],
 'What did the test with 20 documents show?','Then measure whether it became better, with questions whose answers you know.');
mcq('Two papers disagree','twoteams','One paper says ALiBi is better, the other RoPE. You are choosing for your own small model. What do you do?',[
 ['Train both briefly on your data and compare what you need',1,'Right. Both teams did the same.'],['Trust the newer paper',0,'Newer does not mean closer to your case.'],['Take the average of both',0,'You could combine them, but nobody has tested that for you.'],['Follow the larger model',0,'Size alone does not settle it for your data.']],
 'What did both teams do before they decided?','A small comparison costs little against the final training.');
mcq('Forgotten rule','middle','In long chats, your assistant breaks a rule from the beginning. In a test, it follows the same rule perfectly with a short history. What helps most quickly?',[
 ['Repeat the rule near the latest question',1,'Right. Then it lies at a place that is used well.'],['Train the model again',0,'That is far more than the problem needs.'],['Write the rule in capitals at the beginning',0,'It stays just as far away.'],['Nothing, models forget',0,'It is still in the input. The question is how well it is used.']],
 'Where is the rule, seen from the latest word?','Shortening the history helps as well.');
mcq('Fast in the paper, slow at your place','twoteams','You build ALiBi into a model. The memory-saving attention kernel is switched off by it, and training becomes much slower. Why?',[
 ['The kernel does not support an extra term in the scores',1,'Right. Check support before you choose a method.'],['ALiBi has too many weights',0,'It has none.'],['The penalty takes long to compute',0,'It is one subtraction for each pair.'],['The GPU cannot compute negative numbers',0,'Of course it can.']],
 'What has to happen between the score and the softmax?','In the end, Falcon wrote its own kernel for its choice.');
mc('computable','Sine and cosine can be computed for position 5000. Why does a model trained with 512 fail there anyway?',[
 ['It has never seen these input vectors',1,'Right. Computable does not mean known.'],['The values grow beyond 1',0,'They always stay between −1 and 1.'],['The table has no row 5000',0,'That is the problem of learned positions.']],
 'What does a model know?','The perplexity rises from 20 to more than 400.');
nm('score',[[7,3,2,.5],[4,1,1,.25],[10,2,3,.125]],(i,j,s,m)=>({
 q:`<p>Score ${s}, query at place ${i}, key at place ${j}, slope ${m}. What enters the softmax?</p>`,a:s-m*(i-j),tol:.006,
 w:[[s+m*(i-j),'Distance costs something, so subtract.'],[s-m*(i-j+1),'The word itself has distance 0.']],h:'Score minus slope times distance.',s:`<p>$${s}-${m}\\cdot${i-j}=${r(s-m*(i-j),3)}$.</p>`}));
nm('factorq',[[4,.5],[8,.25],[16,.0625]],(d,m)=>({
 q:`<p>Slope ${m}. By which factor is the raw weight of a word ${d} places away multiplied, before the division by the sum?</p>`,a:Math.exp(-m*d),tol:.006,
 w:[[m*d,'That is the penalty on the score. Now apply the exponential.'],[Math.exp(m*d),'Mind the sign.']],h:'e to the power of minus slope times distance.',s:`<p>$e^{-${m}\\cdot${d}}=e^{${r(-m*d)}}=${r(Math.exp(-m*d),3)}$.</p>`}));
nm('slope',[[8,5],[4,1],[16,2]],(n,k)=>({
 q:`<p>${n} heads. What is the slope of head ${k}?</p>`,a:A.alSlope(k,n),tol:.0004,
 w:[[2**(-k),'The exponent is minus 8k/n.'],[8*k/n,'That is the exponent without its sign.']],h:'2 to the power of −8k/n.',s:`<p>$2^{-8\\cdot${k}/${n}}=${r(A.alSlope(k,n),5)}$.</p>`}));
mc('reach','A head has the slope 1/64. Within about how many tokens does 90 % of its weight lie, if all scores are equal?',[
 ['About 150',1,'Right. 2.3 times 64.'],['About 64',0,'After 64 steps the factor is still 0.37.'],['About 6',0,'That would be a very steep slope.'],['All tokens equally',0,'Only a slope of 0 would do that.']],
 'Use the rule of thumb 2.3 / m.','$2.3\\cdot64\\approx147$.');
mc('bag','Why does a decoder know something about the order even without a position encoding?',[
 ['Because each word sees a different number of words',1,'Right. The mask gives the position away.'],['Because the words are fed in one after the other in training',0,'They are processed in parallel.'],['Because the vectors contain the order of the vocabulary',0,'The number of a token says nothing about its place.']],
 'What is different at the first and the tenth word?','An encoder has no such mask.');
nm('average',[[5],[8],[20]],p=>({
 q:`<p>The first word carries a 1, all others a 0. A head averages over all visible words. What does it return at position ${p}?</p>`,a:1/p,tol:.004,
 w:[[p,'The average of one 1 and many zeros.'],[1/(p+1),'The word sees itself, but none after it.']],h:'How many words does position '+p+' see?',s:`<p>It sees ${p} words, so $1/${p}=${r(1/p,3)}$.</p>`}));
multi('which','Which methods act on the score or on query and key, not on the input?',[
 ['ALiBi',1],['RoPE',1],['T5',1],['Sine and cosine',0],['Learned table',0]],
 'See the second column.','The two older ones are added once at the beginning.');
nm('place',[[75.8,53.8],[75.8,63.2],[63.2,53.8]],(a,b)=>({
 q:`<p>With the document at one place, ${a} % of the answers were right, at another ${b} %. How many more wrong answers are there in 1000 questions?</p>`,a:(a-b)*10,tol:.6,
 w:[[a-b,'That is the difference in percentage points. Now take 1000 questions.']],h:'Difference times 1000.',s:`<p>$(${a}-${b})\\,\\%\\cdot1000=${r((a-b)*10,0)}$.</p>`}));
mc('first','"How would you make a model read longer texts?" Which beginning is strongest?',[
 ['"First I ask whether it has to. If yes, there are three parts: the positions, the memory for keys and values, and whether distant facts are really used."',1,'Right. An order, and the question of use comes first.'],['"I would use ALiBi, it extrapolates."',0,'A method before the problem is clear.'],['"I would raise the maximum length in the configuration."',0,'That alone often gives nonsense.'],['"That is only possible with more GPUs."',0,'Hardware is only one part.']],
 'What are the different obstacles?','Then you can go deeper wherever the other person asks.');
};
