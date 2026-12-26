module.exports=({mc,mcq,multiq,group})=>{

mc('first',
 '[[Two friends each earn the same salary for the same years, but one starts saving at 23 and the other at 33. Why does the course stress starting early, even if the later saver saves more per month? ~~ Do friends same salary same years ke liye kamaate hain, par ek 23 saal mein saving shuru karta hai aur doosra 33 mein. Course early start par kyun zor deta hai, chahe baad wala har mahine zyada bhi save kare?]]',
 [
  ['[[The early saver\'s money compounds for more years, so returns themselves start earning returns sooner ~~ Early saver ka paisa zyada saalon ke liye compound hota hai, toh returns khud jaldi returns kamaane lagte hain]]',1,
   '[[Right — compounding means time in the market matters as much as, or more than, the amount saved each month. ~~ Sahi — compounding matlab market mein time utna hi, ya usse zyada, matter karta hai jitna har mahine save kiya gaya amount.]]'],
  ['[[The early saver definitely earns a higher salary over their career ~~ Early saver definitely apne career mein zyada salary kamaata hai]]',0,
   '[[Starting to save earlier says nothing about career salary growth — the advantage here is purely about compounding time. ~~ Jaldi saving shuru karna career salary growth ke baare mein kuch nahi batata — yahan advantage sirf compounding time ke baare mein hai.]]'],
  ['[[Banks offer better interest rates to younger savers ~~ Banks younger savers ko better interest rates dete hain]]',0,
   '[[Interest rates don\'t depend on the saver\'s age — the advantage comes from how long the money has to compound. ~~ Interest rates saver ki age par depend nahi karte — advantage iska hai ki paisa kitne time tak compound hota hai.]]']
 ],
 '[[Think about what compounding (A = P(1+r)^n) rewards: the amount, the rate, or the number of years n? ~~ Socho compounding (A = P(1+r)^n) kya reward karta hai: amount, rate, ya saalon ki sankhya n?]]',
 '[[In A = P(1+r)^n, n (the number of years invested) has an outsized effect — starting early gives compounding more time to work. ~~ A = P(1+r)^n mein, n (invest kiye gaye saalon ki sankhya) ka outsized effect hota hai — jaldi shuru karne se compounding ko zyada time milta hai kaam karne ke liye.]]');

group('[[Tax, careers and allocation ~~ Tax, careers aur allocation]]');

mcq('plan','plan',
 '[[A new employee ignores the old-vs-new tax regime choice and just accepts whatever the company\'s payroll system defaults to, every year. What does the course suggest about this? ~~ Ek new employee old-vs-new tax regime ke choice ko ignore karta hai aur jo bhi company ka payroll system default karta hai woh accept kar leta hai, har saal. Course isse kya suggest karta hai?]]',
 [
  ['[[This is a decision worth actively making each year, since it directly affects take-home pay ~~ Yeh ek decision hai jo har saal actively lena chahiye, kyunki yeh directly take-home pay affect karta hai]]',1,
   '[[Right — the regime choice and understanding deductions is something to actively decide, not default on. ~~ Sahi — regime choice aur deductions samajhna kuch aisa hai jo actively decide karna chahiye, default pe nahi chhodna.]]'],
  ['[[It doesn\'t matter which regime is picked, since tax works out the same either way ~~ Koi farak nahi padta kaunsa regime pick hua, kyunki tax dono tarah se same aata hai]]',0,
   '[[The regimes can result in different take-home pay depending on someone\'s deductions and income — it does matter which is chosen. ~~ Regimes alag take-home pay de sakte hain kisi ke deductions aur income ke hisaab se — kaunsa choose hua yeh matter karta hai.]]'],
  ['[[Only entrepreneurs need to think about tax regimes, not salaried employees ~~ Sirf entrepreneurs ko tax regimes ke baare mein sochna chahiye, salaried employees ko nahi]]',0,
   '[[The course applies this to anyone earning an income, salaried or not — it\'s not an entrepreneur-only concern. ~~ Course isse har kamaane wale par apply karta hai, salaried ho ya na ho — yeh sirf entrepreneur ka concern nahi hai.]]']
 ],
 '[[Think about whether a yearly financial decision should be left to a default, or actively chosen. ~~ Socho ki ek yearly financial decision default par chhodna chahiye, ya actively choose karna chahiye.]]',
 '[[Understanding your tax slab, deductions and the regime choice directly affects take-home pay — it\'s worth actively deciding each year. ~~ Apna tax slab, deductions aur regime choice samajhna directly take-home pay affect karta hai — yeh har saal actively decide karne layak hai.]]');

multiq('plan','plan',
 '[[Which of these reflect good asset allocation, as the course describes it? ~~ In mein se kaunse achhi asset allocation reflect karte hain, jaise course describe karta hai?]]',
 [
  ['[[Spreading savings across fixed deposits, equity and debt funds based on goals and risk tolerance ~~ Goals aur risk tolerance ke hisaab se savings ko fixed deposits, equity aur debt funds mein phaelaana]]',1],
  ['[[Putting all savings into one fixed deposit because it feels the safest ~~ Sab savings ek fixed deposit mein daal dena kyunki woh sabse safe lagta hai]]',0],
  ['[[Reviewing allocation periodically as goals and risk tolerance change ~~ Goals aur risk tolerance badalne par allocation ko periodically review karna]]',1],
  ['[[Choosing investments purely based on what a friend recommended, without considering your own goals ~~ Sirf ek friend ne jo recommend kiya uske basis par investments choose karna, apne goals consider kiye bina]]',0]
 ],
 '[[Good asset allocation is about spreading risk according to your own goals and tolerance, not chasing one "safe" option or someone else\'s choice. ~~ Achhi asset allocation apne goals aur tolerance ke hisaab se risk phailaane ke baare mein hai, ek "safe" option ya kisi aur ki choice ke peeche bhaagne ke baare mein nahi.]]',
 '[[Spreading across options based on your own goals and risk tolerance, and revisiting that over time, is good allocation; concentrating in one "safe" option or copying someone else\'s choice usually leaves money on the table. ~~ Apne goals aur risk tolerance ke hisaab se options mein phaelaana, aur time ke saath revisit karna, achhi allocation hai; ek "safe" option mein concentrate karna ya kisi aur ki choice copy karna usually paisa table par chhod deta hai.]]');

}
