const B=require('../bpe.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const list=C=>C.map(([w,n])=>`${w} (${n})`).join(', '),show=k=>k.replace(' ','');
const pc=(C,k)=>B.bpPairs(B.bpInit(C)).get(k)||0;
group('Compute');
num('Count a pair','algo',[[[['hat',3],['that',5],['the',9],['ham',2]],'h a'],[[['tea',6],['team',2],['eat',4],['sea',3]],'e a'],[[['ring',4],['king',3],['rinse',2],['inn',5]],'i n']],(C,k)=>{const a=pc(C,k),[x,y]=k.split(' ');return{
 q:`<p>The training text has the words ${list(C)}. How often does the pair "${k}" occur?</p>`,a,tol:.4,
 w:[[C.filter(([w])=>w.includes(x+y)).length,'Weight each word by its number of occurrences.'],[C.reduce((s,q)=>s+q[1],0),'Not every word contains this pair.']],
 h:'Add up the counts of all words that contain the pair.',s:`<p>${C.filter(([w])=>w.includes(x+y)).map(([w,n])=>`${w}: ${n}`).join(', ')}. Together ${a}.</p>`}});
num('After some merges','sizes',[[900,[40,25,12]],[5000,[310,120,60]],[1200,[90,44,30]]],(n,f)=>{const a=n-f.reduce((x,y)=>x+y,0);return{
 q:`<p>A text has ${n} tokens. BPE merges three pairs, one after the other, and replaces them ${f.join(', ')} times. How many tokens does the text have afterwards?</p>`,a,tol:.4,
 w:[[n-3,'Each merge shortens the text at every replacement.'],[n+3,'The vocabulary grows by 3, the text shrinks.'],[n-2*(n-a),'Two tokens become one, so each replacement saves one.']],
 h:'Each occurrence saves one token.',s:`<p>$${n}-${f.join('-')}=${a}$.</p>`}});
num('Vocabulary','sizes',[[80,5000],[256,32000],[120,10000]],(b,m)=>({
 q:`<p>BPE begins with ${b} signs and makes ${m} merges. How many entries does the vocabulary have, without special tokens?</p>`,a:b+m,tol:.4,
 w:[[m,'The first signs stay in the vocabulary.'],[m-b,'Add them, do not subtract.'],[b*m,'Each merge adds exactly one entry.']],
 h:'One new entry for each merge.',s:`<p>$${b}+${m}=${b+m}$.</p>`}));
group('Understand');
mcq('The first merge','algo','The words are "aab" (3 times) and "ab" (4 times). Which pair does BPE merge first?',[
 ['"a b" with 7',1,'Right. It occurs in both words.'],['"a a" with 3',0,'It occurs only in the first word.'],['"b _" with 4',0,'It also occurs 7 times, not 4. The tie goes to the pair met first.'],['"a _" with 0',0,'No word ends in a.']],
 'Count over both words.','"b _" has 7 as well, but "a b" is met first. In both words it stands before.');
mcq('Frozen','ids','A new word becomes popular a year after a model was trained. What does the tokenizer do with it?',[
 ['It builds it from known pieces',1,'Right. The vocabulary does not change.'],['It adds a new token',0,'It is frozen after training.'],['It deletes the word',0,'With subwords, hardly anything is unknown.'],['It replaces it with a similar word',0,'It knows nothing about meaning.']],
 'Can the list change later?','The model can read the word. What it means has to become clear from the context.');
mcq('What the sign for the end is good for','algo','Why does BPE put a sign at the end of each word?',[
 ['So that an ending differs from the same letters inside a word',1,'Right. "ing" in "king" and in "fingers" are different pieces.'],['So that words become longer',0,'That would be a drawback.'],['Because computers need it',0,'It is a choice of the method.'],['So that rare words are deleted',0,'Nothing is deleted.']],
 'How would you find out where the spaces were?','It also makes it possible to put the text together again with the right spaces.');
multiq('A larger vocabulary','tradeoff','What happens if you double the vocabulary and leave the rest as it is?',[
 ['Texts usually become shorter',1],['The table of embeddings doubles',1],['The softmax has more to rate at each step',1],['Unknown words appear',0],['The attention for each token becomes more expensive',0]],
 'What does each part of the model depend on?','Shorter texts save work in the attention. The table and the softmax cost more. Somewhere in between lies the best size.');
mcq('Bytes','b256','What is the advantage of beginning with bytes instead of letters?',[
 ['Every text in every script can be written',1,'Right. There are only 256 bytes.'],['Texts become shorter',0,'At first they become longer.'],['Bytes have a meaning',0,'A single byte often means nothing.'],['No merges are needed',0,'Then the texts would be endless.']],
 'How many different bytes are there?','The price: a letter in Hindi begins as three pieces and needs merges to become one.');
mcq('Greedy and fixed','orderm','Which statement about cutting with BPE is true?',[
 ['With given rules, each word has exactly one result',1,'Right. Chance has no part in it.'],['BPE tries all ways and takes the best',0,'It only applies its rules in order.'],['The result depends on the sentence around it',0,'Each word is cut on its own.'],['The result is always the shortest one',0,'Nobody checks that.']],
 'What does the algorithm do with a new word?','Other methods rate several ways of cutting. They follow in the next chapter.');
mcq('Four of them','order','The rules are "t h", then "th e". How is "theta" cut, with _ at the end?',[
 ['the, t, a, _',1,'Right. Both rules apply once.'],['th, e, t, a, _',0,'The second rule applies too.'],['the, ta, _',0,'There is no rule for "t a".'],['theta, _',0,'Two rules are not enough for that.']],
 'Apply one rule after the other.','t h e t a _ becomes th e t a _ and then the t a _.');
group('Real situations');
mcq('An unexpected bill','tax','A service in English costs 1000 rupees a day for tokens. It is to be offered in Marathi with the same model, whose vocabulary needs 1.82 times the tokens. All tokens cost the same. What do you plan?',[
 ['About 1820 rupees, and a test with real chats',1,'Right. The ratio comes from formal sentences.'],['1000 rupees, a token is a token',0,'The same content needs more tokens.'],['About 550 rupees',0,'Multiply, do not divide.'],['It cannot be estimated',0,'A rough estimate is possible.']],
 'How many tokens does the same content need?','$1000\\cdot1.82=1820$. The fixed English instructions in front of each chat do not grow, so it may be a little less.');
mcq('Code full of spaces','tradeoff','Your texts are programs with many indented lines. A tokenizer makes one token of each space. What would help?',[
 ['A tokenizer trained on code, which has tokens for runs of spaces',1,'Right. What is frequent gets its own token.'],['A smaller vocabulary',0,'Then the texts would become longer still.'],['Deleting all spaces',0,'In Python this destroys the program.'],['A higher temperature',0,'It does not change the tokens.']],
 'What does BPE merge?','The training text shapes the vocabulary. This holds for code as well as for languages.');
mcq('A list of new words','glitch','A colleague adds 500 company names to the vocabulary of a finished model as whole tokens and uses it at once. The answers about these names are nonsense. Why?',[
 ['The rows of the new tokens have never been trained',1,'Right. To the model they are noise.'],['500 tokens are too many',0,'The number is harmless.'],['Names must not be tokens',0,'They can be.'],['The softmax cannot rate them',0,'It can, but with random weights.']],
 'What stands in the table for a token that nobody has trained?','Without the new tokens, the names would have been built from known pieces and would have worked better.');
mcq('How many r?','ids','A model says that "strawberry" has two r. What is the most likely reason?',[
 ['It sees a few tokens, not the letters',1,'Right. The spelling is hidden inside the numbers.'],['It cannot count to three',0,'It can, with visible things.'],['The word is unknown',0,'It is very common.'],['The temperature is too low',0,'That does not change what it sees.']],
 'What arrives at the model?','If the word is spelled out first, each letter becomes a token of its own, and counting is easier.');
mc('gran','A text has 1000 letters in 200 words. Which pieces give the longest row of tokens?',[
 ['Letters',1,'Right. At least 1000 tokens.'],['Whole words',0,'About 200, the shortest row.'],['Parts of words',0,'Something in between.'],['All the same',0,'The length depends exactly on this.']],
 'How many pieces are there each time?','In the attention, the length counts squared: 1000 against 200 tokens means 25 times as many scores.');
nm('paircount',[[[['sing',3],['king',5],['sending',4],['ending',6],['bending',2]],'e n'],[[['sing',3],['king',5],['sending',4],['ending',6],['bending',2]],'n d'],[[['sing',3],['king',5],['sending',4],['ending',6],['bending',2]],'s i']],(C,k)=>({
 q:`<p>The same five words: ${list(C)}. How often does the pair "${k}" occur before the first merge?</p>`,a:pc(C,k),tol:.4,
 w:[[C.filter(([w])=>w.includes(show(k))).length,'Each word counts as often as it occurs.']],h:'Which words contain it?',s:`<p>${C.filter(([w])=>w.includes(show(k))).map(([w,n])=>`${w}: ${n}`).join(', ')}. Together ${pc(C,k)}.</p>`}));
nm('vocab',[[100,40],[60,500],[256,1000]],(b,m)=>({
 q:`<p>You begin with ${b} signs and want a vocabulary of ${b+m}. How many merges do you need?</p>`,a:m,tol:.4,
 w:[[b+m,'The first signs are already there.']],h:'Each merge adds one.',s:`<p>$${b+m}-${b}=${m}$.</p>`}));
nm('applyq',[[['l o','lo w'],'lowlow'],[['e s','es t','est _'],'best'],[['t h','th e','i n'],'thein']],(M,w)=>{const t=B.bpApply(w,M);return{
 q:`<p>The rules are ${M.map(x=>`"${x}"`).join(', ')}, in this order. How many pieces does "${w}" have, with the sign _ at the end?</p>`,a:t.length,tol:.1,
 w:[[w.length+1,'You have not applied the rules yet.'],[t.length-1,'The sign at the end is a piece too, unless a rule joins it.']],h:'Write the letters with _ and apply one rule after the other.',s:`<p>The pieces are ${t.join(', ')}.</p>`}});
mc('gpt2','GPT-2 has 50257 tokens. Where does the 1 at the end come from?',[
 ['From the token for the end of a text',1,'Right. 256 bytes and 50000 merges give 50256.'],['From an unknown token',0,'With bytes, nothing is unknown.'],['From a rounding error',0,'It is an exact count.'],['From the space',0,'It is one of the 256 bytes.']],
 'What is 256 + 50000?','Special tokens are added at the end and are never made by merging.');
mc('newtok','A word is frequent in the text for the tokenizer, but missing in the text for the model. What happens?',[
 ['It gets a token whose row is hardly trained',1,'Right. The model does not know what to do with it.'],['It gets no token',0,'The tokenizer decides by its own text.'],['The model learns it by itself later',0,'Without text there is nothing to learn.'],['The tokenizer removes it automatically',0,'It does not know the text of the model.']],
 'Who decides about tokens, and who trains the rows?','So check after a small test run which tokens have hardly been used.');
mc('first','"What does a tokenizer do?" Which beginning is strongest?',[
 ['"It cuts text into pieces from a fixed vocabulary and maps them to numbers. The vocabulary is a trade-off between the length of texts and the size of the model, and it decides how well languages are covered."',1,'Right. Task, trade-off and consequence.'],['"It splits the text at the spaces."',0,'That is only the first step of some methods.'],['"It translates words into meanings."',0,'It knows nothing about meaning.'],['"It is part of the neural network."',0,'It is a separate program without gradients.']],
 'Which answer also says why it matters?','A number makes it memorable, for example that Hindi needed 4.78 times the tokens with the vocabulary of GPT-4.');
};
