module.exports=({group,num,mcq,multiq,mc,multi,nm,r,par})=>{
const l3=a=>a.map(x=>r(x)).join(', '),sm=(a,t)=>{const e=a.map(x=>Math.exp(x/t)),s=e.reduce((x,y)=>x+y,0);return e.map(x=>x/s)};
group('Compute');
num('With temperature','temp',[[[2,1,0],.5],[[1.5,.5,0],2],[[3,2,1],2]],(u,t)=>{const a=sm(u,t)[0];return{
 q:`<p>Three tokens have the scores ${l3(u)}. What is the probability of the first one at temperature ${r(t)}?</p>`,a,
 w:[[sm(u,1)[0],'That is without the temperature.'],[sm(u,1/t)[0],'Divide by the temperature, do not multiply.'],[u[0]/(u[0]+u[1]+u[2]),'Take the exponentials first.']],
 h:'Divide all scores by the temperature, then the softmax.',s:`<p>The scores become ${l3(u.map(x=>x/t))}. The exponentials are ${l3(u.map(x=>Math.exp(x/t)))}, and the first one has the share ${r(a)}.</p>`}});
num('How many stay?','topp',[[[.3,.25,.2,.1,.08,.07],.8],[[.5,.2,.1,.1,.06,.04],.75],[[.2,.15,.14,.11,.09,.08],.55]],(P,p)=>{let c=0,n=0;const S=[];while(c<p-1e-9){c+=P[n++];S.push(c)}return{
 q:`<p>The six largest probabilities are ${l3(P)}. How many tokens stay with top-p and $p=${r(p)}$?</p>`,a:n,tol:.1,
 w:[[n-1,'The token that reaches the limit still belongs to it.'],[P.filter(x=>x>=p).length||6,'It is about the sum, not about single values.'],[n+1,'Stop as soon as the sum reaches the limit.']],
 h:'Add from the largest downwards.',s:`<p>The sums are ${l3(S)}. The limit is reached with token ${n}.</p>`}});
num('Compare lengths','length',[[-4,4,-6,8],[-3,2,-5,5],[-6,5,-7,7]],(a,m,b,n)=>({
 q:`<p>Text A has ${m} tokens and the log probability $${a}$. Text B has ${n} tokens and $${b}$. What is the average per token of the text that wins with length normalisation?</p>`,a:Math.max(a/m,b/n),tol:.011,
 w:[[Math.min(a/m,b/n),'The larger value wins, that is the one closer to 0.'],[a,'Divide by the number of tokens.'],[b,'Divide by the number of tokens.']],
 h:'Divide each sum by its length.',s:`<p>A: $${a}/${m}=${r(a/m)}$. B: $${b}/${n}=${r(b/n)}$. The larger one is ${r(Math.max(a/m,b/n))}.</p>`}));
group('Understand');
mcq('What is learned?','dist','Which of these is learned in training?',[
 ['The probabilities of the next token',1,'Right. Everything after that is chosen by people.'],['The temperature',0,'It is a setting.'],['The width of the beam',0,'It is a setting.'],['The value of p in top-p',0,'It is a setting too.']],
 'What does the network compute?','So you can change the style of a model without training it.');
mcq('Width 1','beam','What is beam search with width 1?',[
 ['Greedy search',1,'Right. One beginning, always the best next token.'],['Sampling',0,'Nothing is random here.'],['A search through all texts',0,'That would need an enormous width.'],['Impossible',0,'It is the smallest useful width.']],
 'How many beginnings survive each step?','The other extreme, keeping everything, is the complete search.');
mcq('No guarantee','beam','Why can beam search with width 5 miss the most probable text?',[
 ['Its beginning may be so weak that it drops out early',1,'Right. What is out never comes back.'],['It draws at random',0,'It is not random.'],['It forgets the probabilities',0,'It adds them up carefully.'],['It only looks at the last token',0,'It rates the whole beginning.']],
 'What happens to a beginning in sixth place?','Only if the width covers all beginnings is the best text certain.');
multiq('Always the same?','table','Which strategies are free of chance, apart from rounding?',[
 ['Greedy search',1],['Beam search with width 4',1],['Top-k with k = 5',0],['Top-p with p = 0.9',0],['Sampling with temperature 0.7',0]],
 'Which ones draw lots?','Top-k with $k=1$ would be free of chance too, since only one token is left.');
mcq('Towards zero','temp','What happens if the temperature gets closer and closer to 0?',[
 ['The most probable token gets almost everything',1,'Right. It approaches greedy search.'],['All tokens become equally probable',0,'That happens at very high temperatures.'],['Nothing changes',0,'The differences between the scores grow.'],['The model computes faster',0,'The network does the same work.']],
 'What does dividing by a very small number do to differences?','A difference of 1 becomes 10 at temperature 0.1.');
mcq('Fixed or flexible','topp','What does top-p do better than top-k?',[
 ['The number of tokens follows how sure the model is',1,'Right. Few when it is sure, many when it is not.'],['It always keeps more tokens',0,'If the model is sure, it keeps fewer.'],['It is not random',0,'It draws too.'],['It finds the most probable text',0,'That is not its aim.']],
 'Compare "The pizza is still" with "She said".','With one number k you cannot serve both situations.');
mcq('The long tail','sample','Why does pure sampling lead to nonsense although each strange token is very improbable?',[
 ['There are very many of them, so one is drawn sooner or later',1,'Right. Together they have a noticeable share.'],['The softmax makes mistakes',0,'It computes correctly.'],['Improbable tokens are preferred',0,'Each is drawn with its own small probability.'],['The model has a bad memory',0,'That is another problem.']],
 'Add up many small numbers.','If 30000 tokens together have 5 per cent, a text of 100 tokens contains five of them on average.');
group('Real situations');
mcq('The product repeats itself','degen','Your summaries end in "The report shows that the report shows that". The setting is greedy. What do you try first?',[
 ['Sampling with top-p and a moderate temperature, checked on real examples',1,'Right. Greedy search is known for such loops.'],['A larger vocabulary',0,'It would need a new model.'],['An even lower temperature',0,'Greedy search is already the limit.'],['Double the maximum length',0,'Then the loop only gets longer.']],
 'Which strategy strengthens what has already been written?','If the summaries must be reproducible, a repetition penalty with care is another way.');
mcq('Every Monday red','zero','An automatic test compares the answer of a model at temperature 0 with a stored text. It fails now and then without any change. What is the best repair?',[
 ['Check the properties of the answer, such as the number it contains',1,'Right. Then a different wording does no harm.'],['Run the test until it is green',0,'That hides real errors too.'],['Set the temperature to 0.01',0,'This adds chance.'],['Delete the test',0,'Then nobody notices real errors.']],
 'What differs from call to call although the setting is 0?','On your own server, you could also use calculations that do not depend on the number of requests.');
mcq('Names for a café','setting','A tool suggests names for new cafés. Users complain that they always get the same five. What do you change?',[
 ['Raise the temperature or top-p step by step and look at the results',1,'Right. Here variety is wanted.'],['Use beam search with a large width',0,'It would give the most common names.'],['Set the temperature to 0',0,'Then there is only one answer left.'],['Shorten the prompt',0,'That does not change the choice directly.']],
 'One right answer, or many good ones?','You can also ask for twenty names in one go and remove the common ones.');
mcq('A date, please','setting','A model reads invoices and must return the date in the form 2026-12-24. In 2 per cent of cases it writes a sentence instead. What helps most reliably?',[
 ['Allow only tokens that fit the form, and check the date afterwards',1,'Right. Then a sentence is impossible, and wrong dates are noticed.'],['Temperature 0',0,'It reduces chance but does not guarantee the form.'],['Top-p of 0.5',0,'It does not guarantee the form either.'],['A friendlier prompt',0,'It may help a little, without a guarantee.']],
 'Which method makes the wrong form impossible?','The form is then certain, the content is not. So compare the date with the invoice in a second step.');
nm('howmany',[[10,3],[20,4],[100,2]],(v,l)=>({
 q:`<p>A tiny vocabulary has ${v} tokens. How many texts of exactly ${l} tokens are there?</p>`,a:v**l,tol:.5,
 w:[[v*l,'Each step multiplies the number.'],[l**v,'Swap base and exponent.']],h:'At each place, every token is possible.',s:`<p>$${v}^${l}=${v**l}$.</p>`}));
nm('beamcand',[[4,1000],[5,200],[3,32000]],(k,v)=>({
 q:`<p>Beam search has width ${k}, the vocabulary has ${v} tokens. How many candidates are rated at a step after the first?</p>`,a:k*v,tol:.5,
 w:[[k,'That is how many survive.'],[v,'Each of the kept beginnings is continued.'],[v**k,'The beginnings are not combined with each other.']],h:'Every kept beginning with every token.',s:`<p>$${k}\\cdot${v}=${k*v}$, and ${k} of them survive.</p>`}));
mc('norm','Without length normalisation, a beam search prefers short texts. Why?',[
 ['Each further token multiplies the probability by a number below 1',1,'Right. So a longer text can only lose.'],['Short texts are better',0,'Often they are only unfinished.'],['The end token is always the most probable',0,'Only sometimes.'],['Long texts need more memory',0,'That does not influence the rating.']],
 'What does a product of numbers below 1 do?','Dividing the logarithm by the length compares the average quality of each step.');
mc('tempq','The scores of two tokens differ by 1. At which temperature does the better one have the largest advantage?',[
 ['0.5',1,'Right. The difference becomes 2.'],['1',0,'The difference stays 1.'],['2',0,'The difference shrinks to 0.5.'],['It is always the same',0,'The temperature changes exactly this.']],
 'Divide the difference by the temperature.','The ratio of the probabilities is $e^{1/\\tau}$: at 0.5 it is 7.39, at 1 it is 2.72, at 2 it is 1.65.');
nm('pool',[[[.35,.25,.2,.12,.08],.7],[[.6,.2,.1,.06,.04],.7],[[.25,.2,.2,.2,.15],.8]],(P,p)=>{let c=0,n=0;while(c<p-1e-9)c+=P[n++];return{
 q:`<p>All tokens and their probabilities: ${l3(P)}. How many stay with $p=${r(p)}$?</p>`,a:n,tol:.1,
 w:[[n-1,'The sum has not reached the limit yet.'],[5,'Only as many as are needed.']],h:'Add up from the left until the limit is reached.',s:`<p>With ${n} tokens the sum is ${r(c)}, which reaches ${r(p)}.</p>`}});
nm('renorm',[[.4,.25],[.5,.3],[.3,.2]],(a,b)=>({
 q:`<p>The two most probable tokens have ${r(a)} and ${r(b)}. With top-k and $k=2$, how probable is the first one in the draw?</p>`,a:a/(a+b),
 w:[[a,'The rest has been cut off. Divide by the sum of what is left.'],[a/b,'Divide by the sum of both.']],h:'The two must add up to 1 again.',s:`<p>$${r(a)}/(${r(a)}+${r(b)})=${r(a/(a+b))}$.</p>`}));
mc('task','You translate instructions for a medical device. Which strategy do you begin with?',[
 ['Beam search or greedy search',1,'Right. One faithful translation is wanted, not variety.'],['Sampling at temperature 1.5',0,'Surprises are dangerous here.'],['Pure sampling',0,'It draws from the whole tail.'],['Top-k with a large k',0,'Variety is not the aim.']],
 'Is variety wanted?','And a person who knows the subject must read the result before it is used.');
mc('flaky','Why did one model give 80 different answers at temperature 0?',[
 ['Tiny rounding differences depended on how many requests were processed together',1,'Right. At a near tie, they decide.'],['Temperature 0 still draws lots',0,'It always takes the largest score.'],['The model kept learning between the requests',0,'Its weights did not change.'],['The question was different each time',0,'It was exactly the same.']],
 'What was different although question and model were the same?','After the first different token, the model continues another text, so the answers move apart.');
mc('first','"How does a language model decide which word to write?" Which beginning is strongest?',[
 ['"It does not decide by itself. It outputs a probability for every token, and a decoding strategy picks one, for example the largest or a random one from the top."',1,'Right. It separates model and choice.'],['"It writes the word it finds best."',0,'Often it is not even the most probable one.'],['"At random."',0,'Only partly, and not with every strategy.'],['"It depends on the temperature."',0,'True, but it does not explain what the temperature acts on.']],
 'Which answer separates two things that are often mixed up?','From here you can go on to temperature, top-p or beam search, as the question requires.');
};
