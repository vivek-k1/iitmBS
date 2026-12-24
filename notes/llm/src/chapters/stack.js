/* a random tanh network without training: size of the gradient at each layer for a gradient of size 1 at the top */
function sGrad(L,res,g,n=24,rep=30,scale=.8){const G=Array(L+1).fill(0);for(let r=0;r<rep;r++){let x=Array.from({length:n},g);const W=[],D=[];for(let l=0;l<L;l++){const M=Array.from({length:n},()=>Array.from({length:n},()=>g()*scale/Math.sqrt(n))),h=M.map(w=>Math.tanh(w.reduce((s,v,i)=>s+v*x[i],0)));W.push(M);D.push(h.map(v=>1-v*v));x=res?x.map((v,i)=>v+h[i]):h}
 let v=Array.from({length:n},g),z=Math.hypot(...v);v=v.map(a=>a/z);G[L]+=1;for(let l=L-1;l>=0;l--){const b=Array(n).fill(0);for(let i=0;i<n;i++){const c=D[l][i]*v[i];for(let j=0;j<n;j++)b[j]+=W[l][i][j]*c}v=res?v.map((a,i)=>a+b[i]):b;G[l]+=Math.hypot(...v)}}return G.map(a=>a/rep)}
const sPe=(j,d)=>Array.from({length:d},(_,k)=>{const a=j/10000**(2*Math.floor(k/2)/d);return k%2?Math.cos(a):Math.sin(a)});
if(typeof document!=='undefined'){
(()=>{
  let j=3;const m=say(),W=620,H=190,pic=svg(W,H,'Four clocks with different speeds');
  function draw(){pic.replaceChildren();const p=sPe(j,8);for(let i=0;i<4;i++){const x=85+i*150,y=82,a=j*10**-i,s=Math.sin(a),c=Math.cos(a);
      pic.append(S('circle',{cx:x,cy:y,r:56,class:'g0'}),S('path',{d:`M${x} ${y}V${y-56*c}`,class:'c-o'}),S('path',{d:`M${x} ${y-56*c}H${x+56*s}`,class:'c-b'}),S('path',{d:`M${x} ${y}L${x+56*s} ${y-56*c}`,class:'ln'}),S('circle',{cx:x+56*s,cy:y-56*c,r:6,class:'f-g'}),S('text',{x,y:158,class:'lab','text-anchor':'middle'},'speed '+['1','0.1','0.01','0.001'][i]),S('text',{x,y:180,class:'tick','text-anchor':'middle'},`${neg(p[2*i])}, ${neg(p[2*i+1])}`))}
    m.textContent=`Position ${j}. Below each clock stand its sine (blue) and its cosine (orange). All eight numbers together are the vector of this position.`}
  body('d-clocks').append(pic,m,slider('Position',0,200,1,j,String,v=>{j=v;draw()}),row(btn('One further',()=>{j=Math.min(200,j+1);$('#d-clocks .sl').set(j);draw()}),btn('Back to 0',()=>{j=0;$('#d-clocks .sl').set(0);draw()},'btn quiet')));draw();
})();
(()=>{
  let k='wave';const d=512,m=say(),W=620,H=240,pic=svg(W,H,'Distance of two position vectors by their difference'),P0=sPe(0,d),D={wave:Array.from({length:51},(_,j)=>Math.hypot(...sPe(j,d).map((v,i)=>v-P0[i]))),one:Array.from({length:51},(_,j)=>j?Math.SQRT2:0),num:Array.from({length:51},(_,j)=>j*Math.sqrt(d))};
  const T={wave:'Neighbours are close, the distance grows quickly at first and then levels off. It never becomes huge.',one:'Position 1 and position 50 are equally far from position 0: 1.41. Near and far look the same.',num:'The distance grows without end. At position 50 it is above 1000 and would drown every word vector.'};
  function draw(){const v=D[k],top=k==='num'?1200:k==='one'?2:18,X=j=>62+j*10.8,Y=t=>H-40-t/top*(H-62);pic.replaceChildren(S('path',{d:`M62 14V${H-40}H${W-10}`,class:'axis'}),S('path',{d:'M'+v.map((t,j)=>`${X(j).toFixed(1)} ${Y(t).toFixed(1)}`).join('L'),class:'c-b'}));[0,top/2,top].forEach(t=>pic.append(S('text',{x:55,y:Y(t)+4,class:'tick','text-anchor':'end'},String(t))));[0,10,20,30,40,50].forEach(j=>pic.append(S('text',{x:X(j),y:H-22,class:'tick','text-anchor':'middle'},String(j))));pic.append(S('text',{x:W/2,y:H-4,class:'lab','text-anchor':'middle'},'difference of the positions'));m.textContent=T[k]}
  body('d-dist').append(row(choice('Idea',[['waves','wave'],['single 1','one'],['the number itself','num']],k,v=>{k=v;draw()})),pic,m);draw();
})();
(()=>{
  let L=24;const m=say(),W=620,H=260,pic=svg(W,H,'Size of the gradient at each layer, with and without shortcuts');
  function draw(){const A=[sGrad(L,false,gauss),sGrad(L,true,gauss)],lo=-6,hi=2,X=l=>70+(L-l)/L*(W-90),Y=v=>18+(hi-Math.max(lo,Math.log10(v)))/(hi-lo)*(H-64);pic.replaceChildren(S('path',{d:`M70 14V${H-46}H${W-12}`,class:'axis'}));[2,0,-2,-4,-6].forEach(e=>pic.append(S('text',{x:62,y:Y(10**e)+4,class:'tick','text-anchor':'end'},{'2':'100','0':'1','-2':'0.01','-4':'0.0001','-6':'10⁻⁶'}[e]),S('path',{d:`M70 ${Y(10**e)}H${W-12}`,class:'ln','stroke-dasharray':'3 5',style:'opacity:.5'})));
    A.forEach((a,k)=>pic.append(S('path',{d:'M'+a.map((v,l)=>`${X(l).toFixed(1)} ${Y(v).toFixed(1)}`).join('L'),class:k?'c-b':'c-o'})));pic.append(S('text',{x:76,y:H-26,class:'lab'},'top'),S('text',{x:W-14,y:H-26,class:'lab','text-anchor':'end'},'bottom'),S('text',{x:W/2,y:H-6,class:'lab','text-anchor':'middle'},'way through the layers'),S('text',{x:W-14,y:Y(A[1][0])-10,class:'cb','text-anchor':'end'},'with shortcuts'),S('text',{x:X(L*.45),y:Y(A[0][Math.round(L*.45)])+26,class:'co','text-anchor':'end'},'without'));
    const f=v=>v>=.01?neg(v):v.toPrecision(1);m.textContent=`${L} layers, average of 30 random networks. At the bottom arrive ${f(A[0][0])} without and ${f(A[1][0])} with shortcuts. `+(A[0][0]<.01?'Without shortcuts, the lowest layers learn practically nothing.':'With so few layers, both still work.')}
  body('d-depth').append(pic,m,slider('Layers',2,42,2,L,String,v=>{L=v;draw()}),row(btn('New random networks',draw,'btn quiet')));seen($('#d-depth'),draw);
})();
(()=>{
  const X0=[[1,2,6],[0,8,5],[-4,3,-1]];let X=X0.map(r=>[...r]),k='bn';const m=say(),box=el('div',{}),nz=a=>{const u=a.reduce((s,v)=>s+v,0)/3,s=Math.sqrt(a.reduce((t,v)=>t+(v-u)**2,0)/3);return a.map(v=>s?(v-u)/s:0)};
  const run=(X,k)=>k==='bn'?X.map(nz):(C=>X.map((_,i)=>C.map(c=>c[i])))([0,1,2].map(j=>nz(X.map(r=>r[j]))));
  function draw(){const Y=run(X,k),Y0=run(X0,k),ch=X[0][2]!==X0[0][2]||X[1][2]!==X0[1][2],mv=Y.some((r,i)=>Math.abs(r[0]-Y0[i][0])>1e-9),W=620,H=200,p=svg(W,H,'Table before and after normalising');
    [X,Y].forEach((M,q)=>{const x0=q?368:90;['A','B','C'].forEach((n,j)=>p.append(S('text',{x:x0+j*78+39,y:20,class:'lab','text-anchor':'middle'},n)));M.forEach((r,i)=>r.forEach((v,j)=>{const hit=k==='bn'?i===0:j===0;p.append(S('rect',{x:x0+j*78+1.5,y:30+i*48+1.5,width:75,height:45,class:hit?'f-b':'g0',style:hit?'fill-opacity:.28':''}),S('text',{x:x0+j*78+39,y:30+i*48+29,class:'lab','text-anchor':'middle'},q?neg(v):neg(v,0)))}))});
    [0,1,2].forEach(i=>p.append(S('text',{x:80,y:30+i*48+29,class:'lab','text-anchor':'end'},'feature '+(i+1))));p.append(S('path',{d:'M330 102H360',class:'ln','marker-end':'url(#ah)'}),S('text',{x:207,y:194,class:'lab','text-anchor':'middle'},'before'),S('text',{x:485,y:194,class:'lab','text-anchor':'middle'},'after'));
    box.replaceChildren(p);m.textContent=(k==='bn'?'Batch: the blue row, one feature over all examples, gets mean 0.':'Layer: the blue column, all features of one example, gets mean 0.')+(ch?(mv?' Example C has changed, and the results of example A changed with it.':' Example C has changed. Example A keeps all its results.'):'')}
  body('d-norm').append(row(choice('Method',[['Batch','bn'],['Layer','ln']],k,v=>{k=v;draw()})),box,m,row(btn('Change example C',()=>{X[0][2]=9;X[1][2]=-4;draw()}),btn('Original table',()=>{X=X0.map(r=>[...r]);draw()},'btn quiet')));draw();
})();
}
if(typeof module!=='undefined')module.exports={sGrad,sPe};
