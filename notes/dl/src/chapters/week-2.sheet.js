const mem={
 sigmoid:'[[Smooth S between 0 and 1, middle at 0.5, steepest in the middle. ~~ 0 aur 1 ke beech smooth S, beech 0.5 par, beech mein sabse khada.]]',
 descent:'[[Feel the slope, step the other way, repeat. Eta is the step size. ~~ Dhalaan mehsoos karo, ulti taraf kadam lo, dohrao. Eta kadam ka size hai.]]',
 power:'[[Two steep sigmoids make a tower, many towers copy any curve. ~~ Do khade sigmoid ek tower banate hain, kai towers koi bhi curve utaar lete hain.]]'};
module.exports={mem,sheet:[['Sigmoid neuron',[
 ['Output','[[smooth, between 0 and 1 ~~ smooth, 0 aur 1 ke beech]]','\\sigma(z)=\\dfrac{1}{1+e^{-z}}','sigmoid','sigmoid'],
 ['Slope','[[largest at z = 0 ~~ z = 0 par sabse zyada]]','\\sigma\'(z)=\\sigma(z)\\,(1-\\sigma(z))','[[At most 0.25. ~~ Zyada se zyada 0.25.]]','sigmoid'],
 ['Loss','[[squared error ~~ squared error]]','L=\\tfrac12\\sum_i(\\hat y_i-y_i)^2','[[One number for how wrong. ~~ Kitna galat, ek number mein.]]','setup']]],
 ['Gradient descent',[
 ['Update','[[every step ~~ har step]]','w\\leftarrow w-\\eta\\,\\dfrac{\\partial L}{\\partial w}','descent','descent'],
 ['Gradient of w','[[one point, sigmoid neuron ~~ ek point, sigmoid neuron]]','(\\hat y-y)\\,\\hat y(1-\\hat y)\\,x','[[Wrong, slope, input. ~~ Galti, dhalaan, input.]]','descent'],
 ['Power','[[one hidden layer ~~ ek hidden layer]]','2\\ \\text{sigmoids}=1\\ \\text{tower}','power','power']]]],
mistakes:['[[Leaving out the slope term y-hat times (1 minus y-hat) in the gradient. ~~ Gradient mein dhalaan wala term y-hat guna (1 minus y-hat) chhod dena.]]','[[Adding the gradient instead of subtracting it. ~~ Gradient ghatane ki jagah jod dena.]]','[[Reading the universal approximation theorem as a way to find the weights. It only says good weights exist. ~~ Universal approximation theorem ko weights dhoondhne ka tareeka samajhna. Ye sirf kehta hai achhe weights maujood hain.]]']};
