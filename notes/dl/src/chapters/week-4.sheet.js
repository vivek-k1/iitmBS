const mem={
 momentum:'[[Keep a velocity: old speed plus the new gradient, then subtract. ~~ Velocity rakho: purani raftaar plus naya gradient, phir ghatao.]]',
 nag:'[[Look ahead first, take the slope there. ~~ Pehle aage dekho, wahan ki dhalaan lo.]]',
 batches:'[[N over B updates per epoch, and noise falls with the square root of B. ~~ Ek epoch mein N bhaag B updates, aur shor B ke vargmool se ghatta hai.]]'};
module.exports={mem,sheet:[['Velocity methods',[
 ['Momentum','[[long valleys ~~ lambi ghatiyan]]','v_t=\\gamma v_{t-1}+\\eta\\nabla w_t,\\ w_{t+1}=w_t-v_t','momentum','momentum'],
 ['NAG','[[less overshoot ~~ kam overshoot]]','\\nabla L(w_t-\\gamma v_{t-1})','nag','nag']]],
 ['Data per step',[
 ['Batch','[[all N points ~~ saare N points]]','1\\ \\text{update per epoch}','[[Exact, but slow. ~~ Exact, par dheema.]]','batches'],
 ['SGD','[[one point ~~ ek point]]','N\\ \\text{updates per epoch}','[[Quick and noisy. ~~ Tez aur shor-bhara.]]','batches'],
 ['Mini-batch','[[B points ~~ B points]]','N/B\\ \\text{updates per epoch}','batches','batches'],
 ['Learning rate','[[decay over time ~~ waqt ke saath ghatao]]','\\eta_0e^{-kt}\\ \\text{or}\\ \\eta_0/(1+kt)','[[Big first, small later. ~~ Pehle bada, baad mein chhota.]]','tips']]]],
mistakes:['[[Computing the NAG gradient at w instead of at the look-ahead point. ~~ NAG ka gradient look-ahead point ki jagah w par nikaalna.]]','[[Adding the velocity to w. It is subtracted. ~~ Velocity ko w mein jodna. Use ghatana hai.]]','[[Saying SGD needs fewer epochs because it updates often. It updates more often, the noise is the price. ~~ Ye kehna ki SGD ko kam epochs chahiye. Wo zyada baar update karta hai, keemat shor hai.]]']};
