module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
const P=(N,a,b)=>{let q=1;for(let i=0;i<b;i++)q*=(N-a-i)/(N-i);return 1-q};

group('Compute');
num('Merge every day','short',[[.02,10],[.05,5],[.01,20]],(p,d)=>({
 q:`<p>If you merge every day, the chance of a conflict is ${r(p*100)} per cent each time, independent of the other days. What is the chance of at least one conflict in ${d} days? Give a number between 0 and 1.</p>`,a:1-Math.pow(1-p,d),
 w:[[p*d,'That is close, but it counts days with several conflicts more than once.'],[Math.pow(1-p,d),'That is the chance of no conflict at all.'],[Math.pow(p,d),'That is the chance of a conflict on every single day.']],
 h:'First find the chance that no day has a conflict.',s:`<p>No conflict on one day: $${r(1-p)}$. On all ${d} days: $${r(1-p)}^{${d}}\\approx${r(Math.pow(1-p,d))}$. At least one: $1-${r(Math.pow(1-p,d))}=${r(1-Math.pow(1-p,d))}$.</p>`}));

group('Understand');
multiq('True or not','commands','Which statements about Git are true?',[
 ['A pull request asks to merge one branch into another',1],['git pull brings remote changes of the current branch to your machine',1],['git checkout -b switches to a branch that already exists',0],['git commit sends your work to the server',0],['origin is the name of your first local branch',0]],
 'Think about what is local and what is remote.','checkout -b creates a branch and fails if the name exists. A commit stays local until you push. The name origin stands for the remote you cloned from.');
mcq('Edit after staging','four','You run git add on a file, edit it again, and run git commit. What does the commit contain?',[
 ['The version from the moment of git add',1,'Right. The second edit is still only in the working tree.'],
 ['The newest version in your editor',0,'A commit takes the staging area, not the folder.'],
 ['Both versions',0,'A commit holds one version of each file.'],
 ['Nothing, because Git reports an error',0,'Git commits without complaint. git status shows the difference.']],
 'From which place does a commit take the files?','A commit records what is staged. Run git add again if the later edit belongs into it.');
mcq('Take back a local commit','ways','You committed too early and have not pushed. You want to undo the commit and keep all changes staged. Which command?',[
 ['git reset --soft HEAD~1',1,'Right. The branch moves back by one, and the changes stay staged.'],
 ['git revert HEAD',0,'That adds a second commit. It is meant for shared commits.'],
 ['git reset --hard HEAD~1',0,'That also throws your changes away.'],
 ['git stash',0,'That puts changes aside that are not committed.']],
 'Soft or hard?','With --soft only the branch moves. Files and staging area stay as they are.');
multiq('When to stash','ways','When is git stash useful?',[
 ['You must switch branches, but your work is not ready to commit',1],['You want to put a half-finished try aside for an hour',1],['You want to share work with a colleague',0],['You want to keep a version for years',0]],
 'Does a stash leave your machine?','A stash is a private, temporary shelf. To share or to keep, use a branch and a commit.');
mcq('Delete a remote branch','steps','The branch feature/login is merged. How do you delete it on the server?',[
 ['git push origin --delete feature/login',1,'Right. Deleting on the server is a push as well.'],
 ['git branch -d feature/login',0,'That deletes only your local name.'],
 ['git rm feature/login',0,'That removes files, not branches.'],
 ['git checkout --delete feature/login',0,'This command does not exist.']],
 'Which command talks to the server?','git branch works locally. Changes on the server need git push.');
mcq('One side should win','what','You merge a branch. Where both sides conflict, your current branch should win, but all other changes should come in. What do you use?',[
 ['git merge -X ours BRANCH',1,'Right. It decides only the places in conflict.'],
 ['git merge -s ours BRANCH',0,'That ignores all changes of the other branch, even those without a conflict.'],
 ['git push --force',0,'That overwrites the server and joins nothing.'],
 ['git rebase --abort',0,'That cancels a rebase.']],
 'Only the conflicts, or everything?','The option -X ours is applied to each conflict. The strategy -s ours keeps your version completely and only records a merge.');
multiq('Turn a project into Git-flow','model','A team works directly on main. Everyone commits there, and nobody knows which commit is in production. What must change to follow Git-flow?',[
 ['Add a branch develop for the next release',1],['Build features on their own branches and merge them into develop by pull request',1],['Give every release on main a tag',1],['Allow direct work on main only as urgent hotfixes',1],['Push branches only after the pull request is approved',0]],
 'Can you open a pull request for a branch that is not on the server?','Main holds releases with tags, develop collects features, and hotfixes are the exception. A branch has to be pushed first, otherwise there is nothing to review.');
mcq('Large files','ml','A colleague wants to commit a model file of 800 megabytes. What do you advise?',[
 ['Track it with DVC or Git LFS and commit only the pointer',1,'Right. Git stays small, and the version is still fixed.'],
 ['Commit it and delete it later',0,'It stays in the history, and every clone downloads it.'],
 ['Compress it and commit it',0,'It is still large, and each new version adds the same again.'],
 ['Send it by e-mail',0,'Then no version belongs to the code.']],
 'What does a clone download?','A clone brings the whole history. Large files go to a separate storage, and a small pointer goes into Git.');
mcq('Same work, new hash','merge','After a rebase your commits have new hashes, although the changes are the same. Why?',[
 ['The hash also covers the parent commit, and that is now a different one',1,'Right. A new place in the history gives a new identity.'],
 ['Git chooses hashes at random',0,'The same content always gives the same hash.'],
 ['The files were changed by the rebase',0,'The changes are applied again. The new hash would come anyway.'],
 ['The author was replaced',0,'The author stays the same.']],
 'What is part of a commit besides the files?','A commit contains its content, message, author and parent. Rebasing gives it a new parent, so it is a new commit.');

group('Real situations');
mcq('Repair in production','model','Production runs v1.4 from main. Develop already has a half-finished v2. A serious bug appears in v1.4. What is the right way in Git-flow?',[
 ['Branch from main, repair, merge into main with the tag v1.4.1 and into develop',1,'Right. Only the repair goes live, and it survives the next release.'],
 ['Repair it on develop and release develop',0,'You would publish the half-finished v2.'],
 ['Edit the file directly on the server',0,'Then nobody can trace what is running.'],
 ['Wait for the release of v2',0,'The bug is serious now.']],
 'Which branch looks exactly like production?','A hotfix starts from main, because main is what runs. It returns to develop as well, or the bug comes back.');
mcq('Which code made this model?','need','A model in production was trained last spring. The run has a commit hash, but the person says: "I had a few changes that were not committed." What does this mean?',[
 ['The hash does not describe the code that was really used',1,'Right. The training cannot be repeated.'],
 ['Nothing, the hash contains uncommitted changes too',0,'A commit holds only what was committed.'],
 ['Git can restore the changes from the server',0,'They never reached any repository.'],
 ['The model is broken',0,'It may work well. You just cannot explain it.']],
 'What does a commit contain?','Let the training stop when git status is not clean. Then every recorded hash is true.');
multiq('Protect the main branch','steps','Which rules on GitHub keep bad changes out of main?',[
 ['No direct pushes to main',1],['A merge needs passed automatic checks',1],['A merge needs the approval of another person',1],['Everyone has administrator rights',0],['Branches must be older than two weeks',0]],
 'Which rules make people look before they merge?','Protection forces every change through checks and review. Old branches are a risk, not a protection.');

// ---- in the text
mc('push','You commit your work on Friday evening. On Monday a colleague says that she cannot see it. What is the reason?',[
 ['You did not push',1,'Right. The commit is only on your machine.'],
 ['She must clone the repository every day',0,'git pull is enough, but it can fetch only what is on the server.'],
 ['Commits appear after a review',0,'Reviews concern merging. A pushed branch is visible at once.'],
 ['The staging area is full',0,'It has no such limit.']],
 'Where is a commit after git commit?','The commit is in your local repository. git push sends it to the remote, and git pull brings it to her machine.');
mc('undo','A commit on main broke the data pipeline. It was pushed yesterday, and five colleagues have pulled it. How do you undo it?',[
 ['git revert on that commit, then push',1,'Right. Everyone gets the correction with the next pull.'],
 ['git reset --hard and a forced push',0,'Your colleagues still have the old commit, and their next push can bring it back.'],
 ['Delete the repository and upload it again',0,'You would lose the history.'],
 ['git stash',0,'That is for work that is not committed.']],
 'Is the commit private or shared?','A shared history is only extended. The revert commit cancels the change and leaves a trace of what happened.');
nm('conflict',[[50,5,4],[20,2,3],[100,10,8]],(N,a,b)=>({
 q:`<p>A project has ${N} functions. You change ${a} of them, and a colleague changes ${b} others at random, without knowing yours. What is the chance that at least one function was changed by both? Give a number between 0 and 1.</p>`.replace(' others at random',' at random'),a:P(N,a,b),
 w:[[1-P(N,a,b),'That is the chance that you do not collide.'],[a*b/N,'That is the expected number of common functions, not the chance.'],[a/N,'That would be right if your colleague changed only one function.']],
 h:'Go through the colleague\'s functions one after the other. How likely is it that each one misses yours?',s:`<p>All ${b} functions of the colleague must miss your ${a}. The chance is $${Array.from({length:Math.min(b,3)},(_,i)=>`\\frac{${N-a-i}}{${N-i}}`).join('\\cdot')}${b>3?'\\cdots':''}\\approx${r(1-P(N,a,b))}$. So the chance of a collision is about ${r(P(N,a,b))}.</p>`}));
mc('secret','You committed an access key by mistake and pushed it. What do you do first?',[
 ['Make the key invalid and create a new one',1,'Right. After that the copy in the history is harmless.'],
 ['Delete the file and commit again',0,'The key is still in the history, where anybody can find it.'],
 ['Make the repository private',0,'Clones and scanners may already have it.'],
 ['Rewrite the history first',0,'Useful later. While you do that, the key still works.']],
 'Which step stops a thief who already has the key?','Only a revoked key is safe. Checking the logs and cleaning the history come afterwards.');
mc('first','An interviewer asks: "How do you use Git in a machine learning project?" Which answer is strongest?',[
 ['"Short branches with reviewed pull requests, data and models as pointers, and the commit hash stored with every training run."',1,'Right. It covers the team, the large files and the way back from a model to its code.'],
 ['"I commit everything at the end of the week."',0,'One large commit is hard to review and hard to undo.'],
 ['"I keep a copy of each notebook with the date in its name."',0,'That is what Git replaces.'],
 ['"I use git add, git commit and git push."',0,'True, but it does not say how a team works or what is special about models.']],
 'Which answer says something about models?','The strong answer names a habit for people, one for large files and one for traceability.');
};
