const mem={
 conv:'[[A small filter slides over the image, with the same weights at every position. ~~ Ek chhota filter image par sarakta hai, har position par wahi weights.]]',
 size:'[[Output: floor of (W minus F plus 2P) over S, plus 1. Parameters: (F F C_in plus 1) C_out. ~~ Output: (W minus F plus 2P) bata S ka floor, plus 1. Parameters: (F F C_in plus 1) C_out.]]',
 pool:'[[Pooling keeps one number per window and has no weights. ~~ Pooling har window ka ek number rakhta hai aur isme weights nahi hote.]]',
 arch:'[[VGG: only 3 by 3. GoogLeNet: parallel filters. ResNet: add the input back so the gradient has a slope 1 path. ~~ VGG: sirf 3 by 3. GoogLeNet: saath-saath filters. ResNet: input wapas jodo taaki gradient ko dhalaan 1 ka raasta mile.]]',
 look:'[[Occlusion and saliency show which pixels matter. Early filters find edges, later ones find parts. ~~ Occlusion aur saliency batate hain ki kaunse pixels zaroori hain. Shuruaati filters kinare dhundhte hain, baad ke hisse.]]'};
module.exports={mem,sheet:[['Sizes',[
 ['Output size','[[per side ~~ har taraf]]','\\left\\lfloor\\frac{W-F+2P}{S}\\right\\rfloor+1','size','size'],
 ['Parameters','[[bias per filter ~~ har filter ka bias]]','(F\\cdot F\\cdot C_{in}+1)\\,C_{out}','size','size'],
 ['Receptive field','[[n layers of 3 by 3, stride 1 ~~ n layers 3 by 3, stride 1]]','2n+1','size','size'],
 ['Max pool','[[2 by 2, stride 2 halves the size ~~ 2 by 2, stride 2 size aadha karta hai]]','\\max\\ \\text{of each window}','pool','pool']]],
 ['Ideas',[
 ['Convolution','[[sparse and shared ~~ sparse aur shared]]','S(i,j)=\\sum_{a,b}I(i+a,j+b)K(a,b)','conv','conv'],
 ['Residual block','[[ResNet ~~ ResNet]]','y=F(x)+x','arch','arch'],
 ['1 by 1 conv','[[cuts channels cheaply ~~ channels sasti mein kam karta hai]]','C_{in}\\to C_{out}','[[Mixes channels at every position. ~~ Har position par channels milata hai.]]','size']]]],
mistakes:['[[Forgetting the plus 1 in the output size formula. ~~ Output size ke formula mein plus 1 bhool jaana.]]','[[Leaving out the channels or the bias when counting parameters. ~~ Parameters ginte waqt channels ya bias chhod dena.]]','[[Thinking pooling has weights to learn. ~~ Sochna ki pooling mein seekhne ke liye weights hote hain.]]']};
