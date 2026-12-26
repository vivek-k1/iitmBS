module.exports=({mc,mcq,multiq,group})=>{

mc('first',
 '[[Which pair below shows the shift from casual to professional communication, with the same person and same day? ~~ In mein se kaunsa pair casual se professional communication ka shift dikhata hai, same person aur same din ke saath?]]',
 [
  ['[[A coach joking with a junior player at practice, then giving a formal report to the match umpire ~~ Ek coach practice mein junior player se joke karta hai, phir match umpire ko ek formal report deta hai]]',1,
   '[[Right — same coach, same day, but two different registers suited to two different audiences and purposes. ~~ Sahi — same coach, same din, par 2 alag registers 2 alag audiences aur purposes ke liye.]]'],
  ['[[Two players chatting casually before and after a match ~~ Do players match se pehle aur baad mein casually chat karte hain]]',0,
   '[[Both instances here are casual — there\'s no shift to a professional register. ~~ Yahan dono instances casual hain — professional register mein koi shift nahi hai.]]'],
  ['[[A coach giving the same formal speech to the team twice ~~ Ek coach team ko same formal speech 2 baar deta hai]]',0,
   '[[This is the same register repeated, not a shift between casual and professional. ~~ Yeh same register repeat hai, casual aur professional ke beech shift nahi.]]']
 ],
 '[[Look for one person switching tone for two different audiences. ~~ Ek person dhundo jo 2 alag audiences ke liye tone switch karta hai.]]',
 '[[Professional communication is audience-aware — the same person adapts register depending on who they\'re speaking to and why. ~~ Professional communication audience-aware hoti hai — same person register adapt karta hai iske hisaab se ki kisse baat kar raha hai aur kyun.]]');

group('[[Presentations ~~ Presentations]]');

mcq('present','present',
 '[[A speaker\'s slide has every sentence they plan to say, word for word. What\'s the likely effect? ~~ Ek speaker ki slide mein woh har sentence hai jo woh bolne wala hai, word for word. Likely effect kya hoga?]]',
 [
  ['[[The audience reads the slide instead of listening to the speaker ~~ Audience speaker ko sunne ke bajaye slide padhti hai]]',1,
   '[[Right — a slide that repeats the speech word for word competes with the speaker instead of supporting them. ~~ Sahi — ek slide jo speech ko word-for-word repeat karti hai, speaker ko support karne ke bajaye compete karti hai.]]'],
  ['[[The presentation becomes clearer because everything is written down ~~ Presentation clear ho jaati hai kyunki sab kuch likha hai]]',0,
   '[[Writing everything down doesn\'t add clarity — it pulls focus away from the speaker, who should be adding value beyond the text. ~~ Sab kuch likhna clarity nahi badhaata — yeh focus speaker se hata deta hai, jisse text se zyada value add karni chahiye.]]'],
  ['[[The audience remembers the talk better because of the repetition ~~ Audience talk ko better yaad rakhti hai repetition ki wajah se]]',0,
   '[[Reading the same words off a slide while they\'re spoken doesn\'t improve memory — it usually causes people to tune out one channel. ~~ Jo bola ja raha hai wahi slide pe padhna memory improve nahi karta — usually log ek channel ko tune out kar dete hain.]]']
 ],
 '[[Think about what competes for the audience\'s attention. ~~ Socho audience ka attention kiske saath compete karta hai.]]',
 '[[Slides should support the spoken point, not duplicate it — duplication splits attention between reading and listening. ~~ Slides ko spoken point support karna chahiye, usse duplicate nahi karna chahiye — duplication attention ko reading aur listening ke beech baant deta hai.]]');

mcq('report','report',
 '[[A junior engineer writes a bug report in the exact order they debugged it — five paragraphs of attempts before finally stating the root cause in the last line. What\'s the issue? ~~ Ek junior engineer bug report usi order mein likhta hai jis order mein debug kiya — 5 paragraphs attempts ke, aakhir mein last line mein root cause batata hai. Issue kya hai?]]',
 [
  ['[[The report is organized chronologically, not by what the reader needs first ~~ Report chronologically organize hai, reader ko pehle kya chahiye uske hisaab se nahi]]',1,
   '[[Right — a reader skimming the report would miss the root cause entirely since it\'s buried at the end. ~~ Sahi — report skim karne wala reader root cause bilkul miss kar dega kyunki woh end mein dafan hai.]]'],
  ['[[The report is too short to be useful ~~ Report zyada chhota hai useful hone ke liye]]',0,
   '[[Length isn\'t the problem described here — the order of information is. ~~ Yahan length problem nahi hai — information ka order problem hai.]]'],
  ['[[The report uses too much technical jargon ~~ Report mein zyada technical jargon use hua hai]]',0,
   '[[Jargon isn\'t mentioned as an issue here — the structural order of the report is. ~~ Jargon yahan issue ke roop mein mention nahi hai — report ka structural order issue hai.]]']
 ],
 '[[A good report leads with what the reader needs most, not with how the writer got there. ~~ Ek achhi report reader ko sabse zyada kya chahiye usse lead karti hai, writer wahan kaise pahuncha usse nahi.]]',
 '[[Reports should be organized by reader priority (most important first), not by the chronological order of discovery. ~~ Reports reader priority ke hisaab se organize honi chahiye (sabse important pehle), discovery ke chronological order ke hisaab se nahi.]]');

}
