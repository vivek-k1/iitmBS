const mem={
 adagrad:'[[Divide the step by the root of all past squared gradients. Rare features get bigger steps, but the rate only falls. ~~ Kadam ko ab tak ke varg gradients ke jod ke vargmool se bhaag do. Durlabh features ko bade kadam, par rate sirf girti hai.]]',
 rmsprop:'[[Same, but with a decaying average, so the rate can recover. ~~ Wahi, par ghatte average ke saath, isliye rate wapas uth sakti hai.]]',
 adam:'[[Momentum m, scale v, both bias-corrected. ~~ Momentum m, scale v, dono bias-corrected.]]'};
module.exports={mem,sheet:[['Adaptive methods',[
 ['AdaGrad','[[sparse data ~~ sparse data]]','v_t=v_{t-1}+g^2,\\ w\\leftarrow w-\\dfrac{\\eta g}{\\sqrt{v_t}+\\epsilon}','adagrad','adagrad'],
 ['RMSProp','[[forgets old gradients ~~ purane gradients bhoolta hai]]','v_t=\\beta v_{t-1}+(1-\\beta)g^2','rmsprop','rmsprop'],
 ['Adam','[[the usual first choice ~~ aam pehli pasand]]','\\hat m=\\dfrac{m}{1-\\beta_1^t},\\ \\hat v=\\dfrac{v}{1-\\beta_2^t}','adam','adam'],
 ['Defaults','[[Adam ~~ Adam]]','\\beta_1=0.9,\\ \\beta_2=0.999,\\ \\epsilon=10^{-8}','[[eta about 0.001. ~~ eta lagbhag 0.001.]]','adam']]],
 ['Schedules',[
 ['Step decay','[[every few epochs ~~ kuch epochs mein]]','\\eta\\leftarrow0.1\\,\\eta','[[Big early, small late. ~~ Pehle bada, baad mein chhota.]]','choose'],
 ['Cosine','[[smooth fall ~~ smooth giravat]]','\\eta_{min}+\\tfrac12(\\eta_{max}-\\eta_{min})(1+\\cos\\tfrac{\\pi t}{T})','[[Starts at the maximum and ends at the minimum. ~~ Maximum se shuru, minimum par khatam.]]','choose']]]],
mistakes:['[[Dividing by v instead of the square root of v. ~~ v ke vargmool ki jagah v se bhaag dena.]]','[[Using AdaGrad for a very long run, where its rate has died. ~~ Bahut lambi run mein AdaGrad lena, jahan uski rate mar chuki hoti hai.]]','[[Forgetting that m and v start at 0, which is why Adam needs bias correction. ~~ Ye bhool jaana ki m aur v 0 se shuru hote hain, isliye Adam ko bias correction chahiye.]]']};
