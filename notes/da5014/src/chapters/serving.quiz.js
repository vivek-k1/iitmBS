module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{

group('Compute');
num('Time of a build','layers',[[20,90,5,2],[15,240,8,1],[10,60,30,3]],(b,p,m,c)=>({
 q:`<p>An image has these layers from top to bottom: base (${b} s), packages (${p} s), model (${m} s), code (${c} s). You change only the model. Everything was built before. How many seconds does the new build take?</p>`,a:m+c,
 w:[[m,'The layers below the change are built again too.'],[b+p+m+c,'The layers above the change come from the cache.'],[b+p+m,'The cache holds everything above the change, not below.']],
 h:'From which layer on does Docker build again?',s:`<p>Base and packages come from the cache. Model and code are built again: $${m}+${c}=${m+c}$ seconds.</p>`}));
num('Batch or one by one','measure',[[8,10,3],[16,12,1.5],[32,20,1]],(n,a,b)=>({
 q:`<p>A graphics card needs $${a}+${r(b)}\\,n$ milliseconds for a group of $n$ requests. How many requests per second does it manage with groups of ${n}?</p>`,a:n/(a+b*n)*1000,tol:.6,
 w:[[1000/(a+b*n),'That is the number of groups per second.'],[1000/(a+b),'That is the speed for single requests.']],
 h:'Time for a group first, then requests per second.',s:`<p>One group takes $${a}+${r(b)}\\times${n}=${r(a+b*n)}$ milliseconds. That gives $${n}\\times1000/${r(a+b*n)}\\approx${r(n*1000/(a+b*n),0)}$ requests per second. One by one it would be about ${r(1000/(a+b),0)}. In return, each request takes ${r(a+b*n)} milliseconds, not ${r(a+b)}.</p>`}));

group('Understand');
mcq('What goes through the network?','why','What does REST mean for a model service?',[
 ['Programs send HTTP requests to an address and usually get JSON back',1,'Right. Any language can do that.'],
 ['The service pauses when nobody asks',0,'The name has nothing to do with resting.'],
 ['The model file is sent to every caller and runs there',0,'The file stays on the server.'],
 ['Only Python programs may call it',0,'HTTP works from every language.']],
 'What do web pages use as well?','REST is a style of using HTTP: addresses, methods such as GET and POST, and answer codes. For very fast calls between internal services there is also gRPC.');
multiq('What FastAPI gives you','fastapi','What does FastAPI do without extra code?',[
 ['It checks the input against the type hints',1],['It offers pages for trying out the service',1],['It answers with code 422 when the input does not fit',1],['It trains the model again when the data drifts',0],['It protects the service with a password',0]],
 'Which of these follow from the types?','Types give checks, errors and documentation. Access control and monitoring you have to add.');
mcq('A large file','fastapi','Users send X-ray images of up to 2 gigabytes. What is the right way to receive them?',[
 ['Use UploadFile and write the file to disk piece by piece',1,'Right. Then the memory holds only a small part at a time.'],
 ['Read the whole file into memory as bytes and write it at the end',0,'A few users at once would fill the memory.'],
 ['Send the image as text inside the JSON',0,'That makes it about a third larger, and it still has to fit into memory.'],
 ['Raise the memory until it works',0,'The next larger file breaks it again.']],
 'How much of the file do you need at the same time?','UploadFile gives a file that you can read in pieces. For very large files it is even better to let the user load them directly into a storage bucket.');
multiq('Changed packages','layers','You add a package to <code>requirements.txt</code>. The file is copied first, then the packages are installed, then the code is copied. Which layers are built again?',[
 ['COPY requirements.txt',1],['RUN pip install',1],['COPY of the code',1],['FROM with the base image',0]],
 'Where is the first change?','From the first changed layer on, everything is built again. Only the base above it comes from the cache.');
mcq('Smaller images','small','Your image has 4 gigabytes, because it contains compilers that are needed only for the installation. What helps most?',[
 ['Several stages: build in the first, copy only the result into a slim last stage',1,'Right. The compilers stay behind.'],
 ['Delete the compilers in the last line of the Dockerfile',0,'They are still in an earlier layer.'],
 ['Use the tag latest',0,'A name does not change the size.'],
 ['Start fewer containers',0,'Each one is started from the same large image.']],
 'Can a later layer remove something from an earlier one?','A layer only hides files of the layers below. A stage that is not the last one does not become part of the image.');
mcq('Which command?','commands','The service in the image listens on port 8000. Users should reach it on port 80 of the machine, and it should run in the background. Which command?',[
 ['<code>docker run -d -p 80:8000 IMAGE</code>',1,'Right. Outside left, inside right, and -d for the background.'],
 ['<code>docker run -d -p 8000:80 IMAGE</code>',0,'This connects port 8000 of the machine with port 80 in the container, where nobody listens.'],
 ['<code>docker build -p 80:8000 IMAGE</code>',0,'build makes an image and starts nothing.'],
 ['<code>docker run IMAGE 80</code>',0,'This passes 80 as a command to the container.']],
 'Machine first, container second.','With -p MACHINE:CONTAINER you connect the two ports. EXPOSE in the Dockerfile alone does not open anything.');
multiq('Image and container','works','Which statements are true?',[
 ['Many containers can run from the same image',1],['A container shares the kernel with its host',1],['Files that a container writes are lost when it is deleted, unless they are stored outside',1],['A container always contains a complete operating system with its own kernel',0],['An image changes while its container runs',0]],
 'Package and running copy.','The image stays unchanged. The container gets a thin writable layer on top, which disappears with it.');

group('Real situations');
mcq('Works on the laptop','file','The container starts without an error, and inside it the service answers. From outside, with port 8000 mapped, you get no connection. What is the most likely cause?',[
 ['The service listens on 127.0.0.1 inside the container',1,'Right. It accepts only calls from the container itself.'],
 ['EXPOSE is missing in the Dockerfile, so the port is closed',0,'EXPOSE is only a note. The mapping works without it.'],
 ['The model has a low accuracy',0,'That does not affect the connection.'],
 ['The image uses a slim base',0,'The size of the base has nothing to do with the network.']],
 'From whom does the service accept calls?','Start Uvicorn with --host 0.0.0.0, so that it accepts calls from outside the container.');
mcq('Crash at the start','small','A container ends at once. The log says: No module named pandas. On your laptop everything works. What happened?',[
 ['pandas is installed on the laptop, but it is missing in requirements.txt',1,'Right. The image contains only what the recipe installs.'],
 ['Docker does not support pandas',0,'It does.'],
 ['The port is already in use',0,'That would give another message.'],
 ['The image is too small to hold the model and all packages',0,'The message names a missing package.']],
 'What does the image contain?','A container has nothing of your laptop. Testing the image in the pipeline finds this before a user does.');
mcq('A busy service is restarted','health','Under load the platform restarts your service again and again. The log shows no crash, only that the health check did not answer in time. What do you change?',[
 ['Make the health check a short async function and keep predictions out of the event loop',1,'Right. The check no longer waits behind predictions.'],
 ['Remove the health check',0,'Then nobody notices when the service is really dead.'],
 ['Load the model in the health check to be sure that it really works each time',0,'That makes the check even slower.'],
 ['Use the tag latest',0,'That has nothing to do with the check.']],
 'What is the check waiting for?','A restart moves the load to the other copies and makes them slow as well. The check must be able to answer while the service is busy. More copies help against the load itself.');
multiq('No network in the field','three','Farmers should recognise plant diseases with a phone, often without a connection. What fits?',[
 ['Run a small model on the phone',1],['Make the model smaller, for example with 8-bit weights',1],['Send results to the server when there is a connection again',1],['Send each photo to a large model in the cloud and wait',0]],
 'What still works without a network?','Without a connection the model has to be on the device. So it has to be small. The server can collect the results later and use them for the next version.');
mcq('Which image is running?','tags','Two servers run the image <code>api:latest</code>, but they give different answers. How can that be?',[
 ['latest is only a label. One server loaded the image before the label moved',1,'Right. The same name can stand for two images.'],
 ['Docker mixes versions at random',0,'It uses the image that lies on the machine.'],
 ['A model never answers the same question twice in the same way',0,'With fixed weights and the same input, an ordinary classifier does.'],
 ['The servers have different clocks',0,'That does not choose an image.']],
 'When was the image downloaded?','Use a tag that never moves, such as the commit hash. Then the name tells you exactly what is running.');

// ---- in the text
nm('copies',[[120,.25,4],[300,.05,2],[40,1.2,8]],(q,l,c)=>({
 q:`<p>A service gets ${q} requests a second. Each takes ${r(l)} seconds. One copy can work on ${c} requests at the same time. How many copies do you need at least?</p>`,a:Math.ceil(q*l/c-1e-9),tol:.01,
 w:[[q*l,'That is the number of requests in progress. Divide by what one copy can do.'],[q/c,'Do not forget how long each request takes.'],[q*l/c,'There are no fractions of a copy. Round up.']],
 h:'Requests in progress first.',s:`<p>In progress: $${q}\\times${r(l)}=${r(q*l)}$. Divided by ${c} this is ${r(q*l/c,2)}, so at least ${Math.ceil(q*l/c-1e-9)} copies. In practice you add some reserve, because requests do not arrive evenly.</p>`}));
mc('code422','A caller gets the code 422 from your service. What does it mean?',[
 ['The input does not fit the description, so your function was not called',1,'Right. The answer names the field and the reason.'],
 ['The model crashed while it was computing the answer',0,'That would be a 500.'],
 ['The address is wrong',0,'That would be a 404.'],
 ['The service is overloaded',0,'That is usually a 503 or a timeout.']],
 'Codes that start with 4 point to the caller.','Pydantic checks the request before your code runs. So you can rely on the types inside your function.');
mc('async','A prediction computes for 200 milliseconds in Python. You write it as <code>async def</code>, because async sounds fast. What happens with 10 requests at the same time?',[
 ['They run one after the other, and the last one waits for about 2 seconds',1,'Right. The calculation holds up the only worker.'],
 ['All are finished after 200 milliseconds',0,'Nothing is awaited here, so no other request gets a turn.'],
 ['FastAPI starts 10 processes, one for each request',0,'The number of processes is set at the start.'],
 ['FastAPI refuses the function',0,'It runs, only slowly.']],
 'Where does the function give up its turn?','Async helps only at an await. A calculation has none, so it blocks everything else, the health check too.');
mc('layer','A Dockerfile begins with FROM, then <code>COPY . .</code>, then <code>RUN pip install -r requirements.txt</code>. Each small change in the code needs minutes to build. Why?',[
 ['The changed code changes an early layer, so the packages after it are installed again',1,'Right. Copy requirements.txt alone, install, and copy the code last.'],
 ['pip never uses a cache in Docker',0,'The whole layer would come from the cache if nothing before it had changed.'],
 ['The base image is downloaded again each time before the packages are installed',0,'It lies above the change and stays in the cache.'],
 ['COPY is slower than ADD',0,'The time goes into the installation.']],
 'What is below the first change?','The cache is valid only up to the first changed layer. Moving the installation above the code makes ordinary builds fast.');
mc('port','What does <code>-p 5000:8000</code> do?',[
 ['Requests to port 5000 of the machine reach port 8000 in the container',1,'Right. The machine is on the left.'],
 ['Requests to port 8000 of the machine reach port 5000 in the container',0,'It is the other way round.'],
 ['The service may use all ports from 5000 to 8000',0,'It names exactly two ports.'],
 ['It limits the service to 5000 requests',0,'It has nothing to do with the number of requests.']],
 'Outside, then inside.','The container has its own network. The mapping opens one door from the machine into it.');
nm('roblox',[[25000,.4,500],[10000,.25,600],[8000,.5,250]],(q,h,c)=>({
 q:`<p>A service gets ${q} requests a second. A memory for frequent texts answers ${r(h*100)} per cent of them. One machine computes ${c} predictions a second. How many machines are needed for the rest?</p>`,a:Math.ceil(q*(1-h)/c-1e-9),tol:.01,
 w:[[Math.ceil(q/c),'That is the number without the memory.'],[Math.ceil(q*h/c-1e-9),'The memory answers these. The machines compute the others.']],
 h:'How many requests still reach the model?',s:`<p>The model gets $${q}\\times(1-${r(h)})=${r(q*(1-h))}$ requests a second. Divided by ${c}, this needs ${Math.ceil(q*(1-h)/c-1e-9)} machines. Without the memory it would be ${Math.ceil(q/c)}.</p>`}));
mc('first','An interviewer asks: "How do you serve a model?" Which answer is strongest?',[
 ['"I first ask how fast and how often the answer is needed. For real time I build an API with input checks, put it into a pinned image, and test that image before the release."',1,'Right. It begins with the need and ends with a check of the real thing.'],
 ['"I always use a web service with a graphics card."',0,'A nightly job without a graphics card is often enough.'],
 ['"I send the model file to the other team."',0,'Then they need your packages, and every new version must be sent again.'],
 ['"I put it into a container."',0,'A container packs a service, but which one, and is it needed at all?']],
 'Which answer starts with a question?','The way of serving follows from the need. After that come the contract for the input, the fixed environment and the test of the image.');
// worked problems: the same kind with a twist
const pz=(q,a,w,h,s,tol)=>({q:`<p>${q}</p>`,a,w,h,s:`<p>${s}</p>`,...(tol?{tol}:{})});
const par=x=>x<0?`(${r(x)})`:r(x);
const f3=x=>(+x).toFixed(3);
nm('p_block',[[12,150,3],[7,400,2],[20,50,8]],(n,t,w)=>pz(`$${n}$ requests arrive together. Each one computes for $${t}$ milliseconds. There are $${w}$ workers with a core each. After how many milliseconds is the last one finished?`,Math.ceil(n/w)*t,[[n*t,'The workers share the requests.'],[n/w*t,'Round up to whole rounds.'],[t,'There are fewer workers than requests.']],'Number of rounds × time.',`$\\lceil ${n}/${w}\\rceil\\cdot${t}=${Math.ceil(n/w)*t}$`,.5));
mc('p_codes2','A request asks for the flat size of −30 square metres. The model answers with a price, code 200. What was missing?',[['A larger training set with negative sizes',0,'Such flats do not exist.'],['A limit in the description of the input, for example greater than 0',1,'Then the answer would be 422.'],['More workers, so that there is time to check',0,'The check costs almost nothing.'],['The code 500, since the model was wrong',0,'The caller made the mistake.']],'Right type, impossible value.','Pydantic can check ranges as well. A wrong value should be refused before the model sees it.');
nm('p_layers2',[[5,90,3],[2,240,4],[10,60,1]],(c,p,k)=>pz(`Copying takes $${c}$ seconds, installing packages $${p}$ seconds. In the bad order both run at every change of the code, in the good order only the copying. How many seconds do $${k*10}$ changes of the code save?`,p*k*10,[[(p+c)*k*10,'The copying is still needed.'],[p,'Count all changes.']],'Only the installation is saved.',`$${k*10}\\cdot${p}=${p*k*10}$`,.5));
nm('p_port',[[8080,80],[5000,8000],[3000,5000]],(h,c)=>pz(`A container was started with <code>docker run -p ${h}:${c}</code>. Which port do you call from the browser on the host?`,h,[[c,'That is the port inside the container.']],'Host first, container second.',`The left number belongs to the host: $${h}$.`,.4));
mc('p_mode','A shop shows each customer ten recommendations on the start page. There are 2 million customers, and tastes change over weeks. What is sensible?',[['Compute them at each visit with a large model',0,'Expensive, and the taste has hardly changed.'],['Compute them at night and look them up at the visit',1,'Batch prediction with a fast lookup.'],['Compute them when the customer calls the hotline',0,'The page needs them at the visit.'],['Send every click through the model before the page is shown',0,'The visitor would have to wait.']],'How old may the recommendations be?','A day-old list is fine here, and a lookup is fast.');
mc('placesq','Once a week, a model scores 40 million customers that lie in a large table. A Spark job already reads this table. Where does the model belong?',[
 ['Into the Spark job, loaded once on each machine',1,'Right. The data stays where it is, and the work is spread over the machines.'],
 ['Into a web service that the job calls for each row',0,'Forty million calls over the network take far longer than the calculation.'],
 ['Onto the phones of the customers',0,'Nobody there is waiting for an answer, and the table is in the house.'],
 ['Into a serverless function for each customer',0,'That starts and pays for millions of calls without any need.']],
 'How many rows come at once, and where are they?','<p>All rows are known and lie in one place, and nobody waits for a single answer. So the model goes to the data.</p>');
};
