const mem={
 both:'To understand, look both ways. To write, look back.',
 mlm:'Hide 15, and of those 80 masked, 10 random, 10 untouched.',
 pairs:'Token plus piece plus position.',
 size:'Base has 12, 12 and 768.',
 use:'One vector for the text, or one for each word.',
 versus:'BERT fills gaps, GPT goes on.',
 cases:'The encoder finds, the large model writes.'};
module.exports={mem,
sheet:[['Training',[
 ['Loss of the gaps','only chosen places','-\\tfrac{1}{|M|}\\sum_{i\\in M}\\ln P(x_i\\mid\\tilde x)','mlm','objective'],
 ['Chosen tokens','for a text of T tokens','0.15\\,T','mlm','howmany'],
 ['Masked, random, unchanged','of the chosen ones','0.8,\\ 0.1,\\ 0.1','mlm','eighty'],
 ['Input','sum of three vectors','\\text{token}+\\text{piece}+\\text{position}','pairs','input']]],
 ['Use',[
 ['One class','read at [CLS]','\\text{softmax}(h_{\\text{CLS}}W)','use','heads'],
 ['Several labels','each on its own','\\sigma(h_{\\text{CLS}}\\cdot w_c)','use','heads'],
 ['Piece of text as answer','end not before start','\\max_{i\\le j}\\ s_i\\,e_j','use','span'],
 ['Embeddings','two pieces','(|V|+2+T)\\,d','size','config']]]],
mistakes:['Taking 10 per cent of all tokens instead of 10 per cent of the chosen ones.','Counting the loss at places that were not chosen.','Using a softmax when several labels can be true.','Allowing an end before the start.','Expecting BERT to write a text.'],
map:['BERT',[
 ['l','Both directions','both',[['the clue comes later','right'],['fill the gap','gap']]],
 ['l','Gaps','mlm',[['the task','objective'],['15 per cent','howmany'],['80, 10, 10','eighty'],['no causal mask','notmask']]],
 ['l','Pairs','pairs',[['does it follow?','nsp'],['three vectors','input']]],
 ['r','Use','use',[['frozen or adjusted','frozen'],['which vector?','heads'],['answer in the text','span']]],
 ['r','BERT or GPT','versus',[['side by side','side'],['limits','limits'],['two sizes','config']]],
 ['r','In practice','cases',[['Google Search','google'],['still everywhere','modern'],['interview answers','asked']]]]]};
