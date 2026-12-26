const r1=v=>Math.round(v*10)/10;
module.exports=({group,num,mcq,multiq,mc})=>{
mc('which','[[A shop wants to try a new checkout on 2 percent of the customers first, and widen it if there are no problems. Which strategy is it? ~~ Dukaan naya checkout pehle 2 percent customers par aazmana chahti hai, aur dikkat na ho to badhana chahti hai. Kaunsi strategy?]]',[
 ['Canary',1,'[[Right, a small group goes first. ~~ Sahi, pehle ek chhota group.]]'],['Blue/green',0,'[[That switches everybody at once. ~~ Wo sabko ek saath badalta hai.]]'],['Versioned',0,'[[That lets users choose a version. ~~ Wo user ko version chunne deta hai.]]'],['[[Replace in place ~~ Wahi par badlo]]',0,'[[Everybody would get it. ~~ Sabko mil jaata.]]']],
 '[[Who gets it first? ~~ Pehle kise milta hai?]]','[[A small share first, then more: canary. ~~ Pehle thoda hissa, phir zyada: canary.]]');
group('[[Calculate ~~ Calculate karo]]');
num('Availability','monitoring',[[99.9],[99.5],[99]],p=>{const a=r1((100-p)/100*43200);return{
 q:`<p>[[A service promises ${p} percent availability. How many minutes of downtime does that allow in 30 days? ~~ Ek service ${p} percent availability ka vaada karti hai. 30 din mein kitne minute band rehna chalega?]]</p>`,a,
 w:[[r1((100-p)/100*1440),'[[That is only one day. ~~ Ye sirf ek din ka hai.]]'],[r1(p/100*43200),'[[That is the time it is up. ~~ Ye chalne ka waqt hai.]]']],
 h:'[[30 days have 43200 minutes. ~~ 30 din mein 43200 minute hote hain.]]',s:`43200 &times; ${r1(100-p)}/100 = ${a}.`}});
group('[[Choose ~~ Chuno]]');
mcq('Bad release','strategies','[[Which strategy lets you go back to the old version in seconds, because it still runs next door? ~~ Kaunsi strategy mein purane version par seconds mein wapas ja sakte ho, kyunki wo bagal mein chal raha hota hai?]]',[
 ['Blue/green',1,'[[Right, switch the traffic back. ~~ Sahi, traffic wapas switch karo.]]'],['[[Replace in place ~~ Wahi par badlo]]',0,'[[The old version is gone, you must release again. ~~ Purana version gaya, dobara release karna padega.]]'],['[[Bare metal ~~ Bare metal]]',0,'[[That is hosting, not a release strategy. ~~ Ye hosting hai, release strategy nahi.]]'],['[[A beta test ~~ Beta test]]',0,'[[That says who tests, not how to release. ~~ Wo batata hai kaun test kare, release kaise ho nahi.]]']],
 '[[Think of two identical environments. ~~ Do ek jaise environments socho.]]','[[Blue and green are two copies, and the switch decides which one is live. ~~ Blue aur green do copy hain, switch tay karta hai kaun live hai.]]');
mcq('Hosting','hosting','[[A small team wants to upload its web app and not look after servers or operating systems. Which option? ~~ Chhoti team web app upload karna chahti hai, servers ya operating system nahi sambhalna. Kaunsa option?]]',[
 ['PaaS',1,'[[Right, you look after only app and data. ~~ Sahi, sirf app aur data tumhara.]]'],['IaaS',0,'[[You would look after the operating system. ~~ Operating system tumhe sambhalna padta.]]'],['[[Bare metal ~~ Bare metal]]',0,'[[That is the most work of all. ~~ Ismein sabse zyada kaam hai.]]'],['SaaS',0,'[[That is a finished program, not a place for your app. ~~ Ye bana-banaya program hai, tumhari app ki jagah nahi.]]']],
 '[[Who looks after the operating system? ~~ Operating system kaun sambhalta hai?]]','[[PaaS takes the machines and the system, you bring the app. ~~ PaaS machines aur system sambhalta hai, tum app laate ho.]]');
multiq('Monitoring','monitoring','[[Which statements are true? ~~ Kaunse sahi hain?]]',[
 ['[[The average can hide slow requests ~~ Average dheemi requests ko chhupa sakta hai]]',1],['[[Continuous integration builds and tests on every push ~~ Continuous integration har push par build aur test karta hai]]',1],['[[Staging is the live environment ~~ Staging live environment hai]]',0],['[[More alarms are always better ~~ Zyada alarm hamesha behtar]]',0]],
 '[[Who must act on an alarm? ~~ Alarm par kise kuch karna hai?]]','[[Production is the live one, and too many alarms get ignored. ~~ Production live hota hai, aur bahut alarm ignore ho jaate hain.]]');
};
