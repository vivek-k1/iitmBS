const mem={
 places:'Few rows from many callers: a service. Many rows at once: bring the model to the data.',
 modes:'Nobody waits: batch. Somebody waits: real time. It never stops: stream.',
 load:'Load once, predict often.',
 valid:'The check knows types and limits, not the meaning.',
 async:'Computing in def, awaiting in async def.',
 image:'An image is the recipe cooked, a container is a serving.',
 layers:'What rarely changes comes first.',
 small:'Slim, pinned, and without secrets.',
 port:'Outside on the left, inside on the right.',
 cases:'Make the work smaller before you buy a larger machine.'};
module.exports={mem,
sheet:[['The service',[
 ['Way of serving','before you build','\\text{batch},\\ \\text{real time},\\ \\text{stream}','modes','three'],
 ['Load','how many copies','\\text{in progress}=\\text{rate}\\times\\text{latency}','modes','measure'],
 ['Input check','every request','\\text{valid}\\to200\\qquad\\text{not valid}\\to422','valid','codes'],
 ['Functions','FastAPI','\\text{def: compute}\\quad\\text{async def: await}','async','loop']]],
 ['The container',[
 ['Three words','always','\\text{Dockerfile}\\to\\text{image}\\to\\text{container}','image','works'],
 ['Order of layers','slow builds','\\text{base}\\to\\text{packages}\\to\\text{model}\\to\\text{code}','layers','layers'],
 ['Good image','before publishing','\\text{slim},\\ \\text{fixed versions},\\ \\text{no keys}','small','small'],
 ['Run','start a service','\\text{docker run -p }80{:}8000\\ \\text{IMAGE}','port','commands']]]],
mistakes:['Loading the model in every request.','A long calculation inside async def.','Copying the code before installing the packages.','Listening on 127.0.0.1 inside the container.','Using the tag latest in production.','Copying the whole folder, with keys and data, into the image.'],
map:['Serving a model',[
 ['l','Three ways','modes',[['batch, real time, stream','three'],['latency, throughput','measure']]],
 ['l','Web service','api',[['FastAPI','fastapi'],['answer codes','codes']]],
 ['l','Waiting','waiting',[['def or async def','loop'],['threads','gil'],['health check','health']]],
 ['r','Containers','docker',[['image, container','works'],['virtual machine','vm']]],
 ['r','A good image','image',[['layers','layers'],['small and safe','small'],['run and deliver','commands']]],
 ['r','Real cases','cases',[['Booking.com','booking'],['Roblox','roblox'],['interview answers','asked']]]]]};
