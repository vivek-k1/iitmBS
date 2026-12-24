module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const l3=a=>a.map(x=>r(x)).join(', '),sm=a=>{const e=a.map(Math.exp),s=e.reduce((x,y)=>x+y,0);return e.map(x=>x/s)};
group('Compute');
num('Loss of two gaps','objective',[[.5,.2],[.3,.6],[.05,.4]],(a,b)=>{const L=-(Math.log(a)+Math.log(b))/2;return{
 q:`<p>Two tokens are masked. The model gives the right ones the probabilities ${r(a)} and ${r(b)}. What is the average loss?</p>`,a:L,
 w:[[2*L,'That is the sum. Divide by the number of gaps.'],[-Math.log((a+b)/2),'Take the logarithms first, then the average.'],[-L,'The loss has a minus in front, so it is positive.']],
 h:'Negative logarithm of each, then the average.',s:`<p>$(${r(-Math.log(a))}+${r(-Math.log(b))})/2=${r(L)}$.</p>`}});
num('How many of each?','eighty',[[2000],[1000],[4000]],n=>({
 q:`<p>A text has ${n} tokens. How many of them does BERT replace by a random token on average?</p>`,a:n*.015,tol:.1,
 w:[[n*.1,'10 per cent of the chosen tokens, not of all.'],[n*.15,'That is how many are chosen altogether.'],[n*.12,'These become the mask.']],
 h:'First 15 per cent, then 10 per cent of those.',s:`<p>$0.15\\cdot${n}=${n*.15}$ are chosen, and $0.1\\cdot${n*.15}=${n*.015}$ become random.</p>`}));
num('A small encoder','config',[[10000,256,256,6],[20000,512,128,4],[8000,128,512,2]],(v,t,d,L)=>({
 q:`<p>Vocabulary ${v}, two pieces, longest text ${t}, width ${d}, inner width ${4*d}, ${L} layers. How many weights are there without biases and normalisations?</p>`,a:(v+2+t)*d+L*12*d*d,tol:.5,
 w:[[(v+2+t)*d,'These are only the embeddings.'],[L*12*d*d,'The embeddings are missing.'],[(v+t)*d+L*12*d*d,'The two vectors for the pieces are missing.'],[(v+2+t)*d+12*d*d,'Count all layers.']],
 h:'Embeddings plus layers. One layer has twelve squares of the width.',s:`<p>$(${v}+2+${t})\\cdot${d}=${(v+2+t)*d}$ and $${L}\\cdot12\\cdot${d}\\cdot${d}=${L*12*d*d}$. Together ${(v+2+t)*d+L*12*d*d}.</p>`}));
group('Understand');
mcq('Why not predict the next word?','right','Why can BERT not be trained like GPT, by predicting the next word?',[
 ['Every place sees the next word, so it could simply copy it',1,'Right. The task would be pointless.'],['It has no softmax',0,'It uses one for the gaps.'],['It has too few weights',0,'The size is not the reason.'],['It cannot process whole sentences',0,'That is exactly what it does.']],
 'What does an encoder see?','Either you hide the future with a causal mask, or you hide words with gaps.');
mcq('Which places count?','objective','A text has 100 tokens, 15 are chosen. The model names a wrong word at a place that was not chosen. What happens to the loss?',[
 ['Nothing',1,'Right. Only the chosen places enter it.'],['It rises a little',0,'This place is not asked.'],['It becomes infinite',0,'Not even for a chosen place, as long as the probability is above 0.'],['It falls',0,'It does not change.']],
 'Over which places is the sum?','The other places help with guessing, but they are not tested.');
mcq('Ten per cent unchanged','eighty','What is the use of asking for tokens that have not been changed?',[
 ['The model learns to represent ordinary visible words too, as in real use',1,'Right. In real use nothing is masked.'],['It saves computing time',0,'The work is the same.'],['It makes the training text longer',0,'The length stays.'],['It hides mistakes',0,'It does not concern mistakes.']],
 'What does the text look like in real use?','The model does not know which visible words it will be asked about. So it must understand all of them.');
mcq('Minus infinity?','notmask','What would go wrong if the hidden words were blocked for all others in the attention, but left in the input?',[
 ['At its own place the model would still have the word in the input',1,'Right. The shortcut passes it on directly.'],['The softmax would fail',0,'It can deal with blocked cells.'],['The text would become shorter',0,'The places remain.'],['Nothing, it is the same',0,'The content would still be there.']],
 'Where does the word itself go in?','The content must be removed from the input. That is why there is a token for "something is missing here".');
mcq('One text only','input','You fine-tune BERT on single sentences. Which vector for the piece do the tokens get?',[
 ['All get the vector of piece A',1,'Right. There is no piece B.'],['None at all',0,'The input is always a sum of three vectors.'],['A random one',0,'Then the model would be confused.'],['Half A, half B',0,'There is only one sentence.']],
 'How did a text without a partner begin in pre-training?','This way the input looks as it did in pre-training.');
multiq('Frozen model','frozen','You use BERT frozen, with a logistic regression on top. What is true?',[
 ['The vectors can be computed once and stored',1],['Only the regression is trained',1],['It usually reaches a little less than full fine-tuning',1],['Some words are masked during this training',0],['The weights of BERT change slightly',0]],
 'What does "frozen" mean?','It is a fast first attempt. If it is good enough, you save a lot of work.');
mcq('Independent guesses','limits','"The [MASK] bird catches the [MASK]." BERT gives "early" and "worm". What did it not use for the second gap?',[
 ['That it had filled the first gap with "early"',1,'Right. Both guesses are made at the same time.'],['The word "bird"',0,'It sees all visible words.'],['The word "catches"',0,'It is visible.'],['The position of the gap',0,'It knows the position.']],
 'Which information does not exist yet during the calculation?','That is why gap filling is a poor way to write long texts.');
group('Real situations');
mcq('Ten million reviews','modern','A shop wants to sort ten million reviews a day into three classes. There are 5000 labelled ones. What fits best?',[
 ['A small fine-tuned encoder',1,'Right. Fixed classes, enough labels, large amounts.'],['A very large chat model for each review',0,'It works, but costs far more for each text.'],['An encoder with a decoder',0,'Nothing has to be written.'],['Pre-training your own model',0,'5000 labels are enough to adjust an existing one.']],
 'Does anything have to be written?','A large model can still help, for example to create more labels or to check doubtful cases.');
mcq('Two labels at once','heads','Reports from a clinic are to be marked with "heart", "lung" and "urgent". Several can be true. A softmax is used, and "urgent" is often missing. Why?',[
 ['The softmax makes the labels compete for a sum of 1',1,'Right. One sigmoid for each label solves it.'],['BERT does not know medical words',0,'Then all labels would suffer.'],['[CLS] has seen only the first word',0,'It sees everything.'],['There are too few layers',0,'The head is the problem.']],
 'What do the outputs of a softmax add up to?','With sigmoids, "heart" can have 0.9 and "urgent" 0.8 at the same time.');
mcq('Hindi search','modern','For a search in Hindi documents, somebody suggests ModernBERT, because it is new and reads long texts. What do you say?',[
 ['It was trained on English and code; take a multilingual encoder and compare',1,'Right. Language comes before length.'],['Good, newer is better',0,'Not for a language it has not learned.'],['Encoders are not suitable for search',0,'Search is one of their main uses.'],['Translate all documents first, there is no other way',0,'Multilingual encoders exist.']],
 'What text has the model read?','Build a small test with real questions and the documents that should be found.');
mcq('Empty answer','span','In a question system, the most probable end often lies before the most probable start. What does it probably mean?',[
 ['The paragraph contains no clear answer',1,'Right. The system should say so.'],['The answer has to be read backwards',0,'An end before the start is not a piece of text.'],['The model has been damaged',0,'It is only unsure.'],['The question was too short',0,'That may be, but it does not follow.']],
 'What would a person say if the text contains no answer?','Returning nothing is better than returning a wrong piece. You can also set a minimum for the product of both probabilities.');
mc('whyenc','Why is a causal mask a disadvantage when you mark names in a finished text?',[
 ['The words after a name often show what it is',1,'Right. As with "Nothing has shipped".'],['It makes the model slower',0,'The amount of work is similar.'],['It hides the name itself',0,'Each word may see itself.'],['It changes the order of the words',0,'It hides, it does not move.']],
 'Where is the clue in the example with "Nothing"?','For the first word of a text, a causal model has no context at all.');
nm('split',[[400],[1000],[200]],n=>({
 q:`<p>A text has ${n} tokens. How many of them become <code>[MASK]</code> on average?</p>`,a:n*.12,tol:.1,
 w:[[n*.15,'These are all chosen tokens. 80 per cent of them are masked.'],[n*.8,'80 per cent of the chosen ones, not of all.']],h:'15 per cent, and 80 per cent of those.',s:`<p>$0.15\\cdot0.8\\cdot${n}=${n*.12}$.</p>`}));
nm('lossq',[[.14,.23],[.5,.5],[.9,.1]],(a,b)=>({
 q:`<p>The right words of two gaps get the probabilities ${r(a)} and ${r(b)}. What is the sum of the two losses, not the average?</p>`,a:-Math.log(a)-Math.log(b),
 w:[[-(Math.log(a)+Math.log(b))/2,'That is the average.'],[-Math.log(a+b),'Take each logarithm on its own.']],h:'Two negative logarithms.',s:`<p>$${r(-Math.log(a))}+${r(-Math.log(b))}=${r(-Math.log(a)-Math.log(b))}$.</p>`}));
nm('tokens',[[5,7],[10,12],[3,20]],(a,b)=>({
 q:`<p>Sentence A has ${a} tokens, sentence B has ${b}. How long is the input with all special tokens?</p>`,a:a+b+3,tol:.1,
 w:[[a+b,'The special tokens are missing.'],[a+b+2,'There is a [SEP] after each of the two sentences.']],h:'One token at the front, one after each sentence.',s:`<p>$${a}+${b}+3=${a+b+3}$: <code>[CLS]</code> and two <code>[SEP]</code>.</p>`}));
nm('emb',[[512,768],[256,128],[1024,512]],(t,d)=>({
 q:`<p>How many weights do the vectors for positions and for the two pieces have together, with at most ${t} tokens and width ${d}?</p>`,a:(t+2)*d,tol:.5,
 w:[[t*d,'The two pieces are missing.'],[(t+1)*d,'There are two pieces, A and B.']],h:'One vector each.',s:`<p>$(${t}+2)\\cdot${d}=${(t+2)*d}$. Compared with the vocabulary, this is little.</p>`}));
nm('spanq',[[[.6,.3,.1],[.2,.5,.3]],[[.1,.7,.2],[.5,.2,.3]],[[.2,.5,.3],[.1,.3,.6]]],(s,e)=>{let b=0,f=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++){if(j>=i)b=Math.max(b,s[i]*e[j]);f=Math.max(f,s[i]*e[j])}return{
 q:`<p>Three words have the start probabilities ${l3(s)} and the end probabilities ${l3(e)}. What is the largest allowed product?</p>`,a:b,tol:.0021,
 w:[[f,'In this pair the end lies before the start.'],[Math.max(...s),'Multiply start and end.']],h:'The end may not lie before the start.',s:`<p>The best allowed pair has ${r(b)}.</p>`}});
mc('sigmoid','A news text can belong to "sport" and "business" at the same time. What should the head use?',[
 ['One sigmoid for each label',1,'Right. Each label is decided on its own.'],['One softmax over all labels',0,'Then they would have to share a sum of 1.'],['Two [CLS] tokens',0,'One vector is enough for several decisions.'],['A causal mask',0,'It has nothing to do with labels.']],
 'Do the labels exclude each other?','A softmax fits if exactly one class is right.');
mc('choice','Which task is a poor fit for BERT?',[
 ['Writing a reply to an e-mail',1,'Right. It gives vectors, not new text.'],['Marking names of medicines in a report',0,'One answer for each word: very suitable.'],['Finding out whether two questions mean the same',0,'It was even trained on pairs.'],['Sorting e-mails into folders',0,'This is a classic task for it.']],
 'Where does a text of unknown length have to be created?','It could choose a fitting reply from a list, however.');
mc('tenmillion','Why do encoders still run in so many systems although chat models can do more?',[
 ['For sorting and searching they are good enough and far cheaper for each text',1,'Right. With millions of texts, the price decides.'],['They know more facts',0,'Large models know far more.'],['They write better',0,'They do not write at all.'],['Nobody has had time to replace them',0,'New encoders are still being developed.']],
 'What does it cost to read ten million texts?','Often both work together: an encoder finds, a large model writes.');
mc('first','"What does bidirectional mean in BERT?" Which beginning is strongest?',[
 ['"Every token attends to tokens on both sides at once. So it cannot be trained on the next word, and it learns by filling masked gaps instead."',1,'Right. Meaning and consequence in two sentences.'],['"It reads the text once forwards and once backwards."',0,'Older recurrent models did that. BERT sees everything at once.'],['"It can translate in both directions."',0,'It has nothing to do with languages.'],['"It is better than GPT."',0,'For writing it is not.']],
 'Which answer distinguishes BERT from two recurrent networks side by side?','The mention of the older models would be a good addition: there, the two directions were computed separately and only joined afterwards.');
};
