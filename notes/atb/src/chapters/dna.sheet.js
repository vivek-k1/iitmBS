const mem={
 text:'Exchange the letters, then turn round.',
 flow:'Archive, working copy, machine. In RNA, T becomes U.',
 code:'Two letters give 16, three give 64, and 20 fit in.',
 change:'One lost letter shifts everything behind it.',
 net:'Row: whom do I control? Column: who controls me?',
 cases:'Small differences are found by reading one letter or by counting millions of pieces.'};
module.exports={mem,
sheet:[['Text',[
 ['Reverse complement','the other strand, in its own direction','A\\leftrightarrow T,\\ C\\leftrightarrow G,\\ \\text{reversed}','text','strands'],
 ['Size of a genome','two bits for each letter','2G/8\\ \\text{bytes}','text','bits'],
 ['Transcription','from the coding strand','T\\to U','flow','template'],
 ['Different texts','n places with c choices each','c^n','change','count']]],
 ['Code',[
 ['Length of a codon','a letters, m meanings','\\lceil\\log_a m\\rceil','code','codon'],
 ['Words without a repeated letter','if no letter may occur twice','a(a-1)\\cdots(a-k+1)','code','codon'],
 ['Frameshift','letters lost or inserted','\\text{number}\\bmod 3\\ne 0','change','kinds'],
 ['Reading frames','three on each strand','2\\cdot3=6','code','frame']]],
 ['Networks and counts',[
 ['Gene regulatory network','arrow from the acting gene','A_{ij}=1:\\ i\\to j','net','grn'],
 ['Third copy in the blood','share f from the placenta','1+f/2','cases','nipt']]]],
mistakes:['Exchanging the letters and forgetting to turn round.','Rounding the logarithm down, so that some meanings get no word.','Mixing up rows and columns of the matrix.','Taking a silent change for harmless in every case: it can still disturb how the gene is read.','Calling a deletion of three letters a frameshift.'],
map:['DNA as data',[
 ['l','Text','text',[['why programs','why'],['two strands','strands'],['two bits','bits']]],
 ['l','Flow','flow',[['DNA, RNA, protein','dogma'],['which strand','template']]],
 ['l','Code','code',[['three letters','codon'],['spare words','redundant'],['reading frames','frame']]],
 ['r','Changes','change',[['four kinds','kinds'],['how many texts','count']]],
 ['r','Networks','network',[['same text, other cell','same'],['graph and matrix','grn']]],
 ['r','Real cases','cases',[['sickle cells','sickle'],['one child','kj'],['counting','nipt'],['interview','asked']]]]]};
