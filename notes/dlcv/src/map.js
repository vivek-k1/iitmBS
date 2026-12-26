/* landing page: every chapter is one way of looking at the same picture */
const Q={
 image:'What is a picture to a computer?',filters:'What can nine numbers do to a picture?',frequency:'Why do fine patterns turn into false ones?',camera:'How does space become flat?',
 edges:'Where does one thing end and the next begin?',corners:'Which places can be found again?',sift:'How do you describe a place so that a turned photo still fits?',matching:'Do these two photos show the same place?',
 neural:'How does a network notice its own mistakes?',training:'How do you get down into the valley?',regular:'How do you stop it from learning by heart?',
 cnn:'Why does one small window suffice for the whole picture?',arch:'What happens when you stack a hundred layers?',efficient:'Can a phone do it too?',transfer:'What does it still know in a new world?',explain:'What was it really looking at?',
 boxes:'When is a box good enough?',twostage:'First guess where, then what?',onestage:'Is one look enough?',segment:'Which pixel belongs to whom?',pose:'Where are the elbows, and who is who?',
 rnn:'How do you remember what came before?',video:'What moves, and where to?',attention:'Where should it look for this word?',vit:'Can a picture be read like a sentence?',detr:'What if you simply ask for the objects?',
 flows:'Can you bend noise into pictures without tearing it?',gan:'Can a forger learn from a detective?',vae:'How much of a picture is really needed?',diffusion:'Can you walk back from noise?',translate:'What would this look like in winter?',threed:'How far away is all this?',
 metric:'How alike are two things?',selfsup:'What can it learn if nobody explains anything?',fewshot:'Are five examples enough?',clip:'Does this sentence fit this picture?',
 compress:'How little is still enough?',robust:'Why does it suddenly see a toaster?',revision:'What are the few ideas behind it all?'};
module.exports=chapters=>{let list='',open=false;const V=[];let part='';
 for(const c of chapters){if(c.part){part=c.part;list+=(open?'</ul></div>':'')+`<div class="roll"><h3>${part}</h3><ul>`;open=true;continue}
  if(!Q[c.slug])throw Error('map.js: no question for '+c.slug);V.push([c.slug,c.title,Q[c.slug],part]);
  list+=`<li><a class="fr" href="${c.slug}.html"><span class="ph" data-v="${c.slug}"></span><span class="tx"><b>${c.title}</b><span class="qq">${Q[c.slug]}</span><span class="pg" data-slug="${c.slug}" data-n="${c.nq}" hidden></span></span></a></li>`}
 return{list:list+(open?'</ul></div>':''),svg:`<script type="application/json" id="views">${JSON.stringify(V).replace(/</g,'\\u003c')}</script>`}};
