module.exports=({mc,mcq,multiq,group})=>{

mc('first',
 '[[A fielding captain plans the field for a whole spell, notes why he set it that way, and adjusts as the match changes. Why does the course call this "engineering sense" even though he isn\'t an engineer? ~~ Ek fielding captain poore spell ke liye field plan karta hai, note karta hai ki usne use waise kyun set kiya, aur match badalne par adjust karta hai. Course ise "engineering sense" kyun kehta hai chahe woh engineer na ho?]]',
 [
  ['[[Engineering sense is a way of approaching problems — planning, documenting, adjusting — not a job title ~~ Engineering sense problems ko approach karne ka tareeka hai — planning, documenting, adjusting — job title nahi]]',1,
   '[[Right — the plan-document-adjust loop is what defines engineering sense, regardless of profession. ~~ Sahi — plan-document-adjust loop hi engineering sense ko define karta hai, profession ke bina.]]'],
  ['[[Only people with engineering degrees can show engineering sense ~~ Sirf engineering degree wale log hi engineering sense dikha sakte hain]]',0,
   '[[The course explicitly frames this as a way of thinking available to anyone, not tied to a formal degree. ~~ Course explicitly ise sochne ka ek tareeka frame karta hai jo kisi ke bhi liye available hai, ek formal degree se tied nahi.]]'],
  ['[[The captain happens to also have a technical background ~~ Captain ka bhi ek technical background hai]]',0,
   '[[Nothing in the example mentions the captain\'s background — the point is the behaviour itself, not his credentials. ~~ Example mein captain ke background ke baare mein kuch mention nahi hai — point behaviour khud hai, uski credentials nahi.]]']
 ],
 '[[Focus on what the captain is actually doing (plan, document, adjust), not his job title. ~~ Focus karo captain actually kya kar raha hai (plan, document, adjust), uska job title nahi.]]',
 '[[Engineering sense is defined by planning, documenting and continuously improving — a behaviour, not a credential. ~~ Engineering sense planning, documenting aur continuously improve karne se define hota hai — ek behaviour, ek credential nahi.]]');

group('[[Collaboration and breaking problems down ~~ Collaboration aur problems todna]]');

mcq('collab','collab',
 '[[A developer refuses to let anyone review their code before deployment, saying "I know it works." What risk does the course say this ignores? ~~ Ek developer kisi ko bhi apna code review karne se mana karta hai deployment se pehle, kehta hai "Mujhe pata hai yeh kaam karta hai." Course kehta hai yeh kaunsa risk ignore karta hai?]]',
 [
  ['[[A second perspective often catches blind spots the original author can\'t see ~~ Ek second perspective aksar woh blind spots pakadta hai jo original author nahi dekh sakta]]',1,
   '[[Right — technical auditing exists precisely because self-review misses what a second set of eyes catches. ~~ Sahi — technical auditing isi liye hoti hai kyunki self-review woh miss kar deta hai jo ek second set of eyes pakadta hai.]]'],
  ['[[Reviews are mainly a formality with no real benefit ~~ Reviews mostly ek formality hain jiska koi real benefit nahi]]',0,
   '[[The course presents review and auditing as genuinely useful for catching issues early, not as empty process. ~~ Course review aur auditing ko genuinely useful bataata hai issues ko jaldi pakadne ke liye, empty process ke roop mein nahi.]]'],
  ['[[Only junior developers need their code reviewed ~~ Sirf junior developers ko apna code review karwaana chahiye]]',0,
   '[[The principle applies regardless of seniority — anyone\'s own work can have blind spots they can\'t see themselves. ~~ Principle seniority ke bina apply hota hai — kisi ke bhi apne kaam mein blind spots ho sakte hain jo woh khud nahi dekh sakta.]]']
 ],
 '[[Think about why a second perspective helps even when the author is confident. ~~ Socho ki ek second perspective kyun madad karta hai chahe author confident ho.]]',
 '[[A second perspective catches blind spots in your own work that you can\'t see — that\'s the value of auditing and review, regardless of confidence or seniority. ~~ Ek second perspective aapke apne kaam mein woh blind spots pakadta hai jo aap khud nahi dekh sakte — yahi auditing aur review ki value hai, confidence ya seniority ke bina.]]');

multiq('breaking','breaking',
 '[[A team breaks a large feature request into smaller tickets, strips away unnecessary detail to see its core shape, and groups similar tickets by type. Which problem-solving steps does this show? ~~ Ek team ek badi feature request ko chhote tickets mein todti hai, unnecessary detail hata kar core shape dekhti hai, aur similar tickets ko type ke hisaab se group karti hai. Yeh kaunse problem-solving steps dikhaata hai?]]',
 [
  ['[[Abstraction — stripping detail to see the core shape ~~ Abstraction — detail hata kar core shape dekhna]]',1],
  ['[[Deconstruction — breaking into smaller pieces ~~ Deconstruction — chhote pieces mein todna]]',1],
  ['[[Verification — testing whether the final solution works ~~ Verification — final solution kaam karta hai ya nahi test karna]]',0],
  ['[[Taxonomy — classifying the pieces so similar ones reuse a solution ~~ Taxonomy — pieces classify karna taaki similar wale ek solution reuse karein]]',1]
 ],
 '[[Match each action in the scenario to one of: abstracting, specifying, deconstructing, classifying (taxonomy). ~~ Scenario ke har action ko in mein se ek se match karo: abstracting, specifying, deconstructing, classifying (taxonomy).]]',
 '[[Stripping away detail is abstraction, breaking into smaller tickets is deconstruction, and grouping similar tickets is taxonomy — verification (testing a final solution) isn\'t described here. ~~ Detail hataana abstraction hai, chhote tickets mein todna deconstruction hai, aur similar tickets ko group karna taxonomy hai — verification (ek final solution test karna) yahan describe nahi hua.]]');

}
