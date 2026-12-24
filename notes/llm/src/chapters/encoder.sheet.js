const mem={
 heads:'The heads share the width. They do not add to it.',
 ffn:'Attention talks, the feed-forward network thinks.',
 stack:'Same shape in, same shape out, so layers can be stacked.',
 count:'Four squares for attention, eight for thinking.',
 fast:'No waiting, but the square of the length.',
 noorder:'Shuffle in, shuffle out.',
 cases:'Anything made of parts that affect each other can use attention.'};
module.exports={mem,
sheet:[['Parts',[
 ['Width of a head','fixed total width','d_k=\\tfrac{d_{\\text{model}}}{h}','heads','split'],
 ['Multi-head attention','several relations at once','[\\text{head}_1\\|\\cdots\\|\\text{head}_h]\\,W_O','heads','split'],
 ['Feed-forward network','each word alone','\\max(0,zW_1+b_1)W_2+b_2','ffn','two']]],
 ['Sizes',[
 ['Attention','with output matrix, no biases','4\\,d_{\\text{model}}^2','count','mha'],
 ['Feed-forward','with biases','2\\,d\\,d_{ff}+d_{ff}+d','count','mha'],
 ['Scores of a batch','B texts, h heads, T tokens','B\\cdot h\\cdot T^2','stack','batch'],
 ['Input','longest text sets the length','B\\times T\\times d_{\\text{model}}','stack','batch']]],
 ['Behaviour',[
 ['Work of attention','long texts are expensive','O(T^2d)','fast','price'],
 ['Work of recurrence','but it has to wait T times','O(T\\,d^2)','fast','parallel'],
 ['No order','positions must be added','\\text{Att}(PX)=P\\,\\text{Att}(X)','noorder','same']]]],
mistakes:['Multiplying the weights by the number of heads.','Forgetting the output matrix.','Adding up the lengths of independent sentences.','Counting one grid of scores for all heads together.','Believing that attention knows the order of the words.'],
map:['Encoder',[
 ['l','Heads','heads',[['why several','why'],['divided width','split'],['one matrix in code','reshape']]],
 ['l','Feed-forward','ffn',[['two layers','two'],['each word alone','alone']]],
 ['l','Stack','stack',[['one layer','layer'],['batches','batch']]],
 ['r','Weights','count',[['attention','mha'],['where they are','where']]],
 ['r','Gain and price','fast',[['no waiting','parallel'],['the square','price']]],
 ['r','No order','noorder',[['shuffle','same'],['AlphaFold','alphafold'],['are all heads needed?','sixteen'],['interview answers','asked']]]]]};
