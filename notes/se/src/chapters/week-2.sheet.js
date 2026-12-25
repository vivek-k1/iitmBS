const mem={
 users:'[[Often, sometimes, only affected. ~~ Aksar, kabhi-kabhi, sirf asar.]]',
 kinds:'[[Does it, or does it well? ~~ Karta hai, ya achhe se karta hai?]]',
 story:'[[Who, what, why. Then: scene, action, result. ~~ Kaun, kya, kyun. Phir: haalat, kaam, nateeja.]]'};
module.exports={mem,sheet:[['Finding out',[
 ['Users','[[at the start ~~ shuru mein]]','\\text{primary, secondary, tertiary}','users','users'],
 ['Interview or questionnaire','[[why, or how many ~~ kyun, ya kitne]]','\\text{few, deep}\\mid\\text{many, short}','[[Talk to few, count many. ~~ Kam se baat, bahuton ki ginti.]]','gather'],
 ['Observation','[[people cannot say it ~~ log bata nahi paate]]','\\text{do}\\ne\\text{say}','[[Trust the hands, not the words. ~~ Haath dekho, baatein nahi.]]','gather']]],
 ['Writing down',[
 ['Functional or not','[[sort the wishes ~~ khwahish chhaantna]]','\\text{what}\\mid\\text{how well}','kinds','kinds'],
 ['User story','[[agile teams ~~ agile teams]]','\\text{As a, I want, so that}','story','stories'],
 ['SMART','[[check a story ~~ story jaanchna]]','\\text{S, M, A, R, T}','[[Clear, testable, small, useful, limited. ~~ Saaf, testable, chhoti, kaam ki, waqt mein.]]','smart']]]],
mistakes:['[[Writing the reason as a second wish. "So that" must name a benefit. ~~ Wajah ki jagah doosri khwahish likhna. "So that" mein fayda hona chahiye.]]','[[Calling a speed limit functional because the sentence contains a function. ~~ Speed ki limit ko functional kehna kyunki sentence mein function hai.]]','[[Taking stakeholders for users only. ~~ Stakeholder ko sirf user samajhna.]]']};
