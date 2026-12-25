const RV_MOVES=['Choose what counts','Compare with chance','Build the right graph','Fill a table, then walk back','Learn vectors from structure'];
/* Which move is this? */
(()=>{
  const Q=[['A network has a clustering coefficient of 0.3. Is that high?',1,'Only against random networks with the same size and density; on its own the number says nothing.'],
   ['Ten million short reads must be put together into a genome no one has seen.',2,'Make k-mers the edges of a de Bruijn graph and walk every edge once.'],
   ['Find how alike two genes of 1,500 letters are, gaps allowed.',3,'One cell per pair of prefixes, three choices per cell, then trace back.'],
   ['Rank proteins by how often they lie on the shortest routes between others.',0,'That is betweenness: one of several definitions of importance, chosen for the question.'],
   ['Predict functions for unannotated proteins from an interaction network.',4,'Embed the nodes or train a GNN, then classify the vectors.'],
   ['The shortest route from glucose to pyruvate in a reaction graph is two steps.',2,'ATP and its kin make false shortcuts; draw the graph without them, or bipartite.'],
   ['Feed-forward loops appear 40 times in a regulatory network. Is that a motif?',1,'Count them in rewired networks with the same degrees and compute a z-score.'],
   ['Split a club into groups so that more links fall inside groups than expected.',0,'That is modularity: a choice of what a good group is.']];let k=0;const p=el('p',{style:'font-weight:600'}),B=row(),m=say();
  function draw(){p.textContent=Q[k][0];m.textContent='';B.replaceChildren(...RV_MOVES.map((t,i)=>btn(t,()=>{m.textContent=(i===Q[k][1]?'Right. ':'Not quite: it is '+RV_MOVES[Q[k][1]].toLowerCase()+'. ')+Q[k][2]},'btn quiet')))}
  body('d-which').append(p,B,m,row(btn('Next problem',()=>{k=(k+1)%Q.length;draw()})));draw();
})();
/* Spot the mistake */
(()=>{
  const Q=[[['A sequence of 12 letters has 9 k-mers for k = 3.','The de Bruijn graph of k-mers has (k − 1)-mers as nodes.','An Euler path uses every edge once.'],0,'It has 12 − 3 + 1 = 10 k-mers, not 9.'],
   [['The GCN propagation matrix adds self-loops before normalising.','Laplacian eigenmaps keep the eigenvector of eigenvalue 0.','A softmax makes scores into probabilities.'],1,'The zero eigenvector is constant and is dropped; the next smallest are kept.'],
   [['Bonferroni divides the significance level by the number of tests.','A random split always tests performance on new nodes.','Common neighbours counts shared friends.'],1,'A random split hides edges of known nodes; new nodes need a cold-start split.'],
   [['Modularity compares edges inside groups with what chance would give.','The Laplacian has as many zero eigenvalues as connected components.','Hubs in a database are always biological hubs.'],2,'Study bias makes well-studied proteins look like hubs.'],
   [['In Smith–Waterman, cells never drop below zero.','Affine gaps charge every gap position the opening penalty.','Global alignment traces back from the bottom-right corner.'],1,'Only the first position costs the opening penalty; the rest cost the extension.']];
  let k=0;const L=el('div',{}),m=say();
  function draw(){m.textContent='';L.replaceChildren(...Q[k][0].map((t,i)=>btn(t,()=>{m.textContent=(i===Q[k][1]?'Right. ':'That one is true. The wrong one: “'+Q[k][0][Q[k][1]]+'” ')+Q[k][2]},'btn quiet')));[...L.children].forEach(b=>{b.style.display='block';b.style.margin='0 0 6px';b.style.textAlign='left';b.style.whiteSpace='normal'})}
  body('d-traps').append(L,m,row(btn('Next set',()=>{k=(k+1)%Q.length;draw()})));draw();
})();
