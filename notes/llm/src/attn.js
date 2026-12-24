/* softmax of a list, and a grid of attention weights */
const soft=a=>{const m=Math.max(...a),e=a.map(x=>Math.exp(x-m)),s=e.reduce((x,y)=>x+y,0);return e.map(x=>x/s)};
/* heat(rows,cols,W,{label,sel,on,fmt,left,cw,ch,bad}): sel marks a row, on(i) makes rows clickable, bad(i,j) crosses a cell out */
function heat(rows,cols,W,o={}){const L=o.left||110,cw=o.cw||74,ch=o.ch||38,top=34,w=L+cols.length*cw+8,h=top+rows.length*ch+8,s=svg(w,h,o.label||'Attention weights'),f=o.fmt||(v=>v.toFixed(2).replace(/^0/,''));
 cols.forEach((c,j)=>s.append(S('text',{x:L+j*cw+cw/2,y:22,class:'lab','text-anchor':'middle'},c)));
 rows.forEach((r,i)=>{s.append(S('text',{x:L-10,y:top+i*ch+ch/2+5,class:'lab'+(o.sel===i?' strong':''),'text-anchor':'end'},r));
  cols.forEach((_,j)=>{const x=L+j*cw,y=top+i*ch,b=o.bad&&o.bad(i,j);s.append(S('rect',{x:x+1.5,y:y+1.5,width:cw-3,height:ch-3,class:b?'gc':'f-b',style:b?'':`fill-opacity:${(.04+.5*Math.min(1,Math.max(0,W[i][j]))).toFixed(3)}`}),S('text',{x:x+cw/2,y:y+ch/2+5,class:'tick','text-anchor':'middle'},f(W[i][j],i,j)))});
  if(o.sel===i)s.append(S('rect',{x:L,y:top+i*ch,width:cols.length*cw,height:ch,class:'ln',style:'fill:none;stroke-width:2.5'}));
  if(o.on){const t=S('rect',{x:0,y:top+i*ch,width:w,height:ch,style:'fill:transparent;cursor:pointer'});t.addEventListener('click',()=>o.on(i));s.append(t)}});
 return s}
