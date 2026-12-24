module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{

group('Compute');
num('Scaling down','hpa',[[8,28,70],[10,20,60],[6,30,50]],(n,u,g)=>({
 q:`<p>${n} copies run at ${u} per cent CPU. The target is ${g} per cent. How many copies does the autoscaler want after its waiting time?</p>`,a:Math.ceil(n*u/g-1e-9),
 w:[[n*u/g,'Round up, there are no parts of a Pod.'],[Math.ceil(n*g/u),'Measured over target, not the other way round.'],[Math.floor(n*u/g),'It rounds up, so that the load stays below the target.']],
 h:'Copies times measured over target.',s:`<p>$${n}\\times${u}/${g}\\approx${r(n*u/g,2)}$, rounded up ${Math.ceil(n*u/g-1e-9)}. It takes this step only when the lower number has been enough for five minutes.</p>`}));
num('Pods per machine','requests',[[4,16,500,3],[8,32,1000,6],[2,8,250,1.5]],(c,g,q,mem)=>{const a=Math.floor(c*1000/q),b=Math.floor(g/mem+1e-9);return{
 q:`<p>A machine offers ${c} cores and ${g} gigabytes for Pods. Each Pod requests ${q}m of CPU and ${r(mem)} gigabytes of memory. How many Pods fit on the machine?</p>`,a:Math.min(a,b),
 w:[[Math.max(a,b),'Both conditions must hold. Look at the other resource.'],[a+b,'The two numbers are limits, not shares that add up.']],
 h:'Compute the number for CPU and for memory separately.',s:`<p>CPU: $${c*1000}/${q}=${r(c*1000/q)}$, so ${a}. Memory: $${g}/${r(mem)}\\approx${r(g/mem,2)}$, so ${b}. The smaller number decides: ${Math.min(a,b)}. The next Pod would stay Pending.</p>`}});

group('Understand');
mcq('Which object?','four','You want three copies of an image that are replaced one by one at each update. Which object describes this?',[
 ['A Deployment',1,'Right. It holds the image, the number and the way of replacing.'],
 ['A Service',0,'It gives an address, but starts nothing.'],
 ['A Node',0,'That is a machine.'],
 ['A Secret',0,'It stores passwords.']],
 'Which one contains the wish?','The Deployment describes what runs, the Service how to reach it.');
multiq('About Pods','four','Which statements about Pods are true?',[
 ['A Pod is the smallest unit that Kubernetes manages',1],['A Pod can contain more than one container',1],['Containers in the same Pod share the network',1],['A Pod keeps its address for ever',0],['A Pod is the same as a machine',0]],
 'What happens when a Pod is replaced?','A new Pod has a new name and a new address. That is why clients talk to the Service.');
mcq('Reach it from the internet','yaml','A web page on the internet must reach your model. Which type of Service gives a public address from the cloud?',[
 ['LoadBalancer',1,'Right. The cloud creates an external address.'],
 ['ClusterIP',0,'It is reachable only inside the cluster.'],
 ['Deployment',0,'That is not a type of Service.'],
 ['ConfigMap',0,'It holds settings.']],
 'Which type asks the cloud provider for something?','ClusterIP is for traffic inside the cluster. LoadBalancer adds an external address.');
mcq('Only machines with a graphics card','requests','A Pod needs a graphics card, and only some machines have one. How do you make sure that it lands there?',[
 ['With a nodeSelector or a request for the graphics card in the Pod',1,'Right. The Pod is placed only where the condition is met.'],
 ['With more replicas, until one lands there by chance',0,'The others would fail.'],
 ['With a LoadBalancer Service',0,'It spreads requests, not Pods.'],
 ['With a larger image',0,'The size does not choose a machine.']],
 'Who chooses the machine, and by which information?','The scheduler reads requests and selectors. Often such machines also carry a mark that keeps ordinary Pods away, which the Pod must explicitly tolerate.');
mcq('A new image','rolling','Which command starts a rolling update to a new image?',[
 ['<code>kubectl set image deployment/iris-api iris-api=REGISTRY/iris-api:NEW</code>',1,'Right. The Deployment then replaces the Pods a few at a time.'],
 ['<code>kubectl delete service iris-api</code>',0,'That removes the address. The users get nothing.'],
 ['<code>docker run iris-api:NEW</code>',0,'That starts a container on your own machine.'],
 ['<code>kubectl logs iris-api</code>',0,'That only reads messages.']],
 'What has to change in the wish?','The image is part of the Deployment. You can also change the file and send it with kubectl apply, which leaves a trace in Git.');
multiq('Reliable in the cloud','probes','Which measures make a model service more reliable?',[
 ['Health checks that remove or restart broken copies',1],['Automatic scaling with the load',1],['Several copies on different machines',1],['One very large machine with a single copy',0],['Turning off the logs to save space',0]],
 'What happens when one part fails?','Copies on different machines survive the loss of one machine. A single large machine is a single point of failure.');
multiq('Not recommended','nine','Which steps should a pipeline for models NOT contain?',[
 ['Automatic approval of every merge into develop',1],['Promoting a freshly trained model directly to all users',1],['Automatic tests for each pull request',0],['Automatic deployment to staging after a merge',0],['A challenger phase beside the live model',0]],
 'Where are people needed?','Approvals are decisions of people, and a new model first runs beside the old one. Tests and deployments are automatic.');

group('Real situations');
mcq('Killed again and again','probes','A language model needs four minutes to load. Its liveness probe starts after 30 seconds and allows three failures, ten seconds apart. The Pod restarts for ever. What do you change?',[
 ['Add a startup probe or let the liveness probe begin later',1,'Right. The model must be able to finish loading first.'],
 ['Remove the readiness probe',0,'Then users would get requests sent to a model that is still loading.'],
 ['Raise the number of copies',0,'Then more Pods would restart for ever.'],
 ['Lower the memory limit',0,'That adds a second reason to be killed.']],
 'How long does the probe wait, and how long does the model need?','After about a minute the probe gives up and the container is restarted, so the loading begins again. A startup probe holds the others back until the start is finished.');
mcq('OOMKilled','requests','After an update to a larger model, the Pods end with the status OOMKilled. What happened?',[
 ['The model needs more memory than the limit allows',1,'Right. Raise the limit or make the model smaller.'],
 ['The image was not found',0,'That would be ImagePullBackOff.'],
 ['The CPU was too slow',0,'A lack of CPU slows a Pod down, but does not kill it.'],
 ['The Service has the wrong label',0,'Then the Pods would run, but get no requests.']],
 'What does OOM stand for?','Out of memory. During an update, old and new Pods run side by side, so the machines need room for both.');
mcq('Fraud within five minutes','where','A platform has one new listing per second and checks them each night with a notebook. Now fraud must be found within five minutes. Which change fits?',[
 ['Send each listing as an event through a stream, which calls the model in a container service',1,'Right. Each listing is judged when it arrives, and the service can grow.'],
 ['Run the notebook on the web server',0,'A notebook is not a service, and it would disturb the web server.'],
 ['Buy a graphics card for the nightly job',0,'It would still run only at night.'],
 ['Run the nightly job twice',0,'The delay would still be many hours.']],
 'Is the problem the speed of the model or the moment when it runs?','One listing per second is little work. What is missing is a path that brings each event to the model at once.');
mcq('The registry is down','requests','The image registry cannot be reached for an hour. What happens in the cluster?',[
 ['Running Pods go on, but new Pods on machines without the image cannot start',1,'Right. They show ImagePullBackOff.'],
 ['All Pods stop at once',0,'The image is already on their machines.'],
 ['Kubernetes builds the image itself',0,'It only runs images.'],
 ['Nothing at all can go wrong',0,'Scaling up or replacing a machine would fail.']],
 'When is an image needed?','The image is loaded when a Pod starts on a machine that does not have it yet. So the service lives, but it cannot grow or be repaired everywhere.');

// ---- in the text
mc('service','A Pod was replaced after a crash. Do the clients have to learn its new address?',[
 ['No. They call the Service, and it finds the new Pod by its label',1,'Right. The Service is the fixed point.'],
 ['Yes, each time',0,'That would be very fragile. The Service exists to prevent it.'],
 ['No, because the new Pod gets the old address',0,'It gets a new one.'],
 ['Yes, but only on weekends, when machines are changed',0,'Pods can change at any time.']],
 'What stays the same?','The Service has a constant name and address and keeps a list of all ready Pods with the right label.');
mc('probe','A Pod is overloaded for a moment and cannot take more requests. Which probe should fail?',[
 ['Only readiness, so that it gets no new requests and can recover',1,'Right. Nothing is lost.'],
 ['Only liveness, so that it is restarted',0,'All requests in progress would be lost, and the others would get the load.'],
 ['Both',0,'A restart does not help against too much work.'],
 ['None, because overload is normal',0,'Then it would get even more requests.']],
 'Does a restart help here?','Liveness is for programs that are stuck and will not recover. Readiness is for a pause.');
nm('hpa',[[3,160,60],[2,95,50],[4,85,70]],(n,u,g)=>({
 q:`<p>${n} copies run at ${u} per cent CPU, and the target is ${g} per cent. How many copies does the autoscaler set?</p>`,a:Math.ceil(n*u/g-1e-9),
 w:[[n*u/g,'Round up to whole copies.'],[Math.ceil(u/g),'Multiply by the present number of copies.'],[Math.ceil(n*u/g)-n,'That is the number of additional copies.']],
 h:'Copies times measured over target, rounded up.',s:`<p>$${n}\\times${u}/${g}\\approx${r(n*u/g,2)}$, so ${Math.ceil(n*u/g-1e-9)} copies.</p>`}));
nm('canary',[[40000,.05,.02],[10000,.01,.1],[200000,.02,.005]],(q,s,e)=>({
 q:`<p>A service answers ${q} requests an hour. A new version fails in ${r(e*100)} per cent of the cases. It is a canary with ${r(s*100)} per cent of the traffic, and you stop it after one hour. How many requests failed?</p>`,a:q*s*e,
 w:[[q*e,'That would be the damage without a canary.'],[q*s,'That is the number of requests that reached the canary.']],
 h:'Only the share of the canary can fail.',s:`<p>$${q}\\times${r(s)}\\times${r(e)}=${r(q*s*e)}$. A release to everyone would have failed ${r(q*e)} times. The canary makes the damage ${r(1/s)} times smaller.</p>`}));
mc('cluster','A team of two has one model with a few hundred requests a day. Where should it run?',[
 ['In a serverless container service',1,'Right. No cluster to look after, and it costs almost nothing when nobody asks.'],
 ['In its own Kubernetes cluster with ten machines',0,'The cluster would take more work than the model.'],
 ['On the laptop of one colleague',0,'It is closed at night.'],
 ['Nowhere, a few hundred requests are too few for a model',0,'Even few requests can be valuable.']],
 'Who would update the cluster?','Choose the simplest place that is good enough. A container can move to a cluster later without any change in the code.');
mc('staging','A change worked in staging and brought production down. The effect grew with the number of machines. What would have helped most?',[
 ['Releasing to one production cluster first and watching it for longer than the hidden delay',1,'Right. The damage would have stayed in one place.'],
 ['Testing twice in the same small staging cluster',0,'The effect does not appear there.'],
 ['Releasing at night',0,'Fewer users, but the same failure.'],
 ['Writing a longer change request',0,'Words do not show what happens at full size.']],
 'What was different between staging and production?','Some errors exist only at full size. Then the first real test is production, so it has to be small and slow, with a way back.');
mc('first','An interviewer asks: "Why would you use Kubernetes for a model?" Which answer is strongest?',[
 ['"When several services need copies, scaling and releases without a break. For a single small one I would take a serverless container."',1,'Right. It names the benefits and the case in which it is too much.'],
 ['"Because all large companies use it."',0,'That is not a reason for your case.'],
 ['"Because containers cannot run without it."',0,'They run with Docker alone.'],
 ['"Because it makes the model more accurate."',0,'It changes nothing in the predictions.']],
 'Which answer also says when not to use it?','A good engineer knows the price of a tool. Naming the limit makes the benefit believable.');
};
