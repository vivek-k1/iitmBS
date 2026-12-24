/* A small neural network: one hidden layer, linear outputs. f: outputs for x. back: adds the push d on output a for the last x. step: one learning step (Adam or plain). */
function mkNet(I,H,O,rnd,relu=true){const n=(I+1)*H+(H+1)*O,w=new Float64Array(n),B=(I+1)*H;let z=0;
  for(let h=0;h<H;h++){for(let i=0;i<I;i++)w[z++]=(rnd()*2-1)*Math.sqrt(3/I);w[z++]=(rnd()*2-1)*.5}
  for(let o=0;o<O;o++){for(let h=0;h<H;h++)w[z++]=(rnd()*2-1)*Math.sqrt(3/H)*.3;w[z++]=0}
  const y=new Float64Array(H),g=new Float64Array(n),m=new Float64Array(n),v=new Float64Array(n);let t=0;
  return{w,
    f(x,out,W=w){let k=0;for(let h=0;h<H;h++){let s=0;for(let i=0;i<I;i++)s+=W[k++]*x[i];s+=W[k++];y[h]=relu?(s>0?s:0):Math.tanh(s)}for(let o=0;o<O;o++){let s=0;for(let h=0;h<H;h++)s+=W[k++]*y[h];out[o]=s+W[k++]}return out},
    back(x,a,d){const b=B+a*(H+1);for(let h=0;h<H;h++){if(relu&&y[h]===0)continue;g[b+h]-=d*y[h];const e=-d*w[b+h]*(relu?1:1-y[h]*y[h]),r=h*(I+1);for(let i=0;i<I;i++)g[r+i]+=e*x[i];g[r+I]+=e}g[b+H]-=d},
    step(lr,c=1,adam=true){t++;const a=1-.9**t,b=1-.999**t;for(let i=0;i<n;i++){const q=g[i]/c;g[i]=0;if(adam){m[i]=.9*m[i]+.1*q;v[i]=.999*v[i]+.001*q*q;w[i]-=lr*(m[i]/a)/(Math.sqrt(v[i]/b)+1e-8)}else w[i]-=lr*q}}}}
/* pole on a cart, the usual physics with time step 0.02 */
function mkCart(){let s;return{reset(){return s=[0,0,0,0].map(()=>Math.random()*.1-.05)},step(a){const[x,v,p,w]=s,F=a?10:-10,c=Math.cos(p),n=Math.sin(p),q=(F+.05*w*w*n)/1.1,al=(9.8*n-c*q)/(.5*(4/3-.1*c*c/1.1)),ac=q-.05*al*c/1.1;s=[x+.02*v,v+.02*ac,p+.02*w,w+.02*al];return[s,Math.abs(s[0])>2.4||Math.abs(s[2])>.2094]}}}
