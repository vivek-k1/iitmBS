const mem={
 deploy:'[[Switch all, try a few, or let users choose. ~~ Sab badlo, thode par aazmao, ya user chune.]]',
 host:'[[Down the list you do less, and you decide less. ~~ List mein neeche jaate ho to kaam kam, faisle bhi kam.]]',
 monitor:'[[Measure first, then fix. ~~ Pehle naapo, phir theek karo.]]'};
module.exports={mem,sheet:[['Release',[
 ['Strategies','[[a new version ~~ naya version]]','\\text{blue/green},\\ \\text{canary},\\ \\text{versioned}','deploy','strategies'],
 ['Environments','[[before the users ~~ users se pehle]]','\\text{dev}\\to\\text{staging}\\to\\text{prod}','[[Staging is a copy of production. ~~ Staging production ki nakal hai.]]','environments']]],
 ['Run',[
 ['Hosting','[[where does it run? ~~ kahan chalega?]]','\\text{bare metal}>\\text{IaaS}>\\text{PaaS}>\\text{SaaS}','host','hosting'],
 ['Downtime','[[a promise of availability ~~ availability ka vaada]]','43200\\,(1-p)\\ \\text{min in 30 days}','monitor','monitoring']]]],
mistakes:['[[Calling staging the live environment. ~~ Staging ko live environment kehna.]]','[[Taking continuous delivery for continuous deployment. ~~ Continuous delivery aur deployment mila dena.]]','[[Quoting the average and forgetting the slow ones. ~~ Sirf average batana aur dheemi requests bhool jaana.]]']};
