module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{

group('Compute');
num('Group on a graphics card','group',[[12,1,16],[20,2,32],[8,.5,8]],(a,b,n)=>({
 q:`<p>A call of the graphics card takes $${a}+${r(b)}\\,n$ milliseconds for $n$ requests. By what factor does the throughput rise if ${n} requests travel together, compared with one by one?</p>`,a:n*(a+b)/(a+b*n),tol:.03,
 w:[[n,'That would be true if the card needed no additional time per request.'],[(a+b*n)/(a+b),'That is how much longer one call takes.']],
 h:'Compare the time for the group with the time for the same number of single calls.',s:`<p>One by one: $${n}\\times${r(a+b)}=${r(n*(a+b))}$ milliseconds. Together: $${a}+${r(b)}\\times${n}=${r(a+b*n)}$. The factor is about ${r(n*(a+b)/(a+b*n),2)}.</p>`}));
num('Reserve','curve',[[.8,50],[.9,20],[.5,120]],(u,s)=>({
 q:`<p>A server is busy ${r(u*100)} per cent of the time, and one request takes ${s} milliseconds of work. How many milliseconds does a request wait on average before its turn, in the simple model with $u/(1-u)$?</p>`,a:s*u/(1-u),tol:.6,
 w:[[s*u,'Divide by the free share, too.'],[s/(1-u),'That includes the working time itself.']],
 h:'Put the busy share into the formula and multiply by the working time.',s:`<p>$${s}\\times${r(u)}/${r(1-u)}=${r(s*u/(1-u))}$ milliseconds. This is the mean wait before service in a stable M/M/1 queue.</p>`}));

group('Understand');
multiq('Smaller and faster','smaller','Which methods make the model itself smaller?',[
 ['Quantisation',1],['Pruning',1],['Distillation',1],['A second copy of the service',0],['A longer time limit',0]],
 'Which methods change the weights?','More copies raise the capacity, but each has the same model. A time limit changes only how long somebody waits.');
mcq('Teacher and student','distil','Why does a student often learn more from the teacher\'s scores than from the labels?',[
 ['The scores also show which other classes are similar',1,'Right. "70 per cent cat, 28 per cent lynx" contains more than "cat".'],
 ['The teacher makes no mistakes',0,'It does, and the student learns some of them.'],
 ['Labels are not allowed for small models',0,'They can be used as well, often both together.'],
 ['The student gets the weights of the teacher',0,'It gets only the answers.']],
 'What does a label not say?','A label names one class. The scores for all classes show how sure the teacher is and what looks alike.');
mcq('Zeros without gain','prune','You set 80 per cent of the weights to zero, but the model is not a bit faster. Why?',[
 ['The library still multiplies all numbers, the zeros too',1,'Right. It needs a format or hardware that skips zeros.'],
 ['Zeros take longer to compute',0,'They take the same time as other numbers.'],
 ['Pruning always makes models slower',0,'It helps if the zeros can be skipped or whole neurons are removed.'],
 ['The accuracy is too high',0,'Accuracy does not influence the speed.']],
 'Does the processor know that a zero needs no work?','In an ordinary matrix the zeros have their place and are calculated. Removing whole rows or channels makes the matrix really smaller.');
multiq('Good log lines','line','What makes logs useful for a machine learning service?',[
 ['The same JSON fields in every service',1],['The model version in every line',1],['A trace number',1],['The complete image as text in the line',0],['A different format for each developer',0]],
 'What would a program have to search for?','Uniform fields can be searched and counted. Raw data makes logs expensive and dangerous.');
mcq('Which level?','line','A caller sent a text where a number was expected. The service refused it with 422, as planned. Which level fits?',[
 ['INFO or WARNING, because the service worked as intended',1,'Right. ERROR should mean that somebody has to look.'],
 ['ERROR, because an answer was refused',0,'Then your list of errors is full of other people\'s typing mistakes.'],
 ['DEBUG, and never look at it',0,'A sudden increase would be important to see.'],
 ['No log at all',0,'Then nobody can help the caller.']],
 'Did your service make a mistake?','Keep ERROR for failures of your own. Count the refused inputs as a metric, so that a jump rings an alarm.');
mcq('A question from last year','private','A customer complains about a loan decision from two years ago. The bank must show the inputs of the model. Where should they be?',[
 ['In a protected audit database, found by the number in the log',1,'Right. Access is controlled and recorded.'],
 ['In the ordinary log, with name and income',0,'Then everybody who reads the log can see them.'],
 ['Nowhere, storing them is forbidden',0,'Proof of decisions is often required. It has to be done safely.'],
 ['In the memory of the model',0,'A model does not store single cases reliably.']],
 'Who may read it?','Logs are for technicians, audit data for few authorised people. The number connects the two.');
multiq('Debug without a risk','three','An error appears only in production. Which methods help without disturbing users?',[
 ['A shadow copy that gets the same requests',1],['Replaying recorded requests in a test system',1],['Recording a sample of requests without personal data',1],['Trying different versions on all users until it stops',0]],
 'Whose answers reach the users?','In all three methods only the proven version answers. Trying on everybody spreads the damage.');

group('Real situations');
mcq('Twice as fast, but not for users','guess','A team made the model twice as fast with a new runtime. The total time fell only from 900 to 870 milliseconds. What does this tell you?',[
 ['The model was only a small part of the time. Measure the other parts',1,'Right. It had 60 of 900 milliseconds.'],
 ['The new runtime does not work',0,'It halved its part.'],
 ['Make the model four times faster',0,'At most 30 more milliseconds could be gained.'],
 ['The measurement must be wrong',0,'It fits exactly to a small share.']],
 'What share did the model have?','If halving saves 30, the part had 60 milliseconds. The remaining 840 lie elsewhere.');
mcq('After the release','cache','A new model version is live, but many users still get the old answers for hours. The service has a cache. What is missing?',[
 ['The model version in the key of the cache',1,'Right. Then each version has its own entries.'],
 ['A larger cache',0,'It would keep the old answers even longer.'],
 ['A second graphics card',0,'The answers are not computed at all.'],
 ['A lower learning rate',0,'The training is finished.']],
 'How does the cache find an answer?','It looks up the question. If the version is not part of the key, the old answer fits as well as before.');
mcq('Sale at noon','limit','At noon ten times as many requests arrive as the service can manage, and all of them time out. More machines are not available. What helps the most users?',[
 ['Accept as many as can be finished, and refuse the rest at once',1,'Right. Then a part gets an answer, and not nobody.'],
 ['Accept all and hope',0,'Then each waits for so long that nobody gets an answer in time.'],
 ['Raise the time limit to ten minutes',0,'The queue grows, and the users have left.'],
 ['Restart the service every minute',0,'All the work in progress would be lost.']],
 'What is an answer worth that comes after the user has left?','Without a limit the service works on requests that nobody is waiting for any more. A quick refusal keeps the capacity for those it can still help.');
mcq('Eight bits and one group of users','quant','After rounding to 8 bits, the average accuracy fell by 0.2 points. For customers with rare names it fell by 6 points. What do you do?',[
 ['Not release it like this. Try finer scales or training with rounding, and test each group',1,'Right. The average hides the damage.'],
 ['Release it, 0.2 points are very little',0,'For one group it is not little.'],
 ['Remove these customers from the test',0,'Then you would no longer see the problem, but they would still have it.'],
 ['Go down to 4 bits, to be faster as well',0,'That would probably make it worse.']],
 'Who carries the loss?','Rounding hurts rare cases more, because they depend on small differences. Compare all important groups before and after.');

// ---- in the text
nm('amdahl',[[800,.25,2],[500,.8,4],[1200,.1,10]],(t,p,s)=>({
 q:`<p>A request takes ${t} milliseconds, and ${r(p*100)} per cent of it is the model. You make the model ${s} times as fast. How many milliseconds does the request take now?</p>`,a:t*((1-p)+p/s),tol:.6,
 w:[[t/s,'Only the model gets faster, not everything.'],[t*p/s,'That is the new time of the model alone.'],[t*(1-p),'The model still needs some time.']],
 h:'The rest stays as it is.',s:`<p>Rest: $${t}\\times${r(1-p)}=${r(t*(1-p))}$. Model: $${t}\\times${r(p)}/${s}=${r(t*p/s)}$. Together ${r(t*((1-p)+p/s))} milliseconds. Even an infinitely fast model would leave ${r(t*(1-p))}.</p>`}));
nm('size',[[7,16,4],[1.5,32,8],[70,16,8]],(n,a,b)=>({
 q:`<p>A model has ${n} billion weights with ${a} bits each. How many gigabytes does it save to store all of them with ${b} bits? Take a gigabyte as a billion bytes.</p>`,a:n*(a-b)/8,
 w:[[n*b/8,'That is the new size. The question asks for the saving.'],[n*(a-b),'These are gigabits. A byte has 8 bits.']],
 h:'Size before minus size after. Eight bits are one byte.',s:`<p>Before: $${r(n)}\\times${a}/8=${r(n*a/8)}$ gigabytes. After: $${r(n)}\\times${b}/8=${r(n*b/8)}$. Saved: ${r(n*(a-b)/8)}. In practice some parts keep more bits, so the saving is a little smaller.</p>`}));
mc('gpu','A graphics card gets one request at a time and is busy for only 20 per cent of its possibilities. What is the best first step?',[
 ['Send several requests together',1,'Right. They share the fixed cost of a call.'],
 ['Buy a second card',0,'Then two cards would be bored.'],
 ['Move the model to a slower machine and leave the rest',0,'Perhaps later, if the load is really so small. First use what is there.'],
 ['Train the model for longer',0,'That changes nothing about its use.']],
 'What happens between two single requests?','A card calculates many rows at once almost as quickly as one. A short wait for a group fills it.');
nm('little',[[600,120],[2000,80],[50,25]],(l,x)=>({
 q:`<p>A service finishes ${x} requests a second. On average ${l} requests are waiting or being processed. How many seconds does a request stay in the system on average?</p>`,a:l/x,
 w:[[x/l,'Turn the fraction round.'],[l*x,'Divide, do not multiply.']],
 h:'Little\'s law: number inside divided by the rate.',s:`<p>$${l}/${x}=${r(l/x)}$ seconds. If twice as many are inside and the rate stays the same, it becomes ${r(2*l/x)}.</p>`}));
nm('volume',[[500,1.5,1],[2000,1,.1],[100,4,.5]],(q,k,s)=>({
 q:`<p>A service gets ${q} requests a second and writes ${r(k)} kilobytes for each logged request. It logs ${r(s*100)} per cent of the requests. How many gigabytes is that per day? Take a gigabyte as a million kilobytes.</p>`,a:q*k*86400*s/1e6,tol:.06,
 w:[[q*k*86400/1e6===q*k*86400*s/1e6?q*k*3600/1e6:q*k*86400/1e6,s===1?'That is one hour.':'Only a part of the requests is logged.'],[q*k*s/1e6,'That is one second. A day has 86400.']],
 h:'Requests per second, times size, times 86400 seconds, times the logged share.',s:`<p>$${q}\\times${r(k)}\\times86400\\times${r(s)}/10^6\\approx${r(q*k*86400*s/1e6,2)}$ gigabytes a day.</p>`}));
mc('pii','Which line may stand in the log of a hospital service?',[
 ['<code>{"event":"prediction","trace_id":"9c1e","model_version":"4","latency_ms":38}</code>',1,'Right. It helps to find errors and says nothing about a person.'],
 ['<code>{"event":"prediction","patient":"Anna Berger","result":"diabetes"}</code>',0,'A name and a diagnosis in a log are a serious breach.'],
 ['<code>{"event":"login","user":"dr.klein","password":"sommer24"}</code>',0,'Exactly this kind of thing happened to Twitter.'],
 ['<code>{"event":"prediction","input":"complete patient file …"}</code>',0,'Complete inputs belong into a protected system.']],
 'Which line could you show to a stranger?','A trace number leads authorised people to the case. The log itself contains no person.');
mc('first','An interviewer asks: "How would you make this model faster?" Which answer is strongest?',[
 ['"First I measure where the time goes. If it is the model: a better runtime, 8-bit weights, groups. After each step I check accuracy and latency."',1,'Right. It measures, has an order and controls the quality.'],
 ['"I would rent a larger graphics card."',0,'Perhaps the model is not the slow part at all.'],
 ['"I would remove half of the layers."',0,'Without measuring, and without checking the accuracy?'],
 ['"I would rewrite everything in another language."',0,'That is the most expensive step, and its gain is unknown.']],
 'Which answer begins with a question to the system?','A strong answer names the measurement first, then cheap steps before expensive ones, and a check of the quality after each.');
};
