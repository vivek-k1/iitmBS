// One small street scene and the image operations that the chapters share. An image is {w,h,d}, d holds w*h values from 0 (black) to 1 (white).
const imK=['sky','ground','road','house','tree','car','person'];
const imRnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const imNorm=R=>{let u=0;while(u<1e-9)u=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*R())};
// colour and class at a point of the scene, x from 0 to 1.5, y from 0 to 1 (downwards)
const imAt=(x,y)=>{const e=(cx,cy,a,b)=>((x-cx)/a)**2+((y-cy)/b)**2<1,b=(x0,y0,x1,y1)=>x>=x0&&x<x1&&y>=y0&&y<y1;
  if(e(1.05,.86,.052,.052)||e(.8,.86,.052,.052))return e(1.05,.86,.022,.022)||e(.8,.86,.022,.022)?[.75,.76,.78,5]:[.1,.1,.12,5];
  if(b(.68,.72,1.17,.86)||(y>=.6&&y<.72&&x>.78+(.72-y)*.35&&x<1.06-(.72-y)*.25)){if(y>.625&&y<.705&&(x>.835&&x<.905||x>.925&&x<1.01))return[.72,.85,.92,5];return[.78,.2,.18,5]}
  if(e(1.33,.565,.032,.04))return[.86,.66,.52,6];if(b(1.292,.605,1.368,.76))return[.16,.32,.6,6];if(b(1.297,.76,1.325,.92)||b(1.335,.76,1.363,.92))return[.2,.2,.24,6];
  if(e(.62,.32,.13,.17)||e(.53,.4,.09,.11)||e(.71,.41,.09,.11)){const t=.05*Math.sin(x*90)*Math.sin(y*80);return[.2+t,.48+t,.22+t,4]}if(b(.6,.46,.645,.72))return[.42,.28,.17,4];
  if(y<.36&&y>.2&&Math.abs(x-.26)<(y-.2)*1.32)return[.5,.2,.16,3];
  if(b(.08,.36,.44,.7)){if(b(.22,.5,.3,.7))return[.35,.22,.14,3];if(b(.12,.43,.19,.53)||b(.34,.43,.41,.53))return[.62,.8,.92,3];return[.92,.84,.68,3]}
  if(y>.76){if(y>.905&&y<.925&&(x*4)%1<.55)return[.95,.95,.9,2];return[.36,.37,.4,2]}
  if(y>.62)return[.5,.66,.34,1];
  if(e(1.28,.17,.07,.07))return[1,.9,.55,0];const s=y/.62;return[.52+.3*s,.72+.14*s,.93,0]};
const imNew=(w,h,f)=>{const d=new Float32Array(w*h);if(f)for(let y=0;y<h;y++)for(let x=0;x<w;x++)d[y*w+x]=f(x,y);return{w,h,d}};
// the scene in colour, in grey, and the class of every pixel. opt: x0, y0, zoom (a part of the picture), light
const imScene=(w=144,h=96,o={})=>{const z=o.zoom||1,x0=o.x0||0,y0=o.y0||0,l=o.light||1,r=imNew(w,h),g=imNew(w,h),b=imNew(w,h),lab=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let c=[0,0,0];for(const[a,q]of[[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){const p=imAt(x0+(x+a)/h/z,y0+(y+q)/h/z);c[0]+=p[0]/4;c[1]+=p[1]/4;c[2]+=p[2]/4}
    const i=y*w+x;lab[i]=imAt(x0+(x+.5)/h/z,y0+(y+.5)/h/z)[3];r.d[i]=Math.min(1,c[0]*l);g.d[i]=Math.min(1,c[1]*l);b.d[i]=Math.min(1,c[2]*l)}
  return{w,h,rgb:[r,g,b],g:imNew(w,h,(x,y)=>{const i=y*w+x;return .299*r.d[i]+.587*g.d[i]+.114*b.d[i]}),lab}};
const imMap=(a,f)=>({w:a.w,h:a.h,d:Float32Array.from(a.d,f)});
const imPix=(a,x,y)=>a.d[Math.max(0,Math.min(a.h-1,y))*a.w+Math.max(0,Math.min(a.w-1,x))];
// correlation with a kernel given as rows; the border pixels are repeated outwards
const imCorr=(a,K)=>{const kh=K.length,kw=K[0].length,ry=kh>>1,rx=kw>>1;return imNew(a.w,a.h,(x,y)=>{let s=0;for(let j=0;j<kh;j++)for(let i=0;i<kw;i++)if(K[j][i])s+=K[j][i]*imPix(a,x+i-rx,y+j-ry);return s})};
const imG1=s=>{const r=Math.max(1,Math.ceil(3*s)),k=[];let t=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*s*s));k.push(v);t+=v}return k.map(v=>v/t)};
const imBlur=(a,s)=>{if(s<.05)return a;const k=imG1(s);return imCorr(imCorr(a,[k]),k.map(v=>[v]))};
const imSX=[[-1,0,1],[-2,0,2],[-1,0,1]],imSY=[[-1,-2,-1],[0,0,0],[1,2,1]];
const imGrad=a=>{const gx=imCorr(a,imSX),gy=imCorr(a,imSY);return{gx,gy,mag:imNew(a.w,a.h,(x,y)=>Math.hypot(gx.d[y*a.w+x],gy.d[y*a.w+x]))}};
const imNoise=(a,s,seed=1)=>{const R=imRnd(seed);return imMap(a,v=>v+s*imNorm(R))};
const imSub=(a,k)=>imNew(Math.floor(a.w/k),Math.floor(a.h/k),(x,y)=>a.d[y*k*a.w+x*k]);
const imMax=a=>a.d.reduce((m,v)=>Math.max(m,Math.abs(v)),0)||1;
const imMean=a=>a.d.reduce((s,v)=>s+v,0)/a.d.length;
// the smallest box around all pixels of a class: [x0,y0,x1,y1]
const imBox=(S,k)=>{let b=[1e9,1e9,-1,-1];S.lab.forEach((c,i)=>{if(c===k){const x=i%S.w,y=i/S.w|0;b=[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x+1),Math.max(b[3],y+1)]}});return b};
// 0.012, 3 × 10⁻⁸, 4 × 10⁶
const imPow=(v,d=3)=>v===0?'0':Math.abs(v)>=.001&&Math.abs(v)<1e4?v.toFixed(d):v.toExponential(0).replace(/e([+-])(\d+)/,(_,s,n)=>' × 10'+(s==='-'?'⁻':'')+[...n].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''));
const imCol=[[135,180,232],[128,168,88],[96,98,106],[232,198,120],[46,122,62],[204,60,52],[40,84,168]];
if(typeof document!=='undefined'){
  // draws one image (grey), three (colour), signed values (blue below zero, orange above) or a class map on a canvas
  globalThis.imDraw=(c,a,o={})=>{const w=o.lab?o.w:Array.isArray(a)?a[0].w:a.w,h=o.lab?o.h:Array.isArray(a)?a[0].h:a.h;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d'),I=x.createImageData(w,h),D=I.data,s=o.scale||1,q=v=>Math.max(0,Math.min(255,Math.round(v*255)));
    for(let i=0;i<w*h;i++){let r,g,b;if(o.lab)[r,g,b]=imCol[a[i]];else if(Array.isArray(a)){r=q(a[0].d[i]);g=q(a[1].d[i]);b=q(a[2].d[i])}else if(o.sign){const v=Math.max(-1,Math.min(1,a.d[i]*s)),t=Math.abs(v);r=245-t*(v>0?20:215);g=245-t*(v>0?125:145);b=245-t*(v>0?225:45)}else if(o.heat){const v=Math.max(0,Math.min(1,a.d[i]*s));r=q(Math.min(1,v*2));g=q(Math.max(0,v*2-.75)*.8);b=q(v<.4?.25+v*.6:Math.max(0,.5-(v-.4)))}else r=g=b=q(a.d[i]*s);
      D[i*4]=r;D[i*4+1]=g;D[i*4+2]=b;D[i*4+3]=255}x.putImageData(I,0,0)};
  // a canvas with an SVG of the same size on top, for boxes and marks. max: largest width on the page
  globalThis.imView=(w,h,label,max=440)=>{const cv=el('canvas',{role:'img','aria-label':label,style:'display:block;width:100%;height:auto;image-rendering:pixelated'}),sv=S('svg',{viewBox:`0 0 ${w} ${h}`,'aria-hidden':'true',style:'position:absolute;inset:0;width:100%;height:100%;overflow:visible'}),n=el('div',{style:`position:relative;max-width:${max}px;border:1px solid var(--rule)`},cv,sv);cv.width=w;cv.height=h;return{n,cv,sv,draw:(a,o)=>imDraw(cv,a,o)}};
  // pictures side by side with a caption under each
  globalThis.imPair=(...v)=>el('div',{class:'imp'},...v.map(([t,n])=>el('figure',{},n,el('figcaption',{text:t}))));
  globalThis.imDl=L=>el('dl',{class:'nums'},...L.flatMap(([a,b])=>[el('dt',{text:a}),el('dd',{text:b})]));
  // buttons of which one is pressed
  globalThis.imTabs=(label,L,f,on=0)=>{const B=L.map((t,i)=>btn(t,()=>{B.forEach((b,j)=>b.setAttribute('aria-pressed',i===j?'true':'false'));f(i)},'')),n=el('div',{class:'seg',role:'group','aria-label':label});B.forEach((b,i)=>{b.setAttribute('aria-pressed',i===on?'true':'false');n.append(b)});return n};
  // a grid of numbers as a table
  globalThis.imGrid=(R,o={})=>el('div',{class:'imgr',style:`grid-template-columns:repeat(${R[0].length},minmax(${o.min||30}px,auto))`},...R.flatMap((w,j)=>w.map((v,i)=>{const c=el('span',{text:typeof v==='number'?neg(v,Number.isInteger(v)?0:(o.d??2)):v});if(o.hot&&o.hot(i,j,v))c.className='hot';if(o.cls&&o.cls(i,j,v))c.classList.add(o.cls(i,j,v));if(o.on){c.tabIndex=0;c.setAttribute('role','button');c.addEventListener('click',()=>o.on(i,j));c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();o.on(i,j)}})}return c})));
}
if(typeof module!=='undefined')module.exports={imK,imRnd,imNorm,imAt,imNew,imScene,imMap,imPix,imCorr,imG1,imBlur,imSX,imSY,imGrad,imNoise,imSub,imMax,imMean,imBox};
