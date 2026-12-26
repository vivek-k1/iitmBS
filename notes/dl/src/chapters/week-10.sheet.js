const mem={
 rnn:'[[Same W, U, V at every step; hidden state h_t is a fixed-size running summary of everything so far. ~~ Har step par wahi W, U, V; hidden state h_t ab tak ki har baat ka ek tay-size chalta saar hai.]]',
 bptt:'[[The same W multiplies the gradient once per step. Below 1 it vanishes, above 1 it explodes; clipping only caps explosions. ~~ Wahi W gradient ko har step ek baar guna karta hai. 1 se kam ho to vanish, zyada ho to phat jaata hai; clipping sirf phatna rokta hai.]]',
 lstm:'[[Cell state c_t runs through almost untouched when the forget gate is near 1, so old information survives. 4n(n+m+1) parameters. ~~ Forget gate 1 ke paas ho to cell state c_t lagbhag bina chhue nikalti hai, isliye purani jaankari bachi rehti hai. 4n(n+m+1) parameters.]]',
 gru:'[[Update gate z_t mixes old and new state in one step; three blocks, so 3n(n+m+1) parameters, a quarter fewer than an LSTM. ~~ Update gate z_t ek hi step mein purani aur nayi state milata hai; teen blocks, isliye 3n(n+m+1) parameters, LSTM se ek chauthai kam.]]'};
module.exports={mem,sheet:[['Recurrence and BPTT',[
 ['RNN update','[[fixed-size h_t carries memory ~~ tay-size h_t yaaddasht le jaata hai]]','h_t=\\tanh(Wh_{t-1}+Ux_t+b)','rnn','rnn'],
 ['BPTT gradient','[[chain of t Jacobians ~~ t Jacobians ki chain]]','\\frac{\\partial h_t}{\\partial h_k}=\\prod_{j=k+1}^{t}\\mathrm{diag}(1-h_j^2)\\,W','bptt','bptt'],
 ['Gradient clipping','[[cap the step, keep the direction ~~ step cap karo, disha rakho]]','g\\leftarrow c\\,g/\\lVert g\\rVert\\ \\text{if}\\ \\lVert g\\rVert>c','bptt','bptt']]],
 ['LSTM and GRU',[
 ['LSTM cell state','[[old state times forget gate, plus new candidate ~~ purani state guna forget gate, naya candidate jod kar]]','c_t=f_t\\odot c_{t-1}+i_t\\odot\\tilde c_t','lstm','lstm'],
 ['LSTM parameters','[[four blocks ~~ chaar blocks]]','4n(n+m+1)','lstm','lstm'],
 ['GRU hidden state','[[mix of old and candidate ~~ purani aur candidate ka mix]]','h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde h_t','gru','gru'],
 ['GRU parameters','[[three blocks ~~ teen blocks]]','3n(n+m+1)','gru','gru']]]],
mistakes:['[[Thinking the RNN needs new parameters for longer sentences; the same W, U, V are reused at every step. ~~ Lambe vaakya ke liye RNN ko naye parameters chahiye sochna; wahi W, U, V har step reuse hote hain.]]','[[Mixing up vanishing and exploding: a factor below 1 repeated many times shrinks toward 0, above 1 it grows. ~~ Vanishing aur exploding ko gaddmad karna: 1 se kam factor baar-baar guna hone par 0 ki taraf simatta hai, 1 se zyada ho to badhta hai.]]','[[Forgetting the output gate when counting LSTM parameters, giving 3n(n+m+1) (a GRU\'s count) instead of 4n(n+m+1). ~~ LSTM parameters ginte waqt output gate bhool jaana, 4n(n+m+1) ki jagah 3n(n+m+1) (jo GRU ka hai) likh dena.]]']};
