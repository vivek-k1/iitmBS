const R=require('./rope.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r,par})=>{
const vec=v=>`(${v.join(',\\ ')})`;
group('Compute');
num('How many vectors?','table',[[12],[100],[512]],T=>({
 q:`<p>A text has ${T} tokens. How many different offset vectors does a relative encoding need without clipping?</p>`,a:2*T-1,tol:.4,
 w:[[T,'That is for absolute positions.'],[2*T,'The offset 0 exists only once.'],[T*T,'Equal offsets share a vector.']],
 h:'From −(T−1) to T−1.',s:`<p>$2\\cdot${T}-1=${2*T-1}$.</p>`}));
num('A score with an offset vector','shaw',[[3,1,5,2,4],[2,5,4,3,10],[4,2,8,1,5]],(i,j,a,b,c)=>{const p=(j-i)/c,e=2*a*(b+p);return{
 q:`<p>$x_{${i}}=${vec([a,a])}$ is the query and $x_{${j}}=${vec([b,b])}$ the key, $W_Q=W_K=I$. The offset vector is $p_{j-i}=\\frac{j-i}{${c}}\\,(1,\\ 1)$. What is $e_{${i}${j}}=x_i\\,(x_j+p_{j-i})^\\top$?</p>`,a:e,tol:.011,
 w:[[2*a*(b-p),'Here the offset is j − i, not i − j.'],[2*a*b,'The offset vector is missing.'],[a*(b+p),'Add up both entries.']],
 h:'First compute the offset with its sign.',s:`<p>$j-i=${j-i}$, so each entry of $p$ is ${r(p)}. Key: ${r(b+p)}. $2\\cdot${a}\\cdot${r(b+p)}=${r(e)}$.</p>`}});
num('Score after turning','idea',[[[1,0],[1,0],3,1,.5],[[0,2],[1,0],4,3,.5],[[1,0],[0,1],2,5,.3]],(q,k,m,n,t)=>{const s=R.roDot(q,k,m,n,t);return{
 q:`<p>$q=${vec(q)}$ at position ${m}, $k=${vec(k)}$ at position ${n}, $\\theta=${r(t)}$ (in radians). What is the score with RoPE?</p>`,a:s,tol:.006,
 w:[[q[0]*k[0]+q[1]*k[1],'That is without positions.'],[R.roDot(q,k,m+n,0,t),'The angles are subtracted, not added.'],[R.roDot(q,k,n,m,t),'Check the direction of the turn.']],
 h:`Turn $k$ by $(n-m)\\theta=${r((n-m)*t)}$ and multiply.`,s:`<p>$R_{${r((n-m)*t)}}\\,k=(${r(R.roRot(k,(n-m)*t)[0],3)},\\ ${r(R.roRot(k,(n-m)*t)[1],3)})$. The product with $q$ is ${r(s,3)}.</p>`}});
num('Squeezed positions','squeeze',[[2048,8192,6000],[4096,12288,9000],[8192,32768,20000]],(L,M,m)=>({
 q:`<p>A model was trained with ${L} tokens. The text now has ${M}. To which position is ${m} moved by linear squeezing?</p>`,a:m*L/M,tol:.6,
 w:[[m*M/L,'Positions become smaller, not larger.'],[m-L,'It is a factor, not a shift.']],
 h:'Multiply by old length divided by new length.',s:`<p>$${m}\\cdot${L}/${M}=${r(m*L/M)}$.</p>`}));
group('Understand');
mcq('Shift the start','shift','The same sentence stands once at positions 0 to 5 and once at 300 to 305. For which method do the scores within the sentence stay exactly the same?',[
 ['RoPE',1,'Right. All distances are the same.'],['A learned vector for each position',0,'The vectors at 300 are different ones.'],['Sine and cosine, added to the word',0,'The mixed terms change.'],['For none',0,'For relative methods they do.']],
 'What does the score contain: places or distances?','For the T5 number and for ALiBi it is also true.');
mcq('Which term is free?','four','Which of the four terms of the score contains no position?',[
 ['Word with word',1,'Right. Only the words appear in it.'],['Word with position',0,'It contains the position of the key.'],['Position with word',0,'It contains the position of the query.'],['Position with position',0,'It contains nothing but positions.']],
 'Look at the letters.','The other three depend on both places separately.');
multiq('Without learned numbers','weights','Which methods need no learned numbers for positions?',[
 ['RoPE',1],['ALiBi',1],['Sine and cosine',1],['The numbers of T5',0],['The vectors of Shaw',0]],
 'What is computed, what is learned?','So their number does not change with a longer text.');
mcq('A longer context','weights','A model with a learned absolute table goes from 100 to 1000 positions. Another uses RoPE. How many new position vectors does each need?',[
 ['900 and 0',1,'Right. RoPE only computes further angles.'],['900 and 900',0,'RoPE has no table.'],['0 and 0',0,'The learned table has no rows 101 to 1000.'],['1000 and 100',0,'The first 100 already exist.']],
 'What must be learned in each case?','That does not mean that RoPE understands the new positions at once.');
mcq('Values too?','facts','Why are the values not turned?',[
 ['The position should decide who is looked at, not change the content',1,'Right. The score already contains the distance.'],['Values have no pairs',0,'They could be split just as well.'],['It would need too many weights',0,'Turning needs none.'],['Because they lie in the cache',0,'Keys lie there too, and they are turned.']],
 'What does the output consist of?','Turned values from different places would be mixed in different directions.');
mcq('Can absolute be relative?','limits','Is it true that a sum with sine and cosine contains no information at all about distances?',[
 ['No. The vector of a place k further on is a fixed turn of the first',1,'Right. The information is there, but the score does not depend on it alone.'],['Yes, only the place is contained',0,'Distances can be computed from places.'],['Yes, because nothing is learned',0,'That has nothing to do with it.'],['Yes, for long texts',0,'The length does not matter for this.']],
 'What did you learn about waves in the earlier chapter?','RoPE uses exactly this property, but directly in the score.');
mcq('Angle 0','idea','Somebody sets the angle for all pairs to 0. What happens?',[
 ['The model no longer knows anything about the order from RoPE',1,'Right. Nothing is turned.'],['The scores become 0',0,'They stay as they are without positions.'],['It reads any length equally well',0,'It has lost the distances altogether.'],['It only sees neighbours',0,'It no longer distinguishes near and far.']],
 'What is a turn by 0?','In a decoder, a hint about the order remains through the mask.');
group('Real situations');
mcq('Only the limit changed','beyond','A colleague changes "max_length" from 2048 to 8192 in the configuration of a RoPE model. It runs without an error. What do you expect for long texts?',[
 ['Nonsense from about 2048 tokens on',1,'Right. These positions are unknown to it.'],['The same quality as before',0,'No error message does not mean that it understands.'],['It becomes four times as good',0,'Nothing has been learned.'],['An error at token 2049',0,'With RoPE there is none, and that is what makes it treacherous.']],
 'What happened to the perplexity of LLaMA?','A learned table would at least have reported an error.');
mcq('Advertised length','base','A model is advertised with a million tokens. You want to search contracts of 200000 tokens. What do you do?',[
 ['Hide facts at different depths and test whether it finds them',1,'Right. The limit says what fits in, not what is understood.'],['Trust the number',0,'It is only the largest allowed length.'],['Look at the base of RoPE',0,'A hint, but no proof.'],['Take the model with the largest number',0,'Ability and limit are two things.']],
 'What does the task require?','Also ask questions for which two distant places have to be combined.');
mcq('Wrong start with a cache','facts','In your generator, each new token always gets position 0. The first word is good, then it becomes nonsense. Why?',[
 ['The new query is turned as if it stood at the beginning',1,'Right. The distances to the stored keys are then wrong.'],['The cache is too small',0,'Then an error message would appear.'],['The temperature is too high',0,'Then the first word would suffer too.'],['The values were not turned',0,'That is correct.']],
 'Which position does the new token really have?','A test: with and without the cache, the same scores must come out.');
mcq('Closer together','squeeze','You squeeze positions by a factor of 16 without any further training. The answers get worse for short texts too. Why?',[
 ['Neighbours are now 16 times closer than the model is used to',1,'Right. A distance of 1 looks like 0.06.'],['The model has fewer weights',0,'Their number is the same.'],['Turning is no longer possible',0,'It is possible for any number.'],['The vocabulary no longer fits',0,'It has nothing to do with it.']],
 'What does a distance of 1 become?','That is why a short training follows, or only the slow pairs are changed.');
mc('terms','How many of the four terms of $e_{ij}$ depend on the position of the query, $p_i$?',[
 ['2',1,'Right. Position with word and position with position.'],['1',0,'Also the last term contains it.'],['3',0,'Word with position contains only the place of the key.'],['4',0,'The first is free of positions.']],
 'Count the terms with $p_i$.','Two contain $p_j$, and one of them contains both.');
nm('vectors',[[10,3],[50,16],[6,2]],(T,k)=>({
 q:`<p>${T} tokens, offsets are clipped at $k=${k}$. How many vectors are needed?</p>`,a:2*k+1,tol:.4,
 w:[[2*T-1,'That is without clipping.'],[2*k,'The offset 0 counts too.']],h:'From −k to k.',s:`<p>$2\\cdot${k}+1=${2*k+1}$, whatever the length.</p>`}));
nm('pairs',[[8,2],[6,1],[20,5]],(T,k)=>({
 q:`<p>In a text of ${T} tokens, how many pairs (query, key) have the offset $j-i=${k}$?</p>`,a:T-k,tol:.4,
 w:[[T,'At the end, the partner is missing for some.'],[2*(T-k),'Only one direction is asked for.'],[k,'Count along the diagonal.']],h:'Length of the diagonal.',s:`<p>$${T}-${k}=${T-k}$.</p>`}));
nm('shawq',[[2,3,.5],[4,1,-.5],[3,2,.4]],(q,k,p)=>({
 q:`<p>With one entry each: query ${q}, key ${k}, learned offset ${r(p)}. What is the score by the method of Shaw?</p>`,a:q*(k+p),tol:.006,
 w:[[q*k+p,'That is the method of T5: the number is added to the score.'],[q*k,'The offset is missing.']],h:'The offset is added to the key.',s:`<p>$${q}\\cdot(${k}+${par(p)})=${r(q*(k+p))}$. With T5 it would be $${q}\\cdot${k}+${par(p)}=${r(q*k+p)}$.</p>`}));
mc('turn','$(2,\\ 5)$ is turned by 90 degrees to the left. What comes out?',[
 ['$(-5,\\ 2)$',1,'Right. (a, b) becomes (−b, a).'],['$(5,\\ -2)$',0,'That is a turn to the right.'],['$(-2,\\ -5)$',0,'That is 180 degrees.'],['$(5,\\ 2)$',0,'That is a mirror image, not a turn.']],
 'cos 90° = 0, sin 90° = 1.','The length stays the same: the root of 29.');
nm('rope',[[4,1,.2],[7,5,.3],[2,8,.1]],(m,n,t)=>({
 q:`<p>Query at position ${m}, key at position ${n}, $\\theta=${r(t)}$. Both are $(1,\\ 0)$ before turning. What is the score?</p>`,a:Math.cos((m-n)*t),tol:.006,
 w:[[1,'That is without turning.'],[Math.cos((m+n)*t),'The difference of the angles counts.'],[Math.cos(m*t),'Both are turned.']],h:'Two vectors of length 1: the cosine of the angle between them.',s:`<p>The angle is $${Math.abs(m-n)}\\cdot${r(t)}=${r(Math.abs(m-n)*t)}$, and its cosine ${r(Math.cos((m-n)*t),3)}.</p>`}));
nm('speed',[[8,3],[4,2],[8,2]],(d,i)=>({
 q:`<p>$d=${d}$. What is the speed $\\theta_{${i}}=10000^{-2(i-1)/d}$ of pair ${i}?</p>`,a:R.roTh(i,d),tol:.0006,
 w:[[1e4**(-2*i/d),'Pair 1 has the exponent 0, so use i − 1.'],[1e4**(2*(i-1)/d),'Mind the minus sign.']],h:'Insert the exponent.',s:`<p>Exponent: $-2\\cdot${i-1}/${d}=${r(-2*(i-1)/d)}$. $\\theta_{${i}}=${r(R.roTh(i,d),4)}$.</p>`}));
multi('facts','What is true for RoPE?',[
 ['It is applied in every layer',1],['Queries and keys are turned',1],['The length of the vectors stays the same',1],['The values are turned too',0],['It has one learned vector for each position',0]],
 'Go through the list above.','Three are right.');
nm('interp',[[2048,4096,3000],[4096,8192,5000],[1024,4096,2000]],(L,M,m)=>({
 q:`<p>Trained with ${L}, used with ${M} tokens. Which position does ${m} get?</p>`,a:m*L/M,tol:.4,
 w:[[m*M/L,'Turn the factor over.'],[m,'Without squeezing it would be outside.']],h:'Times old length, divided by new length.',s:`<p>$${m}\\cdot${L}/${M}=${r(m*L/M)}$.</p>`}));
mc('whichpart','Which pairs of RoPE cause the trouble when a text is longer than in training?',[
 ['The slow ones, because their large angles have never occurred',1,'Right. The fast ones have already seen all angles many times.'],['The fast ones',0,'They have turned full circle often in training.'],['All equally',0,'Consider which angles are new.']],
 'Which hand has not yet gone round once?','That is why newer methods change mainly the slow pairs.');
mc('first','"What do you know about position encodings?" Which beginning is strongest?',[
 ['"The question is where the position enters: added to the word, or in the score. Most models today rotate queries and keys, so that only the distance counts."',1,'Right. An organising idea and the current state.'],['"There are sine, cosine, learned, Shaw, T5, RoPE and ALiBi."',0,'A list without an idea behind it.'],['"The formula is sine of pos divided by 10000 …"',0,'A detail of the oldest method.'],['"They are no longer needed."',0,'Almost all models have one.']],
 'What do all methods have in common, and where do they differ?','Then you can offer to show on paper why only the distance remains.');
};
