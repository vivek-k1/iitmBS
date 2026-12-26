module.exports=({group,num,mcq,multiq,mc})=>{
mc('first','[[Why can one RNN, with a fixed number of parameters, handle sentences of any length? ~~ Ek fixed parameters wala RNN kisi bhi lambaai ke vaakya kyun sambhal sakta hai?]]',[
 ['[[The same weights W, U, V are reused at every time step ~~ Har time step par wahi W, U, V weights phir se use hote hain]]',1,'Right, unrolling just copies the same cell; nothing grows with the sequence length.'],
 ['[[The hidden state grows longer for a longer sentence ~~ Lambe vaakya ke liye hidden state lamba ho jaata hai]]',0,'The hidden state has a fixed size, however long the sentence is.'],
 ['[[Longer sentences are padded to a fixed length first ~~ Lambe vaakyon ko pehle ek tay lambaai tak pad kiya jaata hai]]',0,'Padding is a batching trick elsewhere; it is not why one RNN cell works for any length.'],
 ['[[A new set of weights is trained for each sentence length ~~ Har vaakya lambaai ke liye naye weights train hote hain]]',0,'That would defeat the point: one set of weights is shared across all lengths.']],
 '[[Look at what gets copied when the loop is unrolled. ~~ Loop unroll karne par kya copy hota hai dekho.]]','[[Unrolling draws the same cell again and again; the parameters never change with t. ~~ Unrolling wahi cell baar-baar banata hai; parameters t ke saath nahi badalte.]]');
group('[[Backpropagation through time ~~ Backpropagation through time]]');
num('Gradient after t steps','bptt',[[.8,10],[1.2,8],[.5,8]],(w,t)=>{const a=Number(Math.pow(w,t).toFixed(3));return{
 q:`<p>[[Every step multiplies the gradient by w = ${w}. What fraction of it survives after going back t = ${t} steps? Three decimals. ~~ Har step gradient ko w = ${w} se guna karta hai. t = ${t} step peeche jaane par uska kitna hissa bachta hai? Teen decimal.]]</p>`,a,
 w:[[Number((w*t).toFixed(3)),'[[The factors multiply across steps, they do not add. ~~ Factors steps mein guna hote hain, jod nahi.]]'],[Number(Math.pow(w,t-1).toFixed(3)),'[[Count the multiplications again: t steps means w multiplied t times. ~~ Guna dobara gino: t steps ka matlab w ko t baar guna karna hai.]]']],
 h:'[[The same factor w multiplies the gradient once per step, so after t steps it is w^t. ~~ Wahi factor w har step par ek baar gradient ko guna karta hai, isliye t steps baad w^t hai.]]',s:`<p>$w^t = ${w}^{${t}} \\approx ${a}$.</p>`}});
mcq('Vanishing vs exploding','bptt','[[A recurrent weight W has largest singular value 0.6. What happens to the gradient across many time steps? ~~ Recurrent weight W ki sabse badi singular value 0.6 hai. Kai time steps mein gradient ka kya hota hai?]]',[
 ['[[It vanishes: the product of many factors below 1 shrinks toward 0 ~~ Ye vanish hota hai: 1 se kam kai factors ka product 0 ki taraf simat jaata hai]]',1,'Right, and the tanh derivative term only shrinks it further.'],
 ['[[It explodes: the repeated multiplication grows without bound ~~ Ye phat jaata hai: baar-baar guna hone se ye asimit badhta hai]]',0,'A factor below 1, repeated, shrinks — it does not grow.'],
 ['[[It stays exactly the same at every step ~~ Ye har step par bilkul wahi rehta hai]]',0,'Only a factor of exactly 1 would do that, and 0.6 is not 1.'],
 ['[[It depends only on the learning rate, not on W ~~ Ye sirf learning rate par nirbhar hai, W par nahi]]',0,'The learning rate scales an update; it does not change whether the gradient itself vanishes or explodes.']],
 '[[Compare the singular value to 1. ~~ Singular value ki 1 se tulna karo.]]','[[Below 1, repeated multiplication shrinks the gradient toward 0 — vanishing. ~~ 1 se kam ho to baar-baar guna hone se gradient 0 ki taraf simatta hai — vanishing.]]');
group('[[LSTM and GRU ~~ LSTM aur GRU]]');
num('LSTM parameter count','lstm',[[32,16],[64,32],[20,10]],(n,m)=>{const a=4*n*(n+m+1);return{
 q:`<p>[[An LSTM layer has n = ${n} hidden units and takes an input of size m = ${m}. How many parameters does it have? ~~ Ek LSTM layer mein n = ${n} hidden units hain aur m = ${m} size ka input aata hai. Uske parameters kitne hain?]]</p>`,a,
 w:[[n*(n+m+1),'[[That is only one gate. An LSTM has four blocks (forget, input, candidate, output). ~~ Ye sirf ek gate hai. LSTM mein chaar blocks hote hain (forget, input, candidate, output).]]'],[3*n*(n+m+1),'[[Three blocks is a GRU; an LSTM has one more, the output gate. ~~ Teen blocks GRU mein hote hain; LSTM mein ek aur hai, output gate.]]']],
 h:'[[Each of the four gates/blocks has n(n+m)+n parameters; add them up. ~~ Chaaron gates/blocks mein se har ek ke n(n+m)+n parameters hain; sabko jodo.]]',s:`<p>$4n(n+m+1) = 4\\times ${n}\\times(${n}+${m}+1) = ${a}$.</p>`}});
mcq('What the forget gate controls','lstm','[[In an LSTM, what does a forget gate value of f = 1 mean for the cell state at that step? ~~ LSTM mein forget gate ki value f = 1 hone ka us step par cell state ke liye kya matlab hai?]]',[
 ['[[The old cell state is kept in full before the new candidate is added ~~ Naya candidate jodne se pehle purani cell state poori tarah rakhi jaati hai]]',1,'Right, c_t = 1·c_{t-1} + i_t·c̃_t keeps all of the old state.'],
 ['[[The old cell state is completely erased ~~ Purani cell state poori tarah mita di jaati hai]]',0,'f = 0 would erase it; f = 1 keeps it.'],
 ['[[The hidden state is completely erased ~~ Hidden state poori tarah mita di jaati hai]]',0,'The forget gate acts on the cell state c_t, not directly on h_t.'],
 ['[[No input can be written into the cell at that step ~~ Us step par cell mein koi input likha nahi ja sakta]]',0,'Whether new input is written is the input gate\'s job, not the forget gate\'s.']],
 '[[Look at the cell-state update equation and set f_t = 1. ~~ Cell-state update equation dekho aur f_t = 1 rakh do.]]','[[c_t = f_t·c_{t-1} + i_t·c̃_t; with f_t = 1 the old state passes through untouched. ~~ c_t = f_t·c_{t-1} + i_t·c̃_t; f_t = 1 par purani state bina chhue nikal jaati hai.]]');
num('GRU parameter count','gru',[[32,16],[48,24],[20,10]],(n,m)=>{const a=3*n*(n+m+1);return{
 q:`<p>[[A GRU layer has n = ${n} hidden units and an input of size m = ${m}. How many parameters does it have? ~~ Ek GRU layer mein n = ${n} hidden units hain aur m = ${m} size ka input hai. Uske parameters kitne hain?]]</p>`,a,
 w:[[4*n*(n+m+1),'[[Four blocks is an LSTM; a GRU has one fewer, three blocks. ~~ Chaar blocks LSTM mein hote hain; GRU mein ek kam, teen blocks hote hain.]]'],[n*(n+m+1),'[[That is only one of the GRU\'s three blocks (update, reset, candidate). ~~ Ye GRU ke teen blocks (update, reset, candidate) mein se sirf ek hai.]]']],
 h:'[[A GRU has three blocks (update, reset, candidate), each with n(n+m)+n parameters. ~~ GRU mein teen blocks hain (update, reset, candidate), har ek ke n(n+m)+n parameters.]]',s:`<p>$3n(n+m+1) = 3\\times ${n}\\times(${n}+${m}+1) = ${a}$.</p>`}});
multiq('RNN, LSTM and GRU facts','gru','[[Which statements are true? ~~ Kaunse kathan sahi hain?]]',[
 ['[[An LSTM keeps a separate cell state alongside the hidden state ~~ LSTM hidden state ke saath ek alag cell state bhi rakhti hai]]',1],
 ['[[A GRU has fewer parameters than an LSTM with the same n and m ~~ Ek jaise n aur m ke saath GRU ke LSTM se kam parameters hote hain]]',1],
 ['[[Gradient clipping fixes vanishing gradients ~~ Gradient clipping vanishing gradients theek karta hai]]',0],
 ['[[Truncated BPTT backpropagates through the entire sequence every time ~~ Truncated BPTT har baar poore sequence se backpropagate karta hai]]',0]],
 '[[Recall which problem clipping fixes, and what "truncated" means. ~~ Yaad karo clipping kaunsi samasya theek karta hai, aur "truncated" ka matlab kya hai.]]','[[Clipping only caps exploding gradients; truncated BPTT deliberately backpropagates through fewer steps, not more. ~~ Clipping sirf exploding gradients ko cap karta hai; truncated BPTT jaan-boojh kar kam steps se backpropagate karta hai, zyada se nahi.]]');
};
