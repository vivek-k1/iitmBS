const T=require('./twin.js');
module.exports=({group,num,mcq,multiq,mc,multi,nm,r})=>{
group('Compute');
num('What to order','mrp',[[40,4,50],[25,12,100],[60,2,45]],(n,q,s)=>({
 q:`<p>${n} products are ordered. Each needs ${q} pieces of a part, and ${s} are in stock. How many have to be ordered?</p>`,a:n*q-s,tol:.4,
 w:[[n*q,'The stock has not been subtracted.'],[(n-s)*q,'The stock consists of parts, not of products.'],[n*q+s,'Stock reduces the order.']],h:'Need minus stock.',s:`<p>$${n}\\cdot${q}-${s}=${n*q-s}$.</p>`}));
num('Two levels','mrp',[[10,2,4,5],[20,3,2,30],[15,4,3,20]],(n,a,b,s)=>({
 q:`<p>Each product contains ${a} modules, each module ${b} screws. There are ${s} screws in stock and no modules. How many screws have to be ordered for ${n} products?</p>`,a:n*a*b-s,tol:.4,
 w:[[n*b-s,'Every product has several modules.'],[n*(a+b)-s,'Multiply the levels, do not add them.'],[n*a*b,'The stock is missing.']],h:'Products times modules times screws, minus stock.',s:`<p>$${n}\\cdot${a}\\cdot${b}-${s}=${n*a*b-s}$.</p>`}));
num('Speed of a line','buffer',[[2,60],[0,45],[5,80]],(b,v)=>({
 q:`<p>Two machines with strongly varying times make ${v} parts an hour each on average. Between them there is room for ${b} parts. How many parts an hour does the line make?</p>`,a:v*T.twLine(b),tol:.06,
 w:[[v,'The machines disturb each other.'],[v*(b+1)/(b+2),'Use (b+2)/(b+3).'],[v/2,'They work in parallel, not in turn.']],h:'Speed times (b+2)/(b+3).',s:`<p>$${v}\\cdot${b+2}/${b+3}=${r(v*T.twLine(b))}$.</p>`}));
group('Understand');
mcq('No digitization','three','Which of these is not digitization?',[
 ['An automatic report from digital sales data',1,'Right. The data were digital already.'],['A photo of a book page turned into text',0,'From paper to data.'],['A paper drawing entered into CAD',0,'From paper to data.'],['Scanned invoices',0,'From paper to data.']],'Which one starts without paper?','It improves a process, so it is digitalization.');
mcq('Lights out','auto','A hall works at night without people and without light. Every product is the same. What is it, strictly speaking?',[
 ['Automation',1,'Right. Nothing reacts to data.'],['A digital twin',0,'There is no virtual copy.'],['Digital transformation',0,'The business is the same as before.'],['Digitization',0,'No document is converted.']],'What happens if a different product comes along?','With tags on the parts and a changing plan, it would be digital as well.');
mcq('Who writes the order of the steps?','cax','Which program decides that a part is drilled first, then milled, then turned?',[
 ['CAPP',1,'Right. The result is the route sheet.'],['CAD',0,'It knows only the shape.'],['CAM',0,'It writes the commands for a machine that has already been chosen.'],['PIM',0,'It holds texts for the shops.']],'It stands between shape and machine code.','CAPP is the bridge from CAD to CAM.');
multiq('Twin or not?','tiers','What must be true for a digital twin?',[['Data come from the machine by themselves',1],['The computer can act on the machine by itself',1],['It has a three-dimensional picture',0],['It runs in the cloud',0],['It was made by the manufacturer',0]],'Look at the two columns of the table.','A good picture helps people, but it does not define a twin.');
mcq('The tenth place','buffer','A buffer between two machines grows from 0 to 1 and later from 9 to 10. What do you expect?',[
 ['The first step brings much more',1,'Right. 8 percentage points against less than 1.'],['Both bring the same',0,'Look at the curve.'],['The second brings more',0,'The curve becomes flatter.'],['Neither brings anything',0,'The first one clearly does.']],'Compute 2/3, 3/4, 11/12 and 12/13.','At some point the lying parts cost more than they bring.');
mcq('Hall or station?','dmu','You want to know whether three or five places are needed in front of the oven. Which simulation do you take?',[
 ['Discrete event simulation',1,'Right. It follows single parts and waiting times.'],['Digital mock-up of the hall',0,'It shows whether everything fits into the room.'],['Virtual reality',0,'You could look at the oven, but not count the queue.'],['None, one place always suffices',0,'It depends on how much the times vary.']],'Is it about space or about waiting?','Then compare with real numbers.');
group('Real situations');
mcq('Wrong part bought','plm','Purchasing orders a part that engineering replaced a month ago. Where is the mistake most likely?',[
 ['The new parts list never reached the ERP system',1,'Right. Two systems, two truths.'],['The warehouse is too small',0,'That does not explain the wrong part.'],['The CAD model is wrong',0,'It was updated.'],['There is no digital twin',0,'It is not needed for this.']],'Who keeps which data?','A link between PLM and ERP avoids retyping.');
mcq('Start with a shadow','tiers','A plant wants a digital twin that controls a chemical reactor. What do you suggest for the first year?',[
 ['A shadow that only advises, and compare its advice with what people do',1,'Right. You learn how good it is without danger.'],['The full twin at once',0,'A mistake would act directly on the reactor.'],['Only a 3D picture',0,'It would not learn anything.'],['Nothing, reactors are too dangerous',0,'Advice alone is not dangerous.']],'What happens if the model is wrong?','Once it has been right for long enough, it may take over small steps.');
mcq('A success story','bmw','A brochure says: "Up to 30 % savings through digital twins." What do you ask?',[
 ['Measured or expected, and 30 % of what?',1,'Right.'],['Whether there is a discount',0,'First you should know what it brings.'],['Whether 40 % would be possible',0,'The 30 are not proved yet.'],['Nothing, a large company is behind it',0,'A large company can also be optimistic.']],'What did the word in BMW\'s case say?','"Up to" is a warning as well.');
mcq('Robots for a new product','tesla','A new product still changes every week. The board wants a fully automatic line at once. What do you advise?',[
 ['Start with people, automate the steps that no longer change',1,'Right.'],['Full automation, it is always cheaper',0,'Every change means rebuilding.'],['No automation, ever',0,'Stable steps are well suited.'],['Wait until the product is perfect',0,'Then others sell theirs.']],'What did Tesla take out again?','Order: understand, simplify, digitalize, automate.');
mc('report','A program makes a daily report from sales data that are already digital. What is this?',[
 ['Digitalization',1,'Right. A process improves, nothing is converted.'],['Digitization',0,'There is no paper involved.'],['Digital transformation',0,'The business stays the same.']],'What is changed: document, process or business?','It is one of the most frequent mix-ups.');
mc('wash','Why is a car wash on a belt automation and not digitalization?',[
 ['It repeats a fixed sequence and does not react to the car',1,'Right.'],['It uses water',0,'That does not matter.'],['It has no internet connection',0,'With one, it would still repeat the same.']],'Would it wash a van differently?','A wash that recognises the car and chooses the programme would be digital.');
mc('route','What stands on a route sheet?',[
 ['Which machines a part visits, and in which order',1,'Right.'],['How the lorry drives to the customer',0,'That is another kind of route.'],['The commands for the milling machine',0,'This is the G-code from CAM.']],'It is the result of CAPP.','Drill, mill, turn.');
nm('net',[[30,2,25],[80,4,120],[12,6,50]],(n,q,s)=>({
 q:`<p>${n} products, ${q} parts in each, ${s} parts in stock. How many do you order?</p>`,a:n*q-s,tol:.4,w:[[n*q,'Subtract the stock.'],[n*q+s,'Stock reduces the order.']],h:'Need minus stock.',s:`<p>$${n}\\cdot${q}-${s}=${n*q-s}$.</p>`}));
nm('bufferq',[[1],[3],[7]],b=>({
 q:`<p>Between two equally fast machines with strongly varying times there are ${b} place${b>1?'s':''}. What percentage of the full speed does the line reach?</p>`,a:100*T.twLine(b),tol:.06,w:[[T.twLine(b),'Now in per cent.'],[100*(b+1)/(b+2),'Use (b+2)/(b+3).']],h:'(b+2)/(b+3).',s:`<p>$${b+2}/${b+3}=${r(100*T.twLine(b),1)}\\,\\%$.</p>`}));
mc('tierq','Sensor data flow into the computer by themselves. If something is wrong, a mechanic reads it and goes to the machine. What is this?',[
 ['A digital shadow',1,'Right. The way back goes through a person.'],['A digital twin',0,'The computer does not act by itself.'],['A digital model',0,'The data come by themselves.']],'Which direction is automatic?','For many purposes this is enough.');
mc('thirty','What is the problem with the number 30 % in the BMW story?',[
 ['It is an expectation, published by the seller of the software',1,'Right.'],['It is too small',0,'The size is not the point.'],['BMW has no virtual factory',0,'It has one, and uses it.']],'Measured or projected?','Quote it with this addition, and you will look better in any interview.');
mc('first','"What is a digital twin?" Which beginning is strongest?',[
 ['"A virtual copy that is connected with the real machine in both directions. The two directions are what matters."',1,'Right. Definition and the decisive point.'],['"A 3D model of a factory."',0,'That is only a picture.'],['"Something with AI and the cloud."',0,'Neither is needed.'],['"Michael Grieves presented it in 2002."',0,'True, but it does not say what it is.']],'What separates it from a model?','Then an example, such as the pump.');
};
