const mem={
 next:'Read once, write token by token.',
 teacher:'In training the teacher holds the pen, in real use you do.',
 mask:'Hide the future before the softmax, not after it.',
 cross:'The translation asks, the original answers.',
 output:'One vector in, one score for each word of the vocabulary out.',
 cases:'A decoder never stays silent by itself.'};
module.exports={mem,
sheet:[['Writing',[
 ['Probability of a text','one factor for each token','\\prod_t P(y_t\\mid y_{<t},x)','next','chain'],
 ['Teacher forcing','training','\\text{input}_t=y_{t-1}','teacher','forcing'],
 ['Real use','the model continues its own text','\\text{input}_t=\\hat y_{t-1}','teacher','gap']]],
 ['Looking',[
 ['Causal mask','decoder self-attention','M_{ij}=-\\infty\\ \\text{for}\\ j>i','mask','minus'],
 ['Allowed cells','with the diagonal','\\tfrac{T(T+1)}{2}','mask','counting'],
 ['Blocked cells','without the diagonal','\\tfrac{T(T-1)}{2}','mask','counting'],
 ['Cross-attention','decoder asks encoder','Q=SW_Q,\\ K=EW_K,\\ V=EW_V','cross','where'],
 ['Grid of cross-attention','target times source','T_2\\times T_1','cross','rect']]],
 ['Sizes',[
 ['Decoder layer','two attentions','8d^2+2\\,d\\,d_{ff}','output','layer'],
 ['Output matrix','often shared with the embeddings','d\\cdot|V|','output','linear']]]],
mistakes:['Setting weights to 0 after the softmax and leaving it at that.','Blocking the diagonal too.','Taking a score of 0 for a blocked cell.','Forgetting to shift the target by one place.','Putting a causal mask on the cross-attention.'],
map:['Decoder',[
 ['l','Word by word','next',[['chain rule','chain'],['start and end','runs']]],
 ['l','Teacher forcing','teacher',[['piling up','errors'],['the right word','forcing'],['the gap','gap']]],
 ['l','Mask','mask',[['why','cheatq'],['minus infinity','minus'],['not after','before'],['counting','counting']]],
 ['r','Cross-attention','cross',[['who asks','where'],['rectangular grid','rect']]],
 ['r','Output','output',[['decoder layer','layer'],['score for each word','linear']]],
 ['r','In practice','cases',[['twelve hours','twelve'],['Whisper','whisper'],['interview answers','asked']]]]]};
