const mem={
 copies:'Shared pieces divided by all pieces.',
 minhash:'The smallest number is a fair lottery among all pieces.',
 bands:'Meet in one drawer, then compare.',
 harm:'Seen ten times, recited a thousand times.',
 known:'Share times reading divided by size tells how often.',
 cases:'Write down where every text comes from.'};
module.exports={mem,
sheet:[['Finding copies',[
 ['Jaccard index','sets of word pieces','J=\\tfrac{|A\\cap B|}{|A\\cup B|}','copies','jaccard'],
 ['MinHash','one hash function','P(\\text{equal minima})=J','minhash','smallest'],
 ['Error of the estimate','k functions','\\sqrt{J(1-J)/k}','minhash','smallest'],
 ['Bands','b bands of r numbers','1-(1-J^r)^b','bands','lsh']]],
 ['Mixing',[
 ['How often read','share s, T tokens, size h','\\tfrac{s\\,T}{h}','known','mix'],
 ['Share of a repeated part','k of n parts, t times','\\tfrac{kt}{kt+n-k}','harm','memory']]]],
mistakes:['Forgetting to subtract the shared pieces in the union.','Expecting an ordinary hash to find near copies.','Adding the chances of the bands.','Removing copies as thoroughly as possible.','Testing on questions that were in the training text.'],
map:['Datasets',[
 ['l','Copies','copies',[['exact and near','kinds'],['Jaccard','jaccard']]],
 ['l','MinHash','minhash',[['too many pairs','too'],['smallest number','smallest']]],
 ['l','Drawers','bands',[['LSH','lsh']]],
 ['r','Harm','harm',[['by heart','memory'],['leaks','leak'],['removing','gain']]],
 ['r','Collections','known',[['the list','list'],['mixing','mix']]],
 ['r','In practice','cases',[['Sangraha','sangraha'],['the courts','law'],['interview answers','asked']]]]]};
