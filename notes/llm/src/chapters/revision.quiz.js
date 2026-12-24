const V=require('./revision.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r,par})=>{
group('Compute');
num('Attention by hand','attention:hand',[[[2,0,0],[4,8,12]],[[1,1,0],[2,6,10]],[[0,1,2],[3,0,6]]],(s,v)=>{const e=s.map(Math.exp),t=e.reduce((a,b)=>a+b),y=e.reduce((a,x,i)=>a+x/t*v[i],0);return{
 q:`<p>A word has the scores ${s.join(', ')}, already divided by the root. The values are ${v.join(', ')}. What is the output?</p>`,a:y,tol:.011,
 w:[[v.reduce((a,b)=>a+b)/3,'That is the plain average.'],[v[s.indexOf(Math.max(...s))],'Softmax mixes, it does not pick.'],[s.reduce((a,x,i)=>a+x*v[i],0),'Apply the softmax to the scores first.']].filter(z=>Math.abs(z[0]-y)>.02),
 h:'Softmax, then the mixture of the values.',s:`<p>Weights: ${e.map(x=>r(x/t,3)).join(', ')}. The mixture is ${r(y)}.</p>`}});
num('From loss to perplexity','gpt:meaning',[[2],[3.2],[1.5]],L=>({
 q:`<p>The average loss is ${L} (natural logarithm). What is the perplexity?</p>`,a:Math.exp(L),tol:.06,
 w:[[2**L,'With the natural logarithm the base is e.'],[Math.log(L),'The other way round.']],
 h:'e to the power of the loss.',s:`<p>$e^{${L}}=${r(Math.exp(L))}$.</p>`}));
num('Nucleus','decoding:topp',[[[.5,.25,.15,.06,.04],.8],[[.4,.3,.2,.1],.6],[[.6,.2,.1,.1],.85]],(p,q)=>{let c=0,k=0;while(c<q-1e-9)c+=p[k++];return{
 q:`<p>The probabilities are ${p.join(', ')}. You use top-p with ${q}. What probability does the most likely word have after that?</p>`,a:p[0]/c,tol:.006,
 w:[[p[0],'Divide by the new sum.'],[p[0]/q,'Divide by the sum of the words that stay, not by p.']],
 h:'How many words stay, and what is their sum?',s:`<p>${k} words stay, their sum is ${r(c)}. $${p[0]}/${r(c)}=${r(p[0]/c,3)}$.</p>`}});
num('Best size for a budget','scaling:rule',[[1.2,24],[4.8,23],[3,23]],(m,e)=>{const n=Math.sqrt(m*10**e/120)/1e9;return{
 q:`<p>You have $${m}\\cdot10^{${e}}$ operations. How many billion weights should the model have if it reads 20 tokens for each weight?</p>`,a:n,tol:n*.01,
 w:[[n*Math.sqrt(20),'The 20 is missing. C is 6N times 20N.'],[20*n,'That is the number of tokens.']],
 h:'C = 6 · N · 20 N.',s:`<p>$N=\\sqrt{${m}\\cdot10^{${e}}/120}$, about ${r(n,1)} billion.</p>`}});
num('Requests on one card','kv:formula',[[80,16,131072,6000],[24,8,131072,4000],[80,28,262144,8000]],(g,w,b,t)=>{const x=Math.floor((g-w)*1e9/(b*t));return{
 q:`<p>A card has ${g} GB (1 GB = $10^9$ bytes). The weights need ${w} GB, the cache ${b} bytes for each token. How many conversations of ${t} tokens fit at the same time?</p>`,a:x,tol:.4,
 w:[[Math.floor(g*1e9/(b*t)),'First subtract the weights.'],[Math.floor((g-w)*1e9/b),'That is the number of tokens.']],
 h:'Free memory divided by the memory of one conversation.',s:`<p>One needs $${b}\\cdot${t}=${b*t}$ bytes. ${g-w} GB are free, so ${x} fit.</p>`}});
group('How it works');
mcq('After the softmax','decoder:before','Somebody sets the weights of the future to 0 after the softmax. What is wrong?',[
 ['The rest no longer adds up to 1, and the future has influenced the shares',1,'Right. The mask belongs before the softmax.'],['Nothing, it is the same',0,'Look at the sum of a row.'],['The gradient becomes infinite',0,'Zeros do no harm there.'],['The table is no longer square',0,'Its shape stays.']],
 'What is the denominator of the softmax?','With minus infinity before it, both problems disappear.');
multiq('Work that grows with the square','encoder:price','What grows with the square of the text length in an ordinary Transformer?',[
 ['The number of scores',1],['The memory for the scores, if they are stored',1],['The weights',0],['The work of the feed-forward layers',0],['The cache for keys and values',0]],
 'Where does T stand twice?','The cache grows only in proportion. It is large all the same, because every layer has one.');
mcq('Hidden words','bert:eighty','Why does BERT leave some of the chosen words unchanged?',[
 ['So that it also has to judge ordinary words',1,'Right. Later there are no masks in the text.'],['To save time',0,'It costs the same.'],['Because the vocabulary has too few masks',0,'One mask is enough for all.'],['By mistake, later models corrected it',0,'It is on purpose.']],
 'What does the input look like in use?','Of the chosen 15 per cent: 80 masked, 10 random, 10 unchanged.');
mcq('Merge or not','wordpiece:problem','A pair occurs 40 times, its parts 50 and 1000 times. Another occurs 20 times, its parts 25 and 25 times. Which does WordPiece merge first?',[
 ['The second',1,'Right. 20/625 is much more than 40/50000.'],['The first',0,'BPE would do that.'],['Both at once',0,'One in each step.'],['Neither',0,'It always takes the best one.']],
 'Divide by both parts.','0.032 against 0.0008.');
mcq('Same factor','scaling:law','By a power law, ten times the data brings the loss from 3.0 to 2.4. What do you expect after ten times more once again?',[
 ['About 1.9',1,'Right. Times 0.8 again.'],['1.8',0,'It is a factor, not a difference.'],['2.4',0,'The curve does not stop there.'],['0',0,'Each step brings less.']],
 'What is 2.4 divided by 3.0?','$2.4\\cdot0.8=1.92$. And every step costs ten times as much.');
mcq('Same result?','kv:exact','Which of these changes the output of a finished model?',[
 ['Replacing its attention by a window',1,'Right. It can no longer see distant words.'],['FlashAttention',0,'Exact, apart from rounding.'],['A cache for keys and values',0,'It only avoids repeated work.'],['Memory in pages',0,'It concerns only where the numbers lie.']],
 'Which one leaves something out?','GQA changes the model as well, and therefore needs training.');
mcq('Two adapters','assistant:start','You have one model and two LoRA files, one for legal texts, one for jokes. A question from each comes in. What do you load?',[
 ['The large model once, and for each question its small file',1,'Right. That is the advantage of keeping them apart.'],['Two complete models',0,'That would double the memory.'],['Both files added together',0,'The result would be neither.'],['Only the small files',0,'They are only the change.']],
 'What is W plus BA?','If only one task is needed, add it once and answer without extra cost.');
group('Real situations');
mcq('An error that is none','decoding:degen','Your model writes "and then and then and then". The settings: temperature 0. What do you try first?',[
 ['Draw with top-p instead of always taking the best',1,'Right. The loop comes from always choosing the most probable.'],['A larger model',0,'It helps a little, but the cause is the choice.'],['Train again',0,'Far too much for a setting.'],['Raise the maximum length',0,'Then the loop becomes longer.']],
 'What makes "and then" ever more probable?','A penalty for repetition helps too, but it also hits words that have to be repeated.');
mcq('Too good to be true','datasets:leak','Your model solves 95 per cent of a public test and 60 per cent of your own new tasks. What do you suspect?',[
 ['The test was in the training text',1,'Right. Look for long pieces that occur in both.'],['Your tasks are wrong',0,'Check it, but look at the more frequent cause first.'],['The temperature is too low',0,'It would affect both.'],['The model is too small',0,'Then the public test would be bad too.']],
 'What can a model do with a task that it has read?','That is why your own tasks, never published, are so valuable.');
mcq('Slow at the beginning, then quick','kv:two','Users wait 8 seconds for the first word, and after that the text comes quickly. The input is always the same 20 pages plus one short question. What helps most?',[
 ['Put the pages first and reuse their cache',1,'Right. Then they are read only once.'],['Guess and check',0,'This speeds up the writing, which is already quick.'],['A smaller vocabulary',0,'That is not the cause.'],['Shorter answers',0,'The wait is before the answer.']],
 'Which phase is slow?','Even one different character at the beginning makes the stored part useless.');
mcq('Worse in Tamil','bpe:price','Your service costs four times as much for Tamil as for English, although the messages say the same. Why?',[
 ['The vocabulary cuts Tamil into many more pieces',1,'Right. You pay for each token.'],['Tamil sentences are four times as long',0,'Not in their meaning, and hardly in letters.'],['The model computes more slowly in Tamil',0,'Each token costs the same.'],['The translation is counted too',0,'Nothing is translated.']],
 'What do you pay for?','Compare several models with real messages. The differences are large.');
mcq('A judge for everything','assistant:rlhf','You let one language model grade the answers of another and optimise for a high grade. After a week the grades are excellent. What do you do before the release?',[
 ['Read samples and let people compare them with the old version',1,'Right. The grade was the target, so it no longer proves anything.'],['Release',0,'You have only measured what you optimised.'],['Optimise for another week',0,'This increases the gap between grade and quality.'],['Use a stricter grading scale',0,'The weak points of the judge stay.']],
 'What happened in the demo with the flattering answers?','A second, independent measure should always run alongside.');
nm('shape',[[8,512,8],[10,768,12],[20,1024,16]],(T,d,h)=>({
 q:`<p>${T} tokens, width ${d}, ${h} heads. How many scores does one layer compute in total?</p>`,a:h*T*T,tol:.4,
 w:[[T*T,'Every head has a table of its own.'],[h*T*T*d,'The width is no longer in the table of scores.']],h:'Heads times T times T.',s:`<p>$${h}\\cdot${T}^2=${h*T*T}$.</p>`}));
mc('hidden','Two models have the same network. One learned with a causal mask, the other with hidden words and no mask. What differs?',[
 ['What they are good at: writing or understanding',1,'Right. The task decides it, not the network.'],['The number of weights',0,'It is the same.'],['The speed of one pass',0,'It is practically the same.']],
 'What did each see in training?','A mask is not a detail of the code but the definition of the task.');
nm('weightsq',[[12,1024,50000],[24,2048,32000],[6,512,30000]],(n,d,v)=>({
 q:`<p>${n} layers, width ${d}, vocabulary ${v}. How many million weights does the model have, by the rule of thumb?</p>`,a:(12*d*d*n+v*d)/1e6,tol:(12*d*d*n+v*d)/1e8,
 w:[[12*d*d*n/1e6,'The table of the vectors is missing.'],[(4*d*d*n+v*d)/1e6,'The feed-forward layers are missing, 8d² each.']],h:'12d² for each layer, plus vocabulary times width.',s:`<p>$12\\cdot${d}^2\\cdot${n}+${v}\\cdot${d}=${12*d*d*n+v*d}$, so about ${r((12*d*d*n+v*d)/1e6,1)} million.</p>`}));
nm('prefixq',[[6,3],[8,4],[10,2]],(T,k)=>({
 q:`<p>A prefix mask with $T=${T}$ and a prefix of ${k}. How many cells are blocked?</p>`,a:T*(T-1)/2-k*(k-1)/2,tol:.4,
 w:[[T*(T-1)/2,'Within the prefix, looking ahead is allowed.'],[T*(T+1)/2+k*(k-1)/2,'Those are the allowed cells.']],h:'Blocked in the causal mask, minus what the prefix opens.',s:`<p>$${T}\\cdot${T-1}/2-${k}\\cdot${k-1}/2=${T*(T-1)/2-k*(k-1)/2}$.</p>`}));
mc('choose','You want to sort a million support messages into 12 groups every day. What do you take?',[
 ['A small encoder, fine-tuned on a few thousand examples',1,'Right. Fast, cheap and sees both sides.'],['The largest model available, with a long instruction',0,'It would work, at many times the price.'],['A decoder with beam search',0,'Nothing has to be written.']],
 'Is something read or written?','The large model can help to label the first examples.');
nm('memory',[[32,8,128],[40,8,96],[80,8,128]],(n,g,d)=>({
 q:`<p>${n} layers, ${g} groups for keys and values, width ${d} for each head, 2 bytes. How many KB does the cache need for each token (1 KB = 1024 bytes)?</p>`,a:2*n*g*d*2/1024,tol:.06,
 w:[[n*g*d*2/1024,'Keys and values, so times 2.'],[2*n*g*d/1024,'Each number has 2 bytes.']],h:'2 · layers · groups · width · bytes.',s:`<p>$2\\cdot${n}\\cdot${g}\\cdot${d}\\cdot2=${2*n*g*d*2}$ bytes, so ${r(2*n*g*d*2/1024)} KB.</p>`}));
mc('lesson','Chinchilla, FineWeb and the comparison behind BLOOM have something in common. What?',[
 ['Many small, cheap trials came before the one expensive run',1,'Right. That is the pattern behind most good decisions.'],['They used the largest model of their time',0,'Chinchilla was a quarter of the size of its rival.'],['They used the whole web',0,'FineWeb threw most of it away.']],
 'What did they do before deciding?','This works for your own project as well, one size smaller.');
};
