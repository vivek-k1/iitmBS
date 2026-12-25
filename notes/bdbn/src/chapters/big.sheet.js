const mem={
 why:'The price of a genome fell faster than the price of computing.',
 scale:'The text is small. The measurement behind it is a hundred times larger.',
 kinds:'One reference, then many people, then half a million records.',
 hard:'More columns than rows, and every average hides a minority.',
 cases:'Ask how many tests were run before you believe any hit.'};
module.exports={mem,
sheet:[['Scale',[
 ['Packed genome','two bits for each of four letters','2G/8\\ \\text{bytes}','scale','text'],
 ['Raw reads','coverage, length, bytes for each letter read','C\\cdot G\\cdot b','scale','raw'],
 ['Coverage','how often each place is read','C=\\tfrac{N\\,L}{G}','scale','raw'],
 ['Price halving','how often a price must halve','t=\\tfrac{\\text{years}}{\\log_2(\\text{factor})}','why','curve']]],
 ['Many tests',[
 ['False alarms','no effect anywhere, threshold α','\\alpha\\,m','hard','wide'],
 ['Corrected threshold','to keep the overall rate at α','\\alpha/m','hard','wide'],
 ['Genome-wide threshold','0.05 over about a million places','5\\times10^{-8}','hard','wide']]],
 ['Worth knowing',[
 ['Human genome','length, and the share that codes for protein','3.055\\times10^9,\\ <5\\%','kinds','projects'],
 ['Reference, then variation','one genome, then many people','1\\to1092\\to500{,}000','kinds','projects'],
 ['Why layers differ','RNA and protein are regulated apart','\\text{RNA}\\not\\propto\\text{protein}','hard','layers2']]]],
mistakes:['Confusing the size of the finished genome with the size of the data behind it.','Multiplying the threshold by the number of tests instead of dividing.','Reading a missing correlation between two layers as a failed experiment.','Trusting one bulk sample to speak for a mixture of cell types.','Treating a price that halves as a price that falls by a fixed amount each year.'],
map:['Biology as data',[
 ['l','Why it changed','why',[['the cost curve','curve'],['faster than computing','curve']]],
 ['l','How much there is','scale',[['the text is small','text'],['the reads are large','raw']]],
 ['r','Where it comes from','kinds',[['four kinds of data','layers'],['the big projects','projects']]],
 ['r','Why it misleads','hard',[['more columns than rows','wide'],['layers disagree','layers2'],['averages hide','average']]],
 ['r','Real cases','cases',[['three situations','real'],['interview','interview']]]]]};
