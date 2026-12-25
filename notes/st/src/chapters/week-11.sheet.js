const mem={
 web:'[[HTTP forgets, the session remembers. ~~ HTTP bhoolta hai, session yaad rakhta hai.]]',
 bypass:'[[Never trust the browser. ~~ Browser par kabhi bharosa mat karo.]]',
 atomic:'[[Dot: then. Bar: or. Star: again. Braces: inside. ~~ Dot: phir. Bar: ya. Star: baar-baar. Braces: andar.]]'};
module.exports={mem,sheet:[['Requests',[
 ['State','[[between two pages ~~ do pages ke beech]]','\\text{cookie, session, hidden field}','web','web'],
 ['Bypass testing','[[inputs with browser checks ~~ browser ki jaanch wale inputs]]','\\text{break one check, ask the server}','bypass','bypass'],
 ['Session data','[[a site with users ~~ users wali site]]','\\text{replay, mix, change}','[[Cheap, but only the usual ways. ~~ Sasta, par sirf aam raaste.]]','session']]],
 ['Models',[
 ['Component expression','[[one dynamic page ~~ ek dynamic page]]','p_1\\cdot(p_2\\mid p_3)\\cdot p_4^*','atomic','atomic'],
 ['ATG','[[the whole application ~~ poori application]]','\\text{component}\\to\\text{component}','[[Five kinds of edges, do not forget Back. ~~ Paanch tarah ke edges, Back mat bhoolo.]]','atg']]]],
mistakes:['[[Treating a hidden field as safe. ~~ Hidden field ko surakshit maan lena.]]','[[Forgetting that p* also means zero times. ~~ Bhoolna ki p* mein zero baar bhi aata hai.]]','[[Drawing the ATG without operational transitions. ~~ ATG mein operational transitions na banana.]]']};
