const G=require('../graph.js');
module.exports=({group,num,mcq,multiq,mc})=>{
mc('server','[[A form allows only ages 18 to 99, checked by a script in the browser. The server checks nothing. What is the best conclusion? ~~ Form sirf 18 se 99 ki age leta hai, jaanch browser ki script karti hai. Server kuch nahi jaanchta. Sabse sahi nateeja?]]',[
 ['[[The server must check the age too ~~ Server ko bhi age jaanchni chahiye]]',1,'[[Right. A request can come without the form. ~~ Sahi. Request bina form ke bhi aa sakti hai.]]'],['[[The script is enough ~~ Script kaafi hai]]',0,'[[Only for users who use the form. ~~ Sirf un users ke liye jo form use karte hain.]]'],['[[The script should go ~~ Script hata do]]',0,'[[It still gives honest users a quick answer. ~~ Wo imaandaar user ko jaldi jawab deti hai.]]'],['[[Use a hidden field ~~ Hidden field lagao]]',0,'[[Hidden is not protected. ~~ Hidden matlab surakshit nahi.]]']],
 '[[Who controls the browser? ~~ Browser kiske haath mein hai?]]','[[The browser belongs to the user, so its checks are a service, not a defence. ~~ Browser user ka hai, isliye uski jaanch suvidha hai, bachaav nahi.]]');
group('[[Work it out ~~ Nikalo]]');
num('Pages from an expression','atomic',[[2,3],[3,2],[3,4]],(a,b)=>({
 q:`<p>[[A page has the component expression p1 · (${Array.from({length:a},(_,i)=>'a'+(i+1)).join(' | ')}) · (${Array.from({length:b},(_,i)=>'b'+(i+1)).join(' | ')}) · p2. How many different pages can the server send? ~~ Page ka component expression hai p1 · (${Array.from({length:a},(_,i)=>'a'+(i+1)).join(' | ')}) · (${Array.from({length:b},(_,i)=>'b'+(i+1)).join(' | ')}) · p2. Server kitne alag pages bhej sakta hai?]]</p>`,a:a*b,
 w:[[a+b,'[[Every choice of the first bracket meets every choice of the second. ~~ Pehle bracket ka har option doosre ke har option se milta hai.]]'],[a+b+2,'[[That is the number of atomic sections. ~~ Ye atomic sections ki ginti hai.]]']],
 h:'[[The parts p1 and p2 are always there. ~~ p1 aur p2 hamesha hote hain.]]',s:`<p>${a} × ${b} = ${a*b}.</p>`}));
num('Edge coverage of a site','static',[['A-B, A-C, B-D, C-D, D-A'],['H-P, P-Q, Q-P, P-H, H-R'],['A-B, B-C, C-A, B-D, D-B, A-D']],t=>{const g=G.parse(t);return{
 q:`<p>[[Links between static pages: ${t}. How many requirements does edge coverage give? ~~ Static pages ke links: ${t}. Edge coverage se kitni requirements banti hain?]]</p>`,a:g.E.length,
 w:[[g.N.length,'[[That is the number of pages. ~~ Ye pages ki ginti hai.]]']],h:'[[Each link is a requirement. ~~ Har link ek requirement hai.]]',s:`<p>${g.E.length}.</p>`}});
group('[[Understand ~~ Samjho]]');
mcq('Edges of the ATG','atg','[[The user presses the Back button of the browser. Which transition is it? ~~ User browser ka Back button dabata hai. Kaunsa transition hai?]]',[
 ['Operational',1,'[[Right, it comes from the browser, not from the page. ~~ Sahi, ye browser se aata hai, page se nahi.]]'],['Simple link',0,'[[No link of the page was used. ~~ Page ka koi link use nahi hua.]]'],['Form link',0,'[[No form was sent. ~~ Koi form nahi bheja gaya.]]'],['Redirect',0,'[[A redirect comes from the server. ~~ Redirect server se aata hai.]]']],
 '[[Who causes the move: page, server or browser? ~~ Move kisne karaya: page, server ya browser?]]','[[Back, reload and typed URLs are operational transitions. ~~ Back, reload aur likha hua URL operational transitions hain.]]');
multiq('Web applications','web','[[Which statements are true? ~~ Kaunse sahi hain?]]',[
 ['[[HTTP itself does not remember earlier requests ~~ HTTP khud pichhli requests yaad nahi rakhta]]',1],['[[An atomic section may be sent in part ~~ Atomic section aadha bhi bheja ja sakta hai]]',0],['[[A dynamic page can look different for two users ~~ Dynamic page do users ko alag dikh sakta hai]]',1],['[[Session data finds rare cases best ~~ Session data kam hone wale cases sabse achhe pakadta hai]]',0]],
 '[[Atomic means all or nothing. ~~ Atomic matlab poora ya kuch nahi.]]','[[Session data repeats what users usually do, so rare cases are missing. ~~ Session data wahi dohrata hai jo users aam taur par karte hain, kam hone wale cases chhoot jaate hain.]]');
};
