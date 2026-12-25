const mem={
 letters:'Same rare letter, same ancestor.',
 small:'Each child takes its best letter, a change costs 1.',
 root:'Changes have no direction, so the root may sit anywhere.',
 large:'Each new species has two more places than the last one.',
 limits:'Long limbs find each other, and more data do not help.',
 cases:'The trunk is in every cell.'};
module.exports={mem,
sheet:[['A given tree',[
 ['Leaf','observed letter','0\\text{ or }\\infty','small','numbers'],
 ['Inner node','children u and w','\\min_i\\{s_i(u)+\\delta_{ik}\\}+\\min_j\\{s_j(w)+\\delta_{jk}\\}','small','numbers'],
 ['Score of a column','at the root','\\min_k s_k(\\text{root})','small','numbers'],
 ['Score of the tree','columns are independent','\\sum_{\\text{columns}}\\text{score}','letters','columns'],
 ['Shortcut','common letters, otherwise all and +1','A\\cap B\\ \\text{or}\\ A\\cup B','small','sets']]],
 ['All trees',[
 ['Number of trees','without a root','1\\cdot3\\cdot5\\cdots(2n-5)','large','many'],
 ['With a root','one factor more','1\\cdot3\\cdot5\\cdots(2n-3)','large','many'],
 ['Nearest neighbours','two for each inner edge','2(n-3)','large','swap']]]],
mistakes:['Forgetting that the child may have another letter than the parent.','Filling the leaves with 1 instead of infinity.','Counting a change at the root as well.','Using columns with only one different letter as evidence for a tree.','Taking the end of a search for the best tree.'],
map:['Parsimony',[
 ['l','Letters','letters',[['what is lost','lost'],['fewest changes','fewest'],['columns','columns']]],
 ['l','Given tree','small',[['four numbers','numbers'],['back down','down'],['sets','sets']]],
 ['l','No root','root',[['put it anywhere','anywhere']]],
 ['r','Best tree','large',[['too many','many'],['small steps','swap']]],
 ['r','Limits','limits',[['the same twice','twice'],['long limbs','attract'],['likelihood','like']]],
 ['r','In use','cases',[['tumours','tumour'],['old proteins','revive'],['interview','asked']]]]]};
