const S=require('./sparse.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
group('Compute');
num('Operations for the table','square',[[512,64],[2048,128],[1024,256]],(T,d)=>({
 q:`<p>$T=${T}$ tokens, $d=${d}$. How many million additions and multiplications does $QK^\\top$ need?</p>`,a:T*T*(2*d-1)/1e6,tol:.11,
 w:[[T*T*d/1e6,'Count the additions too: 2d − 1 for each cell.'],[T*(2*d-1)/1e6,'There are T times T cells.'],[T*d*d/1e6,'Each cell needs one product of vectors of length d.']],
 h:'Number of cells times operations for each cell.',s:`<p>$${T}^2=${T*T}$ cells with $2\\cdot${d}-1=${2*d-1}$ operations: $${T*T}\\cdot${2*d-1}=${T*T*(2*d-1)}$.</p>`}));
num('Cells in a window','window',[[5,64],[7,20],[9,50]],(c,T)=>{const w=(c-1)/2;return{
 q:`<p>Each of ${T} words looks at a window of ${c} words, ${w} on each side. How many cells are computed, with the edges taken into account?</p>`,a:S.spLocal(c,T),tol:.4,
 w:[[c*T,'At the edges, some neighbours are missing.'],[c*T-w*w,'On each side 1 + 2 + … + w are missing, together w(w+1).'],[c*(T+w)-w*(w+1),'There are only T rows.'],[T*T,'That is full attention.']],
 h:'Subtract what is missing at both edges.',s:`<p>$${c}\\cdot${T}-${w}\\cdot${w+1}=${S.spLocal(c,T)}$.</p>`}});
num('Cells in blocks','cut',[[64,4],[128,8],[96,3]],(T,n)=>({
 q:`<p>${T} words, ${n} blocks. Each block looks at exactly one block. How many cells are computed?</p>`,a:T*T/n,tol:.4,
 w:[[T*T/(n*n),'That is a single block.'],[T*T,'That is full attention.'],[T/n,'That is the length of a block.']],
 h:'Number of blocks times block length squared.',s:`<p>Each block has ${T/n} words. $${n}\\cdot${T/n}^2=${T*T/n}$.</p>`}));
num('Memory in bytes','layers',[[1000,8,2],[2000,4,4],[500,16,4]],(T,h,b)=>({
 q:`<p>One layer, ${h} heads, ${T} tokens, ${b} bytes for each score. How many MB do the tables of scores need? (1 MB is a million bytes.)</p>`,a:h*T*T*b/1e6,tol:.06,
 w:[[T*T*b/1e6,'That is one head.'],[h*T*T/1e6,'Each number takes several bytes.'],[h*T*b/1e6,'The table has T times T cells.']],
 h:'Heads times length squared times bytes.',s:`<p>$${h}\\cdot${T}^2\\cdot${b}=${h*T*T*b}$ bytes, so ${r(h*T*T*b/1e6)} MB.</p>`}));
group('Understand');
mcq('Attention or not?','layers','The text gets three times as long. What happens to the cost?',[
 ['Attention 9 times, feed-forward network 3 times',1,'Right. One is quadratic, the other linear.'],['Both 9 times',0,'The feed-forward network treats each token alone.'],['Both 3 times',0,'In attention, everyone looks at everyone.'],['Attention 3 times, feed-forward network 9 times',0,'The other way round.']],
 'Which of the two compares tokens with each other?','For very long texts, attention therefore dominates.');
mcq('How far does it reach?','far','Each word sees itself and 4 words to the left. How many layers does the last of 41 words need to learn something about the first?',[
 ['10',1,'Right. Each layer reaches 4 words further.'],['1',0,'The first word is 40 places away.'],['40',0,'Each layer jumps up to 4 places.'],['8',0,'Divide the distance by 4, not by 5.']],
 'Distance divided by reach.','A global token would shorten this to two layers.');
mcq('Still quadratic?','cut','Block attention with a fixed number of 4 blocks. How does the work grow with the length?',[
 ['Quadratically, only four times cheaper',1,'Right. The blocks grow with the text.'],['In proportion',0,'That needs blocks of a fixed size.'],['Not at all',0,'Longer texts give larger blocks.'],['With the root',0,'Then it would grow more slowly than the text itself.']],
 'What is T²/4 if T doubles?','With blocks of a fixed length of 128, on the other hand, it would be linear.');
mcq('Why Q = K?','reformer','Why does the Reformer make queries and keys with the same table?',[
 ['So that the same hash compares like with like',1,'Right. Otherwise the drawers would mean different things.'],['To save the softmax',0,'It is still there within each drawer.'],['Because the values need it',0,'The values are not sorted by themselves.'],['To make the text shorter',0,'The length stays the same.']],
 'What does the drawer of a query say about the drawer of its key?','The query must find the keys in the drawer into which it falls itself.');
mcq('What does Linformer compress?','linformer','What does Linformer shorten from T to k?',[
 ['Keys and values, along the text',1,'Right. The queries stay, one for each word.'],['The queries',0,'Then you would get too few outputs.'],['The width of the vectors',0,'It compresses the number of places, not the width.'],['The vocabulary',0,'That has nothing to do with it.']],
 'What shape does the new table of weights have?','T rows and k columns.');
multiq('Exact or not?','table','Which methods give another result than full attention?',[
 ['Window',1],['Blocks',1],['Linformer',1],['Performer',1],['Computing full attention block by block and putting it together',0]],
 'Which one leaves nothing out?','Computing in portions changes nothing about the result. This is the idea of the next chapter.');
mcq('Same cost, same result?','performer','A window with c = 1 and a summary with k = 1 cost the same. Do they compute the same?',[
 ['No. One sees only itself, the other an average of all',1,'Right. Cost says nothing about content.'],['Yes, equal cost means equal result',0,'You can compute very different things for the same money.'],['Yes, both are the average',0,'The window has no average.'],['Yes, if the text is short enough',0,'Only with a single word.']],
 'What does each word get to see?','Compare methods by what they leave out.');
group('Real situations');
mcq('A novel','dna','You want to find out who the murderer is in a novel of 150000 words. The hint is in chapter 1, the solution in chapter 30. What is risky?',[
 ['A model that only has narrow windows and few layers',1,'Right. The hint may not get through.'],['A model with global tokens',0,'They are made for such distances.'],['Full attention',0,'Expensive, but it sees both places.'],['Searching for passages about the characters',0,'This is often a good idea.']],
 'How far does the information have to travel?','A test with hidden facts at different places shows how far a model really sees.');
mcq('Faster on paper','table','Your new pattern needs a tenth of the operations. In the test it is slower than before. What is a likely reason?',[
 ['Collecting scattered cells takes longer than computing them',1,'Right. Memory traffic, not arithmetic, is often the limit.'],['The number of operations was wrong',0,'It can be right and still say little.'],['The model has forgotten something',0,'That would affect quality, not speed.'],['Graphics processors cannot multiply',0,'That is what they do best.']],
 'What does a processor do between two calculations?','So always measure the time as well.');
mcq('Learned selection','deepseek','What is the main difference between the selection of DeepSeek and a fixed window?',[
 ['It depends on the content: distant tokens can be selected too',1,'Right. Every token gets its own list.'],['It always takes the last 2048 tokens',0,'That would be a window.'],['It takes random tokens',0,'A small network scores them.'],['It removes tokens from the text for good',0,'The next token can choose others.']],
 'Who decides which tokens count?','For this a score must be computed for every earlier token, but a very cheap one.');
mcq('Only 600 tokens','square','Your texts have 600 tokens at most. A colleague wants to build in sparse attention. What do you say?',[
 ['Not worth it. For short texts, full attention is fast and exact',1,'Right. The problem begins with thousands of tokens.'],['A good idea, sparse is always faster',0,'With short texts, the effort is larger than the gain.'],['Yes, because of the vocabulary',0,'It has nothing to do with it.'],['Then the model must be trained from scratch, but it is worth it',0,'For 600 tokens it is not.']],
 'How large is 600 squared?','First measure where the time is lost.');
nm('ops',[[256,64],[1024,64],[512,128]],(T,d)=>({
 q:`<p>$T=${T}$, $d=${d}$. How many million operations does $QK^\\top$ need, with $2d-1$ for each cell?</p>`,a:T*T*(2*d-1)/1e6,tol:.06,
 w:[[T*T*d/1e6,'Multiplications and additions both count.'],[T*T/1e6,'That is the number of cells.']],h:'$T^2(2d-1)$',s:`<p>$${T*T}\\cdot${2*d-1}=${T*T*(2*d-1)}$.</p>`}));
nm('double',[[3],[10],[100]],m=>({
 q:`<p>The table of scores needs ${m} MB. How many MB does it need for a text twice as long with twice as many heads?</p>`,a:8*m,tol:.4,
 w:[[4*m,'The number of heads doubles too.'],[2*m,'The length counts squared.'],[16*m,'The heads count only once.']],h:'Four times two.',s:`<p>$${m}\\cdot2^2\\cdot2=${8*m}$ MB.</p>`}));
nm('cells',[[3,12],[5,10],[7,16]],(c,T)=>{const w=(c-1)/2;return{
 q:`<p>Window $c=${c}$, $T=${T}$ words. How many cells?</p>`,a:S.spLocal(c,T),tol:.4,
 w:[[c*T,'Subtract what sticks out at both edges.'],[c*T-c,'Missing are w(w+1) cells.']],h:`$w=${w}$ on each side.`,s:`<p>$${c}\\cdot${T}-${w}\\cdot${w+1}=${S.spLocal(c,T)}$.</p>`}});
mc('window','$T=1024$. The work of the window should be at most half of full attention. Which windows are allowed?',[
 ['512, 256 and 128',1,'Right. c times T must be at most T²/2, so c at most T/2.'],['Only 128',0,'256 and 512 fit as well.'],['768 and 512',0,'768 is more than half.'],['All of them',0,'Not the ones above 512.']],
 'Solve $cT\\le T^2/2$.','At c = 512 it is exactly half, without the edges.');
nm('blocks',[[1024,16],[512,4],[2048,8]],(T,n)=>({
 q:`<p>How many per cent of the cells does block attention with ${n} blocks compute for ${T} words?</p>`,a:100/n,tol:.06,
 w:[[100-100/n,'That is what is saved.'],[100/(n*n),'n blocks are computed, not one.']],h:'n of n² blocks.',s:`<p>$${n}/${n*n}=${r(1/n,4)}$, so ${r(100/n)} per cent. The length does not matter.</p>`}));
nm('extra',[[1024,64],[512,32],[2048,128]],(T,l)=>({
 q:`<p>${T} words in blocks of ${l} words. Each block looks at itself and at one other random block. How many blocks of the table are computed?</p>`,a:2*T/l,tol:.4,
 w:[[T/l,'Each row has two blocks.'],[(T/l)**2,'Those are all blocks.']],h:'Two for each block row.',s:`<p>$${T}/${l}=${T/l}$ rows with 2 blocks each: ${2*T/l}.</p>`}));
mc('drawer','$xR=(-0.7,\\ 0.4)$. Into which of the four drawers 0 to 3 does $x$ go?',[
 ['2',1,'Right. (−0.7, 0.4, 0.7, −0.4): the third entry is the largest.'],['1',0,'Compare with the negatives as well. 0.7 is larger than 0.4.'],['0',0,'The first entry is −0.7.'],['3',0,'The last entry is −0.4.']],
 'Write the two numbers and their negatives in a row.','Counting starts at 0.');
mc('which','$Q$, $K$ and $V$ have $T=100000$ rows and $d=64$ columns. In which order do you multiply without a softmax?',[
 ['$Q(K^\\top V)$, because $K^\\top V$ has only 64 times 64 cells',1,'Right. The large table never appears.'],['$(QK^\\top)V$, as always',0,'That would be ten billion cells.'],['It does not matter',0,'The result is the same, the work is not.']],
 'How large is the table in between?','The first way needs about 1600 times more operations.');
nm('share',[[2048,65536],[1024,32768],[2048,16384]],(k,T)=>({
 q:`<p>A token chooses ${k} of ${T} earlier tokens. How many per cent is that?</p>`,a:100*k/T,tol:.02,
 w:[[k/T,'In per cent, multiply by 100.'],[100-100*k/T,'That is what is left out.']],h:'Divide.',s:`<p>$${k}/${T}=${r(k/T,5)}$, so ${r(100*k/T)} per cent.</p>`}));
mc('first','"How would you make attention cheaper?" Which beginning is strongest?',[
 ['"First I check whether an exact, fast implementation is enough. Only for really long texts would I leave something out, and then the question is which pairs we can do without."',1,'Right. First without loss, then with a reason.'],['"With Linformer."',0,'A name without a reason.'],['"With fewer layers."',0,'That makes the model smaller, not attention cheaper.'],['"You cannot, it is quadratic."',0,'There are many ways.']],
 'What costs nothing in quality?','Then name one method for each kind: pattern, content, summary.');
};
