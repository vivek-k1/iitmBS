module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const p3=(a,b,c)=>(1-a/100)*(1-b/100)*(1-c/100);
group('Compute');
num('Three filters','multiply',[[40,40,40],[60,30,10],[50,20,25]],(a,b,c)=>({
 q:`<p>Three filters remove ${a}, ${b} and ${c} per cent of what reaches them. How many per cent of the original are left?</p>`,a:100*p3(a,b,c),tol:.11,
 w:[[100*(1-p3(a,b,c)),'That is what was removed.'],[100-a-b-c,'Each filter only sees what the previous one left. So multiply.'],[a*b*c/1e4,'Multiply what stays, not what is removed.']],
 h:'Multiply the shares that stay.',s:`<p>$${r(1-a/100)}\\cdot${r(1-b/100)}\\cdot${r(1-c/100)}=${r(p3(a,b,c),4)}$, so ${r(100*p3(a,b,c),1)} per cent.</p>`}));
num('How much raw text?','common',[[7,10],[13,12],[30,15]],(N,k)=>({
 q:`<p>A model with ${N} billion weights is to read 20 tokens for each weight. ${k} per cent of the raw text survive the cleaning. How many billion raw tokens do you need?</p>`,a:20*N/(k/100),tol:1,
 w:[[20*N,'That is the cleaned text.'],[20*N*k/100,'You need more raw text, not less.'],[20*N/(1-k/100),'Divide by the share that survives.']],
 h:'Needed text divided by the surviving share.',s:`<p>Needed: $20\\cdot${N}=${20*N}$ billion. Raw: $${20*N}/${k/100}=${r(20*N/(k/100))}$ billion.</p>`}));
num('Wrongly removed','lost',[[5000,200,15],[8000,400,30],[2000,100,12]],(n,s,f)=>({
 q:`<p>A filter removed ${n} pages. You read a sample of ${s} of them, and ${f} should have stayed. About how many good pages were lost in all?</p>`,a:n*f/s,tol:1,
 w:[[f,'That is only in the sample.'],[n-n*f/s,'Those were removed rightly.']],
 h:'Share in the sample times all removed pages.',s:`<p>$${f}/${s}=${r(f/s,4)}$, and $${r(f/s,4)}\\cdot${n}=${r(n*f/s)}$.</p>`}));
group('Understand');
mcq('Which line stays?','page','Which line survives the rules of C4?',[
 ['"Cricket is a very popular sport in India."',1,'Right. A proper sentence with a full stop.'],['"Home  Products  FAQ"',0,'There is no punctuation mark at the end.'],['"for i in range(5): print(i)"',0,'There is no punctuation mark at the end either.'],['"Please enable JavaScript to use our site."',0,'Such warnings are removed.']],
 'Look at the end of each line.','If the same three sentences occurred on another page as well, they would be kept only once.');
multiq('What may stay?','five','Which texts does a good cleaning program keep?',[
 ['A report on the state budget',1],['A statistic on life expectancy',1],['A name with identity number and home address',0],['The second copy of the same article',0],['A sentence that insults a whole group',0]],
 'The topic is no reason to remove something.','Personal data, copies and hatred go, facts stay.');
mcq('Good for few languages?','ppl','Why did CCNet collect many copies of the web for a language such as Tamil?',[
 ['Because each single copy contains little of it',1,'Right. Over the years it adds up.'],['Because Tamil needs more tokens',0,'That is true for some tokenizers, but not the reason here.'],['Because old pages are better',0,'Age is not a sign of quality.'],['Because the filter does not work for Tamil',0,'It does, with a model trained on Tamil Wikipedia.']],
 'How large is the share of this language on the web?','For English, a single copy is more than enough for a small model.');
mcq('A strange judge','taste','A judge trained on Wikipedia reads a cookery forum with good recipes in colloquial language. What happens?',[
 ['It gives a poor mark, although the content is good',1,'Right. It measures resemblance, not usefulness.'],['It gives the best mark',0,'The style is far from an encyclopaedia.'],['It recognises that the recipes work',0,'It knows nothing about cooking.'],['It cannot read recipes',0,'It can calculate a perplexity for any text.']],
 'What was the judge trained on?','With several judges for different kinds of text, the damage gets smaller.');
mcq('Address first','cheap','Why is the address of a page checked before its content?',[
 ['It costs almost nothing and saves all the following steps',1,'Right. Known spam sites need not be read at all.'],['The address contains the language',0,'Only sometimes.'],['Addresses are personal data',0,'That is not the reason.'],['The order does not matter',0,'It matters a lot for the cost.']],
 'What is the cheapest check?','Comparing all documents with each other is the most expensive step and comes late.');
mcq('Format','formats','Why do careful projects begin with WARC although it is ten times as large as WET?',[
 ['They can take the text out of the page with a better program',1,'Right. WET still contains menus and buttons.'],['WARC contains more languages',0,'Both contain the same pages.'],['WARC has no copies',0,'It has just as many.'],['WET is not free',0,'Both are.']],
 'What is lost when somebody else takes out the text?','In the structure of the page you can see what is a menu and what is an article.');
mcq('Too strict','fineweb','The rule about punctuation was the best single one and was left out in the end. Why?',[
 ['The others together brought more and cost only a quarter as much text',1,'Right. 7 instead of 30 per cent.'],['It was too slow',0,'It is one of the fastest.'],['It only worked in German',0,'It was tested on English.'],['It made the models worse',0,'Alone, it made them better.']],
 'What does a rule cost, and what does it bring?','The best single rule need not be in the best combination.');
group('Real situations');
mcq('Your own documents','five','A law firm wants to train on 200000 files. What do you do first?',[
 ['Clarify whether they may be used, and count copies and personal data',1,'Right. Rights and content before technology.'],['Train at once, the files are good text',0,'Client data could come out again word for word.'],['Remove all files with technical terms',0,'They are the most valuable part.'],['Collect more text from the web',0,'First look at what is there.']],
 'What can go wrong if a model memorises?','A test set should also be put aside before anything is cleaned.');
mcq('Missing voices','lost','After training, your assistant answers questions in a dialect clearly worse. In the raw data there was plenty of it. Where do you look?',[
 ['At what the filters removed, sorted by dialect',1,'Right. Probably one of them hits this group especially.'],['At the softmax',0,'It has nothing to do with dialects.'],['At the learning rate',0,'It affects all texts alike.'],['Nowhere, dialects are simply difficult',0,'With enough text they are learned as well.']],
 'Between "there was plenty" and "it is missing", something happened.','Then compare the share of removed pages for each group.');
mcq('Which measure?','fineweb','Two versions of a filter. A leaves more text, B looks cleaner on 20 examples. How do you decide?',[
 ['Train a small model with each on the same number of tokens and compare them',1,'Right. The purpose of the text is the model.'],['Take A, more is better',0,'Not if the rest is poor.'],['Take B, it looks better',0,'Twenty examples are few, and eyes can be deceived.'],['Mix both',0,'Then you still do not know anything.']],
 'What is the text for?','With little money, a very small model and a few tasks already help.');
mcq('Code wanted','blunt','You use the rules of C4 unchanged for a model that should also program. What happens?',[
 ['Most pages with code are missing, because of the curly brace and the lines without punctuation',1,'Right. The rules were made for prose.'],['Nothing, code is text too',0,'The rules see that differently.'],['Only comments are lost',0,'The whole page goes.'],['The model programs better, because the code is cleaner',0,'Hardly any is left.']],
 'Which rule hits "{"?','Code comes from separate sources and gets rules of its own.');
mc('format','You need only the links between pages, not their text. Which format do you take?',[
 ['WAT',1,'Right. Headers and links.'],['WET',0,'That is only the text.'],['WARC',0,'It would work, but it is four times as large.']],
 'Which one contains metadata?','Always take the smallest format that has what you need.');
nm('left',[[30,50],[80,25],[45,40]],(a,b)=>({
 q:`<p>The first filter removes ${a} per cent, the second ${b} per cent of the rest. How many per cent are left?</p>`,a:100*p3(a,b,0),tol:.11,
 w:[[100-a-b,'The second filter only sees the rest.'],[100-100*p3(a,b,0),'That was removed.']],h:'Multiply what stays.',s:`<p>$${r(1-a/100)}\\cdot${r(1-b/100)}=${r(p3(a,b,0),3)}$.</p>`}));
mc('whichlow','A judge trained on Wikipedia reads three texts. Which gets the lowest perplexity?',[
 ['"The river rises in the mountains and flows into the sea."',1,'Right. That is how an encyclopaedia sounds.'],['"SALE!!! 50% off *** click here ***"',0,'This surprises it greatly.'],['"lol idk maybe tmrw"',0,'Hardly any of this occurs in Wikipedia.']],
 'Which text surprises it least?','Low perplexity means: resembles the training text.');
mc('pageline','A page has 30 good sentences and one curly brace. What does C4 do?',[
 ['Remove the whole page',1,'Right. This rule applies to pages.'],['Remove the line with the brace',0,'That is how the rule about punctuation works.'],['Keep everything',0,'The brace counts as a sign of code.']],
 'Page or line?','It is a cheap rule with a high price in this case.');
mc('before','Which step must come before the check of the language?',[
 ['Taking the text out of the page',1,'Right. HTML commands are not a language to be recognised.'],['Removing near copies',0,'That comes late, because it is expensive.'],['Cleaning single lines',0,'It comes after the pages have been sorted.']],
 'What does the classifier read?','The address has been checked even earlier.');
nm('compare',[[42,6.2],[32,6.2],[24,8]],(a,b)=>({
 q:`<p>A filter removes ${a} per cent of the pages of one group and ${r(b)} per cent of another. How many times as often is the first group affected?</p>`,a:a/b,tol:.06,
 w:[[a-b,'That is the difference. Divide.'],[b/a,'The other way round.']],h:'Divide the two shares.',s:`<p>$${a}/${r(b)}=${r(a/b,1)}$.</p>`}));
mc('first','"How clean does the training text have to be?" Which beginning is strongest?',[
 ['"As clean as the task needs. I would test each filter with a small model and look at what it removes, because every filter has a side effect."',1,'Right. Measure, and look at the other side.'],['"As clean as possible."',0,'Too strict filters remove languages and topics.'],['"It does not matter, the model sorts it out."',0,'Uncleaned text was worse in every test of T5.'],['"Only Wikipedia."',0,'That is clean, but far too small and one-sided.']],
 'What does cleaning cost?','A good addition is an example of a filter that hit the wrong people.');
};
