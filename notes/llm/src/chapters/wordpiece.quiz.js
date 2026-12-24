const B=require('../bpe.js'),W=require('./wordpiece.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const list=C=>C.map(([w,n])=>`${w} (${n})`).join(', ');
group('Compute');
num('A score','problem',[[12,30,20],[5,9,6],[8,40,10]],(ab,a,b)=>({
 q:`<p>A pair occurs ${ab} times. Its first part occurs ${a} times, its second ${b} times. What is the WordPiece score?</p>`,a:ab/(a*b),tol:.0006,
 w:[[ab/(a+b),'Multiply the two counts, do not add them.'],[ab/a,'The second part belongs in the denominator too.'],[a*b/ab,'Turn the fraction over.']],
 h:'Pair divided by the product of both parts.',s:`<p>$${ab}/(${a}\\cdot${b})=${r(ab/(a*b),4)}$.</p>`}));
num('Two pieces','many',[[.2,.1,.03],[.05,.3,.01],[.1,.1,.02]],(a,b,c)=>({
 q:`<p>$p(\\text{sun})=${r(a)}$, $p(\\text{set})=${r(b)}$ and $p(\\text{sunset})=${r(c)}$. What is the probability of the better of the two cuts of "sunset"?</p>`,a:Math.max(a*b,c),tol:.0006,
 w:[[Math.min(a*b,c),'The larger one wins.'],[a+b,'The probabilities of the pieces are multiplied.']],
 h:'Compare the product with the whole word.',s:`<p>In two pieces: $${r(a)}\\cdot${r(b)}=${r(a*b)}$. In one piece: ${r(c)}. The better one has ${r(Math.max(a*b,c))}.</p>`}));
num('One step of Viterbi','viterbi',[[-2,-5.5,-3,-4],[-1.5,-3,-2,-2.5],[-4,-6,-1.5,-4.5]],(b1,b2,p1,p2)=>{const x=b1+p2,y=b2+p1,a=Math.max(x,y);return{
 q:`<p>You know $B(1)=${r(b1)}$ and $B(2)=${r(b2)}$. The third letter alone has $\\ln p=${r(p1)}$, letters 2 and 3 together have $\\ln p=${r(p2)}$. There is no piece for all three. What is $B(3)$?</p>`,a,tol:.011,
 w:[[Math.min(x,y),'The larger sum wins, the one closer to 0.'],[b1*p2,'Logarithms are added.'],[b1+b2+p1,'Take one earlier place and one piece.']],
 h:'Two ways: from place 1 with two letters, from place 2 with one.',s:`<p>From place 1: $${r(b1)}${r(p2)}=${r(x)}$. From place 2: $${r(b2)}${r(p1)}=${r(y)}$. The larger one is ${r(a)}.</p>`}});
group('Understand');
mcq('Rare but faithful','problem','In a text, "q" occurs 10 times and is always followed by "u". "t h" occurs 500 times, but "t" and "h" also occur 3000 and 2000 times. "u" occurs 200 times. What does WordPiece merge first?',[
 ['"q u"',1,'Right. 10/(10·200) is 0.005, for "t h" it is about 0.00008.'],['"t h"',0,'BPE would. Its parts are frequent without each other.'],['Both together',0,'One pair for each step.'],['Neither, "q" is too rare',0,'Rare parts are even an advantage here.']],
 'Compute both scores.','WordPiece rewards parts that hardly ever occur without each other.');
mcq('What must be stored?','longest','What does WordPiece need in order to cut a new word?',[
 ['Only the finished vocabulary',1,'Right. It searches for the longest entry each time.'],['The rules in their order',0,'BPE needs those.'],['The probability of each piece',0,'The unigram method needs those.'],['The training text',0,'It is no longer needed.']],
 'How does it proceed?','That is why the same vocabulary can give other cuts with another method.');
mcq('Unknown','hash','The vocabulary has "sun", "##ny" and all letters except "z", also with ##. What happens with "sunzy"?',[
 ['The whole word becomes [UNK]',1,'Right. One dead end is enough.'],['sun, [UNK], ##y',0,'In WordPiece the whole word is given up.'],['sun, ##ny',0,'That is another word.'],['The z is left out',0,'Nothing is left out silently.']],
 'What if no piece fits in the middle?','With bytes as in GPT-2, this cannot happen.');
mcq('Few or many pieces','many','Why does the unigram method usually prefer long pieces?',[
 ['Each further piece multiplies by a number below 1',1,'Right. So fewer factors usually win.'],['Long pieces always have a larger probability',0,'Usually a smaller one. But there are fewer factors.'],['It searches for the longest piece first',0,'WordPiece does that.'],['Short pieces are forbidden',0,'Single letters always stay in the vocabulary.']],
 'What does the product look like with many factors?','If a long piece is extremely rare, two frequent short ones can still win.');
multiq('SentencePiece','stream','What is true for SentencePiece?',[
 ['It treats the space as an ordinary sign',1],['The spaces can be restored from the pieces',1],['It can learn with BPE or with unigram',1],['It needs a separate word finder for Japanese',0],['It only works for English',0]],
 'Does it cut at the spaces before learning?','No, it keeps them as a sign of their own. It only tidies the text a little, for example several spaces in a row.');
mcq('In which direction?','remove','Which method begins with too many pieces and removes some?',[
 ['Unigram',1,'Right. It throws away what is missed least.'],['BPE',0,'It begins with letters and grows.'],['WordPiece',0,'It grows too.'],['All of them',0,'Only one of them shrinks.']],
 'Which one needs the size of a loss for each piece?','Single letters stay in any case, so that every word can still be written.');
mcq('Random cuts','regular','What is the use of cutting the same word differently now and then during training?',[
 ['The model gets used to unusual pieces, for example from typing errors',1,'Right. It depends less on one certain cut.'],['The texts become shorter',0,'Often they become a little longer.'],['The vocabulary becomes smaller',0,'It stays the same.'],['It makes training free of chance',0,'It adds chance.']],
 'What happens to the pieces if somebody mistypes a word?','In use, the best cut is taken again.');
group('Real situations');
mcq('Medical texts','medicine','A clinic wants to sort reports. A general encoder cuts many technical terms into four pieces. What do you do first?',[
 ['Compare it with an existing medical encoder on your own test set',1,'Right. Others have done the expensive part.'],['Train your own tokenizer and put it into the general model',0,'Then the pieces no longer fit the trained rows.'],['Delete all technical terms',0,'They are the most important words.'],['Nothing, cuts never matter',0,'They matter for length, and a little for quality.']],
 'Has somebody already trained a model on such texts?','In the study, a medical vocabulary made the inputs about a quarter shorter in some tasks. The gain in quality was around one point.');
mcq('A vocabulary for a tiny model','llama','A model for a watch has width 128 and 2 million weights in its layers. Somebody suggests the vocabulary of Llama 3 with 128000 entries. What do you say?',[
 ['The table alone would have 16 million weights, far more than the rest',1,'Right. 128000 times 128.'],['Good, larger is better',0,'Not if the table is eight times as large as the model.'],['It does not matter, the table costs nothing',0,'It has to be stored and used.'],['Then the attention becomes slower',0,'Rather faster, since texts are shorter. The table is the problem.']],
 'Vocabulary times width.','A few thousand entries would be more sensible here.');
mcq('Exchange the tokenizer?','llama','A colleague wants to use the tokenizer of Llama 3 for a finished Llama 2 model, because it makes texts shorter. What happens?',[
 ['Nonsense, because the numbers now mean other pieces',1,'Right. Each number belongs to a certain row.'],['The model gets faster and stays as good',0,'It would read completely different pieces.'],['Only rare words suffer',0,'All words suffer.'],['The model adapts by itself',0,'Not without training.']],
 'What does token number 5000 mean in one and in the other?','Many numbers would not even exist, as the old table has only 32000 rows.');
mcq('Lost spaces','stream','Your system cuts programs into words at spaces and joins the answer with single spaces. The Python code no longer runs. Why?',[
 ['The number of spaces has been lost',1,'Right. In Python, indentation has a meaning.'],['Code cannot be processed by language models',0,'It can.'],['The vocabulary is too large',0,'It has nothing to do with it.'],['The model must be larger',0,'The error happens before the model.']],
 'What is thrown away when you split at spaces?','A method that keeps every sign, such as SentencePiece or BPE on bytes, avoids this.');
nm('scoreq',[[[['sing',3],['king',5],['sending',4],['ending',6],['bending',2]],'k i'],[[['sing',3],['king',5],['sending',4],['ending',6],['bending',2]],'d i'],[[['sun',3],['sunny',4],['fun',5],['funny',2],['fan',2]],'s u']],(C,k)=>{const S=B.bpInit(C),x=B.bpScores(S).find(q=>q.k===k),u=B.bpUni(S),[a,b]=k.split(' ');return{
 q:`<p>The words are ${list(C)}. "${a}" occurs ${u.get(a)} times, "${b}" ${u.get(b)} times. What is the score of "${k}"?</p>`,a:x.s,tol:.0006,
 w:[[x.n,'That is only the count of the pair.'],[x.n/u.get(a),'Divide by the second count too.']],h:'First count the pair, weighted by the words.',s:`<p>The pair occurs ${x.n} times. $${x.n}/(${u.get(a)}\\cdot${u.get(b)})=${r(x.s,4)}$.</p>`}});
mc('players','The vocabulary has play, player, ##er and ##s. How does WordPiece cut "players"?',[
 ['player, ##s',1,'Right. The longest beginning wins.'],['play, ##er, ##s',0,'"player" is longer than "play".'],['player, s',0,'Inside a word, the piece carries ##.'],['[UNK]',0,'All parts are there.']],
 'Which is the longest entry at the beginning?','BPE could give another result, since it follows its rules and not the length.');
nm('cut',[[.1,.2,.5],[.3,.1,.2],[.05,.4,.4]],(a,b,c)=>({
 q:`<p>A word is cut into three pieces with the probabilities ${r(a)}, ${r(b)} and ${r(c)}. How probable is this cut?</p>`,a:a*b*c,tol:.0006,
 w:[[a+b+c,'Independent pieces are multiplied.'],[Math.min(a,b,c),'Multiply all three.']],h:'Product.',s:`<p>$${r(a)}\\cdot${r(b)}\\cdot${r(c)}=${r(a*b*c,4)}$.</p>`}));
nm('ways',[[4],[6],[8]],n=>({
 q:`<p>In how many ways can a word of ${n} letters be cut if every part is allowed?</p>`,a:2**(n-1),tol:.4,
 w:[[2**n,'There is one place fewer to cut than there are letters.'],[n-1,'At each place you can cut or not, independently of the others.']],h:'Between two letters you can cut or not.',s:`<p>There are ${n-1} places, so $2^{${n-1}}=${2**(n-1)}$ ways.</p>`}));
mc('back','SentencePiece gives the pieces ▁I, ▁like, ▁tea, s. What was the text?',[
 ['I like teas',1,'Right. Join everything and turn ▁ into a space.'],['I like tea s',0,'There is no ▁ before the s.'],['Iliketeas',0,'The sign ▁ stands for a space.'],['It cannot be known',0,'Exactly this is guaranteed.']],
 'Where are the signs for the space?','The space at the very beginning is removed.');
mc('whichone','You need a tokenizer for texts in English, Hindi, Japanese and Tamil. What is a good beginning?',[
 ['SentencePiece, or BPE on bytes, trained on a balanced mixture of the four',1,'Right. Neither needs spaces, and the mixture decides about the share of each language.'],['Whole words, split at spaces',0,'Japanese has none, and the list would never end.'],['A vocabulary trained only on English',0,'It would cut the other languages into tiny pieces.'],['WordPiece with a separate list for each language',0,'Possible, but laborious, and mixed texts would be difficult.']],
 'Which language has no spaces, and what shapes a vocabulary?','Then count the tokens for the same content in all four languages.');
nm('shorter',[[8000,3.2,4],[6000,3,4],[9000,2.5,3]],(n,a,b)=>({
 q:`<p>A text has ${n} letters. The old tokenizer covers ${r(a)} letters with one token, the new one ${r(b)}. How many tokens do you save?</p>`,a:n/a-n/b,tol:.6,
 w:[[n/b,'That is the new number of tokens.'],[n/a,'That is the old number.'],[n*(b-a),'Divide by the letters for each token.']],h:'Old number minus new number.',s:`<p>$${n}/${r(a)}=${r(n/a)}$ and $${n}/${r(b)}=${r(n/b)}$. You save ${r(n/a-n/b)}.</p>`}));
mc('first','"BPE, WordPiece or unigram: which one is best?" Which beginning is strongest?',[
 ['"The differences in quality are usually small. What matters more is which text the vocabulary was trained on, how large it is, and that it covers our languages."',1,'Right. It answers and shows what really counts.'],['"BPE, because GPT uses it."',0,'A famous user is not a reason.'],['"Unigram, because it is mathematically better founded."',0,'That alone does not make a model better.'],['"It does not matter at all."',0,'For length and cost it does.']],
 'What did the study with the medical words show?','A good addition is the difference in how they cut: rules, longest piece, most probable way.');
};
