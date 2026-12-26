const C=require('../cover.js');
if(C.of([[8,true]]).join()!=='1,0.5,0.25'||C.of([[8,true],[30,false]]).join()!=='1,1,0.5')throw Error('week 9: coverage');
module.exports=({group,num,mcq,multiq,nm})=>{
nm('classes',[['1','31','day'],['18','60','age'],['0','500','weight']],(a,b,n)=>({
 q:`<p>[[A field "${n}" accepts whole numbers from ${a} to ${b}. How many equivalence classes are there for whole numbers, valid and invalid together? ~~ Field "${n}" ${a} se ${b} tak ke poore numbers leta hai. Poore numbers ke liye kul kitni equivalence classes hain, valid aur invalid milakar?]]</p>`,a:3,
 w:[[1,'[[That is only the valid class. ~~ Ye sirf valid class hai.]]'],[2,'[[There are invalid values on both sides. ~~ Dono taraf invalid values hain.]]'],[4,'[[Four or more come from boundaries, not from classes. ~~ Chaar ya zyada boundaries se aate hain, classes se nahi.]]']],
 h:'[[Too small, right, too large. ~~ Bahut chhota, sahi, bahut bada.]]',s:`&lt; ${a}, ${a} to ${b}, &gt; ${b}: 3.`}));
group('[[Coverage ~~ Coverage]]');
mcq('Branch coverage','white','[[Code: if x > 10: A(). if y > 5: B(). Which test set gives branch coverage with the fewest tests? ~~ Code: if x > 10: A(). if y > 5: B(). Kaunsa test set sabse kam tests mein branch coverage deta hai?]]',[
 ['(20, 9), (3, 2)',1,'[[Right, both decisions are true once and false once. ~~ Sahi, dono decisions ek baar true, ek baar false.]]'],['(20, 9)',0,'[[No decision is false. ~~ Koi decision false nahi hua.]]'],['(20, 9), (30, 8)',0,'[[Still nothing is false. ~~ Ab bhi kuch false nahi.]]'],['(20, 9), (3, 9), (20, 2), (3, 2)',0,'[[It works, but that is path coverage with twice as many tests. ~~ Chalega, par ye path coverage hai, dugne tests ke saath.]]']],
 '[[Make both true, then both false. ~~ Dono true karo, phir dono false.]]','[[Two tests are enough: all true, then all false. ~~ Do tests kaafi hain: sab true, phir sab false.]]');
num('Multiple conditions','white',[[2],[3],[4]],n=>({
 q:`<p>[[A decision joins ${n} independent conditions with and. How many combinations does multiple condition coverage ask for? ~~ Ek decision ${n} alag conditions ko and se jodta hai. Multiple condition coverage kitne combinations maangta hai?]]</p>`,a:2**n,
 w:[[2,'[[That is enough for branch coverage. ~~ Itna branch coverage ke liye kaafi hai.]]'],[n+1,'[[Every condition doubles the number, it does not add one. ~~ Har condition ginti dugni karti hai, ek nahi jodti.]]']],
 h:'[[Each condition can be true or false. ~~ Har condition true ya false ho sakti hai.]]',s:`$2^{${n}}=${2**n}$.`}));
group('[[Kinds ~~ Prakaar]]');
mcq('Integration','integration','[[The lowest modules are ready and tested first. What do you need in addition? ~~ Sabse neeche ke modules taiyaar hain aur pehle test hote hain. Aur kya chahiye?]]',[
 ['[[Drivers ~~ Drivers]]',1,'[[Right, something must call them. ~~ Sahi, kisi ko unhe call karna hai.]]'],['[[Stubs ~~ Stubs]]',0,'[[Stubs replace modules below, and those are ready. ~~ Stubs neeche ke modules ki jagah hote hain, wo to taiyaar hain.]]'],['[[Nothing ~~ Kuch nahi]]',0,'[[That is big bang, with all modules ready. ~~ Wo big bang hai, jab sab taiyaar ho.]]'],['[[A beta test ~~ Beta test]]',0,'[[That comes long after integration. ~~ Wo integration ke bahut baad aata hai.]]']],
 '[[Is the missing module above or below? ~~ Gayab module upar hai ya neeche?]]','[[Bottom-up needs drivers above. ~~ Bottom-up mein upar drivers chahiye.]]');
multiq('Levels','levels','[[Which statements are true? ~~ Kaunse sahi hain?]]',[
 ['[[The customer does the acceptance test ~~ Acceptance test customer karta hai]]',1],['[[A smoke test is long and complete ~~ Smoke test lamba aur poora hota hai]]',0],['[[Beta testing uses people outside the company ~~ Beta testing mein company ke bahar ke log hote hain]]',1],['[[A unit test arranges, acts and asserts ~~ Unit test arrange, act aur assert karta hai]]',1]],
 '[[Smoke: does it run at all? ~~ Smoke: chalta bhi hai?]]','[[A smoke test is short, it only decides whether further testing makes sense. ~~ Smoke test chhota hai, sirf batata hai aage test karna theek hai ya nahi.]]');
};
