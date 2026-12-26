const mem={
 vg:'[[Backprop multiplies one slope per layer. Slopes below 1 make the gradient vanish. ~~ Backprop har layer ki ek dhalaan guna karta hai. 1 se chhoti dhalaan gradient ko vanish kar deti hai.]]',
 act:'[[ReLU keeps slope 1 on the positive side. Sigmoid and tanh saturate. Leaky ReLU stops units from dying. ~~ ReLU positive taraf dhalaan 1 rakhta hai. Sigmoid aur tanh saturate hote hain. Leaky ReLU units ko marne se bachata hai.]]',
 init:'[[Never all zeros. Xavier for tanh and sigmoid, He for ReLU. ~~ Kabhi sab zero nahi. tanh aur sigmoid ke liye Xavier, ReLU ke liye He.]]',
 bn:'[[Standardize over the mini-batch, then rescale with gamma and beta. At test time use running averages. ~~ Mini-batch par standard banao, phir gamma aur beta se dobara scale karo. Test par running averages lo.]]'};
module.exports={mem,sheet:[['Activations',[
 ['Sigmoid','[[saturates, slope at most 0.25 ~~ saturate hota hai, dhalaan zyada se zyada 0.25]]','\\sigma\'=\\sigma(1-\\sigma)','act','act'],
 ['Tanh','[[zero-centred, still saturates ~~ zero-centred, phir bhi saturate]]','\\tanh\'=1-\\tanh^2','act','act'],
 ['ReLU','[[slope 1 for x above 0 ~~ x 0 se upar to dhalaan 1]]','\\max(0,x)','act','act'],
 ['Leaky ReLU','[[a small slope below 0 ~~ 0 ke neeche chhoti dhalaan]]','\\max(\\alpha x,x)','act','act']]],
 ['Starting point and normalizing',[
 ['Xavier','[[for tanh and sigmoid ~~ tanh aur sigmoid ke liye]]','\\mathrm{Var}(w)=1/n_{in}','init','init'],
 ['He','[[for ReLU ~~ ReLU ke liye]]','\\mathrm{Var}(w)=2/n_{in}','init','init'],
 ['Batch norm','[[over the mini-batch ~~ mini-batch par]]','\\hat x=\\frac{x-\\mu_B}{\\sqrt{\\sigma_B^2+\\varepsilon}},\\ y=\\gamma\\hat x+\\beta','bn','bn']]]],
mistakes:['[[Initializing all weights to 0 or to one constant. ~~ Saare weights ko 0 ya ek hi constant par rakhna.]]','[[Using Xavier with ReLU, which lets the signal shrink. ~~ ReLU ke saath Xavier lena, jisse signal sikudta hai.]]','[[Using batch statistics at test time instead of the running averages. ~~ Test ke waqt running averages ki jagah batch ke statistics lena.]]']};
