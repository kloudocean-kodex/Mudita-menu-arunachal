/* Small parametric 3D renderer. Surfaces use local normals, a depth buffer and
   barycentric shading. No external engine, camera, AR permissions or downloads. */
function steamer(canvas,turn,reduce){
 const {cos:C,sin:S,PI,abs,max,min,pow,sqrt}=Math,T=PI*2,ctx=canvas.getContext('2d');
 if(!ctx)throw Error('canvas');
 const v=[],idx=[];
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 function surface(N,M,point,shade){
  let offset=v.length;
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
   let a=i*T/N,t=j/M,p=point(a,t),u=sub(point(a+.001,t),point(a-.001,t)),w=sub(point(a,t+.0005),point(a,t-.0005));
   let x=w[1]*u[2]-w[2]*u[1],y=w[2]*u[0]-w[0]*u[2],z=w[0]*u[1]-w[1]*u[0];
   let r=Math.hypot(x,y,z)||1;
   const k=offset+j*(N+1)+i;
   v.push([...p,x/r,y/r,z/r,...shade(a,t,p)]);
   if(i<N&&j<M)idx.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)
  }
 }
 const color=(p,k)=>[p[0]*k,p[1]*k,p[2]*k];
 function lathe(r,y,R,Y,base,grain=0,levels=1){
  surface(112,levels,(a,t)=>[(r+(R-r)*t)*C(a),y+(Y-y)*t,(r+(R-r)*t)*S(a)],(a,t,p)=>{
   let w=grain*(S(211*p[1]+2*S(5*a))*.07+S(4*a+51*p[1])*.04+.024*C(a*47));
   return color(base,1+w);
  })
 }
 const gold=[221,157,80],pale=[243,190,111],dark=[137,74,31],navy=[38,59,79];
 // Tapered bamboo body, rim, bands and binding seams.
 lathe(1.21,-.55,1.23,.03,gold,1,37);
 lathe(1.165,.02,1.16,-.30,dark,.7,12);
 lathe(1.16,-.27,.001,-.27,[111,68,30]);
 for(let [y,h] of [[-.55,.07],[-.35,.033],[-.12,.032],[.012,.055]]){
  lathe(1.22,y-.016,1.25,y,dark);
  lathe(1.25,y,1.25,y+h,pale,.5,5);
  lathe(1.25,y+h,1.16,y+h,[255,210,133],.5,3);
  lathe(1.16,y+h,1.16,y,[178,110,57]);
 }
 for(let k=0;k<7;k++)for(let n=0;n<3;n++){
  let a=k*T/7+n*.032;
  surface(8,5,(b,t)=>{let u=a+.038*t+.01*S(b),r=1.23+.018*S(t*PI)+.006*C(b);return [r*C(u),-.29+.15*t,r*S(u)]},()=>dark);
 }
 // Ruffled leaf liner.
 for(let k=0;k<8;k++){
  const a=k*T/8;
  surface(34,7,(b,t)=>{const r=.5+.485*t*C(b),z=.41*t*S(b);
   return [(.14+r)*C(a)-z*S(a),-.205+t*.06+.1*pow(t,4)*(.65+.38*S(9*b+3*t)),(.14+r)*S(a)+z*C(a)]
  },(b,t)=>color([105,144,55],.6+.48*t+.1*S(7*b)))
 }
 // Each pleat spirals towards the pinched top. The base is flatter than the crown.
 for(let k=0;k<6;k++){
  let phase=T*k/6+.13,cx=.768*C(phase),cz=.768*S(phase);
  function fold(a,t){return pow(.5+.5*C(12*a+4.5*t+phase+.4*S(5*a)),2.6)}
  function shape(a,t){
   const b=t*PI,h=pow(.5-.5*C(b),1.48),f=fold(a,t);
   const r=.397*S(b)*(.98+.04*S(3*a+phase)-.38*pow(t,3)+.13*C(b))*(1-.225*f*pow(t,1.2))+.041*Math.exp(-300*(t-.868)**2);
   return [cx+r*C(a)+.042*h*S(phase*5),-.145+(.621+.027*C(phase*2))*h+.022*f*h*S(b)-.025*Math.exp(-430*(t-1)**2),cz+r*S(a)+.029*h*C(phase*3)]
  }
  surface(96,33,shape,(a,t,p)=>{
   const f=fold(a,t),ao=.64+.36*min(1,t*1.7)-f*t*.26+.02*C(a*6+phase)+.012*S(48*a+3*t);
   return color([255,230,180],ao)
  });
 }
 // Indigo chutney bowl, contrasting rings and a glossy pool of chilli sauce.
 lathe(.235,-.17,.327,.116,navy);lathe(.328,.117,.3,.117,[252,213,138]);lathe(.3,.117,.292,.068,[185,142,87]);
 lathe(.31,.055,.314,.068,pale);lathe(.322,.094,.324,.101,pale);
 surface(58,10,(a,t)=>[.298*(1-t)*C(a),.085+.004*S(13*a)*S(t*17),.298*(1-t)*S(a)],(a,t)=>color([204,55,20],.92+.15*C(a*14+t*20)));
 for(let j=0;j<30;j++){
  const a=2.39996*j,r=.263*sqrt(j/31),b=j%5===0;
  surface(8,4,(u,t)=>[r*C(a)+.018*C(u)*S(PI*t),.09-.009*C(PI*t),r*S(a)+.009*S(u)*S(PI*t)],()=>b?[96,140,52]:[255,185,86])
 }
 let W,H,depth,img,scale,pix;
 const points=new Float32Array(v.length*6);
 function resize(){
  const ratio=min(2,devicePixelRatio||1),w=Math.min(940,Math.round(canvas.clientWidth*ratio)),h=Math.round(canvas.clientHeight*w/(canvas.clientWidth||1));
  if(w<=0||h<=0||w===W&&h===H)return;
  canvas.width=W=w;canvas.height=H=h;
  img=ctx.createImageData(W,H);pix=img.data;depth=new Float32Array(W*H);
  scale=min(W/2.92,H/2.79);
 }
 let yaw=.22,tilt=.74;
 function render(){
  resize();if(!img)return;
  depth.fill(-10);pix.fill(0);
  let c=C(yaw),s=S(yaw),a=C(tilt),b=S(tilt),P=points;
  for(let j=0;j<v.length;j++){
   let q=v[j],i=j*6,x=q[0]*c+q[2]*s,z=q[2]*c-q[0]*s,nx=q[3]*c+q[5]*s,nz=q[5]*c-q[3]*s,ny=q[4];
   P[i]=W*.5+x*scale;P[i+1]=H*.455-(q[1]*a-z*b)*scale;P[i+2]=q[1]*b+z*a;
   let diffuse=max(0,ny*.841-nx*.47+nz*.27);
   let gloss=pow(max(0,-.27*nx+.91*ny+.31*nz),26)*25;
   let lum=.62+.44*diffuse+.045*ny+.02*nz;
   P[i+3]=q[6]*lum+gloss;P[i+4]=q[7]*lum+gloss;P[i+5]=q[8]*lum+gloss;
  }
  for(let k=0;k<idx.length;k+=3){
   const l=idx[k]*6,m=idx[k+1]*6,n=idx[k+2]*6;
   let x=P[l],y=P[l+1],u=P[m]-x,f=P[m+1]-y,w=P[n]-x,g=P[n+1]-y,d=u*g-w*f;
   if(abs(d)<.0001)continue;
   let x0=max(0,Math.ceil(min(x,P[m],P[n]))),x1=min(W-1,Math.floor(max(x,P[m],P[n])));
   let y0=max(0,Math.ceil(min(y,P[m+1],P[n+1]))),y1=min(H-1,Math.floor(max(y,P[m+1],P[n+1])));
   for(let j=y0;j<=y1;j++){
    for(let i=x0;i<=x1;i++){
     let p=((i-x)*g-(j-y)*w)/d;if(p<-.0001)continue;
     let q=((j-y)*u-(i-x)*f)/d,r=1-p-q;if(q<-.0001||r<-.0001)continue;
     let dep=P[l+2]*r+P[m+2]*p+P[n+2]*q,o=j*W+i;if(dep<=depth[o])continue;
     depth[o]=dep;o*=4;
     for(let h=0;h<3;h++)pix[o+h]=r*P[l+h+3]+p*P[m+h+3]+q*P[n+h+3];
     pix[o+3]=255
    }
   }
  }
  ctx.putImageData(img,0,0)
 }
 let raf=0,drag=null;
 function schedule(){cancelAnimationFrame(raf);raf=requestAnimationFrame(render)}
 function rotate(delta){
  cancelAnimationFrame(raf);
  if(reduce){yaw+=delta;render();return}
  const start=performance.now(),angle=yaw;
  function spin(t){let ratio=min(1,max(0,(t-start)/820));yaw=angle+delta*(1-pow(1-ratio,3));render();if(ratio<1)raf=requestAnimationFrame(spin)}
  raf=requestAnimationFrame(spin)
 }
 turn.onclick=()=>rotate(PI*.55);
 canvas.onpointerdown=e=>{cancelAnimationFrame(raf);canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,tilt]};
 canvas.onpointermove=e=>{if(!drag)return;yaw=drag[2]+(e.clientX-drag[0])*.014;tilt=min(1.42,max(.24,drag[3]+(e.clientY-drag[1])*.01));schedule()};
 canvas.onlostpointercapture=()=>drag=null;
 canvas.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?-.28:.28;
  else tilt=min(1.42,max(.24,tilt+(e.key==='ArrowDown'?.12:-.12)));schedule()
 };
 window.addEventListener('resize',schedule);render();if(!reduce)rotate(.55);
 return ()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',schedule)};
}
