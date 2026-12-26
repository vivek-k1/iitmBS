/* helpers for the demos of the deep learning notes: the sigmoid and a small plot */
const sg=z=>1/(1+Math.exp(-z));
function plot(W,H,label,x0,x1,y0,y1,pad=30){
  const p=svg(W,H,label);p.style.cssText=`display:block;width:100%;max-width:${W+60}px;margin:12px auto 0`;
  const X=x=>pad+(x-x0)/(x1-x0)*(W-pad-10),Y=y=>H-pad-(y-y0)/(y1-y0)*(H-pad-10);
  p.append(S('path',{d:`M${X(x0)} ${Y(y0)}H${X(x1)}M${X(x0)} ${Y(y0)}V${Y(y1)}`,style:'stroke:var(--rule);stroke-width:1.5;fill:none'}));
  const path=(f,steps,style)=>{let d='';for(let i=0;i<=steps;i++){const x=x0+(x1-x0)*i/steps;d+=(i?'L':'M')+X(x).toFixed(1)+' '+Y(f(x)).toFixed(1)}return S('path',{d,style})};
  const txt=(x,y,t,a='middle')=>S('text',{x,y,'text-anchor':a,style:'font:12px "Plex Sans",sans-serif;fill:var(--mut)'},t);
  return{p,X,Y,path,txt};
}
