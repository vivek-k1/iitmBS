const D=require('./datasets.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
group('Compute');
num('Jaccard index','jaccard',[[30,34,28],[18,22,10],[45,40,34]],(a,b,i)=>({
 q:`<p>Text A has ${a} different pieces, text B has ${b}. They share ${i}. What is the Jaccard index?</p>`,a:i/(a+b-i),tol:.006,
 w:[[i/(a+b),'The shared ones are counted twice in the sum. Subtract them once.'],[i/Math.min(a,b),'Divide by all different pieces, not by the smaller set.'],[(a+b-i)/i,'Turn the fraction over.']],
 h:'Shared divided by all different ones.',s:`<p>All different ones: $${a}+${b}-${i}=${a+b-i}$. $J=${i}/${a+b-i}=${r(i/(a+b-i),3)}$.</p>`}));
num('Found by the bands','lsh',[[.8,5,20],[.7,6,16],[.5,5,20]],(s,R,b)=>({
 q:`<p>The signature is cut into ${b} bands of ${R} numbers. With which probability are two texts with $J=${r(s)}$ compared?</p>`,a:D.dsBand(s,R,b),tol:.006,
 w:[[s**R,'That is a single band.'],[1-D.dsBand(s,R,b),'That is the probability of missing each other.'],[Math.min(1,b*s**R),'Probabilities of several chances are not simply added.']],
 h:'One minus the probability that all bands differ.',s:`<p>One band agrees with $${r(s)}^{${R}}=${r(s**R,4)}$. All ${b} differ with $${r(1-s**R,6)}^{${b}}=${r((1-s**R)**b,4)}$. So ${r(D.dsBand(s,R,b),3)}.</p>`}));
num('Share of the repeated part','memory',[[1000,1,200],[500,1,50],[2000,2,100]],(n,k,t)=>({
 q:`<p>A collection has ${n} equal parts. ${k===1?'One part is':k+' parts are'} read ${t} times, all others once. How many per cent of everything read are repetitions of ${k===1?'this part':'these parts'}?</p>`,a:100*k*t/(k*t+n-k),tol:.11,
 w:[[100*k/n,'That is the share of the collection, not of what is read.'],[100*k*t/n,'The reading gets longer because of the repetitions.']],
 h:'Read parts divided by all read parts.',s:`<p>Repeated: ${k*t}. In all: $${k*t}+${n-k}=${k*t+n-k}$. Share: $${k*t}/${k*t+n-k}=${r(k*t/(k*t+n-k),3)}$.</p>`}));
group('Understand');
mcq('Fingerprint','kinds','Two articles differ in a single comma. What do their fingerprints (hashes) say?',[
 ['They are completely different, so the copy is not noticed',1,'Right. That is why near copies need another method.'],['They differ in one digit',0,'A good hash changes completely.'],['They are the same',0,'Only for identical texts.'],['It depends on the length',0,'The length does not matter.']],
 'What does a hash do with a small change?','MinHash is built the other way round: similar sets give similar signatures.');
mcq('Why the minimum?','smallest','Why do the smallest numbers of two texts agree with exactly the probability J?',[
 ['Each piece of the union is the smallest equally often, and J of them are shared',1,'Right. The minimum picks one piece at random.'],['Because hash numbers are small for similar texts',0,'Their size has nothing to do with the similarity.'],['Because the texts have the same length',0,'They need not.'],['That is only true for 128 functions',0,'It is true for each single one.']],
 'Which piece of both texts together has the smallest number?','If the smallest belongs to only one of the texts, the minima differ.');
mcq('Four times as many','smallest','You want to halve the error of the estimate. How many hash functions do you need?',[
 ['Four times as many',1,'Right. The error falls with the root.'],['Twice as many',0,'That lowers it only by a factor of 1.41.'],['Half as many',0,'Then it grows.'],['Ten more',0,'It is a factor, not a fixed number.']],
 'How does k stand in the formula?','You know this from every average of random values.');
mcq('Longer bands','lsh','The bands get longer, their number stays the same. What happens?',[
 ['Fewer pairs are compared, and more true copies are missed',1,'Right. More numbers have to agree at the same time.'],['More pairs are compared',0,'Then the bands would have to be shorter or more numerous.'],['Nothing',0,'The curve moves to the right.'],['All copies are found',0,'The opposite.']],
 'What does J to the power of r do when r grows?','More bands move the curve to the left again.');
multiq('Harm by copies','harm','What do many copies in the training text lead to?',[
 ['The model recites passages',1],['Test results look too good',1],['Computing time is wasted',1],['Private data comes out more easily',1],['The vocabulary becomes smaller',0]],
 'Four of them are true.','For this reason, removing copies is part of every recipe.');
mcq('Too thorough','gain','Why did it harm FineWeb to remove copies across all snapshots at once?',[
 ['Good text is copied often, and little of it was left',1,'Right. 4000 of 36000 billion tokens.'],['The programs had an error',0,'The procedure worked as intended.'],['Copies are always useful',0,'Within one snapshot, removing them helped.'],['The model became too small',0,'The size of the model was the same.']],
 'Which pages exist in every snapshot?','A page that has been on the web for ten years is often a good one.');
mcq('Different sizes','list','ROOTS, C4, WebText and BookCorpus: which order is right, from large to small?',[
 ['ROOTS, C4, WebText, BookCorpus',1,'Right. 1600, 750, 40 and 5 GB.'],['C4, ROOTS, BookCorpus, WebText',0,'ROOTS has many languages and is larger.'],['WebText, C4, ROOTS, BookCorpus',0,'WebText has only 40 GB.'],['BookCorpus, WebText, C4, ROOTS',0,'That is the reverse order.']],
 'Which was used for GPT-1, which for BLOOM?','The size grew with the models.');
group('Real situations');
mcq('A suspicious jump','leak','Your model solves 92 per cent of a test from 2022 and 61 per cent of a similar one from last month. What do you suspect?',[
 ['The old test was in the training text',1,'Right. The new one could not be.'],['The new test is certainly harder',0,'Possible, but first check the suspicion.'],['The model has forgotten something',0,'The new test needs no old knowledge.'],['Chance',0,'31 points are too many for that.']],
 'Which test can the model know?','Search the training text for long passages of the old test.');
mcq('Licences','law','A startup trains on text of which nobody knows the origin. An investor asks about the risk. What is a fair answer?',[
 ['The legal position is open, and without a record of the sources we cannot assess it',1,'Right. So the record comes first.'],['Training is always allowed',0,'Courts have not decided it like that.'],['Training is always forbidden',0,'Two rulings of 2025 said otherwise for books.'],['It only concerns large companies',0,'Ross was a small company.']],
 'What do the three rulings have in common?','For a decision, a lawyer is needed who knows the country in question.');
mcq('A small language','sangraha','You want a chat program for a language with 0.3 million tokens of text. What is realistic?',[
 ['Take a model for related languages, add translated text and test with native speakers',1,'Right. And say openly how good it is.'],['Train on the 0.3 million tokens alone',0,'That is less than a novel.'],['Read them a thousand times',0,'Then the model knows them by heart.'],['Use only machine translations and test with machine translations',0,'Then nobody notices the mistakes.']],
 'Which text is available, and who can judge?','Spoken recordings are often the largest treasure.');
mcq('Customer mails','memory','A company fine-tunes on mails. The same signature with a telephone number stands in 40000 of them. What can happen?',[
 ['The model writes this number even when nobody asks for it',1,'Right. Repeated passages are learned by heart.'],['Nothing, it is only one line',0,'It is 40000 lines.'],['The model refuses to write numbers',0,'More likely the opposite.'],['The training stops',0,'Technically everything runs.']],
 'How often does it see the signature?','Remove signatures and personal data first, then the copies.');
nm('jac',[[20,25,15],[40,40,30],[12,18,6]],(a,b,i)=>({
 q:`<p>${a} and ${b} pieces, ${i} shared. What is $J$?</p>`,a:i/(a+b-i),tol:.006,
 w:[[i/(a+b),'Subtract the shared ones once.'],[i/b,'Divide by the union.']],h:'Union: sum minus shared.',s:`<p>$${i}/${a+b-i}=${r(i/(a+b-i),3)}$. ${i/(a+b-i)>=.8?'A near copy.':'Below 0.8, so not a near copy.'}</p>`}));
nm('sig',[[128,96],[200,170],[64,24]],(k,c)=>({
 q:`<p>In two signatures of ${k} numbers, ${c} agree at the same place. What is the estimated similarity?</p>`,a:c/k,tol:.006,
 w:[[1-c/k,'That is the share that differs.'],[c/(2*k-c),'The share of agreements is already the estimate.']],h:'Agreements divided by the length.',s:`<p>$${c}/${k}=${r(c/k,3)}$.</p>`}));
nm('found',[[.9,10,10],[.8,4,8],[.6,3,12]],(s,R,b)=>({
 q:`<p>${b} bands of ${R} numbers, $J=${r(s)}$. With which probability does the pair meet in a drawer?</p>`,a:D.dsBand(s,R,b),tol:.006,
 w:[[s**R,'There are several bands, so several chances.'],[(1-s**R)**b,'That is the probability of missing.']],h:'$1-(1-J^r)^b$',s:`<p>$${r(s)}^{${R}}=${r(s**R,4)}$, and $1-${r(1-s**R,6)}^{${b}}=${r(D.dsBand(s,R,b),3)}$.</p>`}));
nm('contam',[[2000,4.6],[5000,14],[800,1.5]],(n,p)=>({
 q:`<p>A test has ${n} questions, and ${r(p)} per cent also stand in the training text. How many honest questions are left?</p>`,a:n*(1-p/100),tol:1,
 w:[[n*p/100,'Those are the ones to be thrown away.']],h:'Subtract the known ones.',s:`<p>Known: $${n}\\cdot${r(p/100)}=${r(n*p/100)}$. Left: ${r(n*(1-p/100))}.</p>`}));
nm('often',[[500,10,5],[2000,5,25],[1000,20,10]],(T,s,h)=>({
 q:`<p>A training reads ${T} billion tokens. ${s} per cent come from a source with ${h} billion tokens. How often is this source read?</p>`,a:T*s/100/h,tol:.06,
 w:[[T*s/100,'That is the number of tokens, in billions.'],[h/(T*s/100),'The other way round.']],h:'Tokens from the source divided by its size.',s:`<p>$${T}\\cdot${s/100}=${r(T*s/100)}$ billion tokens, and $${r(T*s/100)}/${h}=${r(T*s/100/h)}$ times.</p>`}));
mc('synthetic','Two thirds of a collection are machine translations of English articles. What should you expect?',[
 ['Good coverage of world knowledge, but little about local life and with typical mistakes of the translator',1,'Right. The view comes from the originals.'],['The same as with texts by native speakers',0,'Topics and style differ.'],['The model answers in English',0,'It learns the language of the translations.']],
 'About what do people write in the English originals?','Tests should therefore consist of real texts.');
mc('first','"How do you find duplicates in ten billion documents?" Which beginning is strongest?',[
 ['"Exact ones with a hash. For near ones MinHash signatures and banding, so that only likely pairs are compared. May I ask how similar counts as a duplicate?"',1,'Right. Method and the open point in three sentences.'],['"I compare all pairs with a language model."',0,'That would be far too many pairs.'],['"I sort them by length."',0,'Different texts can have the same length.'],['"With a SHA-256 hash."',0,'It only finds exact copies.']],
 'Two kinds of copies, two methods.','Offer the formula for the bands if someone asks about the threshold.');
};
