'use strict';
// An offline, depth-buffered triangle renderer. Lighting is sampled per pixel
// from view-normal maps, shared by the garage, player and traffic. No WebGL
// context or external engine is needed.
const Finish=(()=>{
 const {M,build}=typeof require==='function'&&typeof module!=='undefined'?require('./mesh.js'):Coachwork;
 const {paint,glass,trim,black,steel,alloy,tyre,carbon,red,lamp,white,amber,caliper,dish,burgundy,opal,stripe,plate}=M;
 const meshes=new Map(),paints=new Map(),shaders=new Map();
 function model(id,level,custom){
  // Body geometry is shared across paint, pearl and headlight selections.
  let key=id*3+level;
  if(custom){
   const {rim='stock',wing='stock',exhaust=0,decal}=custom;
   const panel=decal==='labz'||decal==='number'||decal==='works'?decal:'';
   if(rim!=='stock'||wing!=='stock'||exhaust||panel)key=[key,rim,wing,exhaust,panel].join('/')
  }
  if(!meshes.has(key)){
   const mesh=build(id,level,custom),V=mesh.V,shifts=new Float32Array(2*V.length/7);
   for(let i=0,j=0;i<V.length;i+=7,j+=2){
    shifts[j]=.027*Math.sin(V[i+2]*1.51);shifts[j+1]=.039*Math.sin(V[i+2]*1.96+V[i]*1.22)
   }
   if(meshes.size>=15)meshes.delete(meshes.keys().next().value);
   mesh.shifts=shifts;meshes.set(key,mesh)
  }
  return meshes.get(key)
 }
 const clamp=x=>x<0?0:x>1?1:x,byte=x=>x>255?255:x<0?0:x|0;
 const color=(r,g,b)=>0xff000000|(byte(b)<<16)|(byte(g)<<8)|byte(r);
 const band=(v,w)=>clamp(1-Math.abs(v)/w);
 // Preintegrated sky, horizon, roof strips and pavement. Paint has a
 // coloured basecoat, tinted metallic flake, then a neutral specular layer.
 function lighting(night){
  const sun=night==='sun';
  if(shaders.has(night))return shaders.get(night);
  const buffers=Array.from({length:20},()=>new Uint32Array(262144));
  const base=new Float32Array(262144),coat=new Float32Array(262144*3);
  for(let i=0;i<262144;i++){
   let x=((i&511)-255.5)/255.5,y=((i>>9)-255.5)/255.5,z=Math.max(0,1-x*x-y*y);
   x*=Math.sqrt(1+z);y*=Math.sqrt(1+z);
   let rx=2*x*z,ry=2*y*z,rz=2*z*z-1;
   const up=clamp(ry*1.34+.09),ground=clamp(-ry*1.5-.09),rim=Math.pow(1-z,4)*.59;
   let sky=clamp(ry*4+.07)*(.23+.46*clamp(.7-ry));
   let horizon=band(ry-.06+.068*rx,.049)*clamp(.23-rz);
   const line=ry-.48+.17*rx-.194*rz,thin=ry-.806-.089*rx+.21*rz;
   let strip=band(line,.057)*clamp(1.8-1.66*rx)+.51*band(line,.152)+band(thin,.029)*.82+band(thin,.119)*.38;
   const panel=band(ry-.182+.14*rz,.081)*clamp(2.5*rx+1.31)+.51*band(ry-.23,.37);
   let light=band(rx-.64-.39*ry,.084)*clamp(.68+ry*1.31)*clamp(1.24+rz*1.87);
   const cold=band(rx+.74-.212*ry,.052)*clamp(.93+1.44*ry)+.49*band(rx+.66,.22)*up+.67*strip+sky+rim*.78;
   const warm=light+1.52*horizon+.48*panel*clamp(rx*2-.28)+rim*.64*clamp(rx*2);
   const glow=clamp(.28+rim*1.71+Math.max(0,y)*.34);
   const soft=4.8+ground*7+12*clamp(ry*.91)+rim*27+strip*glow*89+21*panel;
   let r=soft+glow*(warm*204+cold*55),g=soft*1.12+glow*(warm*(night?42:105)+cold*121),b=soft*1.41+glow*(warm*(night?125:58)+cold*179);
   let diffuse=.255+.36*clamp(y+.3)+.18*clamp(1-x*x)+.18*up+.06*ground;
   if(sun){
    // Warm directional sun, cool skylight and a band of hillside reflections.
    const spec=Math.pow(clamp(1-1.7*((rx+.48)**2+(ry-.67)**2)),15);
    const hill=band(ry-.14-.08*rx,.19);
    diffuse=.57+.54*clamp(.4+y*.72-x*.47)+.17*up;
    r=14+sky*116+spec*248+hill*19+rim*80+ground*21;
    g=18+sky*178+spec*236+hill*44+rim*89+ground*20;
    b=23+sky*229+spec*205+hill*26+rim*108+ground*22
   }
   base[i]=Math.max(.13,diffuse-.28*clamp(-y*2)-.27*rim-.14*band(ry+.14,.16));
   const skylight=1-.53*clamp((y-.67)*3.9);
   coat[i*3]=r*skylight;coat[i*3+1]=g*skylight;coat[i*3+2]=b*skylight;
   buffers[glass][i]=color(2+r*.36+sky*12,5+g*.43+sky*16,10+b*.46+sky*19);
   buffers[trim][i]=color(4+r*.119,6+g*.117,9+b*.119);
   buffers[black][i]=color(3,5,9);
   buffers[steel][i]=color(24+r*1.63+up*69,26+g*1.54+up*66,31+b*1.45+up*60);
   buffers[alloy][i]=color(14+r*.88+up*42,17+g*.86+up*39,22+b*.84+up*38);
   buffers[tyre][i]=color(4+10*diffuse+r*.052,5+11*diffuse+g*.051,7+13*diffuse+b*.047);
   buffers[carbon][i]=color(4+r*.34+up*6,5+g*.31+up*9,8+b*.32+up*12);
   buffers[red][i]=color((night?157:124)+r*.49,4+g*.23,14+b*.18);
   buffers[lamp][i]=color(255,night?54:28,night?31:19);
   buffers[white][i]=color(229,246,255);
   buffers[amber][i]=color(255,131+g*.31,28+b*.27);
   buffers[caliper][i]=color(185*diffuse+35,21+g*.14,8+b*.12);
   buffers[dish][i]=color(37+54*diffuse+r*.36,39+59*diffuse+g*.35,46+62*diffuse+b*.35);
   buffers[burgundy][i]=color(61+r*.61,3+g*.24,12+b*.22);
   buffers[opal][i]=color(117+r*.71,141+g*.72,155+b*.73);
   buffers[stripe][i]=color(205+r*.34,22+g*.24,5+b*.26);
   buffers[M.gold][i]=color(119*diffuse+61+r*.64,81*diffuse+34+g*.49,22*diffuse+5+b*.23);
   buffers[M.yellow][i]=color(255,201+g*.28,15+b*.22);
   buffers[plate][i]=color(218,226,230)
  }
  const data={buffers,base,coat};shaders.set(night,data);return data
 }
 function materials(m,night,brake){
  const {buffers,base,coat}=lighting(night),[r,g,b]=m.rgb;
  const pearl=m.custom?.pearl;
  const key=((r*256+g)*256+b)*6+(pearl?3:0)+(night==='sun'?2:night?1:0);
  if(!paints.has(key)){
   const table=new Uint32Array(262144);
   if(pearl){
    // The view-normal coordinates are radial. Shift the interference
    // colour from cool violet to turquoise as each panel turns away.
    for(let i=0;i<262144;i++){
     const x=((i&511)-255.5)/255.5,y=((i>>9)-255.5)/255.5,t=clamp(x*x+y*y);
     const violet=band(t-.34,.35)**2,cyan=band(t-.79,.49)**2;
     const d=base[i]*(1-.21*violet-.26*cyan);
     table[i]=color(r*d+coat[3*i]+58*violet,g*d+coat[3*i+1]+88*cyan,b*d+coat[3*i+2]+95*violet+72*cyan)
    }
   }else for(let i=0;i<262144;i++)table[i]=color(r*base[i]+coat[3*i],g*base[i]+coat[3*i+1],b*base[i]+coat[3*i+2]);
   if(paints.size>=12)paints.delete(paints.keys().next().value);
   paints.set(key,table)
  }
  buffers[paint]=paints.get(key);
  if(night==='sun'){
   const tail=brake?color(255,115,55):color(178,21,12);
   if(buffers[lamp][0]!==tail)buffers[lamp].fill(tail)
  }
  else if(night&&buffers[lamp][0]!==color(255,brake?179:54,brake?94:31))buffers[lamp].fill(color(255,brake?179:54,brake?94:31));
  return buffers
 }
 // Reuse large scratch buffers. Only the vehicle's bounding rectangle is
 // ever rasterized or transferred to the racing canvas.
 let points=new Float32Array(0),pixels=new Uint32Array(0),depth=new Float32Array(0);
 function project(geo,o){
  const {angle,roll=0,grade=0,ox=0,oy,oz,pivot,f,cx,cy,spin=0}=o;
  const ca=Math.cos(angle),sa=Math.sin(angle),sn=Math.sin(spin),cs=Math.cos(spin);
  function P(x,y,z){
   let k=f/(oz+ca*(z-pivot)-sa*x);
   return [cx+k*(ox+ca*x+sa*(z-pivot)),cy+k*(oy+roll*x-y+grade*z),k]
  }
  const V=geo.V,N=V.length/7;
  if(points.length<N*5)points=new Float32Array(N*5);
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  const sweep=o.night?.032*Math.sin((o.s||0)*.231):0;
  const eyeX=sa*oz-ca*ox,eyeZ=pivot-ca*oz-sa*ox,shifts=geo.shifts;
  for(let part of geo.parts){
   part.skip=part.tag===2?eyeZ<-.3:part.tag!==0&&part.tag*eyeX<geo.w-.12;
   if(part.skip)continue;
   const index=part.lo/7;
   for(let i=part.lo,j=index*5,l=index*2;i<part.hi;i+=7,j+=5,l+=2){
   let x=V[i],y=V[i+1],z=V[i+2],nx=V[i+3],ny=V[i+4],nz=V[i+5],ax=V[i+6];
   if(ax&&spin){
    const r=y-geo.R,b=z-ax,k=ny;
    y=geo.R+r*cs-b*sn;z=ax+b*cs+r*sn;
    ny=ny*cs-nz*sn;nz=nz*cs+k*sn
   }
   const invZ=1/(oz+ca*(z-pivot)-sa*x),vx=-(ox+ca*x+sa*(z-pivot))*invZ,vy=(oy+roll*x-y+grade*z)*invZ;
   const X=cx-f*vx,Y=cy+f*vy;
   x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);
   points[j]=X;points[j+1]=Y;points[j+2]=invZ;
   const nxr=nx+roll*ny,nyr=ny-roll*nx;
   let a=ca*nxr+sa*nz,b=nyr,c=sa*nxr-ca*nz;
   const q=1/Math.sqrt(1+vx*vx+vy*vy),dot=(a*vx+b*vy+c)*q;
   // Rotate the normal toward the local eye vector. A small position
   // dependency keeps reflections moving across the long body panels.
   const h=(c+dot)*q/(1+q),sign=dot<0?-1:1;
   a=(a-h*vx)*sign;b=(b-h*vy)*sign;
   const dirX=(X-cx)/f,dirY=(Y-cy)/f;
   const weight=.499/Math.sqrt(1+Math.abs(dot)),shift=(.21+.79*Math.abs(dot));
   points[j+3]=clamp(.5+weight*(a+shift*(.19*dirX+shifts[l]+sweep)))*511;
   points[j+4]=clamp(.5+weight*(b+shift*(.21*dirY+shifts[l+1]+sweep)))*511
  }
  }
  return {x0:Math.floor(x0)-1,x1:Math.ceil(x1)+1,y0:Math.floor(y0)-1,y1:Math.ceil(y1)+1,P,N}
 }
 // Screen-space barycentric gradients, inverse-depth visibility, normal-map
 // sampling. Rasterize by horizontal spans for inexpensive subpixel triangles.
 function raster(geo,maps,w,h,m){
  const decal=m.custom?.decal,lights=m.custom?.lights,gold=m.gold;
  const racing=decal==='stripe',works=decal==='works',number=decal==='number';
  const lab=m.custom?.livery==='labz';
  const stripedBody=gold||racing||works||number||lab;
  const ink=m.rgb[0]*.3+m.rgb[1]*.59+m.rgb[2]*.11>151?maps[carbon]:maps[plate];
  const lens=lights==='violet'?color(184,101,255):lights==='amber'?color(255,166,35):lights==='ice'?color(64,211,255):0;
  const beam=lights==='violet'?color(229,203,255):lights==='amber'?color(255,224,109):color(173,249,255);
  const size=w*h;
  if(pixels.length<size){pixels=new Uint32Array(size);depth=new Float32Array(size)}
  else {pixels.fill(0,0,size);depth.fill(0,0,size)}
  const p=points,T=geo.T;
  for(let part of geo.parts){
   if(part.skip)continue;
   for(let j=part.from;j<part.to;j+=4){
   let a=5*T[j],b=5*T[j+1],c=5*T[j+2],l;
   if(p[a+1]>p[b+1]){l=a;a=b;b=l}
   if(p[b+1]>p[c+1]){l=b;b=c;c=l}
   if(p[a+1]>p[b+1]){l=a;a=b;b=l}
   const ya=p[a+1],yb=p[b+1],yc=p[c+1],start=Math.max(0,Math.ceil(ya)),stop=Math.min(h,Math.ceil(yc));
   if(start>=stop)continue;
   const xa=p[a],xb=p[b],xc=p[c],dx1=xb-xa,dx2=xc-xa,dy1=yb-ya,dy2=yc-ya;
   const det=dx1*dy2-dx2*dy1;
   if(Math.abs(det)<.00001)continue;
   const u=dy2/det,v=-dy1/det;
   const Z=p[a+2],nz=p[c+2]-Z,sz=u*(p[b+2]-Z)+v*nz;
   const X=p[a+3],nx=p[c+3]-X,sx=u*(p[b+3]-X)+v*nx;
   const Y=p[a+4],ny=p[c+4]-Y,sy=u*(p[b+4]-Y)+v*ny;
   const inv=1/dy2,d1=dx1/dy1,d2=(xc-xb)/(yc-yb),mat=T[j+3],data=maps[mat];
   // Project the twin championship stripes in body space. Interpolating
   // x/depth keeps them aligned over the fenders and spoiler as the car turns.
   const striped=stripedBody&&mat===paint;
   const tint=lens&&(mat===opal||mat===white)&&geo.V[a/5*7+2]>geo.fz?(mat===white?beam:lens):0;
   let lat=0,delta=0,slope=0,along=0,span=0,step=0;
   if(striped){
    if(lab){
     along=geo.V[a/5*7+2]*Z;
     span=geo.V[c/5*7+2]*p[c+2]-along;
     step=u*(geo.V[b/5*7+2]*p[b+2]-along)+v*span
    }
    lat=geo.V[a/5*7]*Z;
    delta=geo.V[c/5*7]*p[c+2]-lat;
    slope=u*(geo.V[b/5*7]*p[b+2]-lat)+v*delta
   }
   for(let y=start;y<stop;y++){
    const t=(y-ya)*inv,x=xa+dx2*t,end=y<yb?xa+d1*(y-ya):xb+d2*(y-yb);
    let from=Math.max(0,Math.ceil(Math.min(x,end))),to=Math.min(w,Math.ceil(Math.max(x,end)));
    let off=from-x,z=Z+nz*t+sz*off,n1=X+nx*t+sx*off,n2=Y+ny*t+sy*off;
    for(let i=y*w+from,L=y*w+to;i<L;i++,z+=sz,n1+=sx,n2+=sy){
     if(depth[i]<z){
      depth[i]=z;
      const texel=((n1+.5)|0)+(((n2+.5)|0)<<9);
      if(striped){
       const lateral=(lat+delta*t+slope*(off+i-y*w-from))/z;
       const distance=Math.abs(racing?Math.abs(lateral)-.136:lateral-.29);
       let vinyl=data;
       if(lab){
        // Diagonal signal bands wrap continuously across the roof and flanks.
        const longitudinal=(along+span*t+step*(off+i-y*w-from))/z;
        const band=longitudinal+.83*lateral;
        const d=Math.abs(lateral+.41);
        if(band<1.05||d<.15)vinyl=maps[carbon];
        if(band>=1.05&&band<1.39||d<.042)vinyl=maps[stripe];
        if(band>=1.39&&band<1.46||d>.16&&d<.183)vinyl=maps[plate];
        if(band>1.51&&band<1.93&&band%.14<.065)vinyl=maps[carbon]
       }
       if(gold){
        if(distance<.093||distance>.127&&distance<.152)vinyl=maps[M.gold]
       }else if(works){
        if(distance<.124)vinyl=maps[carbon];
        else if(distance<.188)vinyl=lateral<.29?maps[stripe]:maps[plate]
       }else if(number){
        if(distance<.066)vinyl=ink
       }else if(racing&&(distance<.1||distance>.119&&distance<.137))vinyl=ink;
       pixels[i]=vinyl[texel]
      }else pixels[i]=tint||data[texel]
     }
    }
   }
  }
  }
  return pixels.subarray(0,size)
 }
 function draw(m,o){
  const geo=model(m.id,o.level,m.custom),bounds=project(geo,o),{x0,x1,y0,y1,P,N}=bounds,ss=o.ss||1;
  let w=Math.ceil((x1-x0)*ss),h=Math.ceil((y1-y0)*ss);
  if(!w||!h||w*h>7000000)return null;
  if(ss!==1||x0||y0)for(let i=0;i<N*5;i+=5){
   points[i]=(points[i]-x0)*ss-.5;points[i+1]=(points[i+1]-y0)*ss-.5
  }
  const maps=materials(m,o.sun?'sun':!!o.night,o.brake);
  const rgba=raster(geo,maps,w,h,m);
  return {rgba,w,h,P,x:x0,y:y0,geo,ss}
 }
 return {model,draw,project}
})();
if(typeof module!=='undefined')module.exports=Finish;
