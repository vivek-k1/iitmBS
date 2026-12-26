const mem={
 warm:'[[One-hot vectors are huge and say nothing about meaning. A word is known by its company. ~~ One-hot vectors bade hote hain aur matlab ke baare mein kuch nahi batate. Shabd ko uski sangat se pehchano.]]',
 cooc:'[[Count neighbours, then shrink the table with SVD, or use PMI to ignore common words. ~~ Padosi gino, phir SVD se table chhota karo, ya aam shabdon ko andekha karne ke liye PMI lo.]]',
 w2v:'[[Skip-gram: centre to context. CBOW: context to centre. Negative sampling updates only k plus 1 vectors. ~~ Skip-gram: centre se context. CBOW: context se centre. Negative sampling sirf k plus 1 vectors update karta hai.]]',
 glove:'[[Cosine compares direction. A relation is a direction: king minus man plus woman is near queen. ~~ Cosine disha ki tulna karta hai. Rishta ek disha hai: king minus man plus woman, queen ke paas.]]'};
module.exports={mem,sheet:[['Learning word vectors',[
 ['Skip-gram softmax','[[over the whole vocabulary ~~ poori vocabulary par]]','P(o\\mid c)=\\frac{e^{u_o^{\\top}v_c}}{\\sum_{w}e^{u_w^{\\top}v_c}}','w2v','w2v'],
 ['Negative sampling','[[k fake words per pair ~~ har jodi ke k nakli shabd]]','-\\log\\sigma(u_o^{\\top}v_c)-\\sum_{i=1}^{k}\\log\\sigma(-u_{n_i}^{\\top}v_c)','w2v','w2v'],
 ['GloVe','[[fit the log counts ~~ log ginti fit karo]]','\\sum f(X_{ij})(w_i^{\\top}\\tilde w_j+b_i+\\tilde b_j-\\log X_{ij})^2','glove','glove']]],
 ['Using them',[
 ['Cosine similarity','[[1 same, 0 unrelated ~~ 1 ek jaise, 0 be-mel]]','\\frac{a\\cdot b}{\\lVert a\\rVert\\,\\lVert b\\rVert}','glove','glove'],
 ['Analogy','[[take the nearest word ~~ sabse paas ka shabd lo]]','v_b-v_a+v_c','glove','glove'],
 ['Skip-gram pairs','[[per centre word ~~ har centre shabd par]]','\\le 2w','w2v','w2v']]]],
mistakes:['[[Calling the dot product of one-hot vectors a similarity. It is always 0 for different words. ~~ One-hot vectors ke dot product ko similarity kehna. Alag shabdon ke liye wo hamesha 0 hota hai.]]','[[Forgetting the real word when counting the vectors updated under negative sampling. ~~ Negative sampling mein update hone wale vectors ginte waqt asli shabd bhool jaana.]]','[[Dividing by the sum of the lengths in cosine similarity instead of the product. ~~ Cosine similarity mein lambaiyon ke guna ki jagah jod se bhaagna.]]']};
