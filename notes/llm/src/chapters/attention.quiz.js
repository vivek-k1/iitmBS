module.exports=({group,num,mcq,multiq,mc,multi,nm,r,par})=>{
const sm=a=>{const e=a.map(Math.exp),s=e.reduce((x,y)=>x+y,0);return e.map(x=>x/s)},l3=a=>a.map(x=>r(x)).join(',\\ ');

group('Compute');
num('Scores to weights','idea',[[1,2,0],[0,1,1.5],[2,1,-1]],(a,b,c)=>{const w=sm([a,b,c]);return{
 q:`<p>A word has the scores $(${l3([a,b,c])})$ with three keys. What is the weight of the second key?</p>`,a:w[1],
 w:[[b/(a+b+c),'You divided the scores themselves. First take the exponential of each.'],[Math.exp(b),'That is only the numerator. Divide by the sum of all three.'],[w[0],'That is the weight of the first key.']],
 h:'Exponential of the second score, divided by the sum of all exponentials.',s:`<p>$e^{${r(a)}}=${r(Math.exp(a))}$, $e^{${r(b)}}=${r(Math.exp(b))}$, $e^{${r(c)}}=${r(Math.exp(c))}$. The sum is ${r(Math.exp(a)+Math.exp(b)+Math.exp(c))}, so the weight is ${r(w[1])}.</p>`}});
num('Mixing values','three',[[[.6,.3,.1],[2,4,10]],[[.2,.7,.1],[5,1,-2]],[[.5,.1,.4],[-1,3,6]]],(w,v)=>{const a=w.reduce((s,x,i)=>s+x*v[i],0),mean=(v[0]+v[1]+v[2])/3;return{
 q:`<p>The weights are $(${l3(w)})$, and the values are single numbers: ${v.map(x=>`$${r(x)}$`).join(', ')}. What is the output?</p>`,a,
 w:[[mean,'That is the plain average. Use the weights.'],[v[w.indexOf(Math.max(...w))],'A dictionary would return this one value. Attention mixes all of them.'],[v[0]+v[1]+v[2],'You left out the weights.']],
 h:'Multiply each value by its weight and add.',s:`<p>$${w.map((x,i)=>`${r(x)}\\cdot${par(v[i])}`).join('+')}=${r(a)}$.</p>`}});
num('Spread of the scores','var',[[64],[256],[100]],d=>({
 q:`<p>The entries of all queries and keys are independent, with mean 0 and variance 1. The vectors have length ${d}. What is the standard deviation of a score before scaling?</p>`,a:Math.sqrt(d),
 w:[[d,'That is the variance. The standard deviation is its root.'],[1,'That is the value after the division by the root.'],[d*d,'The variances are added, not multiplied.']],
 h:'Add the variances of all products first.',s:`<p>The variance is ${d}, so the standard deviation is $\\sqrt{${d}}=${Math.sqrt(d)}$.</p>`}));

group('Understand');
mcq('What the first repair did','four','A recurrent encoder and decoder get attention, but stay recurrent. Which weak point remains?',[
 ['The words must still be read one after the other',1,'Right. The states still depend on each other.'],
 ['The decoder sees only one summary vector',0,'It can now use all encoder states.'],
 ['The decoder cannot choose an input word',0,'Choosing is exactly what attention adds.'],
 ['The weights cannot be trained',0,'The softmax is smooth, so they can.']],
 'What does $h_3$ need?','Attention removes the bottleneck and gives a choice. The waiting and the long way back stay until the recurrence goes.');
mcq('Same word, new vector','it','The word "bank" stands in two different sentences. What is true for self-attention without positions?',[
 ['The input vector is the same, the output vector differs',1,'Right. The neighbours make the difference.'],
 ['Both vectors are the same',0,'The output mixes in the neighbours.'],
 ['Both vectors differ',0,'The embedding comes from a table and does not know the sentence.'],
 ['The input vector differs, the output vector is the same',0,'It is the other way round.']],
 'Which of the two comes from a table?','This is what is meant by a contextual vector.');
mcq('Too much scaling','sat','Somebody divides the scores by 1000 instead of the root of $d_k$. What happens at the start of training?',[
 ['All weights are nearly equal',1,'Right. Scores close to 0 give a flat softmax.'],
 ['One weight is nearly 1',0,'That happens with large scores.'],
 ['The weights no longer add up to 1',0,'The softmax always takes care of that.'],
 ['Nothing, scaling only changes the speed of the calculation',0,'It changes the weights.']],
 'What is the softmax of three numbers close to 0?','Then $z$ is just the average of all values, and the word cannot choose.');
multiq('True for a row of weights','sumzero','Which statements hold for the weights of one asking word?',[
 ['They are all positive',1],['They add up to 1',1],['Raising one score lowers all other weights',1],['The largest weight is always on the word itself',0],['They equal the weights with which the others look at this word',0]],
 'Think of a budget of 1.','With learned queries and keys, a word may look mostly elsewhere, and the relation is not symmetric.');
mcq('Twice as long','shapes','A text becomes twice as long, the width stays the same. How does the score matrix grow?',[
 ['Four times as many entries',1,'Right. It has one entry for each pair of words.'],
 ['Twice as many entries',0,'It has rows and columns for the words.'],
 ['It stays the same',0,'Its size depends on the number of words.'],
 ['Eight times as many entries',0,'Two directions, not three.']],
 'How many rows and columns does it have?','$(2T)^2=4T^2$.');
mcq('Where the choice is learned','three','Which of these change during training?',[
 ['The matrices for query, key and value',1,'Right. They are the only weights of the attention itself.'],
 ['The softmax',0,'It is a fixed function.'],
 ['The root of $d_k$',0,'It is a constant that follows from the design.'],
 ['The attention weights are stored like other weights',0,'They are computed anew for each text.']],
 'What is stored in the file of a model?','Attention weights are results. They exist only while a text is being processed.');
mcq('One tenth','sat','A weight is 0.5 and its score rises by 0.1. By about how much does the weight change?',[
 ['By 0.025',1,'Right. 0.5 times 0.5 times 0.1.'],
 ['By 0.1',0,'The weight reacts less than the score.'],
 ['By 0.05',0,'Multiply by 1 minus the weight too.'],
 ['Not at all',0,'At 0.5 the softmax reacts most strongly.']],
 'Use $\\alpha(1-\\alpha)$.','$0.5\\cdot(1-0.5)\\cdot0.1=0.025$. At a weight of 0.99 it would be only 0.001.');

group('Real situations');
mcq('No progress','sat','You write attention yourself, with vectors of length 512. Training hardly moves, and nearly all weights are 0 or 1. What do you check first?',[
 ['Whether the scores are divided by the root of 512',1,'Right. The picture fits a saturated softmax.'],
 ['Whether the text is too short',0,'Short texts do not make weights 0 or 1.'],
 ['Whether the values are too small',0,'The values do not enter the weights.'],
 ['Whether the weights add up to 1',0,'They would, even here.']],
 'What makes a softmax extreme?','The standard deviation without the root is about 22.6. One key then nearly always takes everything.');
mcq('A wrong axis','code','Your weights look fine at first, but each column adds up to 1 and not each row. Words are rows. What is wrong?',[
 ['The softmax runs along the wrong direction',1,'Right. It must run over the keys for each query.'],
 ['The matrices are not trained yet',0,'The sum is right even without training.'],
 ['Query and key are exchanged by training',0,'Training does not change the direction of the softmax.'],
 ['Nothing, both are the same',0,'Then an asking word no longer has a budget of 1.']],
 'Over what does one asking word choose?','In the code, `dim=-1` means: along the keys. This mistake gives no error message.');
mcq('A customer wants a reason','explain','A bank rejects a loan with a language model and wants to send the customer the attention map as the reason. What do you advise?',[
 ['Do not use it as a reason; test which inputs change the decision',1,'Right. A changed input shows an effect, a map only a flow.'],
 ['Send it, attention is an explanation by definition',0,'Research disagrees about exactly this.'],
 ['Send the map of the last layer only',0,'One layer out of many explains even less.'],
 ['Attention maps are always useless',0,'They can give ideas about what to test.']],
 'What does a weight prove, and what not?','Change single inputs and watch the decision. That is closer to what the customer wants to know.');
mcq('Memory runs out','shapes','A model works with 1000 tokens. With 8000 tokens the memory for the scores is no longer sufficient. By which factor did it grow?',[
 ['64',1,'Right. Eight times eight.'],['8',0,'Rows and columns both grow.'],['16',0,'Square the factor, do not double it.'],['512',0,'Two directions, not three.']],
 'Square the factor of the length.','$8^2=64$. Later chapters are about avoiding this.');

nm('mix',[[.7,.2,.1],[.1,.3,.6],[.25,.5,.25]],(a,b,c)=>{const v=a*10+b*20+c*30;return{
 q:`<p>Three encoder states are the numbers 10, 20 and 30. The weights are ${r(a)}, ${r(b)} and ${r(c)}. What is the context?</p>`,a:v,
 w:[[20,'That is the plain average.'],[60,'Multiply by the weights before you add.']],h:'Weight times state, added up.',s:`<p>$${r(a)}\\cdot10+${r(b)}\\cdot20+${r(c)}\\cdot30=${r(v)}$.</p>`}});
nm('score1',[[[1,2],[3,1]],[[2,-1],[1,4]],[[.5,2],[2,1.5]]],(q,k)=>{const s=q[0]*k[0]+q[1]*k[1],a=s/Math.SQRT2;return{
 q:`<p>A query is $(${l3(q)})$, a key is $(${l3(k)})$. What is the scaled score?</p>`,a,
 w:[[s,'Divide by the root of the length, which is 2 here.'],[s/2,'Divide by the root of 2, not by 2.']],h:'Dot product, then divide by $\\sqrt2$.',s:`<p>$${r(q[0])}\\cdot${par(k[0])}+${par(q[1])}\\cdot${par(k[1])}=${r(s)}$, and $${r(s)}/\\sqrt2=${r(a)}$.</p>`}});
mc('asym','Why can "it" look strongly at "animal" while "animal" ignores "it"?',[
 ['The query of one meets the key of the other, and these are different vectors',1,'Right. Each direction has its own score.'],
 ['Because "animal" stands earlier in the sentence',0,'Attention without positions does not know who stands first.'],
 ['Because the softmax is random',0,'It is a fixed function.'],
 ['It cannot, the scores are symmetric',0,'Only in the simplest version without matrices.']],
 'Write down both scores.','The first score uses the query of "it", the second the query of "animal".');
nm('jac',[[.4,.3],[.1,.2],[.8,.15]],(a,b)=>({
 q:`<p>A word has the weight ${r(a)} on key 1 and ${r(b)} on key 2. What is the derivative of the weight on key 1 with respect to the score of key 2?</p>`,a:-a*b,tol:.002,
 w:[[a*b,'The size is right. But if key 2 gains, key 1 must lose.'],[a*(1-a),'That is the derivative with respect to its own score.']],h:'Two different keys: minus the product of the weights.',s:`<p>$-${r(a)}\\cdot${r(b)}=${r(-a*b)}$.</p>`}));
mc('shape','A text of 14 words and one special token goes through self-attention. What shape does the score matrix have?',[
 ['$15\\times15$',1,'Right. Each token asks and is asked.'],['$14\\times14$',0,'The special token takes part too.'],['$15\\times14$',0,'In self-attention both sides are the same sequence.'],['$15\\times d_k$',0,'That is the shape of the queries.']],
 'Count all tokens.','Rows are queries, columns are keys, and both are made from the same 15 tokens.');
mc('reason','What does a large attention weight show for certain?',[
 ['That this word contributed much of its value to the new vector in this layer',1,'Right, and no more than that.'],
 ['That this word caused the final answer',0,'Other layers and heads can overrule it.'],
 ['That the model has understood the grammar',0,'It may, but the weight does not prove it.'],
 ['That the word is important in every text',0,'Weights are computed anew each time.']],
 'What exactly is multiplied by the weight?','The weight says how much of a value enters. What the rest of the model does with it is another question.');
mc('first','"Why did the Transformer replace recurrent networks?" Which beginning is strongest?',[
 ['"Recurrence forces the words into a line. Attention lets all words be processed at once and connects distant words directly. The price is a cost that grows with the square of the length."',1,'Right. Reason, gain and price in three sentences.'],
 ['"Because attention is all you need."',0,'A title is not a reason.'],
 ['"Because recurrent networks cannot process long texts at all."',0,'Too strong. They can, only badly and slowly.'],
 ['"Because Transformers need less computing."',0,'For long texts they need more. They use the hardware better.']],
 'Look for a gain and a price.','Interviewers listen for the trade-off. Naming the price before you are asked is a good sign.');
};
