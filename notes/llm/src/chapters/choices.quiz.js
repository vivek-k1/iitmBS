const C=require('./choices.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r,par})=>{
group('Compute');
num('LayerNorm','rms',[[[2,4,6,8],3],[[1,3,5,11],3],[[1,2,3,6],0]],(h,i)=>{const n=h.length,u=h.reduce((a,b)=>a+b)/n,v=h.reduce((a,b)=>a+(b-u)**2,0)/n,L=C.chLN(h),R=C.chRMS(h);return{
 q:`<p>The values are ${h.join(', ')}. What does LayerNorm give for the ${i?'last':'first'} one (without learned scale and shift)?</p>`,a:L[i],tol:.011,
 w:[[R[i],'That is RMSNorm. Subtract the mean first.'],[h[i]-u,'Divide by the spread too.'],[(h[i]-u)/v,'Divide by the root of the variance.']],
 h:'Subtract the mean, then divide by the spread.',s:`<p>The mean is ${r(u)}, the variance ${r(v)}, its root ${r(Math.sqrt(v),3)}. $(${h[i]}-${r(u)})/${r(Math.sqrt(v),3)}=${r(L[i])}$.</p>`}});
num('Mixture of experts','router',[[32,2,6],[64,4,5],[8,1,20]],(E,k,p)=>({
 q:`<p>A layer has ${E} experts with ${p} million weights each. Each token uses ${k}. How many times more weights are in store than in use?</p>`,a:E/k,tol:.1,
 w:[[E*p,'That is the store in millions.'],[k*p,'That is the use in millions.'],[E,'Take into account how many are used.']],
 h:'Store divided by use.',s:`<p>In store: $${E}\\cdot${p}=${E*p}$ million. In use: $${k}\\cdot${p}=${k*p}$ million. The ratio is ${r(E/k)}.</p>`}));
num('Saving with Adafactor','memory',[[2048,8192],[1024,4096],[4096,4096]],(a,b)=>({
 q:`<p>A table has ${a} rows and ${b} columns. How many numbers does Adafactor store for the squared gradients?</p>`,a:a+b,tol:.4,
 w:[[a*b,'Adam does that: one for each weight.'],[2*(a+b),'One for each row and one for each column is enough.']],
 h:'Rows plus columns.',s:`<p>$${a}+${b}=${a+b}$ instead of ${a*b}.</p>`}));
group('Understand');
multiq('Why the decoder won','why','Which reasons speak for models with only a decoder?',[
 ['Any text can be used for training as it is',1],['Every token gives a training signal',1],['New tasks can be described in the prompt',1],['They see the future words when reading',0],['They have no feed-forward network',0]],
 'Think of data, signal and use.','For pure understanding, an encoder with a look in both directions is still a good choice.');
mcq('Lion','memory','What is special about the step of Lion?',[
 ['Every weight moves by the same amount, only the direction differs',1,'Right. It uses just the sign.'],['Large gradients give large steps',0,'The size is thrown away.'],['It needs no gradient',0,'It needs it for the sign.'],['It stores three numbers for each weight',0,'Only one.']],
 'What is left of a number if you keep only the sign?','That is why it needs half the additional memory of AdamW.');
mcq('Small negative values','curves','What is the advantage of GELU over ReLU for an input of -0.5?',[
 ['Its slope is not zero, so the weights before it can still learn',1,'Right. With ReLU nothing happens there.'],['It returns a positive number',0,'It returns about -0.15.'],['It is faster to compute',0,'ReLU is the simplest of all.'],['It needs no weights',0,'Neither of them has any.']],
 'Look at the slope of the curves.','For large positive inputs, both are practically the same.');
mcq('Why 8/3?','eight','Why do models with SwiGLU use an inner width of 8/3 times d instead of 4 times d?',[
 ['They have three tables instead of two, and the total should stay the same',1,'Right. 3 · 8/3 is 8, just like 2 · 4.'],['The gate only works with this width',0,'It works with any width.'],['The attention requires it',0,'It does not know this width.'],['To avoid negative values',0,'It has nothing to do with it.']],
 'Count the weights in both cases.','Only then does a comparison show whether the gate itself helps.');
mcq('Shift','rms','The same constant is added to all values of a vector. What changes?',[
 ['The result of RMSNorm, not that of LayerNorm',1,'Right. LayerNorm subtracts the mean.'],['The result of LayerNorm, not that of RMSNorm',0,'The other way round.'],['Both',0,'LayerNorm removes a common shift.'],['Neither',0,'RMSNorm does not subtract a mean.']],
 'Which of the two computes a mean?','If you multiply by a positive number instead, both stay the same.');
mcq('Place of the norm','where','Why is the norm placed before each part in deep models?',[
 ['So that a path without any norm leads through all layers',1,'Right. The gradient flows back along it.'],['Because it saves memory',0,'The number of norms is the same.'],['Because the output then has the mean 0',0,'It does not.'],['Because the softmax needs it',0,'It has its own input.']],
 'Write down both formulas and look for the lone x.','At the very end, one more norm is needed.');
mcq('More experts','price','You double the number of experts, and each token still uses two. What becomes more expensive?',[
 ['The memory, hardly the computing for each token',1,'Right. All must be loaded, two are used.'],['The computing for each token, not the memory',0,'The other way round.'],['Both by a factor of two',0,'Two are used as before.'],['Nothing',0,'The new experts have to be stored somewhere.']],
 'What does each token use, what must lie ready?','That is why such models suit large services with many requests at the same time.');
group('Real situations');
mcq('A hundredth of a per cent','benevolence','A trainee reports: "With the new activation the loss is 2.31 instead of 2.33." Each version was trained once. What is missing?',[
 ['The spread between several seeds',1,'Right. Otherwise nobody knows whether 0.02 is a lot.'],['A larger model',0,'First clear up whether there is an effect.'],['A better name',0,'Hardly.'],['Nothing, lower is better',0,'With one run each, it may be chance.']],
 'How much do two equal runs differ?','In addition, both versions need the same number of weights.');
mcq('A cheap trial','kimi','Which lesson from Kimi K2 fits small projects as well?',[
 ['Test the risky part in a small run and watch more than the loss',1,'Right. They saw the attention scores rising.'],['Always use Muon',0,'It fits some cases. The lesson is a different one.'],['Always use 384 experts',0,'In a small project this would be nonsense.'],['Never clip anything',0,'Clipping was the solution.']],
 'When did they notice the problem?','Useful signs are the size of the gradients, the largest scores, and the share of idle units.');
mcq('A card with 24 GB','memory','You want to train all 7 billion weights of a model on a card with 24 GB, with AdamW and 4 bytes for each number. What do you say?',[
 ['Impossible. Weights and states alone need 84 GB',1,'Right. 7 · 4 · 3.'],['It fits, the model has only 7 GB',0,'In 4-byte numbers the weights alone need 28 GB.'],['It fits if the batch is small',0,'The states do not depend on the batch.'],['It fits with AdamW, not with Lion',0,'Lion needs less.']],
 'Three numbers for each weight.','The usual way out is to train only small additional tables.');
mcq('The loss jumps','kimi','After 40000 quiet steps, the loss jumps from 2.1 to 7. What is a sensible first step?',[
 ['Go back to the last saved state and look at gradients and batch before the jump',1,'Right. First the cause, then a remedy.'],['Go on training and hope',0,'Sometimes it recovers, but often everything is lost.'],['Begin again from zero',0,'Expensive, and the cause stays.'],['Double the learning rate',0,'That would make it worse.']],
 'Why does one save states at all?','If the cause remains unclear, a lower learning rate or stronger clipping helps.');
mc('family','Which model belongs to which family?',[
 ['BERT: encoder, T5: both, Llama: decoder',1,'Right.'],['BERT: decoder, T5: encoder, Llama: both',0,'BERT cannot write, so it has no decoder.'],['All three: decoder',0,'Only Llama.'],['BERT: both, T5: decoder, Llama: encoder',0,'Llama writes, so it needs a decoder.']],
 'Who reads, who writes, who does both?','If a new model can chat, it is almost certainly a decoder.');
nm('bytes',[[13,3],[3,3],[20,2]],(n,k)=>({
 q:`<p>${n} billion weights with ${k===3?'AdamW, which stores two more numbers for each weight':'Lion, which stores one more number for each weight'}. Each number takes 4 bytes. How many GB do weights and states need together?</p>`,a:4*n*k,tol:.4,
 w:[[4*n,'Those are only the weights.'],[4*n*(k-1),'Those are only the states.'],[n*k,'Each number takes 4 bytes.']],h:`${k} numbers for each weight.`,s:`<p>$${n}\\cdot${k}\\cdot4=${4*n*k}$ GB.</p>`}));
nm('inner',[[1536],[768],[3072]],d=>({
 q:`<p>The width is ${d}. Which inner width does a SwiGLU network need to have as many weights as a ReLU network with the inner width $4\\cdot${d}$?</p>`,a:8*d/3,tol:1,
 w:[[4*d,'With three tables this would be 50 per cent more.'],[2*d,'Solve 3 · width · x = 2 · width · 4 · width.']],h:'Eight thirds of the width.',s:`<p>$8\\cdot${d}/3=${8*d/3}$.</p>`}));
nm('experts',[[16,2,10],[8,2,12],[64,4,3]],(E,k,p)=>({
 q:`<p>${E} experts with ${p} million weights each, ${k} for each token. How many million weights are in use for one token?</p>`,a:k*p,tol:.4,
 w:[[E*p,'That is what must be in store.'],[p,'More than one expert is asked.']],h:'Used experts times their size.',s:`<p>$${k}\\cdot${p}=${k*p}$ million, while ${E*p} million lie in store.</p>`}));
nm('rmsq',[[[6,8]],[[1,7]],[[5,12]]],h=>{const s=Math.sqrt((h[0]**2+h[1]**2)/2);return{
 q:`<p>Using unit scales and neglecting epsilon, what is the first component after RMSNorm for $(${h[0]},\\ ${h[1]})$?</p>`,a:h[0]/s,tol:.006,
 w:[[h[0]/Math.hypot(...h),'Take the mean of the squares, not their sum.'],[-1,'That is LayerNorm.'],[h[0]/(s*s),'Take the root.']],h:'Divide by the root of the mean square.',s:`<p>$\\sqrt{(${h[0]**2}+${h[1]**2})/2}=${r(s,3)}$, and $${h[0]}/${r(s,3)}=${r(h[0]/s,3)}$.</p>`}});
mc('trial','A new optimiser promises 20 per cent less training. What do you do before a run that costs a month?',[
 ['Try it on small models of two sizes and watch attention scores and gradients',1,'Right. Problems often grow with the size.'],['Use it at once, time is money',0,'A failed month is more expensive.'],['Read the paper twice more',0,'Reading does not replace a trial in your own program.']],
 'What did the Kimi team do?','Also fix beforehand when you will stop the run.');
mc('first','"Why does everybody use SwiGLU?" Which beginning is strongest?',[
 ['"Because it brought a small, repeated gain at the same number of weights. A convincing reason why it works is not settled, as far as I know."',1,'Right. It separates the finding from the explanation.'],['"Because Llama uses it."',0,'That is imitation, not a reason.'],['"Because gates are biologically plausible."',0,'That was not shown.'],['"Because it is faster than ReLU."',0,'It is not. With equal weights it is about equally fast.']],
 'What do we know, and what not?','Admitting an open question sounds more competent than an invented explanation.');
};
