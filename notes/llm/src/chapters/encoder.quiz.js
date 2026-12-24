module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const g=n=>String(n);

group('Compute');
num('One attention','mha',[[768,12],[256,4],[1024,16]],(d,h)=>({
 q:`<p>A model has width ${d} and ${h} heads of width $${d}/${h}$. How many weights does one multi-head attention have, with the output matrix and without biases?</p>`,a:4*d*d,tol:.5,
 w:[[3*d*d,'You left out the output matrix.'],[4*d*d/h,'That is a quarter of the way: all heads together have the full width.'],[4*d*d*h,'The heads divide the width. They do not multiply the weights.'],[3*d*d/h,'That is one head only, and without the output matrix.']],
 h:'Four squares of the width.',s:`<p>$4\\cdot${d}\\cdot${d}=${4*d*d}$. The number of heads plays no role.</p>`}));
num('A whole layer','mha',[[256,1024],[512,1024],[128,512]],(d,f)=>({
 q:`<p>Width ${d}, inner width of the feed-forward network ${f}, no biases, output matrix included. How many weights has one encoder layer? Leave out normalisation.</p>`,a:4*d*d+2*d*f,tol:.5,
 w:[[4*d*d,'That is only the attention.'],[2*d*f,'That is only the feed-forward network.'],[4*d*d+d*f,'The feed-forward network has two matrices.'],[3*d*d+2*d*f,'The output matrix is missing.']],
 h:'Attention plus two matrices.',s:`<p>$4\\cdot${d}\\cdot${d}+2\\cdot${d}\\cdot${f}=${4*d*d+2*d*f}$.</p>`}));
num('Scores in a batch','batch',[[4,12,2],[8,10,4],[2,50,8]],(b,t,h)=>({
 q:`<p>A batch of ${b} sequences with ${t} tokens each goes through one attention layer with ${h} heads. How many scores are computed?</p>`,a:b*h*t*t,tol:.5,
 w:[[b*t*t,'Each head has its own grid.'],[h*t*t,'Count all sequences of the batch.'],[b*h*t,'Each token looks at each token, so the length counts twice.'],[(b*t)**2*h,'Tokens of different sequences do not look at each other.']],
 h:'One grid for each head and each sequence.',s:`<p>$${b}\\cdot${h}\\cdot${t}\\cdot${t}=${b*h*t*t}$.</p>`}));

group('Understand');
mcq('What changes with the heads','split','You go from 8 to 16 heads and keep the width of the model. What happens?',[
 ['Each head becomes half as wide, the number of weights stays the same',1,'Right. The heads share a fixed width.'],
 ['The number of weights doubles',0,'Only if each head kept its width.'],
 ['The output becomes twice as wide',0,'Placed side by side, the heads always give the full width.'],
 ['Each grid of scores becomes smaller',0,'Its size depends only on the number of tokens.']],
 'What is $d_k$ now?','$h\\cdot d_k$ always gives the width of the model.');
mcq('The last matrix','split','What is the output matrix $W_O$ for?',[
 ['It mixes the results of the heads',1,'Right. Until then each head has its own part of the vector.'],
 ['It makes the weights add up to 1',0,'The softmax does that.'],
 ['It brings back word order',0,'It treats every position alike.'],
 ['It turns vectors into words',0,'That happens at the end of the decoder.']],
 'What do the heads know of each other before it?','Without it, the parts would simply lie next to each other.');
multiq('Attention or feed-forward?','alone','Which statements are true for the feed-forward network?',[
 ['It sees only one word at a time',1],['It uses the same weights for every position',1],['It holds most of the weights of a usual layer',1],['Its cost grows with the square of the text length',0],['It has different weights for each word of the sentence',0]],
 'Does a word know anything about its neighbours here?','Its cost grows in proportion to the length. The square comes from attention.');
mcq('Right length','batch','Three independent sentences have 7, 12 and 9 tokens. What is the smallest length that lets each be processed completely?',[
 ['12',1,'Right. The longest sentence decides.'],['28',0,'They are independent, so they are not joined.'],['9',0,'Then the longest would be cut.'],['7',0,'Then two sentences would be cut.']],
 'Are the sentences joined?','The shorter ones are filled up with padding.');
mcq('What still waits','parallel','Which work in a six-layer encoder cannot run at the same time?',[
 ['The layers, one after the other',1,'Right. Each needs the result of the one before.'],
 ['The words of one layer',0,'These run together.'],['The heads of one layer',0,'These are independent.'],['The sentences of a batch',0,'They know nothing of each other.']],
 'Who needs whose result?','Within a layer everything is parallel. The depth stays.');
mcq('Equal work','price','For which length do both kinds of layers need about the same work, with width $d$?',[
 ['When the number of words equals the width',1,'Right. Divide both formulas by length times width.'],['Always',0,'One grows with the length, the other with its square.'],['Never',0,'Set the two formulas equal.'],['When there is only one head',0,'The heads do not matter here.']],
 'Set $T^2d$ equal to $Td^2$.','Below that length, attention needs less work, above it more. In both cases it waits less.');
mcq('Shuffled','same','You exchange two words at the input of an encoder without positions. What happens at the output?',[
 ['The same vectors appear, with two of them exchanged',1,'Right. That is what equivariant means.'],
 ['Nothing at all changes',0,'The vectors move along with their words.'],
 ['All vectors change',0,'Each word finds the same partners as before.'],
 ['Only the two exchanged words get new vectors',0,'Their vectors stay the same, only the places change.']],
 'Does any word get a different score with another word?','$\\text{Attention}(PX)=P\\,\\text{Attention}(X)$.');

group('Real situations');
mcq('Smaller, please','where','A model must lose a third of its weights. Somebody suggests halving the number of heads and keeping the width. What do you say?',[
 ['That saves nothing; the feed-forward width or the number of layers would',1,'Right. The heads only divide the width.'],
 ['Good, that halves the weights of the attention',0,'With the same width, the matrices stay the same size.'],
 ['Good, but the model will no longer know the word order',0,'Heads have nothing to do with order.'],
 ['It is impossible to have fewer heads',0,'Any number works that divides the width.']],
 'Which formula contains $h$?','Removing trained heads completely, without widening the others, is something else. That does save weights.');
mcq('Where to prune','sixteen','You want to remove heads from a translation model with encoder and decoder. Where are you most careful?',[
 ['In the attention between decoder and encoder',1,'Right. In the study this part suffered most.'],
 ['In the self-attention of the encoder',0,'There, much could be removed.'],
 ['In the self-attention of the decoder',0,'It was less sensitive too.'],
 ['It makes no difference',0,'The study found clear differences.']],
 'Which attention carries the meaning over to the other language?','And always measure on your own task, because the share of removable heads differs from model to model.');
mcq('A strange number','batch','A sentence has 15 tokens, the model has 3 heads. A colleague expects score grids of size $5\\times5$. Why is that wrong?',[
 ['The heads divide the width of the vectors, not the text',1,'Right. Each head sees all 15 tokens.'],
 ['The grids are $45\\times45$',0,'The heads do not multiply the text either.'],
 ['Only the first head sees the whole text',0,'All of them do.'],
 ['It is right for short texts',0,'It is never right.']],
 'What exactly is divided by the number of heads?','Three grids of size $15\\times15$.');
mcq('Other data','alphafold','You want to use an encoder for data that is not text: the 40 sensors of a machine at one moment, in no particular order. What fits well?',[
 ['One token for each sensor, with a learned vector for its kind, and no order',1,'Right. Here the missing sense of order is even an advantage.'],
 ['It is impossible, Transformers need words',0,'They need vectors.'],
 ['Sort the sensors by name and add positions',0,'This would invent an order that means nothing.'],
 ['Use a recurrent network, since it knows order',0,'There is no order to know.']],
 'What does attention really need as input?','Any set of vectors will do. The order is added only if the data has one.');

nm('dk',[[768,12],[1024,16],[512,4]],(d,h)=>({
 q:`<p>A model has width ${d} and ${h} heads. How wide is each head?</p>`,a:d/h,
 w:[[d,'That is the width of all heads together.'],[d*h,'Divide, do not multiply.']],h:'The heads share the width.',s:`<p>$${d}/${h}=${d/h}$.</p>`}));
mc('who','Where can the word "it" get information from "animal"?',[
 ['In the attention',1,'Right. Only there do words see each other.'],['In the feed-forward network',0,'It sees one word at a time.'],['In both',0,'The feed-forward network never sees a second word.'],['In neither, the embedding contains it',0,'The embedding does not know the sentence.']],
 'Which part talks, and which part thinks alone?','The feed-forward network can then work with what attention has brought.');
nm('batch',[[4,5,8,64],[2,9,11,128],[3,6,20,32]],(b,x,y,d)=>({
 q:`<p>A batch has ${b} sentences. The shortest has ${x} tokens, the longest ${y}, and each token is a vector of width ${d}. How many numbers does the input have after padding?</p>`,a:b*y*d,tol:.5,
 w:[[b*x*d,'The longest sentence sets the length.'],[y*d,'That is one sentence.'],[b*y,'Each token has a whole vector.']],h:'Batch times length times width.',s:`<p>$${b}\\cdot${y}\\cdot${d}=${b*y*d}$.</p>`}));
nm('params',[[64],[128],[100]],d=>({
 q:`<p>Width ${d}, inner width four times as large, no biases. How many weights does the feed-forward network have?</p>`,a:8*d*d,tol:.5,
 w:[[4*d*d,'That is one of the two matrices. It is also the size of the attention.'],[16*d*d,'Both matrices connect the width with the inner width, not the inner width with itself.']],h:'Two matrices of size width times inner width.',s:`<p>$2\\cdot${d}\\cdot${4*d}=${8*d*d}$, twice as many as in the attention.</p>`}));
mc('equi','You average all output vectors of an encoder without positions to get one vector for the sentence. What about "dog bites man" and "man bites dog"?',[
 ['Both sentences get exactly the same vector',1,'Right. The same vectors in another order have the same average.'],
 ['The vectors differ slightly',0,'No word has a different vector.'],
 ['They differ, because the weights are computed anew',0,'Computed anew, but with the same result.'],
 ['An average is not possible',0,'It is, and often used.']],
 'Does the order of the terms matter in a sum?','A classifier on top could not tell the two sentences apart, however long it is trained.');
mc('prune','What do the pruning results show?',[
 ['After training, a model may contain heads that it hardly needs',1,'Right. But how many depends on the model and the task.'],
 ['One head is always enough',0,'For one layer of the translation model, a single head cost 13.6 points of BLEU.'],
 ['Heads are useless, so you should train with one',0,'With one head, the trained model was worse.'],
 ['Pruning doubles the speed',0,'Half of the heads gave 17.5 per cent, and only on larger batches.']],
 'Compare training with one head and removing heads later.','Training with several heads and removing some afterwards is not the same as training with few.');
mc('first','"What is multi-head attention?" Which beginning is strongest?',[
 ['"Several attentions in parallel, each on its own slice of the width, so that a token can follow different relations at once. The slices are joined and mixed by one more matrix."',1,'Right. Mechanism, reason and end in two sentences.'],
 ['"The model pays attention to many things, like a person with many heads."',0,'A picture without a mechanism.'],
 ['"It is attention repeated eight times, one after the other."',0,'They run side by side, not in a row.'],
 ['"It makes the model eight times larger and therefore better."',0,'The size stays the same.']],
 'Look for the mechanism and the reason.','A good next sentence would name the cost: about the same as one head of full width.');
};
