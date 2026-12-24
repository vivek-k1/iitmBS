module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const seen=(ts,T,end)=>{let n=0;for(let p=T;p<=end;p+=T)if(ts.some(t=>t>p-T&&t<=p))n++;return n};
const hm=t=>`${9+Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;

group('Compute');
num('Rows that got lost','phe',[[65536,46],[65536,32],[16384,20]],(R,k)=>({
 q:`<p>A file format holds ${R} rows. The first row is a header, and every test result takes ${k} rows. How many complete test results fit into one file?</p>`,a:Math.floor((R-1)/k),tol:.5,
 w:[[R,'That is the number of rows. One result needs several.'],[R*k,'Divide, do not multiply.']],
 h:'Take off the header, then divide by the rows per result and round down.',s:`<p>$${R}-1=${R-1}$ rows are left. $${R-1}/${k}\\approx${r((R-1)/k,1)}$, so ${Math.floor((R-1)/k)} complete results fit.</p>`}));
num('Missing rows','phe',[[52000,49400],[8000,7600],[120000,118800]],(a,b)=>({
 q:`<p>A pipeline step receives ${a} rows and writes ${b} rows. What share of the rows is lost, in per cent?</p>`,a:100*(a-b)/a,
 w:[[100*b/a,'That is the share that survived.'],[a-b,'That is the number of lost rows. Give the share in per cent.']],
 h:'Lost rows divided by rows received.',s:`<p>$${a}-${b}=${a-b}$ rows are lost. $${a-b}/${a}=${r((a-b)/a)}$, which is ${r(100*(a-b)/a)} per cent.</p>`}));
num('A wrong unit','project',[[70,90],[60,95],[80,120]],(c,L)=>({
 q:`<p>A machine is at ${c} degrees Celsius. The file reports it in Fahrenheit, but your code thinks it is Celsius and warns above ${L}. Which number does your code see? Fahrenheit is Celsius times $9/5$ plus $32$.</p>`,a:c*9/5+32,
 w:[[(c-32)*5/9,'That converts in the other direction.'],[c*9/5,'Add 32 as well.'],[c,'That is the true temperature. The file holds the Fahrenheit value.']],
 h:'Convert to Fahrenheit.',s:`<p>$${c}\\times9/5+32=${r(c*9/5+32)}$. That is above ${L}, so the code raises an alarm for a healthy machine, and no error appears.</p>`}));

group('Understand');
mcq('Which source is manual?','types','Which of these is not produced by running software?',[
 ['A configuration file that an engineer writes by hand',1,'Right. A person wrote it, so watch its meaning as well as its form.'],
 ['The log of a container',0,'A program writes it while it runs.'],
 ['The rows of an order database',0,'The shop software writes them.'],
 ['The answer of an API',0,'A service generates it on request.']],
 'Who typed it?','Databases, APIs, streams, logs and generated reports come from software. A handwritten file is a manual source, even if software reads it later.');
mcq('Schema on read','lake','A lake holds JSON files whose fields changed over the years. You want to apply a structure without rewriting the files. What is this called?',[
 ['Schema on read',1,'Right. The structure is applied when the data is used.'],
 ['Schema on write',0,'That would fix the structure before loading, as a warehouse does.'],
 ['Change data capture',0,'That collects changes from a database log.'],
 ['Normalisation',0,'That splits tables to avoid repeated values.']],
 'When is the structure applied?','With schema on read the files stay as they are. The reader decides on names and types, so the reader must also check them.');
mcq('Correcting a fact','kinds','A train departure was logged as 16:45, but the train left at 17:00. What should the software do?',[
 ['Append a new record that corrects the first one',1,'Right. You can still see what was believed before.'],
 ['Overwrite 16:45 with 17:00',0,'Then nobody can explain a report that used 16:45.'],
 ['Delete the first record',0,'The history loses the event.'],
 ['Change the station table',0,'That is a dimension. The error is in the fact.']],
 'Facts are append only.','A fact is corrected by a later record. When you read the data, use the newest record for each event, and keep the old one for explanations.');
multiq('Type 2','scd','Which statements about a slowly changing dimension of type 2 are true?',[
 ['Each change adds a row',1],['Rows carry a start date and an end date',1],['The value on any past day can be found',1],['The old value is overwritten',0],['It is meant for facts such as single purchases',0]],
 'What happens to the old row?','The old row is closed with an end date, and a new row begins. Facts do not need this, because they are only appended.');
mcq('Clean history for training','scd','You join orders of 2024 with today\'s customer table, which is overwritten at each change. What is the problem?',[
 ['Customers get attributes they did not have at the time of the order',1,'Right. The training data shows a past that never existed.'],
 ['The join is not possible',0,'It works without any error, which is what makes it dangerous.'],
 ['Orders are facts and cannot be joined',0,'Facts are made to be joined with dimensions.'],
 ['The table becomes too large',0,'Size is not the issue here.']],
 'Which address does a customer have who moved last month?','The model learns from today\'s attributes, although only the earlier ones were known. A type 2 table and a join on the date solve it.');
multiq('Lineage from source to model','readonly','A regulator asks you to show how a training table came about. Which measures help?',[
 ['A central catalogue that collects metadata automatically',1],['Storage that is never overwritten at each stage',1],['A pipeline tool that logs every step',1],['Notes in the notebooks of the data scientists',0],['A diagram that someone draws once a year',0]],
 'Which of them stay correct without anyone remembering to do it?','Automatic records and untouched data can be trusted later. Notes and drawings by hand are out of date as soon as somebody forgets them.');
multiq('Very large data','cdc','You must back up a table with petabytes of data every night. Which ideas are sensible?',[
 ['Save only what changed, taken from the change log',1],['Read only the partitions that are needed',1],['Compress old logs strongly, even with some loss',1],['Write the whole table again every night',0]],
 'How much of the table changed since yesterday?','Incremental copies and partitions keep the work proportional to the change. Old logs rarely need every detail. A full rewrite repeats work on data that did not change.');

group('Real situations');
mcq('A supplier changed something','equifax','Your loan model uses a credit score from an agency. Since Monday it rejects 20 per cent more people. Your code, your servers and your model are unchanged. What do you check first?',[
 ['The distribution of the score before and after Monday',1,'Right. It is the input you do not control.'],
 ['Whether the model needs more layers',0,'The model gave good results last week.'],
 ['Whether the servers need more memory',0,'Slow servers do not reject people.'],
 ['Whether to retrain on the newest data',0,'If the score is wrong, you would teach the model from wrong values.']],
 'What can change without your code changing?','A jump on one day in an outside input points to the supplier. If the score has shifted, use a fallback and contact the agency.');
mcq('The renamed column','manual','Two branches send files. One has the column DPD, the other "Days Past Due". Your loader keeps only known columns. What happens?',[
 ['Values of one branch are silently missing',1,'Right. No error, only gaps.'],
 ['The loader understands that both mean the same',0,'A program does not know the meaning of a name.'],
 ['Both branches fail to load',0,'The known name still works.'],
 ['Nothing, since the numbers are the same',0,'The numbers of one branch never arrive.']],
 'What does a program compare, names or meanings?','For a person the names mean the same. For a program one of them is unknown. Map all known names to one, and stop the load when an unknown column appears.');

// ---- in the text
mc('manual','Why are mistakes in manually made files found later than mistakes in machine-made files?',[
 ['People keep the meaning but vary the form, and nothing crashes at once',1,'Right. The difference shows up far down the pipeline.'],
 ['Manual files are always larger',0,'They are usually smaller.'],
 ['Machine-made files never change',0,'They do, but a changed name breaks the reader immediately.'],
 ['Manual files cannot be stored in a database',0,'They can, after some processing.']],
 'What does a program do when a column has a slightly different name?','A changed name in machine data stops the reader on the same day. A person writes DPD in one file and Days Past Due in the next, and the program may simply skip a column.');
multi('kinds','Which of these are facts rather than dimensions?',[
 ['A customer bought two tickets at 10:14',1],['A sensor read 71 degrees at noon',1],['The name and address of a customer',0],['The list of station codes',0],['A payment failed yesterday',1]],
 'Did something happen at a moment?','Events with a time are facts: the purchase, the reading, the failed payment. Names, addresses and codes describe the things that take part, so they are dimensions.');
nm('poll',[[[5,12,40,70],30,90],[[3,31,35,58,61],30,90],[[10,14,19,44],20,60]],(ts,T,E)=>({
 q:`<p>A row is overwritten at ${ts.map(hm).join(', ')}. You read it every ${T} minutes, for the first time at ${hm(T)} and for the last time at ${hm(E)}. How many of the ${ts.length} new values do you see?</p>`,a:seen(ts,T,E),
 w:[[ts.length,'That would need every value to survive until the next read. Some are overwritten before.'],[E/T,'That is the number of reads. A read shows something new only if the row changed since the last one.']],
 h:'In each interval between two reads, only the last change survives.',s:`<p>${Array.from({length:E/T},(_,k)=>{const i=ts.filter(t=>t>k*T&&t<=(k+1)*T);return`Read at ${hm((k+1)*T)}: ${i.length?`the value from ${hm(i.at(-1))}${i.length>1?`, while ${i.length-1} earlier ${i.length===2?'value is':'values are'} lost`:''}`:'nothing new'}.`}).join(' ')} That makes ${seen(ts,T,E)}.</p>`}));
nm('column',[[100,50,2],[200,40,4],[500,20,1]],(M,c,u)=>({
 q:`<p>A table has ${M} million rows and ${c} columns of 8 bytes each. A query needs only ${u} column${u>1?'s':''}. How many gigabytes must a column store read? Take one gigabyte as a billion bytes.</p>`,a:M*1e6*u*8/1e9,
 w:[[M*1e6*c*8/1e9,'That is the whole table, which a row store has to read.'],[M*1e6*u/1e9,'Each value takes 8 bytes.']],
 h:'Rows times needed columns times 8 bytes.',s:`<p>$${M}\\times10^6\\times${u}\\times8=${r(M*u*8/1000)}\\times10^9$ bytes, so ${r(M*u*8/1000)} gigabytes. A row store keeps whole rows together and reads ${r(M*c*8/1000)} gigabytes, which is ${r(c/u)} times as much.</p>`}));
mc('phe','Which simple test would have caught the missing Covid cases on the first day?',[
 ['Compare the number of records before and after the copy',1,'Right. It needs one line of code.'],
 ['Use a more accurate prediction model',0,'No model was involved.'],
 ['Store the file in two places',0,'Then two places hold the same incomplete file.'],
 ['Ask the laboratories to test again',0,'The laboratories had the right results.']],
 'What was different between input and output?','The rows vanished without an error message. Counting on both sides of every step turns a silent loss into a loud one.');
mc('first','An interviewer hands you a new data file and asks: "What do you do before training?" Which start is strongest?',[
 ['"I check where it comes from, its units, time range, duplicates and empty values, and I store an untouched copy."',1,'Right. It covers source, meaning and history.'],
 ['"I train a quick model to see whether the data is good."',0,'A model trains happily on wrong units.'],
 ['"I remove all rows with unusual values."',0,'You do not know yet whether they are errors or the interesting cases.'],
 ['"I normalise all columns."',0,'Scaling hides a wrong unit instead of finding it.']],
 'Which answer would find a file in Fahrenheit?','Questions about source, meaning and time come before any modelling. The untouched copy lets you repeat every later step.');
};
