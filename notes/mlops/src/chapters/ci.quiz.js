module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const pre=(t)=>`<pre><code>${t}</code></pre>`;

group('Compute');
num('Average waiting time','fast',[[2,.25,30],[1,.4,20],[5,.2,60]],(a,p,b)=>({
 q:`<p>A quick check takes ${a} ${a===1?'minute':'minutes'} and fails with a chance of ${r(p*100)} per cent. Only if it passes, a training of ${b} minutes follows. How many minutes does a run take on average?</p>`,a:a+(1-p)*b,
 w:[[a+b,'That is the time of a run that passes the quick check.'],[a+p*b,'The training runs when the check passes, not when it fails.'],[(1-p)*(a+b),'The quick check always runs, so its time counts in full.']],
 h:'The quick check always runs. How often does the training run?',s:`<p>$${a}+(1-${r(p)})\\times${b}=${a}+${r((1-p)*b)}=${r(a+(1-p)*b)}$ minutes. In the other order every run would need at least ${b} minutes.</p>`}));
num('A model on the edge','gate',[[.9,3],[.85,4],[.95,5]],(p,k)=>({
 q:`<p>A sanity test asks a model for ${k} examples, and all ${k} answers must be right. The model is right in ${r(p*100)} per cent of such cases, independently. What is the chance that this good model fails the test? Give a number between 0 and 1.</p>`,a:1-Math.pow(p,k),
 w:[[Math.pow(p,k),'That is the chance to pass.'],[1-p,'That is the chance of one wrong answer when only one example is asked.'],[k*(1-p),'That counts cases with several wrong answers more than once.']],
 h:'When does it pass?',s:`<p>It passes when all ${k} answers are right: $${r(p)}^{${k}}\\approx${r(Math.pow(p,k))}$. So it fails with a chance of about ${r(1-Math.pow(p,k))}. Choose really clear examples for this test, on which a good model is practically never wrong.</p>`}));

group('Understand');
multiq('The aim','idea','What are the benefits of continuous integration?',[
 ['Problems show up soon after the change that caused them',1],['Fewer and smaller merge conflicts',1],['Code reviews become unnecessary',0],['Models never need new training',0]],
 'What happens when changes are small and frequent?','Small changes that are merged often collide less, and a failure points at a few lines. People still review, and models still age.');
mcq('Run on push and on pull requests','events','Which lines start a workflow for every push and every pull request?',[
 ['<code>on: [push, pull_request]</code>',1,'Right. The list names both events.'],
 ['<code>jobs: [push, pull_request]</code>',0,'Jobs describe what is done, not when.'],
 ['<code>runs-on: push</code>',0,'That line chooses the machine.'],
 ['<code>needs: [push, pull_request]</code>',0,'That makes a job wait for other jobs.']],
 'Which word describes the event?','The key on holds the events. Jobs, runs-on and needs describe the work, the machine and the order.');
mcq('Two pushes in a row','fast','You push twice within a minute. The first run is now useless, but it still occupies a machine. What helps?',[
 ['A concurrency group that cancels the older run',1,'Right. Only the newest commit is tested.'],
 ['A longer time limit',0,'Then the useless run lives even longer.'],
 ['A second copy of the workflow file',0,'Then four runs start instead of two.'],
 ['The keyword needs',0,'That orders jobs within one run.']],
 'You want one run per branch.','With concurrency and cancel-in-progress, a new run of the same group stops the previous one.');
mcq('Only when training code changes','events','A workflow should start only when files in the folder src change. What do you use?',[
 ['A <code>paths</code> filter below the event',1,'Right. Other changes do not start it.'],
 ['A secret with the folder name',0,'Secrets hold keys and passwords.'],
 ['The cache action',0,'It keeps files between runs and decides nothing.'],
 ['A test that fails when src is unchanged',0,'Then the run has started already, and it reports a false failure.']],
 'Where do you say when something runs?','The filter belongs to the event, for example push with paths set to src/**.');
multiq('A test that fails now and then','flaky','A test fails in about 5 per cent of the runs, without any change. What are good reactions?',[
 ['Find the source of chance, for example a missing seed or a network call',1],['Move it into a separate job with a few retries until it is repaired',1],['Delete all tests that ever failed',0],['Tell the team to ignore red results',0]],
 'What must people be able to trust?','A red result has to mean something. Repair the cause, and until then keep the test from blocking everybody.');
mcq('Reading a key','secrets','A step needs a password. Where should it be?',[
 ['In the secrets of the repository, passed to this one step',1,'Right. It is not in the code, and GitHub hides it in the log.'],
 ['In the workflow file, because only the team reads it',0,'It would be in the history for everyone who ever gets access.'],
 ['In the README',0,'That is the most visible place of all.'],
 ['In the name of the branch',0,'Names of branches are public in the project.']],
 'Who can read the repository?','Secrets are stored encrypted outside the code. Give them only to the step that needs them.');
mcq('Which test?','three','A new model has a higher average accuracy than the old one, but it is clearly worse for older customers. Which test finds this?',[
 ['A regression test that compares both models for each group',1,'Right. The average hides the loss.'],
 ['A test of the column types',0,'The data can be perfectly in order.'],
 ['A unit test of the cleaning function',0,'The code does what it should.'],
 ['A limit for the average accuracy',0,'The average has even improved.']],
 'Compared with what, and for whom?','Compare the new model with the live one, in total and for each important group.');
mcq('A tick is not enough','cml','All checks are green. Why is a report with numbers in the pull request still useful?',[
 ['A reviewer sees how far the values are from the limits and from the live model',1,'Right. Green only says that a limit was met.'],
 ['Without a report GitHub does not allow a merge',0,'A report is optional.'],
 ['The report repeats the training',0,'It only shows results.'],
 ['It replaces the tests',0,'Tests decide, the report explains.']],
 'What does a green tick hide?','Accuracy may have dropped from 97 to 91 per cent while the limit is 90. The tick is green in both cases.');

group('Real situations');
multiq('A colleague\'s first workflow','review','A company wants to go live with a classifier for documents. The code is on GitHub with the free plan. One million labelled documents lie on a company server. A colleague proposes this workflow:'+pre(`on: [push]
jobs:
  train_and_report:
    runs-on: ubuntu-latest
    steps:
      - uses: iterative/setup-cml@v2
      - uses: actions/checkout@v4
      - run: python train.py     # fine-tunes BERT
      - run: cat metrics.txt >> report.md`)+'What are problems?',[
 ['CML has no token, so it cannot write a comment',1],['The hosted machine is too small for this training',1],['Every push on every branch starts a full training',1],['Nothing is tested',1],['The company server runs another version of Linux than the runner',0],['A workflow with on: [push] never starts on feature branches',0]],
 'Follow data, computing power, rights and the result.','Besides these four, the data never reaches the runner, because no step pulls it, and the report is never sent. The operating system of the company server plays no role. Without a filter, push fires on every branch.');
mcq('The perfect score','flaky','A pipeline reports an accuracy of 1.0 on the test set after somebody enlarged the data. What do you check first?',[
 ['Whether test rows are copies or near copies of training rows',1,'Right. Then the test asks what the model has already seen.'],
 ['Whether the limit can be raised to 1.0',0,'First find out whether the number is true.'],
 ['Whether the runner is fast enough',0,'Speed does not change the score.'],
 ['Nothing, the goal is reached',0,'A perfect score on real data is a reason for doubt.']],
 'Where could the answers be known already?','If copies are made before the split, relatives of a training row land in the test set. Split first, then enlarge only the training part.');
mcq('Tests that always pass','pytest','A team has 40 tests, and in two years none has ever failed. What is a good next step?',[
 ['Put in a broken file and a bad model on purpose and see whether the tests notice',1,'Right. Now you know whether they protect you.'],
 ['Delete them, because they are useless',0,'You do not know that yet.'],
 ['Add 40 more of the same kind',0,'More of the same would tell you nothing new.'],
 ['Lower the limits',0,'Then they would find even less.']],
 'How do you test a test?','A test is worth something if it fails when it should. Try it with an error that you made yourself.');
mcq('The model file that did not load','crowdstrike','All tests pass, but the live service crashes at the start. The model was saved with another version of the library. Which extra check would have caught this?',[
 ['Start the real serving image, load the model and send one request',1,'Right. It tests exactly what goes live.'],
 ['A higher limit for accuracy',0,'The accuracy was fine.'],
 ['More training data',0,'The file could still not be loaded.'],
 ['A check of the code style',0,'Style does not show a difference between versions.']],
 'What was different between the test and the live system?','Test the thing that you ship, in the environment in which it runs. One request against the finished image is a cheap test with a large effect.');

// ---- in the text
mc('why','A change makes a model worse, but the program runs without an error. How does the team learn about it?',[
 ['Only if a test measures the quality and compares it with a limit or with the old model',1,'Right. The failure is silent, so you have to measure it.'],
 ['The program stops with an error',0,'A bad model answers just like a good one.'],
 ['Git reports it at the merge',0,'Git compares lines of text, not predictions.'],
 ['The runner refuses the file',0,'A runner executes what you tell it.']],
 'Does a wrong prediction look different from a right one?','Ordinary tests ask whether the code works. For a model you also need a test of its answers.');
nm('gate',[[200,181,.9],[50,44,.9],[1000,897,.9]],(n,k,g)=>({
 q:`<p>A model gives ${k} right answers on ${n} test examples. The limit is ${g*100} per cent. How many percentage points is the model above (positive) or below (negative) the limit?</p>`,a:(k/n-g)*100,
 w:[[k/n*100,'That is the accuracy. Now subtract the limit.'],[(g-k/n)*100,'Check the sign. Above the limit is positive.'],[k-g*n,'That is the number of answers, not percentage points.']],
 h:'Accuracy first, then the difference.',s:`<p>Accuracy: $${k}/${n}=${r(k/n)}$, so ${r(k/n*100)} per cent. The difference is ${r((k/n-g)*100)} points. One answer more or less moves the score by ${r(100/n)} points, so ${Math.abs((k/n-g)*n)<=3?`only ${r(Math.abs(k-g*n))} ${Math.abs(k-g*n)===1?'answer decides':'answers decide'} here`:'the result is not close'}.</p>`}));
mc('report','A workflow writes the metrics into report.md, and the job is green. But no comment appears in the pull request. What is the most likely reason?',[
 ['No step sends the file with cml comment create, or the token is missing',1,'Right. The file was deleted together with the machine.'],
 ['The metrics are too good',0,'CML does not judge numbers.'],
 ['Comments appear only after the merge',0,'They are meant to help before the merge.'],
 ['The report must be a PDF',0,'A simple Markdown file is right.']],
 'What happens to files on the runner?','The runner is thrown away after the job. A report has to leave it, as a comment or as a stored artifact, and that needs a token with the right to write.');
nm('minutes',[[12,15,20],[8,30,10],[25,6,22]],(m,k,d)=>({
 q:`<p>A run takes ${m} minutes on the standard Linux machine. A team pushes ${k} times a day on ${d} working days a month. The plan contains 2000 free minutes. How many minutes must be paid for?</p>`,a:Math.max(0,m*k*d-2000),
 w:[[m*k*d,'Subtract the free minutes.'],[m*k,'That is one day.']],
 h:'Minutes times runs times days, minus the free ones.',s:`<p>$${m}\\times${k}\\times${d}=${m*k*d}$ minutes, minus 2000 leaves ${m*k*d-2000}. Caching packages, filters for paths and the cancelling of outdated runs bring this number down.</p>`}));
mc('pin','Which line protects best against an action whose author is hacked tomorrow?',[
 ['<code>uses: some/action@</code> followed by the full commit hash',1,'Right. This hash always means the same code.'],
 ['<code>uses: some/action@main</code>',0,'That always takes the newest code, also the bad one.'],
 ['<code>uses: some/action@v4</code>',0,'A tag can be moved to another commit. Exactly this happened.'],
 ['<code>uses: some/action@latest</code>',0,'A name like this can point to anything.']],
 'Which of these names cannot be moved?','Branches and tags are movable labels. A commit hash is calculated from the content.');
mc('first','An interviewer asks: "What does your CI pipeline check for a model?" Which answer is strongest?',[
 ['"Data rules, unit tests, a quality limit on a fixed test set and a comparison with the live model. I also tried it with a bad model to see it fail."',1,'Right. It covers every part and shows that the gate works.'],
 ['"It runs the notebook and looks whether an error appears."',0,'A bad model causes no error.'],
 ['"It trains the model again on every commit."',0,'Training is not a check, and it is slow and expensive.'],
 ['"It checks that the accuracy is high."',0,'High on which data, and compared with what?']],
 'Which answer would convince you that the tests really work?','The strong answer names data, code and quality, and it proves the gate with a model that had to fail.');
};
