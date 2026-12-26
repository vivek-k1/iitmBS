/* Three kinds of answer */
(()=>{
  const S0=imScene(144,96),V=imView(144,96,'Segmented scene',470),m=say(),sh=-26,W=144,lab=new Uint8Array(W*96),ins=new Uint8Array(W*96),rgb=S0.rgb.map(c=>({...c,d:Float32Array.from(c.d)}));for(let y=0;y<96;y++)for(let x=0;x<W;x++){const i=y*W+x,j=x-sh<W?i-sh:-1;lab[i]=S0.lab[i];ins[i]=S0.lab[i]===5?1:0;if(j>=0&&S0.lab[j]===5&&x-sh<W&&S0.lab[i]!==5){lab[i]=5;ins[i]=2;S0.rgb.forEach((c,k)=>rgb[k].d[i]=c.d[j])}if(S0.lab[i]===6)ins[i]=3}
  const ci=[[210,60,50],[240,160,40],[60,110,220]],mk=k=>[0,1,2].map(q=>imNew(W,96,(x,y)=>{const i=y*W+x,g=S0.g.d[i];if(k===0)return rgb[q].d[i];const c=[[135,180,232],[128,168,88],[96,98,106],[232,198,120],[46,122,62],[204,60,52],[40,84,168]][lab[i]];if(k===1)return c[q]/255;if(ins[i])return ci[ins[i]-1][q]/255;return k===2?.25+.35*g:c[q]/255*.85}));
  body('d-kinds').append(imTabs('Task',['Picture','Semantic','Instance','Panoptic'],k=>{V.draw(mk(k));m.textContent=['Two cars that overlap, a person, a house, a tree.','Every pixel has a class. The two cars are one red area, so you cannot count them. The free road is easy to find.','Each countable object has its own colour. Everything else is left grey.','Both: the cars are separate, and sky, road and grass have their class.'][k]}),V.n,m);V.draw(mk(0));m.textContent='Two cars that overlap, a person, a house, a tree.';
})();
/* With and without shortcuts */
(()=>{
  const S0=imScene(144,96),A=imView(144,96,'Result without skip connections',330),B=imView(144,96,'Result with skip connections',330),m=say();let d=2;
  const io=(p,k)=>{let i=0,u=0;p.forEach((v,j)=>{const a=v===k,b=S0.lab[j]===k;i+=a&&b;u+=a||b});return i/u};
  // stand-in for a network: class shares in blocks of 2^d pixels, enlarged; with skips the share is mixed with a fine, blurred class map
  const run=skip=>{const s=2**d,w=Math.ceil(144/s),h=Math.ceil(96/s),out=new Uint8Array(144*96),best=new Float32Array(144*96).fill(-1);for(let k=0;k<7;k++){const f=imNew(144,96,(x,y)=>S0.lab[y*144+x]===k?1:0),c=imNew(w,h,(i,j)=>{let t=0,n=0;for(let y=j*s;y<Math.min(96,j*s+s);y++)for(let x=i*s;x<Math.min(144,i*s+s);x++){t+=f.d[y*144+x];n++}return t/n}),fine=skip?imBlur(f,.8):null;for(let y=0;y<96;y++)for(let x=0;x<144;x++){const X=(x+.5)/s-.5,Y=(y+.5)/s-.5,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,a=(1-v)*((1-u)*imPix(c,i,j)+u*imPix(c,i+1,j))+v*((1-u)*imPix(c,i,j+1)+u*imPix(c,i+1,j+1)),q=skip?.35*a+.65*fine.d[y*144+x]:a,z=y*144+x;if(q>best[z]){best[z]=q;out[z]=k}}}return out};
  function draw(){const a=run(false),b=run(true);A.draw(a,{lab:true,w:144,h:96});B.draw(b,{lab:true,w:144,h:96});const f=p=>`car ${io(p,5).toFixed(2)}, person ${io(p,6).toFixed(2)}, house ${io(p,3).toFixed(2)}`;m.textContent=`Total stride ${2**d}. IoU without skips: ${f(a)}. With skips: ${f(b)}. `+(io(a,6)<.05?'Without skips the person has vanished: narrower than one cell.':'The narrow person suffers first, the large house last.')+' This is a stand-in for a network that classifies perfectly, so all errors come from the lost resolution.'}
  body('d-skip').append(imPair(['Without skip connections',A.n],['With skip connections',B.n]),slider('Number of halvings',1,5,1,d,v=>String(v),v=>{d=v;draw()}),m);draw();
})();
/* Accuracy against Dice */
(()=>{
  const N=60,V=imView(N,N,'Truth and prediction',260),D=el('div',{}),m=say();let R=6,r=3,s=2;
  function draw(){let tp=0,fp=0,fn=0;const L=[0,1,2].map(()=>imNew(N,N));for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=Math.hypot(x-30,y-30)<R,p=r>0&&Math.hypot(x-30-s,y-30)<r,i=y*N+x,c=t&&p?[.1,.55,.4]:t?[.15,.35,.7]:p?[.85,.4,.1]:[.93,.93,.92];tp+=t&&p;fp+=!t&&p;fn+=t&&!p;c.forEach((v,k)=>L[k].d[i]=v)}V.draw(L);const u=tp+fp+fn,ac=(N*N-fp-fn)/(N*N);
    D.replaceChildren(imDl([['Pixel accuracy',(ac*100).toFixed(1)+' %'],['IoU',(u?tp/u:1).toFixed(3)],['Dice',(u?2*tp/(2*tp+fp+fn):1).toFixed(3)]]));m.textContent=r===0?`Nothing predicted, and ${(ac*100).toFixed(1)} per cent of the pixels are right. IoU and Dice say 0.`:'Green: found. Blue: missed. Orange: wrongly marked. The accuracy hardly moves, IoU and Dice do.'}
  body('d-dice').append(el('div',{class:'imr'},V.n,el('div',{style:'flex:1 1 220px'},D)),slider('Radius of the lesion',2,20,1,R,v=>v+' px',v=>{R=v;draw()}),slider('Radius of the prediction',0,20,1,r,v=>v+' px',v=>{r=v;draw()}),slider('Shift',0,15,1,s,v=>v+' px',v=>{s=v;draw()}),m);V.n.style.flex='0 1 260px';draw();
})();
