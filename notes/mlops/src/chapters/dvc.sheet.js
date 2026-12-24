const mem={
 why:'Same code, new data, new model. So give the data a version.',
 pointer:'Git keeps the label, the bucket keeps the box.',
 dedup:'Same content, same hash, stored once.',
 push:'Two pushes: dvc push for the data, git push for the pointer.',
 back:'Two steps back: git checkout, then dvc checkout.',
 repro:'Same hash in, step skipped.',
 gc:'Clean up only if all branches and tags are kept.',
 cases:'A copy counts only after you have restored it.'};
module.exports={mem,
sheet:[['The idea',[
 ['What a model depends on','any training run','\\text{model}=\\text{code}+\\text{data}+\\text{settings}','why','worse'],
 ['Pointer','what goes into Git','\\text{.dvc}=\\text{hash}+\\text{size}+\\text{path}','pointer','file'],
 ['Storage by content','cost of a new version','\\text{new storage}=\\text{files with a new hash}','dedup','cache']]],
 ['Daily use',[
 ['Save a version','data has changed','\\text{dvc add}\\to\\text{git commit}\\to\\text{both pushes}','push','commands'],
 ['Go back','reproduce or roll back','\\text{git checkout v1}\\to\\text{dvc checkout}','back','two'],
 ['Run a pipeline','some inputs changed','\\text{dvc repro}:\\ \\text{hash in}=\\text{old}\\Rightarrow\\text{skip}','repro','repro']]],
 ['Care',[
 ['Clean up','storage is expensive','\\text{dvc gc}\\ \\text{with all branches and tags}','gc','gc'],
 ['Test the copy','before you need it','\\text{fresh clone}\\to\\text{dvc pull}','cases','gitlab']]]],
mistakes:['Pushing to GitHub and forgetting dvc push.','Checking out an old commit and training on the new data.','Editing tracked data without running dvc add, so that the pointer is out of date.','Tracking one huge CSV that grows a little every day.','Running dvc gc on shared storage from one branch.'],
map:['DVC',[
 ['l','Why','why',[['reproduce, trace, go back','worse'],['Git is not for big files','git']]],
 ['l','How it works','pointer',[['pointer in Git','file'],['hash as version','hash'],['cache and remote','cache']]],
 ['l','Sharing','places',[['two pushes','commands'],['the forgotten push','forgot']]],
 ['r','Going back','back',[['two steps back','two'],['models too','models']]],
 ['r','Pipelines','pipeline',[['stages in dvc.yaml','yaml'],['run only what changed','repro']]],
 ['r','Limits and cases','limits',[['big tables','big'],['careful with gc','gc'],['delete the models too','everalbum'],['interview answers','asked']]]]]};
