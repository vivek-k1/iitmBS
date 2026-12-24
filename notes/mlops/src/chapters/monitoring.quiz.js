module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{

group('Compute');
num('A page with many parts','fanout',[[.01,50],[.02,30],[.001,200]],(p,n)=>({
 q:`<p>A page needs ${n} answers from different servers. Each is slow with a chance of ${r(p*100)} per cent, independently. What is the chance that at least one is slow? Give a number between 0 and 1.</p>`,a:1-Math.pow(1-p,n),
 w:[[p*n,'That counts pages with several slow answers more than once.'],[Math.pow(1-p,n),'That is the chance that all are quick.'],[p,'That is a single server.']],
 h:'First the chance that all answers are quick.',s:`<p>All quick: $${r(1-p)}^{${n}}\\approx${r(Math.pow(1-p,n))}$. At least one slow: about ${r(1-Math.pow(1-p,n))}. A rare event for each server is a common one for the page.</p>`}));
num('Reading a histogram','types',[[[120,180,195,200],[.1,.25,.5,1]],[[40,90,98,100],[.05,.1,.5,1]],[[300,460,490,500],[.1,.2,.5,2]]],(c,b)=>{const N=c[3];return{
 q:`<p>A histogram shows how many requests took at most so long: ${b.map((x,i)=>`${r(x)} s: ${c[i]}`).join(', ')}. How many requests took longer than ${r(b[1])} seconds?</p>`,a:N-c[1],
 w:[[c[2]-c[1],'These lie in the next drawer. There are slower ones, too.'],[c[1],'These took at most that long.']],
 h:'The numbers include all quicker requests.',s:`<p>Of ${N} requests, ${c[1]} took at most ${r(b[1])} seconds. The remaining $${N}-${c[1]}=${N-c[1]}$ took longer, which is ${r((N-c[1])/N*100)} per cent. So the 95th percentile lies ${(N-c[1])/N>.05?'above':'at or below'} ${r(b[1])} seconds.</p>`}});

group('Understand');
mcq('Pull or push?','pull','How does Prometheus normally get its numbers?',[
 ['It visits the address /metrics of each service at regular intervals',1,'Right. It pulls.'],
 ['Each service sends an e-mail every hour',0,'That would be neither quick nor countable.'],
 ['It reads the source code',0,'The code does not contain the measured values.'],
 ['It asks Grafana',0,'It is the other way round: Grafana asks Prometheus.']],
 'Who starts the conversation?','Prometheus scrapes. Only short jobs push, through the Pushgateway.');
mcq('Which kind?','types','You want to know how many requests are being processed at this moment. Which kind of metric do you use?',[
 ['A gauge',1,'Right. The number goes up and down.'],
 ['A counter',0,'It can only grow.'],
 ['A histogram',0,'It sorts many values into drawers.'],
 ['A trace',0,'That follows a single request.']],
 'Can the value fall?','Requests in progress rise and fall. A counter would fit for "requests since the start".');
mcq('Averages of percentiles','types','Server A has a 95th percentile of 100 milliseconds, server B of 900. What is the 95th percentile of all requests together?',[
 ['You cannot tell from these two numbers',1,'Right. It depends on how many requests each server had and how they are distributed.'],
 ['500 milliseconds, the average',0,'Percentiles cannot be averaged.'],
 ['1000 milliseconds, the sum',0,'Nobody waited for both servers.'],
 ['100 milliseconds, the smaller one',0,'Then the slow server would have no influence.']],
 'What if server B had only three requests?','Add the drawers of both histograms, and compute the percentile from the sum.');
multiq('Observability data','which','Which three kinds of data together make a system observable?',[
 ['Metrics',1],['Logs',1],['Traces',1],['The office calendar',0],['The training data',0]],
 'Numbers, events, ways.','Metrics show how much and since when, logs what happened, traces where the time went. A shared trace number connects them.');
mcq('Why OpenTelemetry?','otel','Your team may change its monitoring provider next year. Why do you use OpenTelemetry in the code?',[
 ['It is an open standard, so only the receiver of the data changes',1,'Right. The code stays as it is.'],
 ['It is a faster database',0,'It stores nothing for the long term. It creates and sends the data.'],
 ['It replaces logging by tests',0,'It has nothing to do with tests.'],
 ['It is required by Python',0,'It exists for many languages, and none requires it.']],
 'Which part would you have to rewrite otherwise?','The libraries in the code produce standard data. A collector passes them to whichever tool you use.');
mcq('Ready or alive?','four','The service process runs, but the model of 20 gigabytes is still loading. What should <code>/health</code> and <code>/ready</code> say?',[
 ['Health: yes. Ready: no',1,'Right. It lives, but it cannot answer yet.'],
 ['Health: no. Ready: no',0,'Then it would be restarted, and the loading would begin again.'],
 ['Health: yes. Ready: yes',0,'Then users would get errors.'],
 ['Health: no. Ready: yes',0,'Something that is dead cannot be ready.']],
 'Would a restart help?','Two separate answers let the platform do the right thing: wait, and send no requests yet.');
multiq('Good alarms','rules','Which alarms are useful?',[
 ['More than 5 per cent of requests fail for 5 minutes',1],['No successful backup in the last 26 hours',1],['CPU was at 85 per cent for ten seconds',0],['A new user has registered',0]],
 'Does somebody have to do something?','The first two need action. A short peak of the CPU hurts nobody, and new users belong on a dashboard.');

group('Real situations');
mcq('A bank with plain servers','which','A bank runs its models on ordinary Linux servers in a closed network, without Kubernetes. Prometheus already runs on all of them and delivers CPU and graphics card use. The team wants to understand failures of the model service. What is the smallest useful addition?',[
 ['Logs of the servers that run the models, and traces across the servers',1,'Right. These two kinds of evidence are missing.'],
 ['Metrics of Kubernetes',0,'There is no Kubernetes here.'],
 ['Requests per IP address and the logs of the kernel',0,'The network is closed, and the kernel is not the question.'],
 ['A second Prometheus for CPU use',0,'These numbers exist already.']],
 'Which of the three kinds of evidence exist already?','Metrics are there. Logs tell what happened in the service, traces tell where a request spent its time.');
mcq('Many 422','scenarios','At 10:05 the share of answers with code 422 jumps from 1 to 60 per cent. Your service was not changed. What is the most likely cause?',[
 ['A caller has changed the format of its data',1,'Right. The log shows which field is refused and who sends it.'],
 ['The model has drifted',0,'A drifted model still answers with 200.'],
 ['The server has too little memory',0,'That would give 5xx or a restart.'],
 ['Prometheus is counting wrongly',0,'Possible, but first look at the simplest explanation.']],
 'Which side makes the mistake with a code that begins with 4?','A 422 means that the input does not fit the description. A sudden jump without a release on your side points to a release somewhere else.');
mcq('All lights are green','silent','A fraud model answers quickly and without errors. Since Monday it has marked no payment as fraud. Before, it was 0.8 per cent. What do you do?',[
 ['Treat it as a failure, look at the inputs and at what changed on Monday',1,'Right. Zero is not a good sign here.'],
 ['Celebrate, the fraud has stopped',0,'Fraud does not stop from one day to the next.'],
 ['Nothing, the error rate is zero',0,'The error rate of the service says nothing about the predictions.'],
 ['Lower the alarm limit for CPU',0,'The CPU has nothing to do with it.']],
 'Which number would have rung an alarm?','Watch the share of each class. A feature that has been empty since Monday is a typical cause.');
mcq('The slow part','trace','A request takes 900 milliseconds. The trace shows: login 20, features 80, waiting in the queue 700, model 100. What helps?',[
 ['More copies of the service or fewer requests at the same time',1,'Right. The time is lost before the work begins.'],
 ['A model that is twice as fast',0,'It would save at most 50 milliseconds of its own time. It would shorten the queue somewhat, but the cause is too few workers.'],
 ['A faster login',0,'There are only 20 milliseconds to gain.'],
 ['Storing the features on a faster disk',0,'There are at most 80 milliseconds to gain.']],
 'Where is most of the time?','Waiting is a sign that all workers are busy. More capacity shortens the queue.');

// ---- in the text
mc('pillars','The latency has doubled. You find out that one database question has been slow since the last release. You go back to the old version. Which pillar is each step?',[
 ['Monitoring, observability, response',1,'Right. Detect, understand, act.'],
 ['Observability, response, monitoring',0,'The first step only notices that something is wrong.'],
 ['Response, monitoring, observability',0,'Acting comes last.'],
 ['All three are monitoring',0,'Finding the cause and repairing are more than detecting.']],
 'Which step is the light on the dashboard?','The number that doubled is monitoring. Finding the database question is observability. Going back is the response.');
nm('mean',[[95,.1,5,2],[98,.2,2,5],[90,.05,10,1]],(a,x,b,y)=>({
 q:`<p>${a} requests take ${r(x)} seconds each, and ${b} take ${y} ${y===1?'second':'seconds'}. What is the mean time in seconds?</p>`,a:(a*x+b*y)/(a+b),tol:.0006,
 w:[[(x+y)/2,'The two groups are not equally large.'],[x,'That is the median.']],
 h:'Total time divided by the number of requests.',s:`<p>$(${a}\\times${r(x)}+${b}\\times${y})/${a+b}=${r((a*x+b*y)/(a+b),4)}$ seconds. No request took this long. The median is ${r(x)}, and the 99th percentile is ${y}.</p>`}));
nm('rate',[[12000,15000,300],[500,2300,60],[88000,91000,600]],(a,b,t)=>({
 q:`<p>The counter for requests shows ${a}, and ${t} seconds later ${b}. How many requests a second is that on average?</p>`,a:(b-a)/t,
 w:[[b/t,'Subtract the first value. The counter has been running since the start of the service.'],[b-a,'Divide by the time.']],
 h:'Growth divided by time.',s:`<p>$(${b}-${a})/${t}=${r((b-a)/t)}$. If a service restarts, its counter begins at zero again. The function rate recognises such a jump.</p>`}));
mc('trace','Why should each log line contain the trace number?',[
 ['So that you can find all messages of one slow request in all services',1,'Right. The number connects the evidence.'],
 ['So that the log becomes shorter',0,'It becomes a little longer.'],
 ['So that customers can be recognised by it',0,'The number should not identify a person.'],
 ['Because Python requires it',0,'It is an agreement in the team.']],
 'How do you find ten lines among ten million?','You see a slow span, copy its trace number and search the logs for it.');
nm('budget',[[99.9,2000000],[99.5,400000],[99.99,30000000]],(g,n)=>({
 q:`<p>The goal is ${g} per cent successful requests in a month. The service gets ${n} requests a month. How many may fail?</p>`,a:n*(100-g)/100,tol:.6,
 w:[[n*g/100,'These must succeed.'],[n*(100-g),'Divide the percentage by 100.']],
 h:'What share is left?',s:`<p>$${n}\\times${r(1-g/100,4)}=${r(n*(100-g)/100)}$. If a bad release uses half of this in one evening, the team should be careful for the rest of the month.</p>`}));
mc('cloudflare','A service reads a new feature file every five minutes. One day the file is broken. Which behaviour is best?',[
 ['Check the file, refuse it, keep the last good one and ring an alarm',1,'Right. The users notice nothing, and the team knows.'],
 ['Stop the service, so that nobody gets a wrong answer',0,'For a protective filter in front of websites this stops everything.'],
 ['Read it anyway, because it comes from our own system',0,'Our own systems make mistakes too.'],
 ['Read it and write a line into the log',0,'Nobody reads the log at this moment.']],
 'What was still working five minutes ago?','The last good version is almost always better than none. This is called failing safely, and it needs an alarm so that somebody repairs the cause.');
mc('first','An interviewer asks: "How do you know that your model is working in production?" Which answer is strongest?',[
 ['"I watch the service, the inputs and outputs, and the accuracy as soon as the truth is known. I have alarms with clear actions and compare with the last version."',1,'Right. It covers all layers and says what follows.'],
 ['"Nobody has complained yet."',0,'Many users simply leave without a word.'],
 ['"The accuracy in the test was 95 per cent."',0,'That was before the release.'],
 ['"The server is running."',0,'A running server can give wrong answers all day.']],
 'Which answer would notice a silent failure?','A model can fail without a single error message. Only its data and results show that.');
};
