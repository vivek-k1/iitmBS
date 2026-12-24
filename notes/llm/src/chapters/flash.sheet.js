const mem={
 traffic:'The processor waits for the postman.',
 levels:'A large warehouse, a small desk.',
 online:'Remember the largest and the sum, and correct the old ones.',
 tiles:'Four blocks share the desk.',
 redo:'Computing again is cheaper than fetching.',
 exact:'Same result, other order.',
 cases:'Time follows the traffic, not the operations.'};
module.exports={mem,
sheet:[['Softmax in portions',[
 ['Safe softmax','no overflow','e^{x_i-m}\\big/\\sum_j e^{x_j-m}','online','safe'],
 ['New maximum','of two portions','m=\\max(m_1,m_2)','online','merge'],
 ['Factor for old values','at most 1','e^{m_{\\text{old}}-m_{\\text{new}}}','online','merge'],
 ['New sum','after the factors','\\ell=e^{m_1-m}\\ell_1+e^{m_2-m}\\ell_2','online','merge']]],
 ['Tiles',[
 ['Rows of K and V','M numbers fit','B_c=\\lceil M/4d\\rceil','tiles','sizes'],
 ['Rows of Q','at most d','B_r=\\min(\\lceil M/4d\\rceil,d)','tiles','sizes'],
 ['Number of tiles','N tokens','\\tfrac{N}{B_r}\\cdot\\tfrac{N}{B_c}','tiles','loops'],
 ['Traffic, ordinary','whole table moved','O(Nd+N^2)','redo','count'],
 ['Traffic, FlashAttention','small if d² is below M','O(N^2d^2/M)','redo','count']]]],
mistakes:['Calling FlashAttention an approximation.','Inserting M in bytes instead of numbers.','Making the old exponentials larger instead of smaller.','Judging speed by the number of operations.','Forgetting that the rows of Q are limited to d.'],
map:['FlashAttention',[
 ['l','The problem','traffic',[['waiting','bound'],['in one go','fusion']]],
 ['l','Memory','levels',[['desk and warehouse','sram']]],
 ['l','Softmax','online',[['largest first','safe'],['two numbers','merge']]],
 ['r','Tiles','tiles',[['sizes','sizes'],['two loops','loops']]],
 ['r','Way back','redo',[['again','back'],['traffic','count'],['exact','same']]],
 ['r','In practice','cases',[['the measurement','numbers'],['PyTorch','pytorch'],['interview answers','asked']]]]]};
