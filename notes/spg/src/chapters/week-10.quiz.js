module.exports=({mc,mcq,multiq,group})=>{

mc('first',
 '[[A coach fixes one batsman\'s technique without checking how it affects the batting order or the team\'s required run rate, and results get worse. What does this show about systems? ~~ Ek coach ek batsman ki technique fix karta hai bina check kiye ki yeh batting order ya team ki required run rate ko kaise affect karta hai, aur results aur kharab ho jaate hain. Yeh systems ke baare mein kya dikhaata hai?]]',
 [
  ['[[Parts interact, so changing one part without understanding the whole can make things worse ~~ Parts interact karte hain, toh poore ko samjhe bina ek part change karna cheezein aur kharab kar sakta hai]]',1,
   '[[Right — the net run rate depends on how parts interact, not just one batsman\'s average in isolation. ~~ Sahi — net run rate iska depend karta hai ki parts kaise interact karte hain, sirf ek batsman ka average isolation mein nahi.]]'],
  ['[[The coach should never change anyone\'s technique ~~ Coach ko kabhi kisi ki technique change nahi karni chahiye]]',0,
   '[[The lesson isn\'t to avoid change — it\'s to understand the system\'s connections before making one. ~~ Lesson change avoid karna nahi hai — yeh hai ki ek change karne se pehle system ke connections samjho.]]'],
  ['[[This particular batsman was simply not talented enough ~~ Yeh particular batsman simply itna talented nahi tha]]',0,
   '[[The scenario is about a systemic interaction effect, not a judgment on individual talent. ~~ Scenario ek systemic interaction effect ke baare mein hai, individual talent ke judgment ke baare mein nahi.]]']
 ],
 '[[Think about whether the result is explained by one part alone, or by how parts interact. ~~ Socho ki result ek part se akela explain hota hai, ya parts kaise interact karte hain usse.]]',
 '[[Systems thinking means looking at the whole and the connections between parts — fixing one part in isolation can have unintended effects elsewhere. ~~ Systems thinking matlab poore ko aur parts ke beech connections ko dekhna — ek part ko isolation mein fix karne ka kahin aur unintended effect ho sakta hai.]]');

group('[[Becoming a systems thinker ~~ Systems thinker banna]]');

mcq('becoming','becoming',
 '[[A manager blames one developer for a recurring bug, without asking whether the review process or the deployment pipeline is actually the broken part. What systems-thinking habit is missing? ~~ Ek manager ek recurring bug ke liye ek developer ko blame karta hai, bina yeh poochhe ki review process ya deployment pipeline hi broken part hai ya nahi. Kaunsi systems-thinking habit missing hai?]]',
 [
  ['[[Resisting the urge to blame one person when the whole process may be broken ~~ Ek insaan ko blame karne ki urge resist karna jab poora process hi broken ho sakta hai]]',1,
   '[[Right — systems thinking looks at the whole process for feedback loops and broken steps, rather than assigning blame to one part. ~~ Sahi — systems thinking poore process ko feedback loops aur broken steps ke liye dekhta hai, ek part ko blame assign karne ke bajaye.]]'],
  ['[[Asking the developer to work faster ~~ Developer se fast kaam karne ko kehna]]',0,
   '[[This treats the symptom at the individual level without examining whether the process itself is the real cause. ~~ Yeh symptom ko individual level par treat karta hai bina yeh examine kiye ki asal cause process khud hai ya nahi.]]'],
  ['[[Giving the developer more training on the specific bug ~~ Developer ko us specific bug par zyada training dena]]',0,
   '[[More training on one bug doesn\'t address whether a systemic process issue is causing it to recur. ~~ Ek bug par zyada training yeh address nahi karta ki ek systemic process issue hi use recur karwa raha hai ya nahi.]]']
 ],
 '[[Think about whether the fix targets a person or examines the whole process for a feedback loop. ~~ Socho ki fix ek person ko target karta hai ya poore process ko ek feedback loop ke liye examine karta hai.]]',
 '[[A systems thinker checks whether a recurring problem comes from the process itself before blaming one person. ~~ Ek systems thinker check karta hai ki ek recurring problem process se hi aata hai ya nahi, ek insaan ko blame karne se pehle.]]');

multiq('practice','practice',
 '[[Which of these reflect good systems-thinking practice before making a change? ~~ In mein se kaunse achhi systems-thinking practice reflect karte hain ek change karne se pehle?]]',
 [
  ['[[Mapping out who and what the change touches before making it ~~ Change karne se pehle map karna ki yeh kisko aur kya touch karta hai]]',1],
  ['[[Making the largest possible change immediately to save time ~~ Time bachane ke liye seedha sabse bada possible change karna]]',0],
  ['[[Preferring a small, reversible change you can observe first ~~ Ek small, reversible change prefer karna jo pehle observe kiya ja sake]]',1],
  ['[[Ignoring downstream effects since they rarely matter ~~ Downstream effects ignore karna kyunki woh rarely matter karte hain]]',0]
 ],
 '[[Good systems-thinking practice favours small, observable, reversible steps over large, irreversible ones. ~~ Achhi systems-thinking practice large, irreversible steps ke bajaye small, observable, reversible steps favour karti hai.]]',
 '[[Mapping what a change touches and preferring small, reversible, observable changes reduces the risk of unintended side effects. ~~ Ek change kya touch karta hai yeh map karna aur small, reversible, observable changes prefer karna unintended side effects ke risk ko kam karta hai.]]');

}
