module.exports=({mc,mcq,multiq,group})=>{

mc('first',
 '[[A teammate nods along in a meeting but then doesn\'t do what was agreed. Which channel contradicted which? ~~ Ek teammate meeting mein nod karta hai par phir jo agree hua woh nahi karta. Kaunsa channel kis se contradict hua?]]',
 [
  ['[[Non-verbal agreement contradicted by a lack of follow-through ~~ Non-verbal agreement, follow-through na hone se contradict hua]]',1,
   '[[Right — the nod (non-verbal) signalled agreement, but the later action told the real story. ~~ Sahi — nod (non-verbal) ne agreement signal kiya, par baad ka action asli kahani bataata hai.]]'],
  ['[[Written communication contradicted by verbal communication ~~ Written communication, verbal se contradict hua]]',0,
   '[[No written message was involved here — the nod is non-verbal, the missed follow-through is action, not writing. ~~ Yahan koi written message involved nahi tha — nod non-verbal hai, follow-through na hona action hai, writing nahi.]]'],
  ['[[Visual communication contradicted by physical barriers ~~ Visual communication, physical barriers se contradict hua]]',0,
   '[[There was no chart or diagram here, so visual communication doesn\'t apply. ~~ Yahan koi chart ya diagram nahi tha, toh visual communication apply nahi hoti.]]']
 ],
 '[[Think about which of the four types (verbal, written, non-verbal, visual) a nod belongs to. ~~ Socho ek nod in 4 types (verbal, written, non-verbal, visual) mein se kaunse mein aata hai.]]',
 '[[A nod is non-verbal; the real signal of agreement is whether the action matches it later. ~~ Ek nod non-verbal hota hai; agreement ka asli signal yeh hai ki baad mein action usse match karta hai ya nahi.]]');

group('[[Barriers and the 10 Cs ~~ Barriers aur 10 Cs]]');

mcq('tenc','tenc',
 '[[A manager sends a one-line email: "Fix this." Which of the 10 Cs is most clearly missing? ~~ Ek manager ek line ka email bhejta hai: "Fix this." 10 Cs mein se kaunsa sabse zyada miss hai?]]',
 [
  ['[[Complete — it doesn\'t say what to fix, by when, or why ~~ Complete — yeh nahi batata kya fix karna hai, kab tak, ya kyun]]',1,
   '[[Right — the message is short but leaves out the information the receiver actually needs to act. ~~ Sahi — message chhota hai par receiver ko act karne ke liye jo information chahiye woh miss hai.]]'],
  ['[[Correct — the grammar and spelling are wrong ~~ Correct — grammar aur spelling galat hai]]',0,
   '[[The grammar is fine; the problem is missing information, not accuracy. ~~ Grammar theek hai; problem missing information hai, accuracy nahi.]]'],
  ['[[Confidence — the sender sounds unsure ~~ Confidence — sender unsure lag raha hai]]',0,
   '[[The sender sounds direct, even blunt — confidence isn\'t the gap here. ~~ Sender direct lag raha hai, blunt bhi — confidence yahan gap nahi hai.]]']
 ],
 '[[Ask what the receiver would need to actually act correctly. ~~ Socho receiver ko sahi se act karne ke liye kya chahiye hoga.]]',
 '[[A complete message says what, why and by when — a bare instruction leaves the receiver guessing. ~~ Ek complete message batata hai kya, kyun aur kab tak — ek bare instruction receiver ko guess karne chhod deta hai.]]');

multiq('barriers','barriers',
 '[[Which of these are examples of an organizational barrier to communication? ~~ In mein se kaunse organizational barrier ke example hain?]]',
 [
  ['[[A message loses detail as it passes through four layers of managers ~~ Ek message detail kho deta hai jab 4 managers ke through pass hota hai]]',1],
  ['[[A call drops for ten seconds during a key point ~~ Ek call 10 second ke liye drop hoti hai important point ke time]]',0],
  ['[[Unclear reporting lines mean no one knows who approves a decision ~~ Unclear reporting lines ki wajah se pata nahi kaun decision approve karta hai]]',1],
  ['[[A new hire doesn\'t understand the team\'s acronyms yet ~~ Ek naya hire team ke acronyms abhi samajhta nahi]]',0]
 ],
 '[[Organizational barriers come from how the company or team is structured, not from language or physical noise. ~~ Organizational barriers company ya team ke structure se aate hain, language ya physical noise se nahi.]]',
 '[[Too many layers and unclear reporting lines are structural (organizational) problems; a dropped call is physical, and unfamiliar acronyms are a language barrier. ~~ Zyada layers aur unclear reporting structural (organizational) problems hain; dropped call physical hai, aur anjaan acronyms language barrier hai.]]');

group('[[Active listening ~~ Active listening]]');

mcq('types','types',
 '[[In a standup, a colleague says "I\'m blocked." The most active-listening response is: ~~ Standup mein ek colleague kehta hai "I\'m blocked." Sabse active-listening wala response kya hai?]]',
 [
  ['[[\u201cSo you\u2019re blocked on the API key \u2014 what have you tried so far?\u201d ~~ \u201cToh aap API key par blocked ho \u2014 ab tak kya try kiya hai?\u201d]]',1,
   '[[Right — reflecting back what you heard, then asking before jumping to a fix, is active listening. ~~ Sahi — jo suna woh reflect karna, phir fix se pehle poochna, yahi active listening hai.]]'],
  ['[[\u201cJust restart your laptop, that usually fixes it.\u201d ~~ \u201cBas laptop restart karo, usually fix ho jata hai.\u201d]]',0,
   '[[This jumps straight to a fix without first understanding the actual block — that\'s replying, not listening. ~~ Yeh seedha fix pe jaata hai bina asli block samjhe — yeh reply hai, listening nahi.]]'],
  ['[[Staying silent and moving to the next person\'s update ~~ Chup rehna aur next person ke update par move karna]]',0,
   '[[Silence without any acknowledgement isn\'t active listening either — the person gets no signal they were heard. ~~ Bina kisi acknowledgement ke chup rehna bhi active listening nahi hai — person ko signal nahi milta ki suna gaya.]]']
 ],
 '[[Active listening always reflects back before offering a solution. ~~ Active listening hamesha solution dene se pehle reflect back karta hai.]]',
 '[[Reflecting the problem back, then asking a clarifying question, confirms understanding before jumping to advice. ~~ Problem ko reflect back karna, phir clarifying question poochna, advice se pehle understanding confirm karta hai.]]');

}
