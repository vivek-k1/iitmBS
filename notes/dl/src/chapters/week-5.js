(()=>{
  let how='ada',k=5;const pic=el('div'),m=say();
  function run(kk,mode){const dense=[],sparse=[];let vd=0,vs=0;
    for(let t=1;t<=100;t++){const gs=t%kk===0?1:0;
      if(mode==='ada'){vd+=1;vs+=gs*gs}else{vd=.9*vd+.1;vs=.9*vs+.1*gs*gs}
      dense.push(Math.min(3,1/(Math.sqrt(vd)+1e-8)));sparse.push(Math.min(3,1/(Math.sqrt(vs)+1e-8)))}
    return{dense,sparse}}
  function draw(){
    const r=run(k,how),g=plot(300,190,L('Effective learning rate of a dense and a sparse feature','Dense aur sparse feature ki effective learning rate'),1,100,0,3);
    g.p.append(g.path(t=>r.dense[Math.round(t)-1],99,'stroke:var(--b);stroke-width:2.5;fill:none'),g.path(t=>r.sparse[Math.round(t)-1],99,'stroke:var(--a);stroke-width:2.5;fill:none'),
      g.txt(g.X(1),g.Y(0)+16,'1','start'),g.txt(g.X(100),g.Y(0)+16,'100','end'),g.txt(24,g.Y(3)+4,'3','end'),g.txt(24,g.Y(0),'0','end'),
      g.txt(g.X(55),g.Y(2.85),L('blue: dense   orange-red: sparse','neela: dense   laal: sparse'),'middle'));
    pic.replaceChildren(g.p);
    const d=r.dense[99],s=r.sparse[99];
    m.textContent=how==='ada'
      ?L(`AdaGrad: after 100 steps the dense feature has ${d.toFixed(2)} and the sparse one ${s.toFixed(2)}. Both keep falling, the sparse one slower, so it gets the bigger steps. Neither ever recovers.`,`AdaGrad: 100 steps ke baad dense ka ${d.toFixed(2)} aur sparse ka ${s.toFixed(2)}. Dono girte rehte hain, sparse dheere, isliye use bade kadam milte hain. Koi wapas nahi uthta.`)
      :L(`RMSProp: the old gradients are forgotten, so the rate stops falling. Dense settles near ${d.toFixed(2)}. The sparse one jumps up between its gradients and drops when one arrives.`,`RMSProp: purane gradients bhool jaate hain, isliye rate girna band karti hai. Dense ${d.toFixed(2)} ke paas tik jaata hai. Sparse gradients ke beech uchhalta hai aur gradient aane par girta hai.`)}
  body('d-ada').append(row(choice(L('Method','Tareeka'),[['AdaGrad','ada'],['RMSProp','rms']],how,v=>{how=v;draw()})),slider('sparse: gradient every k-th step',1,20,1,k,String,v=>{k=v;draw()}),pic,m);onLang(draw);
})();
(()=>{
  let b=.9;const pic=el('div'),m=say();
  function draw(){
    const g=plot(300,190,L('The raw average and the corrected average','Kaccha average aur sudhara hua average'),1,40,0,1.1);
    g.p.append(g.path(t=>1,2,'stroke:var(--mut);stroke-width:2;fill:none;stroke-dasharray:5 4'),g.path(t=>1-Math.pow(b,Math.round(t)),39,'stroke:var(--a);stroke-width:3;fill:none'),
      g.txt(g.X(1),g.Y(0)+16,'1','start'),g.txt(g.X(40),g.Y(0)+16,'40','end'),g.txt(24,g.Y(1)+4,'1','end'),g.txt(24,g.Y(0),'0','end'));
    pic.replaceChildren(g.p);
    const first=1-b,t99=Math.ceil(Math.log(.01)/Math.log(b||1e-9));
    m.textContent=b===0?L('With beta = 0 there is no averaging, so no bias.','beta = 0 par averaging nahi, isliye bias nahi.'):L(`At step 1 the raw average is ${first.toFixed(2)} of the true value 1, and the corrected one is exactly 1. The raw one needs about ${t99} steps to get within 1 percent.`,`Step 1 par kaccha average asli value 1 ka ${first.toFixed(2)} hai, aur sudhara hua theek 1. Kacche ko 1 percent ke andar aane mein lagbhag ${t99} steps lagte hain.`)}
  body('d-bias').append(slider('β',0,.99,.01,b,v=>v.toFixed(2),v=>{b=v;draw()}),pic,m);onLang(draw);
})();
