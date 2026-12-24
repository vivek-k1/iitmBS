const mem={
 commit:'A commit is a photo of the whole project, with a name tag.',
 places:'Edit, choose, record, share.',
 undo:'Private: rewrite it. Shared: revert it.',
 merge:'Merge keeps history, squash shortens it, rebase rewrites it.',
 short:'Small and often beats big and late.',
 flow:'Main is live, develop is next, a hotfix goes to both.',
 trunk:'Good tests allow short branches straight into main.',
 pr:'Push, ask, check, review, merge, delete.',
 secret:'A key in Git is a stolen key. Revoke it first.'};
module.exports={mem,
sheet:[['One developer',[
 ['Commit','a version you can return to','\\text{hash}=f(\\text{files},\\text{message},\\text{parent})','commit','words'],
 ['Four places','every change','\\text{add}\\to\\text{commit}\\to\\text{push}','places','four'],
 ['Undo','a mistake was committed','\\text{local: reset --soft}\\quad\\text{shared: revert}','undo','ways']]],
 ['A team',[
 ['Join branches','work is finished','\\text{merge},\\ \\text{squash},\\ \\text{rebase}','merge','merge'],
 ['Avoid conflicts','several people, one project','\\text{conflict chance grows with branch age}','short','short'],
 ['Git-flow','planned releases','\\text{feature}\\to\\text{develop}\\to\\text{release}\\to\\text{main}','flow','model'],
 ['Trunk-based','many releases a day','\\text{short branch}\\to\\text{main}','trunk','trunk'],
 ['Pull request','before every merge','\\text{push}\\to\\text{checks}\\to\\text{review}\\to\\text{merge}','pr','steps']]],
 ['Safety',[
 ['A leaked key','a secret was pushed','\\text{revoke}\\to\\text{check logs}\\to\\text{clean history}','secret','leaked']]]],
mistakes:['Believing that a commit is already on the server.','Rebasing or resetting a branch that others use.','Leaving a branch open for weeks.','Repairing production from develop.','Deleting a file with a key and thinking the key is gone.','Training with changes that are not committed.'],
map:['Git',[
 ['l','Why','why',[['commit, branch, merge','words'],['data stays outside','ml']]],
 ['l','A change','areas',[['four places','four'],['daily commands','commands'],['undo','ways']]],
 ['l','Branches','branches',[['merge or rebase','merge'],['conflicts','what'],['merge often','short']]],
 ['r','Rules for teams','flow',[['Git-flow','model'],['trunk-based','trunk']]],
 ['r','Pull requests','pr',[['six steps','steps'],['notebooks','notebooks']]],
 ['r','Real cases','cases',[['Toyota and Uber keys','toyota'],['what to do first','leaked'],['interview answers','asked']]]]]};
