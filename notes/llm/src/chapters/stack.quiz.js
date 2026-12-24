module.exports=({group,num,mcq,multiq,mc,multi,nm,r,par})=>{
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,sd=(a,k=0)=>{const u=mean(a);return Math.sqrt(a.reduce((s,v)=>s+(v-u)**2,0)/(a.length-k))},l3=a=>a.map(x=>r(x)).join(',\\ ');

group('Compute');
num('One entry of a position','formula',[[2,4,2],[5,4,2],[30,8,4]],(j,d,k)=>{const i=k/2,w=10000**(-2*i/d),a=Math.sin(j*w);return{
 q:`<p>The width is ${d}. What is entry number ${k} of the sinusoidal vector for position ${j}? Entries are counted from 0, the base is 10000.</p>`,a,tol:.0011,
 w:[[Math.cos(j*w),'Even entries hold a sine.'],[Math.sin(j*w*Math.PI/180),'The angle is in radians, not in degrees.'],[Math.sin(j*10000**(-2*k/d)),'The number of the pair is '+i+', half of the entry.'],[Math.sin(j),'That is entry 0, the fastest pair.']],
 h:`Entry ${k} belongs to the pair $i=${i}$.`,s:`<p>The speed is $1/10000^{${2*i}/${d}}=${r(w,4)}$. So $\\sin(${r(j*w)})=${r(a)}$.</p>`}});
num('Batch or layer','bnln',[[[3,1,2],[6,0,9],[0,5,4]],[[2,4,6],[1,1,4],[0,7,2]],[[5,1,3],[2,8,2],[-1,3,1]]],(...X)=>{const c=X.map(q=>q[0]),a=(c[1]-mean(c))/sd(c),R=X[1],b=(R[0]-mean(R))/sd(R);return{
 q:`<p>Rows are features, columns are examples:</p>$$\\begin{bmatrix}${X.map(q=>q.join('&')).join('\\\\')}\\end{bmatrix}$$<p>What does layer normalisation make of the ${X[1][0]} in the second row, first column? Divide the variance by $n$, with $\\gamma=1$ and $\\beta=0$.</p>`,a,tol:.011,
 w:[[b,'That is batch normalisation. Take the features of one example, a column here.'],[(c[1]-mean(c))/sd(c,1),'You divided the variance by n−1. Here it is n.'],[c[1]-mean(c),'Now divide by the standard deviation.']],
 h:'Mean and standard deviation of the first column.',s:`<p>The column is $(${l3(c)})$ with the mean ${r(mean(c))} and the standard deviation ${r(sd(c))}. The result is $(${r(c[1])}-${par(+r(mean(c)))})/${r(sd(c))}=${r(a,2)}$.</p>`}});
num('Many weak layers','fade',[[.8,10],[.9,40],[.7,12]],(f,L)=>({
 q:`<p>Each of ${L} layers multiplies a gradient by ${r(f)}. There are no shortcuts. Which share arrives at the bottom?</p>`,a:f**L,tol:.0011,
 w:[[1-L*(1-f),'The shares multiply. They are not subtracted one by one.'],[f,'That is after one layer.'],[f/L,'Take the power, not a division.']],
 h:'Multiply the same number again and again.',s:`<p>$${r(f)}^{${L}}=${r(f**L)}$.</p>`}));

group('Understand');
mcq('The same step','rotate','What do the step from position 3 to 7 and the step from 50 to 54 have in common?',[
 ['Each pair is turned by the same angle',1,'Right. The angle depends only on the difference of 4.'],
 ['Both end at the same vector',0,'The end depends on the start.'],
 ['Only the cosines change',0,'Both change.'],
 ['Nothing, because later positions turn faster',0,'The speed belongs to the pair, not to the position.']],
 'What does the matrix contain?','That is why the distance of two positions depends only on their difference.');
mcq('Learned positions','candidates','A model has learned one vector for each of 1024 positions. What about position 1025?',[
 ['There is no vector for it',1,'Right. It was never trained.'],
 ['It is computed from the formula',0,'Learned vectors have no formula.'],
 ['It gets the vector of position 1',0,'That would confuse the model.'],
 ['It does not matter, attention knows the order',0,'It knows nothing about it.']],
 'Where would the vector come from?','With sine and cosine, a vector exists for every position. Whether the model can use it is another question, and a later chapter answers it.');
multiq('Layer normalisation','bnln','What is true for layer normalisation?',[
 ['It works with a batch of size 1',1],['It does the same in training and in use',1],['It has two learned numbers for each feature',1],['It needs stored averages from training',0],['The result of one text depends on the other texts in the batch',0]],
 'Which numbers does it look at?','It uses only the features of one token. The learned numbers are $\\gamma$ and $\\beta$.');
mcq('Shapes','plus','Why does every part of a Transformer layer give back vectors of the same width?',[
 ['So that the input can be added to the output',1,'Right. Only equal shapes can be added.'],
 ['Because the softmax demands it',0,'It works on scores, whose size depends on the length.'],
 ['To save weights',0,'A smaller width would save more.'],
 ['Because the vocabulary has this size',0,'It is much larger.']],
 'What happens after each part?','It also allows any number of layers to be stacked.');
mcq('A layer that does nothing','plus','A layer with a shortcut has learned $F(x)=0$. What does it give back?',[
 ['Its input, unchanged',1,'Right. So an unnecessary layer does no harm.'],
 ['0',0,'The shortcut adds the input.'],
 ['The mean of the input',0,'Nothing is averaged here.'],
 ['The input, doubled',0,'It is added only once.']],
 'Put 0 into $x+F(x)$.','This is one reason why more layers with shortcuts seldom make training worse.');
mcq('The free road','postpre','In which order does the main path from bottom to top stay free of normalisations?',[
 ['$x+F(\\text{LN}(x))$',1,'Right. The normalisation sits on the side road.'],['$\\text{LN}(x+F(x))$',0,'Here every layer normalises the main path.'],['$\\text{LN}(F(x))$',0,'There is no shortcut at all.'],['$F(x+\\text{LN}(x))$',0,'The input passes through the layer itself.']],
 'Follow the $x$ that is not inside a function.','This is pre-norm. At the very top one more normalisation is added.');
mcq('Chosen or learned?','learned','Which of these is learned during training?',[
 ['$\\gamma$ and $\\beta$ of the normalisation',1,'Right.'],['The number of heads',0,'People choose it before training.'],['The causal mask',0,'It follows from the length.'],['The sinusoidal vectors',0,'They come from a formula.']],
 'Which of them does the gradient change?','With learned positions, the position vectors would be learned too.');

group('Real situations');
mcq('Different alone and in a group','bnln','Your text model gives an answer that depends on which other texts are in the same batch. What is a likely cause?',[
 ['A normalisation over the batch, or padding that is not masked',1,'Right. Both mix texts that should not know each other.'],
 ['Layer normalisation',0,'It looks only at one token.'],
 ['The shortcuts',0,'They add only the own input.'],
 ['The positions',0,'They depend only on the own place.']],
 'Which parts combine numbers from different texts?','Test: send a text alone and together with others, and compare the results.');
mcq('Nothing arrives','fade','You train 30 layers without shortcuts. The gradients of the lowest layers are around 0.00001. What do you change first?',[
 ['Add shortcuts around the layers',1,'Right. Then a direct path leads down.'],
 ['Make the learning rate 100000 times larger',0,'The upper layers would explode.'],
 ['Add more layers',0,'That makes it worse.'],
 ['Leave out the lowest layers from training',0,'They would stay random.']],
 'What does a path without multiplications give you?','Together with normalisation, this is the standard remedy.');
mcq('The loss shoots up','opt','After ten days the loss suddenly rises. The activations of the last layer had been growing for hours. What is the best reaction?',[
 ['Go back to a saved state before the growth, lower the learning rate and continue',1,'Right. That is how it was handled for OPT-175B.'],
 ['Go on, it will calm down by itself',0,'Usually it does not, and good states are overwritten.'],
 ['Start again from the beginning',0,'Ten days would be lost without need.'],
 ['Go back to the last saved state before the jump, with the same settings',0,'The growth had begun earlier, so it would probably happen again.']],
 'Where did the trouble begin, and what would make it happen again?','The state must come from before the first signs, and something must change.');
mcq('A test that is too easy','shuffled','Your model reaches 91 per cent. For curiosity you shuffle the words of the test sentences, and it still reaches 89. What do you conclude?',[
 ['This test says little about whether the model understands sentences',1,'Right. Most of it can be solved from the words alone.'],
 ['The model is excellent, since it understands even shuffled text',0,'It probably never needed the order.'],
 ['The positions are broken for certain',0,'Possible, but the test cannot show it.'],
 ['Shuffled training data would be better',0,'The study found losses in every task.']],
 'What does the test measure if order does not matter?','Add examples in which only the order decides, such as "the dog bites the man" and "the man bites the dog".');

mc('onehot','Each position gets a vector with a single 1. What is the distance between positions 1 and 2, compared with positions 1 and 90?',[
 ['The same, about 1.41',1,'Right. So the vectors cannot say "near" or "far".'],['Smaller, because they are neighbours',0,'Any two such vectors differ in exactly two places.'],['Zero',0,'They differ in two places.'],['Larger',0,'It is the same for all pairs.']],
 'In how many entries do two such vectors differ?','$\\sqrt{1+1}=1.414$ for every pair.');
nm('pe1',[[1],[2],[4]],j=>({
 q:`<p>What is entry 1 of the sinusoidal vector for position ${j}? Entries are counted from 0.</p>`,a:Math.cos(j),tol:.0011,
 w:[[Math.sin(j),'Entry 1 is odd, so it is a cosine.'],[Math.cos(j*Math.PI/180),'Set the calculator to radians.']],h:'The first pair has the speed 1.',s:`<p>$\\cos(${j})=${r(Math.cos(j))}$, in radians.</p>`}));
nm('grad',[[.1],[.3],[-.2]],f=>({
 q:`<p>For single numbers, a layer has the derivative ${r(f)}. What is the derivative with a shortcut?</p>`,a:1+f,
 w:[[f,'That is without the shortcut.'],[1,'The layer itself adds its own share.']],h:'Derivative of $x+F(x)$.',s:`<p>$1${f<0?'':'+'}${r(f)}=${r(1+f)}$. A path with the factor 1 stays open.</p>`}));
nm('ln1',[[[1,4,-3],0],[[2,6,4],1],[[0,5,1],1]],(a,i)=>({
 q:`<p>One token has the features $(${l3(a)})$. What does layer normalisation make of the ${a[i]}? Divide the variance by $n$.</p>`,a:(a[i]-mean(a))/sd(a),tol:.011,
 w:[[(a[i]-mean(a))/sd(a,1),'You divided the variance by n−1.'],[a[i]-mean(a),'Now divide by the standard deviation.'],[(a[i]-mean(a))/sd(a)**2,'Divide by the standard deviation, not by the variance.']],h:'Subtract the mean, divide by the standard deviation.',s:`<p>Mean ${r(mean(a))}, standard deviation ${r(sd(a))}. The result is ${r((a[i]-mean(a))/sd(a),2)}.</p>`}));
mc('axis','A table has one example in each row and one feature in each column. Along what do you compute the mean for batch normalisation?',[
 ['Along each column',1,'Right. One feature, all examples.'],['Along each row',0,'This time the examples are rows. That would be layer normalisation.'],['Over the whole table',0,'Each feature needs its own mean.'],['Along the diagonal',0,'It has no meaning here.']],
 'Where are all values of one feature?','In the example above it was the other way round. Always look first.');
mc('prepost','Why does the original Transformer need a warm-up with tiny steps?',[
 ['With post-norm, the gradients near the output are large at the start',1,'Right. Full steps would ruin the training.'],
 ['Because the positions have to be learned first',0,'The original computes them from a formula.'],
 ['Because the graphics cards must warm up',0,'The name has nothing to do with temperature.'],
 ['Because the shortcuts are added later',0,'They are there from the beginning.']],
 'What is special at the start of training with post-norm?','With pre-norm the problem is much smaller, although many large models still use a short warm-up.');
multi('learned','Which of these does a person choose before training?',[
 ['The width of the model',1],['The number of layers',1],['The size of the vocabulary',1],['The weights in $W_Q$',0],['The size of the causal mask',0]],
 'What is neither learned nor chosen?','The mask follows from the length of the text. $W_Q$ is learned.');
mc('testorder','Which pair of sentences shows best whether a model uses word order?',[
 ['"The cat chased the dog" and "The dog chased the cat"',1,'Right. Same words, different meaning.'],
 ['"I like tea" and "I hate rain"',0,'The words already differ.'],
 ['"A nice day" and "A lovely day"',0,'This tests similar words.'],
 ['"Yes" and "No"',0,'With one word there is no order.']],
 'What must be equal, and what different?','If only the order differs, the words alone cannot help. The PAWS task contains many such pairs.');
mc('first','"How do you make a very deep Transformer trainable?" Which beginning is strongest?',[
 ['"Residual connections keep a direct path for the gradient, and normalisation before each sub-layer keeps the numbers in range. I would also watch gradient and activation norms while it runs."',1,'Right. Two causes, two remedies and a way to notice trouble.'],
 ['"I would use more GPUs."',0,'They make it faster, not trainable.'],
 ['"I would add dropout."',0,'It is against overfitting, not against fading gradients.'],
 ['"Deep Transformers are always trainable."',0,'The diary of OPT-175B says otherwise.']],
 'Which answer names a cause for each remedy?','The last sentence shows experience: remedies can fail, so you measure.');
};
