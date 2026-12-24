const mem={
 crawl:'WARC has everything, WET only the text, badly taken out.',
 need:'Multiply what stays.',
 judge:'The judge likes what resembles its teacher.',
 rules:'One brace costs the page, one missing full stop the line.',
 order:'Cheap checks first, comparisons last.',
 cases:'Look at what the filter throws away.'};
module.exports={mem,
sheet:[['Numbers',[
 ['What is left','filters one after the other','(1-a)(1-b)(1-c)','need','multiply'],
 ['Raw text needed','share s survives','\\tfrac{20N}{s}','crawl','common'],
 ['Good pages lost','from a sample','\\text{removed}\\cdot\\tfrac{\\text{wrong}}{\\text{sample}}','cases','lost'],
 ['Judge','low is good','\\text{perplexity}\\lt\\text{limit}','judge','ppl']]],
 ['Recipes',[
 ['C4, whole page','filler, brace, bad word','\\text{page}\\to0','rules','page'],
 ['C4, single line','no punctuation, JavaScript','\\text{line}\\to0','rules','page'],
 ['RefinedWeb','eight steps','\\text{address}\\to\\text{text}\\to\\cdots\\to\\text{copies}','order','cheap'],
 ['FineWeb','each rule tested with a model','36\\to20\\to15\\ \\text{trillion}','cases','fineweb']]]],
mistakes:['Adding the percentages of filters.','Confusing "removed" with "left".','Removing texts because of their topic.','Thinking that the punctuation rule removes whole pages.','Judging a filter only by what it lets through.'],
map:['Cleaning the web',[
 ['l','The source','crawl',[['Common Crawl','common'],['formats','formats']]],
 ['l','Jobs','need',[['five jobs','five'],['multiply','multiply']]],
 ['l','Judge','judge',[['perplexity','ppl'],['whose taste','taste']]],
 ['r','Rules of C4','rules',[['page or line','page'],['blunt','blunt']]],
 ['r','Order','order',[['cheap first','cheap'],['recipes','others']]],
 ['r','In practice','cases',[['FineWeb','fineweb'],['who disappeared','lost'],['interview answers','asked']]]]]};
