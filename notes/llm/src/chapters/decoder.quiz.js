module.exports=({group,num,mcq,multiq,mc,multi,nm,r,par})=>{
const sm=a=>{const e=a.map(Math.exp),s=e.reduce((x,y)=>x+y,0);return e.map(x=>x/s)},l3=a=>a.map(x=>r(x)).join(',\\ ');

group('Compute');
num('A masked row','minus',[[[1,0,2,3]],[[0,2,1,1]],[[2,1,1,3]]],s=>{const w=sm(s.slice(0,2)),f=sm(s);return{
 q:`<p>In a decoder, the second word has the scores $(${l3(s)})$ with the four words. What weight does the first word get after the causal mask?</p>`,a:w[0],
 w:[[f[0],'That is without the mask. The second word may see only two words.'],[sm(s.slice(0,3))[0],'The third word lies in the future.'],[w[1],'That is the weight of the word itself.'],[1,'Only the first row has a weight of 1.']],
 h:'Only the first two scores take part.',s:`<p>$e^{${r(s[0])}}=${r(Math.exp(s[0]))}$ and $e^{${r(s[1])}}=${r(Math.exp(s[1]))}$. The weight is ${r(Math.exp(s[0]))} divided by ${r(Math.exp(s[0])+Math.exp(s[1]))}, which is ${r(w[0])}.</p>`}});
num('Blocked cells','counting',[[10],[8],[32]],T=>({
 q:`<p>A decoder processes ${T} tokens. How many cells of the causal mask are $-\\infty$?</p>`,a:T*(T-1)/2,tol:.4,
 w:[[T*(T+1)/2,'That is the number of allowed cells, with the diagonal.'],[T*T/2,'The diagonal is allowed, so the halves are not equal.'],[T*T,'That is the whole grid.']],
 h:'The diagonal is allowed.',s:`<p>$${T}\\cdot${T-1}/2=${T*(T-1)/2}$.</p>`}));
num('A decoder layer','layer',[[64,256],[256,1024],[128,512]],(d,f)=>({
 q:`<p>Width ${d}, inner width of the feed-forward network ${f}, no biases, each attention with an output matrix. How many weights has one decoder layer without normalisation?</p>`,a:8*d*d+2*d*f,tol:.5,
 w:[[4*d*d+2*d*f,'That is an encoder layer. The decoder has a second attention.'],[8*d*d,'The feed-forward network is missing.'],[8*d*d+d*f,'The feed-forward network has two matrices.']],
 h:'Two attentions and one feed-forward network.',s:`<p>$8\\cdot${d}\\cdot${d}+2\\cdot${d}\\cdot${f}=${8*d*d+2*d*f}$.</p>`}));

group('Understand');
mcq('How often does it run?','runs','An original of 12 tokens becomes a translation of 9 tokens, end token included. How often do encoder and decoder run when the model is used?',[
 ['Encoder once, decoder 9 times',1,'Right. One run for each new token.'],
 ['Encoder 12 times, decoder 9 times',0,'The encoder reads all tokens together.'],
 ['Both once',0,'That is how it is in training.'],
 ['Encoder 9 times, decoder 9 times',0,'The original does not change, so one run is enough.']],
 'What changes from step to step?','The output of the encoder is kept and used again at each step.');
mcq('Parallel or not','forcing','Why can a decoder be trained on all places at the same time?',[
 ['The correct previous words are known in advance',1,'Right. No place has to wait for a prediction.'],
 ['The mask removes all later words from the text',0,'It hides them. This prevents cheating, but knowing the inputs is what makes it parallel.'],
 ['The words of a translation are independent',0,'Each depends on those before it.'],
 ['There are several heads',0,'They have nothing to do with it.']],
 'What would a place otherwise have to wait for?','In real use the next input is the prediction itself, so the places wait again.');
multiq('Teacher forcing','gap','Which statements about teacher forcing are true?',[
 ['It makes learning faster',1],['The model does not practise handling its own mistakes',1],['You can begin with it and later mix in own predictions',1],['It is also used when the finished model writes',0],['It makes the mask unnecessary',0]],
 'Who would give the correct word in real use?','It is the other way round: teacher forcing makes the mask necessary, because the whole correct text is in the input.');
mcq('The place of the mask','before','Somebody sets later weights to 0 after the softmax and then divides each row by its sum. What about the result?',[
 ['It is the same as with minus infinity before the softmax',1,'Right. Dividing by the sum removes the share of the later words.'],
 ['The rows still do not add up to 1',0,'The division takes care of exactly that.'],
 ['The future still leaks through',0,'After the division the later scores cancel out.'],
 ['All weights become equal',0,'Their proportions stay the same.']],
 'Write a weight as $e^{e_j}/\\text{sum}$ and divide by the sum of the allowed ones.','It is correct, only longer. Without the division it is wrong.');
mcq('The diagonal','cheatq','Why may a word look at itself in the decoder?',[
 ['Its input is the previous word of the text, not the one to be predicted',1,'Right. The input is shifted by one place.'],
 ['Because the weight there is always 0',0,'In the first row it is even 1.'],
 ['It may not, the diagonal is blocked',0,'Then the first row would have nothing left.'],
 ['Because the model has already guessed the word',0,'The prediction comes only at the top.']],
 'What is the input at place $t$, and what the target?','At place 2 the input is "Naan", and the target is "transfarmar".');
mcq('Who asks?','where','In a translation from Hindi to English, where do the queries of the cross-attention come from?',[
 ['From the English text written so far',1,'Right. The decoder asks.'],['From the Hindi original',0,'It provides keys and values.'],['From both together',0,'Each side has a fixed role.'],['From the vocabulary',0,'It appears only at the very end.']],
 'Who needs information from whom?','The English text needs information about the Hindi one.');
mcq('The largest single matrix','linear','You double the vocabulary of the original Transformer. Which part grows most?',[
 ['The output matrix, shared with the embeddings',1,'Right. It has one row or column for each entry.'],
 ['The feed-forward networks',0,'They do not know the vocabulary.'],
 ['The attentions',0,'They depend only on the width.'],
 ['The mask',0,'It depends on the length and has no weights.']],
 'Whose size contains $|V|$?','About 18.9 million weights are added.');

group('Real situations');
mcq('Too good to be true','cheatq','A new translation model has a training loss close to 0 after one hour. In use it writes nonsense. What do you check first?',[
 ['The causal mask, and whether the target is shifted by one place',1,'Right. It probably copies the answer from its input.'],
 ['Whether the learning rate is too small',0,'Then the loss would fall slowly.'],
 ['Whether the vocabulary is too large',0,'That does not make a loss close to 0.'],
 ['Nothing, it only needs more data',0,'The loss is already perfect. It learns the wrong thing.']],
 'How can a model predict the next word perfectly without knowing the language?','Test: change the last token. If earlier predictions change, the future is visible.');
mcq('Silence on the recording','whisper','A hospital wants to use automatic transcripts. Some patients speak slowly with long pauses. What is the best rule?',[
 ['Detect and cut silence, keep the recordings and have important passages checked',1,'Right. It attacks a likely cause and keeps the evidence.'],
 ['Trust it, 98 per cent of the segments are right',0,'With a hundred segments in one conversation, an error is likely.'],
 ['Delete the recordings after the transcript for privacy',0,'Then nobody can find an invented sentence.'],
 ['Forbid pauses',0,'The people with a speech disorder would suffer most.']],
 'How would anybody notice an invented sentence?','With an error rate of 1.4 per cent, a conversation of 100 segments stays free of errors with a probability of only about 0.24, if the errors are independent.');
mcq('A list goes astray','gap','A model writes long lists well for ten entries. Then one entry is wrong, and everything after it is too. What is a good explanation?',[
 ['It continues its own mistake, something it hardly saw in training',1,'Right. This is the gap between training and use.'],
 ['The mask blocks the first entries',0,'It blocks only later ones.'],
 ['The encoder has stopped',0,'It has long finished its work.'],
 ['The vocabulary is used up',0,'Words are never used up.']],
 'What was the previous word in training, and what is it now?','Remedies: shorter pieces, a check in between, or several attempts from which you choose.');
mcq('Which design?','cross','You build a system that writes a short report from an X-ray picture. Which design from this chapter fits directly?',[
 ['An encoder for the picture and a decoder with cross-attention for the text',1,'Right. Source and target are of different kinds.'],
 ['Only an encoder',0,'It reads, but it does not write.'],
 ['Only a decoder without any access to the picture',0,'It would write a plausible report about nothing.'],
 ['A decoder without a mask',0,'It could not be trained sensibly.']],
 'What has to be read, and what has to be written?','Other designs turn the picture into tokens and put them in front of the text. That works too, but it is another construction.');

nm('chain',[[.6,.5,.9],[.4,.8,.7],[.9,.9,.5]],(a,b,c)=>({
 q:`<p>A decoder gives the first word the probability ${r(a)}, the second ${r(b)} and the third ${r(c)}, each time given the words before. How probable is the whole text?</p>`,a:a*b*c,tol:.002,
 w:[[(a+b+c)/3,'Probabilities in a row are multiplied, not averaged.'],[Math.min(a,b,c),'The smallest one is only an upper limit.']],h:'Multiply.',s:`<p>$${r(a)}\\cdot${r(b)}\\cdot${r(c)}=${r(a*b*c,4)}$. Long texts therefore have tiny probabilities.</p>`}));
mc('input3','The correct text is "je suis heureux". In training with teacher forcing, the model predicts "je" and then "content". What is its input at the third place?',[
 ['suis',1,'Right. The correct previous word, whatever was predicted.'],['content',0,'That would be its input in real use.'],['heureux',0,'That is what it should predict now.'],['je',0,'That was the input at the second place.']],
 'Which word stands before the third one in the correct text?','The wrong "content" enters the loss, but not the next input.');
nm('count',[[6],[12],[20]],T=>({
 q:`<p>How many weights can be different from 0 in a decoder with ${T} tokens and one head?</p>`,a:T*(T+1)/2,tol:.4,
 w:[[T*(T-1)/2,'These are the blocked cells. The diagonal is allowed.'],[T*T,'Half of the grid is blocked.']],h:'1 + 2 + 3 and so on.',s:`<p>$${T}\\cdot${T+1}/2=${T*(T+1)/2}$.</p>`}));
mc('row3','The third of four words has the scores $(1,\\ 2,\\ 0,\\ 2)$. How does its row look after the causal mask, before the softmax?',[
 ['$(1,\\ 2,\\ 0,\\ -\\infty)$',1,'Right. The 0 is an ordinary score and stays.'],['$(1,\\ 2,\\ -\\infty,\\ -\\infty)$',0,'The word may look at itself.'],['$(1,\\ 2,\\ 0,\\ 0)$',0,'A score of 0 still gives a positive weight.'],['$(-\\infty,\\ -\\infty,\\ 0,\\ 2)$',0,'The earlier words are allowed, the later ones are not.']],
 'What is $e^0$?','A score of 0 means $e^0=1$, so this word gets a real weight. Only $-\\infty$ gives 0.');
nm('crossshape',[[7,12],[20,15],[9,30]],(a,b)=>({
 q:`<p>The original has ${a} tokens, the translation so far has ${b}. How many scores does one head of the cross-attention compute?</p>`,a:a*b,tol:.4,
 w:[[b*b,'That is the masked self-attention, before masking.'],[a*a,'That is the encoder.'],[b*(b+1)/2,'There is no causal mask here.'],[a+b,'Each asks each: multiply.']],h:'One row for each asking token, one column for each token of the original.',s:`<p>$${b}\\cdot${a}=${a*b}$.</p>`}));
nm('outsize',[[256,10000],[512,30000],[768,50000]],(d,v)=>({
 q:`<p>A model has width ${d} and a vocabulary of ${v} entries. How many weights does the output matrix have, without biases?</p>`,a:d*v,tol:.5,
 w:[[v,'Each score needs a weight for every number of the vector.'],[d*d,'The matrix leads from the width to the vocabulary.']],h:'Width times vocabulary.',s:`<p>$${d}\\cdot${v}=${d*v}$.</p>`}));
mc('silence','Why can a decoder produce text for a silent recording?',[
 ['At each step the softmax hands out its probability to some token, whatever the input says',1,'Right. Unless it learned to choose the end token or a sign for silence.'],
 ['Because the mask shows it the future',0,'The mask hides the future.'],
 ['Because the encoder writes the text',0,'The encoder only reads.'],
 ['Because the vocabulary is too small',0,'The size has nothing to do with it.']],
 'What do the probabilities always add up to?','Doing nothing is not built in. It has to be learned like everything else.');
mc('first','"What does the decoder do that the encoder does not?" Which beginning is strongest?',[
 ['"It writes token by token. So it may look only backwards, which the causal mask ensures, and it has a second attention to look at the source."',1,'Right. Task first, then both parts that follow from it.'],
 ['"It has more parameters."',0,'True, but it is a consequence and not the point.'],
 ['"It is the encoder in reverse."',0,'It does not undo the encoder.'],
 ['"It has a mask, a cross-attention, a softmax and a linear layer."',0,'A list without reasons.']],
 'Which answer explains why the parts exist?','From the task, you can derive the parts. This also helps if you forget one.');
};
