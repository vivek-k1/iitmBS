const mem={
 kinds:'Things and pairs. Direction, weight, density and one or two kinds of node.',
 store:'Lists for sparse graphs. Matrices for small ones and for algebra.',
 local:'Degree counts neighbours. Clustering counts how many of them know each other.',
 global:'The average hides the shape. The diameter hides the typical pair.'};
module.exports={mem,
sheet:[['A node',[
 ['Degree','number of neighbours','k_i=\\sum_j a_{ij}','local','degree'],
 ['In and out','column sum and row sum','k_j^{\\text{in}}=\\sum_i a_{ij},\\ k_i^{\\text{out}}=\\sum_j a_{ij}','store','forms'],
 ['Clustering','joined pairs of neighbours, over all pairs','C_i=\\tfrac{e_i}{k_i(k_i-1)/2}','local','clus']]],
 ['The network',[
 ['Average degree','each edge counted at both ends','\\langle k\\rangle=\\tfrac{2m}{n}','local','degree'],
 ['Density','edges present over pairs possible','\\rho=\\tfrac{2m}{n(n-1)}','local','degree'],
 ['Diameter','the longest shortest path','d=\\max_{i,j}d_{ij}','global','paths'],
 ['Path length','average over all pairs','\\ell=\\binom n2^{-1}\\sum_{i<j}d_{ij}','global','paths'],
 ['Degree distribution','share of nodes with each degree','P(k)','global','dist']]],
 ['Storage',[
 ['Matrix','one cell per ordered pair','O(V^2)','store','cost'],
 ['Adjacency list','one entry per edge end','O(V+E)','store','cost']]]],
mistakes:['Reading a row of a directed matrix as the in-degree.','Dividing by k(k−1) for clustering, counting each pair twice.','Comparing networks by average degree alone.','Taking the diameter of a graph with several components.','Forgetting that a self-loop adds two to a degree.'],
map:['Graphs and their numbers',[
 ['l','What a network is','kinds',[['nodes and edges','what'],['four choices','types']]],
 ['l','Storing it','store',[['three forms','forms'],['what each costs','cost']]],
 ['r','One node','local',[['degree','degree'],['clustering','clus']]],
 ['r','The whole graph','global',[['distribution','dist'],['paths','paths'],['node or network','which']]],
 ['r','Real cases','cases',[['three traps','real'],['interview','interview']]]]]};
