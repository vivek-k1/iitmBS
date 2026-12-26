const code=(a,b,c)=>['def check(x, items):',...Array.from({length:a},(_,i)=>`    if x > ${i*10}:\n        print(${i})`),...Array.from({length:b},()=>'    for i in items:\n        print(i)'),...Array.from({length:c},()=>'    while x > 100:\n        x = x - 1'),'    return x'].join('\n');
module.exports=({group,num,mcq,multiq,nm})=>{
nm('cc',[[2,1,0],[1,1,1],[3,0,1]],(a,b,c)=>({
 q:`<p>[[What is the cyclomatic complexity of this function? ~~ Is function ki cyclomatic complexity kitni hai?]]</p><pre><code>${code(a,b,c)}</code></pre>`,a:a+b+c+1,
 w:[[a+b+c,'[[Add 1 for the straight path. ~~ Seedhe path ka 1 jodo.]]'],[a+b+c+2,'[[Only add 1, not 2. ~~ Sirf 1 jodo, 2 nahi.]]']],
 h:'[[Count if, for and while, then add 1. ~~ if, for aur while gino, phir 1 jodo.]]',s:`${a+b+c} + 1 = ${a+b+c+1}.`}));
group('[[Debugging ~~ Debugging]]');
mcq('Strategies','debugging','[[A developer starts at the first line and follows the program until a value is wrong for the first time. Which strategy is it? ~~ Developer pehli line se shuru karke program ke saath chalta hai, jab tak koi value pehli baar galat na ho. Kaunsi strategy?]]',[
 ['[[Forwards debugging ~~ Forwards debugging]]',1,'[[Right, from start to fault. ~~ Sahi, shuru se fault tak.]]'],['[[Backwards debugging ~~ Backwards debugging]]',0,'[[That begins at the wrong output. ~~ Wo galat output se shuru hoti hai.]]'],['[[Input manipulation ~~ Input manipulation]]',0,'[[The input stays the same here. ~~ Yahan input wahi rehta hai.]]'],['[[Black box debugging ~~ Black box debugging]]',0,'[[The code can be seen. ~~ Code dikh raha hai.]]']],
 '[[Where does the search begin? ~~ Khoj kahan se shuru hoti hai?]]','[[It begins at the start of the run and moves on. ~~ Run ki shuruaat se aage badhti hai.]]');
mcq('Tools','debugging','[[The app gets slower every hour, but gives no wrong result. Which tool first? ~~ App har ghante dheemi hoti jaati hai, par nateeja galat nahi. Pehle kaunsa tool?]]',[
 ['Profiling',1,'[[Right, it shows where time and memory go. ~~ Sahi, ye dikhata hai waqt aur memory kahan jaati hai.]]'],['Dump and diff',0,'[[The outputs do not differ. ~~ Outputs alag nahi hain.]]'],['Stepping',0,'[[Line by line for hours is hopeless. ~~ Ghanton tak line dar line namumkin hai.]]'],['[[A code review ~~ Code review]]',0,'[[Useful later, but measure first. ~~ Baad mein kaam aayega, pehle naapo.]]']],
 '[[Wrong result, or wrong speed? ~~ Galat nateeja, ya galat speed?]]','[[Speed and memory are measured with a profiler. ~~ Speed aur memory profiler se naapte hain.]]');
group('[[Clean code ~~ Clean code]]');
multiq('Clean code','clean','[[Which are good ideas? ~~ Kaunsi achhi baatein hain?]]',[
 ['[[Deleting code that is commented out ~~ Commented-out code hata dena]]',1],['[[A comment that repeats the line in words ~~ Comment jo line ko hi shabdon mein dohraye]]',0],['[[A name for the number 86400 ~~ 86400 number ko naam dena]]',1],['[[One function with a flag for two different jobs ~~ Do alag kaamon ke liye flag wala ek function]]',0]],
 '[[Would a new colleague understand it faster? ~~ Kya naya saathi jaldi samjhega?]]','[[Comments should say why, and two jobs deserve two functions. ~~ Comments "kyun" batayein, aur do kaam ke do functions hon.]]');
mcq('Refactoring','smells','[[What must stay the same when you refactor? ~~ Refactor karte waqt kya same rehna chahiye?]]',[
 ['[[The behaviour ~~ Behaviour]]',1,'[[Right, and tests prove it. ~~ Sahi, aur tests ise dikhate hain.]]'],['[[The number of lines ~~ Lines ki ginti]]',0,'[[It often changes. ~~ Wo aksar badalti hai.]]'],['[[The names ~~ Naam]]',0,'[[Better names are a common reason. ~~ Behtar naam to aam wajah hai.]]'],['[[The number of functions ~~ Functions ki ginti]]',0,'[[Splitting makes more of them. ~~ Todne se wo badhte hain.]]']],
 '[[What would users notice? ~~ Users ko kya dikhega?]]','[[Refactoring changes the structure, not what the program does. ~~ Refactoring dhaancha badalti hai, program ka kaam nahi.]]');
};
