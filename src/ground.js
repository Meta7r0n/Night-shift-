'use strict';
// The road is a ribbon in camera space. Project each edge independently:
// at a hairpin one corner may be behind the camera while the other is
// visible. Interpolate U/Z, V/Z and 1/Z, then recover UV at each pixel.
const Ground=(()=>{
 const near=.18;
 function corner(row,lateral,u){
  return {x:row.x+row.u*lateral,y:row.y,z:row.z+row.v*lateral,u,v:-row.s*32}
 }
 function clip(points){
  if(points.every(p=>p.z>=near))return points;
  const out=[];
  let a=points[points.length-1];
  for(const b of points){
   if((a.z>=near)!==(b.z>=near)){
    const t=(near-a.z)/(b.z-a.z);
    out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:near,
     u:a.u+(b.u-a.u)*t,v:a.v+(b.v-a.v)*t})
   }
   if(b.z>=near)out.push(b);
   a=b
  }
  return out
 }
 // One-time mip chain of the opaque 768 x 1024 tile. Box filtering
 // reduces shimmer where several metres fit into a handful of pixels.
 function pyramid(image){
  const base=new Uint32Array(image.data.buffer,image.data.byteOffset,image.width*image.height);
  const levels=[base];
  for(let n=1;n<=4;n++){
   const w=768>>n,h=1024>>n,prev=levels[n-1],next=new Uint32Array(w*h);
   for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++){
    const j=(y*w*2+x)*2;
    const a=prev[j],b=prev[j+1],c=prev[j+2*w],d=prev[j+2*w+1];
    const rb=(a&0xff00ff)+(b&0xff00ff)+(c&0xff00ff)+(d&0xff00ff);
    const g=(a&0xff00)+(b&0xff00)+(c&0xff00)+(d&0xff00);
    next[i++]=0xff000000|(((rb+0x020002)>>>2)&0xff00ff)|(((g+0x200)>>>2)&0xff00)
   }
   levels.push(next)
  }
  return levels
 }
 function raster(dst,w,h,cx,hz,fx,fy,rows,edge,levels){
  dst.fill(0);
  function project(p){
   const q=1/p.z;
   p.x=cx+fx*p.x*q;p.y=hz+fy*p.y*q;p.u*=q;p.v*=q;p.q=q
  }
  for(let i=rows.length-2;i>=0;i--){
   const a=rows[i],b=rows[i+1];
   if(a.z>118)continue;
   const verts=clip([corner(a,-edge,0),corner(a,edge,768),corner(b,edge,768),corner(b,-edge,0)]);
   let top=h,bottom=0;
   for(const p of verts){project(p);top=Math.min(top,p.y);bottom=Math.max(bottom,p.y)}
   // Sample at pixel centers, using the same half-open coverage rule
   // for both sides of every shared edge, including lap and tile seams.
   const last=Math.min(h,Math.ceil(bottom-.5));
   for(let y=Math.max(0,Math.ceil(top-.5));y<last;y++){
    const py=y+.5;
    let left=Infinity,right=-Infinity,lq,lu,lv,rq,ru,rv;
    let p=verts[verts.length-1];
    for(let j=0;j<verts.length;j++){
     const n=verts[j];
     if((p.y<=py)!==(n.y<=py)){
      const t=(py-p.y)/(n.y-p.y),x=p.x+(n.x-p.x)*t;
      if(x<left){left=x;lq=p.q+(n.q-p.q)*t;lu=p.u+(n.u-p.u)*t;lv=p.v+(n.v-p.v)*t}
      if(x>right){right=x;rq=p.q+(n.q-p.q)*t;ru=p.u+(n.u-p.u)*t;rv=p.v+(n.v-p.v)*t}
     }
     p=n
    }
    const x0=Math.max(0,Math.ceil(left-.5)),x1=Math.min(w,Math.ceil(right-.5));
    if(x1<=x0)continue;
    const inv=1/(right-left),dx=x0+.5-left;
    const dq=(rq-lq)*inv,du=(ru-lu)*inv,dv=(rv-lv)*inv;
    let q=lq+dx*dq,u=lu+dx*du,v=lv+dx*dv;
    const depth=1/(q+dq*(x1-x0)*.5);
    const footprint=Math.max(depth*384/(edge*fx),32*depth*depth/(fy*Math.max(.6,a.y)));
    const mip=footprint<2?0:footprint<4?1:footprint<8?2:footprint<16?3:4;
    const texture=levels[mip],tw=768>>mip,mask=(1024>>mip)-1,unit=1/(1<<mip);
    let index=y*w+x0;
    for(let x=x0;x<x1;x++,q+=dq,u+=du,v+=dv){
     const z=unit/q,tx=Math.min(tw-1,Math.max(0,u*z-.5)),ty=v*z-.5;
     const ix=tx|0,iy=Math.floor(ty),i0=(iy&mask)*tw+ix,i1=((iy+1)&mask)*tw+ix;
     const jump=ix<tw-1?1:0,s=((tx-ix)*16)|0,t=((ty-iy)*16)|0;
     const c0=texture[i0],c1=texture[i0+jump],c2=texture[i1],c3=texture[i1+jump];
     const w0=(16-s)*(16-t),w1=s*(16-t),w2=(16-s)*t,w3=s*t;
     // Separate packed channel pairs to avoid inter-channel carries.
     const rb=((c0&0xff00ff)*w0+(c1&0xff00ff)*w1+(c2&0xff00ff)*w2+(c3&0xff00ff)*w3);
     const g=((c0&0xff00)*w0+(c1&0xff00)*w1+(c2&0xff00)*w2+(c3&0xff00)*w3);
     dst[index++]=0xff000000|((rb>>>8)&0xff00ff)|((g>>>8)&0xff00)
    }
   }
  }
 }
 let surface,ctx,image,pixels,source,levels;
 function draw(c,w,h,cx,hz,f,rows,edge,tile){
  // Bound per-frame work on high-DPI phones. Only the road layer uses
  // this buffer. Tire marks, cars, HUD and scenery retain full resolution.
  const ratio=Math.min(1,Math.sqrt(330000/(w*h)));
  const width=Math.ceil(w*ratio),height=Math.ceil(h*ratio);
  if(!surface||width!==surface.width||height!==surface.height){
   surface=Chassis.canvas(width,height);ctx=surface.getContext('2d');
   image=ctx.createImageData(width,height);pixels=new Uint32Array(image.data.buffer)
  }
  if(source!==tile){
   levels=pyramid(tile.getContext('2d').getImageData(0,0,768,1024));source=tile
  }
  const sx=width/w,sy=height/h;
  raster(pixels,width,height,cx*sx,hz*sy,f*sx,f*sy,rows,edge,levels);
  ctx.putImageData(image,0,0);
  c.drawImage(surface,0,0,w,h)
 }
 return {draw,raster,pyramid}
})();
if(typeof module!=='undefined')module.exports=Ground;
