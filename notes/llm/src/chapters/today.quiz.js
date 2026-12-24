const T=require('./today.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r,par})=>{
group('Compute');
num('Active weights','router',[[64,4,.5,6],[128,8,.2,10],[16,2,2,8]],(n,k,e,b)=>({
 q:`<p>A model has ${n} experts with ${e} bn weights each, ${k} of them work on a token. Everything else has ${b} bn weights and always works. How many billion weights are active?</p>`,a:k*e+b,tol:.02,
 w:[[n*e+b,'That is all of them.'],[k*e,'The rest works too.'],[n*e,'Count only the active experts, and the rest.']],
 h:'Active experts plus the rest.',s:`<p>$${k}\\cdot${e}+${b}=${r(k*e+b)}$ bn. In total there are $${n}\\cdot${e}+${b}=${r(n*e+b)}$ bn.</p>`}));
num('Cache of a conversation','mla',[[576,60,10000],[2048,32,8000],[512,40,50000]],(c,l,t)=>({
 q:`<p>For each token and layer ${c} numbers of 2 bytes are stored. There are ${l} layers and ${t} tokens. How many GB is that (1 GB = $10^9$ bytes)?</p>`,a:c*l*t*2/1e9,tol:.006,
 w:[[c*l*t/1e9,'Each number has 2 bytes.'],[c*t*2/1e9,'Every layer has its own cache.']],
 h:'Numbers times layers times tokens times 2.',s:`<p>$${c}\\cdot${l}\\cdot${t}\\cdot2=${c*l*t*2}$ bytes, so ${r(c*l*t*2/1e9)} GB.</p>`}));
num('Reading the notes','linear',[[[1,0],3,[.6,.8],2],[[1,0],4,[.8,.6],5],[[0,1],2,[.6,.8],10]],(a,x,b,y)=>{const S=[a[0]*x+b[0]*y,a[1]*x+b[1]*y],q=a[0]*S[0]+a[1]*S[1];return{
 q:`<p>The key (${a.join(', ')}) has the value ${x}, the key (${b.join(', ')}) the value ${y}. Both are written into the same notes, without forgetting. What does the query (${a.join(', ')}) return?</p>`,a:q,tol:.006,
 w:[[x,'That would be so if the keys were at right angles.'],[x+y,'The second counts only as much as the keys resemble each other.']],
 h:'Write the notes as a sum of key times value first.',s:`<p>The notes are $(${r(S[0])},\\ ${r(S[1])})$. The query returns ${r(q)}, so ${r(q-x)} too much.</p>`}});
num('Guesses','draft',[[.5,2],[.9,2],[.8,3]],(p,k)=>({
 q:`<p>${k} tokens are guessed, each with acceptance probability ${p} conditional on the earlier guesses being accepted. How many tokens does one pass of the large model give on average?</p>`,a:T.tdDraft(p,k),tol:.006,
 w:[[T.tdDraft(p,k)-1,'The large model always adds one of its own.'],[1+p*k,'After the first mistake, the rest is thrown away.'],[k+1,'That is the best case.']],
 h:'1 + p + p² and so on.',s:`<p>$${Array.from({length:k+1},(_,i)=>i?`${p}^{${i}}`:'1').join('+')}=${r(T.tdDraft(p,k),3)}$.</p>`}));
group('Understand');
mcq('Total and active','price','Model A has 30 bn weights, all active. Model B has 300 bn, of which 30 bn are active. What differs clearly?',[
 ['The memory needed for the weights',1,'Right. B needs ten times as much.'],['The computing for each token',0,'It is about the same.'],['The number of layers',0,'It cannot be told from this.'],['The size of the vocabulary',0,'It has nothing to do with it.']],
 'What must be ready, what works?','That is why two numbers are always given.');
mcq('The popular expert','balance','What happens in training if the router is left alone?',[
 ['A few experts get almost all tokens',1,'Right. Whoever learns more is chosen more often.'],['The load becomes even by itself',0,'The effect strengthens itself.'],['All experts become the same',0,'They get very different numbers of tokens.'],['The router chooses at random',0,'It follows its scores.']],
 'Who gets better, and what follows from it?','The unused weights cost memory and bring nothing.');
multiq('What makes the cache smaller?','mla','What reduces the cache for keys and values?',[
 ['Groups of heads that share keys',1],['A compressed summary for each token',1],['Layers with notes of fixed size',1],['More experts',0],['Guessing tokens',0]],
 'What is stored for each token?','Experts concern the feed-forward part, which has no cache.');
mcq('Why not all layers?','mix','Why do mixed models keep a few normal attention layers?',[
 ['They can look up a distant detail exactly',1,'Right. The notes are only a compressed sum.'],['They are cheaper',0,'They are the expensive ones.'],['Without them, no position is known',0,'The layers with notes know the order.'],['The experts need them',0,'Experts work without them too.']],
 'What gets lost on a sheet of fixed size?','Names, numbers and quotations are typical cases.');
mcq('Does the text suffer?','draft','The draft model often disagrees with the target. What changes under exact speculative sampling?',[
 ['The target distribution stays the same, and speedup may shrink',1,'Acceptance and residual resampling preserve the target distribution.'],['It becomes as bad as the small model',0,'Every token is checked by the large one.'],['It becomes shorter',0,'The length is not affected.'],['It contains gaps',0,'The large model fills the first wrong place itself.']],
 'Who decides which tokens are kept?','With very bad guesses it can even be slower than without.');
mcq('Experts for subjects?','router','"One of the experts is responsible for law." Is that right?',[
 ['Hardly. The router decides anew for every token and layer',1,'Right. The division rarely follows our subjects.'],['Yes, that is where the name comes from',0,'The name misleads.'],['Yes, if it was trained with legal texts',0,'All are trained on the same mixture.'],['No, because all experts are the same',0,'They have different weights.']],
 'At what level does the router choose?','In one sentence, dozens of different experts can be at work.');
mcq('Parallel checking','draft','Why can the large model check five tokens in one pass, but not write five?',[
 ['When checking, all inputs are already known',1,'Right. As in training with the mask.'],['Checking uses fewer layers',0,'It uses all of them.'],['The cache is switched off for it',0,'It is used as always.'],['It rounds more coarsely',0,'It computes the same.']],
 'What is needed as input for the fifth token?','When writing, the fourth token must exist first.');
group('Real situations');
mcq('A model for the laptop','price','You are looking for a model for a laptop with 16 GB. One has 100 bn weights with 5 bn active. "Only 5 billion, that fits!" Is it so?',[
 ['No. All 100 billion must be loaded',1,'Right. Even with 4 bits that is 50 GB.'],['Yes, the active ones count',0,'They count for the speed, not for the memory.'],['Yes, if the text is short',0,'The weights do not depend on the text.'],['No, because laptops cannot run experts',0,'They can, if the memory is large enough.']],
 'Which experts will the next token need?','Loading from the disk is possible, but slow.');
mcq('Three times faster','five','A manufacturer says: "3.3 times the throughput of model X." What do you check first?',[
 ['Under which conditions, and whether it holds for your requests',1,'Right. Length and batch size change such numbers a lot.'],['Whether the model has more weights',0,'It says little about the speed.'],['Nothing, it is in a report',0,'It may be true and still not fit your case.'],['Whether the number was rounded',0,'That is the smallest question here.']],
 'What does throughput depend on?','And then the quality at this speed.');
mcq('Replacing a part','back','Your team wants to replace the attention with a cheaper version. All usual tests stay the same. What do you suggest before switching?',[
 ['A test with tasks that need several distant facts together',1,'Right. That is where MiniMax found the loss.'],['Switch, the tests are equal',0,'Perhaps they do not test the right thing.'],['Never change anything',0,'Then you would also miss real progress.'],['A longer training',0,'It does not show whether the test sees the problem.']],
 'Where would the difference show?','Think about it before measuring, not afterwards.');
mcq('The budget','million','Your boss reads "trained for 5.6 million" and wants to train a model of this kind for 6 million. What do you answer?',[
 ['That is the price of the last run, without trials, staff and computers',1,'Right. The report itself says so.'],['That is realistic, prices have even fallen',0,'The attempts before it are missing.'],['The number is a lie',0,'It is correct, but it answers another question.'],['It cannot be done without 100 million',0,'You do not know that either.']],
 'What does the sum contain?','Often a finished open model with some fine-tuning is enough.');
nm('active',[[671,37],[2800,104],[31.6,3.2]],(a,b)=>({
 q:`<p>A model has ${a} bn weights, ${b} bn are active for a token. How many percent is that?</p>`,a:100*b/a,tol:.06,
 w:[[a/b,'The other way round, and in percent.'],[b/a,'Now in percent.']],h:'Active divided by all.',s:`<p>$${b}/${a}=${r(100*b/a,1)}\\,\\%$.</p>`}));
nm('memq',[[671,1],[120,.5],[30,2]],(n,b)=>({
 q:`<p>${n} bn weights, a tenth of them active, ${b} byte${b===1?'':'s'} each. How many GB must be ready for the weights?</p>`,a:n*b,tol:.6,
 w:[[n*b/10,'All experts must be ready, not only the active ones.']],h:'Which weights will the next token need?',s:`<p>$${n}\\cdot${b}=${n*b}$ GB.</p>`}));
nm('cacheq',[[64,128,448],[32,128,256],[128,128,576]],(h,d,c)=>({
 q:`<p>${h} heads of width ${d} without sharing, compared with a summary of ${c} numbers. By which factor does the cache shrink?</p>`,a:2*h*d/c,tol:.06,
 w:[[h*d/c,'Keys and values, so times two.'],[c/(2*h*d),'The other way round.']],h:'Keys and values of all heads, divided by the summary.',s:`<p>$2\\cdot${h}\\cdot${d}/${c}=${r(2*h*d/c,1)}$.</p>`}));
mc('notes','A layer keeps notes of fixed size. The text grows from 1000 to 100 000 tokens. What happens to the memory of this layer?',[
 ['It stays the same',1,'Right. That is its great advantage.'],['It grows by a factor of 100',0,'That is so with normal attention.'],['It grows by a factor of 10 000',0,'That would be the whole table of scores.']],
 'Does S depend on the length?','In return, more facts share the same space.');
mc('disturb','When do two facts in the notes not disturb each other at all?',[
 ['If their keys are at right angles to each other',1,'Right. Then the product of the keys is 0.'],['If their values are equal',0,'The wrong one is still added.'],['If they were written far apart in time',0,'Without forgetting, time does not matter.']],
 'What does the query pick up from the other fact?','In d dimensions there are only d directions at right angles.');
nm('tokens',[[.6,1],[.5,3],[.9,1]],(p,k)=>({
 q:`<p>${k} token${k>1?'s are':' is'} guessed, each with acceptance probability ${p} conditional on the earlier guesses being accepted. How many tokens come from one pass on average?</p>`,a:T.tdDraft(p,k),tol:.006,
 w:[[T.tdDraft(p,k)-1,'Add the one token that is always certain.'],[k+1,'Only if every guess were right.']].filter(z=>Math.abs(z[0]-T.tdDraft(p,k))>.01),h:'1 plus the chances that each guess is reached and right.',s:`<p>$${Array.from({length:k+1},(_,i)=>i?`${p}^{${i}}`:'1').join('+')}=${r(T.tdDraft(p,k),3)}$.</p>`}));
mc('ask','Which number tells you how much computing a token needs?',[
 ['The active weights',1,'Right. About two operations for each of them.'],['All weights',0,'They decide the memory.'],['The largest length of a text',0,'It limits the input.']],
 'Which weights work?','With long texts, attention is added to it.');
nm('hours',[[2.788,2],[1.5,3],[4,1.5]],(h,p)=>({
 q:`<p>A run takes ${h} million GPU hours at ${p} dollars. How many million dollars is that?</p>`,a:h*p,tol:.011,
 w:[[h/p,'Hours times price.']],h:'Hours times price.',s:`<p>$${h}\\cdot${p}=${r(h*p,3)}$ million. Trials, staff and data are not in it.</p>`}));
mc('first','"How do models of today differ from the first Transformer?" Which beginning is strongest?',[
 ['"The frame is the same. What has changed is mostly there to save: experts save computing, compressed caches save memory, and layers with notes save both on long texts."',1,'Right. One idea that orders all the names.'],['"They use MoE, MLA, GQA, RoPE, SwiGLU and Mamba."',0,'Names without order.'],['"They are much bigger."',0,'True, but it misses the point.'],['"Attention is outdated."',0,'Almost all of them still use it.']],
 'What do the changes have in common?','Then pick the one that you can explain best.');
};
