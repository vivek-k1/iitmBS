(()=>{
  const Q=[['A million short reads have to be placed in a genome you already know.','Prepare the text once','An index over the genome is built once, then every read is looked up in it.'],
   ['Two genomes of 11 blocks each, and you want their distance exactly.','Build the right graph','The breakpoint graph: blocks minus cycles, exact and linear.'],
   ['Find the best alignment of two sequences of 2000 letters.','Fill a table','One cell per pair of places, then walk back from the corner.'],
   ['Find a word of 8 letters hidden with mistakes in 10 sequences.','Guess, improve, repeat','Start at random, build a profile, take the best windows, repeat, and do it many times.'],
   ['Show that no scenario shorter than 3 reversals exists.','Count what is wrong','Six breakpoints, and one reversal removes at most two of them.'],
   ['Assemble a genome from millions of overlapping pieces.','Build the right graph','Each piece an edge, then a walk that uses every edge once.'],
   ['Label every place of a sequence as island or ordinary.','Fill a table','One column per letter, one row per state, then walk back.'],
   ['Group 2000 samples by their measurements, with no labels.','Guess, improve, repeat','Centres, assign, move, repeat, and several starts.']];
  const M=['Build the right graph','Fill a table','Count what is wrong','Guess, improve, repeat','Prepare the text once'];
  let i=0,shown=false,score=[0,0];const m=say(),card=el('p',{class:'lab',style:'font-size:17px;margin:10px 0'}),btns=el('div',{});
  const draw=()=>{card.textContent=Q[i][0];
    btns.replaceChildren(row(...M.map(x=>btn(x,()=>{if(shown)return;shown=true;score[1]++;if(x===Q[i][1])score[0]++;
      m.textContent=`${x===Q[i][1]?'Yes.':'No, it is "'+Q[i][1]+'".'} ${Q[i][2]} You have ${score[0]} of ${score[1]}.`},'btn quiet'))));
    if(!shown)m.textContent='Which of the five moves does this ask for?'};
  body('d-which').append(card,btns,m,row(btn('Next problem',()=>{i=(i+1)%Q.length;shown=false;draw()})));draw();
})();
(()=>{
  const C=[['The identity permutation has n + 1 breakpoints.',0,'It has none, and n + 1 adjacencies. The largest possible number is n + 1.'],
   ['A pair of blocks (-8 -7) is an adjacency.',1,'Read backwards it is +7 +8: the difference decides, not the sign.'],
   ['In Gibbs sampling the best window of the chosen sequence is taken.',0,'A window is drawn, in proportion to its score. Always taking the best is what locks the method in place.'],
   ['The Viterbi value is the probability of the observed sequence.',0,'It is the probability of the best single history. The forward algorithm sums over all of them.'],
   ['Max-pooling notices a second copy of a motif.',0,'Only the largest value survives, which is why the average is passed on as well.'],
   ['A cyclic peptide of n residues has n(n - 1) pieces that are neither empty nor the whole.',1,'There are n starting places and n - 1 lengths.'],
   ['Neighbour joining joins the two closest leaves.',0,'It joins the pair that is closest after the correction for distance to everything else. Joining the closest pair is what fails with long branches.'],
   ['More coverage of short reads can resolve a repeat longer than the reads.',0,'It cannot. Only a read longer than the repeat spans it.'],
   ['EM can make the likelihood fall.',0,'It never falls, but it can stop at a local optimum.'],
   ['The breakpoint bound equals the reversal distance.',0,'It is only a lower bound; in 378 of 400 random permutations of six blocks it was strictly below.'],
   ['Pseudocounts are added so that a single zero cannot force the whole product to zero.',1,'That is why a word with one unseen letter still gets a chance.'],
   ['The 2-break distance is blocks minus cycles, and it is exact.',1,'Unlike the breakpoint bound for reversals, which is only a bound.'],
   ['A profile cannot express that two places depend on each other.',1,'It multiplies the columns, which assumes they are independent.'],
   ['Posterior decoding can return a labelling that is not a legal path through the model.',1,'Each place is decided on its own, which is the price of a per-place answer.']];
  let i=0,score=[0,0],done=false;const m=say(),card=el('p',{class:'lab',style:'font-size:17px;margin:10px 0'});
  const ans=v=>{if(done)return;done=true;score[1]++;const ok=(v===1)===(C[i][1]===1);if(ok)score[0]++;
    m.textContent=`${ok?'Correct.':'Not quite.'} ${C[i][2]} You have ${score[0]} of ${score[1]}.`};
  const draw=()=>{card.textContent=C[i][0];if(!done)m.textContent='True, or a mistake?'};
  body('d-traps').append(card,m,row(btn('True',()=>ans(1)),btn('A mistake',()=>ans(0)),btn('Next',()=>{i=(i+1)%C.length;done=false;draw()},'btn quiet')));draw();
})();
