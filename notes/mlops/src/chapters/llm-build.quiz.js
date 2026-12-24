module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{

group('Compute');
num('The best interval','ckpt',[[2,100],[5,250],[1,72]],(c,m)=>({
 q:`<p>Saving the state takes ${c} ${c===1?'minute':'minutes'}. On average a failure happens every ${m} minutes. After how many minutes should the state be saved?</p>`,a:Math.sqrt(2*c*m),tol:.2,
 w:[[Math.sqrt(c*m),'The 2 under the root is missing.'],[2*c*m,'Take the square root.'],[m,'Then almost everything would be lost at each failure.']],
 h:'Root of two times saving time times mean time between failures.',s:`<p>$\\sqrt{2\\times${c}\\times${m}}=\\sqrt{${2*c*m}}=${r(Math.sqrt(2*c*m),1)}$ minutes.</p>`}));
num('Scatter of a test','ci',[[.9,100],[.8,400],[.9,900]],(p,n)=>({
 q:`<p>A model is right in ${r(p*100)} per cent of the cases. You test it with ${n} examples. By how many percentage points does the result typically scatter? Use $\\sqrt{p(1-p)/n}$.</p>`,a:100*Math.sqrt(p*(1-p)/n),tol:.06,
 w:[[Math.sqrt(p*(1-p)/n),'Percentage points are asked for, so times 100.'],[100*p*(1-p)/n,'The square root is missing.'],[100*Math.sqrt(p*(1-p)),'You forgot the number of examples.']],
 h:'Insert p and n, then convert to points.',s:`<p>$\\sqrt{${r(p)}\\times${r(1-p)}/${n}}=${r(Math.sqrt(p*(1-p)/n),4)}$, so ${r(100*Math.sqrt(p*(1-p)/n),1)} points. A smaller tolerance than this blocks good models often. Four times as many examples halve the scatter.</p>`}));

group('Understand');
multiq('New with LLMs','same','What is new in LLMOps compared with classical MLOps?',[
 ['Prompts are part of the versioned program',1],['The length of the context window must be observed',1],['Invented facts must be tested for',1],['Versions of code are no longer needed',0],['Monitoring is no longer needed',0]],
 'Which points are about language, and which leave something out?','Everything known remains. Prompts, context and hallucination come on top.');
mcq('The meaning of frozen','frozen','What does it mean that the weights of an LLM are frozen during use?',[
 ['Answers do not change the model. New knowledge needs a search or new training',1,'Right. The memory of a chatbot is text in the prompt.'],
 ['The model always gives the same answer',0,'Random choice of the next token is still possible.'],
 ['The model cannot be copied',0,'Files can always be copied.'],
 ['The prompt must not be changed',0,'The prompt is the part you can change easily.']],
 'What would have to happen for the numbers in the model to change?','Only training changes weights. During use, they are only read.');
mcq('Adapters','lora','What does LoRA change?',[
 ['It adds small trainable tables and leaves the original weights alone',1,'Right. That is why the files are small and exchangeable.'],
 ['It deletes unimportant weights',0,'That would be pruning.'],
 ['It stores weights with 4 instead of 16 bits',0,'That is quantisation. Both can be combined.'],
 ['It trains a small model with the answers of a large one',0,'That is distillation.']],
 'What does the A stand for in W + AB?','Two narrow tables are multiplied and added. Only they are trained.');
multiq('Memory problems','memory','The training does not fit into the memory of the graphics card. What helps?',[
 ['Calculating with fewer bytes per number',1],['Calculating intermediate results again instead of storing them',1],['Spreading the model over several cards',1],['Training for more epochs',0],['A longer prompt',0]],
 'Which measures lower the need for memory?','Mixed precision, gradient checkpointing and model parallelism are the usual three. A longer input even needs more memory.');
mcq('Two meanings of checkpoint','ckpt','Why is the state saved regularly during pretraining?',[
 ['So that a failure costs only the work since the last save',1,'Right. With thousands of devices, failures are normal.'],
 ['Because the law demands it',0,'It is about costs, not about a law.'],
 ['To make the model smaller',0,'The saved state is even larger than the model, because of the optimiser.'],
 ['So that customers can try it out earlier',0,'Possible, but not the purpose.']],
 'What would happen after 40 days without saving?','Not to be confused with gradient checkpointing, which saves memory within a single step.');
mcq('No DVC here','two','Why is a tool like DVC usually not used for the data of a foundation model?',[
 ['The data is enormous, and the records of the training run already show its origin',1,'Right. For the small data of a fine-tuning, DVC fits well.'],
 ['Because versions are unimportant for LLMs',0,'They are important, only the way is different.'],
 ['Because DVC works only with tables',0,'It works with files of any kind.'],
 ['Because the data never contains errors',0,'Web data is full of errors.']],
 'How large is the data, and how often is it trained?','A pretraining is one planned large project with its own records. Fine-tuning is repeated often with small data.');
multiq('Marks from a model','judge','A second language model marks the answers. What should you observe?',[
 ['Give it a clear list of criteria',1],['Compare its marks with people on a sample',1],['Record its exact version',1],['Always believe it, because it is a computer',0],['Use it for simple format checks too, instead of a rule',0]],
 'Where can such a judge be wrong?','It has preferences and changes with its version. For format and numbers, a rule is cheaper and always the same.');

group('Real situations');
mcq('Improved by itself','strict','After fine-tuning, the accuracy rises from 0 to 100 per cent. The untuned model had answered "The colour is red." instead of "red". What do you conclude?',[
 ['Mainly the format was learned. Perhaps a better prompt is enough',1,'Right. Measure the untuned model with a lenient rule too.'],
 ['The model has learned what colours are',0,'It knew that before. Its answer was right.'],
 ['The test is broken',0,'It worked strictly, exactly as programmed.'],
 ['Fine-tuning is always necessary',0,'Here it possibly was not necessary at all.']],
 'Was the first answer wrong, or only different?','Report strict and lenient results next to each other. Then you see what the money was spent on.');
mcq('Price list','need','A telephone company wants its bot to know the current prices. A colleague suggests fine-tuning it with the price list each week. What do you say?',[
 ['Better look up the prices and put them into the prompt',1,'Right. Then a change of price works immediately, and you can show the source.'],
 ['Good idea, then the prices are fixed in the model',0,'It can still mix up old and new prices.'],
 ['Better train a foundation model of our own',0,'That would be the most expensive way of all.'],
 ['The customers should enter the prices themselves',0,'They ask because they do not know them.']],
 'Is behaviour missing or knowledge?','Facts that change belong in a source that you look up. Fine-tuning shapes how the model answers.');
mcq('Suddenly red','ci','Your nightly test fails once in five nights, although nobody has changed anything. It has 40 examples and demands exactly the old value. What do you do?',[
 ['Use more examples, a tolerance and a fixed version and temperature',1,'Right. Then a red result means something again.'],
 ['Switch the test off',0,'Then you no longer notice a real mistake.'],
 ['Start it again until it is green',0,'Then bad versions pass in the end too.'],
 ['Fine-tune the model again',0,'The model has not changed.']],
 'What scatters, although nothing has changed?','With 40 examples, the result easily scatters by several points. A gate without tolerance then reports chance.');
multiq('Before the update','cd','You want to replace the fine-tuned model of a support bot. Which steps belong before the full release?',[
 ['Compare old and new on the same test set',1],['Test safety and format too',1],['First give it to a few users and watch',1],['Delete the old model first',0],['Leave out the tests, because it is only a small adapter',0]],
 'What do you need if something goes wrong?','A small adapter can change the behaviour strongly. The old model stays ready until the new one has proved itself.');

// ---- in the text
mc('dup','A text is contained 10000 times in the training data. What is the most likely result?',[
 ['The model learns it by heart and can repeat it word for word',1,'Right. Removing duplicates lowers this risk considerably.'],
 ['The model ignores it, because it is boring',0,'Each occurrence pushes the weights in the same direction again.'],
 ['The training becomes faster',0,'The repetitions cost time as well.'],
 ['The text becomes more true',0,'Frequency is no proof.']],
 'What happens to you if you read a sentence 10000 times?','Learning by heart harms twice: private texts can reappear, and general ability profits less.');
nm('mem',[[13,2,40],[70,2,80],[3,16,40]],(b,y,c)=>({
 q:`<p>A model has ${b} billion weights. Count with ${y} bytes per weight${y===16?', because it is being trained':''}. How many cards with ${c} gigabytes each do you need at least?</p>`,a:Math.ceil(b*y/c),
 w:[[b*y/c,'You can only buy whole cards. Round up.'],[Math.floor(b*y/c),'Then it does not fit. Round up.'],[b*y,'That is the memory in gigabytes, not the number of cards.']],
 h:'Billions times bytes gives gigabytes.',s:`<p>$${b}\\times${y}=${b*y}$ gigabytes. ${b*y/c<=1?`One card is enough.`:`$${b*y}/${c}=${r(b*y/c)}$, so ${Math.ceil(b*y/c)} cards.`} In practice, a little more is needed for intermediate results.</p>`}));
nm('lora1',[[1024,8],[2048,4],[4096,16]],(d,k)=>({
 q:`<p>A table of weights has ${d} rows and ${d} columns. How many numbers does LoRA learn for it with $r=${k}$?</p>`,a:2*k*d,
 w:[[k*d,'There are two narrow tables, A and B.'],[d*d,'That is the size of the original table.'],[k*k*2,'Each narrow table has as many rows or columns as the original.']],
 h:'r times (rows plus columns).',s:`<p>$${k}\\times(${d}+${d})=${2*k*d}$. The original has $${d}\\times${d}=${d*d}$ numbers, so the share is ${r(200*k/d,1)} per cent.</p>`}));
mc('tree','A customer finds an insult in an answer of "support-week2-4bit". What helps you most in the search?',[
 ['The family tree: which model, which data and which settings it came from',1,'Right. So you can test each ancestor and find where it began.'],
 ['The size of the file',0,'It says nothing about the cause.'],
 ['A newer model',0,'It may have inherited the same error.'],
 ['The date of the last login',0,'It has nothing to do with it.']],
 'Which step could have introduced the error?','Ask the same question of the base, of week 1, of week 2 and of the shrunk version. The first one with the error shows the step.');
mc('strictq','The expected answer is "42". The model writes "The answer is 42 euros." The rule is an exact comparison. What happens?',[
 ['It counts as wrong, although the content is right',1,'Right. So decide beforehand what you want to measure.'],
 ['It counts as right, because 42 occurs in it',0,'That would be a lenient rule.'],
 ['The test stops with an error',0,'Comparing two texts always works.'],
 ['It counts half',0,'An exact comparison knows only yes and no.']],
 'Are the two texts equal character for character?','If a program reads the answer, strict is right. If a person reads it, lenient fits better.');
mc('learns','A user tells the bot his name. A week later the bot greets him by name. What has happened?',[
 ['The application stored the name and put it into the prompt',1,'Right. The model itself has not changed.'],
 ['The weights have been updated by the conversation',0,'They are frozen during use.'],
 ['The model has guessed it',0,'That would be an odd coincidence.'],
 ['The supplier has trained the model again with this conversation',0,'Not for a single greeting within a week.']],
 'Where can text be kept outside the model?','For you this means that such memories are personal data in a database, with rules for protection and deletion.');
mc('testleak','Four per cent of the test texts are also in the training data. What does this do to the test result?',[
 ['It looks better than the model really is',1,'Right. The model knows these texts already.'],
 ['It looks worse',0,'Known texts are easier, not harder.'],
 ['Nothing, 4 per cent do not matter',0,'If two models differ by one point, it matters a lot.'],
 ['The test becomes faster',0,'The time stays the same.']],
 'How well do you do in an exam whose questions you know?','Such overlaps reward learning by heart. So remove duplicates across training and test, and not only within the training data.');
mc('first','An interviewer asks: "We want our own LLM for customer service. How do you begin?" Which answer is strongest?',[
 ['"With a small test set of real questions. Then I try a finished model with a good prompt and with our documents. Only if the behaviour is still wrong do I think of fine-tuning, and I would not pretrain."',1,'Right. Measure first, then go from cheap to expensive.'],
 ['"I collect the web and train a model."',0,'This costs millions and does not know your customers.'],
 ['"I start with fine-tuning immediately."',0,'You do not know yet whether it is necessary, and could not measure the benefit.'],
 ['"I take the largest model, then it will be fine."',0,'Without your documents it does not know your contracts, and it costs the most.']],
 'Which answer begins with measuring?','The test set is the first step, because all later decisions need it.');
};
