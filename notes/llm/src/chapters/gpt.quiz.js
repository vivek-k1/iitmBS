module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const l3=a=>a.map(x=>r(x)).join(', ');
group('Compute');
num('Perplexity','loss',[[[.5,.25,.5]],[[.2,.4,.8]],[[.9,.1,.5]]],p=>{const L=-p.reduce((s,x)=>s+Math.log(x),0)/3,a=Math.exp(L);return{
 q:`<p>A model gives the three true tokens the probabilities ${l3(p)}. What is the perplexity?</p>`,a,tol:.011,
 w:[[L,'That is the loss. Now take the exponential.'],[Math.exp(3*L),'You forgot to divide by the number of tokens.'],[3/(p[0]+p[1]+p[2]),'Average the logarithms, not the probabilities.']],
 h:'Average of the negative logarithms, then the exponential.',s:`<p>The product is ${r(p[0]*p[1]*p[2],4)}. The loss is $${r(L)}$, and $e^{${r(L)}}=${r(a,2)}$.</p>`}});
num('Tokens and positions','params',[[1000,64,128],[20000,256,512],[50000,1024,768]],(v,t,d)=>({
 q:`<p>Vocabulary ${v}, longest text ${t} tokens, width ${d}, learned positions, output matrix tied to the token table. How many weights do tokens, positions and output matrix have together?</p>`,a:v*d+t*d,tol:.5,
 w:[[2*v*d+t*d,'Tied means that the output matrix is the token table itself.'],[v*d,'The positions are learned too.'],[(v+t)*d*2,'Nothing is counted twice here.']],
 h:'One vector for each token and one for each place.',s:`<p>$(${v}+${t})\\cdot${d}=${(v+t)*d}$.</p>`}));
num('Exercises in a batch','pre',[[32,1024],[64,512],[8,2048]],(b,t)=>({
 q:`<p>A batch holds ${b} pieces of ${t} tokens, without a start token. How many next-token predictions enter the loss?</p>`,a:b*(t-1),tol:.5,
 w:[[b*t,'The first token of each piece has nothing before it.'],[b*t-1,'This holds for every piece, not only once.'],[t-1,'Count all pieces.']],
 h:'How many tokens of a piece have a predecessor?',s:`<p>$${b}\\cdot${t-1}=${b*(t-1)}$.</p>`}));
group('Understand');
mcq('Free labels','prob','Why does causal language modelling need no labels by hand?',[
 ['The next token of the text is the solution',1,'Right. Each place brings its own label.'],['The loss is not computed',0,'It is computed at every place.'],['The model labels the text itself first',0,'No model is needed for it.'],['The labels are added during fine-tuning',0,'That is the second stage.']],
 'What does the model have to predict?','That is why the amount of text on the internet suddenly became useful.');
mcq('Limits of counting','count','What is the main problem if you count longer and longer beginnings?',[
 ['Most beginnings never occur in the training text',1,'Right. Then there is nothing to count.'],['The probabilities no longer add up to 1',0,'For each known beginning they do.'],['Counting is too inaccurate',0,'The counts are exact.'],['Longer beginnings contain less information',0,'They contain more.']],
 'How often have you read exactly the last ten words before?','A network shares its weights among all beginnings and can therefore generalise.');
mcq('A guess at random','meaning','What perplexity does a model have that gives all 40000 tokens the same probability?',[
 ['40000',1,'Right. It chooses among 40000 equal options.'],['1',0,'That would be a perfect model.'],['About 10.6',0,'That is the loss, the logarithm of 40000.'],['0',0,'Perplexity is never below 1.']],
 'Insert $p=1/40000$.','$\\ln40000=10.6$, and $e^{10.6}$ leads back to 40000.');
multiq('What is missing','three','Which parts of the original Transformer are not in GPT?',[
 ['The encoder',1],['The cross-attention',1],['The masked self-attention',0],['The feed-forward network',0],['The shortcuts',0]],
 'Is there a second text to look at?','Without an encoder, the cross-attention has no keys and values. The rest of the decoder stays.');
mcq('Why whole books?','blocks','GPT-1 was trained on books and not on a collection of single shuffled sentences of similar size. Why?',[
 ['In connected text it can learn relations over long distances',1,'Right. Shuffled sentences have no memory.'],['Books contain more different words',0,'That was not the point.'],['Single sentences cannot be split into tokens',0,'They can.'],['Books are free of errors',0,'They are not.']],
 'What gets lost when sentences are shuffled?','A context of 512 tokens is useful only if its beginning has something to do with its end.');
mcq('What is new in fine-tuning?','fine','Which weights start at random when GPT is fine-tuned to sort reviews?',[
 ['Only the small matrix for the classes',1,'Right. Everything else comes from pre-training.'],['All weights',0,'Then pre-training would have been useless.'],['The attention',0,'It keeps what it has learned.'],['None at all',0,'The classes did not exist before.']],
 'What did not exist before?','During fine-tuning, usually all weights are adjusted, but only the new ones begin at random.');
mcq('A language from right to left','fine','You train GPT on a language that is written from right to left. The tokens are stored in the order in which they are read. What must change in the mask?',[
 ['Nothing',1,'Right. The mask follows the reading order.'],['It must be mirrored from left to right',0,'The direction on paper does not matter to the model.'],['It must be turned upside down',0,'The first token read is still the first.'],['It must be removed',0,'Then the answer would be visible.']],
 'In which order do the tokens arrive?','"Left" in the mask means "earlier", nothing else.');
group('Real situations');
mcq('Two models, two numbers','meaning','Model A has a perplexity of 12, model B of 18. A cuts text into short pieces, B into long ones. What do you conclude?',[
 ['Nothing yet; first convert both to the same unit, for example per character',1,'Right. Perplexity counts per token.'],['A is better',0,'Its steps are easier because they are shorter.'],['B is better',0,'That does not follow either.'],['Both are equally good',0,'The numbers do not say so.']],
 'What is one step for A, and what for B?','Example: if B needs only half as many tokens, 18 per token equals about 4.2 per half token.');
mcq('Reviews of another kind','unit','A model learned from product reviews and sorts them very well. For hotel reviews, 100 times more labels help hardly at all. What is a likely reason?',[
 ['Its pre-training text said little about service and location',1,'Right. The features it needs were never learned.'],['The labels are wrong',0,'Possible, but it would not explain the pattern.'],['Hotels are harder than products',0,'A simple method with enough data did better here.'],['The model is too small for so many labels',0,'It was good on products with a few.']],
 'What did it need to know in order to predict its pre-training text?','A remedy is further pre-training on text of the new kind before you fine-tune.');
mcq('A quick survey','copilot','After a month with a code assistant, 90 per cent of a team say they are faster. What should you do before you report a gain?',[
 ['Give tasks at random with or without the assistant and measure the time',1,'Right. Impressions were wrong by almost 40 points in one study.'],['Report the 90 per cent as the gain',0,'It is a share of opinions, not a gain in time.'],['Count the lines of code',0,'More code is not more progress.'],['Ask again in three months',0,'It would still be an opinion.']],
 'How far apart were belief and measurement in the METR study?','They believed in 20 per cent faster and measured 19 per cent slower.');
mcq('A cheap start','twostage','You are to build a tool that sorts e-mails into five folders. You have 300 labelled e-mails. What is a sensible plan?',[
 ['Take a pre-trained model, adjust it and compare it with a simple baseline',1,'Right. 300 examples are enough to adjust, not to learn a language.'],['Train a new Transformer with the 300 e-mails',0,'It would learn the 300 by heart.'],['First label 100000 e-mails',0,'Look first at how far the 300 take you.'],['Pre-train your own model on the internet',0,'Others have already paid for that.']],
 'Which stage has somebody else already done for you?','Keep some of the 300 aside as a test that the model never sees.');
nm('chain',[[.3,.5,.2],[.4,.4,.5],[.8,.1,.5]],(a,b,c)=>({
 q:`<p>A text begins with "we" with probability ${r(a)}. After "we" comes "drink" with ${r(b)}, and after "we drink" comes "tea" with ${r(c)}. What is the probability of "we drink tea"?</p>`,a:a*b*c,tol:.0011,
 w:[[a+b+c,'Multiply, do not add.'],[c,'That is only the last step.'],[b*c,'The first word counts too.']],h:'Chain rule.',s:`<p>$${r(a)}\\cdot${r(b)}\\cdot${r(c)}=${r(a*b*c,4)}$.</p>`}));
nm('count',[[12,3],[20,7],[8,2]],(n,k)=>({
 q:`<p>The word "very" occurs ${n} times in a text, always followed by another word. ${k} times the next word is "good". What is $P(\\text{good}\\mid\\text{very})$?</p>`,a:k/n,
 w:[[n/k,'It is the other way round.'],[k/(n+k),'All cases are already in the first number.']],h:'Share of the cases.',s:`<p>$${k}/${n}=${r(k/n)}$.</p>`}));
mc('ppl2','A model gives every true token the probability 0.25. What is its perplexity?',[
 ['4',1,'Right. It is as unsure as with four equal choices.'],['0.25',0,'That is the probability.'],['1.39',0,'That is the loss.'],['25',0,'Not a percentage, but a number of choices.']],
 'How many equal choices have a probability of 0.25 each?','$\\ln4=1.39$ is the loss, and $e^{1.39}=4$ the perplexity.');
nm('embed',[[10000,300],[32000,512],[50257,768]],(v,d)=>({
 q:`<p>A model has ${v} tokens and width ${d}. How many weights does weight tying save?</p>`,a:v*d,tol:.5,
 w:[[2*v*d,'One table is still needed.'],[v,'Each token has a whole vector.']],h:'One table instead of two.',s:`<p>$${v}\\cdot${d}=${v*d}$.</p>`}));
mc('targets','A piece of 512 tokens begins with a start token, which is counted among the 512. How many predictions are trained?',[
 ['511',1,'Right. Each token except the start token is predicted once.'],['512',0,'The start token itself is not predicted.'],['1',0,'With teacher forcing, all places are trained.'],['256',0,'Nothing is left out here.']],
 'Which token is never predicted?','If the start token comes in addition to 512 tokens, it is 512 predictions. Read carefully which case is meant.');
mc('lastplace','Why would the vector of the first place be a bad basis for sorting a text with GPT?',[
 ['It has seen only the first token',1,'Right. The mask hides everything after it.'],['It is always 0',0,'It holds the first token.'],['It has a smaller width',0,'All places have the same width.'],['It was never trained',0,'It predicts the second token.']],
 'What does the causal mask do?','In BERT, which sees the whole text, the first place is used on purpose.');
mc('measure','What do the two studies on code assistants show together?',[
 ['The effect depends on task, experience and time, so it must be measured where you use it',1,'Right. Small new program, or a large familiar project: that is a difference.'],['One of them must be wrong',0,'They measured different situations.'],['Such tools always make you faster',0,'One study measured the opposite.'],['Such tools never help',0,'The other study found a gain.']],
 'What was different about people and tasks?','A new small server written by many different developers is not the same as a change to a large project one has known for years.');
mc('first','"How does GPT learn without labels?" Which beginning is strongest?',[
 ['"It predicts the next token at every position of ordinary text, so the text itself is the label. To do that well it has to pick up grammar, facts and even mood."',1,'Right. Mechanism first, then the consequence.'],['"It understands the internet."',0,'That explains nothing.'],['"With reinforcement learning."',0,'That may come later, but not here.'],['"It uses unsupervised learning, which means without supervision."',0,'It only repeats the question.']],
 'Which answer names the exact task?','A good example for the second sentence is the number that knew the mood of a review.');
};
