// Fast Fourier transform for lengths that are powers of two, and for pictures of that size
const ftLine=(re,im,inv)=>{const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
  for(let l=2;l<=n;l<<=1){const a=2*Math.PI/l*(inv?1:-1),h=l>>1;for(let i=0;i<n;i+=l)for(let k=0;k<h;k++){const c=Math.cos(a*k),s=Math.sin(a*k),x=re[i+k+h]*c-im[i+k+h]*s,y=re[i+k+h]*s+im[i+k+h]*c;re[i+k+h]=re[i+k]-x;im[i+k+h]=im[i+k]-y;re[i+k]+=x;im[i+k]+=y}}
  if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}};
const ft2=(re,im,n,inv)=>{const R=Float64Array.from(re),I=Float64Array.from(im);for(let y=0;y<n;y++){const a=R.subarray(y*n,y*n+n),b=I.subarray(y*n,y*n+n);ftLine(a,b,inv)}const a=new Float64Array(n),b=new Float64Array(n);for(let x=0;x<n;x++){for(let y=0;y<n;y++){a[y]=R[y*n+x];b[y]=I[y*n+x]}ftLine(a,b,inv);for(let y=0;y<n;y++){R[y*n+x]=a[y];I[y*n+x]=b[y]}}return[R,I]};
if(typeof module!=='undefined')module.exports={ftLine,ft2};
