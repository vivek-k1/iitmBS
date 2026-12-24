module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
group('Compute');
num('A growing CSV','cache',[[4,10],[2,30],[1.5,20]],(g,n)=>({
 q:`<p>A CSV file has ${r(g)} gigabytes. Every day a few rows are appended and you run dvc add. How many gigabytes are in the remote after ${n} days, first version included as day 1? Ignore the small growth.</p>`,a:g*n,
 w:[[g,'That would be true if only the new rows were stored. DVC stores whole files.'],[g*(n+1),'The first version is already day 1.']],
 h:'Each version is a new file.',s:`<p>$${r(g)}\\times${n}=${r(g*n)}$ gigabytes. If you wrote one file per day into a folder instead, only the new file would be added each time.</p>`}));
num('A growing folder','cache',[[1000,2,50],[5000,1,200],[400,5,40]],(n,mb,k)=>({
 q:`<p>A folder with ${n} pictures of ${mb} megabytes each is tracked with DVC. You add ${k} pictures and run dvc add again. About how many megabytes of new data are stored?</p>`,a:k*mb,tol:.5,
 w:[[(n+k)*mb,'Unchanged pictures have the same hash and are not stored again.'],[k,'That is the number of pictures. Each has a size.']],
 h:'Which files have a hash that is not in the cache yet?',s:`<p>$${k}\\times${mb}=${k*mb}$ megabytes, plus a small list of names. The ${n} old pictures are already there under their hash.</p>`}));

group('Understand');
mcq('What is in a pointer','file','What does a .dvc file contain?',[
 ['The hash, the size and the path of the data',1,'Right. It names the data without holding it.'],
 ['A compressed copy of the data',0,'Then it would be large again. The data is in the cache and the remote.'],
 ['The code that made the data',0,'Code is in Git. The steps are in dvc.yaml.'],
 ['The password of the bucket',0,'Access data must never go into Git.']],
 'It is small enough for Git.','The pointer holds the md5 hash, the size and the path. With the hash, DVC finds the right file in the cache or the remote.');
mcq('Run a pipeline again','repro','Which command runs an experiment again exactly as described, and only the steps that need it?',[
 ['dvc repro',1,'Right. It compares hashes and skips what is unchanged.'],
 ['dvc push',0,'That uploads data.'],
 ['dvc add',0,'That tracks a file.'],
 ['git pull',0,'That fetches commits from the server.']],
 'It reads dvc.yaml and dvc.lock.','dvc repro follows dvc.yaml, compares the inputs with dvc.lock and runs the steps whose inputs changed.');
multiq('Working together','cache','What does DVC offer to a team?',[
 ['Shared storage in a bucket or on a server',1],['Pipelines described in dvc.yaml',1],['Identical files stored only once',1],['Training on graphics cards',0],['A search for the best hyperparameters while you sleep, without any other tool',0]],
 'DVC manages files and steps.','Remote storage, pipelines and storage by content are parts of DVC. It starts your training command, but it does not provide the hardware or choose the settings.');
multiq('Audit after a mistake','two','Corrupted data was committed last week. Which commands help you to investigate and go back?',[
 ['git revert on the commit with the wrong pointer',1],['dvc checkout to restore the matching data',1],['dvc dag to see which steps depend on the data',1],['dvc gc to free storage first',0]],
 'Which one deletes the evidence?','The pointer goes back with Git, the data follows with DVC, and the graph shows what was affected. Cleaning up could delete the version you need.');
mcq('A silent mixture','two','You run git checkout v1 and start training at once. What do you train on?',[
 ['The code of version 1 and the data of the version you had before',1,'Right. Git does not touch files that it ignores.'],
 ['Code and data of version 1',0,'The data changes only with dvc checkout.'],
 ['Nothing, because Git reports an error',0,'Git finds no problem. That is the trap.'],
 ['An empty folder',0,'The data file stays where it was.']],
 'What does .gitignore say about the data?','Git restores the pointer only. Run dvc checkout, or let the hook of dvc install do it.');
mcq('What to commit','repro','Which files of a DVC project belong into Git?',[
 ['dvc.yaml, dvc.lock, params.yaml and the .dvc files',1,'Right. Small text files that describe everything.'],
 ['The cache folder',0,'It holds the data. DVC ignores it in Git by itself.'],
 ['Only dvc.yaml',0,'Without dvc.lock you know the steps but not which versions gave the result.'],
 ['The data, but only the newest version',0,'Then old commits have no data.']],
 'Small and text, or large and binary?','The description of steps, the record of the last run, the settings and the pointers go into Git. Data and models go into the remote.');
mcq('Embeddings','embed','You switch your document search to a better embedding model. What must happen to the stored vectors?',[
 ['They are all computed again with the new model',1,'Right. Then the index gets a new version.'],
 ['Only new documents use the new model',0,'Then two kinds of vectors are compared that do not fit together.'],
 ['Nothing, vectors are independent of the model',0,'Each model has its own space of meaning.'],
 ['They are sorted again',0,'The order is not the problem. The numbers are.']],
 'Can you compare distances made by two different models?','Vectors of different models live in different spaces. Recompute all of them, build a new index and switch over once it is complete.');

group('Real situations');
mcq('Works on my machine','forgot','The automatic tests fail with "Checkout failed" when they pull the data. On your laptop everything works. What is the most likely reason?',[
 ['You did not run dvc push',1,'Right. Your laptop has the data in its cache, the bucket does not.'],
 ['The test machine needs more memory',0,'The message is about a missing file.'],
 ['The model is too large',0,'The pull fails before any model is involved.'],
 ['Git lost the commit',0,'The test machine did read the pointer, so the commit is there.']],
 'What does your laptop have that a fresh machine does not?','The pointer arrived through Git, but the data was never uploaded. Run dvc push and start the tests again.');
mcq('Storage is full','gc','The bucket is expensive, and somebody suggests dvc gc --workspace --cloud. What do you answer?',[
 ['It would delete data that other branches and tags still need',1,'Right. It keeps only what the current folder uses.'],
 ['It is safe, because Git keeps the history',0,'Git keeps the pointers. The files behind them would be gone.'],
 ['It only compresses the data',0,'It deletes.'],
 ['It affects only your laptop',0,'The option --cloud reaches the shared remote.']],
 'What does "workspace" mean for the other branches?','After this command old commits point to nothing. Keep all branches and tags, or move old versions to cheaper storage.');
multiq('After the regulator\'s order','everalbum','Which records would let you find every model that was trained on a certain data source?',[
 ['The data hash stored with every training run',1],['The source recorded for each data version',1],['A registry that links each model version to its run',1],['The accuracy of each model',0],['The number of parameters of each model',0]],
 'Follow the chain from the source to the model.','Source to data version, data version to run, run to model version. If one link is missing, the chain breaks there.');

// ---- in the text
mc('dedup','You track a folder with 1000 files. Then you rename one file without changing its content. What does DVC have to store?',[
 ['Only a new list of names',1,'Right. The content has the same hash, so it is already there.'],
 ['The renamed file again',0,'Its content and its hash did not change.'],
 ['All 1000 files again',0,'Storage is by content, so nothing is repeated.'],
 ['Nothing at all',0,'The name changed, and names are part of the version.']],
 'What is the hash computed from?','The hash depends on the content, not on the name. The folder has a small list of names and hashes, and this list is new.');
multi('back','A project has the tags v1 and v2. Your colleague has never had the data of v1 on her laptop. Which commands does she need to work with v1?',[
 ['git checkout v1',1],['dvc pull',1],['dvc add',0],['dvc push',0]],
 'The cache is empty. Where is the data?','Git brings the pointer. dvc checkout alone would look only in the empty cache. dvc pull downloads the data from the remote and puts it in place.');
mc('order','Which weak point would hurt most when you must find all models built from certain photos?',[
 ['Models were saved without a note on their training data',1,'Right. You cannot follow the chain backwards.'],
 ['The photos were stored in a bucket',0,'Location is no problem if it is recorded.'],
 ['The models had different accuracies',0,'That does not hide their origin.'],
 ['There were too many data versions',0,'Many versions are fine if each run names the one it used.']],
 'Which link is missing between a model file and its data?','A model file does not tell you what it learned from. The link has to be written down when the model is trained.');
mc('first','An interviewer asks: "How do you make a training run reproducible?" Which answer is strongest?',[
 ['"I record the commit, the data hash, the parameters, the seed and the package versions for each run, and I test it on a clean machine."',1,'Right. It names all parts and says how you check them.'],
 ['"I save the notebook."',0,'A notebook does not say in which order the cells ran, or on which data.'],
 ['"I save the model file."',0,'You can use it, but you cannot make it again.'],
 ['"I set a random seed."',0,'That is one part of five.']],
 'Which answer still works after the data has changed?','A result depends on code, data, settings, randomness and environment. The clean machine shows whether you forgot something.');
};
