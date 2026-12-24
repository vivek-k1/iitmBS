const K=require('./kv.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
group('Compute');
num('Bytes for each token','formula',[[32,16,128,2],[24,12,64,4],[80,64,128,1]],(L,h,d,b)=>({
 q:`<p>A model has ${L} layers and ${h} heads of width ${d}. Each number takes ${b} byte${b>1?'s':''}. How many bytes does one token need in the KV cache?</p>`,a:K.kvTok(L,h,d,b),tol:.6,
 w:[[K.kvTok(L,h,d,b)/2,'Key and value are both stored.'],...(b>1?[[K.kvTok(L,h,d,1),'Multiply by the bytes of a number.']]:[]),[2*h*d*b,'Each layer has its own store.'],[2*L*d*b,'Count all heads.']],
 h:'Two times layers times heads times width times bytes.',s:`<p>$2\\cdot${L}\\cdot${h}\\cdot${d}\\cdot${b}=${K.kvTok(L,h,d,b)}$.</p>`}));
num('A whole text in MB','formula',[[12,512,4,512],[24,1024,2,2048],[16,2048,2,1024]],(L,w,b,T)=>({
 q:`<p>${L} layers, the width of the model is ${w} (all heads together), ${b} bytes for each number. How many MiB does the KV cache need for ${T} tokens? One MiB is $2^{20}$ bytes.</p>`,a:2*L*w*b*T/2**20,tol:.06,
 w:[[2*L*w*b*T/1e6,'Here a megabyte has 1048576 bytes.'],[L*w*b*T/2**20,'Key and value.']],
 h:'First for one token, then times the length.',s:`<p>One token: $2\\cdot${L}\\cdot${w}\\cdot${b}=${2*L*w*b}$ bytes. Times ${T}: ${2*L*w*b*T} bytes, so ${2*L*w*b*T/2**20} MB.</p>`}));
num('How many conversations?','grows',[[80,16,1.1],[48,14,.8],[24,8,.5]],(M,W,c)=>({
 q:`<p>A card has ${M} GB. The weights take ${W} GB, the KV cache for one conversation ${r(c)} GB. How many conversations fit at the same time?</p>`,a:Math.floor((M-W)/c+1e-9),tol:.4,
 w:[[Math.floor(M/c),'The weights need room too.'],[Math.ceil((M-W)/c),'An unfinished conversation does not count.']],
 h:'Subtract the weights, divide, round down.',s:`<p>$(${M}-${W})/${r(c)}=${r((M-W)/c)}$, so ${Math.floor((M-W)/c+1e-9)}.</p>`}));
num('Work without a KV cache','waste',[[100,50],[20,30],[500,100]],(p,n)=>{const x=K.kvWork(p,n);return{
 q:`<p>The question has ${p} tokens, the answer ${n}. For how many tokens are keys computed in all without a KV cache? (The prompt supplies the context for the first generated token.)</p>`,a:x.no,tol:.6,
 w:[[x.yes,'That is with a KV cache.'],[n*p,'The text gets longer with each step.'],[n*(p+n),'Not every step has the full length.']],
 h:`Steps with ${p}, ${p+1}, … tokens.`,s:`<p>$${n}\\cdot${p}+${n}\\cdot${n-1}/2=${x.no}$. With a KV cache: ${x.yes}.</p>`}});
group('Understand');
mcq('What is not stored?','why','Why are queries not stored?',[
 ['Each one is needed only in the step of its own token',1,'Right. Later tokens ask their own questions.'],['They are too large',0,'They are as large as the keys.'],['They change in every step',0,'They do not change, they are just not needed any more.'],['They are the same as the keys',0,'They come from another table.']],
 'Who uses the query of token 5 in step 9?','Key and value of token 5, however, are used by all later tokens.');
mcq('Why do old keys stay valid?','waste','Which property of the decoder makes the store possible?',[
 ['No token sees later ones, so its key does not change any more',1,'Right. The causal mask.'],['All keys are the same',0,'Every token has its own.'],['The softmax is exact',0,'That has nothing to do with it.'],['The weights are small',0,'Their size does not matter.']],
 'What would happen if a new word could change the old ones?','In BERT, a new word changes all the others. There a store would be wrong.');
mcq('Which phase?','two','A user complains: "It takes ten seconds until something appears, then the text runs quickly." Which phase is slow?',[
 ['Reading the question',1,'Right. Prefill processes the prompt before the first token can be generated.'],['Writing the answer',0,'It runs quickly.'],['Both equally',0,'Then the text would run slowly too.'],['Training',0,'Nothing is trained during use.']],
 'What happens before the first generated token?','It may also be waiting in the queue. Measure both separately.');
mcq('What do heads share in GQA?','mqa','What is shared within a group?',[
 ['Keys and values',1,'Right. Each head keeps its own queries.'],['Queries',0,'They remain separate.'],['The feed-forward network',0,'It has nothing to do with the groups.'],['The positions',0,'They are not divided by heads.']],
 'What lies in the KV cache?','If the queries were shared as well, the heads would all do the same.');
mcq('Two extremes','mqa','32 heads. With which number of groups is GQA the same as ordinary attention, and with which the same as MQA?',[
 ['32 and 1',1,'Right. One set for each head, or one for all.'],['1 and 32',0,'The other way round.'],['16 and 8',0,'Both are real groups.'],['32 and 0',0,'At least one set is needed.']],
 'How many sets of keys does each have?','The number of groups must divide the number of heads.');
multiq('Does it change the result?','exact','Which measures leave the results of a finished model as they are?',[
 ['A KV store',1],['Memory in pages',1],['Sharing equal beginnings',1],['Changing to one set of keys for all heads',0],['Dropping the oldest tokens from the store',0]],
 'What does the model get to see?','The two others need new training, or lose information.');
mcq('How does it grow?','grows','The conversation becomes twice as long. How does the store grow?',[
 ['Twice as large',1,'Right. Each token leaves the same amount.'],['Four times as large',0,'That is the table of scores, not the store.'],['It stays the same',0,'Every token adds something.'],['By 2 bytes',0,'It is thousands of bytes for each token.']],
 'What does one token leave behind?','In the store lie keys and values, no scores.');
group('Real situations');
mcq('The date in the first line','prefix','Your prompt begins with "It is 14:03:27 on 24 December", followed by 8000 tokens of rules. The bill is high. What do you change?',[
 ['Put the rules first and the time at the end',1,'Right. Then the beginning is always the same.'],['Leave out the seconds',0,'Then it still changes every minute.'],['Write the rules twice',0,'That makes it more expensive.'],['Use a larger model',0,'It costs even more.']],
 'From which token on do two requests differ?','Every key depends on all tokens before it.');
mcq('Unused memory','reserve','Your server reserves 4096 tokens for each request, and the average is 400. What share of the reserved memory is empty?',[
 ['About 90 per cent',1,'Right. 400 of 4096 is not quite 10 per cent.'],['About 10 per cent',0,'That is the used share.'],['Nothing, it is reserved',0,'Reserved is not the same as used.'],['50 per cent',0,'Compute 400 divided by 4096.']],
 'Used divided by reserved.','With pages, only the last block has gaps.');
mcq('Choose a model','price','Two finished models are equally good. A has 32 sets of keys, B 8. You expect many long conversations at the same time. Which one?',[
 ['B, its store is four times smaller',1,'Right. So about four times as many conversations fit.'],['A, more sets are better',0,'The quality is the same.'],['It does not matter',0,'With many users, the memory decides.'],['Neither',0,'Both are good enough.']],
 'What is the limit with many users?','For a single user with short texts, the difference would hardly be noticeable.');
mcq('Store in 8 bits','formula','You store keys and values with 1 byte instead of 2. What is a sensible check?',[
 ['Compare answers and quality with long texts before and after',1,'Right. Half the memory, but slightly inexact numbers.'],['None, the result is identical',0,'Rounding changes something.'],['Only measure the speed',0,'You must also know whether the answers suffer.'],['Train the model again',0,'Usually not necessary.']],
 'What is lost when rounding?','Usually the loss is small. But with very long texts, errors can add up.');
nm('steps',[[10,4],[5,6],[100,3]],(p,n)=>{const x=K.kvWork(p,n);return{
 q:`<p>Question ${p} tokens, answer ${n} tokens, with a KV cache. For how many tokens are keys computed?</p>`,a:x.yes,tol:.4,
 w:[[x.no,'That is without a KV cache.'],[p+n,'The last token written is no longer processed.']],h:'Read the question once, then one token for each further step.',s:`<p>$${p}+${n}-1=${x.yes}$.</p>`}});
mc('bert','Is a KV store of use for BERT when it sorts texts?',[
 ['No, it processes each text in a single pass',1,'Right. There is no next step that could use anything.'],['Yes, it halves the time',0,'It would never be read.'],['Yes, for long texts',0,'The length does not matter here.']],
 'How many steps does BERT need for a text?','Finished results for texts that occur several times can of course be stored. But that is something else.');
nm('pertoken',[[32,16,128,2],[12,8,64,4],[24,16,64,2]],(L,h,d,b)=>({
 q:`<p>${L} layers, ${h} heads of width ${d}, ${b} bytes. How many bytes for one token?</p>`,a:K.kvTok(L,h,d,b),tol:.4,
 w:[[K.kvTok(L,h,d,b)/2,'Do not forget the factor 2.'],[K.kvTok(L,h,d,1),'The bytes are missing.']],h:'Five factors.',s:`<p>$2\\cdot${L}\\cdot${h}\\cdot${d}\\cdot${b}=${K.kvTok(L,h,d,b)}$.</p>`}));
nm('whole',[[262144,4096],[131072,8192],[49152,2048]],(t,T)=>({
 q:`<p>One token needs ${t} bytes. How many GB does a text of ${T} tokens need? (1 GB is $10^9$ bytes.)</p>`,a:t*T/1e9,tol:.011,
 w:[[t*T/2**30,'Here a gigabyte is exactly a billion bytes.'],[t*T/1e6,'That is in MB.']],h:'Multiply and divide by a billion.',s:`<p>$${t}\\cdot${T}=${t*T}$ bytes, so ${r(t*T/1e9,2)} GB.</p>`}));
mc('phase','In which phase does a smaller store help most?',[
 ['When writing, because it is fetched in every step',1,'Right. And more conversations fit in at the same time.'],['When reading the question',0,'There, computing is the limit.'],['When training',0,'No store is needed there.']],
 'When is the store read?','When reading the question, it is only filled.');
nm('gqa',[[32,4],[64,8],[16,2]],(H,G)=>({
 q:`<p>${H} heads share their keys in ${G} groups. How many heads share one set?</p>`,a:H/G,tol:.1,
 w:[[G,'That is the number of groups.'],[H*G,'Divide.']],h:'Heads divided by groups.',s:`<p>$${H}/${G}=${H/G}$. The store is smaller by the same factor.</p>`}));
nm('reduce',[[655360,32,8],[819200,40,1],[393216,24,4]],(t,H,G)=>({
 q:`<p>With ${H} separate sets, a token needs ${t} bytes. How many bytes with ${G===1?'one common set (MQA)':G+' groups (GQA)'}?</p>`,a:t*G/H,tol:.6,
 w:[[t/G,'Divide by the number of heads and multiply by the number of groups.'],[t*G,'It becomes smaller.']],h:'Groups instead of heads in the formula.',s:`<p>$${t}\\cdot${G}/${H}=${t*G/H}$.</p>`}));
nm('blocksq',[[100,16],[250,32],[37,8]],(T,b)=>({
 q:`<p>A conversation has ${T} tokens, a block holds ${b}. How many places stay empty?</p>`,a:Math.ceil(T/b)*b-T,tol:.4,
 w:[[T%b,'Those are the occupied places of the last block.'],[Math.ceil(T/b),'That is the number of blocks.']],h:'Round up to whole blocks.',s:`<p>${Math.ceil(T/b)} blocks have $${Math.ceil(T/b)}\\cdot${b}=${Math.ceil(T/b)*b}$ places. $${Math.ceil(T/b)*b}-${T}=${Math.ceil(T/b)*b-T}$.</p>`}));
mc('date','Two 5,000-token prompts differ at token 3. How many tokens are in their identical prefix?',[
 ['2',1,'The first two tokens match. The exact prefix ends at token 3.'],['4999',0,'A matching suffix does not extend an exact prefix hit.'],['5000',0,'They are not the same.'],['2500',0,'Halves play no role.']],
 'What does the key of token 4 depend on?','A provider can require a minimum prefix length or an eligible cache boundary.');
mc('first','"How would you speed up text generation?" Which beginning is strongest?',[
 ['"First I measure whether reading or writing takes the time. For reading I shorten and reuse the beginning, for writing I make the cache smaller and serve several requests together."',1,'Right. Measure, then a measure for each phase.'],['"With a larger graphics card."',0,'Perhaps, but first you must know where it is stuck.'],['"With FlashAttention."',0,'One building block, and only for one part.'],['"With a smaller vocabulary."',0,'It hardly helps.']],
 'How many phases are there?','An estimate of bytes per token helps explain whether cache memory limits concurrency.');
};
