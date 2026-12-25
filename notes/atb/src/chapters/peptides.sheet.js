const mem={
 why:'No gene spells it out, so weigh it.',
 spec:'Every stretch of the ring has a mass.',
 search:'Grow by one, throw away the impossible.',
 noise:'Count the matches, keep the best few.',
 conv:'Frequent differences are residues.',
 cases:'A score without a null means nothing.'};
module.exports={mem,
sheet:[['Spectra',[
 ['Pieces of a ring','starting places times lengths','n(n-1)','spec','cyc'],
 ['Cyclic spectrum','with 0 and the whole mass','n^2-n+2','spec','cyc'],
 ['Linear spectrum','a chain of n','\\tfrac{n(n+1)}{2}+1','spec','cyc'],
 ['Parent mass','the largest number','\\max S','spec','masses']]],
 ['Searching',[
 ['Bound','too heavy, or a piece that is missing','\\mathrm{mass}(p)>\\max S','search','bb'],
 ['Score','shared masses','|\\,\\mathrm{spec}(p)\\cap S\\,|','noise','dirty'],
 ['Leaderboard','keep N, and all ties','N+\\text{ties}','noise','board']]],
 ['Convolution',[
 ['Differences','larger minus smaller, counted','s_i-s_j>0','conv','diff'],
 ['Range','what can be a residue','57\\le m\\le 200','conv','diff']]]],
mistakes:['Forgetting the pieces that run over the join.','Testing a candidate as a ring while it is still being built: it is a chain until it is complete.','Counting a mass more often than it appears in the spectrum.','Dropping the ties at the edge of the leaderboard.','Reporting the rotations as different findings.'],
map:['Peptide sequencing',[
 ['l','Why','why',[['no gene','nrp'],['what is measured','ms']]],
 ['l','Spectra','spec',[['whole masses','masses'],['the ring','cyc']]],
 ['l','Branch and bound','search',[['the two cuts','bb'],['many answers','many']]],
 ['r','Real data','noise',[['missing and extra','dirty'],['leaderboard','board']]],
 ['r','Convolution','conv',[['differences','diff']]],
 ['r','In use','cases',[['antibiotics','anti'],['an argument','rex'],['interview','asked']]]]]};
