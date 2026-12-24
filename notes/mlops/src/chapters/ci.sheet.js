const mem={
 idea:'Small changes, tested by a machine, before they are merged.',
 three:'Test the data, the code and the model.',
 gate:'A limit on a small test set is partly a lottery.',
 parts:'An event starts jobs, a job runs steps on an empty machine.',
 fast:'Quick checks first, training last.',
 cml:'A report that is not sent has never been written.',
 runner:'Hosted machines are for tests, not for heavy training.',
 cases:'Test the real thing, release in steps, pin what you borrow.'};
module.exports={mem,
sheet:[['The idea',[
 ['Continuous integration','every change','\\text{change}\\to\\text{tests}\\to\\text{report}\\to\\text{merge}','idea','idea'],
 ['What to test','before a merge','\\text{data},\\ \\text{code},\\ \\text{quality},\\ \\text{regression},\\ \\text{easy cases}','three','three'],
 ['A quality gate','a model must be good enough','\\text{accuracy}\\ge0.90\\ \\text{on a large, fixed test set}','gate','gate']]],
 ['The machinery',[
 ['GitHub Actions','code lies on GitHub','\\text{event}\\to\\text{job}\\to\\text{steps}','parts','parts'],
 ['Order of checks','slow feedback','\\text{small}\\ \\frac{\\text{minutes}}{\\text{chance to fail}}\\ \\text{first}','fast','fast'],
 ['CML report','a reviewer has to decide','\\text{metrics}\\to\\text{report.md}\\to\\text{comment}','cml','cml'],
 ['Runner','choosing a machine','\\text{tests: hosted}\\quad\\text{graphics card: self-hosted}','runner','hosted']]],
 ['Safety',[
 ['Foreign actions','you use the work of others','\\text{full commit hash},\\ \\text{small rights}','cases','tj']]]],
mistakes:['Forgetting that the runner starts without code and data.','Training the full model on every push.','Writing a report without sending it.','Pressing "run again" on a test that fails by chance.','Deploying in a job that does not wait for the tests.','Trusting tests that have never failed.'],
map:['Continuous integration',[
 ['l','Why','why',[['models fail silently','ml'],['integration, delivery, training','names']]],
 ['l','What to test','tests',[['data, code, model','three'],['limits and chance','gate'],['flaky tests','flaky']]],
 ['l','GitHub Actions','actions',[['event, job, step','parts'],['triggers','events'],['fail fast','fast']]],
 ['r','Reports','report',[['CML comment','cml'],['secrets','secrets'],['Git, DVC, CML','glue']]],
 ['r','Runners','runners',[['hosted','hosted'],['your own','self']]],
 ['r','Real cases','cases',[['CrowdStrike','crowdstrike'],['a stolen action','tj'],['interview answers','asked']]]]]};
