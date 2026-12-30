'use strict';
// Model space in metres. +Z is the nose. Surfaces share sampled tangent normals,
// with split boundaries for stamped creases, glass seals and machined edges.
const Coachwork=(()=>{
 const sin=Math.sin,cos=Math.cos,abs=Math.abs,PI=Math.PI,tau=PI*2;
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,u)=>a+(b-a)*u;
 const M={paint:0,glass:1,trim:2,black:3,steel:4,alloy:5,tyre:6,carbon:7,red:8,lamp:9,white:10,amber:11,caliper:12,dish:13,burgundy:14,opal:15,stripe:16,plate:17,gold:18,yellow:19};
 const {paint,glass,trim,black,steel,alloy,tyre,carbon,red,lamp,white,amber,caliper,dish,burgundy,opal,stripe,plate}=M;
 const catalog=typeof module!=='undefined'?require('./profiles.js'):BodyPlans;
 // Underground builds. Art dimensions in mm: overall envelope, wheelbase,
 // rear axle, tyre radius, rocker clearance, sill & nose heights, glasshouse
 // stations (rear foot, rear header, front header, front foot), roof tuck.
 const underground=[
  [4625,1770,1300,2610,1060,323,153,884,625,540,1460,2440,3370,204], // SVX
  [4280,1620,1495,2455, 970,310,193,902,766,112, 485,2390,3000,120], // Leone
  [3695,1535,1420,2285, 650,283,171,849,688,119, 427,2000,2650,118], // Justy
  [4450,1690,1295,2465,1050,304,155,931,555,523,1430,2140,2990,166], // XT
  [4465,1740,1425,2540, 945,320,118,936,744,655,1390,2390,3170,161], // RA-R
  [4424,1620,1415,2456,1100,320,204,902,740,1795,1905,2520,3095,121],// Targa
  [4415,1740,1425,2540, 936,323,138,939,737,649,1380,2380,3160,161], // STI
  [4650,1890,1270,2750, 925,351,124,994,684,348,1340,2310,3370,202], // B11S
  [4370,1690,1470,2470,1000,309,189,923,722,126, 485,2360,3080,124], // Loyale
  [3930,1480,1390,2420, 825,276,192,842,706,705,1045,2170,2640,111], // FF-1
  [4370,1690,1340,2470,1000,305,149,930,684,302,1110,2210,3000,133], // RX
  [4350,1690,1395,2520, 918,311,127,895,674,730,1420,2350,3050,158], // P1
  [4200,1880,1250,2550, 905,355,177,928,684,1310,1470,2050,2790,134],// B9
  [4340,1690,1395,2520, 915,308,139,892,679,725,1410,2340,3040,157], // GC8
  [4300,1600,1400,2455,1020,306,207,899,745,1760,1860,2450,3050,108],// Gen I
  [4405,1730,1410,2525, 946,315,131,937,730,654,1370,2360,3140,162], // S202
  [5010,2000,1200,2840,1090,353, 73,749,477,700,1860,2520,3640,401]  // E-RA
 ];
 function undergroundPlan(id){
  const [L,B,H,base,rz,R,bottom,belt,tip,heel,tail,header,cowl,tuck]=underground[id-25].map(v=>v*.001);
  return {L,w:B/2,H,base,rz,R,bottom,belt,tip,heel,tail,header,cowl,tuck,
   fz:rz+base,g:id===34?0:[26,27,28,30,33,35,39].includes(id)?1:([32,37,41].includes(id)?5:2),family:id,drop:0}
 }
 function build(id,level=2,custom){
  const {rim,wing,exhaust=0,decal}=custom||{};
  const rallyRim=rim==='rally',meshRim=rim==='mesh',darkRim=rim==='black';
  const fitted=rallyRim||meshRim||darkRim;
  const plan=id>=25?undergroundPlan(id):id===24?{L:4.56,w:1.015,H:1.73,rz:.96,fz:3.56,R:.395,base:2.6,g:2,drop:0,bottom:.235,family:24}:catalog.get(id);
  const {L,w,rz,fz,H,R,base,g,drop,bottom,section}=plan;
  const old=g<2,round=g===3,modern=g===5,edition=(id>=6&&id<=9)||(id>=18&&id<=21);
  const prince=[10,11,17].includes(id),wagon=plan.family===22,wedge=plan.family===14||plan.family===15;
  const gc=id===23;
  const vintageBody=!gc&&id>=10&&id!==12&&id!==20;
  const levels=(a,b,c)=>level===2?a:level?b:c;
  const hi=level===2,mid=level>0,low=!mid,n=hi?48:mid?24:10;
  const V=[],T=[],lights=[],pipes=[],labels=[],parts=[];
  let firstV=0,firstT=0;
  // Parts can be skipped before projection when fully occluded by the body.
  function commit(tag=0){
   if(V.length>firstV)parts.push({tag,lo:firstV,hi:V.length,from:firstT,to:T.length,skip:false});
   firstV=V.length;firstT=T.length
  }
  let spinner=0;
  function patch(mat,nu,nv,fn,loop=false){
   const off=V.length/7,W=nu+1,A=[];
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)A.push(fn(i/nu,j/nv,i,j));
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const k=i+j*W,p=A[k],p1=A[i?k-1:loop?k+nu-1:k],p2=A[i<nu?k+1:loop?k-nu+1:k],p3=A[j?k-W:k],p4=A[j<nv?k+W:k];
    let ax=p2[0]-p1[0],ay=p2[1]-p1[1],az=p2[2]-p1[2],bx=p4[0]-p3[0],by=p4[1]-p3[1],bz=p4[2]-p3[2];
    let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,len=Math.sqrt(x*x+y*y+z*z)||1;
    V.push(p[0],p[1],p[2],x/len,y/len,z/len,spinner);
    if(i&&j){
     const m=typeof mat==='function'?mat((i-.5)/nu,(j-.5)/nv,i-1,j-1):mat;
     if(m<0)continue;
     let h=k+off;T.push(h-W-1,h-W,h,m,h-W-1,h,h-1,m)
    }
   }
  }
  function box(mat,x,y,z,dx,dy,dz,bevel=0,warp=null){
   // Rounded cuboids from the Minkowski sum of a cuboid and sphere.
   if(low&&id>=25&&bevel<.045)bevel=0;
   const size=[dx*.5,dy*.5,dz*.5],r=Math.min(bevel,...size)*.98;
   for(let ax=0;ax<3;ax++)for(let side of [-1,1]){
    const u=(ax+1)%3,v=(ax+2)%3;
    patch(mat,r?3:1,r?3:1,(s,t,i,j)=>{
     const edge=(m,h)=>m===0?-h:m===1?-h+r:m===2?h-r:h;
     let p=[0,0,0];p[ax]=side*size[ax];p[u]=r?edge(i,size[u]):(2*s-1)*size[u];p[v]=r?edge(j,size[v]):(2*t-1)*size[v];
     if(r){
      const q=p.map((f,k)=>clamp(f,r-size[k],size[k]-r)),dist=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
      for(let k=0;k<3;k++)p[k]=q[k]+(p[k]-q[k])*r/dist
     }
     return warp?warp(x+p[0],y+p[1],z+p[2]):[x+p[0],y+p[1],z+p[2]]
    })
   }
  }
  function lens(mat,x,y,z,rad,ry,depth,segs=12){
   patch(mat,id>=25&&!hi?Math.min(segs,mid?10:7):segs,id>=25&&!hi?(mid?5:4):6,(u,v)=>[x+rad*cos(u*tau)*sin(.003+v*3.135),y+ry*cos(.003+v*3.135),z+depth*sin(u*tau)*sin(.003+v*3.135)],true)
  }
  function ring(mat,x,y,z,rx,ry,at,bt,conv=(x,y,z)=>[x,y,z],segs=n){
   patch(mat,segs,1,(u,v)=>conv(x+rx*cos(u*tau)*mix(at,bt,v),y+ry*sin(u*tau)*mix(at,bt,v),z),true)
  }
  function bead(mat,fn,count,thick,ax=1){
   patch(mat,count,1,(u,v)=>{
    let p=fn(u);p[ax]+=(v-.5)*thick;return p
   })
  }
  const smooth=t=>clamp(t)**2*(3-2*clamp(t)),bump=(x,r)=>Math.exp(-((x/r)**2));
  if(id>=25){
   const {belt,tip,heel,tail,header,cowl,tuck}=plan;
   const svx=id===25,estate=id===26||id===33,hatch=id===27,xt=id===28,ute=id===30||id===39,ff=id===34;
   const open=id===37,proto=id===41,b11=id===32,wrx=[29,31,36,38,40].includes(id),early=id===36||id===38;
   const door4=estate||hatch||ff||wrx&&id!==36||b11;
   const lamps=[],bevel=hi?.012:0,detail=levels(18,11,6),span=levels(28,17,9);
   const roundEnd=old?.074:proto?.211:svx||modern?.203:.186;
   const flare=proto?.148:wrx?.066:modern?.072:ff?.027:old?.018:.033;
   const arch=R+(proto?.018:ute?.069:old?.05:.03);
   const haunch=z=>Math.max(bump(z-rz,.47),bump(z-fz,.47));
   const distance=z=>Math.min(abs(z-rz),abs(z-fz));
   const halfW=z=>w-flare*(1-haunch(z))-(old?.024:.038)*(smooth(1-z/.55)+smooth(1-(L-z)/.56));
   const corner=x=>roundEnd*(.46*x*x+.54*Math.pow(abs(x),8));
   const form=(x,y,z)=>{
    const a=smooth(1-z/.58),b=smooth(1-(L-z)/.58);
    // The corners roll away into both lamp clusters. Bumpers push out
    // from the end pressings below the lamps, then tuck under at the lip.
    const capY=(front)=>smooth(1-(front?tip-y:belt-y)/.128);
    const d=(old?.027:.056),under=smooth(1-(y-bottom)/.154);
    const tuckIn=(front)=>d*(.64*under+.35*capY(front)+.42*smooth((y-.416)/.113));
    const cornerX=.042*(old?.58:1)*smooth((abs(x)/w-.74)/.18);
    const x2=x-Math.sign(x)*cornerX*(smooth(1-abs(z)/.117)+smooth(1-abs(L-z)/.117));
    return [x2,y,z+corner(x/w)*(a-b)+a*tuckIn(false)-b*tuckIn(true)]
   };
   const sill=z=>belt-(xt?.065:ff?.01:wrx?.087:.048)*smooth((z-.47)/(cowl-.58));
   const beltTop=z=>sill(Math.min(z,cowl))+(tip-sill(cowl))*Math.pow(clamp((z-cowl)/(L-cowl)),old?1.21:1.72)+
    (proto?.129:wrx?.039:old?.013:.032)*haunch(z)-(old?.008:.025)*smooth(1-z/.375);
   const deck=(z,f)=>beltTop(z)+(1-f*f)*(proto?-.123*(.5+haunch(z)):old?.024:.043)+
    (abs(f)>.89?-.032*smooth((abs(f)-.89)/.11):0)+(wrx?.012:0)*bump(abs(f)-.61,.065);
   const sideX=(z,y)=>{
    const h=beltTop(z)-y;
    return halfW(z)-.022*smooth(1-h/.103)-.038*smooth(1-(y-bottom)/.15)
     -.008*bump(h-.156,.023)-.017*bump(y-bottom-.148,.046)-.009*bump(y-bottom-.31,.137)
   };
   const floorZ=z=>bottom+.06*smooth(1-z/.59)+(old?.052:.017)*smooth(1-(L-z)/.44);
   function cut(z){
    const d=distance(z);
    return d<=arch+.00001?R+Math.sqrt(Math.max(0,arch*arch-d*d)):floorZ(z)
   }
   const station=[0,.018,.039,.068,.113,.211,L-.211,L-.113,L-.068,L-.039,L-.018,L];
   for(let i=0;i<=span;i++)station.push(L*i/span);
   for(const a of [rz,fz]){
    station.push(a-arch-.002,a+arch+.002);
    for(let i=0;i<=detail;i++)station.push(a-arch*cos(i*PI/detail))
   }
   const Z=[...new Set(station)].sort((a,b)=>a-b);
   function flank(z,j){
    const p=floorZ(z),t=beltTop(z)-.032;
    const d=t-p;
    const y=Math.max(cut(z),p+d*[0,.052,.105,.187,.236,.413,.573,.74,.817,.901,.974,1][j]);
    return [sideX(z,y),y,z]
   }
   const finish=(u,v,i,j)=>j===0?(old?trim:carbon):j===1&&proto?stripe:
    old&&!ff&&(j===4||j===5&&id===26)?trim:svx&&j===2?dish:ff&&j===8?steel:paint;
   for(const s of [-1,1]){
    patch(finish,Z.length-1,11,(u,v,i,j)=>{
     const [x,y,z]=flank(Z[i],j);return form(s*x,y,z)
    });
    patch(trim,Z.length-1,1,(u,v,i)=>{
     const [x,y,z]=flank(Z[i],0);return form(s*x*(1-.34*v),y,z)
    });
    for(const a of [rz,fz]){
     patch(ute||hatch?trim:paint,detail,3,(u,v)=>{
      const d=arch+v*(ute?.036:.026),z=a-d*cos(PI*u),y=R+d*sin(PI*u);
      return [s*(sideX(z,y)+.006+.006*sin(PI*v)),y,z]
     })
    }
    if(ff){
     bead(steel,u=>{
      const z=mix(.347,L-.097,u),y=beltTop(z)-.217;
      return form(s*(sideX(z,y)+.008),y,z)
     },span,.019);
     if(mid)box(steel,s*(w-.023),bottom+.079,(rz+fz)/2,.046,.036,base-2*arch,.015)
    }
    if(!ute&&!old){
     // Rolled rocker extensions and a thin shadow line below the doors.
     const end=rz+arch+.014,len=fz-arch-end-.014;
     box(proto?carbon:paint,s*(w-.083),bottom+.066,end+len/2,.134,.123,len,.026,
       (x,y,z)=>[x-s*.018*bump(z-end-len/2,.43),y,z]);
     if(mid)box(proto?stripe:trim,s*(w-.051),bottom+.023,end+len/2,.067,.017,len,.007)
    }
    if(mid){
     for(const d of [0,1]){
      bead(trim,u=>{
       const z=mix(d?cowl+.017:.03,d?L-.012:heel-.011,u),f=.709+.058*u;
       return form(s*f*halfW(z),deck(z,f)+.002,z)
      },detail,.005,0)
     }
     if(old)bead(ff?steel:trim,u=>{
      const z=mix(.08,L-.08,u),y=beltTop(z)-.159;
      return form(s*(sideX(z,y)+.003),y,z)
     },span,ff?.013:.019)
    }
   }
   box(black,0,bottom+.15,L/2,1.29*w,.281,L-.259,.04);
   // The hood, shoulders, and rear shelf share a continuous tangent patch.
   patch(paint,detail*2,Z.length-1,(u,v,i,j)=>{
    const z=Z[j],f=2*u-1;
    return form(f*sideX(z,beltTop(z)-.032),deck(z,f),z)
   });
   const cap=(front,x,y,off=.003)=>form(x,y,front?L+off:-off);
   for(const front of [false,true]){
    const z=front?L:0;
    patch(paint,detail*2,11,(u,v,i,j)=>{
     const [x,y]=flank(z,j),f=2*u-1;return form(f*x,y+(deck(z,f)-deck(z,1))*v,z)
    });
    const y=proto?.186:old?.389:.355;
    const maxX=halfW(z),r=floorZ(z);
    // Extrude a continuous wraparound bumper, with a separate rub strip.
    const press=(mat,station,samples=span)=>{
     patch(mat,samples,station.length-1,(u,v,i,j)=>{
      const [up,out]=station[j],angle=Math.PI*(u-.5);
      const f=sin(angle),edge=1-cos(angle);
      return form(f*(maxX+.016),up,z+(front?1:-1)*(out-(old?.11:.183)*edge**4))
     })
    };
    if(old){
     press(ff?steel:trim,[[y-.063,-.023],[y-.062,.047],[y-.049,.082],[y-.042,.088],[y+.031,.091],[y+.049,.08],[y+.058,.037],[y+.058,-.033]]);
     press(ff?trim:dish,[[y-.011,.093],[y+.008,.094]])
    }else if(!proto){
     press(paint,[[r,-.051],[r+.013,.03],[r+.07,.065],[y-.046,.083],[y+.041,.086],[y+.108,.076],[y+.142,.043],[y+.144,-.021]]);
     press(trim,[[y+.076,.083],[y+.082,.083]]);
     if(wrx)press(paint,[[r+.031,.04],[r+.042,.089],[r+.076,.075],[r+.107,.068]]);
    }
    if(!old||xt)press(carbon,[[r-.012,-.053],[r,.07],[r+.016,proto?.132:.079],[r+.032,.075],[r+.033,-.048]])
   }
   // Cab. Header coordinates also anchor the glass seals and mirror mounts.
   const roofW=w-tuck,baseW=w-flare-.057;
   const crown=proto?.125:old?.048:.094,roofH=H-(estate?.068:0);
   const roofY=(u,f)=>roofH-crown*(.32*f*f+.22*f**8+.46*(2*u-1)**2);
   const frames=svx||proto?trim:paint;
   const glassEnd=(front,f,v)=>{
    const z=mix(front?cowl:heel,front?header:tail,v)+(front?1:-1)*(1-f*f)*mix(old?.026:.1,.042,v);
    return [f*(mix(baseW,roofW,v)+(proto?.054:old?.008:.031)*sin(v*PI)),
     mix(sill(front?cowl:heel)-.017,roofY(front?1:0,f),v)+((old?.011:.038)+.018*(1-f*f))*sin(v*PI),z]
   };
   const sideWindow=(s,u,v)=>{
    let a=glassEnd(false,s,v),b=glassEnd(true,s,v);
    return [a[0]+s*(proto?.06:old?.005:.017)*sin(PI*u),mix(a[1],b[1],u)+.46*crown*v*(1-(2*u-1)**2),mix(a[2],b[2],u)]
   };
   if(!open){
    patch(id===30||svx||proto?glass:paint,detail*2,detail,(u,v)=>{
     const f=u*2-1;
     return [f*(roofW+(proto?.06:old?.005:.017)*sin(PI*v)),roofY(v,f),mix(tail,header,v)+.042*(1-f*f)*(v*2-1)]
    })
   }
   for(const front of [true,false]){
    if(open&&!front)continue;
    patch((u,v)=>u<.038||u>.962||v>.912?frames:v<.115||v>.85||u<.068||u>.932?trim:glass,levels(32,20,12),levels(16,12,8),(u,v)=>glassEnd(front,u*2-1,v))
   }
   for(const s of [-1,1]){
    if(!open){
     patch((u,v)=>{
      const edge=1-u;
      const rear=proto?.04:ute?.075:estate||hatch?.049:xt?.293:ff?.122:svx?.174:early?.121:.089;
      if(u<rear+.032*v+.074*smooth((v-.70)/.3)||edge<.046+.03*v**8||v>.936||v<.048)return frames;
      if(u<rear+.04+.03*v||edge<.083||v>.878||v<.095)return trim;

      return glass
     },levels(50,32,17),levels(18,12,8),(u,v)=>sideWindow(s,u,v));
     if(!ute&&!proto){
      // Align the intermediate pillar with the leading door cut,
      // independent of the number of longitudinal tessellation samples.
      function pillar(z,dz,width,col){
       patch(col,1,detail,(u,v)=>{
        const a=glassEnd(false,s,v)[2],b=glassEnd(true,s,v)[2];
        const p=sideWindow(s,clamp((z+v*dz+width*(u-.5)-a)/(b-a)),v);
        p[0]+=s*.004;return p
       })
      }
      if(door4||id===35||early||svx)pillar(heel+(door4?.47:.328)*(cowl-heel),-.053,door4?.083:.046,ff?steel:trim);
      if(estate)pillar(.936,.077,.086,paint);
      if(wrx||hatch)pillar(heel+.218*(cowl-heel),.097,.019,trim)
     }
     if(mid){
      for(const v of [.069,.895])bead(ff||estate?steel:trim,u=>{const p=sideWindow(s,u,v);p[0]+=s*.005;return p},detail,.017);
      if(svx){
       bead(trim,u=>{const p=sideWindow(s,.165+u*.76,.091+.398*smooth(u/.23)-.043*u);p[0]+=.005*s;return p},detail,.029);
       bead(steel,u=>{const p=sideWindow(s,u,.909);p[0]+=.007*s;return p},detail,.011)
      }
     }
    }
    const door0=ute?heel+.09:heel+(estate?.272:door4?.105:.328)*(cowl-heel);
    const door1=cowl-.093;
    const seam=heel+.47*(cowl-heel);
    if(mid&&!proto){
     for(const z of (door4?[door0,seam,door1]:[door0,door1])){
      bead(trim,v=>{
       const t=z+.029*(1-v)+.051*smooth(1-v/.14),y=mix(Math.max(bottom+.09,cut(t)),sill(t)-.037,v);
       return [s*(sideX(t,y)+.012),y,t]
      },detail,.007,2);
      if(z!==door1){
       const t=z+.159,y=sill(t)-.102;
       box(old?steel:trim,s*(sideX(t,y)+.007),y,t,.029,.034,.162,bevel);
       if(!old)box(paint,s*(sideX(t,y)+.024),y+.004,t,.013,.025,.156,bevel)
      }
     }
    }
    const mz=ff?fz+.255:cowl-.213,my=ff?beltTop(mz)+.137:sill(cowl)+.094,mx=ff?w-.124:w+.075;
    if(ff){
     box(steel,s*mx,my-.082,mz,.017,.154,.016);
     lens(steel,s*mx,my,mz,.056,.054,.03)
    }else if(proto){
     box(carbon,s*.817,.872,mz,.292,.036,.052,.014,(x,y,z)=>[x,y+.46*(s*x-.821),z]);
     box(carbon,s*.979,.949,mz,.219,.091,.124,.041);
     box(dish,s*.979,.949,mz-.056,.165,.066,.016,.006)
    }else{
     box(trim,s*(mx-.115),my-.037,mz,.176,.05,.082,bevel,(x,y,z)=>[x,y+.309*(s*x-mx+.094),z]);
     box(old?trim:paint,s*mx,my,mz,.195,.116,.153,old?.024:.052);
     box(dish,s*mx,my,mz-.074,.146,.077,.016,.006)
    }
    if(estate){
     if(id===33&&mid)for(const z of [tail+.188,header-.188])box(trim,0,H-.026,z,roofW*2,.03,.052,.008);
     box(trim,s*(roofW-.03),H-.026,(tail+header)/2,.047,.052,header-tail-.115,.021);
     for(const z of [tail+.179,header-.179])box(trim,s*(roofW-.03),H-.065,z,.05,.086,.104,.012)
    }
   }
   // The compact pickups have a recessed load bed, with separate stamped
   // ribs, sail moldings and rolled hoop. B9 has a recessed two-seat cockpit.
   if(ute){
    const depth=heel-.206,top=belt-.029;
    box(trim,0,top+.046,.122+depth/2,1.71*w,.124,depth,.015);
    for(let i=-5;i<=5;i++)box(dish,.102*i,top+.116,.122+depth/2,.026,.018,depth-.064,.005);
    box(paint,0,top+.081,.083,1.84*w,.131,.156,.024);
    for(const s of [-1,1]){
     box(paint,s*(w-.088),top+.08,.139+depth/2,.126,.16,depth,.026);
     box(trim,s*(w-.088),top+.159,.139+depth/2,.104,.019,depth,.005);
     patch(paint,7,2,(u,v)=>[s*mix(w-.056,w-.15,v),mix(top+.115,H-.071,v),
      mix(mix(heel-.752,heel+.09,v),mix(heel+.145,tail+.109,v),u)]);
     if(id===39){
      box(steel,s*(w-.258),H-.24,heel-.265,.053,.458,.053,.016);
      lens(trim,s*(w-.318),H-.107,heel-.256,.093,.079,.061);
      lens(M.yellow,s*(w-.318),H-.107,heel-.202,.072,.064,.023)
     }
    }
    if(id===39)box(steel,0,H-.036,heel-.265,(w-.258)*2,.057,.052,.024)
   }
   if(open){
    box(black,0,belt+.032,(heel+cowl)/2,1.584,.103,cowl-heel+.233,.037);
    for(const s of [-1,1]){
     box(burgundy,s*.412,.995,heel+.214,.529,.362,.197,.071);
     box(trim,s*.412,1.164,heel+.178,.297,.162,.139,.061);
     box(alloy,s*.414,1.042,heel-.016,.432,.343,.12,.057);
     box(black,s*.414,1.039,heel+.033,.355,.267,.05,.021);
     box(paint,s*.791,.966,heel+.566,.152,.096,cowl-heel-.152,.041)
    }
    box(steel,0,H-.036,header+.018,1.6,.057,.074,.028)
   }
   if(wrx||xt){
    const z=cowl+(L-cowl)*(xt?.48:.359),offset=xt?.368:0;
    const h=xt?.047:early?.076:.119,span=xt?.326:early?.585:.691;
    const at=(x,f,lift=0)=>{
     const zz=z+.236*f;
     return [x,deck(zz,x/w)+lift,zz]
    };
    patch(paint,12,5,(u,v)=>{
     const x=offset+span*(u-.5)*(.86+v*.14);
     return at(x,2*v-1,.003+(h-.027*(2*u-1)**4)*smooth(v))
    });
    for(const s of [-1,1])patch(paint,4,1,(u,v)=>at(offset+s*span*(.43+.07*u+.067*v),2*u-1,(h-.027)*smooth(u)*(1-v)));
    patch((u,v)=>u<.06||u>.94||v<.09||v>.81?trim:black,16,6,(u,v)=>at(offset+span*(u-.5),1,.003+v*(h-.027*(2*u-1)**4)));
    if(mid&&wrx)for(const s of [-1,1]){
     if(early)for(let j=0;j<4;j++){
      const z=cowl+.261+.048*j;
      box(trim,s*.479,deck(z,.55)+.007,z,.207,.014,.025,.006)
     }
     if(id===38||id===29)box(paint,0,H-.008,header-.059,.246,.079,.232,.028)
    }
   }
   if(id===31){
    // Flush rally bonnet catches, a pair of air vents and short roof aerial
    // identifiable above the gold winter wheels and four snow flaps.
    for(const s of [-1,1]){
     if(mid){
      const z=L-.317,f=.623;
      lens(steel,s*f*halfW(z),deck(z,f)+.007,z,.025,.006,.025,10);
      for(let i=0;i<3;i++){
       patch(trim,3,1,(u,v)=>{
        const q=.48+.191*u,z=cowl+.256+.047*i+.024*v;
        return [s*q*sideX(z,beltTop(z)-.032),deck(z,q)+.01,z]
       })
      }
     }
    }
    box(trim,0,H-.024,tail+.09,.039,.046,.08,.01);
    bead(trim,u=>[0,H-.034*(1-u),tail+.072-.285*u],1,.008,0)
   }
   const rearY=belt-(ute?.197:proto?.127:estate?.211:.157);
   const lampY=tip-(ff?.111:old?.119:proto?.076:b11?.125:.103);
   // A swept perimeter drawn flat against each nose/tail, then wrapped
   // over the quarter panels. Each section holds x, lower, upper in m.
   function panel(front,s,material,list,off=.012){
    patch(material,list.length-1,mid?4:2,(u,v,i)=>{
     const [x,lo,hi]=list[i];return cap(front,s*x,mix(lo,hi,v),off+.007*sin(PI*v))
    })
   }
   function band(front,mat,x0,x1,y,height,off=.015){
    patch(mat,hi?16:8,1,(u,v)=>cap(front,mix(x0,x1,u),y+(v-.5)*height,off))
   }
   function oval(front,mat,x,y,r,h,d=.019){
    const point=cap(front,x,y,d);
    lens(mat,point[0],point[1],point[2],r,h,.017,levels(18,12,8))
   }
   // Rear quarter lamps. A narrow continuous light strip on the concepts,
   // a raised tailgate on the wagon and twin clusters on the Imprezas.
   const bar=svx||xt||proto||b11||open;
   const pad=ff?.114:ute||estate?.197:early?.184:wrx?.235:bar?.091:.153;
   const inner=bar?.177:ute?.46:estate?.381:ff?.415:wrx?.36:w*.417;
   const outer=halfW(0)-.009;

   if(bar){
    band(false,trim,-outer,outer,rearY,pad+.055);
    band(false,proto?lamp:burgundy,-outer,outer,rearY+.012,proto?.021:pad-.012,.025)
   }
   if(estate||hatch||ute||ff||xt)band(false,trim,-outer,outer,.46,.041,.066);
   if(estate||hatch||id===35){
    if(id===35||id===33)band(false,trim,-inner,inner,rearY,pad+.026,.024);
    if(mid){
     const wiper=(u,v)=>{
      const p=glassEnd(false,u,v);p[2]-=.013;return p
     };
     bead(trim,u=>wiper(-.114+.676*u,.151+.083*u),6,.019);
     bead(trim,u=>wiper(-.022+.136*u,.09+.085*u),4,.026);
     box(trim,0,belt-.017,.028,.16,.029,.062,.009)
    }
   }
   if(wrx&&!early){
    // Split high and low tail lamps with a narrow crease across the boot.
    band(false,trim,-inner,inner,rearY+.1,.009,.008);
    for(const s of [-1,1]){
     bead(trim,u=>cap(false,s*(inner-.009-.057*u),rearY+.096-.253*u,.013),3,.006,0);
     band(false,red,s*.472,s*.604,.326,.036,.089)
    }
   }
   for(const s of [-1,1]){
    const stock=(mat,lower,upper,off,begin=0,end=1)=>{
     const area=[0,.052,.216,.55,.848,.95,1].map(t=>{
      const f=mix(begin,end,t),x=mix(inner,outer,f);
      const y=rearY+(wrx?.018:svx?.011:0)*sin(f*PI*.63);
      const fall=early?.076:wrx?.051:bar?.021:.017;
      const d=(1-smooth(f/.147)+smooth((f-.907)/.093))*fall;
      return [x,y+pad*lower+d*.32,y+pad*upper-d*.63]
     });
     panel(false,s,mat,area,off)
    };
    stock(trim,-.528,.537,.032);
    stock(red,-.476,.479,.037);
    stock(lamp,-.332,.003,.043,.042,.962);
    if(id===29||id===31){
     for(const t of [.273,.724]){
      const x=s*mix(inner,outer,t),y=rearY+.038;
      oval(false,burgundy,x,y,.084,.079,.054);
      oval(false,t<.5?lamp:opal,x,y,.067,.066,.065)
     }
    }else stock(bar||early?red:amber,.063,.345,.047,.637,.977);
    if(!proto&&id!==29&&id!==31)stock(opal,.061,.311,.048,.071,.358);
    if(mid){
     for(let j=0;j<3;j++)stock(burgundy,-.291+.121*j,-.283+.121*j,.054,.056,.965);
     if(wrx||bar||estate||ute){
      const far=old?.216:wrx?.303:.341;
      const p=cap(false,s*outer,rearY,.041);
      for(const [mat,a,b] of [[trim,-.39,.42],[red,-.35,.37],[amber,.105,.28]]){
       patch(mat,7,2,(u,v)=>{
        const z=mix(p[2],far,u),f=mix(a,b,v)*(1-u**3);
        const y=rearY+(wrx?.018:.007)+f*pad+.014*u;
        const x=sideX(z,y)+.005+(mat===red?.005:mat===amber?.012:0);
        return [mix(p[0],s*x,smooth(u/.53)),y,z]
       })
      }
     }
    }
    for(const f of [.278,.745])lights.push(cap(false,s*mix(inner,outer,f),rearY-.017,.071));
    if(proto){
     box(carbon,s*.532,.321,.051,.908,.403,.121,.029);
     box(trim,s*.532,.398,.018,.833,.192,.097,.028);
     for(let j=0;j<4;j++)box(carbon,s*(.209+.163*j),.208,.101,.024,.269,.239,.007)
    }else if(s<0||b11||open||svx){
     const x=s*(w-.285),y=old?bottom+.109:bottom+.076,z=corner(x/w);
     const size=old?.042:.068;
     lens(alloy,x,y,z,size,size,.131);
     lens(black,x,y,z-.083,.77*size,.77*size,.077);
     pipes.push([x,y,z-.126])
    }
   }
   const py=wrx?rearY-.076:proto?.37:ute?rearY:rearY-.054;
   if(!proto){
    box(trim,0,py,.006,.407,.194,.071,.026);
    box(plate,0,py,-.035,.353,.164,.016,.006);
    labels.push(['plate',0,py,-.044,.345,.148,-1]);
    labels.push(['subaru',0,py+.141,-.061,.343,.041,-1]);
    if(wrx||xt||id===35)labels.push(['edition',-.55,rearY+.171,.022,.291,.037,-1])
   }else{
    box(carbon,0,.218,.002,1.697,.214,.106,.024);
    box(stripe,0,.294,-.059,1.635,.018,.017,.004);
    box(black,0,.432,-.017,.721,.237,.107,.015);
    labels.push(['subaru',0,.469,-.093,.517,.051,-1])
   }
   // Grilles, splitter openings and lamps.
   const wide=halfW(L)-.016;
   const noses={
    25:[[.292,-.053,.028],[.486,-.049,.046],[.681,-.045,.065],[.763,-.039,.051]],
    29:[[.312,-.061,.036],[.402,-.081,.073],[.595,-.062,.12],[.709,-.026,.143],[.753,.019,.116]],
    31:[[.318,-.013,.044],[.375,-.072,.056],[.458,-.087,.064],[.602,-.061,.107],[.735,-.048,.139],[.764,-.023,.091]],
    32:[[.316,-.037,.005],[.484,-.034,.074],[.618,.02,.167],[.694,.089,.206],[.73,.145,.211]],
    36:[[.296,-.077,.051],[.44,-.071,.061],[.628,-.053,.069],[.733,-.036,.052]],
    38:[[.269,-.071,.042],[.529,-.061,.054],[.699,-.047,.059],[.739,-.02,.034]],
    41:[[.384,-.056,-.042],[.671,-.048,.013],[.851,-.036,.031],[.911,.016,.045]]
   };
   const face=noses[id];
   // Upper grille
   if(xt||old&&!ff)band(true,trim,-wide,wide,lampY,xt?.076:.191,.013);
   if(xt||svx||old){
    const h=xt?.064:svx?.102:ff?.225:.185;
    band(true,trim,-.421,.421,lampY,h,.021);
    for(let j=-2;j<=2;j++)band(true,j===0?steel:dish,-.412,.412,lampY+.176*j*h,xt?.004:.009,.032);
   }else if(!proto){
    const shape=b11||open?[[0,-.338,.068],[.089,-.318,.033],[.162,-.289,-.019],[.194,-.213,-.105],[.201,-.136,-.133]]:
     id===29?[[0,-.191,.046],[.127,-.176,.043],[.158,-.053,.032]]:
     [[0,-.084,.045],[.184,-.084,.043],[.251,-.062,.037],[.309,.024,.033]];
    for(const s of [-1,1]){
     const outline=(d,y)=>shape.map(([x,a,b])=>[x*d,lampY+a*d+y,lampY+b*d+y]);
     panel(true,s,steel,outline(b11||open?1.081:1.037,.002),b11||open?.103:.018);
     panel(true,s,trim,outline(1,0),b11||open?.114:.026);
     if(id===29)panel(true,s,trim,[[.176,lampY-.045,lampY+.037],[.299,lampY-.052,lampY+.041]],.023);
    }
   }
   if(!old&&!proto&&!open&&!b11){
    for(const s of [-1,1]){
     const vent=[[0,.248,.469],[.268,.239,.467],[.386,.223,.456],[.429,.273,.413]];
     panel(true,s,trim,vent,.088);
     panel(true,s,black,vent.map(([x,a,b])=>[x*.947,a+.029,b-.023]),.096);
     if(mid&&s<0)for(let i=0;i<6;i++)band(true,dish,-.365,.365,.283+.024*i,.006,.117)
    }
   }
   for(const s of [-1,1]){
    if(xt){
     patch(trim,8,1,(u,v)=>{
      const f=.521+.394*u,z=L-.058-.291*v;
      return form(s*f*halfW(z),deck(z,f)+.003,z)
     });
     patch(paint,8,1,(u,v)=>{
      const f=.529+.375*u,z=L-.066-.276*v;
      return form(s*f*halfW(z),deck(z,f)+.006,z)
     });
     band(true,opal,s*.454,s*.621,lampY,.043,.042);
     band(true,amber,s*.623,s*.743,lampY,.043,.042)
    }else if(id===40||ff||open||id===39){
     const radius=open?.087:ff?.094:id===39?.098:.11,x=ff?.548:id===39?.603:open?.621:.555;
     oval(true,steel,s*x,lampY,radius+.022,radius+.016,.026);
     oval(true,trim,s*x,lampY,radius+.009,radius+.006,.038);
     oval(true,opal,s*x,lampY,radius,radius,.051);
     oval(true,white,s*x,lampY,radius*.71,radius*.67,.059);
     oval(true,amber,s*(x+radius+.015),lampY-.056,.037,.049,.051)
    }else if(face){
     const scale=wide/face.at(-1)[0];
     if(!b11)for(const [mat,k,off] of [[trim,1.16,.013],[steel,1,.025],[opal,.832,.036]]){
      const panelPts=face.map(([x,lo,hi])=>[scale*x,lampY+k*lo*(b11?.71:1),lampY+k*hi*(b11?.43:wrx?.546:1)]);
      panel(true,s,mat,panelPts,off)
     }
     if(proto)panel(true,s,white,face.map(([x,a,b])=>[x*scale,lampY+a,lampY+a+.024]),.048);
     else {
      if(!b11){
       oval(true,white,s*.446,lampY-.009,.034,.024,.051);
       oval(true,white,s*.553,lampY+.006,.041,.027,.051);
       oval(true,amber,s*(wide-.089),lampY+.024,.024,.026,.041)
      }else{
       patch((u,v)=>u<.08||u>.94||v>.89?trim:opal,12,10,(u,v)=>{
        const z=L-.002-v*.337,f=.441+.438*(u+v*(1-u));
        return form(s*sideX(z,beltTop(z)-.032)*f,deck(z,f)+.008,z)
       })
      }
     }
    }else{
     const paired=estate||id===30;
     for(let j=0;j<(paired?2:1);j++){
      const width=paired?.162:.316,x=wide-width*(.589+j*1.048);
      for(const [mat,a,b,d] of [[steel,1,.078,.031],[opal,.895,.064,.047],[white,.673,.051,.054]])
       band(true,mat,s*(x-width*a/2),s*(x+width*a/2),lampY,2*b,d)
     }
    }
    lamps.push(cap(true,s*wide*.732,lampY,.067));
    if(proto){
     panel(true,s,trim,[[.062,.188,.347],[.384,.191,.41],[.628,.151,.326],[.892,.203,.313]],.061);
     panel(true,s,stripe,[[0,.125,.147],[.393,.125,.147],[.647,.131,.146]],.097);
    }else if(b11||open){
     panel(true,s,trim,[[.221,.338,.481],[.438,.356,.502],[.721,.39,.487]],.105);
     if(mid)for(let i=0;i<4;i++)band(true,dish,s*.247,s*.651,.397+.023*i,.006,.122);
     oval(true,steel,s*.521,.284,.082,.041,.098);
     oval(true,opal,s*.521,.284,.066,.029,.114)
    }else if(wrx||svx){
     const y=.348;
     oval(true,trim,s*.568,y,.118,.106,.087);
     oval(true,alloy,s*.568,y,.086,.084,.096);
     oval(true,early?opal:white,s*.568,y,.066,.064,.108);
     band(true,amber,s*.490,s*.643,y+.124,.026,.096);
     if(id===31){
      box(trim,s*.743,.22,fz+.38,.106,.177,.06,.021);
      box(black,s*.724,.164,rz-.358,.184,.171,.029,.017)
     }
    }else{
     band(true,amber,s*.469,s*.622,.391,.045,.104);
     if(!ff&&id!==39)band(true,trim,s*.209,s*.498,.275,.082,.029);
     if(id===39){
      box(steel,s*.393,.48,L+.087,.052,.391,.057,.024);
      box(steel,s*.209,.667,L+.087,.412,.056,.057,.024)
     }
    }
   }
   if(open||b11){
    // Chrome outboard grille surrounds wrap over the air splitter.
    for(const s of [-1,1]){
     band(true,steel,s*.213,s*.703,.491,.015,.113);
     if(mid){
      for(let i=0;i<6;i++)band(true,dish,s*.011,s*(.102+.009*i),lampY-.072-.033*i,.009,.129)
     }
    }
    if(b11)for(const s of [-1,1]){
     const cover=[[.336,lampY+.06,lampY+.146],[.492,lampY+.052,lampY+.147],[.676,lampY+.066,lampY+.111],[.744,lampY+.091,lampY+.101]];
     panel(true,s,opal,cover,.016);
     panel(true,s,white,cover.map(([x,y,b])=>[x,y+.012,Math.min(y+.025,b)]),.032)
    }
   }
   const emblem=b11||open?.136:.058;
   oval(true,steel,0,proto?.403:lampY-.023,.071,.041,emblem);
   oval(true,wrx?burgundy:glass,0,proto?.403:lampY-.023,.061,.036,emblem+.012);
   oval(true,opal,-.024,proto?.411:lampY-.015,.018,.009,emblem+.024);
   if(!proto&&old)labels.push(['plate',0,.357,L+.086,.324,.151,1]);
   if(wrx||proto||xt||svx||id===35){
    const ht=proto?1.082:belt+(xt||svx||id===35?.051:id===36?.174:early?.218:.277);
    const color=proto||id===40?carbon:paint;
    const span=proto?.963:w-.109;
    for(const s of [-1,1]){
     const x=s*(proto?.426:span-.059);
     box(color,x,(belt+ht)*.5-.033,.201,.057,ht-belt+.095,.178,.017,(x,y,z)=>[x,y,z-(y-belt)*.272]);
     if(wrx&&!early){
      box(paint,x,belt+.022,.215,.101,.087,.223,.031);
      box(paint,x,ht-.063,.136,.049,.049,.168,.017);
     }
     if(proto||wrx&&!early)box(color,s*span,ht,.137,.035,proto?.203:.101,.256,.016)
    }
    box(color,0,ht,.133,2*span,.048,proto?.273:.197,.021,(x,y,z)=>[x,y-.194*(z-.133)+.029*x*x,z]);
    if(!proto)box(lamp,0,ht,.039,.411,.014,.016,.004)
   }
   if(proto){
    box(carbon,0,1.154,1.985,.313,.129,.687,.05);
    box(black,0,1.167,2.331,.243,.067,.014);
    for(const s of [-1,1]){
     box(carbon,s*.859,.134,2.415,.276,.091,1.95,.032);
     if(mid)for(let j=0;j<5;j++)patch(trim,4,1,(u,v)=>{
      const f=.684+.213*u,z=fz+.146-.069*j+.041*v;
      return [s*sideX(z,beltTop(z)-.032)*f,deck(z,f)+.007,z]
     });
     patch(trim,6,6,(u,v)=>{
      const z=fz-.13+u*.661,f=.187+v*.343;
      return [s*f*w,deck(z,f)+.023,z]
     });
    }
   }
   commit();wheels();
   // Trim overhangs without changing wheel centers or tyre diameters.
   let left=0,lo=0,high=L,top=0;
   for(let j=0;j<V.length;j+=7){
    if(V[j+1]<.8)left=Math.max(left,abs(V[j]));
    top=Math.max(top,V[j+1]);lo=Math.min(lo,V[j+2]);high=Math.max(high,V[j+2])
   }
   const correct=p=>[
    p[0]*w/left,
    p[1]+(H-top)*smooth((p[1]-.807)/(top-.807)),
    p[2]-lo*smooth((rz-arch-p[2])/(rz-arch-lo))+(L-high)*smooth((p[2]-fz-arch)/(high-fz-arch))
   ];
   for(let j=0;j<V.length;j+=7){
    const p=correct([V[j],V[j+1],V[j+2]]);
    for(let k=0;k<3;k++)V[j+k]=p[k]
   }
   for(const p of [...lamps,...lights,...pipes])p.splice(0,3,...correct(p));
   for(const label of labels)label.splice(1,3,...correct(label.slice(1,4)));
   return {id,g:id,L,w,R,back:belt,H,rz,fz,parts,V:new Float32Array(V),T:new Uint32Array(T),lights,pipes,labels,lamps}
  }
  // A short single cab, separate bed, flared arches and long-travel stance.
  if(id===24){
   const lamps=[],rounding=hi?.018:0;
   const tube=(mat,a,b,r)=>{ // caps sunk into adjacent panels
    const d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d);
    const [x,y,z]=d.map(v=>v/len),k=Math.hypot(x,y);
    const e=k?[-y/k,x/k,0]:[1,0,0],q=[y*e[2]-z*e[1],z*e[0]-x*e[2],x*e[1]-y*e[0]];
    patch(mat,hi?10:6,1,(u,v)=>a.map((n,i)=>n+v*d[i]+r*(cos(tau*u)*e[i]+sin(tau*u)*q[i])),true)
   };
   box(black,0,.56,2.26,1.5,.55,4.21,.065);
   box(paint,0,.783,2.26,1.76,.39,4.23,.058);
   box(carbon,0,.993,.832,1.8,.072,1.45,.028);
   box(paint,0,.95,3.776,1.8,.127,1.248,.054,(x,y,z)=>[x,y-.056*(z-3.4)-.034*x*x,z]);
   // Taper the glasshouse on both axes. Leave a broad, upright rear window.
   const cab=(u,v,d=0)=>[(2*u-1)*(.88-.17*v+d),.966+.565*v,1.515+.127*v];
   for(const front of [false,true]){
    patch((u,v)=>u<.07||u>.93||v<.08||v>.92?paint:glass,14,10,(u,v)=>{
     let p=cab(u,v);if(front)p[2]=3.31-.617*v+.061*sin(PI*u);
     return p
    })
   }
   box(paint,0,1.536,2.172,1.48,.092,1.13,.045);
   box(paint,0,1.594,2.367,.67,.101,.526,.031);
   box(black,0,1.599,2.633,.56,.057,.008);
   box(carbon,0,1.042,3.745,.99,.15,.78,.06,(x,y,z)=>[x,y-.118*(z-3.4),z]);
   box(black,0,1.003,4.133,.821,.095,.03);
   tube(trim,[-.794,1.584,1.473],[.794,1.584,1.473],.039);
   // Wrap the stripes over the wheel bulges and cut real arch openings.
   const hip=z=>.916+.099*Math.max(bump(z-rz,.51),bump(z-fz,.51));
   const Z=[.106,.19,.34];
   for(const axle of [rz,fz]){
    for(let j=0;j<=n;j++)Z.push(axle-.462*cos(j*PI/n));
    Z.push(axle+.61)
   }
   Z.push(4.36,4.413);
   for(const s of [-1,1]){
    const side=(i,j)=>{
     const z=Z[i],dist=Math.min(abs(z-rz),abs(z-fz)),arch=dist<=.46201?R+Math.sqrt(Math.max(0,.462**2-dist*dist)):bottom;
     const h=.65+.048*(z-2.26),heights=[bottom,.31,h-.146,h-.115,h-.009,h+.08,h+.152,.947,.989];
     const y=Math.max(arch,heights[j]),x=hip(z)-.036*bump(y-.24,.13)-.051*smooth((y-.87)/.12);
     return [s*x,y,z]
    };
    patch((u,v,i,j)=>[trim,paint,black,stripe,amber,M.yellow,paint,paint][j],Z.length-1,8,(u,v,i,j)=>side(i,j));
    patch(trim,Z.length-1,1,(u,v,i)=>{let [x,y,z]=side(i,0);return [x*(1-.3*v),y,z]});
    for(const axle of [rz,fz]){
     patch(carbon,n,1,(u,v)=>{
      const z=axle-(.462+v*.026)*cos(PI*u);
      return [s*(hip(z)+.003-.02*v),R+(.462+v*.026)*sin(PI*u),z]
     });
     box(trim,s*.858,.315,axle-.51,.253,.32,.039)
    }
    patch((u,v)=>u<.105||u>.94||v>.91?paint:u<.15||v<.086||u>.89||v>.835?trim:glass,20,12,(u,v)=>{
     let p=cab((s+1)/2,v);p[2]=mix(p[2],3.31-.617*v,u);return p
    });
    tube(trim,[s*.877,.989,2.98],[s*.974,1.066,2.95],.024);
    box(paint,s*1.013,1.083,2.946,.206,.124,.16,.045);
    box(trim,s*1.016,1.083,2.864,.17,.1,.02,rounding);
    box(trim,s*.932,.893,1.953,.026,.042,.174,rounding);
    if(mid){
     for(const z of [1.791,3.012])bead(trim,v=>[s*(hip(z)+.003),.385+.462*v,z],1,.009,2);
     for(let j=0;j<5;j++)box(trim,s*.636,.993+.003*j,3.792-.052*j,.211,.01,.025);
     for(const axle of [rz,fz])for(let j=0;j<7;j++){
      const a=(.12+.125*j)*PI,z=axle-.476*cos(a);
      lens(steel,s*(hip(z)-.003),R+.476*sin(a),z,.007,.009,.009,6)
     }
    }
    tube(trim,[s*.8,1.01,1.479],[s*.784,1.584,1.473],.038);
    tube(carbon,[s*.77,1.55,1.47],[s*.811,1.034,.356],.031);
    tube(trim,[s*.73,1.436,1.439],[-s*.73,1.042,.294],.022);
    if(mid)tube(black,[s*.805,1.02,1.21],[s*.909,1.71,1.13],.006);
    lens(black,s*.521,1.622,1.486,.108,.108,.071,16);
    lens(M.yellow,s*.521,1.622,1.534,.094,.094,.036,16);
    box(black,s*.926,1.026,.374,.075,.281,.658,.034,(x,y,z)=>[x+s*.038*(.5-z),y-.228*(z-.32),z]);
   }
   // Upswept aero deck and the exposed rear crash bar.
   box(carbon,0,1.099,.25,1.891,.068,.37,.029,(x,y,z)=>[x,y-.307*(z-.25),z]);
   box(trim,0,.76,.092,1.84,.463,.121,.044);
   box(black,0,.453,.062,1.89,.139,.124,.026);
   for(let i=0;i<3;i++){
    box([stripe,amber,M.yellow][i],0,.529+i*.036,.022,1.82,.036,.018);
    box([stripe,amber,M.yellow][i],0,.596+i*.033,4.457,.646,.033,.016)
   }
   if(mid)for(const s of [-1,1]){
    for(let j=0;j<3;j++)box(trim,s*(.791-.125*j),.44,.024,.069,.121,.048);
    for(let j=0;j<6;j++)box(alloy,s*(.438+.067*j),.441,4.493,.017,.127,.011);
    box(lamp,s*.651,1.018,.089,.39,.042,.043);
    box(plate,s*.808,.446,4.503,.241,.181,.032);
    box(trim,s*.808,.446,4.522,.163,.101,.017)
   }
   box(plate,0,.684,.027,.415,.172,.019);
   labels.push(['plate',0,.684,.016,.401,.16,-1],['subaru',0,.871,.015,.693,.074,-1]);
   box(trim,0,.751,4.401,1.853,.37,.097,.043);
   box(black,0,.456,4.413,1.935,.213,.157,.037);
   box(carbon,0,.319,4.414,1.979,.069,.249,.027);
   box(black,0,.53,4.498,1.19,.185,.049);
   for(const s of [-1,1]){
    box(amber,s*.845,.776,.03,.118,.154,.028);
    box(stripe,s*.632,.625,.028,.489,.041,.019);
    for(const x of [.487,.691]){
     box(lamp,s*x,.769,.024,.19,.149,.041,rounding);lights.push([s*x,.769,.003]);
     lens(steel,s*x,.762,4.447,.102,.102,.042,16);
     lens(white,s*x,.762,4.477,.084,.084,.036,16);
     if(mid)for(const t of [-1,1])tube(trim,[s*x-.064,.762-.064*t,4.517],[s*x+.064,.762+.064*t,4.517],.009)
    }
    lamps.push([s*.597,.762,4.522]);
    tube(trim,[s*.452,.341,4.502],[s*.338,.656,4.527],.031);
    box(amber,s*.843,.753,4.442,.074,.112,.046);
    lens(steel,s*.54,.345,.104,.081,.081,.098);
    lens(black,s*.54,.345,.038,.064,.064,.037);
    pipes.push([s*.54,.345,0])
   }
   box(alloy,0,.659,4.529,.733,.062,.062);
   if(mid)for(let i=0;i<5;i++)box(alloy,0,.389+i*.041,4.524,.652,.01,.01);
   lens(burgundy,0,.801,4.466,.088,.055,.035);
   commit();wheels();
   return {id,g:24,L,w,R,back:1.12,H,rz,fz,parts,V:new Float32Array(V),T:new Uint32Array(T),lights,pipes,labels,lamps}
  }
  const ends=plan.corner.map(v=>v/1000),z0=ends[0],z1=L-ends[1],len=section.length-1;
  const shoulder=z=>plan.shoulder(z)-drop;
  const centre=z=>plan.centre(z)-drop;
  const back=centre(0),nose=centre(L);
  const fore=z=>bump(z-fz,.48),aft=z=>bump(z-rz,.55);
  const width=z=>plan.planWidth(z)+(id===7?.025*(fore(z)+aft(z)):id===8?.015*fore(z):0);
  const half=levels(30,18,10),steps=levels(4,3,2);
  const arch=R+(id>=10?(edition?.028:old?.052:.042):[.054,.054,.037,.034,.029,.025,.033,.022,.024,.021][id]);
  const sillLine=z=>bottom+smooth((rz-arch-z)/.61)*(old?.116:modern?.111:.084)+smooth((z-fz-arch)/.46)*(old?.047:.009);
  function sectionAt(t,col){
   let k=1;while(k<len&&section[k][0]<t)k++;
   const a=section[k-1],b=section[k];
   return mix(a[col],b[col],clamp((t-a[0])/(b[0]-a[0])))*.001
  }
  // Plan-view tooling. Nose and tail roll into the quarters. The same
  // parameterization is used by the sheet metal, light lenses and grilles.
  const sweep=(fr,t)=>{
   const u=abs(t),p=old?.105:round?.361:modern?.347:g===4?.172:.258;
   return p*u*u+(1-p)*u**(old?14:modern?5.4:round?6.3:g===4?11:8.5)
  };
  const capZ=(fr,t,v=0)=>{
   const a=sectionAt(v,fr?2:3),b=mix(a,ends[+fr],sweep(fr,t));
   return fr?L-b:b
  };
  const upperWidth=z=>width(z)-section[0][1]*.001;
  const frontBase=capZ(true,0);
  const capHeight=(fr,t)=>{
   const z=capZ(fr,t);
   return mix(centre(z),shoulder(z),abs(t)**1.68)
  };
  function end(fr,t,y,push=0,v=null){
   const z=capZ(fr,t),h=capHeight(fr,t);
   if(v===null)v=clamp((h-y)/(h-sillLine(z)));
   const x=t*(width(z)-sectionAt(v,1));
   return [x,y,capZ(fr,t,v)+(fr?1:-1)*push]
  }
  function arcDist(z,y){
   return Math.hypot(Math.min(abs(z-rz),abs(z-fz)),Math.max(0,y-R))-arch
  }
  // Negative and positive curvature on the quarter panels. Kept away
  // from the end seams and hood line so the panel boundaries coincide.
  function sideX(z,y){
   const h=shoulder(z),t=clamp((h-y)/(h-sillLine(z))),d=arcDist(z,y);
   let x=width(z)-sectionAt(t,1);
   const fade=smooth((h-y)/.084)*smooth((z-z0)/.176)*smooth((z1-z)/.146);
   let crown=old?0:g===4?.012:bump(d,.078)*.016;
   if(vintageBody)crown=.007*bump(d,.047)-.009*bump(y-.37,.139);
   else if(g===0)crown=.011*bump(y-.61,.027)-.021*bump(y-.356,.166);
   if(g===1)crown=.027*bump(y-(.571+.158*smooth((2.12-z)/.783)),.083)-.017*bump(y-.386,.138);
   if(g===2&&!vintageBody)crown=.013*bump(d,.096)+.01*bump(t-.248,.046)-.021*bump(t-.689,.255);
   if(g===3)crown=.013*bump(d,.126)-.018*bump(t-.63,.235)+.012*bump(t-.21,.091);
   if(g===4)crown=.01*bump(d,.06)+.026*clamp((.166-t)/.136)*aft(z)-.022*bump(t-.67,.19);
   if(g===5)crown=.011*bump(d,.076)-.061*bump(z-2.722,.69)*bump(y-.475,.214)+.012*bump(y-(.788-.09*sin(PI*z/L)),.033);
   if(id===7||id===8)crown+=.009*bump(d,.049);
   return Math.min(w-.002,x+fade*crown)
  }
  function side(s,z,y,push=0){return [s*(sideX(z,y)+push),y,z]}
  // The main body is a continuous strip from the centre of the back panel
  // around both wheel wells to the centre of the grille. Sample wheel arcs
  // by angle. At each arch foot, duplicate the station for a vertical edge.
  const stations=[];
  for(let i=0;i<half;i++)stations.push({fr:false,t:i/half});
  const zs=[z0,rz-arch,rz+arch,fz-arch,fz+arch,z1];
  for(let k=0;k<5;k++){
   const axle=k===1||k===3,segments=axle?levels(36,19,11):Math.round((zs[k+1]-zs[k])*levels(17,10,6))+3;
   for(let i=0;i<=segments;i++){
    let ang=i*PI/segments,z=mix(zs[k],zs[k+1],axle?(1-cos(ang))/2:i/segments);
    stations.push({z,cut:axle?R+arch*sin(ang):0})
   }
  }
  for(let i=1;i<=half;i++)stations.push({fr:true,t:1-i/half});
  for(const s of [-1,1]){
   patch((u,v,i,j)=>{
    const q=stations[i],t=section[j][0];
    if(q.fr===undefined&&q.cut>0&&section[j][0]>.99)return trim;
    if(id===18&&t>=.48)return carbon;
    if(old&&!vintageBody&&q.fr!==undefined&&((g===0&&j>=10&&j<=11)||(g===1&&j===9)))return steel;
    if(t>.942&&(!old||edition))return carbon;
    return paint
   },stations.length-1,len,(u,v,i,j)=>{
    const {fr,t,z,cut}=stations[i],pct=section[j][0];
    if(fr!==undefined){
     let h=capHeight(fr,t);return end(fr,s*t,mix(h,sillLine(capZ(fr,t)),pct),0,pct)
    }
    return side(s,z,Math.max(cut,mix(shoulder(z),sillLine(z),pct)))
   })
  }
  // Bonnet and deck. The front stampings change from a shallow raised
  // spine on the two originals to a boxed power dome on the BNR34.
  const topRows=levels(64,38,21);
  function deck(u,z){
   const r=abs(u);
   let k=clamp((z0+.49-z)/.49),h=clamp((z-z1+.53)/.53);
   const actual=z+(capZ(false,r)-z0)*k*k+(capZ(true,r)-z1)*h*h;
   let x=u*upperWidth(actual),y=mix(centre(actual),shoulder(actual),r**1.68);
   let hood=smooth((actual-fz+.589)/.214)*smooth((frontBase-actual)/.122);
   const line=[.39,.49,.648,.616,.659,.556][g]+(actual-fz)*(modern?-.157:-.033);
   const crown=(old?.014:round?.017:g===4?.031:modern?.048:.013)*smooth((line+.044-r)/(old?.067:round?.189:.096));
   let ridge=modern?.048*bump(r-.731,.157):.008*bump(r-line,.061);
   y+=hood*(crown+ridge)*(1-k)*(1-h**10);
   if(id===8||id===7)y+=hood*.025*smooth((.48-r)/.073);
   return [x,y,actual]
  }
  patch(paint,half*2,topRows,(u,v)=>deck(2*u-1,mix(z0,z1,v)));
  box(black,0,bottom+.101,L*.5,w*1.6,.089,L-.676);
  // Wheel-well returns, distinct early bolt-on flares and stamped late arches.
  for(let s of [-1,1]){
   for(let hub of [rz,fz]){
    const flare=id===1||id===21||(id===0&&hub===rz),wide=id===7||id===8&&hub===fz;
    function point(u,v,push){
     let a=PI*clamp((u-.125)/.75),r=arch+v;
     let z=hub-r*cos(a),y=R+r*sin(a)-(R-bottom)*clamp((abs(u-.5)-.375)*8);
     return side(s,z,y,push)
    }
    const N=levels(48,28,16);
    patch(trim,N,1,(u,v)=>point(u,0,.002-v*.241));
    patch(black,N,1,(u,v)=>{
     const p=point(u,0,-.236);
     return [p[0],mix(p[1],bottom+.004,v),p[2]]
    });
    const thick=flare?.077:wide?.061:.025;
    patch(flare?carbon:paint,N,steps,(u,v)=>{
     let p=point(u,v*thick,.002);
     const amount=id===21?.082:flare?.052:wide?.016:.01;
     p[0]=s*Math.min(w,abs(p[0])+amount*(1-smooth(v))+.003*sin(v*PI));return p
    });
    if(flare||wide){
     patch(trim,N,1,(u,v)=>{const p=point(u,thick+.006*v,.006);p[0]=s*Math.min(w,abs(p[0]));return p});
     patch(carbon,N,1,(u,v)=>{let p=point(u,0,.002);p[0]=s*Math.min(w,abs(p[0])+(flare?.052:.016)*v);return p});
     if(hi)for(let i=0;i<9;i++){
      const p=point(.089+i*.102,.051,.017);p[0]=s*Math.min(w-.006,abs(p[0]));lens(alloy,...p,.006,.007,.007,6)
     }
    }
   }
   const start=rz+arch,finish=fz-arch;
   // Fold the rocker back into the body at both wheel openings.
   for(const z of [start,finish])patch(old?trim:carbon,3,1,(u,v)=>{
    const y=bottom+.117*u;
    return side(s,z,y,mix(-.083,.009*(1-u),v))
   });
   const skirt=prince?.051:[.089,.103,.134,.139,.158,.169][g];
   patch((u,v,i,j)=>id===18?carbon:j>=4?modern||edition?carbon:trim:j===0&&old?steel:paint,levels(25,16,9),5,(u,v,i,j)=>{
    const z=mix(start,finish,u),edge=abs(u*2-1)**5;
    const y=bottom+skirt*[1,.87,.54,.27,.093,0][j]+(modern?.025*edge:0);
    let p=side(s,z,y),lip=[0,.013,.018,.027,.036,.029][j];
    p[0]=s*Math.min(w-.002,abs(p[0])+.001+lip*(old?.24:edition?1.21:1)*(1-.71*edge));
    return p
   });
   if(mid){
    const [tail,front]=plan.door.map(v=>v/1000);
    const doorY=bottom+skirt+.01;
    function gap(z,tilt){
     const high=shoulder(z)-.007;
     bead(trim,t=>{
      const y=mix(doorY,high,t);
      return side(s,z+tilt*(1-t)+.031*sin(t*PI),y,.0045)
     },22,.006,2)
    }
    gap(tail,.075);gap(front,-.059);
    bead(trim,t=>side(s,mix(tail+.075,front-.059,t),doorY,.005),20,.006);
    let h=tail+(old?.128:.141),hy=shoulder(h)-(modern?.086:old?.095:.103);
    lens(trim,...side(s,h,hy,.007),.009,modern?.02:.026,.096);
    box(old?steel:modern?alloy:paint,...side(s,h,hy+.006,.014),.026,old?.018:.025,.155,.009);
    if(!modern)lens(amber,...side(s,fz+(old?.465:-.43),shoulder(fz)-(old?.113:.157),.01),.008,.017,.043);
    if(!vintageBody&&(g===0||g===1||g===2)){
     let crease=z=>g===0?.601:g===1?.565+.157*smooth((2.12-z)/.783):shoulder(z)-(g===4?.202:.155);
     for(const [p,q] of [[z0+.02,rz-arch-.008],[rz+arch+.009,fz-arch-.014],[fz+arch+.019,z1-.008]]){
      if(q-p<.048)continue;
      if(!old&&p<rz)continue;
      bead(old?steel:trim,t=>{let z=mix(p,q,t);return side(s,z,crease(z),.005)},18,old?.011:.005)
     }
    }
    if(s===1){
     const z0=rz-.418,y0=shoulder(z0)-.14;
     // Stamped fuel filler door on the rear quarter.
     patch(trim,levels(36,24,12),1,(u,v)=>{
      const pow=t=>Math.sign(t)*abs(t)**(modern?1:.37);
      const y=y0+pow(sin(tau*u))*(.066+v*.005),z=z0+pow(cos(tau*u))*(.082+v*.005);
      return side(s,z,y,.005)
     },true)
    }
    if(!gc&&g>=2&&g<5){
     const z=fz-.47,y=shoulder(z)-.231;
     patch((u,v)=>v<.45?red:alloy,3,4,(u,v)=>side(s,z+(u-.5)*(.029+.023*v),y+.054*v,.006));
    }
    if(modern||id===8||id===7){
     const z=fz-arch-.126,top=modern?.794:.572;
     patch(trim,4,10,(u,v)=>side(s,z+(u-.5)*(.044+.155*v)+.08*v,mix(.279,top,v),.009));
     if(modern)bead(alloy,v=>side(s,z+.024-.016*v,mix(.305,top,v),.017),13,.029,2);
     else for(let j=0;j<3;j++)bead(alloy,u=>side(s,z+.044+.088*u,.411+.046*j,.015),6,.009);
    }
    if(id===7){
     patch((u,v,i,j)=>j===2?stripe:carbon,24,3,(u,v)=>side(s,mix(start+.013,finish-.012,u),bottom+.172+.062*v,.011));
    }
   }
   if(plan.rearDoor&&mid){
    const start=plan.rearDoor/1000,post=plan.door[0]/1000;
    // The rear cut bends forward to clear the wheel tub.
    bead(trim,u=>{
     const z=mix(start,post,u);
     const y=Math.max(bottom+skirt+.013,R+Math.sqrt(Math.max(0,(arch+.035)**2-(z-rz)**2)));
     return side(s,z,y,.007)
    },34,.006);
    const y0=R+Math.sqrt(Math.max(0,(arch+.035)**2-(start-rz)**2));
    bead(trim,t=>side(s,start+.014*sin(t*PI),mix(y0,shoulder(start)-.009,t),.006),13,.006,2);
    const z=start+.174,y=shoulder(z)-.096;
    lens(trim,...side(s,z,y,.008),.009,.023,.091);
    box(old?steel:paint,...side(s,z,y+.005,.014),.026,.021,.151,.007)
   }
   if(id===10||id===17){
    // Sculpted tail fins taper back into the rear quarters.
    const fin=(t,v)=>{
     const z=mix(.07,1.43,t),h=(id===10?.169:.094)*(1-t)**1.44;
     return [s*(width(z)-.042+.042*v-.021*v*v),shoulder(z)-.076+(h+.076)*v,z+.12*(1-v)]
    };
    patch(paint,26,5,fin);
    patch(paint,26,4,(u,v)=>{let p=fin(u,v);p[0]-=s*.094*(1-v);return p});
    patch(steel,2,5,(u,v)=>{let p=fin(0,v);p[0]-=s*.094*(1-v)*u;return p});
    bead(steel,t=>fin(t,1),22,.013);
    if(id===10){
     patch((u,v,i,j)=>j===0||j===4?steel:plate,48,5,(u,v)=>{
      const z=mix(.25,4.14,u);
      return side(s,z,.776+.024*cos(PI*u)+v*.106*(1-u**3)*smooth(u*10),.01)
     })
    }
   }
   if(wedge||id===13||wagon){
    const y=z=>shoulder(z)-.365;
    for(const [a,b] of [[z0,rz-arch],[rz+arch,fz-arch],[fz+arch,z1]]){
     patch((u,v,i,j)=>j===0||j===4?alloy:trim,20,5,(u,v)=>{
      const z=mix(a,b,u);return side(s,z,y(z)+v*.051,.009)
     })
    }
    if(id===18||id===21){
     patch(carbon,34,9,(u,v)=>{
      let z=mix(start,finish,u);return side(s,z,mix(bottom+.005,y(z),v),.016)
     });
     bead(id===18?amber:plate,t=>{let z=mix(start,finish,t);return side(s,z,y(z)-.025,.021)},28,.008)
    }
   }
   if(decal==='labz'){
    // Twin slashes of the studio mark, mirrored to read on both doors.
    const signPanel=(x,y,d)=>side(s,rz+(fz-rz)*.55+s*(x+.27*y),.565+y,d);
    patch(carbon,16,3,(u,v)=>signPanel(1.28*(u-.5),.32*(v-.5),.027));
    for(let j=0;j<2;j++)patch(j?plate:stripe,3,3,(u,v)=>signPanel(-.59+j*.111+.077*u,.228*(v-.5),.036))
   }else if(decal==='number'){
    // Apply the roundel and digits to the curved doors, depth tested like
    // the paint. Reverse the local writing axis on the opposite door.
    const panel=(x,y,offset)=>side(s,(start+finish)*.5+s*(x+.205*y),.554+y,offset);
    patch((u,v,i,j)=>[carbon,plate,stripe][j]??plate,levels(36,22,13),7,(u,v,i,j)=>{
     const r=[.236,.222,.204,.19,.146,.094,.047,0][j];
     return panel(r*cos(u*tau),r*sin(u*tau),.022)
    },true);
    patch(black,levels(20,16,10),1,(u,v)=>{
     const k=t=>Math.sign(t)*abs(t)**.57;
     return panel(-.065+k(cos(u*tau))*(.064-.041*v),k(sin(u*tau))*(.113-.039*v),.031)
    },true);
    patch(black,5,1,(u,v)=>panel(.016+.122*u,.112-.042*v,.031));
    patch(black,1,6,(u,v)=>panel(.012+.048*u+.082*v,.185*v-.112,.031))
   }else if(decal==='works'){
    const run=finish-start;
    patch((u,v,i,j)=>[carbon,stripe,plate][j],levels(30,18,9),3,(u,v,i,j)=>
     side(s,start+.011+u*(run-.022),bottom+.034+[0,.06,.116,.136][j],.038));
    for(let j=0;j<3;j++){
     patch([carbon,stripe,plate][j],4,8,(u,v)=>{
      const z=start+run*(.032+.069*j+.057*u+.19*v);
      return side(s,z,bottom+.173+v*(.478-.076*j),.022)
     })
    }
   }
   if(id===20||id===21){
    // Full-depth racing stripes follow the rocker and both fenders.
    patch((u,v)=>v>.77?white:v>.4?stripe:plate,32,5,(u,v)=>side(s,mix(start+.006,finish-.006,u),bottom+.055+v*.067,.041));
    if(id===20)patch(plate,13,8,(u,v)=>side(s,2.48+u*.433,.292+v*.491,.021));
    if(id===21)for(let j=0;j<3;j++)patch(j===2?amber:plate,5,7,(u,v)=>side(s,1.62+.185*j+.111*u+.32*v,.438+.33*v,.021))
   }
   if(mid){
    const gap=old?.016:.012;
    bead(trim,t=>{let p=deck(s*mix(modern?.67:.734,modern?.384:.639,t),mix(fz-.405,z1-.012,t));p[1]+=gap*.46;return p},36,.006,0)
   }
  }

  // The greenhouse is formed by the crown curve, tapered side glass and
  // a separate opening for each generation. The side windows follow the
  // same section at every height, including the base of the A pillar.
  const [a,b,d,e]=plan.glass.map(t=>t/1000);
  const [foot,lean,arc]=plan.cab.map(t=>t/1000);
  const [zStart,zEnd]=[plan.crown[0][0],plan.crown.at(-1)[0]].map(t=>t/1000);
  const [win0,win1]=[plan.pane[0][0],plan.pane.at(-1)[0]].map(t=>t/1000);
  const [pillar,atTop,post]=plan.pillar.map(t=>t/1000);
  const rake=z=>plan.roof(z)-drop;
  const rail=z=>rake(z)-arc;
  const hip=z=>Math.min(centre(z),shoulder(z))-.024;
  function cabinX(y,z){
   const ht=(y+drop-.855)/.5;
   const taper=(modern?.054:.039)*((z-2.07)/1.41)**2;
   return foot-taper-lean*ht*(.685+.315*ht)
  }
  function crownP(u,z,up=0){
   const x=abs(u),y=rake(z)-arc*(.463*x**2+.326*x**6+.211*x**18);
   return [u*cabinX(rail(z),z),y+up,z]
  }
  const bands=levels(32,20,12);
  const roofSurface=level===2?72:level?42:22;
  patch(id===10?plate:id===9?carbon:paint,bands,roofSurface,(u,v)=>crownP(2*u-1,mix(zStart,zEnd,v)));
  for(let fr of [false,true]){
   // Gently bowed front and rear glass. The lower corners sweep back
   // into the pillars, the top seal follows the radiused roof header.
   function pane(u,v,h=.012){
    const t=2*u-1,sh=t*t;
    const z=fr?mix(d+.035*sh,e-(modern?.189:old?.09:.137)*sh,v):mix(a+(wagon?.011:old?.074:.106)*sh,b-(wagon?.008:.036)*sh,v);
    const edge=fr?old?.946:.9:g===1?.775:g===0?.875:.852;
    const r=(edge+.032*sin(PI*v)-.019*abs(2*v-1)**7);
    return crownP(t*r,z,h)
   }
   const ny=levels(26,15,9);
   patch((u,v,i,j)=>j===0||j===ny-1||i===0||i===bands-1?trim:glass,bands,ny,(u,v)=>pane(u,v,.009));
   if(mid){
    for(let i=0;i<2;i++){
     bead(old?steel:trim,u=>pane(u,i,.014),bands,.012,2);
     bead(old?steel:trim,v=>pane(i,v,.014),ny,.012,0)
    }
    if(fr&&id===20){
     patch(plate,bands,3,(u,v)=>pane(u,v*.17,.019));
     labels.push(['banner',...pane(.5,.082,.023),.834,.063,1])
    }
    if(fr)for(let j=0;j<2;j++)bead(black,u=>pane(.048+.40*u+.391*j,.815+.046*u,.021),16,.015,2);
    if(!fr&&hi&&!old)for(let j=1;j<11;j++)bead(trim,u=>pane(.036+.928*u,j/12,.012),22,.0024,2)
   }
  }
  for(let s of [-1,1]){
   const wall=(z,y,offset=0)=>[s*(cabinX(y,z)+offset),y,z];
   patch(id===10?plate:modern?carbon:paint,roofSurface,levels(12,7,4),(u,v)=>{
    const z=mix(zStart,zEnd,u);return wall(z,mix(hip(z),rail(z),v))
   });
   const lower=z=>Math.max(hip(z)+.025,plan.sill(z)-drop);
   const upper=z=>Math.min(rail(z)-.012,plan.rail(z)-drop);
   function glassP(z,v,offset=.009){
    let low=lower(z),high=upper(z);
    if(high<low)low=high;
    return wall(z,mix(low,high,v),offset)
   }
   // Cosine spacing resolves both pointed quarter windows and rounded
   // corners without replacing the diagonal edge by a staircase.
   const pn=levels(56,36,22);
   const paneZ=t=>mix(win0,win1,.5-.5*cos(PI*t));
   patch(glass,pn,levels(10,6,3),(u,v)=>glassP(paneZ(u),v));
   for(let edge of [0,1]){
    bead(old?steel:trim,u=>glassP(paneZ(u),edge,.012),pn,old?.017:.023);
    if(mid&&g===5&&edge===1)bead(alloy,u=>glassP(paneZ(u),edge,.018),pn,.009)
   }
   if(wagon)patch(paint,5,12,(u,v)=>glassP(1.056+.118*u+.052*v,v,.016));
   if(prince)patch(steel,2,10,(u,v)=>glassP(win1-.258+.014*u-.135*v,v,.016));
   patch(old?alloy:trim,3,9,(u,v)=>glassP(mix(pillar,atTop,v)+post*(u-.5),v,.014));
   if(mid){
    // A dark seal follows the lower window edge into the mirror triangle.
    if(!old)bead(carbon,u=>{const p=glassP(paneZ(u),0,.014);p[1]-=.01;return p},pn,.014);
    bead(trim,v=>glassP(mix(pillar,atTop,v)+post*.49,v,.018),9,.007,2);
    if(g===1){
     let z=1.215,y=1.006;let x=cabinX(y,z);
     lens(steel,s*(x+.008),y,z,.014,.053,.053);
     lens(trim,s*(x+.022),y,z,.006,.043,.043);
     lens(steel,s*(x+.028),y,z,.006,.024,.024)
    }
    if(!modern)bead(old?steel:trim,u=>{const z=mix(b-.059,d+.033,u);return wall(z,rail(z)+.008,.003)},22,.01);
    if(modern){
     // The R35 has a painted sail panel and a dark, continuous A-pillar.
     patch(paint,levels(28,19,11),7,(u,v)=>{
      const z=mix(zStart,mix(win0+.358,1.83,v),u);
      const low=hip(z),top=Math.min(rail(z),mix(hip(z),rail(z),clamp((1.73-z)*2.46)));
      return wall(z,mix(low,top,v),.003)
     });
     bead(alloy,u=>glassP(mix(win0,1.66,u),1,.013),20,.013)
    }
    const mz=old?fz+.144:win1-.12, mx=old?width(mz)-.138:w+.046,my=old?shoulder(mz)+.182:lower(mz)+.085;
    if(old){
     box(steel,s*mx,my-.105,mz,.022,.23,.024,.006,(x,y,z)=>[x+s*(y-my)*.189,y,z-.25*(y-my)]);
     lens(trim,s*mx,my,mz,.073,.059,.079);
     lens(alloy,s*mx,my,mz-.032,.069,.054,.059);
     lens(dish,s*mx,my,mz-.075,.057,.044,.021)
    }else{
     patch(trim,5,5,(u,v)=>glassP(win1-.198*(1-u),v*(.63+.371*u),.014));
     box(trim,s*(mx-.133),my-.04,mz,.185,.064,.084,.012,(x,y,z)=>[x,y+.32*(s*x-mx+.13),z]);
     const col=id===9?carbon:paint;
     patch((u,v,i,j)=>j<3?trim:col,levels(22,14,8),8,(u,v)=>{
      const f=Math.sin(v*PI)**.77;
      return [s*(mx+.112*f*cos(tau*u)),my+.061*(2*v-1)+.017*f*cos(tau*u),mz+.09*f*sin(tau*u)-.029*cos(tau*u)]
     },true);
     lens(trim,s*mx,my-.001,mz-.055,.1,.049,.041);
     lens(dish,s*mx,my+.001,mz-.087,.089,.036,.012)
    }
   }
  }

  // Tyre casings and concave multi-piece wheels, tagged for axle rotation.
  wheels();
  function wheels(){
  const tireEdge=w-(id===24?.005:prince||id===15||id===19||id===22?.037:id===21?.016:old?.024:edition?.01:modern?.017:.019);
  for(let s of [-1,1])for(let axle of [rz,fz]){
   const rimRatio=rallyRim?.66:meshRim?.716:darkRim?.743:id===29||id===31||id===36?.725:id===24?.59:gc?.702:id===21?.739:prince?.565:old?.613:modern?.744:edition?.75:g===2?.671:round?.684:.722;
   const p=R*rimRatio,D=tireEdge-(id===0&&axle===fz?.035:id===8&&axle===rz?.015:0);
   function lathe(mat,profile,segs=n){
    patch(mat,segs,profile.length-1,(u,v,i,j)=>{
     const [r,off]=profile[j];return [s*(D+off),R+r*cos(tau*u),axle+r*sin(tau*u)]
    },true)
   }
   lathe(tyre,[[.008,-.21],[R-.033,modern?-.277:-.235],[R-.006,modern?-.254:-.209],[R,-.163],[R,-.051],[R-.008,-.021],[R-.031,-.003],[p+.026,.001],[p+.009,-.006],[p,-.009]]);
   lathe(black,[[p,-.009],[p,-.18],[.002,-.172]]);
   commit();
   const wheelMat=rallyRim?plate:meshRim?M.gold:darkRim?carbon:id===41||id===36?carbon:id===31||id===38?M.gold:id===29||id===40||id===26?plate:id===24?plate:gc?M.gold:id===20?plate:old?alloy:id===9?carbon:id===8?steel:edition?alloy:g===4?dish:alloy;
   lathe(darkRim?carbon:rallyRim?plate:meshRim?steel:gc?M.gold:old||g===2||id===7?steel:alloy,[[p+.008,-.006],[p-.001,.004],[p-.011,.005],[p-.018,-.004],[p-.02,-.065]]);
   if(hi)for(let [r,off] of [[R-.078,-.001],[R-.053,-.001],[R-.005,-.059],[R-.005,-.161]])lathe(trim,[[r,off],[r+.005,off+.001]]);
   if(mid){
    lathe(trim,[[p*.83,-.08],[p*.818,-.071],[p*.248,-.071]],hi?32:16);
    box(old?trim:caliper,s*(D-.062),R,axle-(p*.653),.053,p*1.13,p*.394,hi?.025:0);
   }
   spinner=axle;
   if(id===24&&mid){
    // Staggered tread blocks rotate with each wheel.
    for(let j=0;j<n;j++)for(let band=0;band<2;band++){
     patch(trim,2,1,(u,v)=>{
      const a=tau*(j+.7*u+.2*v+.5*band)/n;
      return [s*(D-.049-.078*(band+v)),R+R*cos(a),axle+R*sin(a)]
     })
    }
   }
   const spokes=rallyRim?6:meshRim?16:darkRim?5:id===25?5:id===36?7:id===41?12:id===29||id===31?10:id===38?5:gc?10:id===20?5:id===18||id===13?14:old?8:modern?10:g===4||edition?6:5;
   for(let j=0;j<spokes;j++){
    // Pair interlaced bronze spokes across a common hub. Rally wheels
    // have short, broad straight spokes and the black set sweeps back.
    const ang=meshRim?(j>>1)*tau/8:j*tau/spokes,slender=modern||id===8;
    const wd=rallyRim?.033:meshRim?.009:darkRim?.029:id===31||id===29?.0125:id===41?.012:id===26?.017:id===24?.035:gc?.012:id===18||id===13?.011:old?.021:slender?.016:.024;
    const rotate=(r,offset,t)=>[s*(D+offset),R+r*cos(ang)-sin(ang)*t,axle+r*sin(ang)+cos(ang)*t];
    const face=rallyRim&&hi?(u=>u<.25||u>.75?dish:plate):wheelMat;
    patch(face,hi?5:2,mid?5:2,(u,v,i)=>{
     const width=wd*(1+.36*Math.pow(abs(v-.56)*2,3)+.28*(1-v));
     let edge=hi?[[-1,-.059],[-1,-.004],[-.81,0],[.81,0],[1,-.004],[1,-.059]][i]:[[ -1,-.036],[0,0],[1,-.036]][i];
     const bend=meshRim?(j%2?1:-1)*v*p*.435:rallyRim?0:(darkRim?.033:modern?.019:g===2?.003:.008)*sin(v*PI);
     return rotate(mix(p*.14,p-(meshRim?.031:.013),v),edge[1]-.047*(1-v)*(1-v)-.013*v+.014*sin(v*PI),edge[0]*width+bend)
    })
   }
   lathe(rallyRim?alloy:wheelMat,[[.063,-.056],[.061,-.029],[.045,-.024],[.017,-.028]],mid?18:8);
   lathe(carbon,[[.028,-.023],[.001,-.022]],mid?13:7);
   if(hi){
    lathe(darkRim?trim:steel,[[p*.963,id===24?.005:.006],[p*.941,.005]],40);
    lathe(steel,[[.03,-.02],[.027,-.02]],24);
    for(let j=0;j<(old?4:5);j++){
    const ang=j*tau/(old?4:5);lens(steel,s*(D-.025),R+.041*cos(ang),axle+.041*sin(ang),.009,.009,.009,6)
    }
   }
   if(!fitted&&(prince||id===15||id===19||id===22||id===34||id===27)){
    // Stamped caps, with a whitewall on the two-tone Prince.
    if(id===10)lathe(plate,[[p+.012,.002],[p+.059,.005],[p+.069,.003]]);
    lathe(steel,[[.001,.019],[p*.21,.024],[p*.34,.022],[p*.69,.013],[p*.75,.001],[p*.82,-.002],[p*.91,.007]]);
    lathe(dish,[[.001,.026],[p*.23,.028],[p*.31,.022]]);
    if(mid&&(hi||id<25))for(let j=0;j<14;j++){
     const t=j*tau/14,r=p*.788;
     lens(trim,s*(D+.004),R+r*cos(t),axle+r*sin(t),.004,.009,.009,6)
    }
   }
   spinner=0;commit(s)
  }

  }
  // A run of die lines across an end panel. Each (x, lower, upper) triplet
  // is in mm. Additional cross sections allow a single headlight to sweep
  // around a quarter, or a duct to narrow and turn at the same time.
  const lamps=[];
  const capWidth=fr=>width(fr?z1:z0);
  function face(fr,x,y,out){
   const t=clamp(x/(capWidth(fr)-.011),-.998,.998);
   return end(fr,t,y-drop,out)
  }
  function strip(fr,s,m,lines,out,wall=0,rim=trim,segs=2){
   let rows=[];
   for(let i=1;i<lines.length;i++){
    const a=lines[i-1],b=lines[i],N=low?1:Math.max(segs,Math.ceil((b[0]-a[0])/59));
    for(let k=0;k<N;k++)rows.push(a.map((v,j)=>mix(v,b[j],k/N)))
   }
   rows.push(lines.at(-1));
   let rt=rows.length-1;
   const section=(i,v,depth)=>{
    let [x,y0,y1]=rows[i];return face(fr,s*x*.001,mix(y0,y1,v)*.001,depth)
   };
   const segments=low?2:hi?6:4;
   patch(m,rt,segments,(u,v,i)=>section(i,v,out));
   if(wall){
    for(let e of [0,1]){
     patch(rim,rt,1,(u,v,i)=>{
      let [x,y0,y1]=rows[i];
      return face(fr,s*x*.001,(mix(y0,y1,e)+(e?1:-1)*wall*v)*.001,mix(out,out+.009,v))
     });
     patch(rim,1,segments,(u,v)=>{
      let i=e?rt:0,[x,y0,y1]=rows[i];return face(fr,s*(x+(e?1:-1)*wall*u)*.001,mix(y0,y1,v)*.001,mix(out,out+.009,u))
     })
    }
   }
  }
  const hoop=(mat,fr,x,y,rx,ry,depth,r0,r1,count=levels(36,22,12))=>{
   ring(mat,x,y,depth,rx,ry,r0,r1,(a,b,h)=>face(fr,a,b,h),count)
  };
  function bright(fr,s,x,y,r,col=opal){
   for(let [m,a,b,h] of [[black,1.14,.008,.028],[alloy,1.04,.925,.031],[steel,.93,.789,.034],[glass,.80,.011,.036],[dish,.687,.544,.038],[col,.551,.001,.041]]){
    hoop(m,fr,s*x,y,r,r,h,a,b,levels(24,14,9))
   }
   if(hi)hoop(white,fr,s*x-.007,y+r*.4,r*.333,.004,.045,1,.003,10)
  }
  for(let s of [-1,1]){
   const front=(...args)=>strip(true,s,...args);
   const grille=(x0,x1,y0,y1,push=.019,mat=trim)=>{
    const spacing=hi?.017:.031;
    for(let y=y0;y<y1;y+=spacing)front(mat,[[x0,y*1000,y*1000+6],[x1,y*1000,y*1000+6]],push)
   };
   if(gc){
    // Tapered glass, black grille, deep valance and body-coloured fog covers.
    front(black,[[0,497,637],[240,503,643],[292,626,642]],.022,10,paint);
    if(mid)grille(0,251,.516,.624,.026,carbon);
    front(trim,[[263,504,515],[313,507,648],[632,517,666],[746,533,658],[770,551,634]],.019,7,paint);
    front(opal,[[276,517,519],[319,516,640],[619,528,658],[644,535,653]],.029,4,steel);
    front(dish,[[639,535,648],[734,547,645],[760,558,629]],.025);
    front(amber,[[685,545,570],[751,560,576]],.031);
    if(mid){
     for(const x of [.393,.548])hoop(steel,true,s*x,.583,.068,.05,.036,1,.73);
     for(let j=0;j<8;j++)front(alloy,[[322+j*36,534,545],[325+j*36,534,546]],.033)
    }
    lamps.push(face(true,s*.474,.583,.045));
    front(black,[[0,192,387],[307,193,382],[408,205,365],[452,337,350]],.026,13,trim);
    if(mid)grille(0,356,.214,.357,.031,carbon);
    hoop(trim,true,s*.535,.281,.136,.126,.024,1,.01);
    hoop(paint,true,s*.535,.281,.126,.118,.039,1,.001);
    front(trim,[[670,212,324],[747,238,307]],.022,7,paint);
    front(amber,[[448,411,450],[675,422,458]],.025,6,trim);
    front(carbon,[[0,138,158],[627,139,161],[750,148,167]],.016);
    if(s===1){
     hoop(steel,true,0,.567,.053,.039,.034,1,.01);
     hoop(caliper,true,0,.567,.048,.034,.038,1,.001);
     // Scoop roof and rolled outer edges taper down into the bonnet.
     const scoop=(u,v)=>{const q=2*u-1,p=deck(q*(.41-.072*v),3.19+v*.45);
      p[1]+=(.005+.094*Math.sin(v*1.9))*(1-.82*Math.pow(abs(q),6));return p};
     patch(paint,18,9,scoop);
     patch(black,18,3,(u,v)=>{const p=scoop(.056+.888*u,1);p[1]-=(.012+.052*v)*(1-(2*u-1)**6);return p});
     box(black,0,.344,L-.022,.325,.148,.018,.009);
     labels.push(['mill',0,.344,L-.011,.304,.114,1])
    }
    for(let j=0;j<3;j++)patch(carbon,6,2,(u,v)=>{
     let p=deck(s*(.51+u*.192),3.31+j*.075+.039*v-.036*u);p[1]+=.007;return p
    })
   }else if(prince||wagon||id===13){
    const y=id===10?.715:id===11?.682:id===17?.653:.634;
    const end=Math.round((capWidth(true)-.048)*1000),lo=y*1000-101,up=lo+201;
    const surround=prince?steel:alloy;
    front(black,[[0,lo,up],[end-34,lo+2,up],[end,lo+24,up-19]],.02,14,surround);
    const last=id===10?473:id===11?302:id===17?362:335;
    if(mid){
     grille(0,last,y-.081,y+.085,.03,prince?alloy:carbon);
     for(let x=10;x<last;x+=id===11?20:36)front(surround,[[x,lo+7,up-9],[x+5,lo+7,up-9]],.033)
    }
    front(steel,[[0,lo+83,lo+95],[last,lo+82,lo+94]],.037);
    const x=id===11?.561:.614;
    if(prince&&s===1){
     hoop(steel,true,0,y,.047,.056,.043,1,.001);
     hoop(burgundy,true,0,y,.032,.042,.045,1,.001);
     hoop(steel,true,0,y,.013,.031,.046,1,.001)
    }
    if(id!==10)bright(true,s,x-.174,y-(id===17?.029:0),.081);
    bright(true,s,x,y+(id===17?.031:0),id===10?.111:.083,white);
    lamps.push(face(true,s*x,y,.045));
    const center=prince?468:436;
    front(prince?steel:trim,[[0,center-48,center+48],[end,center-46,center+52],[end+31,center-26,center+42]],.056,7,alloy);
    front(prince?alloy:steel,[[0,center-17,center-5],[end+18,center-17,center-4]],.069);
    if(prince){
     if(id!==17)box(steel,s*.371,.466,L-.049,.045,.187,.091,.015);
     front(amber,[[end-149,521,554],[end-37,522,552]],.046,6,steel)
    }else{
     front(amber,[[496,330,380],[683,332,378]],.023,4,trim);
     front(black,[[0,253,338],[290,261,331]],.021,6,alloy)
    }
    if(id===21){
     front(carbon,[[0,121,221],[712,121,249]],.031);
     bright(true,s,.498,.265,.079,amber)
    }
   }else if(wedge){
    const iron=id===18,top=iron?652:678,lo=iron?543:524;
    if(!iron){
     front(black,[[0,lo,top-20],[351,lo,top-22]],.016,6,trim);
     if(mid)grille(0,325,.538,.634,.026,carbon)
    }else front(trim,[[0,500,524],[356,502,524]],.019,3,carbon);
    front(trim,[[326,lo,top-2],[370,lo,top],[730,lo,top],[773,lo+12,top-9]],.023,7,carbon);
    for(let j=0;j<2;j++){
     const x=361+j*183;
     front(dish,[[x,lo+10,top-10],[x+174,lo+10,top-10]],.029,4,steel);
     bright(true,s,x/1000+.083,.595,iron?.039:.055,j?white:opal);
     if(hi)for(let k=x+12;k<x+165;k+=14)front(opal,[[k,lo+13,top-14],[k+3,lo+13,top-14]],.047)
    }
    lamps.push(face(true,s*.631,.596,.049));
    front(iron?carbon:trim,[[0,402,486],[760,408,485],[789,421,477]],.036,7,alloy);
    front(black,[[0,209,356],[352,212,352],[394,250,346]],.024,7,trim);
    if(mid)grille(0,341,.224,.347,.036,dish);
    front(amber,[[496,334,386],[718,339,393]],.041,6,trim);
    if(id===19||iron){
     front(black,[[458,214,297],[724,221,302]],.022,6,trim);
     front(carbon,[[0,158,190],[764,142,193]],.056,3,trim)
    }
   }else if(old){
    // The hardtop has a bright rectangular surround. The Kenmeri grille
    // extends to the outer fender and angles in beneath the inner lamps.
    let yc=g===0?.661:.63;
    front(black,g===0?[[0,542,757],[359,542,758],[688,544,761],[730,563,732]]:[[0,518,731],[250,528,727],[469,517,721],[689,517,724],[742,542,701]],.018,13,g===0?steel:alloy);
    front(steel,[[0,753-(g===1?24:0)],[720,756-(g===1?36:0)]].map(([x,y])=>[x,y-4,y+6]),.027);
    if(mid)grille(0,331,yc-.085,yc+.089,.033,carbon);
    if(g===0)front(steel,[[0,614,624],[329,618,628]],.037);
    for(let i=0;i<2;i++){
     const x=(g===0?.433:.438)+i*.187;
     bright(true,s,x,yc,.087,i?white:opal);
     if(hi)for(let j=-2;j<=2;j++){
      let t=x+j*.015;
      front(opal,[[t*1000-1,yc*1000-37,yc*1000+37],[t*1000+1,yc*1000-37,yc*1000+37]],.045)
     }
    }
    lamps.push(face(true,s*(g===0?.62:.625),yc,.042));
    // Full-width chrome blade above the turned-under valance.
    front(steel,g===0?[[0,416,478],[560,419,479],[731,421,481],[765,432,469]]:[[0,393,455],[573,394,454],[759,412,459]],.051,3,alloy);
    front(trim,[[0,431,444],[735,434,446]],.061);
    front(black,[[0,221,330],[330,220,334],[383,242,314]],.021,6,alloy);
    if(mid)grille(0,347,.236,.327,.026,carbon);
    front(trim,[[471,305,369],[698,312,366]],.028,6,steel);
    front(amber,[[481,313,359],[685,319,355]],.038);
    front(g===1?trim:alloy,[[0,168,194],[577,161,196],[737,155,182]],.026);
    // Narrow turned lip at the base of the pressed steel front apron.
    patch(g===0?alloy:trim,half,4,(u,v,i,j)=>{
     let p=end(true,s*u,.164-.019*u+.005*v,.024);
     p[2]+=[-.035,.014,.052,.054,.004][j]*(1-u**7);
     p[1]+=[.008,0,-.024,-.032,-.034][j];
     return p
    });
    if(id===12)bright(true,s,.394,.306,.086,white);
    const cy=g===0?.449:.427;
    patch(steel,11,4,(u,v)=>{
     const p=face(true,s*.731,cy+.051*(v-.5),.049);
     let q=side(s,mix(z1,fz+.453,u),cy+.054*(v-.5),.018);
     return p.map((k,i)=>mix(k,q[i],Math.min(1,u*3)))
    });
   }else if(!modern){
    const r32=g===2,r34=g===4;
    const lampShape=r32?[[247,509,628],[285,498,636],[540,502,643],[701,511,653],[784,522,651],[802,536,626]]:
     round?[[207,494,565],[266,481,597],[414,480,611],[646,499,627],[762,529,641],[783,564,631]]:
     [[262,532,655],[305,521,669],[596,529,679],[764,551,686],[792,574,666]];
    const grilleShape=r32?[[0,507,633],[225,508,629],[244,546,620]]:
     round?[[0,487,584],[168,489,577],[218,558,569]]:[[0,521,664],[211,525,661],[247,604,651]];
    front(black,grilleShape,.013,7,trim);
    if(mid)grille(0,round?149:205,round?.501:r32?.524:.542,round?.575:r32?.617:.646,.031,carbon);
    front(carbon,lampShape,.016,8,trim);
    if(round){
     front(alloy,[[235,541,559],[352,509,599],[612,525,612],[750,551,630]],.022);
     front(glass,[[252,537,555],[357,501,586],[633,519,598],[755,554,618]],.027)
    }else{
     front(alloy,r32?[[268,517,619],[567,512,635],[681,521,638]]:[[281,546,641],[406,537,654],[626,546,662],[722,561,669]],.02)
    }
    // An inner reflector and projector share the R32 lens. Later housings
    // grow into the corner and take a third, smaller marker lamp.
    if(mid){
     front(dish,r32?[[264,526,601],[312,509,616],[547,511,621],[675,531,631]]:
      round?[[257,509,553],[327,492,585],[628,510,611],[739,546,618]]:
      [[278,548,622],[329,531,649],[584,538,650],[708,567,665]],.029);
     front(steel,r32?[[286,508,516],[548,510,520],[677,524,534]]:
      round?[[262,502,508],[355,493,501],[637,512,521],[726,541,550]]:
      [[294,538,549],[588,537,549],[733,561,575]],.032);
    }
    for(let i=0;i<3;i++){
     const x=(round?.347:r32?.345:.367)+i*(round?.15:r32?.135:.133);
     const y=(r32?.568:round?.542:.598)+(round?.019:r34?.007:.003)*i;
     bright(true,s,x,y,i===2?.04:round?.053:r34?.061:.055,i===1?white:opal);
     if(i===1)lamps.push(face(true,s*x,y,.044))
    }
    if(r32){
     front(opal,[[274,608,619],[654,619,631]],.049);
     front(amber,[[693,522,632],[747,527,639],[793,546,626]],.03,5,alloy);
     if(hi)for(let j=0;j<8;j++)front(steel,[[702+11*j,530,630],[704+11*j,530,630]],.034)
     front(trim,[[0,369,381],[778,381,394]],.015);
     front(black,[[0,175,347],[414,176,347],[457,189,337],[469,195,305]],.016,11,carbon);
     front(black,[[515,196,301],[547,177,318],[709,180,321],[751,207,297]],.019,11,paint);
     front(amber,[[549,334,366],[738,340,372]],.025,4,trim);
     if(id===6)front(black,[[251,408,467],[394,410,471],[441,432,468]],.019,7,trim)
    }
    if(round){
     front(opal,[[267,554,562],[344,585,595],[627,608,619],[712,619,627]],.034);
     front(amber,[[710,550,605],[755,555,623],[772,572,611]],.032);
     if(hi)for(let j=0;j<5;j++)front(steel,[[715+9*j,558,608],[718+9*j,558,608]],.038);
     front(black,[[0,177,369],[346,179,367],[404,184,348],[457,243,317]],.019,17,carbon);
     front(trim,[[487,206,319],[568,175,357],[693,186,351],[769,219,332]],.016,13,paint);
     if(id===7)front(black,[[492,253,318],[552,207,338],[706,211,331],[749,246,311]],.028,8,carbon);
     else bright(true,s,.615,.268,.079,opal);
     front(amber,[[503,385,411],[646,388,425],[747,402,434]],.024,8,carbon);
     if(id===7)front(carbon,[[218,403,462],[412,402,468],[439,432,454]],.021,5,paint)
    }
    if(r34){
     front(black,[[0,188,403],[402,188,398],[451,199,381],[482,226,272]],.017,12,carbon);
     front(black,[[505,204,321],[531,193,374],[744,197,357],[776,230,340]],.023,12,paint);
     front(black,[[247,426,486],[441,426,491],[478,436,473]],.022,7,paint);
     front(paint,[[507,241,262],[768,254,278]],.048);
     front(opal,[[548,394,458],[735,407,468],[753,431,459]],.027,6,trim);
     front(amber,[[692,418,450],[735,423,445]],.037);
     front(opal,[[300,639,648],[632,655,664],[745,660,669]],.045);
     front(steel,[[694,563,655],[756,577,667],[780,599,652]],.028);
     if(hi)for(let j=0;j<7;j++)front(opal,[[701+10*j,579,654],[704+10*j,580,654]],.033);
    }
    if(mid){
     front(trim,[[0,208,322],[350,207,321]],.02);
     grille(0,353,.211,r34?.361:.315,.035,dish);
     for(let i=0;i<3;i++)front(trim,[[102+i*95,207,321],[108+i*95,207,321]],.032)
    }
    front(carbon,[[0,109,162],[431,108,157],[696,102,147],[806,124,158]],.012,4,trim)
   }else{
    // 2024-on fascia with a separate grille, broad trapezoidal lower
    // opening, corner ducts and the six-element running lamps.
    front(black,id===9?[[0,402,628],[426,407,650],[589,529,670]]:[[0,453,609],[423,455,629],[523,546,651]],.015,11,carbon);
    front(black,[[0,159,384],[548,165,384],[486+85,194,344]],.016,13,carbon);
    front(id===9?carbon:alloy,[[0,396,428],[441,398,431],[546,431,486]],.031);
    if(mid){
     grille(0,413,.463,.596,.025,carbon);grille(0,519,.181,.375,.029,trim);
     for(let i=0;i<13;i++)front(trim,[[34*i,468,588],[34*i+5,470,589]],.029)
    }
    front(trim,[[578,192,351],[631,148,411],[781,158,435],[834,201,371]],.021,11,carbon);
    front(black,[[611,255,371],[653,238,402],[791,255,421],[811,289,363]],.033,9,alloy);
    if(id!==9)for(let i=0;i<3;i++)for(let j=0;j<2;j++)hoop(white,true,s*(.664+i*.049),.305+.037*j+.007*i,.017,.012,.051,1,.001,9);
    else front(white,[[645,353,382],[797,369,398]],.052);
    front(carbon,[[0,93,146],[532,94,158],[837,99,153]],.013);
    if(id===9)front(red,[[0,102,114],[532,102,116],[846,111,123]],.029);
    // The R35 lamp wraps over the edge of the hood. Trace the nose
    // section exactly up to the tangent point, then continue on the deck.
    const eye=(u,v,raise=0)=>{
     const a=clamp(v*2),b=clamp(v*2-1);
     const inner=a<.44?mix(.527,.486,a/.44):mix(.486,.569,(a-.44)/.56)+.209*b;
     const outer=.701+.067*a+.025*b;
     const x=mix(inner,outer,u),edge=.566+.051*u+.005*cos(u*PI*2),z=z1-b*(.316+.029*u);
     const depth=.012+raise+.008*sin(PI*u)*sin(PI*v);
     // Compensate for the changing width of the nose stamping. This keeps
     // the angled outer edge straight as it passes over the bumper corner.
     let p,t=x/.8;
     for(let i=0;i<5;i++){
      t=clamp(t,0,.996);
      p=v<=.5?end(true,s*t,mix(edge,capHeight(true,t),a)):deck(s*t,z);
      t*=x/abs(p[0])
     }
     const bend=clamp(v*3.5-1.06)*1.38+.091;
     p[1]+=sin(bend)*depth;p[2]+=cos(bend)*depth;p[0]+=s*t*depth*.36;
     return p
    };
    const nw=levels(24,16,12),nl=levels(28,20,14);
    patch((u,v,i,j)=>i===0||i===nw-1||j===0||j===nl-1?trim:glass,nw,nl,(u,v)=>eye(u,v));
    for(let k of [0,1]){
     patch(carbon,nw,1,(u,v)=>eye(u,k,-.019*v));
     patch(carbon,nl,1,(u,v)=>eye(k,u,-.019*v))
    }
    // Continuous bent daytime-light strip with three projector bowls.
    patch(white,nw,2,(u,v)=>eye(.091+.842*u,.085+.053*v+.058*u,.003));
    patch(opal,2,nl,(u,v)=>eye(.08+.039*u,.096+.805*v,.004));
    patch(white,2,nl,(u,v)=>eye(.888+.042*u,.138+.769*v,.004));
    for(const [cx,cy,rx,ry] of [[.25,.306,.128,.138],[.561,.341,.135,.137],[.714,.584,.124,.077]]){
     const shell=[[1.104,.005],[1,.009],[.83,.011],[.719,.013],[.534,.016],[.412,.018],[0,.021]];
     patch((u,v,i,j)=>[trim,alloy,opal,trim,dish,white][j],levels(24,14,9),6,(u,v,i,j)=>{
      const [radius,lift]=shell[j];
      const du=rx*radius*cos(tau*u),dv=radius*ry*sin(tau*u);
      return eye(cx+du-(cy>.5?.57:.12)*dv,cy+dv-(cy>.5?.07:.29)*du,lift)
     },true)
    }
    lamps.push(eye(.561,.341,.022))
   }
   if(modern||id===7||id===8){
    const count=modern?1:id===8?3:2;
    for(let j=0;j<count;j++){
     const vent=(u,v)=>{
      let x=modern?.293+.143*u*(1-v):.148+u*.247;
      const z=modern?fz-.225+.414*v:fz-.156+.145*j-.057*u+v*.081;
      let p=deck(s*x,z);p[1]+=.01+.006*v;return p
     };
     patch((u,v,i,j)=>j===0?alloy:j===1?carbon:black,9,5,vent)
    }
   }
   commit(2)
  }
  if(!gc&&!vintageBody&&id!==12)labels.push(['badge',modern?0:-.084,(modern?.527:round?.533:g===2?.57:g===4?.593:.657)-drop,L-(old?.047:.032),.088,.086,1]);

  // Transom, recessed lamp buckets, vertical boot shut and lower apron.
  const lampY=vintageBody?(wedge?.725:.701):[.657,.712,.735,.765,.796,.793][g];
  const plateY=gc?.654:vintageBody?(id===16?.371:prince||wagon?.636:.685):[.532,.474,.409,.426,.413,.56][g];
  const frontOfPlate=Math.max(.011,face(false,0,plateY,.036)[2]);
  for(let s of [-1,1]){
   const rear=(...args)=>strip(false,s,...args);
   if(gc){
    rear(burgundy,[[325,607,784],[598,605,803],[735,624,813],[777,653,800]],.022,9,trim);
    rear(lamp,[[337,623,683],[603,622,682],[766,657,698]],.033);
    rear(red,[[335,690,773],[570,689,791],[752,705,798]],.033);
    rear(opal,[[347,706,763],[430,707,771]],.038);
    rear(amber,[[590,702,789],[760,719,793]],.036);
    rear(black,[[0,546,753],[205,551,754],[257,596,747]],.018,8,paint);
    rear(trim,[[0,175,214],[604,178,213],[735,206,224]],.021);
    for(const x of [.446,.637])lights.push(face(false,s*x,.649,.047))
   }else if(vintageBody){
    const tip=Math.round((capWidth(false)-.041)*1000);
    const tail=prince||wagon,rect=plan.family===14;
    if(tail){
     const left=tip-(wagon?146:127);
     rear(prince?steel:trim,[[left,507,797],[tip-17,507,809],[tip,522,774]],.021,7,alloy);
     if(id===10){
      for(let k=0;k<2;k++){
       let x=s*(left+.5*(tip-left))/1000,y=.583+k*.14;
       hoop(steel,false,x,y,.067,.068,.042,1,.001);
       hoop(red,false,x,y,.054,.055,.046,1,.001);
       hoop(lamp,false,x,y,.036,.035,.049,1,.001);
       lights.push(face(false,x,y,.052))
      }
     }else{
      rear(burgundy,[[left+6,521,723],[tip-10,522,719]],.036,4,trim);
      rear(amber,[[left+7,728,785],[tip-14,727,782]],.037);
      for(let j=0;j<2;j++){
       const y=533+91*j;
       rear(red,[[left+11,y,y+81],[tip-13,y,y+81]],.044);
       rear(lamp,[[left+17,y+17,y+62],[tip-20,y+17,y+62]],.048);
       lights.push(face(false,s*(left+56)/1000,(y+43)/1000,.052))
      }
     }
     if(wagon)rear(trim,[[0,803,817],[tip-148,803,817]],.019);
     rear(steel,[[0,491,504],[left-6,493,508]],.028)
    }else{
     const cy=lampY*1000;
     rear(carbon,[[id===16?329:0,cy-132,cy+121],[tip-33,cy-136,cy+124],[tip,cy-111,cy+94]],.014,8,id===13?steel:trim);
     if(rect){
      for(let j=0;j<2;j++){
       const y=cy-86+j*94;
       rear(burgundy,[[431,y,y+82],[tip-12,y,y+82]],.026,6,black);
       rear(red,[[446,y+8,y+73],[tip-23,y+8,y+73]],.031);
       rear(lamp,[[448,y+25,y+47],[tip-24,y+25,y+47]],.034);
       lights.push(face(false,s*.59,(y+42)/1000,.036))
      }
     }else for(let j=0;j<2;j++){
      const x=s*(.441+j*.195),r=id===16?.081:.09;
      for(const [mat,out,start] of [[id===13?steel:trim,.021,1.08],[black,.025,.988],[red,.029,.92],[lamp,.032,.76],[burgundy,.035,.566],[red,.038,.373]]){
       hoop(mat,false,x,lampY,r,r,out,start,.001)
      }
      lights.push(face(false,x,lampY,.041))
     }
     rear(amber,[[464,cy-181,cy-142],[tip-22,cy-176,cy-138]],.031,3,trim);
     rear(opal,[[336,cy-182,cy-142],[449,cy-182,cy-143]],.03)
    }
    const by=prince?419:id===16?512:411;
    rear(prince?steel:id===16?paint:trim,[[0,by-43,by+46],[tip,by-44,by+46],[tip+24,by-28,by+39]],.054,5,alloy);
    rear(prince?trim:alloy,[[0,by-12,by-1],[tip,by-12,by-1]],.063)
   }else if(g===0){
    rear(trim,[[0,557,754],[636,551,763],[723,581,753]],.013,12,steel);
    rear(steel,[[291,562,748],[681,563,744],[714,583,732]],.027,5,alloy);
    for(let j=0;j<2;j++){
     const x=307+202*j;
     rear(burgundy,[[x,578,727],[x+185,578,727]],.037,5,black);
     rear(red,[[x+8,588,716],[x+175,588,716]],.042);
     rear(lamp,[[x+16,621,688],[x+166,621,688]],.048);
     if(hi)for(let k=0;k<9;k++)rear(red,[[x+20+16*k,596,706],[x+24+16*k,596,706]],.052);
     lights.push(face(false,s*(x+93)/1000,.65,.054))
    }
    rear(steel,[[0,406,482],[693,408,478],[741,416,469]],.033,5,alloy);
    rear(black,[[0,434,448],[731,437,450]],.04);
    rear(opal,[[443,332,385],[558,331,388]],.031,5,trim);
   }else{
    if(g===1){
     rear(trim,[[0,561,869],[670,553,867],[751,577,852]],.014,9,steel);
     rear(carbon,[[0,601,813],[339,601,821]],.02);
     rear(steel,[[0,389,473],[729,386,471],[767,407,458]],.045,6,alloy);
     rear(trim,[[0,428,444],[738,426,448]],.054)
    }
    if(g===2){
     rear(trim,[[0,562,574],[399,563,576],[721,569,578],[805,582,587]],.012);
     rear(trim,[[318,576,873],[323,576,873]],.009);
     rear(carbon,[[352,713,752],[397,665,810],[532,659,819],[664,651,824],[742,671,811],[778,697,755]],.009)
    }
    if(g===3){
     rear(trim,[[0,567,574],[489,563,573],[797,579,587]],.009);
     rear(carbon,[[371,732,811],[422,683,836],[658,681,845],[735,682,844],[779,737,804]],.007)
    }
    if(g===4){
     rear(trim,[[0,581,590],[541,583,591],[791,589,599]],.01);
     rear(carbon,[[764,290,433],[804,305,431]],.013,6,paint)
    }
    if(g===5){
     rear(carbon,[[0,186,466],[352,147,458],[616,149,474],[792,201,484],[898,213,396]],.012,11,trim);
     rear(trim,[[0,483,493],[346,479,491],[686,511,522],[849,543,557]],.01);
     rear(red,[[625,418,444],[804,437,466]],.028,5,black);
     if(id===9)rear(red,[[0,157,176],[653,156,172],[876,212,231]],.041);
     for(let i=0;i<3;i++){
      box(carbon,s*(.107+.128*i),.214,.127,.016,.147,.247,.005,(x,y,z)=>[x,y+.14*(.06-z),z+.08*(y-.2)])
     }
    }
    for(let j=0;j<2;j++){
     // GT-R generations have different lamp sizes, spacing and mounts.
     const x=s*[[0,0],[.423,.631],[.46,.677],[.461,.684],[.459,.683],[.483,.719]][g][j];
     const y=lampY+(j?(modern?.024:g===4?.018:round?.009:.003):0);
     const r=[[0,0],[.092,.092],[.099,.1],[.101,.107],[.076,.109],[.094,.118]][g][j];
     const bezel=g===1?steel:g===2?trim:paint;
     for(let [a,b,m,h] of [[1.118,.962,bezel,.018],[1.007,.918,black,.021],[.93,.815,burgundy,.024],[.83,.733,red,.026],[.753,.61,lamp,.028],[.619,.508,red,.031],[.52,.012,burgundy,.033],[.407,.19,modern?trim:red,.035],[.201,.008,modern?black:burgundy,.038]]){
      hoop(m,false,x,y,r,r,h,a,b)
     }
     if(hi){
      hoop(opal,false,x-.009,y+r*.807,r*.296,r*.027,.041,1,.001,14);
      hoop(red,false,x,y,r*.545,r*.545,.039,1,.95)
     }
     lights.push(face(false,x,y,.047))
    }
    if(g===1)rear(opal,[[416,506,549],[641,506,549]],.022,5,trim);
    if(g>=2&&!modern){
     const y=g===2?536:round?595:624;
     let off=g===2?499:round?488:531;
     rear(trim,[[off,y-32,y+29],[709,y-32,y+29],[763,y-18,y+21]],.019,4,paint);
     rear(opal,[[off+7,y-25,y+22],[off+111,y-25,y+22]],.027);
     rear(g===4?opal:amber,[[off+119,y-25,y+22],[709,y-25,y+22],[754,y-13,y+16]],.029);
     if(g===4)rear(amber,[[695,y-14,y+16],[743,y-9,y+13]],.036);
     if(round)rear(red,[[501,292,318],[687,296,328]],.021,5,burgundy);
     if(g===4)rear(burgundy,[[521,310,336],[671,308,340]],.02,3,trim);
     rear(black,[[0,172,235],[422,177,229],[697,206,252]],.017,6,carbon);
     if(g===4||id===7)for(let j=0;j<2;j++)box(carbon,s*(.207+.165*j),.203-drop,.117,.018,.079,.211,.005)
    }
   }
   if(exhaust){
    // Keep the outlets and boost flame origins on the same axes.
    const quad=exhaust===3,r=quad?.063:exhaust===2?.083:.091;
    if(s<0||exhaust>1)for(let j=0;j<(quad?2:1);j++){
     const x=s*w*(quad?.543+j*.209:.632),y=Math.max(bottom+r*.71,modern?.298:.228);
     const z=quad?.003:.013;
     if(!j)box(trim,s*w*.632,y+.023,.309,quad?.329:.211,.157,.369,hi?.023:0);
     patch(quad?carbon:alloy,n,1,(u,v)=>[x+cos(u*tau)*r,y+sin(u*tau)*r,z+v*.305],true);
     ring(quad?opal:steel,x,y,z,r,r,1,.84);
     ring(quad?M.gold:alloy,x,y,z+.001,r,r,.845,.771);
     ring(black,x,y,z+.002,r,r,.777,0);
     pipes.push([x,y,z-.015])
    }
   }else if(s===-1||modern){
    const count=prince||id===22?1:modern||old||plan.family===15?2:1;
    for(let i=0;i<count;i++){
     let x=s*((modern?.535:old?.493:.585)+i*(modern?.167:.109));
     let y=(prince?.296:old?.243:modern?.303:.236)-drop,r=prince?.036:old||wedge?.047:modern?.074:edition?.086:.077;
     let z=prince?.098:modern?.042:old?.036:.027;
     patch(alloy,n,2,(u,v)=>[x+cos(u*tau)*r,y+sin(u*tau)*r,z+v*.321],true);
     if(i===0)box(trim,x+(old||modern?s*.061:0),y+.015,.294,r*2.2+(old||modern?.119:0),r*1.61,.34,.011);
     ring(steel,x,y,z,r,r,1,.867);
     ring(trim,x,y,z+.001,r,r,.873,.68);
     ring(black,x,y,z+.002,r,r,.695,.012);
     pipes.push([x,y,z-.018])
    }
   }
   if(gc)continue;
   if(vintageBody){
    const y=plateY*1000;
    rear(trim,[[0,y-97,y+97],[199,y-97,y+97]],.023,6,alloy);
    continue
   }
   const cy=plateY*1000;
   rear(trim,[[0,cy-111,cy+118],[202,cy-111,cy+118],[238,cy-64,cy+97],[248,cy+57,cy+83]],.023,8,paint);
   if(!old){
    const zz=face(false,0,lampY+.032,.025)[2],y=lampY+.032-drop;
    ring(steel,0,y,zz,.051,.042,1,.772);
    box(steel,0,y,zz-.006,.111,.017,.011,.003)
   }
  }
  box(plate,0,plateY-drop,frontOfPlate,.355,.174,.018,.006);
  labels.push(['plate',0,plateY-drop,frontOfPlate-.011,.351,.17,-1]);
  const badgeX=g===1?.249:old?.209:.276;
  if(gc)labels.push(['subaru',0,.81,face(false,0,.81,.044)[2],.482,.05,-1]);
  else if(vintageBody||id===12)labels.push(['script',0,prince||wagon?.776:id===16?.818:id===12?.604:.844-drop,face(false,0,.8,.03)[2],.453,.039,-1]);
  else labels.push(['badge',badgeX,lampY-drop-.019,face(false,badgeX,lampY,.039)[2],.076,.077,-1]);
  if(edition&&id<10)labels.push(['edition',-.237,lampY-.01-drop,face(false,-.237,lampY,.036)[2],.329,.043,-1]);
  if(!gc&&!vintageBody&&!old&&!modern)labels.push(['script',0,lampY-(g===2?.142:.127)-drop,face(false,0,lampY-.126,.032)[2],.597,.046,-1]);

  // Spoilers use lofted aerofoil sections with a rolled leading edge and
  // narrow trailing edge. Supports run along the underside of the blade.
  function foil(mat,span,root,chord,y,archY,sweepZ,thickness,incidence){
   const profile=[[0,0],[.012,-.215],[.112,-.437],[.52,-.52],[.87,-.333],[.993,-.09],[1,.038],[.878,.29],[.445,.51],[.109,.32],[.012,.211],[0,0]];
   const blade=(u,j,q=1)=>{
    const [f,h]=profile[j],bend=u*u;
    return [span*u,y+bend*archY+thickness*h*q+incidence*(.5-f)*q,root+chord*(f-.5)*q+sweepZ*bend]
   };
   patch(mat,levels(26,16,9),profile.length-1,(u,v,i,j)=>blade(2*u-1,j));
   for(let s of [-1,1])patch(mat,profile.length-1,1,(u,v,i)=>blade(s,i,1-v*.998))
  }
  function stand(mat,s,rows){
   const capN=levels(18,12,8);
   patch(mat,capN,rows.length-1,(u,v,i,j)=>{
    const [x,y,z,dx,dz]=rows[j],sx=cos(tau*u),sz=sin(tau*u);
    const k=t=>Math.sign(t)*abs(t)**.63;
    return [s*(x+k(sx)*dx),y-drop,z+k(sz)*dz]
   },true);
   const [x,y,z,dx,dz]=rows.at(-1);
   patch(mat,capN,1,(u,v)=>{
    const k=t=>Math.sign(t)*abs(t)**.63;
    return [s*(x+k(cos(tau*u))*dx*v),y-drop,z+k(sin(tau*u))*dz*v]
   },true)
  }
  if(wing==='gt'){
   // The van has a roof mounting point in place of a boot lid.
   const height=wagon?H+.083:Math.min(H-.09,back+.33),span=w*.975;
   for(const s of [-1,1]){
    const x=w*.53,baseZ=wagon?.499:.249;
    stand(carbon,s,[[x,wagon?H-.085:back-.041,baseZ,.049,.101],
     [x,height-.072,.212,.021,.042],[x,height+.009,.16,.025,.096]]);
    box(carbon,s*span,height+.022,.21,.024,.157,.345,hi?.011:0,
     (x,y,z)=>[x,y-.17*(z-.21),z-.37*(y-height)]);
    box(stripe,s*(span+.013),height+.043,.238,.005,.022,.209,0,
     (x,y,z)=>[x,y-.17*(z-.21),z])
   }
   foil(carbon,span,.151,.262,height,.016,.062,.049,.057);
   foil(paint,span,.079,.087,height+.062,.016,.062,.026,.028)
  }else if(wing==='lip'){
   if(wagon)foil(carbon,w*.772,.359,.292,H-.049,.006,.019,.05,.082);
   else{
    // Follow the car's actual rear crown, including its rounded corners.
    const lip=[[.04,-.02],[.013,.033],[.004,.099],[.035,.096],[.083,.061],[.203,-.003]];
    patch((u,v,i,j)=>j===2?carbon:paint,levels(32,20,12),lip.length-1,(u,v,i,j)=>{
     const t=(u*2-1)*.915,[z,y]=lip[j];
     return [t*upperWidth(capZ(false,t)),capHeight(false,t)+y*(1-.49*t**6),capZ(false,t)+z]
    })
   }
  }else if(id===15||id===19){
   const lift=id===19?.094:.041;
   for(const s of [-1,1])stand(paint,s,[[.664,.887,.234,.058,.124],[.673,.929+lift,.193,.057,.08]]);
   foil(paint,.728,.172,.171,.923+lift-drop,.004,.036,.052,.025)
  }
  if(id===21)foil(carbon,.679,.333,.238,H-.061,.008,.043,.04,.052);
  if((!wing||wing==='stock')&&(id===6||id===1)){
   // Kenmeri ducktail and the small secondary boot lip on the Nismo.
   let span=g===1?.771:.753;
   patch(g===1?paint:carbon,levels(25,16,10),6,(u,v,i,j)=>{
    const x=(2*u-1)*span,t=(x/span)**2;
    const p=[[.018,-.022],[.004,.014],[-.033,.081],[-.013,.097],[.045,.079],[.173,.019],[.223,-.021]][j];
    return [x,back+p[1]*(g===1?1:.47)-t*.02,.114+p[0]+t*.113]
   })
  }
  if(gc){
   for(const s of [-1,1]){
    stand(paint,s,[[.646,.843,.301,.087,.181],[.688,.963,.281,.061,.141],[.722,1.147,.185,.027,.101],[.722,1.203,.18,.025,.129]]);
    stand(paint,s,[[.235,.891,.287,.021,.109],[.237,.977,.253,.016,.084]])
   }
   foil(paint,.691,.265,.198,.965,.01,.047,.054,.021);
   foil(paint,.733,.161,.204,1.172,.007,.024,.044,.025);
   box(lamp,0,.971,.161,.416,.021,.015,.004)
  }else if((!wing||wing==='stock')&&!old&&!vintageBody){
   const h=id===20?1.081:[0,0,1.057,1.178,1.207,1.207,1.057,1.181,1.205,1.269][id];
   const span=id===20?.808:[0,0,.774,.784,.797,.81,.774,.823,.825,.902][id];
   const root=g===2?.198:g===4?.153:round?.178:id===9?.116:.219;
   const material=edition&&id!==6?carbon:paint;
   const chord=g===2?.177:modern?.225:.184;
   const arcH=g===2?.011:g===3?.041:g===4?.015:modern?.027:0;
   for(let s of [-1,1]){
    if(g===2){
     stand(paint,s,[[.663,back-.049,.277,.067,.143],[.663,back+.008,.281,.058,.123],[.682,h-.039,.251,.05,.105],[.702,h+.015,.245,.061,.099]]);
    }else if(round){
     stand(paint,s,[[.645,.923,.327,.077,.184],[.652,1.006,.305,.067,.139],[.684,1.089,.256,.045,.132],[.717,h+.009,.245,.039,.126],[.72,h+.046,.247,.044,.109]]);
    }else if(g===4){
     stand(paint,s,[[.655,.971,.329,.061,.191],[.667,1.011,.287,.048,.138],[.698,1.125,.249,.041,.113],[.735,h+.045,.218,.032,.132],[.742,h+.083,.218,.025,.129]]);
     box(paint,s*.74,h+.081-drop,.216,.05,.022,.256,.009);
     box(carbon,s*.731,h+.014-drop,.212,.029,.061,.162,.008)
    }else if(id===9){
     // The latest Nismo uprights arc over the upper surface.
     stand(carbon,s,[[.447,1.007,.313,.041,.097],[.447,1.114,.302,.027,.063],[.446,1.237,.271,.016,.051],[.446,1.306,.223,.015,.065],[.445,1.321,.152,.015,.106]]);
     box(carbon,s*.446,1.297,.087,.032,.05,.088,.008);
     box(carbon,s*.894,h+.004,.151,.024,.145,.268,.011,(x,y,z)=>[x,y-.13*(z-.115),z-.24*(y-h)])
    }else{
     stand(paint,s,[[.59,1.015,.33,.081,.155],[.606,1.105,.324,.071,.129],[.648,1.189,.301,.059,.091],[.694,1.235,.298,.083,.099]])
    }
   }
   foil(material,span,root,chord,h-drop,arcH,.072,g===2?.063:.055,.024);
   if(id===7)foil(carbon,span*.87,root+.025,.123,h-.063-drop,.033,.051,.025,.018);
   if(g===2||round||modern&&id!==9)box(lamp,0,h+.011-drop,root-chord*.5,.432,.014,.016,.005)
  }
  commit();
  // Measure after the separate bumper blades, diffuser and plate have been
  // fitted. Blend small end corrections only through the overhangs. This
  // leaves both tyre contact patches, door cuts and the wheelbase intact.
  // Keep projecting brightwork inside the new body envelopes.
  if(id>=10){
   let extent=0;
   for(let j=0;j<V.length;j+=7)if(V[j+1]<.8)extent=Math.max(extent,abs(V[j]));
   for(let j=0;j<V.length;j+=7)V[j]*=w/extent;
   for(const p of [...lights,...lamps,...pipes])p[0]*=w/extent
  }
  let lo=Infinity,high=-Infinity;
  for(let j=0;j<V.length;j+=7){lo=Math.min(lo,V[j+2]);high=Math.max(high,V[j+2])}
  const fitZ=z=>z-lo*smooth((rz-R-.077-z)/(rz-R-.077-lo))+(L-high)*smooth((z-fz-R-.077)/(high-fz-R-.077));
  for(let j=0;j<V.length;j+=7)V[j+2]=fitZ(V[j+2]);
  for(const point of [...lamps,...lights,...pipes])point[2]=fitZ(point[2]);
  for(const label of labels)label[3]=fitZ(label[3]);
  return {id,g:plan.family,L,w,R,back,H,rz,fz,parts,V:new Float32Array(V),T:new Uint32Array(T),lights,pipes,labels,lamps}
 }
 return {build,M}
})();
if(typeof module!=='undefined')module.exports=Coachwork;
