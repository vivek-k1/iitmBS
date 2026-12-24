module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const mean=P=>P.reduce((a,p)=>a-Math.log(p),0)/P.length;
group('Compute');
num('Loss of BART','every',[[[.8,.5,.4,.9],[1,2]],[[.6,.3,.7,.5],[1,3]],[[.9,.2,.6,.8],[1,2]]],(P,H)=>({
 q:`<p>BART rewrites four tokens. The correct ones get the probabilities ${P.map(p=>r(p)).join(', ')}. Tokens ${H.map(i=>i+1).join(' and ')} had been hidden. What is the loss with the natural logarithm?</p>`,a:mean(P),tol:.006,
 w:[[mean(H.map(i=>P[i])),'That counts only the hidden places. BART counts all.'],[mean(P)*4,'Divide by the number of tokens.'],[-Math.log(P.reduce((a,b)=>a+b,0)/4),'Take the logarithms first, then the average.']],
 h:'Average of $-\\ln p$ over all four.',s:`<p>The four values of $-\\ln p$ are ${P.map(p=>r(-Math.log(p),3)).join(', ')}. Their average is ${r(mean(P),3)}.</p>`}));
num('Weights in the layers','sizes',[[12,768],[24,1024],[36,1280]],(L,d)=>({
 q:`<p>A version of GPT-2 has ${L} layers and the width ${d}. About how many million weights are in its layers, with $12d^2$ for each layer?</p>`,a:12*d*d*L/1e6,tol:.6,
 w:[[12*d*d/1e6,'That is a single layer.'],[4*d*d*L/1e6,'That is only the attention. The feed-forward part is twice as large and missing.']],
 h:'Layers times twelve times the width squared.',s:`<p>$${L}\\cdot12\\cdot${d}^2=${12*d*d*L}$, so about ${r(12*d*d*L/1e6,1)} million.</p>`}));
num('Correct accusations','staged',[[1000,50],[2000,40],[500,10]],(n,k)=>{const t=.9*k,f=.1*(n-k);return{
 q:`<p>A program finds 90 per cent of the machine texts and wrongly accuses 10 per cent of the human ones. Among ${n} texts, ${k} are from a machine. What share of the accusations is correct?</p>`,a:t/(t+f),tol:.006,
 w:[[.9,'That is the share of machine texts that are found.'],[k/n,'That is the share of machine texts among all.']],
 h:'Count the correct and the wrong accusations.',s:`<p>Correct: $0.9\\cdot${k}=${r(t)}$. Wrong: $0.1\\cdot${n-k}=${r(f)}$. Share: $${r(t)}/${r(t+f)}=${r(t/(t+f),3)}$.</p>`}});
group('Understand');
mcq('One gap','spans','BART sees "The [M] cat sleeps". The original was "The cat sleeps". Is this possible?',[
 ['Yes, a gap may cover zero tokens',1,'Right. The model must also learn that nothing is missing.'],['No, each gap hides exactly one token',0,'That is BERT.'],['No, at least two tokens must be hidden',0,'The length is drawn at random and may be 0.'],['Only at the end of a sentence',0,'It may happen anywhere.']],
 'What lengths can a span have?','So the length of each gap is part of the task.');
multiq('BART or BERT','every','What is true for BART but not for BERT?',[
 ['It has a decoder',1],['The loss covers all tokens of the output',1],['One gap can hide several tokens',1],['It reads the input in both directions',0],['It learns from text without labels',0]],
 'Two of the statements are true for both.','Both read in both directions, and both need no labels.');
mcq('Delete or hide','five','Why is deleting tokens harder to repair than hiding them?',[
 ['The place of the gap must be found too',1,'Right. There is no mark.'],['More tokens are lost',0,'The number can be the same.'],['The decoder cannot see the input',0,'It sees it in both cases.'],['Deleted tokens are not in the vocabulary',0,'They are ordinary tokens.']],
 'What is left in the text in each case?','Both leave the words around the gap, but only one shows where it is.');
mcq('Where is the task?','condition','Where does GPT-2 store which task it should do right now?',[
 ['In the input text',1,'Right. The task is just more text.'],['In a row of weights for each task',0,'No weight is changed.'],['In a separate output layer',0,'The layer for the next token serves all tasks.'],['In the loss',0,'There is no training during use.']],
 'What changes between a summary and a translation?','That is why the same model can switch tasks from one request to the next.');
mcq('The links of Reddit','karma','Why did the authors only take pages linked in posts with at least 3 points?',[
 ['Somebody had found them useful, a cheap sign of quality',1,'Right. People did the sorting without knowing it.'],['Because these pages are short',0,'The length did not matter.'],['Because they contain labelled tasks',0,'There are no labels.'],['To train only on Reddit conversations',0,'The linked pages were used, not the posts.']],
 'What do the points tell you?','The price is a certain point of view: what the users of one platform like.');
mcq('A strange omission','karma','Why was Wikipedia removed from the training text, although it is good text?',[
 ['Many tests are built from it, and the model might already know them',1,'Right. Otherwise the results would look too good.'],['It is too long',0,'It is small compared with the web.'],['It may not be copied',0,'Its licence allows it.'],['It is not in English',0,'The English part is large.']],
 'What do many question sets consist of?','Test questions in the training text are called contamination.');
mcq('What grew with size?','direction','What did the authors conclude from the four sizes?',[
 ['Larger models do these tasks better, and even the largest had room left',1,'Right. That was the invitation to go on.'],['Beyond 355 million weights nothing changes',0,'It kept rising.'],['Small models summarise better',0,'The opposite.'],['The largest had memorised its text completely',0,'It still had not learned everything the text offers.']],
 'What does "underfit" mean?','The loss on the training text was still high, so there was more to learn.');
group('Real situations');
mcq('Faithful or fluent','headlines','You measure news summaries with ROUGE and get a very good value. A reader finds an invented number. How do the two fit together?',[
 ['ROUGE counts common word sequences and hardly notices one wrong number',1,'Right. One word among fifty.'],['ROUGE must be broken',0,'It does what it is made for.'],['The reader must be wrong',0,'Look into the source.'],['Good values rule out inventions',0,'That is exactly what they do not do.']],
 'What does the score compare?','So names and numbers need a check of their own.');
mcq('Accused','staged','A school wants to punish pupils if a detector says "machine" with 95 per cent accuracy. What do you point out?',[
 ['If few texts come from machines, most accusations can be wrong',1,'Right. The many honest pupils produce many false alarms.'],['95 per cent is always enough',0,'It depends on how common the case is.'],['Detectors never find anything',0,'They find something, but not reliably enough for a punishment.'],['Only long texts should be tested',0,'It helps a little, but the main problem stays.']],
 'Compute it for 1000 texts, of which 20 are from a machine.','A detector can give a reason for a conversation, not a judgement.');
mcq('Prompt or training?','copies','A shop gets 2 million product texts a month and sorts them into 40 fixed groups. It has 50000 sorted examples. What do you suggest?',[
 ['A small fine-tuned model, with the prompt solution as a comparison',1,'Right. Fixed task, many examples, high volume.'],['Only a large model with a long prompt',0,'It works, but every one of the 2 million texts pays for it.'],['Pre-train a model of your own',0,'Far too expensive for sorting.'],['Forty separate models',0,'One model with forty outputs is enough.']],
 'How often is the task repeated, and are there labels?','With only ten examples and a new task each week, the prompt would win.');
mcq('Old letters','halves','A museum has scanned letters. The reading program confuses many characters. Which finished model is the best start for correcting them?',[
 ['BART: it reads all of it and writes a repaired version',1,'Right. That is what it was trained for.'],['BERT: it reads in both directions',0,'It cannot write a new text of another length.'],['GPT: it writes fluently',0,'It has never learned to repair a given text.'],['A decision tree',0,'It does not write text.']],
 'Which one learned to undo damage?','With typical scanning errors in the training pairs it gets better still.');
mc('fit','Which kind of model learns to give back a text from a damaged version?',[
 ['One with an encoder and a decoder, such as BART',1,'Right. One half reads, the other writes.'],['Only an encoder, such as BERT',0,'It fills gaps, but it does not write a text.'],['Only a tokenizer',0,'It has no idea of the content.']],
 'Reading and writing are both needed.','A pure decoder can also learn it if the damaged text is simply put in front.');
mc('gap','The original is "We went home late yesterday". Which damaged text is possible with hidden spans?',[
 ['We [M] yesterday',1,'Right. One [M] for "went home late".'],['We [M] [M] [M] yesterday',0,'That is the hiding of single tokens. A span gets only one mark.'],['yesterday late home went We',0,'Nothing is hidden here.'],['We went home late yesterday [E]',0,'There is no damage at all.']],
 'One mark for the whole span.','The decoder must find out that three words were missing.');
nm('loss',[[[.5,.25,.5]],[[.8,.4,.2]],[[.9,.3,.6]]],P=>({
 q:`<p>BART gives the three correct words the probabilities ${P.map(p=>r(p)).join(', ')}. Only the second was hidden. What is the loss?</p>`,a:mean(P),tol:.006,
 w:[[-Math.log(P[1]),'BART counts all three words.'],[mean(P)*3,'Divide by 3.']],h:'Average over all.',s:`<p>$(${P.map(p=>r(-Math.log(p),3)).join('+')})/3=${r(mean(P),3)}$.</p>`}));
mc('zero','What happens to the weights of GPT-2 when you write "TL;DR:" under a text?',[
 ['Nothing. Only the input is different',1,'Right. That is what zero-shot means.'],['They are adjusted to summaries',0,'That would be fine-tuning.'],['The last layer is replaced',0,'There is only the one layer for the next token.'],['Half of them are switched off',0,'All of them take part.']],
 'Is there a training step?','For the next request, the model is exactly the same again.');
nm('params',[[50257,768],[50257,1024],[50257,1280]],(V,d)=>({
 q:`<p>How many million weights does the table of words have with ${V} entries and the width ${d}?</p>`,a:V*d/1e6,tol:.06,
 w:[[12*d*d/1e6,'That is about one layer.'],[1024*d/1e6,'That is the table of positions.']],h:'Entries times width.',s:`<p>$${V}\\cdot${d}=${V*d}$, so about ${r(V*d/1e6,1)} million.</p>`}));
mc('tldr','GPT-2 with "TL;DR:" gets 21.4 for its summaries, three random sentences get 21.0. What is a fair conclusion?',[
 ['The mark clearly steers the model, but as a summariser it is not usable yet',1,'Right. Without the mark it had only 15.0.'],['GPT-2 summarises as well as a person',0,'It is as good as chance here.'],['The mark has no effect',0,'From 15.0 to 21.4 is a large effect.']],
 'Compare two pairs of numbers.','A simple comparison such as random sentences belongs to every evaluation.');
nm('detector',[[1000,100],[1000,20],[400,40]],(n,k)=>{const t=.95*k,f=.05*(n-k);return{
 q:`<p>${n} texts, ${k} of them from a machine. The program finds 95 per cent of these and wrongly accuses 5 per cent of the human ones. How many people are wrongly accused?</p>`,a:f,tol:.51,
 w:[[.05*k,'The wrong accusations hit the human texts.'],[t,'Those are the correct accusations.']],h:'Five per cent of the human texts.',s:`<p>$0.05\\cdot${n-k}=${r(f)}$. In comparison, ${r(t)} accusations are correct.</p>`}});
mc('first','"Is an encoder with a decoder better than a decoder alone?" Which beginning is strongest?',[
 ['"It depends on the task. With a fixed input and a new output, such as a translation, both halves are natural. For open use from a prompt, a decoder alone has become the standard."',1,'Right. It names a criterion and the current state.'],['"Yes, because it has more parts."',0,'More parts are not a reason.'],['"No, nobody uses encoders any more."',0,'Encoders run in search and in translation.'],['"Both are the same."',0,'They differ in what may look at what.']],
 'What does each half do?','A good addition: with the same number of weights, a decoder uses all of them for every token.');
};
