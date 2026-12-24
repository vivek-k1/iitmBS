const F=require('./flash.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const E=Math.exp;
group('Compute');
num('Join two portions','merge',[[2,1.5,3,1.2],[4,2,3.5,1.6],[1,1.8,2.5,1.4]],(m1,l1,m2,l2)=>{const m=Math.max(m1,m2),a=E(m1-m),b=E(m2-m),L=a*l1+b*l2;return{
 q:`<p>First portion: largest score ${r(m1)}, sum of the exponentials ${r(l1)}. Second portion: ${r(m2)} and ${r(l2)}. Each sum is relative to its own largest score. What is the sum for both together?</p>`,a:L,tol:.006,
 w:[[l1+l2,'Bring both to the same largest score first.'],[l1/a+l2/b,'The portion with the smaller maximum is made smaller, not larger.'],[b*l1+a*l2,'You scaled the wrong portion.']],
 h:'Multiply the portion with the smaller maximum by a number below 1.',s:`<p>$m=${r(m)}$. Factors: $e^{${r(m1-m)}}=${r(a,4)}$ and $e^{${r(m2-m)}}=${r(b,4)}$. $${r(a,4)}\\cdot${r(l1)}+${r(b,4)}\\cdot${r(l2)}=${r(L)}$.</p>`}});
num('Size of the blocks','sizes',[[64,4,64],[128,4,64],[96,2,128]],(kb,by,d)=>{const M=kb*1024/by,[c]=F.flB(M,d);return{
 q:`<p>The fast memory has ${kb} KB (1 KB = 1024 bytes), each number takes ${by} bytes, $d=${d}$. How many rows of $K$ and $V$ does a block have?</p>`,a:c,tol:.6,
 w:[[Math.ceil(kb*1024/(4*d)),'M counts numbers. Divide by the bytes first.'],[Math.ceil(M/d),'The memory is shared by four blocks.'],[Math.min(c,d),'That is the limit for the rows of Q.']],
 h:'First the number of numbers, then divide by four times d.',s:`<p>$M=${kb}\\cdot1024/${by}=${M}$. $B_c=${M}/(4\\cdot${d})=${r(M/(4*d))}$${Number.isInteger(M/(4*d))?'':', rounded up '+c}.</p>`}});
num('Number of tiles','loops',[[256,32,64],[512,64,128],[1024,64,64]],(N,a,b)=>({
 q:`<p>${N} tokens, blocks of ${a} rows of $Q$ and ${b} rows of $K$. How many tiles are computed?</p>`,a:N/a*N/b,tol:.4,
 w:[[N/a+N/b,'Each block of Q meets each block of K.'],[N/a,'Those are only the blocks of Q.'],[a*b,'That is the number of cells in a tile.']],
 h:'Blocks of Q times blocks of K.',s:`<p>$${N}/${a}=${N/a}$ and $${N}/${b}=${N/b}$. $${N/a}\\cdot${N/b}=${N/a*N/b}$.</p>`}));
num('Traffic saved','count',[[2048,64,32768],[1024,128,32768],[4096,64,16384]],(N,d,M)=>{const x=F.flIO(N,d,M);return{
 q:`<p>$N=${N}$, $d=${d}$, $M=${M}$. How many times less traffic does FlashAttention have, by $Nd+N^2$ against $N^2d^2/M$?</p>`,a:x.std/x.fl,tol:.06,
 w:[[M/d,'Square the width.'],[x.fl/x.std,'The other way round.'],[N*N/x.fl,'Ordinary attention also reads the inputs.']],
 h:'Compute both and divide.',s:`<p>Ordinary: $${N}\\cdot${d}+${N}^2=${x.std}$. FlashAttention: $${N}^2\\cdot${d}^2/${M}=${r(x.fl)}$. Ratio: ${r(x.std/x.fl,2)}.</p>`}});
group('Understand');
mcq('Why so slow?','bound','Why does the softmax take so long in ordinary attention although it computes little?',[
 ['It reads the whole table from the slow memory and writes it back',1,'Right. The transport takes the time.'],['Exponentials are extremely expensive',0,'They cost little compared with the transport.'],['It is computed on the main processor',0,'It runs on the graphics processor.'],['It has the most weights',0,'It has none at all.']],
 'What happens before and after computing?','The same goes for masking and dropout.');
mcq('Exact or estimated?','same','What does the online softmax give compared with the ordinary one?',[
 ['The same, apart from rounding',1,'Right. The factor corrects the old portions exactly.'],['An approximation that gets better with larger blocks',0,'The size of the blocks does not matter for the result.'],['The same only if the largest score is in the first portion',0,'The factor exists precisely for the other case.'],['Only the largest weight',0,'It gives all of them.']],
 'Is anything left out?','You can check it in the demo: 0.27 and 0.31 come out in both ways.');
mcq('When is no factor needed?','merge','When do the old exponentials stay as they are in the next portion?',[
 ['If the new portion has no larger maximum',1,'Right. Then the factor is e to the power 0, that is 1.'],['Never',0,'Look at the case where the maximum stays the same.'],['If both portions are equally long',0,'The length does not matter.'],['If all scores are positive',0,'Only the largest one counts.']],
 'What is m old minus m new in this case?','Then only the new portion is made smaller.');
multiq('Parts of FlashAttention','back','What belongs to FlashAttention?',[
 ['Computing in tiles',1],['A softmax with a running maximum and sum',1],['Computing scores again on the way back',1],['Compressing the keys to k summaries',0],['Sharing keys between heads',0]],
 'Two of them belong to other methods.','Summaries are Linformer, shared keys are MQA and GQA.');
mcq('More calculations','back','Why does FlashAttention compute the scores twice in training?',[
 ['Because fetching them from the slow memory would take longer',1,'Right. Computing again is cheaper than storing.'],['Because the first ones are inexact',0,'They are exact.'],['Because the softmax needs two passes',0,'One is enough.'],['Because of dropout',0,'It is not the reason.']],
 'What would the alternative be?','Trading more calculations for less memory is a common pattern.');
mcq('Which memory?','sram','"nvidia-smi" shows 24 GB. Which memory is that?',[
 ['The HBM or GPU memory, large and relatively slow',1,'Right. The fast memory on the chip is not shown there.'],['The SRAM',0,'It has only about 20 MB.'],['The main memory of the computer',0,'It is not on the card.'],['The hard disk',0,'It is slower still.']],
 'Which of the two has gigabytes?','Consumer cards use GDDR memory instead of HBM. The role is the same.');
mcq('Wide heads','count','Somebody chooses heads with $d=512$ and $M=25600$. What do you expect?',[
 ['The gain disappears, because $d^2/M$ is about 10',1,'Right. 262144 divided by 25600.'],['The gain grows with the width',0,'The width stands squared above the fraction line.'],['Nothing changes',0,'The traffic of FlashAttention depends on d.'],['The result becomes inexact',0,'It always stays exact.']],
 'Compare $N^2$ with $N^2d^2/M$.','Usual heads have 64 or 128.');
group('Real situations');
mcq('Compare two methods','numbers','A supplier praises a method: "50 per cent fewer operations!" What do you ask?',[
 ['How long does it take on our hardware, and does the quality stay the same?',1,'Right. Time and quality count.'],['Whether it can be 60 per cent',0,'The number itself says too little.'],['How many weights the model has',0,'That does not answer the question.'],['Nothing, half the work is half the time',0,'Often it is not.']],
 'Which row of the table did the time follow?','For attention, the traffic was decisive.');
mcq('Out of memory','same','Training with texts of 4000 tokens fails because the memory is full. You use your own attention code. What is the cheapest first step?',[
 ['Use the built-in fast attention',1,'Right. The large table is no longer stored, and the result stays the same.'],['Buy a larger card',0,'Perhaps not necessary at all.'],['Cut the texts to 1000 tokens',0,'Then you lose information.'],['Compress the keys with Linformer',0,'That changes the model and needs new training.']],
 'What is quadratic in the memory?','If this is not enough, smaller batches or computing layers again help.');
mcq('A strange number','pytorch','Why do many people choose a vocabulary size such as 50304 instead of 50257?',[
 ['It is a multiple of 64 and suits the hardware',1,'Right. 64 times 786.'],['The model knows 47 more words',0,'The additional entries are never used.'],['50257 is a prime number',0,'That is not the reason.'],['So that the softmax becomes exact',0,'It is exact anyway.']],
 'Divide by 64.','Such small changes should be measured, because they depend on the card.');
mcq('No faster','pytorch','You switch on the fast attention, but your training is hardly faster. The profiler shows that the card is idle for 60 per cent of the time. What now?',[
 ['Look at the loading of the data',1,'Right. The card is waiting for new batches.'],['Switch the fast attention off again',0,'It does no harm.'],['Fewer heads',0,'The card is not overloaded.'],['A larger vocabulary',0,'It has nothing to do with it.']],
 'What is an idle card waiting for?','Always speed up the slowest part first.');
mc('why','A step reads a large table, adds 1 to each number and writes it back. What limits its speed?',[
 ['The speed of the memory',1,'Right. One addition for each number is nothing.'],['The speed of adding',0,'The processor is waiting most of the time.'],['The number of layers',0,'It is about a single step.']],
 'How much is computed for each number moved?','Several such steps should be done in one go.');
nm('fits',[[2048,64,4],[512,128,2],[4096,64,2]],(T,d,b)=>({
 q:`<p>How many KB (1 KB = 1024 bytes) do $Q$ and $K$ of one head need together, with $T=${T}$, $d=${d}$ and ${b} bytes for each number?</p>`,a:2*T*d*b/1024,tol:.6,
 w:[[T*d*b/1024,'There are two tables.'],[2*T*d/1024,'Each number has several bytes.'],[2*T*T*b/1024,'That would be the table of scores, twice.']],h:'Two times length times width times bytes.',s:`<p>$2\\cdot${T}\\cdot${d}\\cdot${b}=${2*T*d*b}$ bytes, so ${2*T*d*b/1024} KB. ${2*T*d*b/1024>100?'Too much for 100 KB.':'That fits.'}</p>`}));
nm('scale',[[1.2,2],[.5,.8],[3,3.7]],(a,b)=>({
 q:`<p>So far the largest score was ${r(a)}. The next portion has ${r(b)}. By which factor are the old exponentials multiplied?</p>`,a:E(a-b),tol:.006,
 w:[[E(b-a),'The old ones become smaller, not larger.'],[a/b,'The factor is an exponential.'],[a-b,'Take e to the power of this.']],h:'$e^{\\text{old}-\\text{new}}$',s:`<p>$e^{${r(a)}-${r(b)}}=e^{${r(a-b)}}=${r(E(a-b),3)}$.</p>`}));
nm('total',[[.8,2,1.5],[.6,1.5,2.5],[.9,3,1.2]],(f,l1,l2)=>({
 q:`<p>The old sum is ${r(l1)} and gets the factor ${r(f)}. The new portion has the larger maximum and the sum ${r(l2)}. What weight does the largest score get?</p>`,a:1/(f*l1+l2),tol:.006,
 w:[[1/(l1+l2),'The factor for the old sum is missing.'],[f*l1+l2,'That is the sum. The weight is one divided by it.'],[1/l2,'The first portion counts too.']],h:'The largest score has the exponential 1.',s:`<p>Sum: $${r(f)}\\cdot${r(l1)}+${r(l2)}=${r(f*l1+l2)}$. Weight: $1/${r(f*l1+l2)}=${r(1/(f*l1+l2),3)}$.</p>`}));
nm('size',[[16384,64],[32768,128],[8192,32]],(M,d)=>{const [c,q]=F.flB(M,d);return{
 q:`<p>The fast memory holds $M=${M}$ numbers, $d=${d}$. How many rows of $Q$ does a block have?</p>`,a:q,tol:.4,
 w:[...(c!==q?[[c,'For Q there is a further limit: at most d.']]:[]),[M/d,'Four blocks share the memory.']],h:'The smaller of $M/(4d)$ and $d$.',s:`<p>$${M}/(4\\cdot${d})=${M/(4*d)}$. The smaller of ${M/(4*d)} and ${d} is ${q}.</p>`}});
nm('tilesq',[[128,16,32],[64,16,16],[256,64,32]],(N,a,b)=>({
 q:`<p>$N=${N}$, $B_r=${a}$, $B_c=${b}$. How many tiles?</p>`,a:N*N/a/b,tol:.4,
 w:[[N/a+N/b,'Multiply the numbers of blocks.'],[N*N,'That is the number of cells.']],h:'$(N/B_r)\\cdot(N/B_c)$',s:`<p>$${N/a}\\cdot${N/b}=${N*N/a/b}$.</p>`}));
nm('less',[[2048,64,25600],[4096,128,40960],[1024,64,16384]],(N,d,M)=>({
 q:`<p>$N=${N}$, $d=${d}$, $M=${M}$. How many million numbers does FlashAttention move, by $N^2d^2/M$?</p>`,a:N*N*d*d/M/1e6,tol:.011,
 w:[[N*N/1e6,'That is about the ordinary traffic.'],[N*N*d/M/1e6,'The width is squared.']],h:'Insert.',s:`<p>$${N}^2\\cdot${d}^2/${M}=${r(N*N*d*d/M)}$, so ${r(N*N*d*d/M/1e6,2)} million.</p>`}));
mc('true','Which sentence about FlashAttention is right?',[
 ['It is exact, still quadratic in calculations, and saves transport',1,'Right. All three belong together.'],['It is an approximation with linear work',0,'Those are the methods of the last chapter.'],['It needs a newly trained model',0,'It can be switched on for any model with ordinary attention.']],
 'What stays, what gets smaller?','Remember: same result, other order.');
nm('faster',[[60,12],[143,113],[90,40]],(a,b)=>({
 q:`<p>A step took ${a} milliseconds and now takes ${b}. How many times as fast is it?</p>`,a:a/b,tol:.011,
 w:[[a-b,'That is the time saved in milliseconds.'],[b/a,'The other way round.'],[(a-b)/a,'That is the share of the time saved.']],h:'Old divided by new.',s:`<p>$${a}/${b}=${r(a/b)}$ times as fast. The time saved is ${r(100*(a-b)/a,0)} per cent.</p>`}));
mc('first','"Is FlashAttention not just another approximation?" Which beginning is strongest?',[
 ['"No, the result is identical. It changes the order of the calculations so that the large matrix never goes to the slow memory."',1,'Right. It corrects politely and gives the reason.'],['"Yes, but a good one."',0,'It is exact.'],['"I do not know, but it is fast."',0,'Then the most important property is missing.'],['"It is linear attention."',0,'That is another method.']],
 'What would you see if you compared both outputs?','Offer to explain the online softmax. Usually that is the next question.');
};
