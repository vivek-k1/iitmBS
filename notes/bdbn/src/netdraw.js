// Drawing graphs in an svg: a spring layout that gives the same picture every time,
// and one draw function shared by the network chapters. Needs S() from core.js.
function ndLayout(n,E,o){o=o||{};var W=o.W||400,H=o.H||300,pad=o.pad||24,it=o.iter||400,P=[],i,j,t;
  for(i=0;i<n;i++){var a=i*2*Math.PI/n;P.push([W/2+W*0.35*Math.cos(a)+((i*37)%11-5)*2,H/2+H*0.35*Math.sin(a)+((i*53)%13-6)*2])}
  var L=o.len||Math.sqrt(W*H/Math.max(1,n))*0.75,rep=L*L*0.9;
  for(t=0;t<it;t++){var F=P.map(function(){return[0,0]});
    for(i=0;i<n;i++)for(j=i+1;j<n;j++){var dx=P[i][0]-P[j][0],dy=P[i][1]-P[j][1],d2=dx*dx+dy*dy;if(d2<1)d2=1;var d=Math.sqrt(d2),f=rep/d2;
      F[i][0]+=f*dx/d;F[i][1]+=f*dy/d;F[j][0]-=f*dx/d;F[j][1]-=f*dy/d}
    E.forEach(function(e){var a=e[0],b=e[1],dx=P[b][0]-P[a][0],dy=P[b][1]-P[a][1],d=Math.sqrt(dx*dx+dy*dy)||1,f=(d-L)*0.08;
      F[a][0]+=f*dx/d;F[a][1]+=f*dy/d;F[b][0]-=f*dx/d;F[b][1]-=f*dy/d});
    var st=(t<it*0.3?1:0.35)*L*0.12;
    for(i=0;i<n;i++){var fx=F[i][0]*0.05,fy=F[i][1]*0.05;P[i][0]+=Math.max(-st,Math.min(st,fx));P[i][1]+=Math.max(-st,Math.min(st,fy))}}
  var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;P.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
  var s=Math.min((W-2*pad)/Math.max(1,x1-x0),(H-2*pad)/Math.max(1,y1-y0));
  return P.map(function(p){return[pad+(p[0]-x0)*s+(W-2*pad-(x1-x0)*s)/2,pad+(p[1]-y0)*s+(H-2*pad-(y1-y0)*s)/2]})}
function ndCircle(n,o){o=o||{};var W=o.W||400,H=o.H||300,r=Math.min(W,H)/2-(o.pad||24),P=[];
  for(var i=0;i<n;i++){var a=-Math.PI/2+i*2*Math.PI/n;P.push([W/2+r*Math.cos(a),H/2+r*Math.sin(a)])}return P}
// pic: svg; P: positions; E: [[a,b],...]; o: r(i), fill(i), label(i), estroke(k,e), ewidth(k,e), dash(k,e), dir, click(i), name(i), lsize
function ndDraw(pic,P,E,o){o=o||{};pic.replaceChildren();
  var R=function(i){return o.r?o.r(i):9};
  if(o.dir){var d=S('defs'),m=S('marker',{id:o.mid||'ndah',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:9,markerHeight:9,markerUnits:'userSpaceOnUse',orient:'auto-start-reverse'});
    m.append(S('path',{d:'M0 0 L10 5 L0 10 z',fill:'var(--mut)'}));d.append(m);pic.append(d)}
  E.forEach(function(e,k){var a=P[e[0]],b=P[e[1]],x2=b[0],y2=b[1],x1=a[0],y1=a[1];
    if(o.dir){var dx=x2-x1,dy=y2-y1,dd=Math.sqrt(dx*dx+dy*dy)||1,rb=R(e[1])+2,ra=R(e[0]);x2-=dx/dd*rb;y2-=dy/dd*rb;x1+=dx/dd*ra;y1+=dy/dd*ra}
    var at={x1:x1,y1:y1,x2:x2,y2:y2,stroke:o.estroke?o.estroke(k,e):'var(--rule)','stroke-width':o.ewidth?o.ewidth(k,e):1.6};
    if(o.dash&&o.dash(k,e))at['stroke-dasharray']='4 3';if(o.dir)at['marker-end']='url(#'+(o.mid||'ndah')+')';
    var seen=o.multi?E.slice(0,k).filter(function(f){return f[0]===e[0]&&f[1]===e[1]}).length:0;
    if(seen){var mx=(x1+x2)/2,my=(y1+y2)/2,ux=-(y2-y1),uy=x2-x1,ul=Math.sqrt(ux*ux+uy*uy)||1,off=18*seen;delete at.x1;delete at.y1;delete at.x2;delete at.y2;at.fill='none';
      at.d='M'+x1+' '+y1+' Q'+(mx+ux/ul*off)+' '+(my+uy/ul*off)+' '+x2+' '+y2;pic.append(S('path',at))}
    else pic.append(S('line',at))});
  P.forEach(function(p,i){var g=S('g',o.click?{class:'knob',tabindex:'0',role:'button','aria-label':o.name?o.name(i):'Node '+(i+1)}:{});
    g.append(S('circle',{cx:p[0],cy:p[1],r:R(i),fill:o.fill?o.fill(i):'var(--b)',stroke:'var(--bg)','stroke-width':1.5}));
    var t=o.label?o.label(i):null;
    if(t!==null&&t!==undefined)g.append(S('text',{x:p[0],y:p[1]+(o.lin?4:-R(i)-5),'text-anchor':'middle','font-size':o.lsize||11.5,fill:o.lin?'var(--bg)':'var(--ink)','font-weight':o.lin?'600':'400'},String(t)));
    if(o.click){g.addEventListener('click',function(){o.click(i)});g.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();o.click(i)}})}
    pic.append(g)})}
if(typeof module!=='undefined')module.exports={ndLayout:ndLayout,ndCircle:ndCircle,ndDraw:ndDraw};
